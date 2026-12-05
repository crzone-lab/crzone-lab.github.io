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
        this.isMirror = false;
        this.facingMode = 'user';
        this.isCapturing = false;
        this.previousScreen = null;
        this.isSwitching = false;
        this.isDestroyed = false;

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

        this.shutterSound = new Audio('camera_shutter.mp3?v=1.5.2');
        this.shutterSound.load();

        this.init();
    }

    init() {
        const bind = (btn, fn) => {
            if (!btn) return;
            let lastTime = 0;
            const h = (e) => { 
                e.preventDefault(); 
                e.stopImmediatePropagation();
                const now = Date.now();
                if (now - lastTime < 300) return;
                lastTime = now;
                fn(e); 
            };
            btn.addEventListener('pointerdown', h, { passive: false });
            btn.addEventListener('touchend', h, { passive: false });
            btn.addEventListener('click', h, { passive: false });
        };

        // FUNDAMENTAL FIX: Use { capture: true } to intercept before other scripts hide the screen
        const handleEntry = (e) => {
            if (this.isClosedJustNow) {
                e.preventDefault();
                e.stopImmediatePropagation();
                return;
            }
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
        if (window.pauseGame) {
            await window.pauseGame();
            await new Promise(r => setTimeout(r, 400));
        }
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
        this.isClosedJustNow = true;
        setTimeout(() => { this.isClosedJustNow = false; }, 400);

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
            this.isDestroyed = false;
            await this.stopCamera();
            this.isDestroyed = false;
            await new Promise(r => setTimeout(r, 400));
            if (this.isDestroyed) return;
            await this.startCameraDirect();
        } catch (e) {
            console.error("Camera fail", e);
        }
    }

    stopCamera() {
        this.isDestroyed = true;
        if (this.stream) { 
            this.stream.getTracks().forEach(t => {
                try { t.stop(); } catch(err){}
                try { t.enabled = false; } catch(err){}
            }); 
            this.stream = null; 
        }
        if (this.dom.video) {
            this.dom.video.srcObject = null;
            try { this.dom.video.pause(); } catch(err){}
        }
    }

    async switchCamera() {
        if (this.isSwitching) return;
        this.isSwitching = true;
        try {
            // If we are currently showing the static canvas (meaning we captured), return the UI to live mode first!
            if (this.dom.renderCanvas && this.dom.renderCanvas.style.display === 'block') {
                if (this.dom.video) this.dom.video.style.display = 'block';
                if (this.dom.layer) this.dom.layer.style.display = 'block';
                if (this.dom.renderCanvas) this.dom.renderCanvas.style.display = 'none';

                if (this.dom.saveBtn) this.dom.saveBtn.style.display = 'none';
                if (this.dom.retakeBtn) this.dom.retakeBtn.style.display = 'none';
                if (this.dom.captureBtn) this.dom.captureBtn.style.display = 'block';
            }

            this.isDestroyed = true;
            if (this.stream) { 
                this.stream.getTracks().forEach(t => t.stop()); 
                this.stream = null; 
            }
            if (this.dom.video) this.dom.video.srcObject = null;
            this.isDestroyed = false;
            this.facingMode = (this.facingMode === 'user') ? 'environment' : 'user';
            this.isMirror = false;
            await this.startCameraDirect();
        } catch (e) { 
            console.error("Switch failed:", e); 
        } finally { 
            this.isSwitching = false; 
        }
    }

    async startCameraDirect() {
        try {
            const attempt = async (constraints) => {
                try { 
                    const res = await navigator.mediaDevices.getUserMedia(constraints); 
                    if (res) return res;
                    throw new Error("Empty Stream");
                } catch (e) { 
                    return null; 
                }
            };

            let s = null;
            const config = { audio: false };

            let videoDevices = [];
            try {
                const devices = await navigator.mediaDevices.enumerateDevices();
                videoDevices = devices.filter(d => d.kind === 'videoinput');
            } catch(e) {
                console.warn("Device enumeration failed:", e);
            }

            for (let retry = 0; retry < 3; retry++) {
                if (this.isDestroyed) return;
                if (this.facingMode === 'user') {
                    const front = videoDevices.find(d => {
                        const lbl = (d.label || '').toLowerCase();
                        return lbl.includes('front') || lbl.includes('user') || lbl.includes('selfie') || lbl.includes('전면') || lbl.includes('앞');
                    });
                    if (front && !this.isDestroyed) {
                        s = await attempt({ video: { deviceId: front.deviceId }, ...config });
                    }
                    if (!s && !this.isDestroyed) s = await attempt({ video: { facingMode: 'user' }, ...config });
                    if (!s && !this.isDestroyed) s = await attempt({ video: { facingMode: { ideal: 'user' } }, ...config });
                } else {
                    const back = videoDevices.find(d => {
                        const lbl = (d.label || '').toLowerCase();
                        return lbl.includes('back') || lbl.includes('env') || lbl.includes('후면') || lbl.includes('뒤');
                    });
                    if (back && !this.isDestroyed) {
                        s = await attempt({ video: { deviceId: back.deviceId }, ...config });
                    }
                    if (!s && !this.isDestroyed) s = await attempt({ video: { facingMode: 'environment' }, ...config });
                    if (!s && !this.isDestroyed) s = await attempt({ video: { facingMode: { ideal: 'environment' } }, ...config });
                }

                if (!s && !this.isDestroyed) {
                    s = await attempt({ video: true, ...config });
                }

                if (s) {
                    if (this.isDestroyed) {
                        s.getTracks().forEach(t => t.stop());
                        return;
                    }
                    break;
                }
                await new Promise(r => setTimeout(r, 500));
            }

            if (this.isDestroyed) {
                if (s) s.getTracks().forEach(t => t.stop());
                return;
            }

            if (!s) throw new Error("Hardware Unavailable");
            this.stream = s;

            if (this.dom.video && this.stream) {
                this.dom.video.srcObject = this.stream;
                this.dom.video.setAttribute('playsinline', '');
                this.dom.video.setAttribute('muted', '');
                this.dom.video.playsInline = true;
                this.dom.video.muted = true;
                this.dom.video.autoplay = true;

                this.isMirror = (this.facingMode === 'user');
                this.dom.video.style.transform = this.isMirror ? 'scaleX(-1)' : 'scaleX(1)';

                const play = () => {
                    if (!this.dom.video || this.isDestroyed) return;
                    this.dom.video.play().catch(err => {
                        const tap = () => { if(this.dom.video && !this.isDestroyed) this.dom.video.play(); window.removeEventListener('touchstart', tap); };
                        window.addEventListener('touchstart', tap);
                    });
                };
                this.dom.video.onloadedmetadata = play;
                setTimeout(play, 150);
            }
        } catch (e) { 
            console.error("Camera fail", e); 
        }
    }

    renderStickers() {
        if (!this.dom.stickerList) return;
        this.dom.stickerList.innerHTML = '';
        
        const config = window.PHOTO_ZONE_CONFIG || { stickers: [] };
        const basePath = (config.basePath !== undefined) ? config.basePath : 'assets/';
        const stickers = config.stickers || [];

        // Read won stickers from game save localStorage, defaulting to sticker14.png (Lemon Rabbit)
        const won = JSON.parse(localStorage.getItem('fruit-rabbit-orb-save') || '["sticker14.png"]');

        // Separate stickers into unlocked and locked
        const unlockedList = [];
        const lockedList = [];

        stickers.forEach(sticker => {
            const isUnlocked = won.includes(sticker.file);
            if (isUnlocked) {
                unlockedList.push(sticker);
            } else {
                lockedList.push(sticker);
            }
        });

        // Fallback: Guarantee at least the first sticker in the configuration is unlocked and placed first
        if (unlockedList.length === 0 && stickers.length > 0) {
            unlockedList.push(stickers[0]);
            const idx = lockedList.indexOf(stickers[0]);
            if (idx > -1) {
                lockedList.splice(idx, 1);
            }
        }

        const sortedStickers = [...unlockedList, ...lockedList];

        sortedStickers.forEach(sticker => {
            const stickerPath = `${basePath}${sticker.file}`;
            const item = document.createElement('div');
            item.className = 'sticker-item';
            item.style.position = 'relative';

            const img = document.createElement('img');
            img.src = stickerPath;
            img.alt = sticker.name || '';
            item.appendChild(img);
            if (sticker.name) item.title = sticker.name;

            // Unlock logic: stickers are unlocked only if they are in the unlockedList
            const isUnlocked = unlockedList.includes(sticker);

            if (isUnlocked) {
                item.addEventListener('click', () => this.addSticker(stickerPath));
            } else {
                item.style.opacity = '0.35';
                item.style.filter = 'grayscale(1)';
                item.style.cursor = 'not-allowed';
                
                // Add lock icon overlay
                const lockOverlay = document.createElement('span');
                lockOverlay.innerText = '🔒';
                lockOverlay.style.position = 'absolute';
                lockOverlay.style.fontSize = '12px';
                lockOverlay.style.bottom = '2px';
                lockOverlay.style.right = '2px';
                lockOverlay.style.pointerEvents = 'none';
                item.appendChild(lockOverlay);
            }

            this.dom.stickerList.appendChild(item);
        });
    }

    addSticker(file) {
        const s = document.createElement('div');
        s.className = 'placed-sticker selected';
        s.style.backgroundImage = `url('${file}')`;
        s.dataset.scale = "1.0"; s.dataset.rotation = "0";
        const rect = this.dom.layer.getBoundingClientRect();
        s.style.left = (rect.width / 2 - 60) + "px"; s.style.top = (rect.height / 2 - 60) + "px";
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
        
        this.dom.captureBtn.style.display = 'block';
        this.dom.saveBtn.style.display = 'none';
        this.dom.retakeBtn.style.display = 'none';
        if (this.dom.flipBtn) this.dom.flipBtn.style.display = 'block';
        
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
            try {
                const bg = window.getComputedStyle(s).backgroundImage;
                const match = bg.match(/url\((['"]?)(.*?)\1\)/);
                const url = match ? match[2] : '';
                if (!url) continue;

                const img = new Image(); 
                img.src = url;
                await new Promise(r => { img.onload = r; img.onerror = r; });
                
                ctx.save();
                const lx = parseFloat(s.style.left) || 0;
                const ly = parseFloat(s.style.top) || 0;
                const sc = parseFloat(s.dataset.scale) || 1.0;
                const rot = parseFloat(s.dataset.rotation) || 0;

                // Match CSS width/height of 120px (60px half-offset) to prevent shrinking during canvas capture
                ctx.translate((lx + 60) * scale, (ly + 60) * scale);
                ctx.rotate(rot * Math.PI / 180);
                ctx.scale(sc * scale, sc * scale);
                ctx.drawImage(img, -60, -60, 120, 120);
                ctx.restore();
            } catch (err) {
                console.warn("Failed to render sticker:", err);
            }
        }
        this.dom.video.style.display = 'none'; this.dom.layer.style.display = 'none';
        canvas.style.display = 'block';
        
        this.dom.captureBtn.style.display = 'none';
        this.dom.saveBtn.style.display = 'block';
        this.dom.retakeBtn.style.display = 'block';
        
        this.isCapturing = false;
    }

    savePhoto() {
        const link = document.createElement('a');
        link.download = `Photo_${Date.now()}.png`;
        link.href = this.dom.renderCanvas.toDataURL('image/png');
        link.click();

        // v6.3.1: Stay in photo zone, just return to live view
        setTimeout(() => {
            if (this.dom.video) this.dom.video.style.display = 'block';
            if (this.dom.layer) this.dom.layer.style.display = 'block';
            if (this.dom.renderCanvas) this.dom.renderCanvas.style.display = 'none';
            
            if (this.dom.captureBtn) this.dom.captureBtn.style.display = 'block';
            if (this.dom.saveBtn) this.dom.saveBtn.style.display = 'none';
            if (this.dom.retakeBtn) this.dom.retakeBtn.style.display = 'none';
            if (this.dom.flipBtn) this.dom.flipBtn.style.display = 'block';
        }, 500);
    }
}
