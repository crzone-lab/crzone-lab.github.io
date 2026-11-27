/**
 * Fruit Rabbit Tetris - Core Game Engine
 * Updated for Mobile-First Portrait Layout & Login/Settings
 */

// Core Canvas
const canvas = document.getElementById('tetris-board');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-board');
const nextCtx = nextCanvas.getContext('2d');

// HUD Elements
const scoreElement = document.getElementById('score');
const linesElement = document.getElementById('lines');
const levelElement = document.getElementById('level');

// Overlays
const startScreen = document.getElementById('start-screen');
const gameOverOverlay = document.getElementById('game-over');
const pauseOverlay = document.getElementById('pause-overlay');
const loginOverlay = document.getElementById('login-overlay');
const settingsOverlay = document.getElementById('settings-overlay');

// Game Specific Displays
const finalScoreElement = document.getElementById('final-score');

// Buttons
const startGameBtn = document.getElementById('start-game-btn');
const restartBtn = document.getElementById('restart-btn');
const resumeBtn = document.getElementById('resume-btn');
const loginBtn = document.getElementById('login-btn');
const settingsBtn = document.getElementById('settings-btn');
const closeLoginBtn = document.getElementById('close-login-btn');
const closeSettingsBtn = document.getElementById('close-settings-btn');
const guestLoginSubmit = document.getElementById('guest-login-submit');

// Game Constants
const COLS = 10;
const ROWS = 20;
let GRID_SIZE = 0;

// Tetromino Definitions
const PIECES = {
    'I': { shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], color: '#00f0f0', image: 'apple.png' },
    'J': { shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], color: '#0000f0', image: 'banana.png' },
    'L': { shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]], color: '#f0a000', image: 'Mangosteen.png' },
    'O': { shape: [[1, 1], [1, 1]], color: '#f0f000', image: 'Passion_fruit.png' },
    'S': { shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], color: '#00f0f0', image: 'grape.png' },
    'T': { shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], color: '#a000f0', image: 'Hallabong.png' },
    'Z': { shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], color: '#f00000', image: 'watermelon.png' }
};

const pieceTypes = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];

// Game State
let board = createMatrix(COLS, ROWS);
let score = 0;
let lines = 0;
let level = 1;
let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let isStarted = false;
let isPaused = false;
let isGameOver = false;
let isLoggedIn = false;

let player = {
    pos: { x: 0, y: 0 },
    matrix: null,
    type: null,
    next: null
};

// Image Cache
const imageCache = {};

function preloadImages() {
    pieceTypes.forEach(type => {
        const img = new Image();
        img.src = PIECES[type].image;
        imageCache[type] = img;
    });
}

function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

function resize() {
    const container = document.querySelector('.game-board-container');
    const cw = container.clientWidth;
    const ch = container.clientHeight;

    // Maintain 10:20 aspect ratio
    GRID_SIZE = Math.min(cw / COLS, ch / ROWS);

    canvas.width = COLS * GRID_SIZE;
    canvas.height = ROWS * GRID_SIZE;

    nextCanvas.width = nextCanvas.parentElement.clientWidth;
    nextCanvas.height = nextCanvas.parentElement.clientHeight;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw grid
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= canvas.width; x += GRID_SIZE) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += GRID_SIZE) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    drawMatrix(board, { x: 0, y: 0 });

    if (player.matrix) {
        // Ghost Piece
        const ghostPos = getGhostPosition();
        drawBlock(ctx, ghostPos.x, ghostPos.y, GRID_SIZE, player.type, true);

        // Player Piece
        drawMatrix(player.matrix, player.pos, player.type);
    }
}

/** 
 * Integrated 3D Rounded Block Drawing
 */
