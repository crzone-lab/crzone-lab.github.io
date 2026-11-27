/**
 * FullScreen Manager for Toktok
 */
class FullScreenManager {
    static isFullScreenRequested = false;

    static toggle() {
        try {
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
            if (!isMobile) return; // Ignore on PC browsers

            const doc = window.document;
            const docEl = doc.documentElement;

            const requestFullScreen = docEl.requestFullscreen || docEl.webkitRequestFullScreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen;

            if (requestFullScreen && !doc.fullscreenElement && !doc.mozFullScreenElement && !doc.webkitFullscreenElement && !doc.msFullscreenElement) {
                const res = requestFullScreen.call(docEl);
                if (res && typeof res.then === 'function') {
                    res.then(() => {
                        this.isFullScreenRequested = true;
                    }).catch(err => {
                        console.warn(`Fullscreen error: ${err?.message || err}`);
                    });
                }
            }
        } catch (e) {
            console.warn("Fullscreen toggle ignored:", e);
        }
    }
}

