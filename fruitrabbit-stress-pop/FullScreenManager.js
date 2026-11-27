/**
 * Universal FullScreenManager v1.0
 * Local version for Orb Puzzle.
 */
window.FullScreenManager = {
    isSupported: function() {
        const docEl = document.documentElement;
        return !!(docEl.requestFullscreen || docEl.webkitRequestFullscreen || docEl.mozRequestFullScreen || docEl.msRequestFullscreen);
    },

    enterFullscreen: async function(element = document.documentElement) {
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
                console.warn("Fullscreen request failed:", e);
                this.fakeFullscreen();
            }
        }
    },

    toggle: async function(element = document.documentElement) {
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (!isMobile) return;

        if (!this.isSupported()) {
            alert("현재 브라우저(예: 아이폰 Safari 등)에서는 풀스크린 기능이 차단되어 있습니다.\n완벽한 전체화면을 원하시면 하단 메뉴에서 '홈 화면에 추가'를 이용해 앱처럼 실행해주세요.");
            this.fakeFullscreen();
            return;
        }

        const doc = window.document;
        const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);

        if (!isFS) {
            await this.enterFullscreen(element);
        } else {
            if (doc.exitFullscreen) await doc.exitFullscreen();
            else if (doc.webkitExitFullscreen) await doc.webkitExitFullscreen();
        }
    },

    fakeFullscreen: function() {
        window.scrollTo(0, 1);
        document.documentElement.classList.add('fake-fullscreen');
    }
};

window.addEventListener('load', () => {
    const doc = window.document;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
    if (isFS && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('portrait').catch(() => {});
    }
});

// [풀스크린 자동 복구 리스너]: 모바일 그림 선택기(파일 업로드) 열기나 다른 앱(SNS 등) 전환으로 인해 깨진 전체화면 모드를
// 브라우저 포커스가 다시 돌아오거나 화면이 보이는 시점 이후의 첫 터치/클릭에서 자동으로 복구합니다.
const recoverFullscreen = () => {
    const doc = window.document;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
    if (!isFS && window.FullScreenManager) {
        window.FullScreenManager.enterFullscreen();
    }
    window.removeEventListener('click', recoverFullscreen);
    window.removeEventListener('touchend', recoverFullscreen);
};

const setupFullscreenRecovery = () => {
    window.removeEventListener('click', recoverFullscreen);
    window.removeEventListener('touchend', recoverFullscreen);
    window.addEventListener('click', recoverFullscreen);
    window.addEventListener('touchend', recoverFullscreen);
};

window.addEventListener('focus', setupFullscreenRecovery);
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
        setupFullscreenRecovery();
    }
});

window.addEventListener('touchstart', () => {
    const doc = window.document;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
    if (isFS && screen.orientation && screen.orientation.lock) {
        screen.orientation.lock('portrait').catch(() => {});
    }
}, { once: true });

// [첫 터치/클릭 전체화면 자동 전환]: 사용자가 대기 화면의 빈 곳을 터치하거나 클릭하는 즉시 전체화면 기동! (보안 정책 준수를 위해 click/touchend 사용)
const initFirstTouchFullscreen = () => {
    const doc = window.document;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement);
    if (!isFS && window.FullScreenManager) {
        window.FullScreenManager.enterFullscreen();
    }
    window.removeEventListener('click', initFirstTouchFullscreen);
    window.removeEventListener('touchend', initFirstTouchFullscreen);
};
window.addEventListener('click', initFirstTouchFullscreen);
window.addEventListener('touchend', initFirstTouchFullscreen);
