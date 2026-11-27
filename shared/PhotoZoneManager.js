/**
 * MASTER UNIFIED Photo Zone Manager (v6.6.0 - Definitive Master)
 * Features:
 * 1. Continuous Shooting: Stays in Photo Zone after saving.
 * 2. Robust UI Restoration: Tracks and restores exactly where the user left off.
 * 3. Global Capture: Reliable entry from any button with .photo-btn class.
 * 4. High-Res Canvas: 1080p rendering with correct sticker scaling.
 */
class PhotoZoneManager {
    constructor(config = {}) {
        this.game = config.game || {};
        this.assetPath = config.assetPath !== undefined ? config.assetPath : 'assets/';
        this.shutterSoundFile = config.soundFile || (this.assetPath + 'camera_shutter.mp3');

        this.shutterSound = new Audio(this.shutterSoundFile);
        this.shutterSound.load();

        this.stream = null;
        this.selectedSticker = null;
        this.isMirror = true;
        this.facingMode = 'user';
        this.isCapturing = false;
        this.previousScreen = null;

        this.dom = {
            screen: document.getElementById('photo-zone-screen'),
            video: document.getElementById('camera-preview'),
            layer: document.getElementById('sticker-layer'),
            stickerList: document.getElementById('sticker-list'),
            closeBtn: document.getElementById('close-photo-btn'),
            captureBtn: document.getElementById('capture-btn'),
            flipBtn: document.getElementById('flip-camera-btn'),
            saveBtn: document.getElementById('save-photo-btn'),
            retakeBtn: document.getElementById('retake-photo-btn'),
            renderCanvas: document.getElementById('photo-render-canvas')
        };

        this.stickerPrefix = config.stickerPrefix || 'rp';
        this.stickerCount = config.stickerCount || 10;
        this.stickerListOverride = config.stickerList || null;

        // Custom Z-Index check
        if (this.dom.screen) {
            this.dom.screen.style.zIndex = config.zIndex || "10001";
        }

        this.init();
    }

    init() {
        if (!this.dom.screen) return;

        const bind = (btn, fn) => {
            if (!btn) return;
            const h = (e) => { e.preventDefault(); e.stopPropagation(); fn(e); };
            btn.addEventListener('click', h);
            btn.addEventListener('touchstart', h, { passive: false });
        };

        // GLOBAL ENTRY LISTENER (Capture phase to beat other UI scripts)
        const handleEntry = (e) => {
            const btn = e.target.closest('.photo-btn, .photo-zone-btn, #photo-zone-btn, #open-photo-zone-btn');
            if (btn) {
                e.preventDefault();
                e.stopImmediatePropagation();
                this.open();
            }
        };
        document.addEventListener('click', handleEntry, { capture: true });
        document.addEventListener('touchstart', handleEntry, { passive: false, capture: true });

        bind(this.dom.closeBtn, () => this.close());
        bind(this.dom.captureBtn, () => this.capture());
        bind(this.dom.retakeBtn, () => this.clearLayer());
        bind(this.dom.flipBtn, () => this.switchCamera());
        bind(this.dom.saveBtn, () => this.savePhoto());

        if (this.dom.layer) {
            this.dom.layer.addEventListener('pointerdown', (e) => {
                if (e.target === this.dom.layer) this.deselectAll();
            });
        }
    }

    async open() {
        if (this.game && this.game.pause) this.game.pause();
        else if (typeof window.pauseGame === 'function') window.pauseGame();

        this.previousScreen = null;
        // Search for the currently visible active screen
        const screens = [
            'game-screen', 'game-canvas', 'coloring-screen', 'gallery-screen',
            'login-screen', 'start-screen', 'settings-overlay', 'ui-panel', 'app-container'
        ];

        for (const id of screens) {
            const el = document.getElementById(id);
            if (el) {
                const isVisible = (el.classList.contains('active') || el.style.display !== 'none' || el.style.visibility === 'visible');
                if (isVisible && id !== 'settings-overlay') {
                    this.previousScreen = id;
                    el.classList.remove('active');
                    el.style.display = 'none';
                    el.style.visibility = 'hidden';
                }
            }
        }

        this.dom.screen.classList.remove('hidden');
        this.dom.screen.style.display = 'flex';
        this.dom.screen.classList.add('active');

        this.clearLayer();
        this.renderStickers();
        this.startCamera();
    }

