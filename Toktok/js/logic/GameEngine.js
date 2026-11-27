/**
 * FRUITRABBIT TOKTOK - Game Engine
 */

class FruitPopGame {
    constructor() {
        this.active = false;
        this.score = 0;
        this.stage = 1;
        this.targetScore = STAGE_TARGET_STEP;
        this.health = INITIAL_HEALTH;
        this.combo = 0;
        this.luckyFruit = null;

        this.audio = new AudioManager();
        this.ui = new UIController(this);
        this.photo = new PhotoZoneManager(this);
        window.photoZone = this.photo;
        this.characters = [];

        this.fruits = [
            'apple', 'avocado', 'banana', 'blueberries', 'coconut', 'dragon fruit',
            'durian', 'grape', 'grapefruit', 'guava', 'jackfruit', 'kiwi', 'Lychee',
            'mango', 'Mangosteen', 'melon', 'olive', 'orange', 'papaya',
            'Passion fruit', 'peach', 'pineapple', 'pomegranate', 'Rambutan',
            'strawberry', 'Sugar Apple', 'watermelon', 'cherry(체리)', 'pear(배)',
            'Persimmon(감)', 'fig(무화과)', 'gold kiwi(골드키위)', 'yuzu(유자)'
        ];

        // V5.0.0: Dynamic Fruit Pool
        this.activeFruitsPool = [];
        this.poolSize = 6;

        this.init();
        this.restoreUserData();

        // V5.8.0: Asset Preloading & Initial Render
        this.preloadAssets();
        this.activeFruitsPool = this.fruits.slice(0, this.poolSize);
        this.calculateLayout();
        this.renderGrid();

        window.addEventListener('resize', () => {
            if (this.active) {
                this.calculateLayout();
                this.renderGrid();
            }
        });

        window.addEventListener('orientationchange', () => {
            setTimeout(() => {
                this.calculateLayout();
                if (this.active) this.renderGrid();
            }, 300);
        });
    }

