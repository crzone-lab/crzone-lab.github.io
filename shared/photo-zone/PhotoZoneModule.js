/**
 * MASTER Universal Photo Zone Module (v6.4.2 - Production Ready)
 * ------------------------------------------------------------
 * Designed for seamless integration into any canvas-based or DOM-based game.
 * Features:
 * 1. High-Res Back Camera Support: Smart cropping to preserve aspect ratio.
 * 2. Continuous Shooting: Users can save and immediately take another photo.
 * 3. Robust Sticker Scaling: Handles high-DPI displays and complex dual cameras.
 * 4. Automatic Screen Tracking: Restores previous UI states without manual mapping.
 */

class UniversalPhotoZone {
    /**
     * @param {Object} config - Configuration object
     * @param {string} config.assetPath - Path to assets folder (default: 'assets/')
     * @param {Array} config.stickerRegistry - List of sticker objects {id, file, name, cond}
     * @param {Object} config.domIds - Mapping of HTML IDs (default: standard PZ IDs)
     * @param {Object} config.callbacks - Hooks for parent game (onOpen, onClose, playSound)
     */
    constructor(config = {}) {
        this.config = {
            assetPath: config.assetPath || 'assets/',
            stickerRegistry: config.stickerRegistry || [],
            domIds: {
                screen: 'photo-zone-screen',
                video: 'camera-preview',
                layer: 'sticker-layer',
                stickerList: 'sticker-list',
                closeBtn: 'close-photo-btn',
                captureBtn: 'capture-btn',
                flipBtn: 'flip-camera-btn',
                saveBtn: 'save-photo-btn',
                retakeBtn: 'retake-photo-btn',
                renderCanvas: 'photo-render-canvas',
                ...config.domIds
            },
            callbacks: {
                onOpen: () => { },
                onClose: () => { },
                onCapture: () => { },
                playSound: (type) => { }, // 'shutter', 'click', 'match'
                checkUnlock: (cond) => true,
                ...config.callbacks
            }
        };

        this.stream = null;
        this.selectedSticker = null;
        this.isMirror = true;
        this.facingMode = 'user';
        this.isCapturing = false;
        this.previousScreen = null;
        this.dom = {};

        this.init();
    }

    init() {
        // Bind DOM elements
        for (const [key, id] of Object.entries(this.config.domIds)) {
            this.dom[key] = document.getElementById(id);
        }

        const bindBtn = (btn, action) => {
            if (!btn) return;
            btn.addEventListener('click', (e) => { e.preventDefault(); action(e); });
            btn.addEventListener('touchstart', (e) => { e.preventDefault(); action(e); }, { passive: false });
        };

        // GLOBAL INTERCEPTION (Capture Phase)
        // This ensures the Photo Zone opens even if other scripts try to handle the click.
        const handleEntry = (e) => {
            const btn = e.target.closest('.photo-zone-btn, .photo-btn, #open-photo-zone-btn');
            if (btn) {
                e.preventDefault();
                e.stopImmediatePropagation();
                this.open();
            }
        };
        document.addEventListener('click', handleEntry, { capture: true });
        document.addEventListener('touchstart', handleEntry, { passive: false, capture: true });

        bindBtn(this.dom.closeBtn, () => this.close());
        bindBtn(this.dom.captureBtn, () => this.capture());
        bindBtn(this.dom.flipBtn, () => this.switchCamera());
        bindBtn(this.dom.retakeBtn, () => this.clearLayer());
        bindBtn(this.dom.saveBtn, () => this.savePhoto());

        if (this.dom.layer) {
            this.dom.layer.addEventListener('pointerdown', (e) => {
                if (e.target === this.dom.layer) this.deselectAll();
            });
        }
    }

    async open() {
        if (!this.dom.screen) return;

        // Auto-pause game logic via callback
        this.config.callbacks.onOpen();

        // Screen Tracking & Robust Hiding
        this.previousScreen = null;
        const screens = document.querySelectorAll('.screen, .overlay, #game-screen, #start-screen, #login-screen');
        screens.forEach(el => {
            if (el.id !== this.config.domIds.screen &&
                (el.classList.contains('active') || el.style.display === 'flex' || el.style.display === 'block')) {
                this.previousScreen = el.id;
                el.classList.remove('active');
                el.style.display = 'none';
                el.style.visibility = 'hidden';
            }
        });

        this.dom.screen.style.display = 'flex';
        this.dom.screen.classList.add('active');
        this.dom.screen.classList.remove('hidden');

        this.clearLayer();
        this.renderStickerShelf();
        await this.startCamera();
    }

    close() {
        this.stopCamera();
        if (this.dom.screen) {
            this.dom.screen.classList.remove('active');
            this.dom.screen.classList.add('hidden');
            this.dom.screen.style.display = 'none';
        }

        // Robust Restoration
        if (this.previousScreen) {
            const el = document.getElementById(this.previousScreen);
            if (el) {
                el.style.display = 'flex';
                el.style.visibility = 'visible';
                el.classList.add('active');
            }
        }

        this.config.callbacks.onClose();
        this.clearLayer();
    }

