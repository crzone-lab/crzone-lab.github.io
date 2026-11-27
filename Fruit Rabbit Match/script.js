/**
 * Eyecool Match - Ultimate Final Correction (v4.6.0)
 * Persistent Audio, Robust Matching Feedback, and Universal Overlay System.
 */

window.handleLoginClick = function () {
    initAudio();
    requestFullScreen();
    showMode('puzzle');
    setTimeout(initStage, 400);
};

window.requestFullScreen = function() {
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    if (!isMobile) return; // PC 브라우저에서는 전체화면 우회

    const doc = window.document;
    const docEl = doc.documentElement;
    const requestFullScreen = docEl.requestFullscreen || docEl.mozRequestFullScreen || docEl.webkitRequestFullScreen || docEl.msRequestFullscreen;
    if (requestFullScreen && !doc.fullscreenElement && !doc.mozFullScreenElement && !doc.webkitFullscreenElement && !doc.msFullscreenElement) {
        requestFullScreen.call(docEl).catch(err => {
            console.log(`Error attempting to enable full-screen mode: ${err.message}`);
        });
    }
};

function showMode(mode) {
    document.querySelectorAll('.mode-section, .screen').forEach(s => {
        s.style.display = 'none'; s.classList.remove('active');
    });
    const target = document.getElementById(`mode-${mode}`);
    if (target) {
        target.style.display = (mode === 'login' || mode === 'puzzle') ? 'flex' : 'block';
        setTimeout(() => target.classList.add('active'), 10);
    }
}

function toggleOverlay(id, show) {
    const el = document.getElementById(id);
    if (!el) return;
    if (show) {
        el.classList.remove('hidden');
        el.classList.add('active');
    } else {
        el.classList.add('hidden');
        el.classList.remove('active');
    }
}

// PERSISTENCE
let currentStage = parseInt(localStorage.getItem('eyecool_match_stage')) || 1;
let matchedPieces = 0;
let totalPieces = 0;

function saveProgress() {
    localStorage.setItem('eyecool_match_stage', currentStage);
    if (window.myStickers) localStorage.setItem('eyecool_match_stickers', JSON.stringify(window.myStickers));
    refreshStickerDashboard();
}
function loadProgress() {
    try {
        // One-time migration to force-reset existing save files to 1 active sticker for review
        if (!localStorage.getItem('eyecool_match_sticker_reset_v12_flag')) {
            localStorage.setItem('eyecool_match_sticker_reset_v12_flag', 'true');
            localStorage.setItem('eyecool_match_stickers', JSON.stringify(['sp01.png']));
        }

        const saved = localStorage.getItem('eyecool_match_stickers');
        window.myStickers = (saved && JSON.parse(saved).length > 0) ? JSON.parse(saved) : ['sp01.png'];
    } catch (e) { 
        window.myStickers = ['sp01.png']; 
    }
}

const getImageUrl = (s) => `assets/poster  (${((s - 1) % 30) + 1}).png`;

function initStage() {
    initAudio();
    const board = document.getElementById('puzzle-board');
    const container = document.getElementById('puzzle-board-container');
    const wrapper = document.getElementById('board-wrapper');
    if (!board || !container || !wrapper) return;

    wrapper.style.opacity = '0';
    applyRandomFrame();
    matchedPieces = 0;

    // Responsive board sizing
    const containerWidth = container.offsetWidth;
    const containerHeight = container.offsetHeight;
    
    let bw = containerWidth - 30; // Margin
    if (!bw || bw < 100) bw = Math.min(600, window.innerWidth - 40);
    
    // Limit max width for desktop-like views
    if (window.innerWidth > 700) bw = Math.min(bw, 360);

    const url = getImageUrl(currentStage);
    const img = new Image();
    img.src = url;
    img.onload = () => {
        const ratio = img.naturalHeight / img.naturalWidth;
        let realHeight = Math.floor(bw * ratio);
        
        // Ensure it fits vertically
        const maxHeight = containerHeight - 40;
        if (realHeight > maxHeight) {
            realHeight = maxHeight;
            bw = Math.floor(realHeight / ratio);
        }

        board.style.width = bw + 'px';
        board.style.height = realHeight + 'px';
        board.style.backgroundImage = `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url("${url}")`;
        board.style.backgroundSize = '100% 100%';
        board.style.backgroundRepeat = 'no-repeat';

        generateLevel(bw, realHeight, url);
        wrapper.style.opacity = '1';
    };
    img.onerror = () => { 
        const bh = Math.floor(bw * 0.75);
        generateLevel(bw, bh, ""); 
        wrapper.style.opacity = '1'; 
    };
}

