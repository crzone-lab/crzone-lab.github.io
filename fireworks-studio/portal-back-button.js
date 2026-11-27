/**
 * Universal Auto-Reset & Floating Portal Button for All Fruit Rabbit Games
 * 1. Automatically redirects to Game Portal whenever the app wakes from iPhone Home Screen / Background.
 * 2. Positioned cleanly below iPhone Notch / Dynamic Island (top: max(58px, env(safe-area-inset-top) + 16px)).
 */
(function() {
    const PORTAL_URL = 'https://crzone-lab.github.io/index.html';

    // Determine if already on root portal
    const path = window.location.pathname.toLowerCase();
    const isRoot = (path === '/' || path.endsWith('/index.html') && path.split('/').filter(Boolean).length <= 1 || path.endsWith('portal.html') && path.split('/').filter(Boolean).length <= 1) && !window.location.search.includes('game=');

    // 🎯 1. Auto-Return to Portal on Resume from Home Screen / Background
    if (!isRoot) {
        let leftBackgroundTime = 0;

        function forcePortalRedirect() {
            window.location.replace(PORTAL_URL);
        }

        document.addEventListener('visibilitychange', function() {
            if (document.visibilityState === 'hidden') {
                window.__was_hidden = true;
                leftBackgroundTime = Date.now();
                try {
                    sessionStorage.setItem('fruitrabbit_left_time', Date.now().toString());
                } catch(e) {}
            } else if (document.visibilityState === 'visible' && window.__was_hidden) {
                forcePortalRedirect();
            }
        });

        window.addEventListener('pageshow', function(e) {
            if (e.persisted || window.__was_hidden) {
                forcePortalRedirect();
            }
        });

        window.addEventListener('blur', function() {
            window.__was_blurred = true;
        });

        window.addEventListener('focus', function() {
            if (window.__was_blurred) {
                forcePortalRedirect();
            }
        });
    }

    if (isRoot) return;

    // 🎯 2. Create Floating Home Button with iPhone Notch Safe Margin
    function createPortalButton() {
        if (document.getElementById('fruitrabbit-universal-home-btn')) return;

        const btn = document.createElement('div');
        btn.id = 'fruitrabbit-universal-home-btn';
        btn.innerHTML = `
            <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;gap:1px;">
                <span style="font-size:17px;line-height:1;transform:translateY(-1px);">🏠</span>
                <span style="font-size:9.5px;font-weight:900;line-height:1;letter-spacing:-0.3px;color:#ffffff;text-shadow:0 1px 2px rgba(0,0,0,0.8);">포털</span>
            </div>
        `;

        btn.style.cssText = `
            position: fixed !important;
            top: max(18px, calc(env(safe-area-inset-top, 0px) + 6px)) !important;
            left: max(12px, calc(env(safe-area-inset-left, 0px) + 12px)) !important;
            z-index: 2147483647 !important;
            display: flex !important;
            flex-direction: column !important;
            align-items: center !important;
            justify-content: center !important;
            width: 48px !important;
            height: 48px !important;
            min-width: 48px !important;
            min-height: 48px !important;
            padding: 0 !important;
            border-radius: 50% !important;
            box-sizing: border-box !important;
            background: rgba(15, 23, 42, 0.94) !important;
            color: #ffffff !important;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;
            border: 2px solid #fbbf24 !important;
            box-shadow: 0 4px 16px rgba(0, 0, 0, 0.6), 0 0 10px rgba(251, 191, 36, 0.4) !important;
            backdrop-filter: blur(12px) !important;
            -webkit-backdrop-filter: blur(12px) !important;
            cursor: pointer !important;
            user-select: none !important;
            -webkit-user-select: none !important;
            touch-action: auto !important;
            pointer-events: auto !important;
            -webkit-tap-highlight-color: transparent !important;
            transform: translateZ(0) !important;
        `;

        function goHome(e) {
            if (e) {
                e.preventDefault();
                e.stopPropagation();
                e.stopImmediatePropagation();
            }
            if (window.HapticEngine) {
                window.HapticEngine.medium();
            }
            if (window.FlutterStressPop) {
                try {
                    window.FlutterStressPop.postMessage(JSON.stringify({ action: 'goHome' }));
                } catch (err) {}
            }
            window.location.replace(PORTAL_URL);
        }

        let startX = 0, startY = 0, initialLeft = 0, initialTop = 0, hasMoved = false, isDragging = false;

        btn.addEventListener('touchstart', (e) => {
            e.stopPropagation();
            const touch = e.touches[0];
            startX = touch.clientX;
            startY = touch.clientY;
            const rect = btn.getBoundingClientRect();
            initialLeft = rect.left;
            initialTop = rect.top;
            hasMoved = false;
            isDragging = true;
            btn.style.transform = 'scale(0.92) translateZ(0)';
            btn.style.background = 'rgba(251, 191, 36, 0.95)';
        }, { capture: true, passive: false });

        window.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            const touch = e.touches[0];
            const dx = touch.clientX - startX;
            const dy = touch.clientY - startY;

            if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
                hasMoved = true;
                e.preventDefault();
                const newLeft = Math.max(8, Math.min(window.innerWidth - btn.offsetWidth - 8, initialLeft + dx));
                const newTop = Math.max(8, Math.min(window.innerHeight - btn.offsetHeight - 8, initialTop + dy));
                btn.style.left = `${newLeft}px`;
                btn.style.top = `${newTop}px`;
                btn.style.bottom = 'auto';
                btn.style.right = 'auto';
            }
        }, { capture: true, passive: false });

        btn.addEventListener('touchend', (e) => {
            e.stopPropagation();
            isDragging = false;
            btn.style.transform = 'scale(1) translateZ(0)';
            btn.style.background = 'rgba(15, 23, 42, 0.94)';
            if (!hasMoved) {
                goHome(e);
            }
        }, { capture: true, passive: false });

        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (!hasMoved) {
                goHome(e);
            }
        }, { capture: true });

        (document.body || document.documentElement).appendChild(btn);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', createPortalButton);
    } else {
        createPortalButton();
    }

    setInterval(() => {
        if (!document.getElementById('fruitrabbit-universal-home-btn')) {
            createPortalButton();
        }
    }, 1500);
})();
