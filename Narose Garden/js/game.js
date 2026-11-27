/**
 * Narose Garden - High-Performance Match-3 v5.2.0 GOLD (FINAL)
 * 📐 Design: Perfectly Restored Rounded Corners & Original Layout
 * ♬ Audio: Optimized Wobble & Pop soundscapes
 * 🏗️ Stability: Refactored with CSS-driven Match Animations
 */

// --- 1. CONFIGURATION & STATE ---
const ROWS = 8;
const COLS = 7;
const grid = [];
const cellEls = [];
const boardPieces = [];
const MAX_GAUGE = 100;

let selectedCell = null;
let isAnimating = false;
let score = 0;
let level = 1;
let targetScore = 1500;
let magicUses = 3;
let hourglassUses = 3;
let heartGauge = 0;
let isSoundOn = true;
let isVibrateOn = true;

// --- 2. ASSET MANAGEMENT ---
let ALL_FLOWERS = [];
let ALL_HEARTS = [
    { emoji: '❤️', hue: 0 }, { emoji: '🖤', hue: 0 },
    { emoji: '💜', hue: 0 }, { emoji: '💗', hue: 0 }
];
let currentFlowerSet = [];

function initAssetPools() {
    ALL_FLOWERS = [];
    for (let i = 1; i <= 59; i++) {
        const num = i < 10 ? `0${i}` : i;
        ALL_FLOWERS.push({ id: i, image: `flower-${num}.png` });
    }
    ALL_FLOWERS.sort(() => Math.random() - 0.5);
    ALL_HEARTS.sort(() => Math.random() - 0.5);
}
initAssetPools();

// --- 3. AUDIO SYSTEM ---
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(type) {
    if (!isSoundOn) return;
    if (navigator.vibrate && isVibrateOn && (type === 'match' || type === 'skill')) {
        navigator.vibrate(50);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain); gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;

    const params = {
        swap:   { f1: 500, f2: 700, d: 0.1, t: 'sine' },
        match:  { f1: 800, f2: 400, d: 0.4, t: 'triangle' },
        wrong:  { f1: 300, f2: 200, d: 0.15, t: 'sawtooth' },
        skill:  { f1: 400, f2: 1400, d: 0.4, t: 'square' },
        pop:    { f1: 900, f2: 300, d: 0.1, t: 'sine' }
    }[type];

    if (!params) return;
    osc.type = params.t;
    osc.frequency.setValueAtTime(params.f1, now);
    osc.frequency.exponentialRampToValueAtTime(params.f2, now + params.d);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + params.d);
    osc.start(now); osc.stop(now + params.d);
}

// --- 4. CORE ENGINE (GRID & PIECES) ---
function startGame() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    initLevel();
}

function initLevel() {
    currentFlowerSet = [ALL_FLOWERS.pop(), ALL_FLOWERS.pop(), ALL_FLOWERS.pop(), ALL_FLOWERS.pop(), ALL_HEARTS.pop()];
    initGrid();
    updateUI();
    updateCharacterSkin();
}

function initGrid() {
    const gridEl = document.getElementById('puzzle-grid');
    gridEl.innerHTML = '';
    for (let r = 0; r < ROWS; r++) {
        grid[r] = []; cellEls[r] = []; boardPieces[r] = [];
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.r = r; cell.dataset.c = c;
            gridEl.appendChild(cell);
            cellEls[r][c] = cell;

            let fIdx;
            do { fIdx = Math.floor(Math.random() * currentFlowerSet.length); }
            while ((r >= 2 && grid[r - 1][c] === fIdx && grid[r - 2][c] === fIdx) || (c >= 2 && grid[r][c - 1] === fIdx && grid[r][c - 2] === fIdx));
            grid[r][c] = fIdx;
            createPieceEl(r, c, fIdx);
        }
    }
}