    close() {
        this.stopCamera();
        this.dom.screen.classList.remove('active', 'hidden');
        this.dom.screen.style.display = 'none';

        if (this.previousScreen) {
            const el = document.getElementById(this.previousScreen);
            if (el) {
                el.style.display = (this.previousScreen === 'game-canvas' || this.previousScreen === 'ui-panel' || this.previousScreen === 'game-screen') ? 'block' : 'flex';
                el.style.visibility = 'visible';
                el.classList.add('active');
            }
        } else {
            const game = document.getElementById('game-screen');
            if (game) {
                game.style.display = 'block';
                game.style.visibility = 'visible';
                game.classList.add('active');
            } else {
                const start = document.getElementById('start-screen') || document.getElementById('login-screen');
                if (start) { start.style.display = 'flex'; start.style.visibility = 'visible'; start.classList.add('active'); }
            }
        }

        if (this.game && this.game.resume) this.game.resume();
        else if (typeof window.resumeGame === 'function') window.resumeGame();
    }

    async startCamera() {
        try {
            this.stopCamera();
            const constraints = { video: { facingMode: this.facingMode, width: { ideal: 1280 }, height: { ideal: 720 } } };
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.dom.video.srcObject = this.stream;
            this.dom.video.play().catch(() => { });
            this.dom.video.style.transform = this.isMirror ? 'scaleX(-1)' : 'scaleX(1)';
        } catch (e) {
            console.error("Camera fail", e);
            alert("카메라를 시작할 수 없습니다. 권한을 확인해 주세요.");
        }
    }

    stopCamera() {
        if (this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.stream = null; }
        if (this.dom.video) this.dom.video.srcObject = null;
    }

    switchCamera() {
        this.facingMode = (this.facingMode === 'user') ? 'environment' : 'user';
        this.isMirror = (this.facingMode === 'user');
        this.startCamera();
    }

    renderStickers() {
        if (!this.dom.stickerList) return;
        this.dom.stickerList.innerHTML = '';
        let files = [];

        if (this.stickerListOverride) {
            files = this.stickerListOverride.map(s => typeof s === 'string' ? s : s.src);
        } else {
            for (let i = 1; i <= this.stickerCount; i++) {
                files.push(`${this.stickerPrefix}${i < 10 ? '0' + i : i}.png`);
            }
        }

        files.forEach(file => {
            const item = document.createElement('div');
            item.className = 'sticker-item';
            const img = document.createElement('img');
            img.src = `${this.assetPath}${file}`;
            item.appendChild(img);
            item.addEventListener('click', () => this.addSticker(file));
            this.dom.stickerList.appendChild(item);
        });
    }

