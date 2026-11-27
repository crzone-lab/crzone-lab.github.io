/**
 * MASTER Photo Zone Manager (v6.4.11 - Unified Audio)
 * Key Features:
 * 1. Continuous Shooting: Stays in Photo Zone after save.
 * 2. Back Camera Precision: Enhanced sticker scaling for high-res dual cameras.
 * 3. Robust Restoration: Reliable screen tracking and UI recovery.
 */
class PhotoZoneManager {
    constructor(gameInstance) {
        this.game = gameInstance;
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

        this.shutterSound = new Audio('assets/camera_shutter.mp3?v=1.5.2');
        this.shutterSound.load();

        this.init();
    }

    init() {
        const bind = (btn, fn) => {
            if (!btn) return;
            const h = (e) => { 
                e.preventDefault(); 
                e.stopImmediatePropagation();
                fn(e); 
            };
            // Use pointerdown for fastest response without ghost clicks
            btn.addEventListener('pointerdown', h, { passive: false });
        };

        // FUNDAMENTAL FIX: Use { capture: true } to intercept before other scripts hide the screen
        const handleEntry = (e) => {
            const btn = e.target.closest('.photo-btn, .photo-zone-btn, #photo-zone-btn, #btn-photozone, #btn-exit, #btn-settings, #open-photo-zone-btn, #info-photo-btn');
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
        if (window.pauseGame) window.pauseGame();
        if (this.game && this.game.pause) this.game.pause();

        this.previousScreen = null;
        // Screens for Mellow
        const screens = ['coloring-screen', 'gallery-screen', 'start-screen', 'login-screen', 'game-screen'];

        for (const id of screens) {
            const el = document.getElementById(id);
            if (el && (el.classList.contains('active') || el.style.display !== 'none' || el.style.visibility === 'visible')) {
                this.previousScreen = id;
                // Robust Hide
                el.classList.remove('active');
                el.style.display = 'none';
                el.style.visibility = 'hidden';
            }
        }

        // Default fallback if no screen detected
        if (!this.previousScreen) this.previousScreen = 'start-screen';

        this.dom.screen.style.display = 'flex';
        this.dom.screen.classList.remove('hidden');
        this.dom.screen.classList.add('active');

        // Sync UI Values
        const sVal = document.getElementById('score-val');
        const lVal = document.getElementById('level-val');
        const psVal = document.getElementById('photo-score-val');
        const plVal = document.getElementById('photo-level-val');
        if(sVal && psVal) psVal.textContent = sVal.textContent;
        if(lVal && plVal) plVal.textContent = lVal.textContent;

        this.clearLayer();
        this.renderStickers();
        this.startCamera();
    }

    close() {
        try { this.stopCamera(); } catch (e) { console.warn(e); }
        this.dom.screen.style.display = 'none';
        this.dom.screen.classList.add('hidden');
        this.dom.screen.classList.remove('active');

        // FUNDAMENTAL UI RESTORE
        // FORCE restoring the game-screen
        const el = document.getElementById('game-screen');
        if (el) {
            el.classList.remove('hidden');
            el.style.display = 'flex';
            el.style.visibility = 'visible';
            el.classList.add('active');
        }

        if (this.game && this.game.resume) this.game.resume();
        if (window.resumeGame) window.resumeGame();
    }

    async startCamera() {
        try {
            this.stopCamera();
            await new Promise(r => setTimeout(r, 800)); // Maximum hardware reset gap
            const cs = { 
                video: { 
                    facingMode: this.facingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            };
            this.stream = await navigator.mediaDevices.getUserMedia(cs);
            if (this.dom.video) {
                this.dom.video.srcObject = this.stream;
                this.dom.video.autoplay = true;
                this.dom.video.muted = true;
                this.dom.video.playsInline = true;
                
                // Explicitly call load and then play
                this.dom.video.load();
                this.dom.video.onloadedmetadata = () => {
                    this.dom.video.play().catch(e => {
                        console.warn("Retrying play...", e);
                        // Safari fix: play on user interaction if needed
                        document.addEventListener('pointerdown', () => this.dom.video.play(), { once: true });
                    });
                };
                
                this.dom.video.style.transform = this.isMirror ? 'scaleX(-1)' : 'scaleX(1)';
            }
        } catch (e) { 
            console.error("Camera fail", e); 
        }
    }

    stopCamera() {
        if (this.stream) { 
            this.stream.getTracks().forEach(t => {
                t.stop();
                t.enabled = false;
            }); 
            this.stream = null; 
        }
        if (this.dom.video) {
            this.dom.video.srcObject = null;
            this.dom.video.pause();
        }
    }

    async switchCamera() {
        // More robust switch for dual/triple cameras
        this.stopCamera();
        await new Promise(r => setTimeout(r, 300));
        this.facingMode = (this.facingMode === 'user' || (typeof this.facingMode === 'object' && this.facingMode.facingMode === 'user')) ? 'environment' : 'user';
        this.isMirror = (this.facingMode === 'user');
        this.startCamera();
    }

    renderStickers() {
        const list = this.dom.stickerList || document.getElementById('sticker-list');
        if (!list) return;
        this.dom.stickerList = list;
        list.innerHTML = '';
        
        const config = window.PHOTO_ZONE_CONFIG || { stickers: [] };
        const basePath = config.basePath || 'assets/';
        const stickers = config.stickers || [];

        stickers.forEach(sticker => {
            const stickerPath = `${basePath}${sticker.file}`;
            const item = document.createElement('div');
            item.className = 'sticker-item';
            const img = document.createElement('img');
            img.src = stickerPath;
            item.appendChild(img);
            
            const handleAdd = (e) => {
                if (e) {
                    e.preventDefault();
                    e.stopPropagation();
                }
                this.addSticker(stickerPath);
            };
            item.addEventListener('pointerdown', handleAdd, { passive: false });
            item.addEventListener('click', handleAdd);
            list.appendChild(item);
        });
    }

    addSticker(file) {
        const now = Date.now();
        if (this._lastAddStickerTime && (now - this._lastAddStickerTime < 400)) {
            return; // 100% prevent double-sticker insertion from duplicate touch/click events
        }
        this._lastAddStickerTime = now;

        const s = document.createElement('div');
        s.className = 'placed-sticker selected';
        s.style.backgroundImage = `url('${file}')`;
        s.dataset.scale = "1.0"; s.dataset.rotation = "0";
        const rect = this.dom.layer.getBoundingClientRect();
        s.style.left = (rect.width / 2 - 50) + "px"; s.style.top = (rect.height / 2 - 50) + "px";
        const del = document.createElement('button'); del.className = 'sticker-trash-btn'; del.innerHTML = '✕';
        del.addEventListener('pointerdown', (e) => { e.stopPropagation(); s.remove(); });
        const rsz = document.createElement('button'); rsz.className = 'sticker-transform-btn'; rsz.innerHTML = '📐';
        rsz.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.initTransform(s, e); });
        s.appendChild(del); s.appendChild(rsz);
        s.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.initDrag(s, e); });

        // v6.3.2: Initialize defaults to ensure reliable capture
        s.dataset.rotation = "0";
        s.dataset.scale = "1.0";

        this.deselectAll(); this.dom.layer.appendChild(s);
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
        canvas.width = 1080;
        canvas.height = Math.round(1080 * (lRect.height / lRect.width));
        const vR = vW / vH, cR = canvas.width / canvas.height;
        let sx, sy, sw, sh;
        if (vR > cR) { sh = vH; sw = vH * cR; sx = (vW - sw) / 2; sy = 0; }
        else { sw = vW; sh = vW / cR; sx = 0; sy = (vH - sh) / 2; }
        ctx.save();
        if (this.isMirror) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        ctx.restore();
        const stickers = this.dom.layer.querySelectorAll('.placed-sticker');
        const scale = canvas.width / lRect.width;
        for (const s of stickers) {
            const url = window.getComputedStyle(s).backgroundImage.slice(5, -2).replace(/['"]/g, '');
            const img = new Image(); img.src = url;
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
        this.dom.video.style.display = 'none'; this.dom.layer.style.display = 'none';
        canvas.style.display = 'block';
        this.dom.captureBtn.classList.add('hidden'); this.dom.saveBtn.classList.remove('hidden'); this.dom.retakeBtn.classList.remove('hidden');
        this.isCapturing = false;
    }

    savePhoto() {
        const dataUrl = this.dom.renderCanvas.toDataURL('image/png');
        if (window.AndroidBridge && typeof window.AndroidBridge.saveImage === 'function') {
            window.AndroidBridge.saveImage(dataUrl);
        } else if (window.AndroidStressPop && typeof window.AndroidStressPop.saveImage === 'function') {
            window.AndroidStressPop.saveImage(dataUrl);
        } else {
            const link = document.createElement('a');
            link.download = `Photo_${Date.now()}.png`;
            link.href = dataUrl;
            link.click();
        }

        // v6.3.1: Stay in photo zone, just return to live view
        setTimeout(() => {
            if (this.dom.video) this.dom.video.style.display = 'block';
            if (this.dom.layer) this.dom.layer.style.display = 'block';
            if (this.dom.renderCanvas) this.dom.renderCanvas.style.display = 'none';
            if (this.dom.captureBtn) this.dom.captureBtn.classList.remove('hidden');
            if (this.dom.saveBtn) this.dom.saveBtn.classList.add('hidden');
            if (this.dom.retakeBtn) this.dom.retakeBtn.classList.add('hidden');
        }, 500);
    }
}
