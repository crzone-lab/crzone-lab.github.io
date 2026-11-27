/**
 * MASTER Photo Zone Engine (v3.0.0 - STABLE UNIFIED for Eyecool)
 * Pure WebRTC 4-Stage Escalation Engine with No HAL Locking.
 * Verified Selfie, Rear Camera, and Sequential Score Sticker Unlock.
 */
class PhotoZoneManager {
    constructor(gameInstance = null) {
        this.game = gameInstance;
        this.stream = null;
        this.isOpen = false;
        this.isMirror = true;
        this.facingMode = 'user';
        this.isCapturing = false;
        this.isSwitching = false;
        this.previousLayout = [];
        this.boundEvents = false;

        this.shutterSound = new Audio('assets/camera_shutter.mp3');
        try { this.shutterSound.load(); } catch (e) {}

        window.photoZone = this;
        this.ensureDOM();
    }

    ensureDOM() {
        this.dom = {
            screen: document.getElementById('photo-zone-screen'),
            video: document.getElementById('camera-preview'),
            layer: document.getElementById('sticker-layer'),
            stickerList: document.getElementById('sticker-list'),
            closeBtn: document.getElementById('close-photo-btn') || document.querySelector('.icon-close'),
            captureBtn: document.getElementById('capture-btn') || document.querySelector('.pz-capture-btn'),
            flipBtn: document.getElementById('flip-camera-btn') || document.querySelector('.icon-flip'),
            saveBtn: document.getElementById('save-photo-btn') || document.querySelector('.pz-save-btn'),
            retakeBtn: document.getElementById('retake-photo-btn') || document.querySelector('.pz-retake-btn'),
            renderCanvas: document.getElementById('photo-render-canvas')
        };

        if (this.dom.screen && !this.boundEvents) {
            this.boundEvents = true;
            this.init();
        }
    }

