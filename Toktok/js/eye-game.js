/**
 * Eye Match Mini-Game Logic (Canvas 60FPS Edition)
 * V1.2.0 - High-Performance Canvas Refactor
 * Replaced DOM rows with a single Canvas to eliminate mobile stutter.
 */
class EyeGameManager {
    constructor() {
        this.score = 0;
        this.active = false;
        this.rows = [];
        this.targetFruit = '';
        this.stream = null;
        this.imgCache = {};
        this.isLoaded = false;

        this.fruits = [
            'Hallabong(한라봉)', 'Longan(용안_', 'Loquat fruit(비파)', 'Lychee', 'Mangosteen', 'Odi(오지)',
            'Passion fruit', 'Persimmon(감)', 'Rambutan', 'Sapodilla fruit(사포딜라)', 'Schisandra(오미자)',
            'Sugar Apple', 'apple', 'avocado', 'banana', 'berry(베리)', 'blueberries', 'cherry(체리)',
            'coconut', 'darae(다래)', 'dragon fruit', 'durian', 'fig(무화과)', 'gold kiwi(골드키위)',
            'grape', 'grapefruit', 'guava', 'jackfruit', 'jujube(대추)', 'kiwi', 'lime (라임)',
            'mango', 'melon', 'olive', 'orange', 'papaya', 'peach', 'pear(배)', 'pineapple',
            'pomegranate', 'pomero(포메로)', 'snake fruit(뱀과일)', 'strawberry', 'sweetie(스위티)',
            'tomoto(토마토)', 'watermelon', 'wax apple(왁스애플)', 'yuzu(유자)'
        ];

        this.dom = {
            screen: document.getElementById('eye-game-screen'),
            bg: document.getElementById('eye-game-bg'), // This will house our canvas
            score: document.getElementById('eye-score'),
            targetText: document.getElementById('eye-target-text'),
            closeBtn: document.getElementById('close-eye-btn'),
            eyeBtn: document.getElementById('eye-match-btn'),
            video: document.getElementById('eye-video-bg')
        };

        this.canvas = document.createElement('canvas');
        this.ctx = this.canvas.getContext('2d', { alpha: true });
        this.init();
    }

    async preloadImages() {
        if (this.isLoaded) return;
        const promises = this.fruits.map(f => {
            return new Promise(resolve => {
                const img = new Image();
                const cleanName = f.split('(')[0].trim();
                img.src = `assets/${encodeURIComponent(cleanName)}.png`;
                img.onload = () => { this.imgCache[f] = img; resolve(); };
                img.onerror = () => resolve(); // Skip failing ones
            });
        });
        await Promise.all(promises);
        this.isLoaded = true;
    }

    init() {
        if (this.dom.eyeBtn) this.dom.eyeBtn.addEventListener('click', () => this.start());
        if (this.dom.closeBtn) this.dom.closeBtn.addEventListener('click', () => this.stop());
        window.addEventListener('dblclick', (e) => this.handleSelection(e));

        let lastTap = 0;
        window.addEventListener('touchstart', (e) => {
            if (!this.active) return;
            const now = Date.now();
            if (now - lastTap < 350) this.handleSelection(e.touches[0]);
            lastTap = now;
        }, { passive: true });

        this.dom.bg.appendChild(this.canvas);
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    async start() {
        if (!this.dom.screen) return;
        this.active = true;
        this.score = 0;
        this.updateScore();
        this.dom.screen.classList.remove('hidden');
        this.dom.screen.classList.add('active');

        await this.preloadImages();
        await this.startCamera();
        this.createRows();
        this.pickNewTarget();
        this.animate();
    }

    async startCamera() {
        try {
            const constraints = { video: { facingMode: "user" }, audio: false };
            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            if (this.dom.video) this.dom.video.srcObject = this.stream;
        } catch (err) { console.error("Camera failed:", err); }
    }

    stop() {
        this.active = false;
        if (this.dom.screen) { this.dom.screen.classList.add('hidden'); this.dom.screen.classList.remove('active'); }
        if (this.stream) { this.stream.getTracks().forEach(t => t.stop()); this.stream = null; }
        cancelAnimationFrame(this.animId);
    }

    createRows() {
        this.rows = [];
        const numRows = 5;
        const rowHeight = this.canvas.height / numRows;
        for (let i = 0; i < numRows; i++) {
            const speed = (Math.random() * 2 + 2) * (i % 2 === 0 ? 1 : -1);
            const items = [];
            for (let j = 0; j < 15; j++) {
                items.push({
                    fruit: this.fruits[Math.floor(Math.random() * this.fruits.length)],
                    offsetX: j * 120
                });
            }
            this.rows.push({ y: i * rowHeight + rowHeight / 2, x: 0, speed, items });
        }
    }

    pickNewTarget() {
        this.targetFruit = this.fruits[Math.floor(Math.random() * this.fruits.length)];
        let displayName = this.targetFruit.split('(')[0].trim();
        this.dom.targetText.innerText = displayName;
    }

    animate() {
        if (!this.active) return;
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const cornerW = this.canvas.width * 0.3;
        const cornerH = this.canvas.height * 0.25;

        this.rows.forEach(row => {
            row.x += row.speed;
            if (row.x > 120) row.x = 0;
            if (row.x < -120) row.x = 0;

            row.items.forEach(it => {
                let dx = row.x + it.offsetX;
                // Wrapping logic
                while (dx < -100) dx += 1800;
                while (dx > 1700) dx -= 1800;

                const img = this.imgCache[it.fruit];
                if (img) {
                    const size = 80;
                    const inZone = (dx < cornerW && row.y < cornerH + 100) ||
                        (dx > this.canvas.width - cornerW && row.y < cornerH + 100) ||
                        (dx < cornerW && row.y > this.canvas.height - cornerH) ||
                        (dx > this.canvas.width - cornerW && row.y > this.canvas.height - cornerH);

                    it.isPulsating = inZone;
                    it.lastX = dx;
                    it.lastY = row.y;

                    if (inZone) {
                        ctx.save();
                        ctx.shadowBlur = 15; ctx.shadowColor = 'rgba(255,255,255,0.8)';
                        ctx.drawImage(img, dx - size / 2, row.y - size / 2, size, size);
                        ctx.restore();
                    } else {
                        ctx.globalAlpha = 0.6;
                        ctx.drawImage(img, dx - size / 2, row.y - size / 2, size, size);
                        ctx.globalAlpha = 1.0;
                    }
                }
            });
        });

        this.animId = requestAnimationFrame(() => this.animate());
    }

    handleSelection(e) {
        if (!this.active) return;
        let matchFound = false;
        this.rows.forEach(row => {
            row.items.forEach(it => {
                if (it.isPulsating && it.fruit === this.targetFruit) {
                    matchFound = true;
                    this.score += 100;
                    this.updateScore();
                    this.pickNewTarget();
                    this.showMatchEffect(it.lastX, it.lastY);
                }
            });
        });
    }

    updateScore() { this.dom.score.innerText = this.score; }

    showMatchEffect(x, y) {
        const splash = document.createElement('div');
        splash.className = 'eye-match-splash';
        splash.style.left = x + 'px'; splash.style.top = y + 'px';
        splash.innerText = 'MATCH!';
        document.body.appendChild(splash);
        setTimeout(() => splash.remove(), 800);
    }
}