function createPieceEl(r, c, fIdx) {
    const piece = document.createElement('div');
    piece.className = 'flower-piece';
    const fObj = currentFlowerSet[fIdx];

    if (fObj.image) {
        const img = document.createElement('img');
        img.src = fObj.image; img.style.width = '95%'; img.style.height = '95%'; img.style.objectFit = 'contain';
        img.onerror = () => { img.style.display = 'none'; piece.innerText = '🌸'; };
        piece.appendChild(img);
    } else {
        piece.innerText = fObj.emoji; piece.style.fontSize = '34px';
    }
    cellEls[r][c].appendChild(piece);
    boardPieces[r][c] = piece;
}

// --- 5. TOUCH & SWIPE LOGIC (v2.5.0 STABLE) ---
let dragStart = null;
document.addEventListener('pointerdown', (e) => {
    let cell = e.target.closest('.cell');
    if (!cell || isAnimating) return;
    let r = parseInt(cell.dataset.r), c = parseInt(cell.dataset.c);
    dragStart = { x: e.clientX, y: e.clientY, r, c };
    onCellClick(r, c);
});

document.addEventListener('pointermove', (e) => {
    if (!dragStart || isAnimating) return;
    let dx = e.clientX - dragStart.x, dy = e.clientY - dragStart.y;
    if (Math.abs(dx) > 15 || Math.abs(dy) > 15) {
        let nr = dragStart.r, nc = dragStart.c;
        if (Math.abs(dx) > Math.abs(dy)) dx > 0 ? nc++ : nc--; else dy > 0 ? nr++ : nr--;
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
            if (selectedCell) { cellEls[selectedCell.r][selectedCell.c].classList.remove('selected'); selectedCell = null; }
            swapPieces(dragStart.r, dragStart.c, nr, nc);
        }
        dragStart = null;
    }
});
document.addEventListener('pointerup', () => { dragStart = null; });

function onCellClick(r, c) {
    if (isAnimating) return;
    playSound('pop');
    if (!selectedCell) {
        selectedCell = { r, c }; cellEls[r][c].classList.add('selected');
    } else {
        const { r: tr, c: tc } = selectedCell;
        cellEls[tr][tc].classList.remove('selected');
        if (Math.abs(r - tr) + Math.abs(c - tc) === 1) swapPieces(tr, tc, r, c);
        else { selectedCell = { r, c }; cellEls[r][c].classList.add('selected'); return; }
        selectedCell = null;
    }
}

// --- 6. GAME LOGIC (MATCH & TURN) ---
async function swapPieces(r1, c1, r2, c2) {
    isAnimating = true; playSound('swap');
    let tMap = grid[r1][c1]; grid[r1][c1] = grid[r2][c2]; grid[r2][c2] = tMap;
    let p1 = boardPieces[r1][c1], p2 = boardPieces[r2][c2];
    cellEls[r2][c2].appendChild(p1); cellEls[r1][c1].appendChild(p2);
    boardPieces[r1][c1] = p2; boardPieces[r2][c2] = p1;
    await wait(250);

    const matches = findMatches();
    if (matches.length > 0) processTurn(matches);
    else {
        playSound('wrong');
        grid[r2][c2] = grid[r1][c1]; grid[r1][c1] = tMap;
        cellEls[r2][c2].appendChild(p2); cellEls[r1][c1].appendChild(p1);
        boardPieces[r1][c1] = p1; boardPieces[r2][c2] = p2;
        await wait(250); isAnimating = false;
    }
}

function findMatches() {
    const ms = new Set();
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS - 2; c++) {
            let t = grid[r][c]; if (t === -1) continue;
            let l = 1; while (c + l < COLS && grid[r][c + l] === t) l++;
            if (l >= 3) for (let i = 0; i < l; i++) ms.add(`${r},${c + i}`);
        }
    }
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS - 2; r++) {
            let t = grid[r][c]; if (t === -1) continue;
            let l = 1; while (r + l < ROWS && grid[r + l][c] === t) l++;
            if (l >= 3) for (let i = 0; i < l; i++) ms.add(`${r + i},${c}`);
        }
    }
    return Array.from(ms).map(s => { let [r, c] = s.split(',').map(Number); return { r, c }; });
}

