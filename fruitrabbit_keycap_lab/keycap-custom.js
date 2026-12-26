/* keycap-custom.js — KeycapLab 3×3 보드 · 키 편집 패널 · Orb v7 자동 누끼·크롭 엔진 · 저장(localStorage keycap_*)
 * 1층(Orb v7 코어 이식): analyzeAndNormalize(3-way 자동 판별) · 외곽 4연결 Flood-Fill 누끼 · 1px 페더
 *   · 기본 감도 공식(10~24) · [배경 지우기]/[원본 그대로] · 감도 4~128 · 크기 0.5~2.8 · 드래그 · 핀치 · 90° 회전 · 정중앙
 * 2층(키캡 전용): KeycapTexture.bakeKeycapTop 로 512² 최종 상판 텍스처를 굽는다 (미리보기 == 3D 상판).
 * 결제: 웹 데모는 가짜 결제 없음 — 무료 체험 키 2개(키 1·키 2), 나머지 6키는 "앱 출시 예정" 안내만.
 */
(function (global) {
    'use strict';

    const T = () => global.KC_I18N;
    const TX = () => global.KeycapTexture;

    // ---------- 상수 ----------
    const BOARD_MAP = [0, 1, 2, 3, -1, 4, 5, 6, 7];   // 3×3 row-major → 커스텀 슬롯 0..7, -1 = 중앙 대표(고정)
    const HERO_KEY = 'hero';
    const FREE_SLOTS = [0, 1];                          // 무료 체험 키
    const SLOT_COLORS = ['#FFD6A5', '#FDFFB6', '#CAFFBF', '#9BF6FF', '#A0C4FF', '#BDB2FF', '#FFC6FF', '#FFB7B2'];
    const HERO_COLOR = '#FFADAD';
    const SLOT_DEFAULT_ART = ['lemon', 'watermelon', 'kiwi', 'mango', 'grape', 'blueberry', 'peach', 'orange'];
    const PALETTE = ['#FFD6A5', '#FDFFB6', '#CAFFBF', '#9BF6FF', '#A0C4FF', '#BDB2FF', '#FFC6FF', '#FFB7B2', '#FFADAD', '#D7F0FF'];
    const ART_KEYS = ['strawberry', 'lemon', 'watermelon', 'kiwi', 'mango', 'grape', 'blueberry', 'peach', 'orange'];
    const STORE = {
        images: 'keycap_custom_slot_images_v1',
        colors: 'keycap_slot_colors_v1',
        finish: 'keycap_slot_finish_v1',
        mode: 'keycap_slot_mode_v1',
        builtin: 'keycap_slot_builtin_v1',
        selected: 'keycap_selected_slot_v1',
        enabled: 'keycap_custom_enabled_v1'
    };

    // 과일토끼 일러스트 9종 (기존 KeycapLab 내장 SVG 그대로)
    const RABBIT_SVGS = {
        strawberry: `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="30" fill="#fff" stroke="#ff5e7e" stroke-width="3"/><path d="M35 28 C30 10, 42 10, 42 25 Z" fill="#fff" stroke="#ff5e7e" stroke-width="3"/><path d="M65 28 C70 10, 58 10, 58 25 Z" fill="#fff" stroke="#ff5e7e" stroke-width="3"/><path d="M25 45 C25 35, 75 35, 75 45 C75 58, 25 58, 25 45 Z" fill="#ff4365"/><circle cx="38" cy="48" r="4" fill="#fff"/><circle cx="62" cy="48" r="4" fill="#fff"/><circle cx="48" cy="48" r="2.5" fill="#fff"/><circle cx="52" cy="48" r="2.5" fill="#fff"/><circle cx="50" cy="53" r="1.5" fill="#ffd2e2"/><circle cx="34" cy="56" r="3" fill="#ffb4cf" opacity="0.6"/><circle cx="66" cy="56" r="3" fill="#ffb4cf" opacity="0.6"/></svg>`,
        lemon: `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="30" fill="#fff" stroke="#ffd23f" stroke-width="3"/><path d="M35 28 C30 12, 41 12, 41 26 Z" fill="#fff" stroke="#ffd23f" stroke-width="3"/><path d="M65 28 C70 12, 59 12, 59 26 Z" fill="#fff" stroke="#ffd23f" stroke-width="3"/><path d="M30 40 C35 32, 65 32, 70 40 C75 50, 25 50, 30 40 Z" fill="#fcf300"/><circle cx="35" cy="53" r="3" fill="#1e2229"/><circle cx="65" cy="53" r="3" fill="#1e2229"/><path d="M48 58 Q50 60 52 58" stroke="#1e2229" stroke-width="2" fill="none"/><circle cx="32" cy="59" r="3.5" fill="#ffa43a" opacity="0.5"/><circle cx="68" cy="59" r="3.5" fill="#ffa43a" opacity="0.5"/></svg>`,
        watermelon: `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="30" fill="#fff" stroke="#4caf50" stroke-width="3"/><path d="M35 28 C30 11, 41 11, 41 25 Z" fill="#fff" stroke="#4caf50" stroke-width="3"/><path d="M65 28 C70 11, 59 11, 59 25 Z" fill="#fff" stroke="#4caf50" stroke-width="3"/><path d="M22 52 C22 36, 78 36, 78 52 Z" fill="#ff4d6d"/><path d="M22 52 C22 55, 78 55, 78 52" stroke="#4caf50" stroke-width="4" fill="none"/><circle cx="35" cy="46" r="2.5" fill="#1e2229"/><circle cx="65" cy="46" r="2.5" fill="#1e2229"/><path d="M49 50 Q50 51 51 50" stroke="#1e2229" stroke-width="2" fill="none"/><circle cx="40" cy="50" r="1" fill="#1e2229"/><circle cx="60" cy="50" r="1" fill="#1e2229"/></svg>`,
        kiwi: `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="30" fill="#fff" stroke="#8d6e63" stroke-width="3"/><path d="M35 28 C30 12, 41 12, 41 26 Z" fill="#fff" stroke="#8d6e63" stroke-width="3"/><path d="M65 28 C70 12, 59 12, 59 26 Z" fill="#fff" stroke="#8d6e63" stroke-width="3"/><circle cx="50" cy="55" r="18" fill="#81c784"/><circle cx="50" cy="55" r="7" fill="#fff"/><circle cx="38" cy="52" r="2.5" fill="#1e2229"/><circle cx="62" cy="52" r="2.5" fill="#1e2229"/><circle cx="48" cy="56" r="1" fill="#1e2229"/><circle cx="52" cy="56" r="1" fill="#1e2229"/><circle cx="50" cy="51" r="1" fill="#1e2229"/><circle cx="44" cy="53" r="1" fill="#1e2229"/><circle cx="56" cy="53" r="1" fill="#1e2229"/></svg>`,
        mango: `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="30" fill="#fff" stroke="#ffb300" stroke-width="3"/><path d="M35 28 C30 11, 41 11, 41 25 Z" fill="#fff" stroke="#ffb300" stroke-width="3"/><path d="M65 28 C70 11, 59 11, 59 25 Z" fill="#fff" stroke="#ffb300" stroke-width="3"/><path d="M26 44 C26 34, 74 34, 74 44 C74 54, 26 54, 26 44 Z" fill="#ffb300"/><circle cx="36" cy="48" r="3" fill="#1e2229"/><circle cx="64" cy="48" r="3" fill="#1e2229"/><path d="M49 51 Q50 52 51 51" stroke="#1e2229" stroke-width="1.5" fill="none"/><circle cx="31" cy="52" r="3" fill="#ffa726" opacity="0.6"/><circle cx="69" cy="52" r="3" fill="#ffa726" opacity="0.6"/></svg>`,
        grape: `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="30" fill="#fff" stroke="#ab47bc" stroke-width="3"/><path d="M35 28 C30 12, 41 12, 41 26 Z" fill="#fff" stroke="#ab47bc" stroke-width="3"/><path d="M65 28 C70 12, 59 12, 59 26 Z" fill="#fff" stroke="#ab47bc" stroke-width="3"/><circle cx="43" cy="41" r="7" fill="#ba68c8"/><circle cx="57" cy="41" r="7" fill="#ba68c8"/><circle cx="50" cy="48" r="7" fill="#9c27b0"/><circle cx="36" cy="52" r="3" fill="#fff"/><circle cx="64" cy="52" r="3" fill="#fff"/><path d="M48 57 Q50 59 52 57" stroke="#1e2229" stroke-width="1.5" fill="none"/></svg>`,
        blueberry: `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="30" fill="#fff" stroke="#3f51b5" stroke-width="3"/><path d="M35 28 C30 12, 41 12, 41 26 Z" fill="#fff" stroke="#3f51b5" stroke-width="3"/><path d="M65 28 C70 12, 59 12, 59 26 Z" fill="#fff" stroke="#3f51b5" stroke-width="3"/><circle cx="50" cy="44" r="10" fill="#3f51b5"/><path d="M46 36 L50 39 L54 36" stroke="#1a237e" stroke-width="2" fill="none"/><circle cx="36" cy="53" r="3" fill="#1e2229"/><circle cx="64" cy="53" r="3" fill="#1e2229"/><path d="M48 58 Q50 60 52 58" stroke="#1e2229" stroke-width="2" fill="none"/><circle cx="32" cy="58" r="3" fill="#757de8" opacity="0.6"/><circle cx="68" cy="58" r="3" fill="#757de8" opacity="0.6"/></svg>`,
        peach: `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="30" fill="#fff" stroke="#ff8a80" stroke-width="3"/><path d="M35 28 C30 10, 41 10, 41 25 Z" fill="#fff" stroke="#ff8a80" stroke-width="3"/><path d="M65 28 C70 10, 59 10, 59 25 Z" fill="#fff" stroke="#ff8a80" stroke-width="3"/><path d="M50 36 C35 36, 32 54, 50 56 C68 54, 65 36, 50 36 Z" fill="#ff8a80"/><circle cx="38" cy="46" r="3.5" fill="#1e2229"/><circle cx="62" cy="46" r="3.5" fill="#1e2229"/><path d="M47 50 Q50 53 53 50" stroke="#1e2229" stroke-width="2" fill="none"/><circle cx="33" cy="51" r="3.5" fill="#ff5252" opacity="0.4"/><circle cx="67" cy="51" r="3.5" fill="#ff5252" opacity="0.4"/></svg>`,
        orange: `<svg viewBox="0 0 100 100"><circle cx="50" cy="55" r="30" fill="#fff" stroke="#ff6d00" stroke-width="3"/><path d="M35 28 C30 11, 41 11, 41 25 Z" fill="#fff" stroke="#ff6d00" stroke-width="3"/><path d="M65 28 C70 11, 59 11, 59 25 Z" fill="#fff" stroke="#ff6d00" stroke-width="3"/><circle cx="50" cy="45" r="12" fill="#ffab40"/><line x1="50" y1="45" x2="50" y2="33" stroke="#fff" stroke-width="1.5"/><line x1="50" y1="45" x2="60" y2="51" stroke="#fff" stroke-width="1.5"/><line x1="50" y1="45" x2="40" y2="51" stroke="#fff" stroke-width="1.5"/><circle cx="35" cy="53" r="3" fill="#1e2229"/><circle cx="65" cy="53" r="3" fill="#1e2229"/><path d="M48 58 Q50 60 52 58" stroke="#1e2229" stroke-width="1.5" fill="none"/></svg>`
    };

    // ---------- 런타임 상태 ----------
    const state = {
        images: {}, colors: {}, finish: {}, mode: {}, builtin: {},
        selected: 0
    };
    const builtinCanvases = {};   // artKey → 512² canvas (SVG 래스터)
    const customCanvasCache = {}; // dataUrl → 512² art canvas (prefit)
    const imageCache = {};        // dataUrl → HTMLImageElement
    const texCache = {};          // slotKey → baked 512² canvas
    let toastTimer = null;

    // ---------- 저장 ----------
    function loadMap(key) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) return {};
            const v = JSON.parse(raw);
            return (v && typeof v === 'object') ? v : {};
        } catch (e) { return {}; }
    }
    function saveMap(key, obj) {
        try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) { console.warn('[KeycapLab] storage:', e); }
    }
    function loadState() {
        state.images = loadMap(STORE.images);
        state.colors = loadMap(STORE.colors);
        state.finish = loadMap(STORE.finish);
        state.mode = loadMap(STORE.mode);
        state.builtin = loadMap(STORE.builtin);
        let sel = 0;
        try { sel = parseInt(localStorage.getItem(STORE.selected) || '0', 10); } catch (e) { sel = 0; }
        state.selected = (sel >= 0 && sel <= 8) ? sel : 0;
        try {
            if (localStorage.getItem(STORE.enabled) === null) localStorage.setItem(STORE.enabled, 'true');
        } catch (e) { /* ignore */ }
    }

    function keyOf(bidx) {
        const s = BOARD_MAP[bidx];
        return s === -1 ? HERO_KEY : String(s);
    }
    function isFreeSlot(key) {
        if (key === HERO_KEY) return false;
        return FREE_SLOTS.indexOf(parseInt(key, 10)) !== -1;
    }
    function isLockedKey(key) {
        return key !== HERO_KEY && !isFreeSlot(key);
    }
    function params(key) {
        const isHero = key === HERO_KEY;
        const slot = isHero ? -1 : parseInt(key, 10);
        return {
            isHero: isHero,
            slot: slot,
            color: state.colors[key] || (isHero ? HERO_COLOR : SLOT_COLORS[slot]),
            finish: state.finish[key] || 'pbt',
            mode: state.mode[key] || 'print',
            builtin: state.builtin[key] || (isHero ? 'strawberry' : SLOT_DEFAULT_ART[slot]),
            image: state.images[key] || null
        };
    }

    // ---------- SVG 래스터 ----------
    function svgToDataUrl(svg) {
        const s = svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" ');
        return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
    }
    function rasterizeSvg(svg) {
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const c = document.createElement('canvas');
                c.width = c.height = 512;
                c.getContext('2d').drawImage(img, 0, 0, 512, 512);
                resolve(c);
            };
            img.onerror = () => resolve(null);
            img.src = svgToDataUrl(svg);
        });
    }
    function preloadBuiltins() {
        return Promise.all(ART_KEYS.map(k => rasterizeSvg(RABBIT_SVGS[k]).then(c => { if (c) builtinCanvases[k] = c; })));
    }
    function imageToCanvas(img) {
        const c = document.createElement('canvas');
        c.width = c.height = 512;
        c.getContext('2d').drawImage(img, 0, 0, 512, 512);
        return c;
    }
    function preloadCustomImages() {
        const urls = Array.from(new Set(Object.values(state.images).filter(u => typeof u === 'string' && u.startsWith('data:'))));
        return Promise.all(urls.map(url => new Promise(resolve => {
            const img = new Image();
            img.onload = () => {
                imageCache[url] = img;
                customCanvasCache[url] = imageToCanvas(img);
                resolve();
            };
            img.onerror = () => resolve();
            img.src = url;
        })));
    }

    // ---------- 베이크 ----------
    function getArtSource(key) {
        const p = params(key);
        if (p.image) {
            if (customCanvasCache[p.image]) return { canvas: customCanvasCache[p.image], prefit: true };
            const img = imageCache[p.image];
            if (img && img.naturalWidth) {
                customCanvasCache[p.image] = imageToCanvas(img);
                return { canvas: customCanvasCache[p.image], prefit: true };
            }
            return null; // 아직 디코딩 전
        }
        const art = builtinCanvases[p.builtin] || builtinCanvases.strawberry;
        if (!art) return null;
        return { canvas: art, prefit: false };
    }

    function bakeSlot(key) {
        const p = params(key);
        const src = getArtSource(key);
        if (!src) return null;
        const baked = TX().bakeKeycapTop({
            size: 512,
            baseColor: p.color,
            cutCanvas: src.canvas,
            mode: p.mode,
            finish: p.finish,
            prefit: src.prefit
        });
        texCache[key] = baked;
        return baked;
    }

    function bakeAll() {
        BOARD_MAP.forEach((slot) => {
            const key = slot === -1 ? HERO_KEY : String(slot);
            bakeSlot(key);
        });
    }

    // ---------- 3×3 보드 ----------
    function buildBoard() {
        const grid = document.getElementById('boardGrid');
        if (!grid) return;
        grid.innerHTML = '';
        BOARD_MAP.forEach((slot, bidx) => {
            const key = slot === -1 ? HERO_KEY : String(slot);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'kc-tile';
            btn.dataset.bidx = String(bidx);
            btn.dataset.key = key;
            btn.innerHTML = '<span class="kc-top"><canvas class="kc-canvas" width="512" height="512"></canvas></span>' +
                '<span class="kc-badge"></span>' +
                '<span class="kc-name"></span>';
            btn.addEventListener('click', () => { playKeyClick(); selectBoard(bidx); });
            grid.appendChild(btn);
        });
    }

    function playKeyClick() {
        if (global.KeycapLab) {
            global.KeycapLab.initAudio();
            global.KeycapLab.playSound('actuate', 1.0);
            setTimeout(() => global.KeycapLab.playSound('bottomout', 0.9), 40);
        }
    }

    function refreshBoard() {
        const tiles = document.querySelectorAll('.kc-tile');
        tiles.forEach(tile => {
            const bidx = parseInt(tile.dataset.bidx, 10);
            const key = keyOf(bidx);
            const p = params(key);
            const locked = isLockedKey(key);
            tile.classList.toggle('is-hero', p.isHero);
            tile.classList.toggle('is-locked', locked);
            tile.classList.toggle('is-free', isFreeSlot(key));
            tile.classList.toggle('is-selected', bidx === state.selected);
            tile.classList.toggle('has-img', !!p.image);
            tile.style.setProperty('--kc-edge', TX().shadeColor(p.color, 0.70, 0.02));

            const badge = tile.querySelector('.kc-badge');
            const name = tile.querySelector('.kc-name');
            let bKey = 'badgeFree', bCls = 'free';
            if (p.isHero) { bKey = 'badgeHero'; bCls = 'hero'; }
            else if (locked) { bKey = 'badgeLocked'; bCls = 'locked'; }
            else if (p.image) { bKey = 'badgeCustom'; bCls = 'custom'; }
            badge.textContent = T().t(bKey);
            badge.className = 'kc-badge ' + bCls;
            name.textContent = p.isHero ? T().t('heroSlot') : T().t('slotN', { n: p.slot + 1 });
            tile.setAttribute('aria-label', name.textContent + ' · ' + badge.textContent);

            const cv = tile.querySelector('canvas');
            const baked = texCache[key];
            if (cv && baked) {
                const c = cv.getContext('2d');
                c.clearRect(0, 0, 512, 512);
                c.drawImage(baked, 0, 0);
            }
        });
    }

    function selectBoard(bidx) {
        state.selected = bidx;
        try { localStorage.setItem(STORE.selected, String(bidx)); } catch (e) { /* ignore */ }
        refreshBoard();
        renderEditor();
        syncLab();
        if (isLockedKey(keyOf(bidx))) showToast(T().t('toastLocked'));
    }

    // ---------- 편집 패널 ----------
    function finishDescKey(f) {
        return f === 'gloss' ? 'finishGlossDesc' : f === 'resin' ? 'finishResinDesc' : 'finishPbtDesc';
    }

    function renderEditor() {
        const editor = document.getElementById('keyEditor');
        if (!editor) return;
        const bidx = state.selected;
        const key = keyOf(bidx);
        const p = params(key);
        const t = T().t;

        if (isLockedKey(key)) {
            editor.innerHTML =
                '<div class="ed-locked">' +
                '<div class="ed-lock-icon" aria-hidden="true">🔒</div>' +
                '<h3 class="ed-lock-title">' + t('lockedTitle') + '</h3>' +
                '<p class="ed-lock-body">' + t('lockedBody') + '</p>' +
                '<div class="ed-lock-price">' + t('priceNote') + '</div>' +
                '<div class="ed-lock-preview"><span class="ed-lock-preview-label">' + t('slotN', { n: p.slot + 1 }) + '</span>' +
                '<canvas id="edPreviewCanvas" width="256" height="256"></canvas></div>' +
                '</div>';
            drawEditorPreview(key);
            return;
        }

        const isHero = p.isHero;
        const cols = PALETTE.map(c =>
            '<button type="button" class="sw' + (c.toUpperCase() === String(p.color).toUpperCase() ? ' active' : '') +
            '" data-color="' + c + '" style="background:' + c + '" aria-label="' + c + '"></button>').join('');

        const fins = [['pbt', 'finishPbt'], ['gloss', 'finishGloss'], ['resin', 'finishResin']].map(([f, k]) =>
            '<button type="button" class="fin-chip fin-' + f + (p.finish === f ? ' active' : '') + '" data-finish="' + f + '">' + t(k) + '</button>').join('');

        const arts = ART_KEYS.map(k =>
            '<button type="button" class="art-item' + (!p.image && p.builtin === k ? ' active' : '') + '" data-art="' + k + '"' +
            (isHero && k !== 'strawberry' ? ' disabled' : '') + '>' +
            RABBIT_SVGS[k] + '<span>' + t('art_' + k) + '</span></button>').join('');

        let head, blocks = '';
        if (isHero) {
            head =
                '<div class="ed-head">' +
                '<div class="ed-title-wrap"><div class="ed-kicker">' + t('editorTitle') + '</div>' +
                '<h3 class="ed-title">' + t('heroSlot') + ' <span class="ed-chip hero">' + t('badgeHero') + '</span></h3>' +
                '<p class="ed-hero-body">' + t('heroBody') + '</p></div>' +
                '<div class="ed-preview"><canvas id="edPreviewCanvas" width="512" height="512"></canvas></div></div>';
        } else {
            head =
                '<div class="ed-head">' +
                '<div class="ed-title-wrap"><div class="ed-kicker">' + t('editorTitle') + '</div>' +
                '<h3 class="ed-title">' + t('slotN', { n: p.slot + 1 }) + ' <span class="ed-chip free">' + t('badgeFree') + '</span>' +
                (p.image ? ' <span class="ed-chip custom">' + t('badgeCustom') + '</span>' : '') + '</h3></div>' +
                '<div class="ed-preview"><canvas id="edPreviewCanvas" width="512" height="512"></canvas></div></div>';

            blocks +=
                '<div class="ed-block"><div class="ed-label">' + t('colorLabel') + '</div><div class="sw-row">' + cols + '</div></div>' +
                '<div class="ed-block"><div class="ed-label">' + t('finishLabel') + '</div><div class="fin-row">' + fins + '</div>' +
                '<div class="ed-hint" id="edFinishDesc">' + t(finishDescKey(p.finish)) + '</div></div>' +
                '<div class="ed-block"><div class="ed-label">' + t('modeLabel') + '</div><div class="seg-row">' +
                '<button type="button" class="seg-btn' + (p.mode === 'print' ? ' active' : '') + '" data-cropmode="print">' + t('modePrint') + '</button>' +
                '<button type="button" class="seg-btn' + (p.mode === 'fullbleed' ? ' active' : '') + '" data-cropmode="fullbleed">' + t('modeFullbleed') + '</button>' +
                '</div></div>' +
                '<div class="ed-block"><div class="ed-label">' + t('artLabel') + '</div><div class="art-grid">' + arts + '</div></div>' +
                '<div class="ed-actions">' +
                '<button type="button" class="ed-btn primary" id="btnUpload">' + t(p.image ? 'reuploadBtn' : 'uploadBtn') + '</button>' +
                (p.image ? '<button type="button" class="ed-btn ghost" id="btnResetArt">' + t('resetArtBtn') + '</button>' : '') +
                '<button type="button" class="ed-btn ghost" id="btnResetKey">' + t('resetKeyBtn') + '</button>' +
                '</div>' +
                '<input type="file" id="edFileInput" accept="image/png,image/jpeg,image/webp,image/gif,image/*" style="display:none">' +
                '<div class="price-note">' + t('priceNote') + '</div>';
        }

        if (isHero) {
            blocks +=
                '<div class="ed-block"><div class="ed-label">' + t('finishLabel') + '</div><div class="fin-row">' + fins + '</div>' +
                '<div class="ed-hint" id="edFinishDesc">' + t(finishDescKey(p.finish)) + '</div></div>';
        }

        editor.innerHTML = head + blocks;
        bindEditor(key);
        drawEditorPreview(key);
    }

    function bindEditor(key) {
        const editor = document.getElementById('keyEditor');
        if (!editor) return;
        editor.querySelectorAll('.sw').forEach(btn => {
            btn.addEventListener('click', () => {
                state.colors[key] = btn.getAttribute('data-color');
                saveMap(STORE.colors, state.colors);
                updateSlot(key);
            });
        });
        editor.querySelectorAll('.fin-chip').forEach(btn => {
            btn.addEventListener('click', () => {
                state.finish[key] = btn.getAttribute('data-finish');
                saveMap(STORE.finish, state.finish);
                updateSlot(key);
            });
        });
        editor.querySelectorAll('.seg-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                state.mode[key] = btn.getAttribute('data-cropmode');
                saveMap(STORE.mode, state.mode);
                updateSlot(key);
            });
        });
        editor.querySelectorAll('.art-item').forEach(btn => {
            btn.addEventListener('click', () => {
                if (btn.disabled) return;
                const art = btn.getAttribute('data-art');
                state.builtin[key] = art;
                if (state.images[key]) { delete state.images[key]; saveMap(STORE.images, state.images); }
                saveMap(STORE.builtin, state.builtin);
                updateSlot(key);
            });
        });
        const btnUpload = document.getElementById('btnUpload');
        const fileInput = document.getElementById('edFileInput');
        if (btnUpload && fileInput) {
            btnUpload.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', () => {
                const file = fileInput.files && fileInput.files[0];
                fileInput.value = '';
                if (file) openCropperFromFile(key, file);
            });
        }
        const btnResetArt = document.getElementById('btnResetArt');
        if (btnResetArt) {
            btnResetArt.addEventListener('click', () => {
                if (state.images[key]) { delete state.images[key]; saveMap(STORE.images, state.images); }
                if (state.builtin[key]) { delete state.builtin[key]; saveMap(STORE.builtin, state.builtin); }
                updateSlot(key);
                showToast(T().t('toastReset'));
            });
        }
        const btnResetKey = document.getElementById('btnResetKey');
        if (btnResetKey) {
            btnResetKey.addEventListener('click', () => {
                ['images', 'colors', 'finish', 'mode', 'builtin'].forEach(n => {
                    if (state[n][key] !== undefined) { delete state[n][key]; saveMap(STORE[n], state[n]); }
                });
                updateSlot(key);
                showToast(T().t('toastReset'));
            });
        }
    }

    function updateSlot(key) {
        bakeSlot(key);
        refreshBoard();
        if (keyOf(state.selected) === key) {
            renderEditor();
        }
        syncLab();
    }

    function drawEditorPreview(key) {
        const cv = document.getElementById('edPreviewCanvas');
        const baked = texCache[key];
        if (!cv || !baked) return;
        const c = cv.getContext('2d');
        c.clearRect(0, 0, cv.width, cv.height);
        c.drawImage(baked, 0, 0, cv.width, cv.height);
    }

    // ---------- 실험실 3D 키캡과 동기화 ----------
    function syncLab() {
        const key = keyOf(state.selected);
        const p = params(key);
        const baked = texCache[key];
        if (global.KeycapLab && baked) global.KeycapLab.setKeycap(baked, p.color);
        const el = document.getElementById('labKeyName');
        if (el) el.textContent = p.isHero ? T().t('heroSlot') : T().t('slotN', { n: p.slot + 1 });
    }

    // =========================================================================
    // Orb v7 자동 누끼 코어 이식 (CustomCharacterIAP.js v1.7.0 · bf0d58e)
    // =========================================================================
    const KC_AUTO_WORK = 512;
    const KC_AUTO_ANALYSIS = 256;
    const KC_AUTO_SIM_T = 38;

    function kcScaledCanvas(sourceImg, maxSide) {
        const sw = sourceImg.width || sourceImg.naturalWidth || 256;
        const sh = sourceImg.height || sourceImg.naturalHeight || 256;
        const sc = Math.min(1, maxSide / Math.max(sw, sh, 1));
        const w = Math.max(1, Math.round(sw * sc));
        const h = Math.max(1, Math.round(sh * sc));
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        c.getContext('2d').drawImage(sourceImg, 0, 0, w, h);
        return { canvas: c, w: w, h: h, scale: sc };
    }

    function kcRgbDist(r1, g1, b1, r2, g2, b2) {
        return Math.max(Math.abs(r1 - r2), Math.abs(g1 - g2), Math.abs(b1 - b2));
    }

    function kcAnalyze(sourceImg) {
        const sw = sourceImg.width || sourceImg.naturalWidth || 256;
        const sh = sourceImg.height || sourceImg.naturalHeight || 256;
        const an = kcScaledCanvas(sourceImg, KC_AUTO_ANALYSIS);
        const aw = an.w, ah = an.h;
        let data = null;
        try { data = an.canvas.getContext('2d').getImageData(0, 0, aw, ah).data; } catch (e) { data = null; }
        if (!data) {
            return { sourceImg: sourceImg, origW: sw, origH: sh, autoType: 'photo', hasTransparency: false,
                bg: { r: 255, g: 255, b: 255 }, defaultTolerance: 32,
                trimmedCanvas: null, trimmedW: sw, trimmedH: sh, workCanvas: null, workData: null, workW: 0, workH: 0 };
        }
        const idx = (x, y) => (y * aw + x) * 4;
        const band = Math.max(2, Math.round(Math.min(aw, ah) * 0.04));
        const inBand = (x, y) => (x < band || y < band || x >= aw - band || y >= ah - band);

        let bandTotal = 0, bandTransparent = 0, totalTransparent = 0;
        for (let y = 0; y < ah; y++) {
            for (let x = 0; x < aw; x++) {
                const a = data[idx(x, y) + 3];
                if (a < 128) { totalTransparent++; if (inBand(x, y)) bandTransparent++; }
                if (inBand(x, y)) bandTotal++;
            }
        }
        const edgeTransRatio = bandTotal ? bandTransparent / bandTotal : 0;
        const totalTransRatio = totalTransparent / (aw * ah);
        const cornerAlpha = [data[idx(0, 0) + 3], data[idx(aw - 1, 0) + 3], data[idx(0, ah - 1) + 3], data[idx(aw - 1, ah - 1) + 3]];
        const allCornersTransparent = cornerAlpha.every(a => a < 128);

        const brS = [], bgS = [], bbS = [];
        for (let y = 0; y < ah; y += 2) {
            for (let x = 0; x < aw; x += 2) {
                if (!inBand(x, y)) continue;
                const p = idx(x, y);
                if (data[p + 3] < 128) continue;
                brS.push(data[p]); bgS.push(data[p + 1]); bbS.push(data[p + 2]);
            }
        }
        const nS = brS.length;
        const median = (arr) => { const a = arr.slice().sort((p, q) => p - q); return a[a.length >> 1]; };
        let br = 255, bgc = 255, bb = 255, rmsStd = 0;
        if (nS > 0) {
            br = median(brS); bgc = median(bgS); bb = median(bbS);
            let vr = 0, vg = 0, vb = 0;
            for (let i = 0; i < nS; i++) {
                vr += (brS[i] - br) * (brS[i] - br);
                vg += (bgS[i] - bgc) * (bgS[i] - bgc);
                vb += (bbS[i] - bb) * (bbS[i] - bb);
            }
            rmsStd = Math.sqrt((vr / nS + vg / nS + vb / nS) / 3);
        }
        let similar = 0;
        for (let i = 0; i < nS; i++) {
            if (kcRgbDist(brS[i], bgS[i], bbS[i], br, bgc, bb) <= KC_AUTO_SIM_T) similar++;
        }
        const simRatio = nS ? similar / nS : 0;

        let cornerOk = true;
        if (nS > 0) {
            const patch = Math.max(3, Math.round(Math.min(aw, ah) * 0.05));
            const corners = [[0, 0], [aw - patch, 0], [0, ah - patch], [aw - patch, ah - patch]];
            for (const cpos of corners) {
                let cr = 0, cg = 0, cb = 0, cc = 0;
                for (let y = cpos[1]; y < cpos[1] + patch; y++) {
                    for (let x = cpos[0]; x < cpos[0] + patch; x++) {
                        const p = idx(x, y);
                        if (data[p + 3] < 128) continue;
                        cr += data[p]; cg += data[p + 1]; cb += data[p + 2]; cc++;
                    }
                }
                if (!cc || kcRgbDist(cr / cc, cg / cc, cb / cc, br, bgc, bb) > 46) { cornerOk = false; break; }
            }
        }

        let inTotal = 0, inDiff = 0;
        const inner = band + 1;
        for (let y = inner; y < ah - inner; y += 2) {
            for (let x = inner; x < aw - inner; x += 2) {
                const p = idx(x, y);
                if (data[p + 3] < 128) continue;
                inTotal++;
                if (kcRgbDist(data[p], data[p + 1], data[p + 2], br, bgc, bb) > KC_AUTO_SIM_T + 10) inDiff++;
            }
        }
        const coverage = inTotal ? inDiff / inTotal : 0;
        const defaultTolerance = Math.max(10, Math.min(24, Math.round(10 + rmsStd * 2.5 + (simRatio < 0.95 ? 4 : 0))));

        let autoType = 'photo';
        if (edgeTransRatio >= 0.15 || (allCornersTransparent && totalTransRatio >= 0.15)) autoType = 'transparent';
        else if (nS > 30 && simRatio >= 0.78 && rmsStd <= 24 && cornerOk && coverage >= 0.03 && coverage <= 0.97) autoType = 'solid_bg';

        if (autoType === 'transparent') {
            const wk = kcScaledCanvas(sourceImg, KC_AUTO_WORK);
            const wd = wk.canvas.getContext('2d').getImageData(0, 0, wk.w, wk.h).data;
            let minX = wk.w, minY = wk.h, maxX = -1, maxY = -1;
            for (let y = 0; y < wk.h; y++) {
                for (let x = 0; x < wk.w; x++) {
                    if (wd[(y * wk.w + x) * 4 + 3] > 20) {
                        if (x < minX) minX = x; if (x > maxX) maxX = x;
                        if (y < minY) minY = y; if (y > maxY) maxY = y;
                    }
                }
            }
            let trimmedCanvas = null, trimmedW = sw, trimmedH = sh;
            if (maxX >= minX && maxY >= minY) {
                const cw = maxX - minX + 1, ch = maxY - minY + 1;
                if (cw > 8 && ch > 8) {
                    trimmedCanvas = document.createElement('canvas');
                    trimmedCanvas.width = cw; trimmedCanvas.height = ch;
                    trimmedCanvas.getContext('2d').drawImage(wk.canvas, minX, minY, cw, ch, 0, 0, cw, ch);
                    trimmedW = cw; trimmedH = ch;
                }
            }
            return { sourceImg: sourceImg, origW: sw, origH: sh, autoType: autoType, hasTransparency: true,
                bg: { r: br, g: bgc, b: bb }, defaultTolerance: defaultTolerance,
                trimmedCanvas: trimmedCanvas, trimmedW: trimmedW, trimmedH: trimmedH,
                workCanvas: null, workData: null, workW: 0, workH: 0 };
        }

        const wk = kcScaledCanvas(sourceImg, KC_AUTO_WORK);
        let workData = null;
        try { workData = wk.canvas.getContext('2d').getImageData(0, 0, wk.w, wk.h).data; } catch (e) { workData = null; }
        return { sourceImg: sourceImg, origW: sw, origH: sh, autoType: autoType, hasTransparency: false,
            bg: { r: br, g: bgc, b: bb }, defaultTolerance: defaultTolerance,
            trimmedCanvas: null, trimmedW: sw, trimmedH: sh,
            workCanvas: wk.canvas, workData: workData, workW: wk.w, workH: wk.h };
    }

    // 외곽 테두리에 연결된 배경만 지우는 4연결 Flood-Fill (닫힌 흰 얼굴·눈 보존)
    function kcCutoutMask(workData, w, h, bg, tolerance) {
        const total = w * h;
        const mask = new Uint8Array(total);
        const stack = new Int32Array(total);
        let sp = 0;
        const tol = tolerance;
        const isBg = (p) => {
            const o = p * 4;
            if (workData[o + 3] < 24) return true;
            return kcRgbDist(workData[o], workData[o + 1], workData[o + 2], bg.r, bg.g, bg.b) <= tol;
        };
        const seed = (p) => { if (mask[p] || !isBg(p)) return; mask[p] = 1; stack[sp++] = p; };
        for (let x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
        for (let y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
        while (sp > 0) {
            const p = stack[--sp];
            const x = p % w, y = (p - x) / w;
            if (x > 0) seed(p - 1);
            if (x < w - 1) seed(p + 1);
            if (y > 0) seed(p - w);
            if (y < h - 1) seed(p + w);
        }
        return mask;
    }

    function kcCutoutDraw(workData, w, h, bg, tolerance, mask, outCanvas) {
        outCanvas.width = w; outCanvas.height = h;
        const out = new ImageData(new Uint8ClampedArray(workData), w, h);
        const d = out.data;
        const feather = Math.max(tolerance * 1.6, 26);
        for (let y = 0; y < h; y++) {
            const row = y * w;
            for (let x = 0; x < w; x++) {
                const p = row + x, o = p * 4;
                if (mask[p]) { d[o + 3] = 0; continue; }
                const touches = (x > 0 && mask[p - 1]) || (x < w - 1 && mask[p + 1]) ||
                    (y > 0 && mask[p - w]) || (y < h - 1 && mask[p + w]);
                if (!touches) continue;
                const dist = kcRgbDist(d[o], d[o + 1], d[o + 2], bg.r, bg.g, bg.b);
                if (dist < tolerance + feather) {
                    const t = Math.max(0, Math.min(1, (dist - tolerance) / feather));
                    const a = Math.round(255 * t * t * (3 - 2 * t));
                    if (a < d[o + 3]) d[o + 3] = a;
                }
            }
        }
        outCanvas.getContext('2d').putImageData(out, 0, 0);
    }

    function kcBounds(mask, w, h) {
        let minX = w, minY = h, maxX = -1, maxY = -1;
        for (let y = 0; y < h; y++) {
            const row = y * w;
            for (let x = 0; x < w; x++) {
                if (mask[row + x]) continue;
                if (x < minX) minX = x; if (x > maxX) maxX = x;
                if (y < minY) minY = y; if (y > maxY) maxY = y;
            }
        }
        if (maxX < minX || maxY < minY) return { x: 0, y: 0, w: w, h: h };
        const pad = Math.max(2, Math.round(Math.min(w, h) * 0.015));
        const x0 = Math.max(0, minX - pad), y0 = Math.max(0, minY - pad);
        const x1 = Math.min(w - 1, maxX + pad), y1 = Math.min(h - 1, maxY + pad);
        return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
    }

    // =========================================================================
    // 크롭 모달 (미리보기 == 최종 베이크: 같은 KeycapTexture.bakeKeycapTop)
    // =========================================================================
    function openCropperFromFile(key, file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const analyzed = kcAnalyze(img);
                showCropperUI(key, analyzed);
            };
            img.onerror = () => { showToast(T().t('cropError')); };
            img.src = e.target.result;
        };
        reader.onerror = () => { showToast(T().t('cropError')); };
        reader.readAsDataURL(file);
    }

    function showCropperUI(key, analyzed) {
        const old = document.getElementById('kc-crop-modal');
        if (old) old.remove();

        const t = T().t;
        const p = params(key);
        const baseColor = p.color;
        const bgColor = analyzed.bg || { r: 255, g: 255, b: 255 };
        const autoType = analyzed.autoType || 'photo';
        const badgeText = autoType === 'transparent' ? t('badgeTransparent') : autoType === 'solid_bg' ? t('badgeRemoved') : t('badgePhoto');
        const hintText = autoType === 'transparent' ? t('hintTransparent') : autoType === 'solid_bg' ? t('hintRemoved') : t('hintPhoto');

        let bgCutout = autoType !== 'photo';
        let tolerance = analyzed.defaultTolerance || 32;
        let rotationDeg = 0;
        let scale = 1.0;
        let offsetX = 0, offsetY = 0;
        let cutState = null;
        let lockedCrop = null;
        let cutBuiltFor = -1;
        // 사진(photo)일 때만 풀블리드가 기본 (그 외 print = 다이컷 인쇄)
        let cropMode = autoType === 'photo' ? 'fullbleed' : 'print';
        let finish = p.finish || 'pbt';

        const modal = document.createElement('div');
        modal.id = 'kc-crop-modal';
        modal.className = 'kc-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('data-auto-type', autoType);
        modal.innerHTML =
            '<div class="kc-sheet crop-sheet">' +
            '<div class="crop-kicker">SMART KEYCAP AUTO-FIT · Orb v7</div>' +
            '<h3 class="crop-title">' + t('cropTitle', { n: p.slot + 1 }) + '</h3>' +
            '<div class="crop-badge-row"><span id="kc-auto-badge" class="crop-badge">' + badgeText + '</span></div>' +
            '<p id="kc-auto-hint" class="crop-hint">' + hintText + '</p>' +
            '<div class="crop-frame"><canvas id="kc-crop-canvas" width="512" height="512"></canvas></div>' +
            '<div class="crop-row-2">' +
            '<button type="button" id="kc-bg-cutout" class="crop-toggle">' + t('cutoutOn') + '</button>' +
            '<button type="button" id="kc-bg-orig" class="crop-toggle">' + t('cutoutOff') + '</button>' +
            '</div>' +
            '<div id="kc-tol-row" class="crop-slider-row">' +
            '<span class="crop-slider-lbl">' + t('toleranceLabel') + '</span>' +
            '<input id="kc-tol-slider" type="range" min="4" max="128" step="1" value="' + tolerance + '">' +
            '<span id="kc-tol-value" class="crop-slider-val">' + tolerance + '</span>' +
            '</div>' +
            '<div class="crop-slider-row">' +
            '<span class="crop-slider-lbl">' + t('sizeLabel') + '</span>' +
            '<input id="kc-crop-zoom" type="range" min="0.5" max="2.8" step="0.02" value="1">' +
            '<button type="button" id="kc-crop-rotate" class="crop-mini" title="' + t('rotateTitle') + '">' + t('rotateBtn') + '</button>' +
            '<button type="button" id="kc-crop-center" class="crop-mini" title="' + t('centerTitle') + '">' + t('centerBtn') + '</button>' +
            '</div>' +
            '<div class="crop-finish-row">' +
            '<span class="crop-slider-lbl">' + t('finishLabel') + '</span>' +
            '<button type="button" class="fin-mini" data-finish="pbt">' + t('finishPbt') + '</button>' +
            '<button type="button" class="fin-mini" data-finish="gloss">' + t('finishGloss') + '</button>' +
            '<button type="button" class="fin-mini" data-finish="resin">' + t('finishResin') + '</button>' +
            '</div>' +
            '<div class="crop-row-2" id="kc-cropmode-row">' +
            '<button type="button" class="crop-toggle" data-cropmode="print">' + t('modePrint') + '</button>' +
            '<button type="button" class="crop-toggle" data-cropmode="fullbleed">' + t('modeFullbleed') + '</button>' +
            '</div>' +
            '<div class="crop-tip">' + t('cropTip') + '<br>' + t('cutoutManualHint') + '</div>' +
            '<div class="crop-actions">' +
            '<button type="button" id="kc-crop-cancel" class="ed-btn ghost">' + t('cancel') + '</button>' +
            '<button type="button" id="kc-crop-save" class="ed-btn primary">' + t('applyKeycap') + '</button>' +
            '</div>' +
            '</div>';
        document.body.appendChild(modal);

        const canvas = modal.querySelector('#kc-crop-canvas');
        const ctx = canvas.getContext('2d');
        const artCanvas = document.createElement('canvas');
        artCanvas.width = artCanvas.height = 512;
        const actx = artCanvas.getContext('2d');
        const zoomInput = modal.querySelector('#kc-crop-zoom');
        const cutoutBtn = modal.querySelector('#kc-bg-cutout');
        const origBtn = modal.querySelector('#kc-bg-orig');
        const tolRow = modal.querySelector('#kc-tol-row');
        const tolSlider = modal.querySelector('#kc-tol-slider');
        const tolValue = modal.querySelector('#kc-tol-value');

        function rebuildCutout() {
            if (autoType === 'transparent') { cutState = null; cutBuiltFor = tolerance; return; }
            if (!analyzed.workData) { cutState = null; return; }
            const w = analyzed.workW, h = analyzed.workH;
            const mask = kcCutoutMask(analyzed.workData, w, h, bgColor, tolerance);
            const c = (cutState && cutState.canvas) ? cutState.canvas : document.createElement('canvas');
            kcCutoutDraw(analyzed.workData, w, h, bgColor, tolerance, mask, c);
            if (!lockedCrop) lockedCrop = kcBounds(mask, w, h);
            cutState = { canvas: c, crop: lockedCrop };
            cutBuiltFor = tolerance;
        }
        if (bgCutout && autoType !== 'transparent') rebuildCutout();

        function buildArtCanvas() {
            const S = 512;
            actx.clearRect(0, 0, S, S);
            const isPrint = cropMode === 'print';
            if (bgCutout) {
                let sCanvas = null, sx = 0, sy = 0, sW = 1, sH = 1;
                if (autoType === 'transparent') {
                    if (analyzed.trimmedCanvas) { sCanvas = analyzed.trimmedCanvas; sW = analyzed.trimmedW; sH = analyzed.trimmedH; }
                    else { sCanvas = analyzed.sourceImg; sW = analyzed.origW; sH = analyzed.origH; }
                } else if (cutState && cutState.canvas) {
                    sCanvas = cutState.canvas; sx = cutState.crop.x; sy = cutState.crop.y; sW = cutState.crop.w; sH = cutState.crop.h;
                }
                if (sCanvas) {
                    const box = isPrint ? S * 0.80 : S * 0.992;
                    const baseFit = isPrint ? Math.min(box / sW, box / sH) : Math.max(box / sW, box / sH);
                    const dw = sW * baseFit * scale, dh = sH * baseFit * scale;
                    actx.save();
                    actx.translate(S / 2 + offsetX, S / 2 + offsetY);
                    actx.rotate((rotationDeg * Math.PI) / 180);
                    actx.drawImage(sCanvas, sx, sy, sW, sH, -dw / 2, -dh / 2, dw, dh);
                    actx.restore();
                }
            } else {
                const oW = analyzed.origW, oH = analyzed.origH;
                const baseFit = isPrint ? Math.min((S * 0.80) / oW, (S * 0.80) / oH) : Math.max(S / oW, S / oH);
                const dw = oW * baseFit * scale, dh = oH * baseFit * scale;
                actx.save();
                actx.translate(S / 2 + offsetX, S / 2 + offsetY);
                actx.rotate((rotationDeg * Math.PI) / 180);
                actx.drawImage(analyzed.sourceImg, -dw / 2, -dh / 2, dw, dh);
                actx.restore();
            }
        }

        function renderPreview() {
            buildArtCanvas();
            const baked = TX().bakeKeycapTop({
                size: 512, baseColor: baseColor, cutCanvas: artCanvas,
                mode: cropMode, finish: finish, prefit: true
            });
            ctx.clearRect(0, 0, 512, 512);
            ctx.drawImage(baked, 0, 0);
        }

        function updateBgSwitchUI() {
            cutoutBtn.classList.toggle('active', bgCutout);
            origBtn.classList.toggle('active', !bgCutout);
            cutoutBtn.setAttribute('aria-pressed', String(bgCutout));
            origBtn.setAttribute('aria-pressed', String(!bgCutout));
            tolRow.style.display = (bgCutout && autoType !== 'transparent') ? 'flex' : 'none';
        }
        function updateOptionUI() {
            modal.querySelectorAll('.fin-mini').forEach(b => b.classList.toggle('active', b.getAttribute('data-finish') === finish));
            modal.querySelectorAll('#kc-cropmode-row .crop-toggle').forEach(b => b.classList.toggle('active', b.getAttribute('data-cropmode') === cropMode));
        }

        updateBgSwitchUI();
        updateOptionUI();
        renderPreview();

        cutoutBtn.addEventListener('click', () => {
            if (bgCutout) return;
            bgCutout = true;
            if (autoType !== 'transparent' && !cutState) rebuildCutout();
            updateBgSwitchUI();
            renderPreview();
        });
        origBtn.addEventListener('click', () => {
            if (!bgCutout) return;
            bgCutout = false;
            updateBgSwitchUI();
            renderPreview();
        });

        let tolRaf = 0;
        function applyTolerance() {
            const val = parseInt(tolSlider.value, 10);
            tolerance = isNaN(val) ? tolerance : val;
            tolValue.textContent = String(tolerance);
            if (tolRaf) return;
            tolRaf = requestAnimationFrame(() => {
                tolRaf = 0;
                if (dead) return;
                if (cutBuiltFor !== tolerance) rebuildCutout();
                renderPreview();
            });
        }
        function applyToleranceNow() {
            const val = parseInt(tolSlider.value, 10);
            tolerance = isNaN(val) ? tolerance : val;
            tolValue.textContent = String(tolerance);
            if (cutBuiltFor !== tolerance) rebuildCutout();
            renderPreview();
        }
        tolSlider.addEventListener('input', applyTolerance);
        tolSlider.addEventListener('change', applyToleranceNow);

        zoomInput.addEventListener('input', () => { scale = parseFloat(zoomInput.value); renderPreview(); });

        modal.querySelector('#kc-crop-rotate').addEventListener('click', () => { rotationDeg = (rotationDeg + 90) % 360; renderPreview(); });
        modal.querySelector('#kc-crop-center').addEventListener('click', () => {
            scale = 1.0; offsetX = 0; offsetY = 0; rotationDeg = 0; zoomInput.value = '1.0'; renderPreview();
        });
        modal.querySelectorAll('.fin-mini').forEach(b => {
            b.addEventListener('click', () => { finish = b.getAttribute('data-finish'); updateOptionUI(); renderPreview(); });
        });
        modal.querySelectorAll('#kc-cropmode-row .crop-toggle').forEach(b => {
            b.addEventListener('click', () => { cropMode = b.getAttribute('data-cropmode'); updateOptionUI(); renderPreview(); });
        });

        // 드래그
        let dragging = false, lastX = 0, lastY = 0;
        const moveDrag = (cx, cy) => {
            if (!dragging) return;
            offsetX += (cx - lastX) * 2.0;
            offsetY += (cy - lastY) * 2.0;
            lastX = cx; lastY = cy;
            renderPreview();
        };
        const endDrag = () => { dragging = false; };
        const onMouseDown = (ev) => { dragging = true; lastX = ev.clientX; lastY = ev.clientY; };
        const onMouseMove = (ev) => moveDrag(ev.clientX, ev.clientY);
        canvas.addEventListener('mousedown', onMouseDown);
        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mouseup', endDrag);

        // 터치: 1손가락 드래그, 2손가락 핀치 줌
        let pinchStartDist = 0, pinchStartScale = 1;
        const touchDist = (ts) => Math.hypot(ts[0].clientX - ts[1].clientX, ts[0].clientY - ts[1].clientY);
        const onTouchStart = (ev) => {
            if (ev.touches.length === 1) { dragging = true; lastX = ev.touches[0].clientX; lastY = ev.touches[0].clientY; }
            else if (ev.touches.length === 2) { dragging = false; pinchStartDist = touchDist(ev.touches); pinchStartScale = scale; }
        };
        const onTouchMove = (ev) => {
            if (ev.touches.length === 1) moveDrag(ev.touches[0].clientX, ev.touches[0].clientY);
            else if (ev.touches.length === 2 && pinchStartDist > 0) {
                const d = touchDist(ev.touches);
                if (d > 0) {
                    scale = Math.max(0.5, Math.min(2.8, pinchStartScale * (d / pinchStartDist)));
                    zoomInput.value = scale.toFixed(2);
                    renderPreview();
                }
            }
        };
        const onTouchEnd = (ev) => {
            if (!ev.touches || ev.touches.length === 0) { endDrag(); pinchStartDist = 0; }
            else if (ev.touches.length === 1) { dragging = false; pinchStartDist = 0; }
        };
        const onTouchCancel = () => { endDrag(); pinchStartDist = 0; };
        canvas.addEventListener('touchstart', onTouchStart, { passive: true });
        canvas.addEventListener('touchmove', onTouchMove, { passive: true });
        canvas.addEventListener('touchend', onTouchEnd);
        canvas.addEventListener('touchcancel', onTouchCancel);

        let dead = false;
        function cleanup() {
            dead = true;
            window.removeEventListener('mousemove', onMouseMove);
            window.removeEventListener('mouseup', endDrag);
            if (tolRaf) { cancelAnimationFrame(tolRaf); tolRaf = 0; }
        }
        function close() { cleanup(); modal.remove(); }

        modal.querySelector('#kc-crop-cancel').addEventListener('click', close);

        modal.querySelector('#kc-crop-save').addEventListener('click', () => {
            buildArtCanvas();
            let dataUrl = artCanvas.toDataURL('image/webp', 0.9);
            if (!dataUrl || dataUrl.indexOf('data:image/webp') !== 0) dataUrl = artCanvas.toDataURL('image/png');
            // art 캔버스 복사본(512²)을 캐시 → 즉시 베이크 가능
            const copy = document.createElement('canvas');
            copy.width = copy.height = 512;
            copy.getContext('2d').drawImage(artCanvas, 0, 0);
            customCanvasCache[dataUrl] = copy;
            state.images[key] = dataUrl;
            state.mode[key] = cropMode;
            state.finish[key] = finish;
            saveMap(STORE.images, state.images);
            saveMap(STORE.mode, state.mode);
            saveMap(STORE.finish, state.finish);
            close();
            updateSlot(key);
            showToast(T().t('toastSaved'));
        });
    }

    // =========================================================================
    // 상단 버튼: 언어 · 사용법 · 보드 이미지 저장 · 초기화
    // =========================================================================
    function showToast(msg) {
        const el = document.getElementById('kcToast');
        if (!el) return;
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
    }

    function openLangModal() {
        const old = document.getElementById('kc-lang-modal');
        if (old) old.remove();
        const cur = T().getLang();
        const modal = document.createElement('div');
        modal.id = 'kc-lang-modal';
        modal.className = 'kc-modal';
        modal.innerHTML = '<div class="kc-sheet lang-sheet"><h3 class="sheet-title">' + T().t('btnLang') + '</h3>' +
            T().LANGS.map(code => '<button type="button" class="lang-item' + (code === cur ? ' active' : '') + '" data-lang="' + code + '">' +
                '<span class="lang-code">' + code.toUpperCase() + '</span><span>' + T().LANG_LABELS[code] + '</span></button>').join('') +
            '</div>';
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
        modal.querySelectorAll('.lang-item').forEach(btn => {
            btn.addEventListener('click', () => {
                T().setLang(btn.getAttribute('data-lang'));
                modal.remove();
            });
        });
        document.body.appendChild(modal);
    }

    function openHelpModal() {
        const old = document.getElementById('kc-help-modal');
        if (old) old.remove();
        const t = T().t;
        const modal = document.createElement('div');
        modal.id = 'kc-help-modal';
        modal.className = 'kc-modal';
        modal.innerHTML =
            '<div class="kc-sheet help-sheet">' +
            '<div class="help-head"><h3 class="sheet-title">' + t('helpTitle') + '</h3>' +
            '<button type="button" class="help-x" id="kc-help-x" aria-label="close">✕</button></div>' +
            '<div class="help-scroll">' +
            '<div class="help-card c1"><div class="help-card-title">' + t('helpS1Title') + '</div><div class="help-card-body">' + t('helpS1Body') + '</div></div>' +
            '<div class="help-card c2"><div class="help-card-title">' + t('helpS2Title') + '</div><div class="help-card-body">' + t('helpS2Body') + '</div></div>' +
            '<div class="help-card c3"><div class="help-card-title">' + t('helpS3Title') + '</div><div class="help-card-body">' + t('helpS3Body') + '</div></div>' +
            '<button type="button" class="ed-btn primary help-ok" id="kc-help-ok">' + t('helpClose') + '</button>' +
            '</div></div>';
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
        modal.querySelector('#kc-help-x').addEventListener('click', () => modal.remove());
        modal.querySelector('#kc-help-ok').addEventListener('click', () => modal.remove());
        document.body.appendChild(modal);
    }

    function openResetModal() {
        const old = document.getElementById('kc-reset-modal');
        if (old) old.remove();
        const t = T().t;
        const modal = document.createElement('div');
        modal.id = 'kc-reset-modal';
        modal.className = 'kc-modal';
        modal.innerHTML =
            '<div class="kc-sheet confirm-sheet">' +
            '<div class="confirm-icon">↺</div>' +
            '<h3 class="sheet-title">' + t('resetAllTitle') + '</h3>' +
            '<p class="confirm-body">' + t('resetAllBody') + '</p>' +
            '<div class="confirm-actions">' +
            '<button type="button" class="ed-btn ghost" id="kc-reset-cancel">' + t('cancel') + '</button>' +
            '<button type="button" class="ed-btn danger" id="kc-reset-ok">' + t('resetAllConfirm') + '</button>' +
            '</div></div>';
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
        modal.querySelector('#kc-reset-cancel').addEventListener('click', () => modal.remove());
        modal.querySelector('#kc-reset-ok').addEventListener('click', () => {
            [STORE.images, STORE.colors, STORE.finish, STORE.mode, STORE.builtin, STORE.selected].forEach(k => {
                try { localStorage.removeItem(k); } catch (e) { /* ignore */ }
            });
            state.images = {}; state.colors = {}; state.finish = {}; state.mode = {}; state.builtin = {};
            state.selected = 0;
            bakeAll();
            refreshBoard();
            renderEditor();
            syncLab();
            modal.remove();
            showToast(t('toastResetAll'));
        });
        document.body.appendChild(modal);
    }

    // 보드 이미지 저장 (3×3 키캡 PNG)
    function exportBoard() {
        const t = T().t;
        const W = 1080;
        const pad = 54, gap = 28, titleH = 96, footH = 54;
        const tile = Math.floor((W - pad * 2 - gap * 2) / 3);
        const H = pad + titleH + tile * 3 + gap * 2 + footH + pad;
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d');
        // background
        g.fillStyle = '#0f1115';
        g.fillRect(0, 0, W, H);
        const gr = g.createRadialGradient(W * 0.15, 0, 0, W * 0.15, 0, W);
        gr.addColorStop(0, 'rgba(94,224,209,0.10)');
        gr.addColorStop(1, 'rgba(94,224,209,0)');
        g.fillStyle = gr; g.fillRect(0, 0, W, H);
        const gr2 = g.createRadialGradient(W, H, 0, W, H, W);
        gr2.addColorStop(0, 'rgba(168,121,247,0.12)');
        gr2.addColorStop(1, 'rgba(168,121,247,0)');
        g.fillStyle = gr2; g.fillRect(0, 0, W, H);

        g.fillStyle = '#f5f2ea';
        g.font = '800 ' + Math.round(W * 0.034) + 'px Outfit, sans-serif';
        g.textBaseline = 'top';
        g.fillText('🐰 ' + (T().getLang() === 'ko' ? '과일토끼 키캡랩 — 3×3 보드' : 'FruitRabbit KeycapLab — 3×3 Board'), pad, pad + 12);

        BOARD_MAP.forEach((slot, i) => {
            const key = slot === -1 ? HERO_KEY : String(slot);
            const p = params(key);
            const baked = texCache[key];
            const col = i % 3, row = Math.floor(i / 3);
            const x = pad + col * (tile + gap);
            const y = pad + titleH + row * (tile + gap);
            const rad = Math.round(tile * 0.14);
            // keycap lower edge (side wall)
            TX().roundRectPath(g, x, y + Math.round(tile * 0.05), tile, tile, rad);
            g.fillStyle = TX().shadeColor(p.color, 0.70, 0.02);
            g.fill();
            // top face
            if (baked) {
                g.save();
                TX().roundRectPath(g, x, y, tile, tile, rad);
                g.clip();
                g.drawImage(baked, x, y, tile, tile);
                g.restore();
            }
            TX().roundRectPath(g, x, y, tile, tile, rad);
            g.lineWidth = 2;
            g.strokeStyle = 'rgba(255,255,255,0.22)';
            g.stroke();
        });

        g.fillStyle = 'rgba(245,242,234,0.55)';
        g.font = '600 ' + Math.round(W * 0.019) + 'px Outfit, sans-serif';
        g.fillText('crzone-lab.github.io/fruitrabbit_keycap_lab', pad, H - pad - 26);

        const finishExport = (blob) => {
            try {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'fruitrabbit-keycap-board.png';
                document.body.appendChild(a);
                a.click();
                a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 3000);
            } catch (e) { /* ignore */ }
            showToast(t('toastExported'));
        };
        if (c.toBlob) c.toBlob(finishExport, 'image/png');
        else finishExport(null);
        global.__kcLastExportDataUrl = c.toDataURL('image/png');
    }

    // ---------- 탭 전환 ----------
    function setMode(mode) {
        const m = mode === 'lab' ? 'lab' : 'decorate';
        document.body.setAttribute('data-mode', m);
        document.querySelectorAll('.mode-tab').forEach(tab => {
            const on = tab.getAttribute('data-mode') === m;
            tab.classList.toggle('active', on);
            tab.setAttribute('aria-selected', String(on));
        });
        const vd = document.getElementById('viewDecorate');
        const vl = document.getElementById('viewLab');
        if (vd) vd.classList.toggle('active', m === 'decorate');
        if (vl) vl.classList.toggle('active', m === 'lab');
        if (m === 'lab') syncLab();
        try { history.replaceState(null, '', m === 'lab' ? '#lab' : '#decorate'); } catch (e) { /* ignore */ }
    }

    function bindTopBar() {
        const byId = (id) => document.getElementById(id);
        if (byId('btnLang')) byId('btnLang').addEventListener('click', openLangModal);
        if (byId('btnHelp')) byId('btnHelp').addEventListener('click', openHelpModal);
        if (byId('btnExport')) byId('btnExport').addEventListener('click', exportBoard);
        if (byId('btnReset')) byId('btnReset').addEventListener('click', openResetModal);
        document.querySelectorAll('.mode-tab').forEach(tab => {
            tab.addEventListener('click', () => setMode(tab.getAttribute('data-mode')));
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.kc-modal').forEach(m => m.remove());
            }
        });
    }

    // ---------- 언어 변경 시 다시 그리기 ----------
    function refreshDynamic() {
        refreshBoard();
        renderEditor();
        syncLab();
    }

    // ---------- 초기화 ----------
    async function init() {
        loadState();
        await preloadBuiltins();
        await preloadCustomImages();
        buildBoard();
        bakeAll();
        refreshBoard();
        renderEditor();
        syncLab();
        bindTopBar();
        if (location.hash === '#lab') setMode('lab');
        T().onChange(refreshDynamic);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // 디버그/QA 용 최소 노출
    global.KeycapCustom = {
        state: state,
        params: params,
        bakeSlot: bakeSlot,
        selectBoard: selectBoard,
        exportBoard: exportBoard,
        setMode: setMode
    };
})(window);
