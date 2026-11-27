/**
 * MASTER Photo Zone Engine (v3.0.0 - STABLE UNIFIED)
 * Pure WebRTC 4-Stage Escalation Engine with No HAL Locking.
 * Verified Selfie, Rear Camera, and Unlocked Sticker Guard.
 */
class PhotoZoneManager {
    constructor(gameInstance) {
        this.game = gameInstance;
        this.stream = null;
        this.isOpen = false;
        this.isMirror = true;
        this.facingMode = 'user';
        this.isCapturing = false;
        this.isSwitching = false;
        this.previousLayout = [];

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

        this.shutterSound = new Audio('assets/camera_shutter.mp3');
        this.shutterSound.load();

        window.photoZone = this;
        this.init();
    }

    init() {
        if (!this.dom.screen) return;

        const handleEntry = (e) => {
            const btn = e.target.closest('.photo-btn, .photo-zone-btn, #photo-zone-btn, #zh-photo-btn, #zh-header-photo-btn, #reward-photo-btn, #btn-photozone');
            if (btn) {
                e.preventDefault();
                e.stopImmediatePropagation();
                if (window.FullScreenManager && typeof window.FullScreenManager.toggle === 'function') {
                    try { window.FullScreenManager.toggle(); } catch (err) {}
                }
                this.open();
            }
        };
        document.addEventListener('click', handleEntry, { capture: true });
        document.addEventListener('touchstart', handleEntry, { passive: false, capture: true });

        const bind = (btn, action) => {
            if (!btn) return;
            const h = (e) => { e.preventDefault(); e.stopPropagation(); action(e); };
            btn.addEventListener('click', h, { passive: false });
        };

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

    async open(initialStickerUrl = null) {
        if (this.isOpen) return;
        this.isOpen = true;
        console.log("PhotoZone: Opening... [v3.0.0]");

        if (window.FullScreenManager && typeof window.FullScreenManager.toggle === 'function') {
            try { window.FullScreenManager.toggle(); } catch (err) {}
        }

        const idsToTrack = ['game-ui', 'app-container', 'start-screen', 'login-screen', 'game-container', 'gallery-screen', 'coloring-screen', 'top-hud', 'mode-puzzle', 'mode-login', 'ui-panel', 'reward-overlay'];
        this.previousLayout = [];

        idsToTrack.forEach(id => {
            const el = document.getElementById(id);
            if (el && (el.classList.contains('active') || window.getComputedStyle(el).display !== 'none')) {
                this.previousLayout.push(id);
                el.style.display = 'none';
                el.classList.remove('active');
                el.classList.add('hidden');
                el.style.visibility = 'hidden';
            }
        });

        this.dom.screen.classList.remove('hidden');
        this.dom.screen.classList.add('active');
        this.dom.screen.style.display = 'flex';

        if (window.pauseGame) window.pauseGame();
        if (this.game && (this.game.pause || this.game.pauseGame)) {
            if (this.game.pause) this.game.pause();
            else this.game.pauseGame();
        }

        this.clearLayer();
        this.renderStickers();
        this.startCamera();
        if (initialStickerUrl) {
            this.addSticker(initialStickerUrl);
        }
    }

    close() {
        if (!this.isOpen) return;
        this.isOpen = false;
        console.log("PhotoZone: Closing...");

        this.stopCamera();

        if (this._interactHandler) {
            window.removeEventListener('pointerdown', this._interactHandler, { once: true, capture: true });
            this._interactHandler = null;
        }

        this.dom.screen.style.display = 'none';
        this.dom.screen.classList.add('hidden');
        this.dom.screen.classList.remove('active');

        if (this.previousLayout && this.previousLayout.length > 0) {
            this.previousLayout.forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    el.classList.add('active');
                    el.classList.remove('hidden');
                    if (id.includes('overlay') || id.includes('modal') || id.includes('panel')) {
                        el.style.display = 'flex';
                    } else {
                        el.style.display = (id === 'app-container' || id === 'gallery-screen' || id === 'coloring-screen' || id === 'game-container' ? 'block' : 'flex');
                    }
                    el.style.visibility = 'visible';
                }
            });
        } else {
            const fallbacks = ['start-screen', 'gallery-screen', 'login-screen', 'app-container'];
            for (const id of fallbacks) {
                const el = document.getElementById(id);
                if (el) {
                    el.style.display = 'flex';
                    el.classList.add('active');
                    el.classList.remove('hidden');
                    el.style.visibility = 'visible';
                    break;
                }
            }
        }

        if (this.game && (this.game.resume || this.game.resumeGame)) {
            if (this.game.resume) this.game.resume();
            else this.game.resumeGame();
        }
        if (window.resumeGame) window.resumeGame();

        if (typeof FullScreenManager !== 'undefined' && FullScreenManager.restore) {
            FullScreenManager.restore();
        }
    }

    async startCamera() {
        try {
            this.stopCamera();
            await new Promise(r => setTimeout(r, 450));
            
            const attemptStream = async (constraints) => {
                try {
                    const s = await navigator.mediaDevices.getUserMedia(constraints);
                    if (s && s.getVideoTracks().length > 0) return s;
                } catch (err) {
                    console.warn("Camera attempt failed:", constraints, err);
                }
                return null;
            };

            let stream = null;
            const isUser = (this.facingMode === 'user');

            // Tier 1: Ideal facingMode with 1280x720 16:9 standard mobile preview
            stream = await attemptStream({
                video: {
                    facingMode: { ideal: this.facingMode },
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            });

            // Tier 2: Exact facingMode without resolution
            if (!stream) {
                stream = await attemptStream({
                    video: { facingMode: this.facingMode },
                    audio: false
                });
            }

            // Tier 3: Ideal facingMode without resolution
            if (!stream) {
                stream = await attemptStream({
                    video: { facingMode: { ideal: this.facingMode } },
                    audio: false
                });
            }

            // Tier 4: Generic video (ultimate fallback)
            if (!stream) {
                stream = await attemptStream({ video: true, audio: false });
            }

            this.stream = stream;

            if (this.dom.video && this.stream) {
                this.dom.video.srcObject = this.stream;
                this.dom.video.setAttribute('playsinline', '');
                this.dom.video.setAttribute('autoplay', '');
                this.dom.video.muted = true;
                
                const play = () => {
                    if (!this.dom.video) return;
                    this.dom.video.play().then(() => {
                        console.log("✅ Camera playing");
                    }).catch(err => {
                        console.warn("⚠️ Autoplay blocked, waiting for interaction...", err);
                        const tap = () => { 
                            if (this.dom.video) this.dom.video.play().catch(() => {}); 
                            window.removeEventListener('touchstart', tap); 
                            window.removeEventListener('click', tap);
                        };
                        window.addEventListener('touchstart', tap, { once: true });
                        window.addEventListener('click', tap, { once: true });
                    });
                };

                if (this.dom.video.readyState >= 2) {
                    play();
                } else {
                    this.dom.video.onloadedmetadata = play;
                }
                setTimeout(play, 150);

                this.dom.video.style.transform = (this.isMirror && isUser) ? 'scaleX(-1)' : 'scaleX(1)';
            }
        } catch (e) {
            console.error("Camera system fail:", e);
        }
    }

    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(t => { 
                try { t.stop(); t.enabled = false; } catch (e) {}
            });
            this.stream = null;
        }
        if (this.dom.video) {
            try {
                this.dom.video.pause();
                this.dom.video.srcObject = null;
            } catch (e) {}
        }
    }

    async switchCamera() {
        if (this.isSwitching) return;
        this.isSwitching = true;
        
        console.log("PhotoZone: Switching camera...");
        this.stopCamera();
        // 500ms delay to allow Samsung/Android HAL to release the sensor completely
        await new Promise(r => setTimeout(r, 500));
        
        const nextMode = (this.facingMode === 'user') ? 'environment' : 'user';
        this.facingMode = nextMode;
        this.isMirror = (nextMode === 'user');
        
        await this.startCamera();
        this.isSwitching = false;
    }

    renderStickers() {
        if (!this.dom.stickerList) return;
        this.dom.stickerList.innerHTML = '';
        const config = window.PHOTO_ZONE_CONFIG || { stickers: [] };
        const basePath = config.basePath || 'assets/';
        const stickers = config.stickers || [];

        // Unlock system: Load from localStorage; only 1st sticker is unlocked by default
        let unlockedIds = ['st-avocado', 'avocado1.png'];
        try {
            const saved = localStorage.getItem('mellow-unlocked-stickers');
            if (saved) {
                unlockedIds = JSON.parse(saved);
                if (!Array.isArray(unlockedIds) || unlockedIds.length === 0) {
                    unlockedIds = ['st-avocado', 'avocado1.png'];
                }
            } else {
                localStorage.setItem('mellow-unlocked-stickers', JSON.stringify(['st-avocado', 'avocado1.png']));
            }
        } catch (e) {
            unlockedIds = ['st-avocado', 'avocado1.png'];
        }

        stickers.forEach((sticker, index) => {
            const isUnlocked = (index === 0) || unlockedIds.includes(sticker.id) || unlockedIds.includes(sticker.file);
            const path = `${basePath}${sticker.file}`;
            const item = document.createElement('div');
            item.className = 'sticker-item' + (isUnlocked ? '' : ' locked');
            
            const img = document.createElement('img');
            img.src = path;
            item.appendChild(img);

            if (!isUnlocked) {
                const lockBadge = document.createElement('span');
                lockBadge.className = 'sticker-lock-badge';
                lockBadge.innerText = '🔒';
                item.appendChild(lockBadge);
                item.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    alert('색칠공부를 완성하여 스티커를 획득하세요!');
                });
            } else {
                item.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.addSticker(path);
                });
            }
            this.dom.stickerList.appendChild(item);
        });
    }

    addSticker(file) {
        const now = Date.now();
        if (this._lastAddStickerTime && (now - this._lastAddStickerTime < 400)) return;
        this._lastAddStickerTime = now;

        const s = document.createElement('div');
        s.className = 'placed-sticker selected';
        s.style.backgroundImage = `url('${file}')`;
        s.dataset.scale = "1.0"; s.dataset.rotation = "0";

        const lRect = this.dom.layer.getBoundingClientRect();
        const w = lRect.width || window.innerWidth;
        const h = lRect.height || window.innerHeight;

        s.style.left = (w / 2 - 60) + "px"; 
        s.style.top = (h / 2 - 60) + "px";

        const del = document.createElement('button'); del.className = 'sticker-trash-btn'; del.innerHTML = '✕';
        del.addEventListener('pointerdown', (e) => { e.stopPropagation(); s.remove(); });
        const rsz = document.createElement('button'); rsz.className = 'sticker-transform-btn'; rsz.innerHTML = '📐';
        rsz.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.initTransform(s, e); });
        
        s.appendChild(del); s.appendChild(rsz);
        s.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.initDrag(s, e); });
        this.deselectAll(); 
        this.dom.layer.appendChild(s);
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
        this.dom.layer.innerHTML = ''; 
        this.dom.layer.style.display = 'block';
        this.dom.video.style.display = 'block'; 
        this.dom.renderCanvas.style.display = 'none';
        this.dom.captureBtn.classList.remove('hidden'); 
        this.dom.saveBtn.classList.add('hidden'); 
        this.dom.retakeBtn.classList.add('hidden');
        this.isCapturing = false;
    }

    async capture() {
        if (this.isCapturing) return;
        try { this.shutterSound.currentTime = 0; this.shutterSound.play().catch(() => { }); } catch (e) { }
        this.isCapturing = true;
        this.deselectAll();

        const video = this.dom.video, canvas = this.dom.renderCanvas, ctx = canvas.getContext('2d');
        const vW = video.videoWidth, vH = video.videoHeight;
        if (!vW || !vH) { this.isCapturing = false; return; }

        const lRect = this.dom.layer.getBoundingClientRect();
        canvas.width = 1080;
        canvas.height = Math.round(1080 * (lRect.height / lRect.width));
        const cR = canvas.width / canvas.height;
        const vR = vW / vH;
        let sx, sy, sw, sh;
        
        if (vR > cR) { sh = vH; sw = vH * cR; sx = (vW - sw) / 2; sy = 0; }
        else { sw = vW; sh = vW / cR; sx = 0; sy = (vH - sh) / 2; }

        ctx.save();
        if (this.isMirror && this.facingMode === 'user') { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        const stickers = this.dom.layer.querySelectorAll('.placed-sticker');
        const scale = canvas.width / lRect.width;

        for (const s of stickers) {
            const url = window.getComputedStyle(s).backgroundImage.slice(5, -2).replace(/['"]/g, '');
            const img = new Image(); img.src = url;
            await new Promise(r => { img.onload = r; img.onerror = r; });
            
            const baseSize = 120;
            const scaleFactor = parseFloat(s.dataset.scale || 1.0);
            const left = parseFloat(s.style.left) || 0;
            const top = parseFloat(s.style.top) || 0;
            const centerX = (left + baseSize / 2) * scale;
            const centerY = (top + baseSize / 2) * scale;
            
            const boxW = baseSize * scale * scaleFactor;
            const boxH = baseSize * scale * scaleFactor;
            const rot = parseFloat(s.dataset.rotation) || 0;

            // Preserve natural aspect ratio according to CSS background-size: contain
            const natW = img.naturalWidth || img.width || 1;
            const natH = img.naturalHeight || img.height || 1;
            const imgAspect = natW / natH;

            let drawW = boxW;
            let drawH = boxH;
            if (imgAspect > 1) {
                drawH = boxW / imgAspect;
            } else {
                drawW = boxH * imgAspect;
            }

            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(rot * Math.PI / 180);
            ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
            ctx.restore();
        }

        this.dom.video.style.display = 'none'; 
        this.dom.layer.style.display = 'none';
        canvas.style.display = 'block';
        this.dom.captureBtn.classList.add('hidden'); 
        this.dom.saveBtn.classList.remove('hidden'); 
        this.dom.retakeBtn.classList.remove('hidden');
        this.isCapturing = false;
    }

    savePhoto() {
        const link = document.createElement('a');
        link.download = `Mellow_${Date.now()}.png`;
        link.href = this.dom.renderCanvas.toDataURL('image/png');
        link.click();
    }
}
