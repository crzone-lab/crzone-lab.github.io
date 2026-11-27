/**
 * Eggpig Food Puzzle - v13.1.0 [High-Performance Stable Engine]
 * Ported and Optimized for Premium UI.
 */

const ROWS = 7;
const COLS = 6;
let grid = []; 
let boardPieces = []; 
let cellEls = []; 

function initGrid() {
    console.log("Initializing Grid...");
    const gridEl = document.getElementById('puzzle-grid');
    if (!gridEl) return;
    gridEl.innerHTML = '';

    // 1. Data Structure Init
    grid = Array.from({ length: ROWS }, () => Array(COLS).fill(-1));
    boardPieces = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    cellEls = Array.from({ length: ROWS }, () => Array(COLS).fill(null));

    // 2. DOM Generation
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.r = r;
            cell.dataset.c = c;
            gridEl.appendChild(cell);
            cellEls[r][c] = cell;

            let fIdx;
            let tries = 0;
            // Prevent initial matches
            do {
                fIdx = Math.floor(Math.random() * currentFoodSet.length);
                tries++;
            } while (tries < 50 && isMatchAtLocal(r, c, fIdx));

            grid[r][c] = fIdx;
            createPieceEl(r, c, fIdx);
        }
    }
    setupInputEvents();
}

function isMatchAtLocal(r, c, fIdx) {
    if (c >= 2 && grid[r][c-1] === fIdx && grid[r][c-2] === fIdx) return true;
    if (r >= 2 && grid[r-1][c] === fIdx && grid[r-2][c] === fIdx) return true;
    return false;
}

function createPieceEl(r, c, fIdx) {
    const parent = cellEls[r][c];
    if (!parent) return;
    parent.innerHTML = '';

    const piece = document.createElement('div');
    piece.className = 'flower-piece';
    piece.dataset.fidx = fIdx;

    const fObj = currentFoodSet[fIdx];
    if (fObj) {
        const img = document.createElement('img');
        img.src = fObj.file; 
        img.draggable = false;
        piece.appendChild(img);
    }

    parent.appendChild(piece);
    boardPieces[r][c] = piece;
    return piece;
}

// Interaction
let isDragging = false;
let startCell = null;

function setupInputEvents() {
    const g = document.getElementById('puzzle-grid');
    if (!g) return;
    g.onmousedown = (e) => onStart(e);
    g.ontouchstart = (e) => onStart(e);
    window.onmousemove = (e) => onMove(e);
    window.ontouchmove = (e) => onMove(e);
    window.onmouseup = window.ontouchend = () => onEnd();
}

function onStart(e) {
    if (isAnimating) return;
    const target = e.target.closest('.cell');
    if (!target) return;
    isDragging = true;
    startCell = { r: parseInt(target.dataset.r), c: parseInt(target.dataset.c) };
}

async function onMove(e) {
    if (!isDragging || !startCell || isAnimating) return;
    const touch = e.touches ? e.touches[0] : e;
    const target = document.elementFromPoint(touch.clientX, touch.clientY)?.closest('.cell');
    if (!target) return;
    const r = parseInt(target.dataset.r), c = parseInt(target.dataset.c);
    if (r !== startCell.r || c !== startCell.c) {
        const dR = Math.abs(r - startCell.r), dC = Math.abs(c - startCell.c);
        if ((dR === 1 && dC === 0) || (dC === 1 && dR === 0)) {
            const sc = startCell;
            isDragging = false;
            startCell = null;
            await swapPieces(sc.r, sc.c, r, c);
        }
    }
}

function onEnd() { isDragging = false; startCell = null; }

async function swapPieces(r1, c1, r2, c2) {
    isAnimating = true;
    const f1 = grid[r1][c1], f2 = grid[r2][c2];
    await animateSwapVisual(r1, c1, r2, c2);

    grid[r1][c1] = f2; grid[r2][c2] = f1;
    let matches = findMatches();
    if (matches.length > 0) {
        await processTurn(matches);
    } else {
        await animateSwapVisual(r1, c1, r2, c2); // Rollback
        grid[r1][c1] = f1; grid[r2][c2] = f2;
    }
    isAnimating = false;
}

async function animateSwapVisual(r1, c1, r2, c2) {
    const p1 = boardPieces[r1][c1], p2 = boardPieces[r2][c2];
    if (!p1 || !p2) return;
    const dx = (c2 - c1) * 100, dy = (r2 - r1) * 100;
    p1.style.transition = p2.style.transition = 'transform 0.2s';
    p1.style.transform = `translate(${dx}%, ${dy}%)`;
    p2.style.transform = `translate(${-dx}%, ${-dy}%)`;
    await wait(200);
    p1.style.transition = p2.style.transition = 'none';
    p1.style.transform = p2.style.transform = '';
    cellEls[r1][c1].appendChild(p2);
    cellEls[r2][c2].appendChild(p1);

    boardPieces[r1][c1] = p2; boardPieces[r2][c2] = p1;
}

function findMatches() {
    const matches = [];
    const set = new Set();
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS - 2; c++) {
            const f = grid[r][c];
            if (f !== -1 && f === grid[r][c+1] && f === grid[r][c+2]) {
                [0, 1, 2].forEach(i => { const k = `${r},${c+i}`; if (!set.has(k)) { set.add(k); matches.push({ r, c: c+i }); } });
            }
        }
    }
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS - 2; r++) {
            const f = grid[r][c];
            if (f !== -1 && f === grid[r+1][c] && f === grid[r+2][c]) {
                [0, 1, 2].forEach(i => { const k = `${r+i},${c}`; if (!set.has(k)) { set.add(k); matches.push({ r: r+i, c }); } });
            }
        }
    }
    return matches;
}

async function processTurn(initialMatches) {
    let matches = initialMatches;
    while (matches.length > 0) {
        // 1. Remove
        matches.forEach(m => {
            const p = boardPieces[m.r][m.c];
            if (p) { p.style.transform = 'scale(0)'; p.style.opacity = '0'; }
            grid[m.r][m.c] = -1;
        });
        score += matches.length * 20;
        updateUI();
        await wait(250);
        matches.forEach(m => { if (boardPieces[m.r][m.c]) { boardPieces[m.r][m.c].remove(); boardPieces[m.r][m.c] = null; } });

        // 2. Drop & Refill
        const drops = [];
        for (let c = 0; c < COLS; c++) {
            let emptySpaces = 0;
            for (let r = ROWS - 1; r >= 0; r--) {
                if (grid[r][c] === -1) emptySpaces++;
                else if (emptySpaces > 0) {
                    const fromR = r, toR = r + emptySpaces;
                    const p = boardPieces[fromR][c];
                    grid[toR][c] = grid[fromR][c];
                    grid[fromR][c] = -1;
                    boardPieces[toR][c] = p;
                    boardPieces[fromR][c] = null;
                    drops.push({ p, dy: emptySpaces * 100 });
                }
            }
            for (let r = 0; r < emptySpaces; r++) {
                const fIdx = Math.floor(Math.random() * currentFoodSet.length);
                grid[r][c] = fIdx;
                const p = createPieceEl(r, c, fIdx);
                p.style.transform = `translateY(${-emptySpaces * 100}%)`;
                drops.push({ p, dy: 0, isNew: true });
            }
        }

        const anims = drops.map(async d => {
            await wait(10);
            d.p.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            d.p.style.transform = 'translateY(0)';
        });
        await Promise.all(anims);
        await wait(300);
        matches = findMatches();
    }
    checkLevelUp();
}

function wait(ms) { return new Promise(r => setTimeout(r, ms)); }
