/**
 * EyeGameRenderer - DOM rendering, item creation, and animations
 */
class EyeGameRenderer {
    constructor(domElements) {
        this.dom = domElements;
        this.bgs = ['bg-pink', 'bg-blue', 'bg-yellow', 'bg-green', 'bg-purple', 'bg-orange'];
    }

    renderRows(engine) {
        this.dom.bg.innerHTML = '';
        // v8.0.0: REMOVED GHOST INDICATORS THAT WERE CLIPPING THE SCREEN
        engine.rowsData = [];

        for (let r = 0; r < engine.numRows; r++) {
            const rowEl = document.createElement('div');
            rowEl.className = 'eye-row';
            rowEl.style.height = `${engine.itemH}px`;
            rowEl.style.top = `${r * (engine.itemH + engine.spacing) + engine.offsetY}px`;

            const speed = (Math.random() * 2 + 1.5) * (r % 2 === 0 ? 1 : -1);
            const rData = { el: rowEl, x: Math.random() * -trueW, speed: speed, items: [] };

            const itemsPerRow = Math.max(Math.ceil(trueW / (engine.itemW + engine.spacing)) * 3, 15);
            for (let j = 0; j < itemsPerRow; j++) {
                const fruit = engine.fruits[Math.floor(Math.random() * engine.fruits.length)];
                const item = document.createElement('div');
                const bg = this.bgs[Math.floor(Math.random() * this.bgs.length)];

                item.className = `eye-rabbit-item ${bg}`;
                item.style.width = `${engine.itemW}px`;
                item.style.height = `${engine.itemH}px`;
                item.style.marginRight = `${engine.spacing}px`;
                item.dataset.fruitId = fruit.id;

                const img = document.createElement('img');
                img.src = `assets/${encodeURIComponent(fruit.id)}.png`;
                item.appendChild(img);
                rowEl.appendChild(item);
                rData.items.push({ el: item, fruitId: fruit.id });
            }
            this.dom.bg.appendChild(rowEl);
            engine.rowsData.push(rData);
        }
    }

    updateGazeIndicators(gazeQuadrant) {
        const zones = ['tl', 'tr', 'bl', 'br'];
        zones.forEach(z => {
            const el = this.dom.bg.querySelector(`.eye-capture-indicator.${z}`);
            if (el) {
                if (z === gazeQuadrant) el.classList.add('gaze-focused');
                else el.classList.remove('gaze-focused');
            }
        });
    }

    animateRows(engine, gazeQuadrant) {
        const zoneW = engine.containerW * 0.25;
        const zoneH = engine.containerH * 0.40;
        const pgRect = this.dom.bg.getBoundingClientRect();

        engine.rowsData.forEach(row => {
            row.el.style.transform = `translateX(${row.x}px)`;

            row.items.forEach(item => {
                const rect = item.el.getBoundingClientRect();
                const lx = rect.left + rect.width / 2 - pgRect.left;
                const ly = rect.top + rect.height / 2 - pgRect.top;

                const inZone =
                    (lx < zoneW && ly < zoneH && gazeQuadrant === 'tl') ||
                    (lx > engine.containerW - zoneW && ly < zoneH && gazeQuadrant === 'tr') ||
                    (lx < zoneW && ly > engine.containerH - zoneH && gazeQuadrant === 'bl') ||
                    (lx > engine.containerW - zoneW && ly > engine.containerH - zoneH && gazeQuadrant === 'br');

                if (inZone) item.el.classList.add('pulsating');
                else item.el.classList.remove('pulsating');
            });
        });
    }

    showMatchSplash(el) {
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

window.EyeGameRenderer = EyeGameRenderer;
