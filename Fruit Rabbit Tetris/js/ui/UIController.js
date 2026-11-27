/**
 * Fruit Rabbit Tetris - UI Controller
 */

class UIController {
    constructor(game) {
        this.game = game;
        if (game) {
            this.setupElements();
            this.initEvents();
        }
    }

    setupElements() {
        this.screens = {
            game: document.getElementById('game-screen'),
            settings: document.getElementById('settings-overlay'),
            start: document.getElementById('start-screen'),
            gameOver: document.getElementById('game-over'),
            pause: document.getElementById('pause-overlay'),
            stageClear: document.getElementById('stage-clear-overlay'),
            photoZone: document.getElementById('photo-zone-screen')
        };
        this.stats = {
            score: document.getElementById('score'),
            lines: document.getElementById('lines'),
            level: document.getElementById('level'),
            stage: document.getElementById('game-stage'),
            finalScore: document.getElementById('final-score'),
            missionType: document.getElementById('mission-type'),
            missionProgress: document.getElementById('mission-progress')
        };
        this.btns = {
            start: document.getElementById('start-game-btn'),
            restart: document.getElementById('restart-btn'),
            resume: document.getElementById('resume-btn'),
            settings: document.getElementById('settings-btn'),
            closeSettings: document.getElementById('close-settings-btn'),
            toggleSound: document.getElementById('toggle-sound'),
            toggleVibrate: document.getElementById('toggle-vibrate'),
            exit: document.getElementById('exit-btn'),
            closeApp: document.getElementById('close-app-btn'),
            gameReset: document.getElementById('game-reset-btn'),
            nextStage: document.getElementById('next-stage-btn'),
            photoZone: document.getElementById('open-photo-zone-btn'),
            photoZoneStart: document.getElementById('open-photo-zone-btn-start'),
            ranking: document.getElementById('ranking-btn')
        };
        this.mobileControls = {
            left: document.getElementById('ctrl-left'),
            right: document.getElementById('ctrl-right'),
            rotate: document.getElementById('ctrl-rotate'),
            down: document.getElementById('ctrl-down'),
            drop: document.getElementById('ctrl-hard-drop'),
            flip: document.getElementById('ctrl-flip'),
            reset: document.getElementById('ctrl-reset')
        };
    }