async function processTurn(matches) {
    if (matches.length === 0) { isAnimating = false; checkLevelUp(); return; }
    playSound('match'); score += matches.length * 10; heartGauge = Math.min(MAX_GAUGE, heartGauge + matches.length);
    updateUI(); spawnVictoryEffects();

    // [v5.1.2] CSS-Driven Wobble Animation for Cells and Pieces
    matches.forEach(m => {
        const p = boardPieces[m.r][m.c];
        const cell = cellEls[m.r][m.c];
        if (p && cell) {
            cell.classList.add('cell-matching');
            p.classList.add('piece-matching');
            setTimeout(() => { if (cell) cell.classList.remove('cell-matching'); }, 450);
        }
        grid[m.r][m.c] = -1;
    });
    await wait(450);
    matches.forEach(m => { if (boardPieces[m.r][m.c]) { boardPieces[m.r][m.c].remove(); boardPieces[m.r][m.c] = null; } });

    // Gravity
    for (let c = 0; c < COLS; c++) {
        for (let r = ROWS - 1; r >= 0; r--) {
            if (grid[r][c] === -1) {
                let nr = r - 1; while (nr >= 0 && grid[nr][c] === -1) nr--;
                if (nr >= 0) {
                    grid[r][c] = grid[nr][c]; grid[nr][c] = -1;
                    let p = boardPieces[nr][c]; boardPieces[r][c] = p; boardPieces[nr][c] = null;
                    cellEls[r][c].appendChild(p);
                }
            }
        }
    }
    await wait(250);

    // Refill
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS; r++) {
            if (grid[r][c] === -1) {
                let fIdx = Math.floor(Math.random() * currentFlowerSet.length);
                grid[r][c] = fIdx; createPieceEl(r, c, fIdx);
                playSound('pop');
                boardPieces[r][c].style.transform = 'scale(0)';
                setTimeout(() => { if (boardPieces[r][c]) boardPieces[r][c].style.transform = 'scale(1)'; }, 50);
            }
        }
    }
    await wait(350);
    processTurn(findMatches());
}

// --- 7. UI & SKIN SYNC ---
function updateUI() {
    document.getElementById('score-val').innerText = score;
    document.getElementById('level-val').innerText = level;
    document.getElementById('magic-count').innerText = magicUses;
    document.getElementById('hourglass-count').innerText = hourglassUses;
    const fill = document.getElementById('heart-gauge');
    if (fill) fill.style.height = `${(heartGauge / MAX_GAUGE) * 100}%`;
    const btn = document.getElementById('btn-heart');
    if (heartGauge >= MAX_GAUGE) btn?.classList.add('skill-ready'); else btn?.classList.remove('skill-ready');
}

function updateCharacterSkin() {
    const chr = document.getElementById('chr-img');
    let path = `narose_L${level}.png`;
    let t = new Image(); t.onload = () => chr.src = path; t.onerror = () => chr.src = 'narose.png'; t.src = path;
}

function spawnVictoryEffects() {
    const container = document.getElementById('firework-container');
    for (let i = 0; i < 15; i++) {
        let p = document.createElement('div'); p.className = 'fw-particle'; p.innerText = ['🌸', '✨', '💖'][Math.floor(Math.random() * 3)];
        p.style.left = `50%`; p.style.top = `70%`;
        const a = Math.random() * Math.PI * 2, d = 50 + Math.random() * 150;
        p.style.setProperty('--dx', `${Math.cos(a) * d}px`); p.style.setProperty('--dy', `${Math.sin(a) * d - 30}px`); p.style.setProperty('--rot', `${Math.random() * 720}deg`);
        container.appendChild(p); setTimeout(() => p.remove(), 1000);
    }
}

