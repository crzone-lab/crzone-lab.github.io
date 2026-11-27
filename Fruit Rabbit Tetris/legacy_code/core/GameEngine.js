/**
 * Fruit Rabbit Tetris - Core Game Logic Engine
 */

import {
    COLS, ROWS, PIECES, PIECE_TYPES,
    INITIAL_DROP_INTERVAL, MIN_DROP_INTERVAL,
    LEVEL_STEP
} from '../config/Constants.js';

export class GameEngine {
    constructor(renderer, ui) {
        this.renderer = renderer;
        this.ui = ui;
        this.reset();
    }

    reset() {
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.dropInterval = INITIAL_DROP_INTERVAL;
        this.lastTime = 0;
        this.dropCounter = 0;

        this.isStarted = false;
        this.isPaused = false;
        this.isGameOver = false;

        this.player = {
            pos: { x: 0, y: 0 },
            matrix: null,
            type: null,
            next: null
        };
    }

    start() {
        this.reset();
        this.spawnPiece();
        this.isStarted = true;
        this.ui.toggleOverlay('start', false);
        this.ui.toggleOverlay('gameOver', false);
        this.ui.toggleOverlay('pause', false);
        this.updateUI();
        this.animate();
    }

    togglePause() {
        if (!this.isStarted || this.isGameOver) return;
        this.isPaused = !this.isPaused;
        this.ui.toggleOverlay('pause', this.isPaused);
    }

    spawnPiece() {
        if (!this.player.next) {
            this.player.next = PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
        }

        this.player.type = this.player.next;
        this.player.matrix = PIECES[this.player.type].shape.map(row => [...row]);
        this.player.next = PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];

        this.player.pos.y = 0;
        this.player.pos.x = Math.floor(COLS / 2) - Math.floor(this.player.matrix[0].length / 2);

        if (this.checkCollision(this.board, this.player)) {
            this.gameOver();
        }

        this.renderer.drawNext(this.player.next);
    }

    checkCollision(board, player) {
        const [m, o] = [player.matrix, player.pos];
        for (let y = 0; y < m.length; ++y) {
            for (let x = 0; x < m[y].length; ++x) {
                if (m[y][x] !== 0 && (board[y + o.y] && board[y + o.y][x + o.x]) !== 0) {
                    return true;
                }
            }
        }
        return false;
    }

    rotatePlayer(dir = 1) {
        const pos = this.player.pos.x;
        let offset = 1;
        this.rotateMatrix(this.player.matrix, dir);
        while (this.checkCollision(this.board, this.player)) {
            this.player.pos.x += offset;
            offset = -(offset + (offset > 0 ? 1 : -1));
            if (offset > this.player.matrix[0].length) {
                this.rotateMatrix(this.player.matrix, -dir);
                this.player.pos.x = pos;
                return;
            }
        }
    }

    rotateMatrix(matrix, dir) {
        for (let y = 0; y < matrix.length; ++y) {
            for (let x = 0; x < y; ++x) {
                [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
            }
        }
        if (dir > 0) matrix.forEach(row => row.reverse());
        else matrix.reverse();
    }

    movePlayer(dir) {
        if (!this.isStarted || this.isPaused || this.isGameOver) return;
        this.player.pos.x += dir;
        if (this.checkCollision(this.board, this.player)) {
            this.player.pos.x -= dir;
        }
    }

    dropPlayer() {
        if (!this.isStarted || this.isPaused || this.isGameOver) return;
        this.player.pos.y++;
        if (this.checkCollision(this.board, this.player)) {
            this.player.pos.y--;
            this.settlePiece();
        }
        this.dropCounter = 0;
    }

    hardDrop() {
        if (!this.isStarted || this.isPaused || this.isGameOver) return;
        while (!this.checkCollision(this.board, this.player)) {
            this.player.pos.y++;
        }
        this.player.pos.y--;
        this.settlePiece();
    }

    settlePiece() {
        this.mergeBoard();
        this.spawnPiece();
        this.clearLines();
        this.updateUI();
    }

    mergeBoard() {
        this.player.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    this.board[y + this.player.pos.y][x + this.player.pos.x] = this.player.type;
                }
            });
        });
    }

    clearLines() {
        let linesCleared = 0;
        outer: for (let y = ROWS - 1; y >= 0; --y) {
            for (let x = 0; x < COLS; ++x) {
                if (this.board[y][x] === 0) continue outer;
            }
            const row = this.board.splice(y, 1)[0].fill(0);
            this.board.unshift(row);
            ++y;
            linesCleared++;
        }

        if (linesCleared > 0) {
            this.score += linesCleared * 10 * this.level;
            this.lines += linesCleared;

            // Progression
            if (this.lines >= this.level * 10) {
                this.level++;
                this.dropInterval = Math.max(MIN_DROP_INTERVAL, INITIAL_DROP_INTERVAL - (this.level - 1) * 100);
            }
        }
    }

    getGhostY() {
        const ghost = {
            pos: { ...this.player.pos },
            matrix: this.player.matrix
        };
        while (!this.checkCollision(this.board, ghost)) {
            ghost.pos.y++;
        }
        return ghost.pos.y - 1;
    }

    gameOver() {
        this.isGameOver = true;
        this.ui.showGameOver(this.score);
    }

    updateUI() {
        this.ui.updateStats({
            score: this.score,
            lines: this.lines,
            level: this.level
        });
    }

    animate(time = 0) {
        if (!this.isStarted || this.isGameOver) return;

        if (!this.isPaused) {
            const deltaTime = time - this.lastTime;
            this.lastTime = time;
            this.dropCounter += deltaTime;

            if (this.dropCounter > this.dropInterval) {
                this.dropPlayer();
            }
        } else {
            this.lastTime = time; // Don't accumulate time while paused
        }

        this.renderer.drawBoard(this.board, this.player, this.getGhostY());
        requestAnimationFrame(this.animate.bind(this));
    }
}
