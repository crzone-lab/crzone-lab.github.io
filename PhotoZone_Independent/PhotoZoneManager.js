/**
 * ============================================================================
 * 📸 STANDALONE UNIFIED PHOTOZONE MANAGER (FROZEN GOLD MASTER - v6.5.0)
 * ============================================================================
 * 
 * DESIGNED FOR: Vanilla JS & React 3D/2D games (iPhone iOS, Android, Desktop)
 * KEY FEATURES:
 *   - Synchronous metadata & forced playsinline for iOS Safari support.
 *   - Clean hardware device track termination preventing camera freezes.
 *   - Square 1080x1080 Center Crop with robust aspect ratio calculation.
 *   - Scale-invariant coordinate projection for placed stickers (No stretching/squashing!).
 *   - Auto-restores parent layouts & pauses/resumes caller games.
 * 
 * ⚠️ WARNING: DO NOT MODIFY THIS FILE. IT IS CODE-LOCKED FOR STABILITY.
 * ============================================================================
 */

class PhotoZoneManager {
    /**
     * @param {Object} gameInstance - Optional parent game instance with .pause() / .resume()
     */
    constructor(gameInstance = null) {
        this.game = gameInstance;
        this.stream = null;
        this.facingMode = 'user'; // 'user' (front) or 'environment' (back)
        this.isMirror = true;
        this.isCapturing = false;
        this.previousLayout = [];
        this.wasInLoginScreen = false;
        
        // Audio feedback (Requires click/touch trigger permission)
        this.shutterSound = new Audio('camera_shutter.mp3');

        // Core DOM references (Ensure these exist in your index.html)
        this.dom = {
            screen: document.getElementById('photo-zone-screen'),
            video: document.getElementById('camera-preview'),
            layer: document.getElementById('sticker-layer'),
            renderCanvas: document.getElementById('photo-render-canvas'),
            stickerList: document.getElementById('sticker-list'),
            closeBtn: document.querySelector('.icon-close'),
            flipBtn: document.querySelector('.icon-flip'),
            captureBtn: document.querySelector('.pz-capture-btn'),
            saveBtn: document.querySelector('.pz-save-btn'),
            retakeBtn: document.querySelector('.pz-retake-btn')
        };

        this.initEvents();
    }