function drawBlock(ctx, x, y, size, type, isGhost = false) {
    const color = PIECES[type].color;
    const img = imageCache[type];
    const r = size * 0.22; // Border radius

    ctx.save();
    ctx.translate(x * size, y * size);

    if (isGhost) {
        ctx.globalAlpha = 0.25;
    }

    // 1. Outer Body (Base Gradient for 3D depth)
    const bodyGrad = ctx.createLinearGradient(0, 0, 0, size);
    bodyGrad.addColorStop(0, adjustColor(color, 40));  // Highlighted top
    bodyGrad.addColorStop(1, adjustColor(color, -30)); // Shadowed bottom

    ctx.beginPath();
    drawRoundedRect(ctx, 1.5, 1.5, size - 3, size - 3, r);
    ctx.fillStyle = bodyGrad;
    ctx.fill();

    // 2. Bevel Effect (Internal Glossy Ring)
    ctx.beginPath();
    drawRoundedRect(ctx, 4, 4, size - 8, size - 8, r * 0.8);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 3. Dark Edge for 3D Facet
    ctx.beginPath();
    ctx.moveTo(size - 3, 3);
    ctx.lineTo(size - 3, size - 3);
    ctx.lineTo(3, size - 3);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.stroke();

    // 4. Center Fruit Rabbit Icon
    if (img && img.complete) {
        const padding = size * 0.18;
        ctx.drawImage(img, padding, padding, size - padding * 2, size - padding * 2);
    } else {
        // Shine fallback
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size * 0.25, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

/** Helper to draw rounded rectangle */
function drawRoundedRect(ctx, x, y, w, h, r) {
    if (w < 2 * r) r = w / 2;
    if (h < 2 * r) r = h / 2;
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
}

/** Helper to adjust color brightness */
function adjustColor(hex, amt) {
    let usePound = false;
    if (hex[0] == "#") { hex = hex.slice(1); usePound = true; }
    let num = parseInt(hex, 16);
    let r = (num >> 16) + amt;
    if (r > 255) r = 255; else if (r < 0) r = 0;
    let b = ((num >> 8) & 0x00FF) + amt;
    if (b > 255) b = 255; else if (b < 0) b = 0;
    let g = (num & 0x0000FF) + amt;
    if (g > 255) g = 255; else if (g < 0) g = 0;
    return (usePound ? "#" : "") + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0');
}

function drawMatrix(matrix, offset, type = null) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                const pType = type || value;
                drawBlock(ctx, x + offset.x, y + offset.y, GRID_SIZE, pType);
            }
        });
    });
}

function drawNext() {
    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    if (!player.next) return;

    const matrix = PIECES[player.next].shape;
    const type = player.next;

    const nCols = matrix[0].length;
    const nRows = matrix.length;

    const scale = Math.min(nextCanvas.width / 4, nextCanvas.height / 4);
    const offsetX = (nextCanvas.width - nCols * scale) / (2 * scale);
    const offsetY = (nextCanvas.height - nRows * scale) / (2 * scale);

    matrix.forEach((row, ny) => {
        row.forEach((value, nx) => {
            if (value !== 0) {
                drawBlock(nextCtx, offsetX + nx, offsetY + ny, scale, type);
            }
        });
    });
}

// Logic functions (Same core as before)
function collide(board, player) {
    const [m, o] = [player.matrix, player.pos];
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 && (board[y + o.y] && board[y + o.y][x + o.x]) !== 0) return true;
        }
    }
    return false;
}

function merge(board, player) {
    player.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) board[y + player.pos.y][x + player.pos.x] = player.type;
        });
    });
}

function rotate(matrix, dir) {
    for (let y = 0; y < matrix.length; ++y) {
        for (let x = 0; x < y; ++x) [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
    }
    if (dir > 0) matrix.forEach(row => row.reverse());
    else matrix.reverse();
}

function playerDrop() {
    player.pos.y++;
    if (collide(board, player)) {
        player.pos.y--;
        merge(board, player);
        playerReset();
        arenaSweep();
        updateScore();
    }
    dropCounter = 0;
}

function playerMove(dir) {
    player.pos.x += dir;
    if (collide(board, player)) player.pos.x -= dir;
}

function playerRotate(dir) {
    const pos = player.pos.x;
    let offset = 1;
    rotate(player.matrix, dir);
    while (collide(board, player)) {
        player.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > player.matrix[0].length) {
            rotate(player.matrix, -dir);
            player.pos.x = pos;
            return;
        }
    }
}

function playerReset() {
    if (!player.next) player.next = pieceTypes[pieceTypes.length * Math.random() | 0];
    player.type = player.next;
    player.matrix = PIECES[player.type].shape.map(row => [...row]);
    player.next = pieceTypes[pieceTypes.length * Math.random() | 0];
    player.pos.y = 0;
    player.pos.x = (board[0].length / 2 | 0) - (player.matrix[0].length / 2 | 0);
    if (collide(board, player)) gameOver();
    drawNext();
}

function playerDropFull() {
    while (!collide(board, player)) player.pos.y++;
    player.pos.y--;
    merge(board, player);
    playerReset();
    arenaSweep();
    updateScore();
    dropCounter = 0;
}