    // --- Audio System ---
    playLocalSound(url) {
        try {
            const audio = new Audio(url);
            audio.play().catch(() => { });
        } catch (e) { }
    }

    // --- Camera System ---
    async startCamera() {
        try {
            this.stopCamera();
            const constraints = {
                video: {
                    facingMode: this.facingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                }
            };
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            if (this.dom.video) {
                this.dom.video.srcObject = this.stream;
                this.dom.video.style.transform = this.isMirror ? 'scaleX(-1)' : 'scaleX(1)';
                this.dom.video.style.display = 'block';
                this.dom.video.play().catch(() => { });
            }
        } catch (err) {
            console.warn("Camera fallback triggered", err);
            try {
                this.stream = await navigator.mediaDevices.getUserMedia({ video: true });
                if (this.dom.video) {
                    this.dom.video.srcObject = this.stream;
                    this.dom.video.play().catch(() => { });
                }
            } catch (e) {
                alert("카메라를 활성화할 수 없습니다.");
            }
        }
    }

    stopCamera() {
        if (this.dom.video) this.dom.video.srcObject = null;
        if (this.stream) {
            this.stream.getTracks().forEach(t => t.stop());
            this.stream = null;
        }
    }

    switchCamera() {
        this.facingMode = (this.facingMode === 'user') ? 'environment' : 'user';
        this.isMirror = (this.facingMode === 'user');
        this.startCamera();
    }

    // --- Sticker System ---
    renderStickerShelf() {
        if (!this.dom.stickerList) return;
        this.dom.stickerList.innerHTML = '';
        this.config.stickerRegistry.forEach(s => {
            const isUnlocked = this.config.callbacks.checkUnlock(s.cond, s.id);
            const item = document.createElement('div');
            item.className = `sticker-item ${isUnlocked ? '' : 'locked'}`;

            const img = document.createElement('img');
            img.src = `${this.config.assetPath}${s.file}`;
            item.appendChild(img);

            if (isUnlocked) {
                item.addEventListener('click', (e) => {
                    e.preventDefault();
                    this.addStickerToLayer(s);
                });
            }
            this.dom.stickerList.appendChild(item);
        });
    }

