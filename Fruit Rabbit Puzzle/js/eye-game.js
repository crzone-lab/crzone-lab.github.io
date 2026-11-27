/**
 * Eye Match Mini-Game Logic (High-Density Edition)
 * V1.1.0 - Camera-integrated & Eyecool Character Support
 * Double-Blink (Simulated by Double-Click/Tap) to capture!
 */
class EyeGameManager {
    constructor() {
        this.score = 0;
        this.active = false;
        this.rows = [];
        this.targetFruit = '';
        this.stream = null;

        // V1.1: Use characters from eyecool folder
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
            bg: document.getElementById('eye-game-bg'),
            score: document.getElementById('eye-score'),
            targetText: document.getElementById('eye-target-text'),
            closeBtn: document.getElementById('close-eye-btn'),
            eyeBtn: document.getElementById('eye-match-btn'),
            video: document.getElementById('eye-video-bg')
        };

        this.init();
    }

    init() {
        if (this.dom.eyeBtn) {
            this.dom.eyeBtn.addEventListener('click', () => this.start());
        }
        if (this.dom.closeBtn) {
            this.dom.closeBtn.addEventListener('click', () => this.stop());
        }

        // Global double-blink simulation (double click/tap)
        window.addEventListener('dblclick', (e) => this.handleSelection(e));

        // Mobile double tap polyfill
        let lastTap = 0;
        window.addEventListener('touchstart', (e) => {
            if (!this.active) return;
            const now = Date.now();
            if (now - lastTap < 350) {
                this.handleSelection(e.touches[0]);
            }
            lastTap = now;
        }, { passive: true });
    }

    async start() {
        if (!this.dom.screen) return;

        this.active = true;
        this.score = 0;
        this.updateScore();
        this.dom.screen.classList.remove('hidden');
        this.dom.screen.classList.add('active');

        await this.startCamera();
        this.createRows();
        this.pickNewTarget();
        this.animate();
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
            }
        } catch (err) {
            console.error("Camera failed for eye match:", err);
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

    createRows() {
        this.dom.bg.innerHTML = '';
        this.rows = [];
        const numRows = 5;
        for (let i = 0; i < numRows; i++) {
            const rowEl = document.createElement('div');
            rowEl.className = 'eye-row';
            const speed = (Math.random() * 1.5 + 1.5) * (i % 2 === 0 ? 1 : -1);

            const rData = {
                el: rowEl,
                x: Math.random() * -500,
                speed: speed,
                items: []
            };

            // Fill row with items (Using eyecool characters)
            for (let j = 0; j < 12; j++) {
                const fruit = this.fruits[Math.floor(Math.random() * this.fruits.length)];
                const item = document.createElement('div');
                item.className = 'eye-rabbit-item';
                item.dataset.fruit = fruit;

                const img = document.createElement('img');
                // Path points to eyecool characters
                img.src = `../eyecool/${encodeURIComponent(fruit)}.png`;
                item.appendChild(img);

                rowEl.appendChild(item);
                rData.items.push({ el: item, fruit: fruit });
            }

            this.dom.bg.appendChild(rowEl);
            this.rows.push(rData);
        }
    }

    pickNewTarget() {
        this.targetFruit = this.fruits[Math.floor(Math.random() * this.fruits.length)];
        // Extract Korean name if exists for better display
        let displayName = this.targetFruit;
        const match = displayName.match(/\((.*?)\)/);
        if (match) displayName = match[1];

        this.dom.targetText.innerText = displayName;

        // Visual feedback for target change
        this.dom.targetText.parentElement.style.transform = 'scale(1.2) perspective(800px) rotateX(10deg)';
        setTimeout(() => {
            this.dom.targetText.parentElement.style.transform = 'scale(1) perspective(800px) rotateX(10deg)';
        }, 300);
    }

    animate() {
        if (!this.active) return;

        const screenW = window.innerWidth;
        const screenH = window.innerHeight;
        const cornerW = screenW * 0.3; // Corner zone width
        const cornerH = screenH * 0.25; // Corner zone height

        this.rows.forEach(row => {
            row.x += row.speed;

            // Simple wrapping
            if (row.speed > 0 && row.x > 0) row.x = -1000;
            if (row.speed < 0 && row.x < -1000) row.x = 0;

            row.el.style.transform = `translateX(${row.x}px)`;

            // Check corner activation
            row.items.forEach(item => {
                const rect = item.el.getBoundingClientRect();
                const cx = rect.left + rect.width / 2;
                const cy = rect.top + rect.height / 2;

                const inZone =
                    (cx < cornerW && cy < cornerH + 100) ||
                    (cx > screenW - cornerW && cy < cornerH + 100) ||
                    (cx < cornerW && cy > screenH - cornerH) ||
                    (cx > screenW - cornerW && cy > screenH - cornerH);

                if (inZone) {
                    item.el.classList.add('pulsating');
                } else {
                    item.el.classList.remove('pulsating');
                }
            });
        });

        this.animId = requestAnimationFrame(() => this.animate());
    }

    handleSelection(e) {
        if (!this.active) return;

        const pulsators = document.querySelectorAll('.eye-rabbit-item.pulsating');
        let found = null;

        pulsators.forEach(p => {
            if (p.dataset.fruit === this.targetFruit) {
                found = p;
            }
        });

        if (found) {
            this.score += 100;
            this.updateScore();
            this.pickNewTarget();
            this.showMatchEffect(found);
            if (window.game && window.game.audio) window.game.audio.playBonus(1);
        } else {
            // Negative feedback
            this.dom.screen.style.backgroundColor = 'rgba(255,0,0,0.2)';
            setTimeout(() => { this.dom.screen.style.backgroundColor = 'transparent'; }, 200);
        }
    }

    updateScore() {
        this.dom.score.innerText = this.score;
    }

    showMatchEffect(el) {
        const rect = el.getBoundingClientRect();
        const splash = document.createElement('div');
        splash.className = 'eye-match-splash';
        splash.style.left = rect.left + 'px';
        splash.style.top = rect.top + 'px';
        splash.innerText = 'MATCH!';
        document.body.appendChild(splash);

        setTimeout(() => splash.remove(), 800);
    }
}

// Initialize Eye Game
window.addEventListener('DOMContentLoaded', () => {
    window.eyeGame = new EyeGameManager();
});