// --- 8. GLOBAL HANDLERS (SKILLS, LEVEL) ---
async function useMagic() { if (isAnimating || magicUses <= 0) return; magicUses--; updateUI(); playSound('skill'); let ts = []; for (let i = 0; i < 3; i++) { let r, c; do { r = Math.floor(Math.random() * ROWS); c = Math.floor(Math.random() * COLS); } while (grid[r][c] === -1); ts.push({ r, c }); } processTurn(ts); }
async function useHeart() {
    if (isAnimating || heartGauge < MAX_GAUGE) return; heartGauge = 0; updateUI(); playSound('skill');
    let counts = {}; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { let t = grid[r][c]; if (t !== -1) counts[t] = (counts[t] || 0) + 1; }
    let maxT = -1, maxC = 0; for (let t in counts) if (counts[t] > maxC) { maxC = counts[t]; maxT = Number(t); }
    let ts = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] === maxT) ts.push({ r, c }); processTurn(ts);
}
async function useHourglass() { if (hourglassUses <= 0 || isAnimating) return; hourglassUses--; updateUI(); playSound('skill'); isAnimating = true; let ps = []; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] !== -1) ps.push(grid[r][c]); ps.sort(() => Math.random() - 0.5); let i = 0; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (grid[r][c] !== -1) { grid[r][c] = ps[i++]; if (boardPieces[r][c]) boardPieces[r][c].remove(); createPieceEl(r, c, grid[r][c]); } await wait(400); processTurn(findMatches()); }

function checkLevelUp() { if (score >= targetScore) { document.getElementById('level-overlay').classList.remove('hidden'); playSound('skill'); } }
function startNextLevel() { document.getElementById('level-overlay').classList.add('hidden'); level++; targetScore = level * 1500; updateUI(); initLevel(); }
function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

// --- 9. EXTERNAL MODULES (SETTINGS, PHOTO ZONE) ---
function pauseGame() { if (typeof audioCtx !== 'undefined' && audioCtx.state !== 'closed') audioCtx.suspend(); isAnimating = true; }
function resumeGame() { if (typeof audioCtx !== 'undefined' && audioCtx.state !== 'closed') audioCtx.resume(); isAnimating = false; }
function resetGame() { if (confirm("게임을 리셋하시겠습니까?")) location.reload(); }

function openSettings() {
    pauseGame();
    const overlay = document.getElementById('settings-overlay');
    if (overlay) {
        overlay.classList.remove('hidden');
        if (window.showNaroseSub) window.showNaroseSub('main');
    }
}

function closeSettings() {
    resumeGame();
    const overlay = document.getElementById('settings-overlay');
    if (overlay) {
        overlay.classList.add('hidden');
    }
}

function toggleSoundSetting() {
    isSoundOn = !isSoundOn;
    const btn = document.getElementById('toggle-sound');
    if (btn) {
        btn.innerText = isSoundOn ? 'ON' : 'OFF';
        btn.style.background = isSoundOn ? '#ff4757' : '#747d8c';
        btn.style.boxShadow = isSoundOn ? '0 4px 10px rgba(255, 71, 87, 0.3)' : 'none';
    }
}

function toggleVibrateSetting() {
    isVibrateOn = !isVibrateOn;
    const btn = document.getElementById('toggle-vibrate');
    if (btn) {
        btn.innerText = isVibrateOn ? 'ON' : 'OFF';
        btn.style.background = isVibrateOn ? '#ff4757' : '#747d8c';
        btn.style.boxShadow = isVibrateOn ? '0 4px 10px rgba(255, 71, 87, 0.3)' : 'none';
    }
}

// Bind event listeners globally
window.openSettings = openSettings;
window.closeSettings = closeSettings;

document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('toggle-sound')?.addEventListener('click', toggleSoundSetting);
    document.getElementById('toggle-vibrate')?.addEventListener('click', toggleVibrateSetting);
    document.getElementById('game-reset-btn-settings')?.addEventListener('click', resetGame);
    document.getElementById('close-settings-btn')?.addEventListener('click', closeSettings);
});
