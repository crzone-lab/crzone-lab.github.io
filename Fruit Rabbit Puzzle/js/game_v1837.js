/**
 * Fruit Rabbit Match Puzzle - v1.8.36 (Modularized Edition)
 */

class FruitRabbitGame {
    constructor() {
        // 1. Constants & Core Config (Updated to 5x9 as requested)
        this.cols = 5;
        this.rows = 9;
        this.itemCost = 500;
        this.maxTimer = 60;

        // 2. Modules
        this.audio = new AudioManager();
        this.ui = new UIController(this);
        this.logic = new GameEngine(this.rows, this.cols);

        // 3. Game State
        this.score = 0;
        this.totalScore = 0;
        this.level = 1;
        this.currentPlayer = "Guest";
        this.timer = this.maxTimer;
        this.state = 'IDLE'; // IDLE, BUSY, LOADING, WON, GAMEOVER
        this.isStarted = false; // Add state tracker
        this.isPaused = false;

        this.selectedCell = null;
        this.isDragging = false;
        this.dragStartCell = null;
        this.idleTimer = 0;
        this.hintCell = null;
        this.possibleMoves = [];
        this.lastMatchTime = 0;
        this.comboStreak = 0;
        this.fever = 0;
        this.isFever = false;

        // 4. Items & Missions
        this.hammerCount = 1;
        this.magicMoveCount = 1;
        this.activeItem = null;
        this.guideShown = false;
        this.mission = null;

        // 5. Data Setup
        this.coreFruits = [];
        this.extraFruits = [];
        this.activeFruits = [];

        // 6. Initialization
        this.photoZone = new PhotoZoneManager(this);
        this.init();
        this.initFruitPools(); // Call early
        this.restoreUserData();
        this.preloadAssets();
        this.setupVisibilityHandler();
    }

    init() {
        this.ui.init();
        this.ui.applyLocalization();
        this.attachCoreListeners();

        // v1.8.5: Start background systems (butterflies, etc.) immediately on init
        this.startBackgroundSystems();

        // Defer non-critical setup
        setTimeout(() => {
            this.setupItemListeners();
            setInterval(() => this.checkIdle(), 1000);
        }, 1000);

        // Direct Entry: Bypass start screen and go straight to game
        this.currentPlayer = "Guest";
        this.isStarted = true;
        this.startGame();
    }

    restoreUserData() {
        try {
            const savedUser = localStorage.getItem('fruit-rabbit-user');
            if (savedUser) {
                const data = JSON.parse(savedUser);
                const inputName = document.getElementById('user-name');
                const inputPhone = document.getElementById('user-phone');
                if (inputName) inputName.value = data.name || "";
                if (inputPhone) inputPhone.value = data.phone || "";
                this.currentPlayer = data.name || "Guest";
            }
        } catch (e) {
            console.warn("Could not restore user data", e);
            this.currentPlayer = "Guest";
        }
    }

    preloadAssets() {
        setTimeout(() => {
            const allAssets = Object.keys(FRUIT_DATA).map(f => getFruitAssetPath(f));
            this.preloadImages(allAssets);
        }, 300);
    }

    preloadImages(urls) {
        return Promise.all(urls.map(url => {
            return new Promise((resolve) => {
                const img = new Image();
                img.onload = () => {
                    if (img.decode) img.decode().then(resolve).catch(resolve);
                    else resolve();
                };
                img.onerror = resolve;
                img.src = url;
            });
        }));
    }

