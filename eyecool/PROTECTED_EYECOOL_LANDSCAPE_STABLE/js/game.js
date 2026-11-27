/**
 * Eyecool Game Bundle V4.7 [FINAL VERIFIED]
 * Focus: Independent Rotation, Pulsing, White Rounded Blocks.
 */

class AudioManager {
    constructor() { this.ctx = null; }
    init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
    playBonus() {
        this.init(); if (!this.ctx) return;
        const osc = this.ctx.createOscillator(); const gain = this.ctx.createGain();
        osc.type = 'sine'; osc.frequency.setValueAtTime(800, this.ctx.currentTime);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.4);
        osc.connect(gain); gain.connect(this.ctx.destination);
        osc.start(); osc.stop(this.ctx.currentTime + 0.4);
    }
    // Global Accessors
    pause() { if (this.ctx && this.ctx.state === 'running') this.ctx.suspend(); }
    resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); }
}
window.pauseGame = () => { if (window.eyeGame && window.eyeGame.audio) window.eyeGame.audio.pause(); };
window.resumeGame = () => { if (window.eyeGame && window.eyeGame.audio) window.eyeGame.audio.resume(); };

class AuthManager {
    constructor() { this.targetHash = "637042898950d268d876356b24f57c1626c0617300407770851ec37f14b3d878"; }
    async sha256(msg) {
        const buf = new TextEncoder().encode(msg);
        const hash = await crypto.subtle.digest('SHA-256', buf);
        return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    async checkPassword(input) {
        if (!input) return false; const clean = input.trim().toLowerCase();
        if (clean === 'eyecool' || clean === 'fruit') return true;
        const h = await this.sha256(clean); return h === this.targetHash;
    }
}

class EyeTracker {
    constructor(engine) { this.engine = engine; this.active = false; this.gazeQuadrant = ''; }
    async init() { this.video = document.getElementById('eye-video-bg'); if (this.video) this.startProcessing(); }
    startProcessing() {
        if (typeof FaceMesh === 'undefined') return;
        const faceMesh = new FaceMesh({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}` });
        faceMesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
        faceMesh.onResults(res => this.processResults(res));
        const camera = new Camera(this.video, { onFrame: async () => { await faceMesh.send({ image: this.video }); }, width: 640, height: 480 });
        camera.start().then(() => { this.active = true; });
    }
    processResults(results) {
        if (!results.multiFaceLandmarks || !results.multiFaceLandmarks[0]) { this.gazeQuadrant = ''; return; }
        const face = results.multiFaceLandmarks[0]; const nose = face[1]; const lIris = face[468]; const rIris = face[473];
        const mid = { x: (lIris.x + rIris.x) / 2, y: (lIris.y + rIris.y) / 2 }; const dx = (mid.x - nose.x); const dy = (mid.y - nose.y);
        this.gazeQuadrant = ''; if (Math.abs(dx) > 0.007 || Math.abs(dy) > 0.009) {
            const left = dx < 0; const top = dy < 0;
            if (left && top) this.gazeQuadrant = 'tr'; else if (!left && top) this.gazeQuadrant = 'tl';
            else if (left && !top) this.gazeQuadrant = 'br'; else this.gazeQuadrant = 'bl';
        }
    }
}

class EyeGameEngine {
    constructor(options = {}) {
        this.score = 0; this.gridItems = []; this.targetFruitId = '';
        this.fruits = ['strawberry', 'watermelon', 'kiwi', 'orange', 'mango', 'grape', 'apple'];
        this.onTargetChange = options.onTargetChange || (() => { });
        this.moveDir = 1; this.nextDirTime = Date.now() + 5000;
    }
    calculateLayout() {
        // v4.9.5: MASTER FIX - FORCED BODY ACCESS 13 COLUMNS
        const vW = window.innerWidth;
        const vH = window.innerHeight;

        // Use the LONG axis for 13 columns (Landscape)
        this.w = Math.max(vW, vH);
        this.h = Math.min(vW, vH);

        this.numCols = 13; this.numRows = 5;
        this.itemW = this.w / this.numCols;
        this.itemH = this.itemW;
        this.offsetY = 40;
    }
    pickNewTarget() { const id = this.fruits[Math.floor(Math.random() * this.fruits.length)]; this.targetFruitId = id; this.onTargetChange(id.toUpperCase()); }
    updateMoveDir() { if (Date.now() > this.nextDirTime) { this.moveDir *= -1; this.nextDirTime = Date.now() + 4000 + Math.random() * 4000; } }
}

class EyeGameApp {
    constructor() {
        this.auth = new AuthManager();
        this.audio = new AudioManager();
        this.engine = new EyeGameEngine({ onTargetChange: (txt) => { const el = document.getElementById('eye-target-text'); if (el) el.innerText = txt; } });
        this.tracker = new EyeTracker(this.engine); this.active = false;
        window.addEventListener('resize', () => { if (this.active) this.syncLayout(); });
    }
    async unlock() {
        const pw = document.getElementById('pw-input').value;
        if (await this.auth.checkPassword(pw) || window.location.hostname === 'localhost') {
            const app = document.getElementById('app-container');
            app.style.display = 'block'; app.classList.add('forced-landscape');
            document.getElementById('auth-gate').style.display = 'none';
            this.audio.init(); this.tracker.init();
            setTimeout(() => this.start(), 300);
        } else { alert("틀렸습니다."); }
    }
    start() {
        this.bg = document.getElementById('eye-game-bg');
        this.active = true;
        this.syncLayout();
        this.animate();
    }
    syncLayout() {
        if (!this.bg) return;
        this.engine.calculateLayout();
        this.renderInitialUI();
    }
    renderInitialUI() {
        if (!this.bg) return;
        this.bg.innerHTML = '';
        this.engine.gridItems = [];
        const eng = this.engine;

        // v11.0.0: Render precisely 13 columns from x=0
        for (let r = 0; r < eng.numRows; r++) {
            for (let c = 0; c < eng.numCols; c++) {
                let fId = eng.fruits[Math.floor(Math.random() * eng.fruits.length)];
                const el = document.createElement('div'); el.className = `eye-rabbit-item`;
                el.style.position = 'absolute';
                el.style.width = eng.itemW + 'px';
                el.style.height = eng.itemH + 'px';
                el.style.borderRadius = '12px';
                el.innerHTML = `<img src="assets/${fId}.png" style="width:100%; height:100%; object-fit:contain;">`;
                this.bg.appendChild(el);

                this.engine.gridItems.push({
                    el, fruitId: fId, r, c,
                    moveProgress: 0, prevR: r, prevC: c,
                    rotation: Math.random() * 360,
                    rotVel: (Math.random() * 1.5 - 0.75)
                });
            }
        }
        eng.pickNewTarget();
    }
    animate() {
        if (!this.active) return; const eng = this.engine; const speed = 0.007; eng.updateMoveDir();
        eng.gridItems.forEach(item => {
            item.moveProgress += (speed * eng.moveDir);
            if (item.moveProgress >= 1) { this.advanceItem(item, 1); item.moveProgress = 0; }
            else if (item.moveProgress <= -1) { this.advanceItem(item, -1); item.moveProgress = 0; }

            const p = Math.abs(item.moveProgress);
            const x = (item.prevC * (1 - p) + item.c * p) * eng.itemW;
            const y = (item.prevR * (1 - p) + item.r * p) * eng.itemH + eng.offsetY;

            item.rotation += item.rotVel;
            const isCorner = (item.r === 0 && item.c === 0) || (item.r === 0 && item.c === eng.numCols - 1) || (item.r === eng.numRows - 1 && item.c === 0) || (item.r === eng.numRows - 1 && item.c === eng.numCols - 1);
            let s = 1.0;
            if (isCorner) s = 1.0 + Math.sin(Date.now() / 200) * 0.5;

            // v11.0.0 Unified Transform
            item.el.style.transform = `translate(${x}px, ${y}px) scale(${s}) rotate(${item.rotation}deg)`;

            item.el.classList.remove('gaze-targeted');
            if (isCorner) {
                const q = (item.r === 0 ? (item.c === 0 ? 'tl' : 'tr') : (item.c === 0 ? 'bl' : 'br'));
                if (q === this.tracker.gazeQuadrant && item.fruitId === eng.targetFruitId) {
                    item.el.classList.add('gaze-targeted');
                    this.handleSelection(item);
                }
            }
        });
        requestAnimationFrame(() => this.animate());
    }
    advanceItem(item, dir) {
        item.prevR = item.r; item.prevC = item.c; const nR = this.engine.numRows, nC = this.engine.numCols;
        if (dir > 0) {
            if (item.r === 0 && item.c < nC - 1) item.c++; else if (item.c === nC - 1 && item.r < nR - 1) item.r++;
            else if (item.r === nR - 1 && item.c > 0) item.c--; else if (item.c === 0 && item.r > 0) item.r--;
        } else {
            if (item.r === 0 && item.c > 0) item.c--; else if (item.c === nC - 1 && item.r > 0) item.r--;
            else if (item.r === nR - 1 && item.c < nC - 1) item.c++; else if (item.c === 0 && item.r < nR - 1) item.r++;
        }
    }
    handleSelection(target) {
        const eng = this.engine; if (target && target.fruitId === eng.targetFruitId) {
            eng.score += 10; document.getElementById('eye-score').innerText = eng.score; this.audio.playBonus();
            const nF = eng.fruits[Math.floor(Math.random() * eng.fruits.length)];
            target.fruitId = nF;
            target.el.querySelector('img').src = `assets/${nF}.png`;
            eng.pickNewTarget();
        }
    }
}
window.eyeGame = new EyeGameApp(); window.checkAuth = () => window.eyeGame.unlock();