    addStickerToLayer(data) {
        if (!this.dom.layer) return;
        const sticker = document.createElement('div');
        sticker.className = 'placed-sticker selected';
        sticker.style.backgroundImage = `url('${this.config.assetPath}${data.file}')`;
        sticker.dataset.scale = "1.0";
        sticker.dataset.rotation = "0";

        this.deselectAll();
        const lRect = this.dom.layer.getBoundingClientRect();
        sticker.style.left = `${(lRect.width / 2) - 50}px`;
        sticker.style.top = `${(lRect.height / 2) - 50}px`;

        this.config.callbacks.playSound('match');

        const trash = document.createElement('button');
        trash.className = 'sticker-trash-btn';
        trash.innerHTML = '✕';
        trash.addEventListener('pointerdown', (e) => { e.stopPropagation(); sticker.remove(); });

        const rsz = document.createElement('button');
        rsz.className = 'sticker-transform-btn';
        rsz.innerHTML = '📐';
        rsz.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.initTransform(sticker, e); });

        sticker.appendChild(trash);
        sticker.appendChild(rsz);
        sticker.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.initDrag(sticker, e); });

        this.dom.layer.appendChild(sticker);
        this.selectedSticker = sticker;
    }

    initTransform(el, event) {
        this.deselectAll();
        el.classList.add('selected');
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const startRot = parseFloat(el.dataset.rotation || 0);
        const startScale = parseFloat(el.dataset.scale || 1.0);
        const startEvt = event.touches ? event.touches[0] : event;
        const startAngle = Math.atan2(startEvt.clientY - cy, startEvt.clientX - cx);
        const startDist = Math.hypot(startEvt.clientX - cx, startEvt.clientY - cy);

        const onMove = (e) => {
            const m = e.touches ? e.touches[0] : e;
            const currentAngle = Math.atan2(m.clientY - cy, m.clientX - cx);
            const currentDist = Math.hypot(m.clientX - cx, m.clientY - cy);
            el.dataset.rotation = startRot + (currentAngle - startAngle) * (180 / Math.PI);
            el.dataset.scale = Math.max(0.3, Math.min((currentDist / startDist) * startScale, 3.0));
            el.style.transform = `rotate(${el.dataset.rotation}deg) scale(${el.dataset.scale})`;
        };
        const onUp = () => {
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerup', onUp);
            document.removeEventListener('touchmove', onMove);
            document.removeEventListener('touchend', onUp);
        };
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
        document.addEventListener('touchmove', onMove, { passive: false });
        document.addEventListener('touchend', onUp);
    }

    initDrag(el, event) {
        this.deselectAll();
        el.classList.add('selected');
        const startX = parseFloat(el.style.left);
        const startY = parseFloat(el.style.top);
        const startEvt = event.touches ? event.touches[0] : event;
        const dragX = startEvt.clientX;
        const dragY = startEvt.clientY;

        const onMove = (e) => {
            const m = e.touches ? e.touches[0] : e;
            el.style.left = (startX + (m.clientX - dragX)) + 'px';
            el.style.top = (startY + (m.clientY - dragY)) + 'px';
        };
        const onUp = () => {
            document.removeEventListener('pointermove', onMove);
            document.removeEventListener('pointerup', onUp);
            document.removeEventListener('touchmove', onMove);
            document.removeEventListener('touchend', onUp);
        };
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
        document.addEventListener('touchmove', onMove, { passive: false });
        document.addEventListener('touchend', onUp);
    }

    deselectAll() {
        document.querySelectorAll('.placed-sticker').forEach(s => s.classList.remove('selected'));
        this.selectedSticker = null;
    }

    clearLayer() {
        if (this.dom.layer) {
            this.dom.layer.innerHTML = '';
            this.dom.layer.style.display = 'block';
        }
        this.deselectAll();
        if (this.dom.video) this.dom.video.style.display = 'block';
        if (this.dom.renderCanvas) this.dom.renderCanvas.style.display = 'none';
        if (this.dom.saveBtn) this.dom.saveBtn.classList.add('hidden');
        if (this.dom.retakeBtn) this.dom.retakeBtn.classList.add('hidden');
        if (this.dom.captureBtn) this.dom.captureBtn.classList.remove('hidden');
        this.isCapturing = false;
    }

    // --- Capture System ---
    async capture() {
        if (this.isCapturing) return;
        const video = this.dom.video;
        if (!video || !video.videoWidth) return;

        const lRect = this.dom.layer.getBoundingClientRect();
        if (lRect.width === 0) return;

        this.isCapturing = true;
        this.deselectAll();
        this.config.callbacks.playSound('shutter');

        try {
            const canvas = this.dom.renderCanvas;
            const ctx = canvas.getContext('2d');

            // High-Resolution Target (Standardized to 1080w)
            canvas.width = 1080;
            canvas.height = Math.round(1080 * (lRect.height / lRect.width));

            // Smart Cropping (Preserve Aspect Ratio)
            const vA = video.videoWidth / video.videoHeight;
            const cA = canvas.width / canvas.height;
            let sx, sy, sw, sh;
            if (vA > cA) {
                sh = video.videoHeight; sw = sh * cA; sx = (video.videoWidth - sw) / 2; sy = 0;
            } else {
                sw = video.videoWidth; sh = sw / cA; sx = 0; sy = (video.videoHeight - sh) / 2;
            }

            // Draw Video
            ctx.save();
            if (this.isMirror) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
            ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
            ctx.restore();

            // Draw Stickers
            const stickers = this.dom.layer.querySelectorAll('.placed-sticker');
            const scale = canvas.width / lRect.width;

            for (const s of stickers) {
                const url = s.style.backgroundImage.slice(5, -2).replace(/['"]/g, '');
                const img = new Image();
                img.src = url;
                await new Promise(r => { img.onload = r; img.onerror = r; });

                ctx.save();
                const lx = parseFloat(s.style.left) || 0;
                const ly = parseFloat(s.style.top) || 0;
                const sc = parseFloat(s.dataset.scale) || 1.0;
                const rot = parseFloat(s.dataset.rotation) || 0;

                ctx.translate((lx + 50) * scale, (ly + 50) * scale);
                ctx.rotate(rot * Math.PI / 180);
                ctx.scale(sc * scale, sc * scale);
                ctx.drawImage(img, -50, -50, 100, 100);
                ctx.restore();
            }

            // UI Switch
            this.dom.layer.style.display = 'none';
            this.dom.video.style.display = 'none';
            this.dom.renderCanvas.style.display = 'block';
            this.dom.renderCanvas.style.width = '100%';
            this.dom.renderCanvas.style.height = '100%';
            this.dom.renderCanvas.style.objectFit = 'contain';

            this.dom.captureBtn.classList.add('hidden');
            if (this.dom.saveBtn) this.dom.saveBtn.classList.remove('hidden');
            if (this.dom.retakeBtn) this.dom.retakeBtn.classList.remove('hidden');

            this.config.callbacks.onCapture();
        } catch (e) {
            console.error("Capture Error", e);
            this.isCapturing = false;
        }
    }

    savePhoto() {
        if (!this.dom.renderCanvas) return;
        const link = document.createElement('a');
        link.download = `Photo_${Date.now()}.png`;
        link.href = this.dom.renderCanvas.toDataURL('image/png');
        link.click();

        // Continuous Shooting Fix
        setTimeout(() => this.clearLayer(), 500);
    }
}