    init() {
        if (typeof window.setVH === 'function') window.setVH();

        const unlockUI = () => {
            this.audio.init();
            // v1.0.11: Only init audio, don't start BGM on first click
            window.removeEventListener('click', unlockUI);
            window.removeEventListener('touchstart', unlockUI);
        };
        window.addEventListener('click', unlockUI);
        window.addEventListener('touchstart', unlockUI);

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                this.audio.stopBGM();
                if (this.audio.ctx) this.audio.ctx.suspend();
            } else {
                const resetScroll = () => {
                    window.scrollTo(0, 0);
                    if (typeof window.setVH === 'function') window.setVH();
                    this.calculateLayout();
                    if (this.active) this.renderGrid();
                };
                resetScroll();
                setTimeout(resetScroll, 500);
                if (this.audio.ctx) this.audio.ctx.resume();
                if (this.audio.bgmEnabled) this.audio.startBGM();
            }
        });

        this.ui.dom.startBtn?.addEventListener('click', () => {
            const name = this.ui.dom.userName?.value || "Guest";
            const phone = this.ui.dom.userPhone?.value || "";
            localStorage.setItem('toktok-user', JSON.stringify({ name, phone }));
            this.startGame();
        });
        this.ui.dom.loginOpenBtn?.addEventListener('click', () => this.ui.showScreen('login-screen'));
        this.ui.dom.loginCloseBtn?.addEventListener('click', () => this.ui.showScreen('start-screen'));
        this.ui.dom.guestLoginBtn?.addEventListener('click', () => {
            const name = this.ui.dom.userName?.value || "Guest";
            const phone = this.ui.dom.userPhone?.value || "";
            localStorage.setItem('toktok-user', JSON.stringify({ name, phone }));
            this.startGame();
        });
        this.ui.dom.retryBtn?.addEventListener('click', () => this.startGame());
        this.ui.dom.exitBtn?.addEventListener('click', () => this.stopGame());
        this.ui.dom.resetBtnHud?.addEventListener('click', () => this.startGame());
        this.ui.dom.nextStageGo?.addEventListener('click', () => this.nextStageAction());

        this.ui.dom.settingsBtnHud?.addEventListener('click', () => this.ui.dom.settings.classList.add('active'));
        this.ui.dom.closeSettingsBtn?.addEventListener('click', () => this.ui.dom.settings.classList.remove('active'));

        this.ui.dom.toggleSoundBtn?.addEventListener('click', () => {
            this.audio.enabled = !this.audio.enabled;
            this.ui.dom.toggleSoundBtn.innerText = `Sound: ${this.audio.enabled ? 'ON' : 'OFF'}`;
            this.ui.dom.toggleSoundBtn.classList.toggle('active', this.audio.enabled);
        });
        this.ui.dom.toggleBgmBtn?.addEventListener('click', () => {
            this.audio.bgmEnabled = !this.audio.bgmEnabled;
            this.ui.dom.toggleBgmBtn.innerText = `Music: ${this.audio.bgmEnabled ? 'ON' : 'OFF'}`;
            this.ui.dom.toggleBgmBtn.classList.toggle('active', this.audio.bgmEnabled);
            if (this.audio.bgmEnabled) this.audio.startBGM();
            else this.audio.stopBGM();
        });

        this.ui.dom.btnTerms?.addEventListener('click', () => this.showPolicy('terms'));
        this.ui.dom.btnPrivacy?.addEventListener('click', () => this.showPolicy('privacy'));
        document.getElementById('login-terms-link')?.addEventListener('click', () => this.showPolicy('terms'));
        document.getElementById('login-privacy-link')?.addEventListener('click', () => this.showPolicy('privacy'));

        document.getElementById('delete-account-btn')?.addEventListener('click', () => {
            if (confirm("모든 게임 데이터와 개인정보 삭제를 요청하시겠습니까?\n(로컬 저장소의 데이터도 초기화됩니다.)")) {
                localStorage.clear();
                alert("삭제 요청이 접수되었습니다. 로컬 데이터가 초기화되었습니다.");
                location.reload();
            }
        });

        this.ui.dom.backToSettings?.addEventListener('click', () => {
            if (this.ui.dom.policyContent) this.ui.dom.policyContent.style.display = 'none';
        });

        // v5.3.4 Check login state - Always start with Start Screen
        this.stopGame();
    }

    restoreUserData() {
        const savedUser = localStorage.getItem('toktok-user');
        if (savedUser) {
            try {
                const { name, phone } = JSON.parse(savedUser);
                if (this.ui.dom.userName) this.ui.dom.userName.value = name || "";
                if (this.ui.dom.userPhone) this.ui.dom.userPhone.value = phone || "";
            } catch (e) {
                if (this.ui.dom.userName) this.ui.dom.userName.value = savedUser;
            }
        }
    }

    checkLoginPersistence() {
        const user = localStorage.getItem('toktok-user');
        if (user) {
            if (this.ui.dom.loginOpenBtn) this.ui.dom.loginOpenBtn.style.display = 'none';
            if (this.ui.dom.startBtn) this.ui.dom.startBtn.style.width = '100%';
            ['.social-login-grid', '.divider', '.guest-form'].forEach(sel => {
                document.querySelector(sel)?.classList.add('hidden');
            });
        }
    }

    showPolicy(type) {
        if (!this.ui.dom.policyContent) return;
        const isTerms = type === 'terms';
        this.ui.dom.policyTitle.innerText = isTerms ? "이용 약관" : "개인정보 처리방침";
        this.ui.dom.policyText.innerHTML = isTerms ? `
            <div style="margin-bottom:10px;"><b>제 1 조 (목적)</b><br>본 약관은 'FRUITRABBIT TOKTOK'(이하 '게임')의 이용과 관련하여 회사와 이용자 간의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.</div>
            <div style="margin-bottom:10px;"><b>제 2 조 (데이터 저장)</b><br>본 게임은 게스트 로그인을 지원하며, 게임 데이터는 이용자의 기기 로컬 저장소에 저장됩니다. 앱 삭제 시 데이터가 소실될 수 있습니다.</div>
            <div style="margin-bottom:10px;"><b>제 3 조 (면책 조항)</b><br>회사는 기기 오류, 통신 장애 등으로 인한 서비스 중단에 대해 책임을 지지 않습니다.</div>
        ` : `
            <div style="margin-bottom:10px;"><b>1. 수집 항목</b><br>서비스 제공을 위해 최소한의 정보를 수집합니다: 닉네임(랭킹용).</div>
            <div style="margin-bottom:10px;"><b>2. 이용 목적</b><br>수집된 정보는 랭킹 시스템 운영 및 고객 문의 대응을 위해서만 사용됩니다.</div>
            <div style="margin-bottom:10px;"><b>3. 개인정보 보관</b><br>개인정보는 서비스 이용 종료 시 혹은 사용자의 요청이 있을 경우 즉시 파기합니다.</div>
        `;
        this.ui.dom.policyContent.style.display = 'flex';
        this.audio.playSwap();
    }

    // --- Game Logic ---
    pauseGame() {
        this.active = false;
        if (this.audio) this.audio.stopAll();
        if (this.animId) cancelAnimationFrame(this.animId);
    }

    resumeGame() {
        this.calculateLayout();
        this.renderGrid();
        
        this.active = true;
        if (this.audio) {
            if (this.audio.ctx) this.audio.ctx.resume();
            if (this.audio.bgmEnabled) this.audio.startBGM();
        }
        if (this.animId) cancelAnimationFrame(this.animId);
        this.animate();
    }

    startGame() {
        // [V63] Trigger Fullscreen on Start
        if (typeof FullScreenManager !== 'undefined') FullScreenManager.toggle();
        
        this.active = true;
        this.isStarted = true;
        this.score = 0;
        this.stage = 1;
        this.health = INITIAL_HEALTH;
        this.combo = 0;
        this.targetScore = STAGE_TARGET_STEP;

        // V1.0.11: Start BGM only when game starts
        if (this.audio.bgmEnabled) this.audio.startBGM();

        // V5.0.0: Set Initial Fruit Pool (First 6 fruits)
        this.activeFruitsPool = this.fruits.slice(0, this.poolSize);
        this.audio.melodyNoteIndex = 0;
        this.audio.currentMelodyName = 'twinkle';

        // V4.9.3: Immediate rendering before screen switch
        this.calculateLayout();
        this.pickLuckyFruit();
        this.renderGrid();

        this.ui.showScreen('game-screen');

        // V5.8.0: Instant Start (No more 800ms delay)
        this.ui.updateHUD(this.score, this.stage, this.targetScore, this.health);

        // Start Spawns (Touchable characters - start with 3 blocks to allow rhythmic flow)
        this.lastSpawnTime = Date.now();
        const initialSpawns = Math.min(3 + Math.floor((this.stage - 1) / 2), 4);
        for (let i = 0; i < initialSpawns; i++) {
            const inactive = this.characters.filter(c => !c.active);
            if (inactive.length) {
                const target = inactive[Math.floor(Math.random() * inactive.length)];
                target.active = true;
                target.activeTime = Date.now();
                target.el.classList.add('focused');
            }
        }

        // Play Start Sound
        this.audio.playBonus(3);

        if (this.animId) cancelAnimationFrame(this.animId);
        this.animate();
    }

    stopGame() {
        this.active = false;
        this.audio.stopBGM(); // v1.0.11: Stop BGM when game stops
        this.ui.showScreen('start-screen');
    }

    pickLuckyFruit() {
        this.luckyFruit = this.activeFruitsPool[Math.floor(Math.random() * this.activeFruitsPool.length)];
        if (this.ui.dom.luckyImg) {
            this.ui.dom.luckyImg.src = `assets/${encodeURIComponent(this.luckyFruit)}.png`;
        }
    }

    nextStageAction() {
        this.stage++;
        this.targetScore += STAGE_TARGET_STEP;
        this.health = INITIAL_HEALTH;
        this.active = true;

        // V5.1.0: Replace one fruit & Switch Melody
        const totalFruits = this.fruits.length;
        const nextIdx = (this.stage + this.poolSize - 2) % totalFruits;
        this.activeFruitsPool.shift();
        this.activeFruitsPool.push(this.fruits[nextIdx]);

        this.audio.switchMelody();

        this.pickLuckyFruit();
        this.renderGrid();
        this.ui.updateHUD(this.score, this.stage, this.targetScore, this.health);

        setTimeout(() => {
            if (this.ui.dom.transition) this.ui.dom.transition.classList.remove('active');
            if (this.animId) cancelAnimationFrame(this.animId);
            this.animate();
        }, 100);
    }

    calculateLayout() {
        this.cols = GRID_COLS;
        this.rows = GRID_ROWS;

        const trueH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        const trueW = window.visualViewport ? window.visualViewport.width : window.innerWidth;

        // [V69] Adjusting grid height: Moving slightly up
        const pgTop = 130; 
        const availW = trueW - 10;
        const availH = trueH - (pgTop + 40); // Reduced from 100 to make blocks large again

        // 9줄이 화면에 꽉 차도록 cellSide 계산 (비율 최적화)
        const cellSide = Math.min(availW / this.cols, availH / this.rows);
        this.itemW = cellSide * 0.98;
        this.itemH = cellSide * 0.98;

        const gridW = this.cols * (this.itemW + 2) - 2;
        this.offsetX = (trueW - gridW) / 2;
        this.offsetY = pgTop + 2; // 상단 여백 최소화
    }

    renderGrid() {
        this.characters = [];
        this.ui.renderGrid(
            this.rows, this.cols, this.itemW, this.itemH, this.offsetX, this.offsetY,
            this.characters, this.activeFruitsPool, (char, e) => this.handleTouch(char, e)
        );
    }

    handleTouch(char, e) {
        if (!this.active || !char.active) return;
        if (!char.el.classList.contains('focused')) return;

        const isLucky = char.fruit === this.luckyFruit;
        char.active = false;
        char.el.classList.remove('focused');

        let points = 100 + (this.combo * 10);
        if (isLucky) points *= 2;

        this.score += points;
        this.combo++;
        this.health = Math.min(100, this.health + 3);

        char.fruit = this.activeFruitsPool[Math.floor(Math.random() * this.activeFruitsPool.length)];
        const img = char.el.querySelector('img');
        if (img) img.src = `assets/${encodeURIComponent(char.fruit)}.png`;

        this.audio.playMatch(this.combo, isLucky);
        const touchX = (e && typeof e.clientX === 'number') ? e.clientX : (e && e.touches && e.touches[0] ? e.touches[0].clientX : window.innerWidth / 2);
        const touchY = (e && typeof e.clientY === 'number') ? e.clientY : (e && e.touches && e.touches[0] ? e.touches[0].clientY : window.innerHeight / 2);
        this.ui.createBurstEffect(touchX, touchY, isLucky);
        this.ui.updateHUD(this.score, this.stage, this.targetScore, this.health);
        if (this.score >= this.targetScore) {
            this.active = false;
            const tip = TOKTOK_TIPS[Math.floor(Math.random() * TOKTOK_TIPS.length)];
            this.ui.showStageTransition(this.stage, this.score, tip);
            // [V63] Trigger Reward on Stage Clear
            setTimeout(() => {
                if (this.ui.showReward) this.ui.showReward(this.stage);
            }, 1000);
        }
    }

    animate() {
        if (!this.active) return;
        const now = Date.now();

        // Music-synced tempo: quick rhythmic spawns (100-120 BPM rhythm)
        const activeCount = this.characters.filter(c => c.active).length;
        const maxActive = Math.min(3 + Math.floor((this.stage - 1) / 2), 5); // Stage 1-2: 3, Stage 3-4: 4, Stage 5+: 5
        const minSpawnInterval = Math.max(300, 480 - (this.stage * 25)); // ~480ms interval matching musical quarter notes

        if (activeCount < maxActive && (!this.lastSpawnTime || now - this.lastSpawnTime > minSpawnInterval)) {
            const spawnChance = 0.08 + (Math.min(this.stage, 10) * 0.01);
            if (Math.random() < spawnChance) {
                const inactiveIdxs = [];
                for (let i = 0; i < this.characters.length; i++) {
                    if (!this.characters[i].active) inactiveIdxs.push(i);
                }
                if (inactiveIdxs.length) {
                    const target = this.characters[inactiveIdxs[Math.floor(Math.random() * inactiveIdxs.length)]];
                    target.active = true;
                    target.activeTime = now;
                    this.lastSpawnTime = now;
                    target.el.style.transform = 'scale(1.15)';
                    target.el.classList.add('focused');
                    this.audio.playLand();
                }
            }
        }

        const lifeTime = Math.max(1200, 2600 - (this.stage * 120));

        // Refactored single-pass character update
        for (let i = 0; i < this.characters.length; i++) {
            const c = this.characters[i];
            c.wobblePhase += 0.06;
            const swayX = Math.sin(c.wobblePhase) * 3;
            const swayY = Math.cos(c.wobblePhase * 0.7) * 2;

            if (c.active) {
                const age = now - c.activeTime;
                if (age > lifeTime) {
                    c.active = false;
                    c.el.classList.remove('focused');
                    this.health -= 4;
                    this.combo = 0;
                    this.ui.updateHUD(this.score, this.stage, this.targetScore, this.health);
                    if (this.health <= 0) {
                        this.endGame();
                        return; // Stop animation on game over
                    }
                } else {
                    const progress = age / lifeTime;
                    const activeSway = Math.sin(c.wobblePhase * 2) * 2;
                    let currentScale;
                    if (progress < 0.10) {
                        currentScale = 1.0 + (progress / 0.10) * 0.45;
                    } else {
                        currentScale = 1.45 - ((progress - 0.10) * 0.2) + (Math.sin(progress * 12) * 0.05);
                    }
                    c.el.style.transform = `scale(${currentScale}) rotate(${activeSway}deg)`;
                    c.el.style.opacity = '1';
                    c.el.classList.add('focused');
                }
            } else {
                c.el.style.transform = `scale(1.0) translate(${swayX}px, ${swayY}px) rotate(${swayX}deg)`;
                c.el.style.opacity = '1';
            }
        }

        this.animId = requestAnimationFrame(() => this.animate());
    }

    endGame() {
        this.active = false;
        this.ui.showResult(this.score);
    }

    preloadAssets() {
        this.fruits.forEach(f => {
            const img = new Image();
            img.src = `assets/${encodeURIComponent(f)}.png`;
        });
        // Pre-cache logo
        const logo = new Image();
        logo.src = 'assets/TOKTOK LOGO.png';
    }
}
