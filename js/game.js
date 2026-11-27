/**
 * FRUITRABBIT TOKTOK - v5.2.0 (Photo Zone & Melody Edition)
 * Entry point for the TokTok game.
 */

(function () {
    const run = () => {
        if (!window.game) {
            window.game = new FruitPopGame();
        }
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
    else run();
})();