    setupVisibilityHandler() {
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden) {
                const resetScroll = () => {
                    window.scrollTo(0, 0);
                    if (typeof window.setVH === 'function') window.setVH();
                };
                resetScroll();
                setTimeout(resetScroll, 100);
                setTimeout(resetScroll, 500);
            }
        });
    }

    attachCoreListeners() {
        // --- Unified v1.8.13: Login integrated into Start Screen ---
        const startBtn = document.getElementById('start-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                if (this.audio) this.audio.init();
                const ni = document.getElementById('start-user-name');
                const pi = document.getElementById('start-user-phone');
                const nick = (ni && ni.value) ? ni.value.trim() : "Guest";
                this.currentPlayer = nick || "Guest";
                try {
                    localStorage.setItem('fruit-rabbit-user', JSON.stringify({
                        name: this.currentPlayer,
                        phone: (pi && pi.value) ? pi.value : ""
                    }));
                } catch (e) {}
                if (this.audio) this.audio.playSwap();
                
                // [V1.8.35] Trigger Fullscreen on Game Start
                if (window.FullScreenManager) window.FullScreenManager.toggle();

                this.isStarted = true;
                this.ui.hideScreen('start-screen');
                this.startGame();
            });
        }

        const startSettingsBtn = document.getElementById('start-settings-btn');
        if (startSettingsBtn) {
            startSettingsBtn.addEventListener('click', () => this.toggleSettings(true));
        }

        // --- Other Listeners ---
        this.ui.dom.nextStageBtn.addEventListener('click', async () => {
            if (this.state === 'WON_PROCESSED') await this.nextLevel();
            else if (this.state === 'GAMEOVER') await this.startGame();
            else this.ui.dom.infoOverlay.classList.add('hidden');
        });

        this.ui.dom.resetBtn.addEventListener('click', () => this.resetGame());
        
        const sb = document.getElementById('settings-btn');
        if (sb) sb.addEventListener('click', () => this.toggleSettings(true));

        const csb = document.getElementById('close-settings-btn');
        if (csb) csb.addEventListener('click', () => this.toggleSettings(false));

        const rb = document.getElementById('rank-btn');
        if (rb) rb.addEventListener('click', () => this.showLeaderboard());

        const crb = document.getElementById('close-rank-btn');
        if (crb) crb.addEventListener('click', () => document.getElementById('leaderboard-overlay').classList.add('hidden'));

        // Policy Links
        const bbt = document.getElementById('btn-terms');
        if (bbt) bbt.addEventListener('click', () => this.showPolicy('terms'));
        const bbp = document.getElementById('btn-privacy');
        if (bbp) bbp.addEventListener('click', () => this.showPolicy('privacy'));
        const bts = document.getElementById('back-to-settings');
        if (bts) bts.addEventListener('click', () => document.getElementById('policy-content').classList.add('hidden'));

        // Audio/Vibrate Toggles
        const ts = document.getElementById('toggle-sound');
        if (ts) ts.addEventListener('click', () => this.toggleSound());
        const tv = document.getElementById('toggle-vibrate');
        if (tv) tv.addEventListener('click', () => this.toggleVibration());

        // --- Photo Zone Listeners (v1.8.25) ---
        const openPZ = () => { if(this.photoZone) this.photoZone.open(); };
        ['photo-zone-btn', 'start-photo-btn', 'info-photo-btn', 'reward-photo-btn'].forEach(id => {
            const btn = document.getElementById(id);
            if(btn) btn.addEventListener('click', openPZ);
        });
    }

    setupItemListeners() {
        this.ui.dom.itemHammer.addEventListener('click', () => this.toggleItem('hammer'));
        this.ui.dom.itemMagicMove.addEventListener('click', () => this.toggleItem('magicMove'));
    }

    initFruitPools() {
        const allFruits = Object.keys(LOCALIZED_FRUIT_DATA);
        // Add grape to core fruits to solve the "slow loading" issue
        this.coreFruits = ['strawberry', 'orange', 'kiwi', 'apple', 'watermelon', 'grape'].filter(f => FRUIT_DATA[f]);
        this.extraFruits = allFruits.filter(f => !this.coreFruits.includes(f) && FRUIT_DATA[f]);
        if (this.coreFruits.length === 0) {
            applyLanguage();
            this.coreFruits = ['strawberry', 'orange', 'kiwi', 'apple', 'watermelon', 'grape'].filter(f => FRUIT_DATA[f]);
            this.extraFruits = allFruits.filter(f => !this.coreFruits.includes(f) && FRUIT_DATA[f]);
        }
    }

    startBackgroundSystems() {
        if (this.initSystemsStarted) return;
        this.initSystemsStarted = true;
        this.setupInputEvents();
        this.startBlinkLoop();
        this.initButterflySystem();
    }

    // --- State & Logic Coordination ---

    async updateLevelDifficulty() {
        this.maxTimer = Math.max(20, 60 - (this.level * 2));
        this.targetScoreValue = 500 + (this.level * 300);
        this.initMission();
        this.createGrid();
    }

    initMission() {
        const types = ['score', 'collect'];
        if (this.level >= 3) types.push('collect_special');
        const type = types[Math.floor(Math.random() * types.length)];

        const collectFruit = (this.activeFruits && this.activeFruits.length > 0)
            ? this.activeFruits[Math.floor(Math.random() * this.activeFruits.length)]
            : 'strawberry';

        this.mission = {
            type: type,
            target: type === 'score' ? this.targetScoreValue : (type === 'collect' ? 15 + this.level : 5 + Math.floor(this.level / 2)),
            current: 0,
            collectFruit: type === 'collect' ? collectFruit : null
        };
        this.ui.updateMissionUI(this.mission, this.score);
    }

    createGrid() {
        const rotatingExtra = this.extraFruits[(this.level - 1) % this.extraFruits.length];
        this.activeFruits = [...this.coreFruits, rotatingExtra].filter(f => f && FRUIT_DATA[f]);
        this.logic.grid = this.logic.createGrid(this.level, this.activeFruits);
        this.possibleMoves = this.logic.findAllPossibleMoves(this.level);
        this.ui.renderGrid(this.logic.grid, this.rows, this.cols, this.skillFruit);
    }

    async handleCellInteraction(r, c) {
        if (this.state !== 'IDLE') return;
        this.resetIdle();

        if (this.activeItem === 'hammer') {
            await this.useHammer(r, c);
            return;
        }

        if (!this.selectedCell) this.selectCell(r, c);
        else {
            const { r: r1, c: c1 } = this.selectedCell;
            const dR = Math.abs(r1 - r), dC = Math.abs(c1 - c);
            const dist = (this.activeItem === 'magicMove') ? 2 : 1;

            if ((dR === 0 && dC > 0 && dC <= dist) || (dC === 0 && dR > 0 && dR <= dist)) {
                // Block brick/ice swapping
                if (this.isBlocked(r1, c1) || this.isBlocked(r, c)) {
                    this.deselectCell();
                    this.audio.playFail();
                    if (this.logic.grid[r1][c1]?.startsWith('ice') || this.logic.grid[r][c]?.startsWith('ice')) {
                        this.showToast("Ice is frozen!");
                    }
                    return;
                }
                let force = false;
                if (this.activeItem === 'magicMove') {
                    this.magicMoveCount--;
                    this.activeItem = null;
                    this.ui.updateItemUI(this.activeItem, this.hammerCount, this.magicMoveCount);
                    force = true;
                }
                this.deselectCell();
                this.audio.playSwap();
                await this.swapCells({ r: r1, c: c1 }, { r, c }, force);
            } else {
                this.deselectCell();
                this.selectCell(r, c);
            }
        }
    }

    isBlocked(r, c) {
        const f = this.logic.grid[r][c];
        return f === 'brick' || (f && f.startsWith('ice_'));
    }

    async swapCells(cell1, cell2, force = false) {
        if (this.state !== 'IDLE') return;
        this.state = 'BUSY';
        try {
            const f1 = this.logic.grid[cell1.r][cell1.c];
            const f2 = this.logic.grid[cell2.r][cell2.c];
            await this.animateSwapVisual(cell1, cell2);
            this.logic.grid[cell1.r][cell1.c] = f2;
            this.logic.grid[cell2.r][cell2.c] = f1;
            this.updateView();

            if (f1.startsWith('rainbow') || f2.startsWith('rainbow')) {
                await this.activateRainbowBomb(cell1.r, cell1.c, cell2.r, cell2.c);
                return;
            }

            const matches = this.logic.getAllMatches(this.level);
            if (matches.length > 0) await this.processTurn();
            else if (force) {
                this.possibleMoves = this.logic.findAllPossibleMoves(this.level);
                this.state = 'IDLE';
            } else {
                this.audio.playFail();
                await new Promise(res => setTimeout(res, 250));
                await this.animateSwapVisual(cell1, cell2);
                this.logic.grid[cell1.r][cell1.c] = f1;
                this.logic.grid[cell2.r][cell2.c] = f2;
                this.updateView();
                this.state = 'IDLE';
            }
        } catch (e) {
            console.error("Swap Error:", e);
            this.state = 'IDLE';
            this.updateView();
        } finally {
            if (this.state === 'BUSY') this.state = 'IDLE';
        }
    }

    async processTurn() {
        let matches = this.logic.getAllMatches(this.level);
        let combo = 0;
        while (matches.length > 0) {
            if (['WON', 'WON_PROCESSED', 'GAMEOVER'].includes(this.state)) break;
            this.audio.playMatch(combo);
            await new Promise(r => setTimeout(r, 100));
            await this.handleMatches(matches);
            const drops = this.logic.refillGrid(this.activeFruits);
            await this.animateRefill(drops);
            this.updateView();
            matches = this.logic.getAllMatches(this.level);
            combo++;
        }

        if (['WON', 'WON_PROCESSED', 'GAMEOVER'].includes(this.state)) return;

        // Win check first (before no-moves check)
        if (this.mission && this.mission.current >= this.mission.target) {
            this.state = 'WON';
            setTimeout(() => this.handleWin(), 300);
            return;
        }

        // No moves check only if game still active
        this.possibleMoves = this.logic.findAllPossibleMoves(this.level);
        if (this.possibleMoves.length === 0) {
            await this.handleNoMoves();
        }

        // Set IDLE - swapCells finally will also catch this
        if (this.state === 'BUSY') {
            this.state = 'IDLE';
            this.resetIdle();
        }
    }

    async handleNoMoves() {
        this.showToast("No more moves! Shuffling...");
        this.audio.playFail();
        await new Promise(r => setTimeout(r, 1000));
        this.logic.shuffle(this.level, this.activeFruits);
        this.updateView();
        this.possibleMoves = this.logic.findAllPossibleMoves(this.level);
    }

    async handleMatches(matches) {
        if (this.mission && this.mission.type === 'collect_special' && matches.length >= 3) this.mission.current++;

        const now = Date.now();
        const isCombo = (now - this.lastMatchTime < 2500);
        this.comboStreak = isCombo ? this.comboStreak + 1 : 0;
        this.lastMatchTime = now;

        const multiplier = this.isFever ? 3 : 1;
        const points = (matches.length * 10 + this.comboStreak * 30) * multiplier;

        if (!this.isFever) {
            this.fever = Math.min(100, this.fever + (matches.length * 2));
            if (this.fever >= 100) this.startFever();
        }

        this.score += points;
        this.totalScore += points;
        this.ui.updateHUD(this.score, this.level, this.totalScore, (this.timer / this.maxTimer) * 100);

        if (this.mission && this.mission.type === 'score') this.mission.current = Math.min(this.mission.target, this.score);

        if (this.comboStreak > 0) this.audio.playBonus(this.comboStreak);
        this.ui.triggerShake(matches.length > 5 ? 'heavy' : 'lite');

        const creations = this.logic.identifySpecialCreations(matches);

        for (let i = 0; i < matches.length; i++) {
            const m = matches[i];
            const fruit = this.logic.getRealFruit(m.r, m.c);
            setTimeout(() => {
                this.ui.getCellElement(m.r, m.c)?.classList.add('shatter-3d');
                this.ui.createExplosionParticles(m.r, m.c, fruit);
            }, i * 30);

            if (i === 0) {
                if (this.comboStreak > 1) this.ui.showMagicScore(m.r, m.c, points, this.comboStreak);
                else this.ui.addScorePopup(m.r, m.c, `+${points}`);
            }

            if (this.mission && this.mission.type === 'collect' && fruit === this.mission.collectFruit) this.mission.current++;

            this.breakNeighbors(m.r, m.c);
            this.logic.grid[m.r][m.c] = null;
        }

        this.ui.updateFeverUI(this.fever, this.isFever);
        this.ui.updateMissionUI(this.mission, this.score);

        creations.forEach(s => { if (this.logic.grid[s.r]) this.logic.grid[s.r][s.c] = s.type; });
        await new Promise(r => setTimeout(r, 350));
    }

    breakNeighbors(r, c) {
        const ns = [{ r: r - 1, c }, { r: r + 1, c }, { r, c: c - 1 }, { r, c: c + 1 }];
        ns.forEach(n => {
            const f = (this.logic.grid[n.r] && this.logic.grid[n.r][n.c]) ? this.logic.grid[n.r][n.c] : null;
            if (!f) return;
            if (f === 'brick') {
                this.logic.grid[n.r][n.c] = null;
                this.ui.getCellElement(n.r, n.c)?.classList.add('shatter-3d');
                this.ui.createExplosionParticles(n.r, n.c, 'brick');
            } else if (f.startsWith('ice_')) {
                this.logic.grid[n.r][n.c] = f.replace('ice_', '');
                const el = this.ui.getCellElement(n.r, n.c);
                if (el) {
                    el.classList.remove('ice');
                    el.classList.add('ice-shatter');
                    this.audio.playLand();
                }
            }
        });
    }

    // --- Core Systems & Helpers ---

    startFever() {
        this.isFever = true;
        this.ui.updateFeverUI(100, true);
        this.showToast("FEVER TIME!!!");
        setTimeout(() => {
            this.isFever = false;
            this.fever = 0;
            this.ui.updateFeverUI(0, false);
        }, 8000);
    }

    async useHammer(r, c) {
        const f = this.logic.grid[r][c];
        if (!f) return;
        this.state = 'BUSY';
        try {
            this.hammerCount--;
            this.activeItem = null;
            this.ui.updateItemUI(null, this.hammerCount, this.magicMoveCount);
            this.audio.playShudder();
            this.ui.getCellElement(r, c)?.classList.add('shatter-3d');
            this.ui.createExplosionParticles(r, c, f);
            this.logic.grid[r][c] = null;
            await new Promise(r => setTimeout(r, 300));
            const drops = this.logic.refillGrid(this.activeFruits);
            await this.animateRefill(drops);
            await this.processTurn();
        } catch (e) {
            console.error('Hammer error:', e);
        } finally {
            if (this.state === 'BUSY') this.state = 'IDLE';
        }
    }

    toggleItem(type) {
        if (this.state !== 'IDLE') return;
        this.audio.playSwap();
        if (this.activeItem === type) this.activeItem = null;
        else {
            let count = type === 'hammer' ? this.hammerCount : this.magicMoveCount;
            if (count <= 0 && this.totalScore >= this.itemCost) {
                this.totalScore -= this.itemCost;
                if (type === 'hammer') this.hammerCount++; else this.magicMoveCount++;
                this.ui.updateHUD(this.score, this.level, this.totalScore, (this.timer / this.maxTimer) * 100);
                this.showToast("Item Bought!");
                count = 1;
            }
            if (count > 0) this.activeItem = type;
            else this.showToast("Not enough score");
        }
        this.ui.updateItemUI(this.activeItem, this.hammerCount, this.magicMoveCount);
    }

    // --- Visual Effects & Animation Helpers ---

    async animateSwapVisual(c1, c2) {
        const el1 = this.ui.getCellElement(c1.r, c1.c), el2 = this.ui.getCellElement(c2.r, c2.c);
        if (!el1 || !el2) return;
        const b1 = el1.getBoundingClientRect(), b2 = el2.getBoundingClientRect();
        const dx = b2.left - b1.left, dy = b2.top - b1.top;
        el1.style.zIndex = el2.style.zIndex = '100';
        el1.style.transition = el2.style.transition = 'transform 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        el1.style.transform = `translate(${dx}px, ${dy}px)`;
        el2.style.transform = `translate(${-dx}px, ${-dy}px)`;
        await new Promise(r => setTimeout(r, 350));
        el1.style.transition = el2.style.transition = 'none';
        el1.style.transform = el2.style.transform = el1.style.zIndex = el2.style.zIndex = '';
    }

    async animateRefill(drops) {
        if (drops.length === 0) return;
        this.audio.playFall();
        const promises = drops.map(async (d) => {
            const el = this.ui.getCellElement(d.toR, d.toC);
            if (!el) return;
            await new Promise(r => setTimeout(r, d.toC * 15));
            let token = el.querySelector('.fruit-token') || document.createElement('div');
            if (!token.parentElement) el.appendChild(token);
            token.className = 'fruit-token falling';
            const f = d.fruit.split('_').pop();
            if (FRUIT_DATA[f]) token.style.backgroundImage = `url("${getFruitAssetPath(f)}")`;
            token.style.transform = `translateY(-${(d.toR - d.fromR) * (el.offsetHeight || 60)}px)`;
            token.style.opacity = '1';
            // Use setTimeout instead of requestAnimationFrame (rAF can freeze when tab is backgrounded)
            await new Promise(r => setTimeout(r, 20));
            token.style.transform = 'translateY(0)';
            await new Promise(r => setTimeout(r, 150));
            token.classList.remove('falling');
            token.classList.add('landing-bounce');
            this.audio.playLand();
            setTimeout(() => token.classList.remove('landing-bounce'), 250);
        });
        await Promise.all(promises);
    }

    updateView() {
        this.ui.updateView(this.logic.grid, this.rows, this.cols, this.skillFruit);
    }

    // --- Input Handling ---

    setupInputEvents() {
        const g = this.ui.dom.grid;
        g.addEventListener('mousedown', e => this.onInputStart(e));
        g.addEventListener('touchstart', e => this.onInputStart(e), { passive: false });
        window.addEventListener('mousemove', e => this.onInputMove(e));
        window.addEventListener('touchmove', e => this.onInputMove(e), { passive: false });
        window.addEventListener('mouseup', () => this.onInputEnd());
        window.addEventListener('touchend', () => this.onInputEnd());
    }

    onInputStart(e) {
        if (this.state !== 'IDLE') return;
        const target = e.target.closest('.grid-cell');
        if (!target) return;
        e.preventDefault();
        this.resetIdle();
        this.audio.init();
        this.isDragging = true;
        this.dragStartCell = { r: parseInt(target.dataset.r), c: parseInt(target.dataset.c) };
        this.handleCellInteraction(this.dragStartCell.r, this.dragStartCell.c);
    }

    onInputMove(e) {
        if (!this.isDragging || !this.dragStartCell || this.state !== 'IDLE') return;
        const touch = e.touches ? e.touches[0] : e;
        const target = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('.grid-cell');
        if (target) {
            const r = parseInt(target.dataset.r), c = parseInt(target.dataset.c);
            if (r !== this.dragStartCell.r || c !== this.dragStartCell.c) {
                const dR = Math.abs(r - this.dragStartCell.r), dC = Math.abs(c - this.dragStartCell.c);
                const dist = (this.activeItem === 'magicMove') ? 2 : 1;
                if ((dR === 0 && dC === dist) || (dC === 0 && dR === dist)) {
                    this.handleCellInteraction(r, c);
                    this.onInputEnd();
                }
            }
        }
    }

    onInputEnd() { this.isDragging = false; this.dragStartCell = null; }

    // --- Overlay & UI Navigation ---

    showLogin() {
        this.ui.dom.startScreen.classList.remove('active');
        this.ui.dom.loginScreen.classList.add('active');
    }

    startGame() {
        console.log("!!! START GAME v1.8.20 !!!");
        try {
            const ls = document.getElementById('login-screen');
            const gs = document.getElementById('game-screen');
            const ss = document.getElementById('start-screen');
            if (ls) { ls.classList.remove('active'); ls.style.setProperty('display', 'none', 'important'); }
            if (ss) { ss.classList.remove('active'); ss.style.setProperty('display', 'none', 'important'); }
            if (gs) { gs.classList.add('active'); gs.style.setProperty('display', 'flex', 'important'); }
        } catch (e) { }

        try {
            if (this.ui && this.ui.dom && this.ui.dom.infoOverlay) {
                this.ui.dom.infoOverlay.classList.add('hidden');
            }

            // Ensure fruit pools are ready
            if (typeof applyLanguage === 'function') applyLanguage();
            this.initFruitPools();

            this.score = 0;
            this.totalScore = 0;
            this.level = 1;
            this.state = 'IDLE';

            this.updateLevelDifficulty().then(() => {
                this.startBackgroundSystems();
                this.startTimer();
                if (this.ui && this.ui.updateHUD) this.ui.updateHUD(0, 1, 0, 100);
            }).catch(e => {
                console.error("Init Error", e);
                this.state = 'IDLE';
            });
        } catch (e) {
            console.error("Start Game Crash", e);
            this.state = 'IDLE';
        }
    }

    pauseGame() {
        if (this.state === 'IDLE' || this.state === 'BUSY') {
            this.prevState = this.state;
            this.state = 'PAUSED';
        }
    }

    resumeGame() {
        if (this.state === 'PAUSED') {
            this.state = this.prevState || 'IDLE';
        }
    }

    async retryLevel() {
        this.ui.dom.infoOverlay.classList.add('hidden');
        this.score = 0;
        this.state = 'IDLE';
        await this.updateLevelDifficulty();
        this.startTimer();
        this.showToast(`RETRY LEVEL ${this.level}!`);
    }

    async nextLevel() {
        this.ui.dom.infoOverlay.classList.add('hidden');
        this.level++;
        this.score = 0;
        this.state = 'IDLE';
        await this.updateLevelDifficulty();
        this.startTimer();
        this.showToast(`LEVEL ${this.level} START!`);
    }

    async resetGame() {
        this.ui.dom.infoOverlay.classList.add('hidden');
        this.initFruitPools();
        this.level = 1; this.score = 0; this.totalScore = 0; this.state = 'IDLE';
        this.ui.updateHUD(0, 1, 0, 100);
        await this.updateLevelDifficulty();
        this.startTimer();
    }

    selectCell(r, c) {
        this.selectedCell = { r, c };
        this.ui.getCellElement(r, c)?.classList.add('selected');
        this.audio.playSwap();
    }

    deselectCell() {
        if (this.selectedCell) {
            this.ui.getCellElement(this.selectedCell.r, this.selectedCell.c)?.classList.remove('selected');
            this.selectedCell = null;
        }
    }

    async handleWin() {
        if (this.state === 'WON_PROCESSED') return;
        this.state = 'WON_PROCESSED';
        clearInterval(this.timerInterval);
        this.saveScore();
        this.audio.playBonus(10);

        const overlay = document.getElementById('clear-overlay');
        const avatar = document.getElementById('clear-rabbit-avatar');
        if (overlay && avatar) {
            const extra = this.extraFruits.length > 0 ? this.extraFruits[(this.level - 1) % this.extraFruits.length] : Object.keys(FRUIT_DATA)[0];
            avatar.style.backgroundImage = `url("${getFruitAssetPath(extra)}")`;
            overlay.classList.remove('hidden');
            overlay.classList.add('active');
            overlay.style.display = 'flex';
            overlay.style.pointerEvents = 'auto';

            let dismissed = false; // Guard: prevent double-call
            const dismiss = () => {
                if (dismissed) return;
                dismissed = true;
                overlay.classList.remove('active');
                overlay.classList.add('hidden');
                overlay.style.display = 'none';
                overlay.style.pointerEvents = 'none';
                overlay.removeEventListener('click', dismiss);
                const nextFruit = this.extraFruits.length > 0 ? this.extraFruits[this.level % this.extraFruits.length] : extra;
                this.showFruitInfo(true, nextFruit);
            };
            overlay.addEventListener('click', dismiss);
            setTimeout(dismiss, 3000);
        }
    }

    handleGameOver() {
        if (this.state === 'GAMEOVER' || this.state === 'WON_PROCESSED') return;
        this.state = 'GAMEOVER';
        clearInterval(this.timerInterval);
        this.audio.playFail();
        this.saveScore();
        // Safe fruit selection with fallback
        const fruit = (this.extraFruits && this.extraFruits.length > 0)
            ? this.extraFruits[(this.level - 1) % this.extraFruits.length]
            : (this.activeFruits && this.activeFruits.length > 0 ? this.activeFruits[0] : Object.keys(FRUIT_DATA)[0]);
        setTimeout(() => this.showFruitInfo(false, fruit, true), 800);
    }

    startTimer() {
        if (this.timerInterval) clearInterval(this.timerInterval);
        this.timer = this.maxTimer;
        this.timerInterval = setInterval(() => {
            // Don't count down during animations (BUSY) or when overlay/special states active
            if (this.state === 'IDLE' && this.ui.dom.infoOverlay.classList.contains('hidden')) {
                this.timer--;
                this.ui.dom.timerBar.style.width = `${(this.timer / this.maxTimer) * 100}%`;
                if (this.timer <= 0) {
                    clearInterval(this.timerInterval);
                    this.timerInterval = null;
                    if (this.score >= this.targetScoreValue) this.handleWin();
                    else this.handleGameOver();
                }
            }
        }, 1000);
    }

    // --- Misc Systems ---

    showToast(m) { this.ui.showToast(m); }
    showLeaderboard() {
        const board = JSON.parse(localStorage.getItem('fruit-rabbit-rank') || '[]');
        const list = document.getElementById('leaderboard-list');
        list.innerHTML = board.length ? board.map((e, i) => `
            <div class="rank-item top-${i + 1}">
                <div class="rank-pos">${i + 1}</div>
                <div class="rank-name">${e.name}</div>
                <div class="rank-score">${e.score.toLocaleString()} PTS</div>
            </div>`).join('') : '<div style="padding:20px;">No rankings yet.</div>';
        document.getElementById('leaderboard-overlay').classList.remove('hidden');
    }

    saveScore() {
        const board = JSON.parse(localStorage.getItem('fruit-rabbit-rank') || '[]');
        const entry = board.find(e => e.name === this.currentPlayer);
        if (entry) { if (this.totalScore > entry.score) Object.assign(entry, { score: this.totalScore, level: this.level, date: new Date().toLocaleDateString() }); }
        else board.push({ name: this.currentPlayer, score: this.totalScore, level: this.level, date: new Date().toLocaleDateString() });
        board.sort((a, b) => b.score - a.score);
        localStorage.setItem('fruit-rabbit-rank', JSON.stringify(board.slice(0, 10)));
    }

    showFruitInfo(isClear, fruit, isFail) {
        try {
            const data = FRUIT_DATA[fruit] || FRUIT_DATA[Object.keys(FRUIT_DATA)[0]];
            if (!data) { this.ui.dom.infoOverlay.classList.remove('hidden'); return; }
            const title = document.getElementById('overlay-title');
            const s = GLOBAL_STRINGS[CURRENT_LANG];

            if (title) {
                if (isFail) { title.style.color = "#ef4444"; title.innerText = "STAGE FAILED"; }
                else if (isClear) { title.style.color = "#fbbf24"; title.innerText = "STAGE CLEAR!"; }
                else { title.style.color = '#db2777'; title.innerText = (`?? START STAGE ${this.level} ??`); }
            }

            if (this.ui.dom.nextStageBtn) {
                if (isFail) this.ui.dom.nextStageBtn.innerText = s.retry;
                else if (isClear) this.ui.dom.nextStageBtn.innerText = s.next;
                else this.ui.dom.nextStageBtn.innerText = ('PLAY NOW');
            }

            const set = (id, val) => { const el = document.getElementById(id); if (el) el.innerText = val; };
            set('nutrients', data.nutrients);
            set('benefits', data.benefits);
            set('fun-fact', data.funFact);
            set('pro-tip', data.tip);
            set('info-fruit-name', data.name);
            set('info-total-score', `${'Total Score'}: ${this.totalScore.toLocaleString()}`);

            const rabbitImg = document.getElementById('info-rabbit-img');
            if (rabbitImg) rabbitImg.style.backgroundImage = `url("${getFruitAssetPath(fruit)}")`;
        } catch (e) {
            console.error('showFruitInfo error:', e);
        }
        // Always show the overlay, even if something above failed
        this.ui.dom.infoOverlay.classList.remove('hidden');
    }

    checkIdle() { if (this.state === 'IDLE' && ++this.idleTimer >= 5) this.showHint(); }
    resetIdle() { this.idleTimer = 0; this.clearHint(); }
    showHint() {
        if (this.possibleMoves.length > 0 && !this.hintCell) {
            this.audio.playHint();
            const m = this.possibleMoves[Math.floor(Math.random() * this.possibleMoves.length)];
            const el = this.ui.getCellElement(m.r1, m.c1);
            if (el) el.classList.add('hint-shake');
            const el2 = this.ui.getCellElement(m.r2, m.c2);
            if (el2) el2.classList.add('hint-shake');
            this.hintCell = m;
        }
    }
    clearHint() { document.querySelectorAll('.hint-shake').forEach(el => el.classList.remove('hint-shake')); this.hintCell = null; }

    logout() { this.showToast("GOODBYE!"); setTimeout(() => { clearInterval(this.timerInterval); this.ui.dom.gameScreen.classList.remove('active'); this.ui.dom.startScreen.classList.add('active'); this.state = 'IDLE'; }, 1000); }
    toggleSettings(show) { const el = document.getElementById('settings-overlay'); if (show) { el.classList.remove('hidden'); this.audio.playSwap(); } else el.classList.add('hidden'); }
    toggleSound() { this.audio.enabled = !this.audio.enabled; const b = document.getElementById('toggle-sound'); b.innerText = `${'Sound'}: ${this.audio.enabled ? 'ON' : 'OFF'}`; b.classList.toggle('active', this.audio.enabled); this.audio.playSwap(); }
    toggleVibration() { this.audio.vibrateEnabled = !this.audio.vibrateEnabled; const b = document.getElementById('toggle-vibrate'); b.innerText = `${'Vibration'}: ${this.audio.vibrateEnabled ? 'ON' : 'OFF'}`; b.classList.toggle('active', this.audio.vibrateEnabled); this.audio.playSwap(); }

    showPolicy(type) {
        const title = document.getElementById('policy-title');
        const text = document.getElementById('policy-text');
        const content = document.getElementById('policy-content');
        const isKo = CURRENT_LANG === 'ko';

        if (type === 'terms') {
            title.innerText = isKo ? '?�용 ?��?' : "Terms of Service";
            text.innerHTML = isKo ? `<p>�?게임???�이?�는 로컬 ?�?�소???�?�됩?�다.</p>` : `<p>Game data is stored locally on your device.</p>`;
        } else {
            title.innerText = isKo ? '개인?�보 처리방침' : "Privacy Policy";
            text.innerHTML = isKo ? `<p>??��???�네???�의 개인?�보�??�집?��? ?�습?�다.</p>` : `<p>We only collect nicknames for ranking purposes.</p>`;
        }
        content.classList.remove('hidden');
        this.audio.playSwap();
    }

    startBlinkLoop() {
        const loop = () => {
            if (this.state === 'IDLE' && document.getElementById('game-screen').classList.contains('active')) {
                const r = Math.floor(Math.random() * this.rows), c = Math.floor(Math.random() * this.cols);
                const cell = this.ui.getCellElement(r, c);
                const t = cell ? cell.querySelector('.fruit-token') : null;
                // V1.8.3: Occasional side-shakes instead of artificial blinks
                if (t && !t.className.includes('anim')) {
                    const rnd = Math.random();
                    if (rnd < 0.25) {
                        t.classList.add('shake-anim');
                        setTimeout(() => t.classList.remove('shake-anim'), 400);
                    } else if (rnd < 0.5) {
                        t.classList.add('wobble-anim');
                        setTimeout(() => t.classList.remove('wobble-anim'), 600);
                    }
                }
            }
            setTimeout(loop, 400 + Math.random() * 800);
        };
        loop();
    }

    initButterflySystem() {
        const loop = () => {
            // ?�번??최�? 2마리, 가???�장
            if (document.querySelectorAll('.butterfly').length < 2) {
                if (Math.random() < 0.5) {
                    this.spawnButterfly();
                }
            }
            setTimeout(loop, 3000 + Math.random() * 4000);
        };
        setTimeout(() => this.spawnButterfly(), 1000);
        setTimeout(loop, 3000);
    }

    spawnButterfly() {
        // V1.8.5: Append to game-container so they are visible on ALL screens
        const container = document.getElementById('game-container') || document.body;
        const b = document.createElement('div'); b.className = 'butterfly';
        const rotator = document.createElement('div'); rotator.className = 'butterfly-rotator';
        const bob = document.createElement('div'); bob.className = 'butterfly-bob';

        const id = String(Math.floor(Math.random() * 7) + 1).padStart(2, '0');
        ['left', 'right'].forEach(s => {
            const w = document.createElement('div'); w.className = `butterfly-wing ${s}`;
            w.style.backgroundImage = `url('assets/butterfly${id}.png')`;
            bob.appendChild(w);
        });
        rotator.appendChild(bob); b.appendChild(rotator);

        // Use window dimensions for safe spawns
        const width = window.innerWidth;
        const height = window.innerHeight;

        const side = Math.random() < 0.5 ? 'left' : 'right';
        let x = side === 'left' ? -100 : width + 100, y = Math.random() * height;
        b.style.left = x + 'px'; b.style.top = y + 'px';
        container.appendChild(b);

        setTimeout(() => {
            let steps = 0, max = 5 + Math.floor(Math.random() * 5);
            const move = () => {
                if (!b.parentElement) return; // Already removed
                if (steps >= max) {
                    const ex = side === 'left' ? width + 200 : -200, ey = Math.random() * height;
                    b.style.left = ex + 'px'; b.style.top = ey + 'px';
                    setTimeout(() => { if (b.parentElement) b.remove(); }, 4000); return;
                }
                const nx = Math.random() * (width - 50), ny = Math.random() * (height - 50);
                const prevX = parseFloat(b.style.left), prevY = parseFloat(b.style.top);
                const ang = Math.atan2(ny - prevY, nx - prevX) * 180 / Math.PI;
                rotator.style.transform = `rotate(${ang + 90}deg)`;
                b.style.left = nx + 'px'; b.style.top = ny + 'px';
                steps++; setTimeout(move, 2000 + Math.random() * 500);
            };
            move();
        }, 100);
    }

    async activateRainbowBomb(r1, c1, r2, c2) {
        this.state = 'BUSY';
        const target = this.logic.grid[r1][c1].startsWith('rainbow') ? this.logic.grid[r2][c2] : this.logic.grid[r1][c1];
        const fruit = target.split('_').pop();
        this.showToast("RAINBOW BLAST!");
        this.audio.playBonus(5);
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.logic.grid[r][c] && this.logic.grid[r][c].includes(fruit)) {
                    this.ui.createExplosionParticles(r, c, fruit);
                    this.logic.grid[r][c] = null;
                    this.score += 10;
                }
            }
        }
        this.logic.grid[r1][c1] = this.logic.grid[r2][c2] = null;
        await new Promise(r => setTimeout(r, 200));
        const drops = this.logic.refillGrid(this.activeFruits);
        await this.animateRefill(drops);
        await this.processTurn();
    }
}

// Optimized Instant Initialization
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.game = new FruitRabbitGame();

    });
} else {
    window.game = new FruitRabbitGame();

}
