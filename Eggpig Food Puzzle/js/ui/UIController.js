/**
 * Fruit Rabbit Match Puzzle - UI Controller
 */

class UIController {
    constructor(game) {
        this.game = game;
        this.dom = {};
        this.cellCache = [];
    }

    init() {
        this.dom = {
            grid: document.getElementById('game-grid'),
            gridParent: document.getElementById('grid-parent'),
            score: document.getElementById('current-score'),
            level: document.getElementById('current-level'),
            timerBar: document.getElementById('timer-bar'),
            targetScore: document.getElementById('target-score'),
            startBtn: document.getElementById('start-btn'),
            startScreen: document.getElementById('start-screen'),
            gameScreen: document.getElementById('game-screen'),
            infoOverlay: document.getElementById('info-overlay'),
            nextStageBtn: document.getElementById('next-stage-btn'),
            resetBtn: document.getElementById('reset-btn'),
            totalScore: document.getElementById('total-score'),
            itemHammer: document.getElementById('item-hammer'),
            itemMagicMove: document.getElementById('item-magic-move'),
            countHammer: document.getElementById('count-hammer'),
            countMagic: document.getElementById('count-magic'),
            missionText: document.getElementById('mission-text'),
            feverBar: document.getElementById('fever-bar')
        };
    }

    showScreen(id) {
        const el = document.getElementById(id);
        if (el) el.classList.remove('hidden', 'screen-hidden');
    }

    hideScreen(id) {
        const el = document.getElementById(id);
        if (el) el.classList.add('hidden');
    }

    applyLocalization() {
        const s = GLOBAL_STRINGS[CURRENT_LANG];
        document.title = (CURRENT_LANG === 'ko') ? '과일 토끼 - 매치퍼즐' : 'Fruit Rabbit - Match Puzzle';

        const labels = document.querySelectorAll('.label');
        labels.forEach(el => {
            const text = el.innerText.trim();
            if (text === 'SCR' || text === '점수' || text === 'SCORE') el.innerText = s.score;
            if (text === 'STG' || text === '레벨' || text === 'LEVEL') el.innerText = s.level;
            if (text === 'GOAL' || text === '목표' || text === 'TARGET') el.innerText = s.target;
            if (text === 'TOT' || text === '누적 점수' || text === 'TOTAL') el.innerText = s.totalScore;

            if (text === 'LOG') el.innerText = (CURRENT_LANG === 'ko') ? '로그인' : 'LOGIN';
            if (text === 'OUT') el.innerText = (CURRENT_LANG === 'ko') ? '로그아웃' : 'OUT';
            if (text === 'RST') el.innerText = (CURRENT_LANG === 'ko') ? '초기화' : 'RESET';
            if (text === 'SET') el.innerText = (CURRENT_LANG === 'ko') ? '설정' : 'SET';
        });

        const startBtn = document.getElementById('start-btn');
        if (startBtn) startBtn.innerText = (CURRENT_LANG === 'ko') ? '게임 시작' : 'START GAME';
        const rankBtnIntro = document.querySelector('.rank-btn-intro');
        if (rankBtnIntro) rankBtnIntro.innerText = "TOP " + s.rank;

        const loginTitle = document.querySelector('#login-screen .login-title');
        if (loginTitle) loginTitle.innerText = s.login;
        const guestLoginBtn = document.getElementById('guest-login-btn');
        if (guestLoginBtn) guestLoginBtn.innerText = (s.guest || 'Guest') + " " + (s.login || 'Login');
        const userNameInput = document.getElementById('user-name');
        if (userNameInput) userNameInput.placeholder = s.enterName;

        document.querySelectorAll('.info-section h3').forEach(h => {
            const t = h.innerText.trim();
            if (t.includes('Nutrients')) h.innerText = s.nutrients;
            if (t.includes('Benefits') || t.includes('Health')) h.innerText = s.benefits;
            if (t.includes('Fun Fact')) h.innerText = s.funFact;
            if (t.includes('Pro Tip')) h.innerText = s.tip;
        });

        const clearText = document.querySelector('.clear-text-3d');
        if (clearText) clearText.innerText = s.gameClear;
    }

    updateHUD(score, level, totalScore, timerPercent) {
        if (this.dom.score) this.dom.score.innerText = String(score).padStart(4, '0');
        if (this.dom.level) this.dom.level.innerText = level;
        if (this.dom.totalScore) this.dom.totalScore.innerText = String(totalScore).padStart(4, '0');
        if (this.dom.timerBar) this.dom.timerBar.style.width = `${timerPercent}%`;
    }

    updateFeverUI(percent, isActive) {
        if (this.dom.feverBar) {
            this.dom.feverBar.style.width = `${Math.min(100, percent)}%`;
            this.dom.feverBar.parentElement.classList.toggle('skill-active', isActive);
        }
    }

    updateItemUI(activeItem, hammerCount, magicMoveCount) {
        this.dom.itemHammer.classList.toggle('active', activeItem === 'hammer');
        this.dom.itemMagicMove.classList.toggle('active', activeItem === 'magicMove');
        this.dom.countHammer.innerText = hammerCount;
        this.dom.countMagic.innerText = magicMoveCount;
    }

