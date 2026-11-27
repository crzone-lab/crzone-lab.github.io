/**
 * Universal FullScreenManager v1.0
 * Shared across all Fruit Rabbit games.
 */
window.FullScreenManager = {
    isSupported: function() {
        const docEl = document.documentElement;
        return !!(docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen);
    },

    toggle: async function(element = document.documentElement) {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (!isMobile) return; // PC 브라우저에서는 전체화면 우회

        if (!this.isSupported()) {
            this.fakeFullscreen();
            return;
        }

        const doc = window.document;
        const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);

        if (!isFS) {
            try {
                if (element.requestFullscreen) {
                    await element.requestFullscreen();
                } else if (element.webkitRequestFullscreen) {
                    await element.webkitRequestFullscreen();
                } else if (element.msRequestFullscreen) {
                    await element.msRequestFullscreen();
                }
                
                // Lock orientation to portrait
                if (screen.orientation && screen.orientation.lock) {
                    await screen.orientation.lock('portrait').catch(() => {});
                }
            } catch (e) {
                console.warn("Fullscreen request failed, using fallback:", e);
                this.fakeFullscreen();
            }
        } else {
            if (doc.exitFullscreen) await doc.exitFullscreen();
            else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
        }
    },

    fakeFullscreen: function() {
        window.scrollTo(0, 1);
        document.documentElement.classList.add('fake-fullscreen');
        console.log("Applied fake fullscreen (iOS fallback)");
    }
};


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