    /**
     * Initialize touch and click event bindings with touch-action protection.
     */
    initEvents() {
        const bind = (btn, action, useClick = false) => {
            if (!btn) return;
            const handler = (e) => { 
                e.preventDefault(); 
                e.stopPropagation(); 
                action(e); 
            };
            if (useClick) {
                btn.addEventListener('click', handler);
            } else {
                btn.addEventListener('pointerdown', handler, { passive: false });
            }
        };

        bind(this.dom.closeBtn, () => this.close(), true);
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

    /**
     * Open the PhotoZone screen, auto-pausing parent games and storing previous visible screens.
     */
    async open() {
        console.log("PhotoZone [v6.5.0 MASTER]: Opening...");
        
        // Layout Restoration Map: Add any screen element IDs used in your game here
        const idsToTrack = ['login-screen', 'start-screen', 'ui-panel', 'touch-controls', 'game-canvas', 'game-over', 'stage-clear-overlay'];
        this.previousLayout = [];
        this.wasInLoginScreen = false;

        const loginScreen = document.getElementById('login-screen') || document.getElementById('start-screen');
        if (loginScreen && window.getComputedStyle(loginScreen).display !== 'none') {
            this.wasInLoginScreen = true;
        }

        // Conceal existing screens and keep a track record
        idsToTrack.forEach(id => {
            const el = document.getElementById(id);
            if (el && window.getComputedStyle(el).display !== 'none') {
                this.previousLayout.push(id);
                el.style.display = 'none';
                el.classList.add('hidden');
            }
        });

        // Activate PhotoZone UI
        if (this.dom.screen) {
            this.dom.screen.classList.add('active');
            this.dom.screen.classList.remove('hidden');
            this.dom.screen.style.display = 'flex';
        }

        // Call optional pause hooks
        if (this.game && this.game.pauseGame) this.game.pauseGame();
        if (this.game && this.game.pause) this.game.pause();
        if (window.pauseGame) window.pauseGame();

        this.renderStickers();
        this.startCamera();
    }

    /**
     * Close the PhotoZone screen, stopping hardware cameras and restoring layouts cleanly.
     */
    close() {
        console.log("PhotoZone [v6.5.0 MASTER]: Closing...");
        this.stopCamera();

        // Release hardware device resources instantly
        if (this.stream) {
            this.stream.getTracks().forEach(track => {
                track.enabled = false;
                track.stop();
            });
            this.stream = null;
        }

        if (this.dom.screen) {
            this.dom.screen.classList.remove('active');
            this.dom.screen.classList.add('hidden');
            this.dom.screen.style.display = 'none';
        }

        // Restore precisely what was visible before opening PhotoZone
        if (this.previousLayout && this.previousLayout.length > 0) {
            this.previousLayout.forEach(id => {
                const el = document.getElementById(id);
                if (el) {
                    el.classList.remove('hidden');
                    if (id === 'ui-panel') {
                        el.style.display = 'flex';
                    } else {
                        el.style.display = 'block';
                    }
                }
            });
        } else {
            // Absolute Fallback based on pre-open state
            if (this.wasInLoginScreen) {
                const el = document.getElementById('login-screen') || document.getElementById('start-screen');
                if (el) el.style.display = 'block';
            } else {
                const fallbacks = ['ui-panel', 'game-canvas', 'touch-controls'];
                fallbacks.forEach(id => {
                    const el = document.getElementById(id);
                    if (el) {
                        el.classList.remove('hidden');
                        el.style.display = id === 'ui-panel' ? 'flex' : 'block';
                    }
                });
            }
        }

        // Call optional resume hooks
        if (!this.wasInLoginScreen) {
            if (this.game && this.game.resumeGame) this.game.resumeGame();
            if (this.game && this.game.resume) this.game.resume();
            if (window.resumeGame) window.resumeGame();
        }
    }

    /**
     * Start the camera stream using device-escalating fallback structures.
     */
    async startCamera() {
        try {
            this.stopCamera();
            await new Promise(r => setTimeout(r, 200)); // Brief throttle to let hardware clear

            const attempt = async (constraints) => {
                try { 
                    return await navigator.mediaDevices.getUserMedia(constraints); 
                } catch (e) { 
                    return null; 
                }
            };

            let stream = null;
            if (this.facingMode === 'user') {
                // Front Camera ideal parameters
                stream = await attempt({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
                if (!stream) stream = await attempt({ video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
                if (!stream) stream = await attempt({ video: { facingMode: 'user' }, audio: false });
            } else {
                // Back Camera ideal parameters
                stream = await attempt({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
                if (!stream) stream = await attempt({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
                if (!stream) stream = await attempt({ video: { facingMode: 'environment' }, audio: false });
            }

            if (!stream) throw new Error("HardwareCameraAccessFailed");
            this.stream = stream;

            if (this.dom.video) {
                this.dom.video.srcObject = stream;
                this.dom.video.setAttribute('playsinline', '');
                this.dom.video.setAttribute('muted', '');
                
                // Flip camera mirroring for Front Cam
                this.dom.video.style.transform = (this.isMirror && this.facingMode === 'user') ? 'scaleX(-1)' : 'scaleX(1)';

                const play = () => {
                    if (!this.dom.video) return;
                    this.dom.video.play().catch(() => {
                        // iOS/Mobile browser security: play on next user gesture
                        const tapToPlay = () => { 
                            if (this.dom.video) this.dom.video.play(); 
                            window.removeEventListener('pointerdown', tapToPlay); 
                        };
                        window.addEventListener('pointerdown', tapToPlay);
                    });
                };
                this.dom.video.onloadedmetadata = play;
                setTimeout(play, 300);
            }
        } catch (e) {
            console.error("PhotoZone Camera Initialization Failed:", e);
        }
    }

    /**
     * Stop active camera stream, releasing hardware resource locks.
     */
    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        if (this.dom.video) {
            this.dom.video.srcObject = null;
            this.dom.video.pause();
        }
    }

    /**
     * Swap between front and back camera streams with an asynchronous throttle.
     */
    async switchCamera() {
        this.stopCamera();
        await new Promise(r => setTimeout(r, 500));
        this.facingMode = (this.facingMode === 'user') ? 'environment' : 'user';
        this.isMirror = (this.facingMode === 'user');
        this.startCamera();
    }

    /**
     * Render the list of available stickers from CONFIG.
     */
    renderStickers() {
        if (!this.dom.stickerList) return;
        this.dom.stickerList.innerHTML = '';
        
        // Reads from globally configured stickers config
        const config = window.PHOTO_ZONE_CONFIG || { stickers: [] };
        const basePath = config.basePath || './';
        const stickers = config.stickers || [];

        stickers.forEach(sticker => {
            const path = `${basePath}${sticker.file}`;
            const item = document.createElement('div');
            item.className = 'sticker-item';
            
            const img = document.createElement('img');
            img.src = path;
            item.appendChild(img);
            
            item.addEventListener('click', () => this.addSticker(path));
            this.dom.stickerList.appendChild(item);
        });
    }

    /**
     * Add a sticker to the workspace layer with transformation capabilities.
     * @param {string} file - Path to sticker asset file
     */
    addSticker(file) {
        const s = document.createElement('div');
        s.className = 'placed-sticker selected';
        s.style.backgroundImage = `url('${file}')`;
        s.dataset.scale = "1.0"; 
        s.dataset.rotation = "0";
        
        const lRect = this.dom.layer.getBoundingClientRect();
        s.style.left = (lRect.width / 2 - 60) + "px"; 
        s.style.top = (lRect.height / 2 - 60) + "px";

        // Trash action button
        const del = document.createElement('button'); 
        del.className = 'sticker-trash-btn'; 
        del.innerHTML = '✕';
        del.addEventListener('pointerdown', (e) => { 
            e.stopPropagation(); 
            s.remove(); 
        });
        
        // Transform action button
        const rsz = document.createElement('button'); 
        rsz.className = 'sticker-transform-btn'; 
        rsz.innerHTML = '📐';
        rsz.addEventListener('pointerdown', (e) => { 
            e.stopPropagation(); 
            this.initTransform(s, e); 
        });
        
        s.appendChild(del); 
        s.appendChild(rsz);
        s.addEventListener('pointerdown', (e) => { 
            e.stopPropagation(); 
            this.initDrag(s, e); 
        });

        this.deselectAll(); 
        this.dom.layer.appendChild(s);
    }

    initDrag(el, e) {
        this.deselectAll(); 
        el.classList.add('selected');
        
        const sx = parseFloat(el.style.left);
        const sy = parseFloat(el.style.top);
        const mx = e.clientX;
        const my = e.clientY;
        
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
        
        const rect = el.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        
        const sa = Math.atan2(e.clientY - cy, e.clientX - cx);
        const sd = Math.hypot(e.clientX - cx, e.clientY - cy);
        const sr = parseFloat(el.dataset.rotation || 0);
        const ss = parseFloat(el.dataset.scale || 1.0);
        
        const mv = (me) => {
            const ca = Math.atan2(me.clientY - cy, me.clientX - cx);
            const cd = Math.hypot(me.clientX - cx, me.clientY - cy);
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

    /**
     * Clear all placed stickers and restore layout buttons for retaking photos.
     */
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

    /**
     * High-Precision Square Canvas Capture.
     * Captures the live video and overlays all placed stickers without any stretching/squashing.
     */
    async capture() {
        if (this.isCapturing) return;
        
        // Play shutter sound
        try { 
            this.shutterSound.currentTime = 0; 
            this.shutterSound.play().catch(() => { }); 
        } catch (e) { }
        
        this.isCapturing = true;
        this.deselectAll();

        const video = this.dom.video;
        const canvas = this.dom.renderCanvas;
        const ctx = canvas.getContext('2d');
        
        // Dimensions check
        const vW = video.videoWidth;
        const vH = video.videoHeight;
        if (!vW || !vH) { 
            this.isCapturing = false; 
            return; 
        }

        const lRect = this.dom.layer.getBoundingClientRect();
        
        // FORCE PERFECT SQUARE (1080x1080) FOR PREMIUM HIGHEST RESOLUTION OUTPUT
        canvas.width = 1080;
        canvas.height = 1080;
        
        // 1. Draw Video (Center Crop for Square)
        const vR = vW / vH;
        let sx, sy, sw, sh;
        if (vR > 1) { 
            // Landscape video stream
            sw = vH; 
            sh = vH; 
            sx = (vW - sw) / 2; 
            sy = 0;
        } else { 
            // Portrait/Square video stream
            sw = vW; 
            sh = vW; 
            sx = 0; 
            sy = (vH - sh) / 2;
        }
        
        ctx.save();
        if (this.isMirror && this.facingMode === 'user') { 
            ctx.translate(canvas.width, 0); 
            ctx.scale(-1, 1); 
        }
        ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
        ctx.restore();

        // 2. Overlay Stickers with High-Precision Uniform Scaling Coordinates
        const stickers = this.dom.layer.querySelectorAll('.placed-sticker');
        
        // Scale factor: Projects CSS coordinates to high-res 1080px canvas
        const scale = canvas.width / lRect.width;
        
        // Calculate vertical offset compensation in case lRect layer height does not match square canvas height
        const layerHeightInCanvas = lRect.height * scale;
        const offsetY = (canvas.height - layerHeightInCanvas) / 2;
        
        for (const s of stickers) {
            // Extracts background image url cleanly
            const url = window.getComputedStyle(s).backgroundImage.slice(5, -2).replace(/['"]/g, '');
            const img = new Image(); 
            img.src = url;
            
            // Wait for image load
            await new Promise(r => { 
                img.onload = r; 
                img.onerror = r; 
            });
            
            ctx.save();
            const lx = parseFloat(s.style.left) || 0;
            const ly = parseFloat(s.style.top) || 0;
            const sc = parseFloat(s.dataset.scale) || 1.0;
            const rot = parseFloat(s.dataset.rotation) || 0;

            // Compute center pivot coordinates for the 150x150px CSS sticker
            const finalX = (lx + 75) * scale;
            const finalY = (ly + 75) * scale + offsetY;
            
            ctx.translate(finalX, finalY);
            ctx.rotate(rot * Math.PI / 180);
            
            // UNIFORM SCALING PREVENTS SQUASHING/STRETCHING
            ctx.scale(sc * scale, sc * scale);
            
            // Draw centered around pivot
            ctx.drawImage(img, -75, -75, 150, 150);
            ctx.restore();
        }
        
        // Hide camera preview and overlay the captured canvas
        this.dom.video.style.display = 'none'; 
        this.dom.layer.style.display = 'none';
        canvas.style.display = 'block';
        
        this.dom.captureBtn.classList.add('hidden'); 
        this.dom.saveBtn.classList.remove('hidden'); 
        this.dom.retakeBtn.classList.remove('hidden');
        this.isCapturing = false;
    }

    /**
     * Download the rendered canvas photo to device storage.
     */
    savePhoto() {
        const link = document.createElement('a');
        link.download = `FruitRabbit_Photo_${Date.now()}.png`;
        link.href = this.dom.renderCanvas.toDataURL('image/png');
        link.click();
    }
}

// Global Export
window.PhotoZoneManager = PhotoZoneManager;
