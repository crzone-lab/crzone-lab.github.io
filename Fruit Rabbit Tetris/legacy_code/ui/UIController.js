/**
 * Fruit Rabbit Tetris - UI & Event Controller
 */

export class UIController {
    constructor(game) {
        this.game = game;
        this.setupElements();
        this.initEvents();
    }

    setupElements() {
        // Screens & Overlays
        this.screens = {
            game: document.getElementById('game-screen'),
            login: document.getElementById('login-overlay'),
            settings: document.getElementById('settings-overlay'),
            start: document.getElementById('start-screen'),
            gameOver: document.getElementById('game-over'),
            pause: document.getElementById('pause-overlay')
        };

        // Stats
        this.stats = {
            score: document.getElementById('score'),
            lines: document.getElementById('lines'),
            level: document.getElementById('level'),
            stage: document.getElementById('game-stage'),
            finalScore: document.getElementById('final-score')
        };

        // Buttons
        this.btns = {
            start: document.getElementById('start-game-btn'),
            restart: document.getElementById('restart-btn'),
            resume: document.getElementById('resume-btn'),
            login: document.getElementById('login-btn'),
            settings: document.getElementById('settings-btn'),
            closeLogin: document.getElementById('close-login-btn'),
            closeSettings: document.getElementById('close-settings-btn'),
            guestLogin: document.getElementById('guest-login-submit')
        };
    }

    initEvents() {
        /** Overlay Management **/
        this.btns.login.onclick = () => this.toggleOverlay('login', true);
        this.btns.closeLogin.onclick = () => this.toggleOverlay('login', false);
        this.btns.settings.onclick = () => this.toggleOverlay('settings', true);
        this.btns.closeSettings.onclick = () => this.toggleOverlay('settings', false);

        /** Game Action Events **/
        this.btns.start.onclick = () => this.game.start();
        this.btns.restart.onclick = () => this.game.start();
        this.btns.resume.onclick = () => this.game.togglePause();

        /** Login Simulation **/
        this.btns.guestLogin.onclick = () => {
            const name = document.getElementById('user-name').value;
            if (name.trim()) {
                this.btns.login.innerText = '👤✅';
                this.toggleOverlay('login', false);
                alert(`${name}님, 환영합니다!`);
            }
        };

        /** Keyboard Support **/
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
    }

    toggleOverlay(name, show) {
        const overlay = this.screens[name];
        if (overlay) {
            if (show) overlay.classList.remove('hidden');
            else overlay.classList.add('hidden');
        }
    }

    updateStats(data) {
        this.stats.score.innerText = data.score;
        this.stats.lines.innerText = data.lines;
        this.stats.level.innerText = data.level;
        this.stats.stage.innerText = Math.floor(data.level / 5) + 1; // Map level to stage
    }

    showGameOver(finalScore) {
        this.stats.finalScore.innerText = finalScore;
        this.toggleOverlay('gameOver', true);
    }
}
