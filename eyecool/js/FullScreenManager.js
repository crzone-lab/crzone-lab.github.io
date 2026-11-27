/**
 * Universal FullScreenManager v1.1
 * Specialized for Eyecool (Landscape Lock).
 */
window.FullScreenManager = {
    isSupported: function() {
        const docEl = document.documentElement;
        return !!(docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen);
    },

    toggle: async function(element = document.documentElement) {
        console.log("FullScreenManager: Toggle requested");
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (!isMobile) return;

        if (!this.isSupported()) {
            this.fakeFullscreen();
            return;
        }

        const doc = window.document;
        const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);

        if (!isFS) {
            try {
                const requestFS = element.requestFullscreen || element.webkitRequestFullscreen || element.mozRequestFullScreen || element.msRequestFullscreen;
                
                if (requestFS) {
                    await requestFS.call(element);
                    
                    // Delay slightly to allow FS transition
                    await new Promise(r => setTimeout(r, 300));
                    
                    // Lock orientation to LANDSCAPE for Eyecool
                    if (screen.orientation && screen.orientation.lock) {
                        await screen.orientation.lock('landscape').catch(err => {
                            console.warn("Orientation lock failed (normal on some browsers):", err);
                        });
                    }
                }
            } catch (e) {
                console.warn("Fullscreen request failed, using fallback:", e);
                this.fakeFullscreen();
            }
        } else {
            const exitFS = doc.exitFullscreen || doc.webkitExitFullscreen || doc.mozCancelFullScreen || doc.msExitFullscreen;
            if (exitFS) await exitFS.call(doc);
        }
    },

    fakeFullscreen: function() {
        console.log("FullScreenManager: Using fake fallback");
        window.scrollTo(0, 1);
        document.documentElement.classList.add('fake-fullscreen');
    }
};

// Auto-lock orientation if already in fullscreen
window.addEventListener('load', () => {
    const doc = window.document;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
    if (isFS && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
    }
});

window.addEventListener('touchstart', () => {
    const doc = window.document;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
    if (isFS && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('landscape').catch(() => {});
    }
}, { once: true });
