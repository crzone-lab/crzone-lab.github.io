/**
 * STABLE FullScreenManager (v6.2.0 - Orientation Safe)
 * Handles fullscreen without forcing rotation issues.
 */
const FullScreenManager = {
    isFullScreenRequested: false,

    toggle: function () {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (!isMobile) return; // Ignore on PC browsers

        const doc = window.document;
        const docEl = doc.documentElement;

        const requestFullScreen = docEl.requestFullscreen || docEl.webkitRequestFullScreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;
        const cancelFullScreen = doc.exitFullscreen || doc.webkitExitFullscreen || doc.mozCancelFullScreen || doc.msExitFullscreen;
        
        if (!doc.fullscreenElement && !doc.webkitFullscreenElement && !doc.mozFullScreenElement && !doc.msFullscreenElement) {
            this.isFullScreenRequested = true;
            if (requestFullScreen) {
                requestFullScreen.call(docEl).then(() => {
                    if (screen.orientation && screen.orientation.lock) {
                        screen.orientation.lock('portrait').catch(() => {});
                    }
                }).catch(err => {
                    console.warn(`Fullscreen error: ${err.message}`);
                });
            }
        } else {
            if (cancelFullScreen) cancelFullScreen.call(doc);
        }
    }
};

window.FullScreenManager = FullScreenManager;


// Auto-lock orientation if already in fullscreen (e.g., navigated from the Hub)
window.addEventListener('load', () => {
    const doc = window.document;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
    if (isFS && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('portrait').catch(() => {});
    }
});

// Also attempt to lock on the first user interaction just in case
window.addEventListener('touchstart', () => {
    const doc = window.document;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
    if (isFS && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('portrait').catch(() => {});
    }
}, { once: true });