    initEvents() {
        const resumeAudio = () => this.game.audio.init();
        document.addEventListener('pointerdown', resumeAudio, { once: false });

        this.btns.exit.onclick = () => {
            if (confirm('홈 화면으로 이동하시겠습니까?')) {
                this.game.exit();
            }
        };
        this.btns.closeApp.onclick = () => {
            if (confirm('게임을 완전히 종료하고 창을 닫으시겠습니까?')) {
                window.close();
                setTimeout(() => { window.location.href = "about:blank"; }, 100);
            }
        };
        if (this.btns.gameReset) {
            this.btns.gameReset.onclick = () => {
                if (confirm('진행 중인 게임을 리셋할까요?')) {
                    this.game.start();
                }
            };
        }

        this.btns.settings.onclick = () => this.toggleOverlay('settings', true);
        this.btns.closeSettings.onclick = () => this.toggleOverlay('settings', false);
        this.btns.start.onclick = () => this.game.start();
        this.btns.restart.onclick = () => this.game.start();
        this.btns.resume.onclick = () => this.game.togglePause();

        const attachControl = (el, action) => {
            if (!el) return;
            el.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                action();
            });
        };

        attachControl(this.mobileControls.left, () => this.game.movePlayer(-1));
        attachControl(this.mobileControls.right, () => this.game.movePlayer(1));
        attachControl(this.mobileControls.rotate, () => this.game.rotatePlayer());
        attachControl(this.mobileControls.flip, () => this.game.flipPlayer());
        attachControl(this.mobileControls.down, () => this.game.dropPlayer());
        attachControl(this.mobileControls.drop, () => this.game.hardDrop());

        if (this.btns.toggleSound) {
            this.btns.toggleSound.onclick = (e) => {
                const btn = this.btns.toggleSound;
                const active = btn.classList.toggle('active');
                btn.innerText = active ? 'ON' : 'OFF';
                this.game.audio.setEnabled(active);
            };
        }

        if (this.btns.toggleVibrate) {
            this.btns.toggleVibrate.onclick = (e) => {
                const btn = this.btns.toggleVibrate;
                const active = btn.classList.toggle('active');
                btn.innerText = active ? 'ON' : 'OFF';
                this.game.vibrateEnabled = active;
            };
        }

        window.onkeydown = (e) => {
            if (!this.game.isStarted || this.game.isGameOver) return;
            switch (e.code) {
                case 'ArrowLeft': this.game.movePlayer(-1); break;
                case 'ArrowRight': this.game.movePlayer(1); break;
                case 'ArrowUp': this.game.rotatePlayer(); break;
                case 'ArrowDown': this.game.dropPlayer(); break;
                case 'Space': this.game.hardDrop(); break;
                case 'Escape': this.game.togglePause(); break;
            }
        };

        // Photo Zone integration
        if (this.btns.photoZone) {
            this.btns.photoZone.onclick = () => {
                if (window.photoZone) window.photoZone.open();
            };
        }
        if (this.btns.photoZoneStart) {
            this.btns.photoZoneStart.onclick = () => {
                if (window.photoZone) window.photoZone.open();
            };
        }
        if (this.btns.ranking) {
            this.btns.ranking.onclick = () => {
                this.showToast("랭킹 시스템 준비 중입니다! 🏆");
            };
        }
    }

    toggleOverlay(name, show) {
        const overlay = this.screens[name];
        if (overlay) {
            if (show) overlay.classList.remove('hidden');
            else overlay.classList.add('hidden');
        }
    }

    updateStats(data) {
        if (this.stats.score) this.stats.score.innerText = data.score;
        if (this.stats.lines) this.stats.lines.innerText = data.lines;
        if (this.stats.level) this.stats.level.innerText = data.level;
        if (this.stats.stage) this.stats.stage.innerText = data.stage;
    }

    updateMission(type, current, total) {
        if (type === 'targets') {
            if (this.stats.missionType) this.stats.missionType.innerText = "구출완료: ";
            if (this.stats.missionProgress) this.stats.missionProgress.innerText = `${current} / ${total}`;
        } else {
            if (this.stats.missionType) this.stats.missionType.innerText = "줄 지우기: ";
            if (this.stats.missionProgress) this.stats.missionProgress.innerText = `${current} / ${total}`;
        }
    }

    showGameOver(finalScore) {
        if (this.stats.finalScore) this.stats.finalScore.innerText = finalScore;
        this.toggleOverlay('gameOver', true);
    }

    showStageIntro(num) {
        const overlay = document.getElementById('stage-intro');
        if (!overlay) return;
        const card = overlay.querySelector('.stage-card');
        const numText = document.getElementById('stage-num-intro');
        const titleText = document.getElementById('stage-title-intro');
        const descText = document.getElementById('stage-desc-intro');

        const cfg = STAGES[num] || STAGES[1];

        if (numText) numText.innerText = num;
        if (titleText) titleText.innerText = cfg.title;
        if (descText) descText.innerText = cfg.desc;

        if (cfg.gold && card) card.classList.add('gold');
        else if (card) card.classList.remove('gold');

        overlay.classList.remove('hidden');
        setTimeout(() => overlay.classList.add('hidden'), 1200);
    }

    showStageClear(stageNum, nextStageCallback) {
        const overlay = this.screens.stageClear;
        if (!overlay) {
            // fallback if html not updated yet
            alert("STAGE CLEAR! 스티커 획득!");
            if (nextStageCallback) nextStageCallback();
            return;
        }

        this.toggleOverlay('stageClear', true);

        // Setup next stage handler
        if (this.btns.nextStage) {
            this.btns.nextStage.onclick = () => {
                this.toggleOverlay('stageClear', false);
                if (nextStageCallback) nextStageCallback();
            };
        }
    }

    togglePuzzleUI(show) {
        const tray = document.getElementById('puzzle-tray');
        const controls = document.getElementById('mobile-controls');
        if (show) {
            if (tray) tray.classList.remove('hidden');
            if (controls) controls.classList.add('hidden');
        } else {
            if (tray) tray.classList.add('hidden');
            if (controls) controls.classList.remove('hidden');
        }
    }

    showToast(msg) {
        const existing = document.querySelector('.pz-toast');
        if (existing) existing.remove();

        const toast = document.createElement('div');
        toast.className = 'pz-toast';
        toast.innerText = msg;
        document.body.appendChild(toast);

        toast.offsetHeight; // force reflow
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }
}