function applyRandomFrame() {
    const frames = ['frame-gold', 'frame-glass', 'frame-wood', 'frame-neon', 'frame-classic'];
    const wrapper = document.getElementById('board-wrapper');
    if (!wrapper) return;
    frames.forEach(f => wrapper.classList.remove(f));
    const pick = frames[Math.floor(Math.random() * frames.length)];
    wrapper.classList.add(pick);
}

function generateLevel(targetBw, targetBh, url) {
    const board = document.getElementById('puzzle-board');
    board.innerHTML = '';
    let pattern = getPattern(currentStage, targetBw, targetBh);
    totalPieces = pattern.length;
    document.getElementById('stage-display').textContent = `STAGE: ${currentStage}`;

    if (window.interact) interact('.puzzle-piece').unset();

    pattern.forEach((rect) => {
        const slot = document.createElement('div');
        slot.className = 'puzzle-slot';
        slot.style.left = Math.floor(rect.x) + 'px';
        slot.style.top = Math.floor(rect.y) + 'px';
        slot.style.width = Math.floor(rect.w) + 'px';
        slot.style.height = Math.floor(rect.h) + 'px';
        board.appendChild(slot);
    });

    pattern.forEach((rect, idx) => {
        const p = document.createElement('div');
        p.className = 'puzzle-piece draggable-piece';
        p.style.width = Math.floor(rect.w) + 'px';
        p.style.height = Math.floor(rect.h) + 'px';
        p.style.backgroundImage = `url("${url}")`;
        p.style.backgroundSize = `${targetBw}px ${targetBh}px`;
        p.style.backgroundPosition = `${-Math.floor(rect.x)}px ${-Math.floor(rect.y)}px`;
        p.dataset.index = idx;
        p.dataset.px = Math.floor(rect.x);
        p.dataset.py = Math.floor(rect.y);

        const rx = Math.random() * (targetBw - rect.w);
        const ry = Math.random() * (targetBh - rect.h);
        p.style.transform = `translate(${rx}px, ${ry}px) rotate(${Math.random() * 20 - 10}deg)`;
        p.setAttribute('data-x', rx);
        p.setAttribute('data-y', ry);

        p.addEventListener('pointerdown', (e) => { initAudio(); p.style.zIndex = 3000; });
        board.appendChild(p);
    });

    setupInteraction();
}

function getPattern(stage, bw, bh) {
    let pieces = [{ x: 0, y: 0, w: bw, h: bh }];
    const count = 3 + Math.min(20, Math.floor(stage * 0.8));
    for (let i = 0; i < count; i++) {
        pieces.sort((a, b) => (b.w * b.h) - (a.w * a.h));
        const t = pieces.splice(0, 1)[0];
        let splitV = Math.random() > 0.5;
        if (t.w / t.h > 1.5) splitV = true;
        else if (t.h / t.w > 1.5) splitV = false;
        const r = 0.4 + Math.random() * 0.2;
        if (splitV) {
            const sw = Math.floor(t.w * r);
            if (sw < 30 || (t.w - sw) < 30) { pieces.push(t); continue; }
            pieces.push({ x: t.x, y: t.y, w: sw, h: t.h });
            pieces.push({ x: t.x + sw, y: t.y, w: t.w - sw, h: t.h });
        } else {
            const sh = Math.floor(t.h * r);
            if (sh < 30 || (t.h - sh) < 30) { pieces.push(t); continue; }
            pieces.push({ x: t.x, y: t.y, w: t.w, h: sh });
            pieces.push({ x: t.x, y: t.y + sh, w: t.w, h: t.h - sh });
        }
    }
    return pieces;
}

function setupInteraction() {
    if (!window.interact) return;
    interact('.draggable-piece').draggable({
        listeners: {
            move(e) {
                const t = e.target;
                const x = (parseFloat(t.getAttribute('data-x')) || 0) + e.dx;
                const y = (parseFloat(t.getAttribute('data-y')) || 0) + e.dy;
                t.style.transform = `translate(${x}px, ${y}px)`;
                t.setAttribute('data-x', x); t.setAttribute('data-y', y);
            },
            end(e) {
                const p = e.target;
                p.style.zIndex = 100;
                const board = document.getElementById('puzzle-board');
                const boardRect = board.getBoundingClientRect();
                const pR = p.getBoundingClientRect();

                const tx = parseInt(p.dataset.px);
                const ty = parseInt(p.dataset.py);
                const curX = pR.left - boardRect.left;
                const curY = pR.top - boardRect.top;

                if (Math.hypot(curX - tx, curY - ty) < 45) {
                    interact(p).unset();
                    p.style.left = tx + 'px'; p.style.top = ty + 'px';
                    p.style.transform = 'none'; p.style.zIndex = 1;
                    p.classList.add('matched'); matchedPieces++;
                    playCatchSound();
                    if (matchedPieces === totalPieces) finishLevel();
                }
            }
        }
    });
}

