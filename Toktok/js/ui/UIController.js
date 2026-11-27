/**
 * FRUITRABBIT TOKTOK - UI Controller
 */

class UIController {
    constructor(game) {
        this.game = game;
        this.dom = {
            app: document.getElementById('app-container'),
            start: document.getElementById('start-screen'),
            login: document.getElementById('login-screen'),
            game: document.getElementById('game-screen'),
            result: document.getElementById('game-result'),
            transition: document.getElementById('stage-transition'),
            transLevelNum: document.getElementById('trans-level-num'),
            settings: document.getElementById('settings-overlay'),
            playground: document.getElementById('game-playground'),
            startBtn: document.getElementById('start-btn'),
            loginOpenBtn: document.getElementById('login-open-btn'),
            loginCloseBtn: document.getElementById('login-close-btn'),
            guestLoginBtn: document.getElementById('guest-login-btn'),
            retryBtn: document.getElementById('retry-btn'),
            exitBtn: document.getElementById('exit-btn'),
            nextStageGo: document.getElementById('next-stage-go'),
            resetBtnHud: document.getElementById('reset-btn-hud'),
            settingsBtnHud: document.getElementById('settings-btn-hud'),
            closeSettingsBtn: document.getElementById('close-settings-btn'),
            toggleSoundBtn: document.getElementById('toggle-sound'),
            toggleBgmBtn: document.getElementById('toggle-bgm'),
            scoreVal: document.getElementById('score-val'),
            targetScoreVal: document.getElementById('target-score-val'),
            levelVal: document.getElementById('level-val'),
            healthFill: document.getElementById('health-fill'),
            finalScore: document.getElementById('final-score'),
            luckyImg: document.getElementById('lucky-img'),
            transScore: document.getElementById('trans-score'),
            tipImg: document.getElementById('tip-fruit-img'),
            tipDesc: document.getElementById('tip-desc'),
            btnTerms: document.getElementById('btn-terms'),
            btnPrivacy: document.getElementById('btn-privacy'),
            policyContent: document.getElementById('policy-content'),
            policyTitle: document.getElementById('policy-title'),
            policyText: document.getElementById('policy-text'),
            backToSettings: document.getElementById('back-to-settings'),
            userName: document.getElementById('user-name'),
            userPhone: document.getElementById('user-phone'),
            reward: document.getElementById('reward-overlay'),
            rewardCloseBtn: document.getElementById('reward-close-btn'),
            rewardPhotoBtn: document.getElementById('reward-photo-btn'),
            rewardStickerImg: document.getElementById('reward-sticker-img'),
            rewardStickerName: document.getElementById('reward-sticker-name')
        };

        this.initRewardEvents();
    }

    initRewardEvents() {
        if (this.dom.rewardCloseBtn) {
            this.dom.rewardCloseBtn.onclick = () => {
                if (this.dom.reward) this.dom.reward.classList.remove('active');
                if (this.game && this.game.resumeGame) this.game.resumeGame();
            };
        }
        if (this.dom.rewardPhotoBtn) {
            this.dom.rewardPhotoBtn.onclick = () => {
                if (this.dom.reward) this.dom.reward.classList.remove('active');
                if (window.photoZone) window.photoZone.open();
            };
        }
    }

    showReward(stage) {
        const config = window.PHOTO_ZONE_CONFIG || { stickers: [] };
        if (!config.stickers || config.stickers.length === 0) return;

        const stickerIndex = (stage - 1) % config.stickers.length;
        const sticker = config.stickers[stickerIndex];
        if (!sticker) return;

        // Unlock Logic: Save to localStorage
        const unlockedData = localStorage.getItem('toktok-unlocked-stickers');
        let unlockedIds = unlockedData ? JSON.parse(unlockedData) : ['rp01'];
        if (!unlockedIds.includes(sticker.id)) {
            unlockedIds.push(sticker.id);
            localStorage.setItem('toktok-unlocked-stickers', JSON.stringify(unlockedIds));
        }

        if (this.dom.rewardStickerImg) this.dom.rewardStickerImg.src = `assets/${encodeURIComponent(sticker.file)}`;
        if (this.dom.rewardStickerName) this.dom.rewardStickerName.innerText = sticker.name;

        if (this.dom.reward) this.dom.reward.classList.add('active');
        if (this.game && this.game.pauseGame) this.game.pauseGame();
    }

