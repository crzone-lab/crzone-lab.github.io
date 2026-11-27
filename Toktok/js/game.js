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

    // [V74] Fail-safe Global Resume
    window.forceResumeGame = () => {
        console.log("CRITICAL: forceResumeGame triggered");
        if (window.game) {
            // Force hide all blocking overlays
            const overlays = document.querySelectorAll('.overlay');
            overlays.forEach(ov => {
                ov.classList.add('hidden');
                ov.classList.remove('active');
                ov.style.setProperty('display', 'none', 'important');
            });
            
            // Force hide photo-zone just in case
            const pz = document.getElementById('photo-zone-screen');
            if (pz) {
                pz.classList.add('hidden');
                pz.style.setProperty('display', 'none', 'important');
            }

            window.game.resumeGame();
        }
    };
})();