function finishLevel() {
    playFanfareSound();
    toggleOverlay('gacha-modal', true);
    const stickerPool = ['sp01.png', 'sp02.png', 'sp03.png', 'sp04.png', 'rp01.png', 'rp02.png', 'rp03.png', 'rp04.png', 'rp05.png', 'rp06.png', 'rp07.png', 'rp08.png', 'op01.png'];
    const newSticker = stickerPool[Math.floor(Math.random() * stickerPool.length)];
    
    // Add to collection if not already there
    if (window.myStickers && !window.myStickers.includes(newSticker)) {
        window.myStickers.push(newSticker);
    }

    const img = document.getElementById('gacha-sticker-img');
    if (img) img.src = `assets/${newSticker}`;
    if (typeof confetti === 'function') confetti({ particleCount: 200, spread: 90, origin: { y: 0.6 }, zIndex: 2000000 });
    saveProgress();
}

window.nextStage = () => { currentStage++; saveProgress(); toggleOverlay('gacha-modal', false); initStage(); };
window.openPhotoZoneFromGacha = () => { toggleOverlay('gacha-modal', false); if (window.photoZone) window.photoZone.open(); };

let audioCtx;
function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}
function playSound(freq, type, duration, vol) {
    if (!audioCtx) return;
    try {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = type; osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(vol, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        osc.connect(gain); gain.connect(audioCtx.destination);
        osc.start(); osc.stop(audioCtx.currentTime + duration);
    } catch (e) { }
}
function playCatchSound() { playSound(650, 'sine', 0.2, 0.5); }
function playFanfareSound() { playSound(440, 'square', 0.15, 0.4); }

window.onload = () => {
    loadProgress();
    try { window.photoZone = new PhotoZoneManager(); } catch (e) { }
    showMode('login');

    initBackgroundDecorations();
    refreshStickerDashboard();

    document.getElementById('btn-reset')?.addEventListener('click', () => { currentStage = 1; saveProgress(); initStage(); });
    document.getElementById('btn-home')?.addEventListener('click', () => { window.location.href = '../'; });
    document.getElementById('btn-settings-login')?.addEventListener('click', () => toggleOverlay('settings-overlay', true));
    document.getElementById('btn-settings')?.addEventListener('click', () => toggleOverlay('settings-overlay', true));
    document.getElementById('close-settings-btn')?.addEventListener('click', () => toggleOverlay('settings-overlay', false));
    document.getElementById('btn-photozone-login')?.addEventListener('click', () => { if (window.photoZone) window.photoZone.open(); });
    document.getElementById('btn-photozone')?.addEventListener('click', () => { if (window.photoZone) window.photoZone.open(); });

    // Ensure full-screen is requested when returning to the tab
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && document.getElementById('mode-puzzle').classList.contains('active')) {
            window.requestFullScreen();
        }
    });
};

function initBackgroundDecorations() {
    const container = document.getElementById('bg-decorations');
    if (!container) return;
    container.innerHTML = '';
    const items = ['sp01.png', 'sp02.png', 'sp03.png', 'rp01.png', 'rp02.png', 'op01.png'];
    for (let i = 0; i < 8; i++) {
        const p = document.createElement('div');
        p.className = 'bg-particle';
        p.style.backgroundImage = `url('assets/${items[i % items.length]}')`;
        p.style.left = Math.random() * 100 + 'vw';
        p.style.animationDelay = (Math.random() * 20) + 's';
        p.style.width = (40 + Math.random() * 40) + 'px';
        p.style.height = p.style.width;
        container.appendChild(p);
    }
}

function refreshStickerDashboard() {
    const list = document.getElementById('dashboard-sticker-list');
    if (!list) return;
    list.innerHTML = '';
    const saved = localStorage.getItem('eyecool_match_stickers');
    const stickers = saved ? JSON.parse(saved) : [];
    
    // If no stickers yet, show placeholders or message
    if (stickers.length === 0) {
        list.innerHTML = '<div style="color:rgba(255,255,255,0.2); font-size:0.7rem; width:100%; text-align:center;">PLAY TO COLLECT STICKERS</div>';
        return;
    }

    stickers.forEach(file => {
        const item = document.createElement('div');
        item.className = 'dashboard-sticker-item';
        const img = document.createElement('img');
        img.src = `assets/${file}`;
        item.appendChild(img);
        list.appendChild(item);
    });
}