    updateMissionUI(mission, score) {
        if (!this.dom.missionText) return;
        const isKo = (CURRENT_LANG === 'ko');
        let text = "";
        if (!mission) return;

        if (mission.type === 'score') {
            text = isKo ? `점수: ${score} / ${mission.target}` : `${score} / ${mission.target} pts`;
        } else if (mission.type === 'collect') {
            const fruit = mission.collectFruit;
            // Lookup in LOCALIZED_FRUIT_DATA instead of FRUIT_DATA to be safe if FRUIT_DATA is not ready
            const fruitName = (fruit && LOCALIZED_FRUIT_DATA[fruit]) ? LOCALIZED_FRUIT_DATA[fruit][CURRENT_LANG].name : (isKo ? '과일' : 'Fruit');
            text = `${fruitName}: ${mission.current} / ${mission.target}`;
        }
        this.dom.missionText.innerText = text;
        if (this.dom.targetScore) this.dom.targetScore.innerText = mission.target;
    }

    showToast(msg) {
        const toast = document.createElement('div');
        toast.className = 'game-toast';
        toast.innerText = msg;
        this.dom.gridParent.appendChild(toast);
        setTimeout(() => toast.remove(), 2000);
    }

    renderGrid(grid, rows, cols, skillFruit) {
        this.dom.grid.innerHTML = '';
        this.dom.grid.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
        this.dom.grid.style.gridTemplateRows = `repeat(${rows}, 1fr)`;

        const fragment = document.createDocumentFragment();
        this.cellCache = [];

        for (let r = 0; r < rows; r++) {
            this.cellCache[r] = [];
            for (let c = 0; c < cols; c++) {
                const fruit = grid[r][c];
                const cell = this.createCellElement(r, c, fruit, skillFruit);
                this.cellCache[r][c] = cell;
                fragment.appendChild(cell);
            }
        }
        this.dom.grid.appendChild(fragment);
    }

    createCellElement(r, c, fruit, skillFruit) {
        const div = document.createElement('div');
        div.className = 'grid-cell';
        div.dataset.r = r;
        div.dataset.c = c;

        if (!fruit || fruit === 'brick') {
            if (fruit === 'brick') div.classList.add('brick');
            return div;
        }

        const token = document.createElement('div');
        token.className = 'fruit-token';

        const realFruit = fruit.split('_').pop();
        if (FRUIT_DATA[realFruit]) {
            const imgPath = `assets/${encodeURIComponent(FRUIT_DATA[realFruit].rabbit)}`;
            token.style.backgroundImage = `url("${imgPath}")`;
        }
        token.style.setProperty('--delay', `${Math.random() * -3}s`);

        if (realFruit === skillFruit) div.classList.add('skill-active');
        if (fruit.startsWith('line-h')) token.classList.add('special-line-h');
        else if (fruit.startsWith('line-v')) token.classList.add('special-line-v');
        else if (fruit.startsWith('rainbow')) token.classList.add('special-rainbow');
        else if (fruit.startsWith('ice_')) div.classList.add('ice');
        else if (fruit.includes('_bomb')) div.classList.add('special-bomb');
        else if (fruit.includes('_rocket')) div.classList.add('special-rocket');

        div.appendChild(token);
        return div;
    }

    getCellElement(r, c) {
        if (this.cellCache[r] && this.cellCache[r][c]) return this.cellCache[r][c];
        return document.querySelector(`.grid-cell[data-r="${r}"][data-c="${c}"]`);
    }