    showScreen(screenId) {
        const screens = document.querySelectorAll('.screen');
        screens.forEach(s => {
            if (s.id === screenId) {
                s.classList.add('active');
                s.classList.remove('hidden');
            } else {
                s.classList.remove('active');
                s.classList.add('hidden');
            }
        });
        if (this.dom.result) this.dom.result.classList.remove('active');
        if (this.dom.transition) this.dom.transition.classList.remove('active');
    }

    updateHUD(score, stage, targetScore, health) {
        if (this.dom.scoreVal) this.dom.scoreVal.innerText = String(score).padStart(4, '0');
        if (this.dom.levelVal) this.dom.levelVal.innerText = stage;
        if (this.dom.targetScoreVal) this.dom.targetScoreVal.innerText = targetScore;
        if (this.dom.healthFill) this.dom.healthFill.style.width = `${health}%`;
    }

    showStageTransition(stage, score, tip) {
        if (!this.dom.transition) return;
        this.dom.transLevelNum.innerText = `STAGE ${stage}`;
        if (this.dom.transScore) this.dom.transScore.innerText = score.toLocaleString();
        if (this.dom.tipImg) this.dom.tipImg.src = `assets/${encodeURIComponent(tip.f)}.png`;
        if (this.dom.tipDesc) this.dom.tipDesc.innerText = tip.t;
        this.dom.transition.classList.add('active');
    }

    showResult(score) {
        if (this.dom.finalScore) this.dom.finalScore.innerText = score;
        if (this.dom.result) this.dom.result.classList.add('active');
    }

    createBurstEffect(x, y, isLucky) {
        const burst = document.createElement('div');
        burst.className = 'pop-effect';
        burst.style.left = `${x - 50}px`;
        burst.style.top = `${y - 50}px`;
        if (isLucky) {
            burst.style.background = 'radial-gradient(circle, #fbbf24 0%, transparent 70%)';
            burst.style.boxShadow = '0 0 40px #fbbf24';
        }
        document.body.appendChild(burst);
        setTimeout(() => burst.remove(), 400);

        if (isLucky) {
            const txt = document.createElement('div');
            txt.className = 'combo-text';
            txt.innerText = `LUCKY!`; // 명칭 변경: DOUBLE -> LUCKY
            if (this.dom.app) this.dom.app.prepend(txt);
            else document.body.appendChild(txt);
            setTimeout(() => txt.remove(), 850);
        }
    }

    renderGrid(rows, cols, itemW, itemH, offsetX, offsetY, characters, fruits, onTouch) {
        if (!this.dom.playground) return;
        this.dom.playground.innerHTML = '';
        const fragment = document.createDocumentFragment();
        const bgs = ['bg-pink', 'bg-blue', 'bg-yellow', 'bg-green', 'bg-purple', 'bg-orange'];

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                const fruit = fruits[Math.floor(Math.random() * fruits.length)];
                const div = document.createElement('div');
                const bg = bgs[Math.floor(Math.random() * bgs.length)];
                div.className = `char-item ${bg}`;
                div.style.width = `${itemW}px`;
                div.style.height = `${itemH}px`;
                div.style.left = `${c * (itemW + 2) + offsetX}px`;
                div.style.top = `${r * (itemH + 2) + offsetY}px`;

                const img = document.createElement('img');
                img.src = `assets/${encodeURIComponent(fruit)}.png`;
                div.appendChild(img);

                fragment.appendChild(div);
                const char = {
                    el: div, fruit, r, c, active: false,
                    wobblePhase: Math.random() * Math.PI * 2,
                    activeTime: 0
                };

                div.onclick = (e) => onTouch(char, e);
                div.ontouchstart = (e) => { e.preventDefault(); onTouch(char, e.touches[0]); };

                characters.push(char);
            }
        }
        this.dom.playground.appendChild(fragment);
    }
}
