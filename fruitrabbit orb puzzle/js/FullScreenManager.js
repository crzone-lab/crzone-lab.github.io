/**
 * Universal FullScreenManager v1.0
 * Local version for Orb Puzzle.
 */
window.FullScreenManager = {
    isIOS: /iPhone|iPod/i.test(navigator.userAgent) || (/iPad/i.test(navigator.userAgent) && navigator.maxTouchPoints > 1),
    isAndroid: /Android/i.test(navigator.userAgent),
    isSyncing: false,

    isStandalone: function() {
        return window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches || window.matchMedia('(display-mode: fullscreen)').matches;
    },

    syncDisplayModeClasses: function() {
        document.documentElement.classList.toggle('standalone-display', this.isStandalone());
        if (this.isIOS) {
            document.documentElement.classList.toggle('ios-browser-chrome', !this.isStandalone());
        }
        if (this.isAndroid) {
            document.documentElement.classList.add('android-device');
        }
    },

    lockPortrait: async function() {
        if (!screen.orientation || !screen.orientation.lock) return;
        await screen.orientation.lock('portrait-primary').catch(() => {
            return screen.orientation.lock('portrait').catch(() => {});
        });
    },

    syncViewportHeight: function() {
        this.syncDisplayModeClasses();
        const viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        const viewportWidth = window.visualViewport ? window.visualViewport.width : window.innerWidth;
        document.documentElement.style.setProperty('--app-height', `${viewportHeight}px`);
        document.documentElement.style.setProperty('--app-width', `${viewportWidth}px`);
    },

    requestLayoutSync: function() {
        if (this.isSyncing) return;
        this.isSyncing = true;
        this.syncViewportHeight();
        requestAnimationFrame(() => {
            this.syncViewportHeight();
            if (window.activeOrbEngine && window.activeOrbEngine.resizeRenderer) {
                window.activeOrbEngine.resizeRenderer();
            }
            this.isSyncing = false;
        });
    },

    isSupported: function() {
        const docEl = document.documentElement;
        return !!(docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen);
    },

    toggle: async function(element = document.documentElement) {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (!isMobile) return;

        document.documentElement.classList.add('fullscreen-requested');

        if (this.isIOS) {
            this.fakeFullscreen();
            return;
        }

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
                await this.lockPortrait();
            } catch (e) {
                console.warn("Fullscreen request failed, using fallback:", e);
                this.fakeFullscreen();
                await this.lockPortrait();
            }
        } else {
            if (doc.exitFullscreen) await doc.exitFullscreen();
            else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
        }
    },

    fakeFullscreen: function() {
        this.syncViewportHeight();
        window.scrollTo(0, 1);
        document.documentElement.classList.add('fake-fullscreen');
        document.body.classList.add('fake-fullscreen');
        setTimeout(() => {
            this.syncViewportHeight();
            window.scrollTo(0, 1);
            window.dispatchEvent(new Event('resize'));
        }, 350);
    }
};

FullScreenManager.syncViewportHeight();
window.addEventListener('load', () => FullScreenManager.requestLayoutSync());
window.addEventListener('pageshow', () => FullScreenManager.requestLayoutSync());
window.addEventListener('resize', () => FullScreenManager.requestLayoutSync());
window.addEventListener('orientationchange', () => {
    FullScreenManager.lockPortrait();
    setTimeout(() => FullScreenManager.requestLayoutSync(), 80);
    setTimeout(() => FullScreenManager.requestLayoutSync(), 420);
});
window.addEventListener('focus', () => FullScreenManager.requestLayoutSync());
if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => {
        FullScreenManager.requestLayoutSync();
    });
    window.visualViewport.addEventListener('scroll', () => {
        FullScreenManager.requestLayoutSync();
    });
}

window.addEventListener('touchstart', () => {
    if (FullScreenManager.isIOS) FullScreenManager.fakeFullscreen();
    FullScreenManager.lockPortrait();
}, { once: true, passive: true });


// Auto-lock orientation if already in fullscreen (e.g., navigated from the Hub)
window.addEventListener('load', () => {
    const doc = window.document;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
    if (isFS) {
        FullScreenManager.lockPortrait();
    }
});

// Also attempt to lock on the first user interaction just in case
window.addEventListener('touchstart', () => {
    const doc = window.document;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
    if (isFS) {
        FullScreenManager.lockPortrait();
    }
}, { once: true });