    updateView(grid, rows, cols, skillFruit) {
        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const cellEl = this.getCellElement(r, c);
                if (!cellEl) continue;

                const fruit = grid[r][c];
                const realFruit = (fruit && typeof fruit === 'string') ? fruit.split('_').pop() : null;
                const isSkill = realFruit === skillFruit;

                cellEl.classList.remove('shatter-3d', 'hint-shake', 'selected');
                if (cellEl.classList.contains('skill-active') !== isSkill) cellEl.classList.toggle('skill-active', isSkill);

                if (fruit === 'brick') {
                    if (!cellEl.classList.contains('brick')) {
                        cellEl.classList.add('brick');
                        cellEl.innerHTML = '';
                    }
                    continue;
                } else if (cellEl.classList.contains('brick')) {
                    cellEl.classList.remove('brick');
                }

                let token = cellEl.querySelector('.fruit-token');
                if (fruit) {
                    if (!token) {
                        token = document.createElement('div');
                        token.className = 'fruit-token';
                        token.style.setProperty('--delay', `${Math.random() * -3}s`);
                        cellEl.appendChild(token);
                    }
                    if (FRUIT_DATA[realFruit]) {
                        const imgPath = `assets/${encodeURIComponent(FRUIT_DATA[realFruit].rabbit)}`;
                        const newBg = `url("${imgPath}")`;
                        if (token.style.backgroundImage.replace(/'/g, '"') !== newBg) {
                            token.style.backgroundImage = newBg;
                        }
                        token.style.opacity = '1';
                        token.style.display = 'block';
                    }

                    const isLineH = fruit.startsWith('line-h');
                    const isLineV = fruit.startsWith('line-v');
                    const isRainbow = fruit.startsWith('rainbow');
                    const isIce = fruit.startsWith('ice_');

                    if (token.classList.contains('special-line-h') !== isLineH) token.classList.toggle('special-line-h', isLineH);
                    if (token.classList.contains('special-line-v') !== isLineV) token.classList.toggle('special-line-v', isLineV);
                    if (token.classList.contains('special-rainbow') !== isRainbow) token.classList.toggle('special-rainbow', isRainbow);
                    if (cellEl.classList.contains('ice') !== isIce) cellEl.classList.toggle('ice', isIce);
                } else if (token) {
                    token.style.opacity = '0';
                    token.style.display = 'none';
                }
            }
        }
    }

    createExplosionParticles(r, c, fruit) {
        if (!fruit) return;
        const cellEl = this.getCellElement(r, c);
        if (!cellEl) return;
        const rect = cellEl.getBoundingClientRect();
        const parentRect = this.dom.gridParent.getBoundingClientRect();
        const centerX = rect.left - parentRect.left + rect.width / 2;
        const centerY = rect.top - parentRect.top + rect.height / 2;

        let imgPath = '';
        if (fruit !== 'brick') {
            const realFruit = fruit.split('_').pop();
            if (FRUIT_DATA[realFruit]) {
                imgPath = `url("assets/${encodeURIComponent(FRUIT_DATA[realFruit].rabbit)}")`;
            }
        }

        const boomContainer = document.createElement('div');
        boomContainer.className = 'boom-container';
        this.dom.gridParent.appendChild(boomContainer);

        const flash = document.createElement('div');
        flash.className = 'boom-flash';
        boomContainer.appendChild(flash);

        for (let i = 0; i < 3; i++) {
            const puff = document.createElement('div');
            puff.className = 'puff';
            puff.style.left = `${centerX}px`;
            puff.style.top = `${centerY}px`;
            const size = 30 + Math.random() * 40;
            puff.style.width = size + 'px';
            puff.style.height = size + 'px';
            const angle = Math.random() * Math.PI * 2;
            const dist = 20 + Math.random() * 50;
            puff.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
            puff.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
            boomContainer.appendChild(puff);
        }
        setTimeout(() => boomContainer.remove(), 600);

        for (let i = 0; i < 6; i++) {
            const shard = document.createElement('div');
            shard.className = 'shard';
            shard.style.backgroundImage = imgPath;
            shard.style.backgroundPosition = `${Math.random() * 100}% ${Math.random() * 100}%`;
            shard.style.setProperty('--sx', `${centerX}px`);
            shard.style.setProperty('--sy', `${centerY}px`);
            shard.style.setProperty('--tx', `${centerX + (Math.random() - 0.5) * 400}px`);
            shard.style.setProperty('--ty', `${centerY + (Math.random() - 0.5) * 400}px`);
            shard.style.setProperty('--tz', `${200 + Math.random() * 200}px`);
            shard.style.setProperty('--rx', `${Math.random() * 720}deg`);
            shard.style.setProperty('--ry', `${Math.random() * 720}deg`);
            shard.style.setProperty('--ra', `${Math.random() * 360}deg`);
            this.dom.gridParent.appendChild(shard);
            setTimeout(() => shard.remove(), 1000);
        }
    }

    addScorePopup(r, c, text) {
        const el = this.getCellElement(r, c);
        if (!el) return;
        const popup = document.createElement('div');
        popup.className = 'score-popup';
        popup.innerText = text;
        el.appendChild(popup);
        setTimeout(() => popup.remove(), 600);
    }

    showMagicScore(r, c, points, combo) {
        const el = this.getCellElement(r, c);
        if (!el) return;
        const magic = document.createElement('div');
        magic.className = 'magic-score-3d';
        magic.innerHTML = `<div>+${points}</div><div class="combo-tag">${combo} ${CURRENT_LANG === 'ko' ? '콤보' : 'COMBO'}!</div>`;
        this.dom.gridParent.appendChild(magic);

        const rect = el.getBoundingClientRect();
        const parentRect = this.dom.gridParent.getBoundingClientRect();
        let left = rect.left - parentRect.left + rect.width / 2;
        let top = rect.top - parentRect.top + rect.height / 2;

        const marginX = 80, marginY = 50;
        left = Math.max(marginX, Math.min(parentRect.width - marginX, left));
        top = Math.max(marginY, Math.min(parentRect.height - marginY, top));

        magic.style.left = `${left}px`;
        magic.style.top = `${top}px`;
        setTimeout(() => magic.remove(), 1500);
    }

    triggerShake(type) {
        const container = document.getElementById('game-container');
        const cls = type === 'heavy' ? 'shake-heavy' : 'shake-lite';
        container.classList.add(cls);
        setTimeout(() => container.classList.remove(cls), type === 'heavy' ? 400 : 200);
    }
}
