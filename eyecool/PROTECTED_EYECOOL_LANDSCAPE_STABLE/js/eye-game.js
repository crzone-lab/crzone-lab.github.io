/**
 * Eye Match Mini-Game Logic (High-Density Edition)
 * V1.4.1 - Standalone Eyecool Edition with Auth
 */

// Simple SHA-256 function for browser
async function sha256(message) {
    const msgBuffer = new TextEncoder().encode(message);
    const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

class EyeGameManager {
    constructor() {
        this.score = 0;
        this.active = false;
        this.rowsData = [];
        this.targetFruitId = '';
        this.stream = null;
        this.faceMesh = null;
        this.gazeQuadrant = 'unknown';
        this.blinkTimes = [];
        this.lastEAR = 1;

        this.fruits = [
            { id: 'kp01', name: '시원한 눈' }, { id: 'kp02', name: '시원한 눈' }, { id: 'kp03', name: '시원한 눈' },
            { id: 'kp04', name: '시원한 눈' }, { id: 'gp01', name: '골드톡톡' }, { id: 'gp02', name: '골드톡톡' },
            { id: 'sp01', name: '스타톡톡' }, { id: 'sp02', name: '스타톡톡' }, { id: 'sp03', name: '스타톡톡' },
            { id: 'sp04', name: '스타톡톡' }, { id: 'op01', name: '오렌지톡톡' }, { id: 'rp01', name: '레인보우' },
            { id: 'rp02', name: '레인보우' }, { id: 'rp03', name: '레인보우' }, { id: 'rp04', name: '레인보우' }
        ];

        this.dom = {
            screen: document.getElementById('eye-game-screen'),
            bg: document.getElementById('eye-game-bg'),
            score: document.getElementById('eye-score'),
            targetText: document.getElementById('eye-target-text'),
            closeBtn: document.getElementById('close-eye-btn'),
            eyeBtn: document.querySelector('.eye-btn'),
            video: document.getElementById('eye-video-bg')
        };

        this.init();
    }

    init() {
        if (this.dom.eyeBtn) this.dom.eyeBtn.addEventListener('click', () => this.start());
        if (this.dom.closeBtn) this.dom.closeBtn.addEventListener('click', () => this.stop());

        // Hybrid selection: blink or tap
        window.addEventListener('dblclick', (e) => this.handleSelection(e));
        let lastTap = 0;
        window.addEventListener('touchstart', (e) => {
            if (!this.active) return;
            const now = Date.now();
            if (now - lastTap < 350) this.handleSelection(e.touches[0]);
            lastTap = now;
        }, { passive: true });

        this.initFaceTracker();
    }

    async initFaceTracker() {
        if (typeof FaceMesh === 'undefined') return;
        this.faceMesh = new FaceMesh({
            locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
        });

        this.faceMesh.setOptions({
            maxNumFaces: 1,
            refineLandmarks: true,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.faceMesh.onResults((res) => this.processResults(res));
    }

    processResults(results) {
        if (!this.active || !results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) {
            this.gazeQuadrant = 'unknown';
            return;
        }

        const face = results.multiFaceLandmarks[0];
        const nose = face[1];
        const leftIris = face[468];
        const rightIris = face[473];

        const eyeMid = { x: (leftIris.x + rightIris.x) / 2, y: (leftIris.y + rightIris.y) / 2 };

        const dx = eyeMid.x - nose.x;
        const dy = eyeMid.y - nose.y;

        const hDeadZone = 0.015;
        const vDeadZone = 0.02;

        if (Math.abs(dx) < hDeadZone && Math.abs(dy) < vDeadZone) {
            this.gazeQuadrant = 'center';
        } else {
            const left = dx < 0;
            const top = dy < 0;
            if (left && top) this.gazeQuadrant = 'tl';
            else if (!left && top) this.gazeQuadrant = 'tr';
            else if (left && !top) this.gazeQuadrant = 'bl';
            else this.gazeQuadrant = 'br';
        }

        // Blink Detection using EAR (Eye Aspect Ratio)
        const lidTop = face[159];
        const lidBottom = face[145];
        const lidInner = face[33];
        const lidOuter = face[133];

        const dist = (p1, p2) => Math.sqrt((p1.x - p2.x) ** 2 + (p1.y - p2.y) ** 2);
        const ear = (dist(lidTop, lidBottom)) / (dist(lidInner, lidOuter));

        if (ear < 0.22 && this.lastEAR >= 0.22) {
            this.handleBlink();
        }
        this.lastEAR = ear;
    }

    handleBlink() {
        if (!this.active) return;
        const now = Date.now();
        this.blinkTimes = this.blinkTimes.filter(t => now - t < 1000);
        this.blinkTimes.push(now);

        if (this.blinkTimes.length >= 2) {
            this.blinkTimes = [];
            this.handleSelection();
        }
    }

    async start() {
        if (!this.dom.screen) return;

        this.active = true;
        this.score = 0;
        this.updateScore();
        this.dom.screen.classList.remove('hidden');
        this.dom.screen.classList.add('active');

        await this.startCamera();
        this.calculateLayout();
        this.createRows();
        this.pickNewTarget();
        this.animate();

        if (window.game && window.game.audio) window.game.audio.playSwap();
    }

    async startCamera() {
        try {
            const constraints = {
                video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
                audio: false
            };
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            if (this.dom.video) {
                this.dom.video.srcObject = this.stream;
                if (window.Camera) {
                    const camera = new window.Camera(this.dom.video, {
                        onFrame: async () => {
                            if (this.active && this.faceMesh) {
                                await this.faceMesh.send({ image: this.dom.video });
                            }
                        },
                        width: 640,
                        height: 480
                    });
                    camera.start();
                }
            }
        } catch (err) {
            console.warn("Camera access denied or failed:", err);
        }
    }

    stop() {
        this.active = false;
        if (this.dom.screen) {
            this.dom.screen.classList.add('hidden');
            this.dom.screen.classList.remove('active');
        }
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        this.dom.bg.innerHTML = '';
        cancelAnimationFrame(this.animId);
    }

    calculateLayout() {
        const rect = this.dom.bg.getBoundingClientRect();
        const trueH = rect.height || 400; // Fallback
        const trueW = rect.width || 800;

        this.itemW = trueW / 8.5; // More items horizontally in landscape
        this.itemH = this.itemW;
        this.numRows = 6; // Fewer rows vertically
        this.spacing = 4;
        this.offsetY = (trueH - (this.numRows * (this.itemH + this.spacing))) / 2;
        this.containerW = trueW;
        this.containerH = trueH;
    }

    createRows() {
        this.dom.bg.innerHTML = '';
        ['tl', 'tr', 'bl', 'br'].forEach(pos => {
            const ind = document.createElement('div');
            ind.className = `eye-capture-indicator ${pos}`;
            this.dom.bg.appendChild(ind);
        });

        this.rowsData = [];
        const bgs = ['bg-pink', 'bg-blue', 'bg-yellow', 'bg-green', 'bg-purple', 'bg-orange'];
        const trueW = this.containerW;

        for (let r = 0; r < this.numRows; r++) {
            const rowEl = document.createElement('div');
            rowEl.className = 'eye-row';
            rowEl.style.height = `${this.itemH}px`;
            rowEl.style.top = `${r * (this.itemH + this.spacing) + this.offsetY}px`;

            const speed = (Math.random() * 2 + 1.5) * (r % 2 === 0 ? 1 : -1);
            const rData = { el: rowEl, x: Math.random() * -trueW, speed: speed, items: [] };

            const itemsPerRow = Math.ceil(trueW / (this.itemW + this.spacing)) * 3;
            for (let j = 0; j < itemsPerRow; j++) {
                const fruit = this.fruits[Math.floor(Math.random() * this.fruits.length)];
                const item = document.createElement('div');
                const bg = bgs[Math.floor(Math.random() * bgs.length)];
                item.className = `eye-rabbit-item ${bg}`;
                item.style.width = `${this.itemW}px`;
                item.style.height = `${this.itemH}px`;
                item.style.marginRight = `${this.spacing}px`;
                item.dataset.fruitId = fruit.id;
                const img = document.createElement('img');
                img.src = `assets/${encodeURIComponent(fruit.id)}.png`;
                item.appendChild(img);
                rowEl.appendChild(item);
                rData.items.push({ el: item, fruitId: fruit.id });
            }
            this.dom.bg.appendChild(rowEl);
            this.rowsData.push(rData);
        }
    }

    pickNewTarget() {
        const target = this.fruits[Math.floor(Math.random() * this.fruits.length)];
        this.targetFruitId = target.id;
        this.dom.targetText.innerText = target.name || target.id;
    }

    animate() {
        if (!this.active) return;
        const screenW = this.containerW || 800;
        const screenH = this.containerH || 400;
        const zoneW = screenW * 0.25; // Smaller percentage of width for landscape
        const zoneH = screenH * 0.40; // larger for height

        // Visual Gaze Feedback
        const zones = ['tl', 'tr', 'bl', 'br'];
        zones.forEach(z => {
            const el = document.querySelector(`.eye-capture-indicator.${z}`);
            if (el) {
                if (z === this.gazeQuadrant) el.classList.add('gaze-focused');
                else el.classList.remove('gaze-focused');
            }
        });

        const pgRect = this.dom.bg.getBoundingClientRect();

        // Unpredictable movement logic
        const now = Date.now();
        if (!this.lastSpeedChange || now - this.lastSpeedChange > 3000) {
            this.rowsData.forEach(row => {
                if (Math.random() > 0.6) {
                    row.speed *= (Math.random() > 0.5 ? -1.1 : -0.9);
                    // Cap speed
                    if (Math.abs(row.speed) > 5) row.speed *= 0.5;
                    if (Math.abs(row.speed) < 1) row.speed *= 2;
                }
            });
            this.lastSpeedChange = now;
        }

        this.rowsData.forEach(row => {
            row.x += row.speed;
            const totalWidth = row.items.length * (this.itemW + this.spacing);
            if (row.speed > 0 && row.x > 0) row.x = -totalWidth / 3;
            if (row.speed < 0 && row.x < -totalWidth / 3) row.x = 0;
            row.el.style.transform = `translateX(${row.x}px)`;

            row.items.forEach(item => {
                const rect = item.el.getBoundingClientRect();
                const lx = rect.left + rect.width / 2 - pgRect.left;
                const ly = rect.top + rect.height / 2 - pgRect.top;

                const inZone =
                    (lx < zoneW && ly < zoneH && this.gazeQuadrant === 'tl') ||
                    (lx > screenW - zoneW && ly < zoneH && this.gazeQuadrant === 'tr') ||
                    (lx < zoneW && ly > screenH - zoneH && this.gazeQuadrant === 'bl') ||
                    (lx > screenW - zoneW && ly > screenH - zoneH && this.gazeQuadrant === 'br');

                if (inZone) item.el.classList.add('pulsating');
                else item.el.classList.remove('pulsating');
            });
        });
        this.animId = requestAnimationFrame(() => this.animate());
    }

    handleSelection(e) {
        if (!this.active) return;
        const targetFound = this.rowsData.some(row => {
            const itemsInTarget = row.items.filter(item => item.el.classList.contains('pulsating') && item.fruitId === this.targetFruitId);
            if (itemsInTarget.length > 0) {
                const found = itemsInTarget[0].el;
                this.score += 10;
                this.updateScore();
                this.pickNewTarget();
                this.showMatchEffect(found);
                const newFruit = this.fruits[Math.floor(Math.random() * this.fruits.length)];
                found.dataset.fruitId = newFruit.id;
                found.querySelector('img').src = `assets/${encodeURIComponent(newFruit.id)}.png`;
                if (window.game && window.game.audio) window.game.audio.playBonus(1);
                return true;
            }
            return false;
        });

        if (!targetFound) {
            this.dom.screen.style.background = 'rgba(255,0,0,0.1)';
            setTimeout(() => { if (this.active) this.dom.screen.style.background = 'radial-gradient(circle at center, #1e1b4b 0%, #030712 100%)'; }, 200);
        }
    }

    updateScore() { this.dom.score.innerText = this.score; }
    showMatchEffect(el) {
        const rect = el.getBoundingClientRect();
        const splash = document.createElement('div');
        splash.className = 'eye-match-splash';
        splash.style.left = rect.left + 'px'; splash.style.top = rect.top + 'px';
        splash.innerText = 'MATCH!';
        document.body.appendChild(splash);
        setTimeout(() => splash.remove(), 800);
    }
}

// standalone run
window.eyeGame = new EyeGameManager();