    addSticker(file) {
        const s = document.createElement('div');
        s.className = 'placed-sticker selected';
        s.style.backgroundImage = `url('${this.assetPath}${file}')`;
        s.dataset.scale = "1.0"; s.dataset.rotation = "0";
        const rect = this.dom.layer.getBoundingClientRect();
        s.style.left = (rect.width / 2 - 50) + "px"; s.style.top = (rect.height / 2 - 50) + "px";

        const del = document.createElement('button'); del.className = 'sticker-trash-btn'; del.innerHTML = '✕';
        del.addEventListener('pointerdown', (e) => { e.stopPropagation(); s.remove(); });

        const rsz = document.createElement('button'); rsz.className = 'sticker-transform-btn'; rsz.innerHTML = '📐';
        rsz.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.initTransform(s, e); });

        s.appendChild(del); s.appendChild(rsz);
        s.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.initDrag(s, e); });

        this.deselectAll();
        this.dom.layer.appendChild(s);
        this.selectedSticker = s;
    }

    initDrag(el, e) {
        this.deselectAll(); el.classList.add('selected');
        const sx = parseFloat(el.style.left), sy = parseFloat(el.style.top), mx = e.clientX, my = e.clientY;
        const mv = (me) => { el.style.left = (sx + (me.clientX - mx)) + "px"; el.style.top = (sy + (me.clientY - my)) + "px"; };
        const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); };
        document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
    }

    initTransform(el, e) {
        this.deselectAll(); el.classList.add('selected');
        const rect = el.getBoundingClientRect(), cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
        const sa = Math.atan2(e.clientY - cy, e.clientX - cx), sd = Math.hypot(e.clientX - cx, e.clientY - cy);
        const sr = parseFloat(el.dataset.rotation || 0), ss = parseFloat(el.dataset.scale || 1.0);
        const mv = (me) => {
            const ca = Math.atan2(me.clientY - cy, me.clientX - cx), cd = Math.hypot(me.clientX - cx, me.clientY - cy);
            el.dataset.rotation = sr + (ca - sa) * (180 / Math.PI);
            el.dataset.scale = Math.max(0.3, (cd / sd) * ss);
            el.style.transform = `rotate(${el.dataset.rotation}deg) scale(${el.dataset.scale})`;
        };
        const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); };
        document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
    }

    deselectAll() { document.querySelectorAll('.placed-sticker').forEach(s => s.classList.remove('selected')); }

    clearLayer() {
        if (!this.dom.layer) return;
        this.dom.layer.innerHTML = ''; this.dom.layer.style.display = 'block';
        this.dom.video.style.display = 'block'; this.dom.renderCanvas.style.display = 'none';
        this.dom.captureBtn.classList.remove('hidden'); this.dom.saveBtn.classList.add('hidden'); this.dom.retakeBtn.classList.add('hidden');
        this.isCapturing = false;
    }

    async capture() {
        if (this.isCapturing) return;
        try { this.shutterSound.currentTime = 0; this.shutterSound.play().catch(() => { }); } catch (e) { }
        this.isCapturing = true;
        this.deselectAll();

        const video = this.dom.video, canvas = this.dom.renderCanvas, ctx = canvas.getContext('2d');
        const vW = video.videoWidth, vH = video.videoHeight;
        const lRect = this.dom.layer.getBoundingClientRect();
        const targetAspect = lRect.width / lRect.height;

        canvas.width = 1080;
        canvas.height = Math.round(1080 / targetAspect);

        const vR = vW / vH;
        let sx, sy, sw, sh;
        if (vR > targetAspect) {
            sw = vH * targetAspect; sh = vH;
            sx = (vW - sw) / 2; sy = 0;
        } else {
            sw = vW; sh = vW / targetAspect;
            sx = 0; sy = (vH - sh) / 2;
        }

        ctx.save();
        if (this.isMirror) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        const stickers = this.dom.layer.querySelectorAll('.placed-sticker');
        const scale = canvas.width / lRect.width;
        for (const s of stickers) {
            const bgImg = window.getComputedStyle(s).backgroundImage;
            if (!bgImg || bgImg === 'none') continue;
            const url = bgImg.slice(5, -2).replace(/['"]/g, '');
            const img = new Image(); img.src = url;
            await new Promise(r => { img.onload = r; img.onerror = r; });
            ctx.save();
            ctx.translate(parseFloat(s.style.left) * scale + (50 * scale), parseFloat(s.style.top) * scale + (50 * scale));
            ctx.rotate((parseFloat(s.dataset.rotation) || 0) * Math.PI / 180);
            ctx.scale(parseFloat(s.dataset.scale) * scale, parseFloat(s.dataset.scale) * scale);
            ctx.drawImage(img, -50, -50, 100, 100);
            ctx.restore();
        }

        this.dom.video.style.display = 'none'; this.dom.layer.style.display = 'none';
        canvas.style.display = 'block';
        if (this.dom.captureBtn) this.dom.captureBtn.classList.add('hidden');
        if (this.dom.saveBtn) this.dom.saveBtn.classList.remove('hidden');
        if (this.dom.retakeBtn) this.dom.retakeBtn.classList.remove('hidden');
        this.isCapturing = false;
    }

    savePhoto() {
        const link = document.createElement('a');
        link.download = `Photo_${Date.now()}.png`;
        link.href = this.dom.renderCanvas.toDataURL('image/png');
        link.click();

        // Continuous Shooting: Return to live view instead of closing
        setTimeout(() => {
            if (this.dom.video) this.dom.video.style.display = 'block';
            if (this.dom.layer) this.dom.layer.style.display = 'block';
            if (this.dom.renderCanvas) this.dom.renderCanvas.style.display = 'none';
            if (this.dom.captureBtn) this.dom.captureBtn.classList.remove('hidden');
            if (this.dom.saveBtn) this.dom.saveBtn.classList.add('hidden');
            if (this.dom.retakeBtn) this.dom.retakeBtn.classList.add('hidden');
            this.isCapturing = false;
        }, 500);
    }
}