function getGhostPosition() {
    const ghost = { pos: { ...player.pos }, matrix: player.matrix };
    while (!collide(board, ghost)) ghost.pos.y++;
    ghost.pos.y--;
    return ghost.pos;
}

function arenaSweep() {
    let rowCount = 1;
    outer: for (let y = board.length - 1; y > 0; --y) {
        for (let x = 0; x < board[y].length; ++x) if (board[y][x] === 0) continue outer;
        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        ++y;
        score += rowCount * 10;
        lines += 1;
        rowCount *= 2;
        if (lines % 10 === 0) {
            level++;
            dropInterval = Math.max(100, 1000 - (level - 1) * 100);
        }
    }
}

function updateScore() {
    scoreElement.innerText = score;
    linesElement.innerText = lines;
    levelElement.innerText = level;
}

function gameOver() {
    isGameOver = true;
    finalScoreElement.innerText = score;
    gameOverOverlay.classList.remove('hidden');
}

function resetGame() {
    board = createMatrix(COLS, ROWS);
    score = 0; lines = 0; level = 1; dropInterval = 1000;
    isStarted = true; isGameOver = false; isPaused = false;
    startScreen.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    pauseOverlay.classList.add('hidden');
    updateScore();
    playerReset();
}

function togglePause() {
    if (!isStarted || isGameOver) return;
    isPaused = !isPaused;
    if (isPaused) pauseOverlay.classList.remove('hidden');
    else pauseOverlay.classList.add('hidden');
}

function update(time = 0) {
    if (!isStarted || isPaused || isGameOver) {
        requestAnimationFrame(update);
        if (isStarted) draw();
        return;
    }
    const deltaTime = time - lastTime;
    lastTime = time;
    dropCounter += deltaTime;
    if (dropCounter > dropInterval) playerDrop();
    draw();
    requestAnimationFrame(update);
}

/** UI CONTROLS **/
function showLogin() { loginOverlay.classList.remove('hidden'); }
function hideLogin() { loginOverlay.classList.add('hidden'); }
function showSettings() { settingsOverlay.classList.remove('hidden'); }
function hideSettings() { settingsOverlay.classList.add('hidden'); }

loginBtn.addEventListener('click', showLogin);
closeLoginBtn.addEventListener('click', hideLogin);
settingsBtn.addEventListener('click', showSettings);
closeSettingsBtn.addEventListener('click', hideSettings);

guestLoginSubmit.addEventListener('click', () => {
    const name = document.getElementById('user-name').value;
    if (name.trim()) {
        isLoggedIn = true;
        alert(`${name}님, 환영합니다!`);
        hideLogin();
        loginBtn.innerText = '👤✅';
    } else {
        alert('이름을 입력해 주세요.');
    }
});

// Sound/Vibrate Simulation
document.getElementById('toggle-sound').addEventListener('click', e => e.target.classList.toggle('active'));
document.getElementById('toggle-vibrate').addEventListener('click', e => e.target.classList.toggle('active'));

// Start/Resume
startGameBtn.addEventListener('click', resetGame);
restartBtn.addEventListener('click', resetGame);
resumeBtn.addEventListener('click', togglePause);

// Input Handling
document.addEventListener('keydown', event => {
    if (isGameOver || !isStarted) return;
    if (event.keyCode === 37) playerMove(-1);
    else if (event.keyCode === 39) playerMove(1);
    else if (event.keyCode === 40) playerDrop();
    else if (event.keyCode === 38) playerRotate(1);
    else if (event.keyCode === 32) playerDropFull();
    else if (event.keyCode === 80 || event.keyCode === 27) togglePause();
});

// Mobile Controls
const addMobileEvt = (id, fn) => {
    const btn = document.getElementById(id);
    btn.addEventListener('touchstart', e => { e.preventDefault(); fn(); });
};
addMobileEvt('m-left', () => playerMove(-1));
addMobileEvt('m-right', () => playerMove(1));
addMobileEvt('m-rotate', () => playerRotate(1));
addMobileEvt('m-down', () => playerDrop());
addMobileEvt('m-drop', () => playerDropFull());

// Init
window.addEventListener('resize', () => { setVH(); resize(); });
preloadImages();
resize();
updateScore();
update();
function setVH() {
    let vh = window.innerHeight * 0.01;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}