    init() {
        const bind = (btn, action) => {
            if (!btn) return;
            const h = (e) => {
                e.preventDefault();
                e.stopPropagation();
                action(e);
            };
            btn.onclick = h;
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
        this.ensureDOM();
        if (!this.dom.screen) return;
        if (this.isOpen) return;
        this.isOpen = true;
        console.log("PhotoZone: Opening... [v3.0.0]");

        // 1. Pause game & release AI eye-tracking camera first
        if (window.pauseGame) {
            await window.pauseGame();
        }
        if (this.game && (this.game.pause || this.game.pauseGame)) {
            if (this.game.pause) this.game.pause();
            else this.game.pauseGame();
        }

        // 2. Unlock or switch screen orientation to portrait (same as other games)
        try {
            if (screen.orientation) {
                if (screen.orientation.lock) {
                    screen.orientation.lock('portrait').catch(() => {
                        if (screen.orientation.unlock) screen.orientation.unlock();
                    });
                } else if (screen.orientation.unlock) {
                    screen.orientation.unlock();
                }
            }
        } catch (e) {}

        // 3. Conceal active game screens
        const idsToTrack = ['game-ui', 'app-container', 'start-screen', 'login-screen', 'game-container', 'game-screen', 'orb-stage', 'top-hud', 'mode-puzzle', 'mode-login', 'ui-panel', 'settings-overlay'];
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

        // 4. Show PhotoZone Screen
        this.dom.screen.classList.remove('hidden');
        this.dom.screen.classList.add('active');
        this.dom.screen.style.display = 'flex';

        this.clearLayer();
        this.renderStickers();
        await this.startCamera();
        if (initialStickerUrl) {
            this.addSticker(initialStickerUrl);
        }
    }

    async close() {
        if (!this.isOpen) return;
        this.isOpen = false;
        console.log("PhotoZone: Closing...");

        this.stopCamera();

        if (this.dom.screen) {
            this.dom.screen.style.display = 'none';
            this.dom.screen.classList.add('hidden');
            this.dom.screen.classList.remove('active');
        }

        if (this.previousLayout && this.previousLayout.length > 0) {
            this.previousLayout.forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    el.classList.add('active');
                    el.classList.remove('hidden');
                    if (id.includes('overlay') || id.includes('modal') || id.includes('panel')) {
                        el.style.display = 'flex';
                    } else {
                        el.style.display = (id === 'app-container' || id === 'game-ui' || id === 'orb-stage' || id === 'game-container' ? 'block' : 'flex');
                    }
                    el.style.visibility = 'visible';
                }
            });
        } else {
            const app = document.getElementById('app-container');
            if (app) {
                app.style.display = 'block';
                app.classList.remove('hidden');
                app.style.visibility = 'visible';
            }
        }

        // Restore landscape orientation for Eyecool
        try {
            if (screen.orientation && screen.orientation.lock) {
                screen.orientation.lock('landscape').catch(() => {});
            }
        } catch (e) {}
        if (window.fixLayout) setTimeout(window.fixLayout, 120);

        // Wait briefly for camera hardware release before resuming AI camera
        await new Promise(r => setTimeout(r, 350));

        if (this.game && (this.game.resume || this.game.resumeGame)) {
            if (this.game.resume) this.game.resume();
            else this.game.resumeGame();
        }
        if (window.resumeGame) window.resumeGame();
    }

    async startCamera() {
        try {
            this.stopCamera();
            // 450ms delay so Android/Samsung camera HAL releases the AI video track cleanly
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

            // Tier 1: Ideal facingMode with 1280x720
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

            // Tier 4: Generic video fallback
            if (!stream) {
                stream = await attemptStream({ video: true, audio: false });
            }

            this.stream = stream;

            if (this.dom.video && this.stream) {
                this.dom.video.style.display = 'block';
                this.dom.video.srcObject = this.stream;
                this.dom.video.setAttribute('playsinline', '');
                this.dom.video.setAttribute('autoplay', '');
                this.dom.video.playsInline = true;
                this.dom.video.muted = true;
                this.dom.video.autoplay = true;

                const play = () => {
                    if (!this.dom.video) return;
                    this.dom.video.play().catch(() => {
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

        this.stopCamera();
        await new Promise(r => setTimeout(r, 500));

        const nextMode = (this.facingMode === 'user') ? 'environment' : 'user';
        this.facingMode = nextMode;
        this.isMirror = (nextMode === 'user');

        await this.startCamera();
        this.isSwitching = false;
    }

    renderStickers() {
        this.ensureDOM();
        if (!this.dom.stickerList) return;
        this.dom.stickerList.innerHTML = '';
        const config = window.PHOTO_ZONE_CONFIG || { stickers: [] };
        const basePath = config.basePath || 'assets/';
        const stickers = config.stickers || [];

        // Sequential score-based unlock:
        // 1st sticker (index 0) is unlocked at 0 pts; each +100 pts unlocks 1 more sticker sequentially!
        const currentScore = (window.eyeGame && typeof window.eyeGame.score === 'number') ? window.eyeGame.score : 0;
        const scoreUnlockedCount = 1 + Math.floor(currentScore / 100);

        let unlockedIds = ['rp01'];
        try {
            const saved = localStorage.getItem('eyecool-unlocked-stickers');
            if (saved) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    unlockedIds = parsed;
                }
            }
            // Ensure all stickers up to scoreUnlockedCount are added sequentially
            for (let i = 0; i < Math.min(stickers.length, scoreUnlockedCount); i++) {
                if (stickers[i] && !unlockedIds.includes(stickers[i].id)) {
                    unlockedIds.push(stickers[i].id);
                }
            }
            localStorage.setItem('eyecool-unlocked-stickers', JSON.stringify(unlockedIds));
        } catch (e) {
            unlockedIds = ['rp01'];
        }

        stickers.forEach((sticker, index) => {
            const isUnlocked = (index === 0) || (index < scoreUnlockedCount) || unlockedIds.includes(sticker.id) || unlockedIds.includes(sticker.file);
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
                    alert(`일정 점수(${index * 100}점)를 달성하면 순서대로 스티커가 활성화됩니다!`);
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
        if (this._lastAddStickerTime && (now - this._lastAddStickerTime < 350)) return;
        this._lastAddStickerTime = now;

        const s = document.createElement('div');
        s.className = 'placed-sticker selected';
        s.style.backgroundImage = `url('${file}')`;
        s.dataset.scale = "1.0";
        s.dataset.rotation = "0";

        const lRect = this.dom.layer.getBoundingClientRect();
        const w = lRect.width || window.innerWidth;
        const h = lRect.height || window.innerHeight;

        s.style.left = (w / 2 - 60) + "px";
        s.style.top = (h / 2 - 60) + "px";

        const del = document.createElement('button');
        del.className = 'sticker-trash-btn';
        del.innerHTML = '✕';
        del.addEventListener('pointerdown', (e) => { e.stopPropagation(); s.remove(); });

        const rsz = document.createElement('button');
        rsz.className = 'sticker-transform-btn';
        rsz.innerHTML = '📐';
        rsz.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.initTransform(s, e); });

        s.appendChild(del);
        s.appendChild(rsz);
        s.addEventListener('pointerdown', (e) => { e.stopPropagation(); this.initDrag(s, e); });

        this.deselectAll();
        this.dom.layer.appendChild(s);
    }

    initDrag(el, e) {
        this.deselectAll();
        el.classList.add('selected');
        const sx = parseFloat(el.style.left), sy = parseFloat(el.style.top), mx = e.clientX, my = e.clientY;
        const mv = (me) => {
            el.style.left = (sx + (me.clientX - mx)) + "px";
            el.style.top = (sy + (me.clientY - my)) + "px";
        };
        const up = () => {
            document.removeEventListener('pointermove', mv);
            document.removeEventListener('pointerup', up);
        };
        document.addEventListener('pointermove', mv);
        document.addEventListener('pointerup', up);
    }

    initTransform(el, e) {
        this.deselectAll();
        el.classList.add('selected');
        const rect = el.getBoundingClientRect(), cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
        const sa = Math.atan2(e.clientY - cy, e.clientX - cx), sd = Math.hypot(e.clientX - cx, e.clientY - cy);
        const sr = parseFloat(el.dataset.rotation || 0), ss = parseFloat(el.dataset.scale || 1.0);
        const mv = (me) => {
            const ca = Math.atan2(me.clientY - cy, me.clientX - cx), cd = Math.hypot(me.clientX - cx, me.clientY - cy);
            el.dataset.rotation = sr + (ca - sa) * (180 / Math.PI);
            el.dataset.scale = Math.max(0.3, (cd / sd) * ss);
            el.style.transform = `rotate(${el.dataset.rotation}deg) scale(${el.dataset.scale})`;
        };
        const up = () => {
            document.removeEventListener('pointermove', mv);
            document.removeEventListener('pointerup', up);
        };
        document.addEventListener('pointermove', mv);
        document.addEventListener('pointerup', up);
    }

    deselectAll() {
        document.querySelectorAll('.placed-sticker').forEach(s => s.classList.remove('selected'));
    }

    clearLayer() {
        if (!this.dom.layer) return;
        this.dom.layer.innerHTML = '';
        this.dom.layer.style.display = 'block';
        if (this.dom.video) this.dom.video.style.display = 'block';
        if (this.dom.renderCanvas) this.dom.renderCanvas.style.display = 'none';
        if (this.dom.captureBtn) this.dom.captureBtn.classList.remove('hidden');
        if (this.dom.saveBtn) this.dom.saveBtn.classList.add('hidden');
        if (this.dom.retakeBtn) this.dom.retakeBtn.classList.add('hidden');
        this.isCapturing = false;
    }

    async capture() {
        if (this.isCapturing) return;
        try { this.shutterSound.currentTime = 0; this.shutterSound.play().catch(() => {}); } catch (e) {}
        this.isCapturing = true;
        this.deselectAll();

        const video = this.dom.video, canvas = this.dom.renderCanvas, ctx = canvas.getContext('2d');
        const vW = video.videoWidth, vH = video.videoHeight;
        if (!vW || !vH) { this.isCapturing = false; return; }

        const lRect = this.dom.layer.getBoundingClientRect();
        canvas.width = 1080;
        canvas.height = Math.round(1080 * ((lRect.height || 1080) / (lRect.width || 1080)));
        const cR = canvas.width / canvas.height;
        const vR = vW / vH;
        let sx, sy, sw, sh;

        if (vR > cR) { sh = vH; sw = vH * cR; sx = (vW - sw) / 2; sy = 0; }
        else { sw = vW; sh = vW / cR; sx = 0; sy = (vH - sh) / 2; }

        ctx.save();
        if (this.isMirror && this.facingMode === 'user') {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
        }
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        const stickers = this.dom.layer.querySelectorAll('.placed-sticker');
        const scale = canvas.width / (lRect.width || 360);

        for (const s of stickers) {
            const url = window.getComputedStyle(s).backgroundImage.slice(5, -2).replace(/['"]/g, '');
            const img = new Image();
            img.src = url;
            await new Promise(r => { img.onload = r; img.onerror = r; });

            const baseSize = 120;
            const scaleFactor = parseFloat(s.dataset.scale || 1.0);
            const left = parseFloat(s.style.left) || 0;
            const top = parseFloat(s.style.top) || 0;
            const centerX = (left + baseSize / 2) * scale;
            const centerY = (top + baseSize / 2) * scale;

            const relW = baseSize * scale * scaleFactor;
            const relH = baseSize * scale * scaleFactor;
            const rot = parseFloat(s.dataset.rotation) || 0;

            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(rot * Math.PI / 180);
            ctx.drawImage(img, -relW / 2, -relH / 2, relW, relH);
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
        link.download = `Eyecool_Photo_${Date.now()}.png`;
        link.href = this.dom.renderCanvas.toDataURL('image/png');
        link.click();
    }
}

window.PhotoZoneManager = PhotoZoneManager;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (!window.photoZone) window.photoZone = new PhotoZoneManager(window.eyeGame || null);
    });
} else {
    if (!window.photoZone) window.photoZone = new PhotoZoneManager(window.eyeGame || null);
}
