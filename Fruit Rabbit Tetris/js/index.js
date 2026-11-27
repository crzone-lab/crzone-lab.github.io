/**
 * Fruit Rabbit Tetris - Main Integration
 */

window.addEventListener('load', () => {
    const canvas = document.getElementById('tetris-board');
    if (!canvas) return; // Prevent breaking on photozone alone

    const renderer = new Renderer(canvas.getContext('2d'), null);
    const audio = new AudioManager();
    const ui = new UIController(null);
    const game = new GameEngine(renderer, audio, ui);
    ui.game = game;
    ui.setupElements();
    ui.initEvents();

    // Attach PhotoZone globally for the button
    if (typeof PhotoZoneManager !== 'undefined') {
        const stickers = [];
        for (let i = 1; i <= 8; i++) stickers.push(`rp0${i}.png`);
        for (let i = 1; i <= 4; i++) stickers.push(`sp0${i}.png`);
        window.photoZone = new PhotoZoneManager({
            game: game,
            assetPath: 'assets/',
            stickerList: stickers
        });
    }

    function handleResize() {
        const appContainer = document.querySelector('.app-container');
        const boardContainer = document.querySelector('.game-board-container');
        if (!appContainer || !boardContainer) return;

        window.scrollTo(0, 0);

        const header = document.querySelector('.game-header');
        const hud = document.querySelector('.game-top-hud');

        // Include new mission hud
        const missionHud = document.querySelector('.mission-hud');

        const headerH = header ? header.offsetHeight : 0;
        const hudH = hud ? hud.offsetHeight : 0;
        const missionH = missionHud ? missionHud.offsetHeight : 0;

        const totalW = (window.visualViewport ? window.visualViewport.width : window.innerWidth) || appContainer.offsetWidth;
        const totalH = (window.visualViewport ? window.visualViewport.height : window.innerHeight) || appContainer.offsetHeight;

        const availableWidth = totalW;
        const availableHeight = totalH - headerH - hudH - 85 - 10;

        const gridSize = Math.floor(Math.min(availableWidth / COLS, availableHeight / ROWS));

        canvas.width = COLS * gridSize;
        canvas.height = ROWS * gridSize;
        canvas.style.width = (COLS * gridSize) + 'px';
        canvas.style.height = (ROWS * gridSize) + 'px';

        renderer.setGridSize(gridSize);

        if (game.isStarted) {
            renderer.drawBoard(game.board, game.player, game.getGhostY());
        }
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('load', handleResize);
    window.addEventListener('focus', handleResize);
    window.addEventListener('pageshow', handleResize);
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', handleResize);
        window.visualViewport.addEventListener('scroll', handleResize);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            handleResize();
            let count = 0;
            const settle = setInterval(() => {
                handleResize();
                if (++count > 5) clearInterval(settle);
            }, 200);
        }
    });

    setTimeout(handleResize, 100);
});
