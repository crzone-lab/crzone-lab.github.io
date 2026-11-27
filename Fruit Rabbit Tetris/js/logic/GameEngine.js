/**
 * Fruit Rabbit Tetris - Game Engine
 */

class GameEngine {
    constructor(renderer, audio, ui) {
        this.renderer = renderer;
        this.audio = audio;
        this.ui = ui;
        this.reset();
    }

    reset() {
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.score = 0;
        this.lines = 0;
        this.level = 1;
        this.dropInterval = 1500; // Slower start
        this.lastTime = performance.now();
        this.dropCounter = 0;
        this.isStarted = false;
        this.isPaused = false;
        this.isGameOver = false;
        this.vibrateEnabled = true;
        this.combo = 0;
        this.puzzleMode = false;
        this.puzzlePieces = [null, null, null];
        this.selectedPieceIndex = -1;
        this.lastStage = 1;
        this.player = { pos: { x: 0, y: 0 }, matrix: null, type: null, next: null };
        this.animId = null;

        // Puzzle features
        this.targetsToClear = 0;
        this.targetsCleared = 0;
    }

    vibrate(ms) {
        if (this.vibrateEnabled && navigator.vibrate) {
            navigator.vibrate(ms);
        }
    }

    start() {
        if (this.animId) cancelAnimationFrame(this.animId);
        this.reset();
        this.loadStageMap(this.lastStage);
        this.spawnPiece();
        this.isStarted = true;
        this.ui.toggleOverlay('start', false);
        this.ui.toggleOverlay('gameOver', false);
        this.ui.toggleOverlay('pause', false);
        this.updateUI();
        this.lastTime = performance.now();
        this.animate();

        if (this.ui.showStageIntro) this.ui.showStageIntro(this.lastStage);
    }

    loadStageMap(stageNum) {
        const stageData = STAGES[stageNum] || STAGES[1];
        if (stageData.map) {
            for (let y = 0; y < ROWS; y++) {
                for (let x = 0; x < COLS; x++) {
                    this.board[y][x] = stageData.map[y][x];
                }
            }
        }
        this.targetsToClear = stageData.targets || 0;
        this.targetsCleared = 0;
        this.dropInterval = stageData.speed || 1500;
        if (this.ui.updateMission) {
            this.ui.updateMission(this.targetsCleared, this.targetsToClear);
        }
    }

    enterPuzzleMode() {
        if (this.puzzleMode) return;
        this.puzzleMode = true;
        this.player.matrix = null;
        this.ui.togglePuzzleUI(true);
        this.refreshPuzzlePieces();
    }

    refreshPuzzlePieces() {
        for (let i = 0; i < 3; i++) {
            const type = PIECE_TYPES[Math.random() * PIECE_TYPES.length | 0];
            this.puzzlePieces[i] = {
                type: type,
                matrix: PIECES[type].shape.map(row => [...row])
            };
            this.renderer.drawPuzzlePreview(i, type);
        }
    }

    placePuzzlePiece(slotIndex, gridX, gridY) {
        const piece = this.puzzlePieces[slotIndex];
        if (!piece) return false;

        const tempPlayer = { pos: { x: gridX, y: gridY }, matrix: piece.matrix };
        if (this.checkCollision(this.board, tempPlayer)) return false;

        piece.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) this.board[y + gridY][x + gridX] = piece.type;
            });
        });

        this.puzzlePieces[slotIndex] = null;
        this.renderer.clearPuzzlePreview(slotIndex);
        this.clearLines();
        this.audio.playLand();
        this.vibrate(50);
        this.updateUI();

        if (this.puzzlePieces.every(p => p === null)) {
            this.refreshPuzzlePieces();
        }
        return true;
    }

    togglePause() {
        if (!this.isStarted || this.isGameOver) return;
        this.isPaused = !this.isPaused;
        this.ui.toggleOverlay('pause', this.isPaused);
    }

    exit() {
        this.isStarted = false;
        this.isPaused = false;
        this.ui.toggleOverlay('start', true);
        this.ui.toggleOverlay('gameOver', false);
        this.ui.toggleOverlay('pause', false);
    }

    updateStageCharacters(stage) {
        const allTypes = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
        allTypes.forEach((type, idx) => {
            let poolIdx;
            if (stage === 6) {
                // Stage 6 (Fruit Party): Use ONLY Plain Fruits (Index 19+ in CHARACTER_POOL)
                const fruitStart = 19;
                const fruitPoolSize = CHARACTER_POOL.length - fruitStart;
                poolIdx = fruitStart + ((idx * 3) % fruitPoolSize);
            } else if (stage < 6) {
                // Stage 1-5: Use ONLY Rabbit Characters (Index 0-18)
                const rabbitPoolSize = 19;
                poolIdx = (stage * 2 + idx) % rabbitPoolSize;
            } else {
                // Stage 7+: Mix or cycle all
                poolIdx = (stage * 3 + idx * 2) % CHARACTER_POOL.length;
            }
            PIECES[type].image = 'assets/' + CHARACTER_POOL[poolIdx];
        });
        this.renderer.preloadImages();
    }

    spawnPiece() {
        if (this.puzzleMode) return;

        if (!this.player.next) this.player.next = PIECE_TYPES[Math.random() * PIECE_TYPES.length | 0];
        this.player.type = this.player.next;
        this.player.matrix = PIECES[this.player.type].shape.map(row => [...row]);
        this.player.next = PIECE_TYPES[Math.random() * PIECE_TYPES.length | 0];
        this.player.pos.y = -1; // Spawn higher to avoid instant block
        this.player.pos.x = (COLS / 2 | 0) - (this.player.matrix[0].length / 2 | 0);

        if (this.checkCollision(this.board, this.player)) {
            // Try shifting up
            this.player.pos.y--;
            if (this.checkCollision(this.board, this.player)) {
                this.gameOver();
                return;
            }
        }
    }

    checkCollision(board, player) {
        const { matrix, pos } = player;
        for (let y = 0; y < matrix.length; y++) {
            for (let x = 0; x < matrix[y].length; x++) {
                if (matrix[y][x] !== 0) {
                    const bx = x + pos.x;
                    const by = y + pos.y;
                    if (by >= ROWS || bx < 0 || bx >= COLS) return true;
                    if (by >= 0 && board[by][bx] !== 0) return true;
                }
            }
        }
        return false;
    }

    rotatePlayer(dir = 1) {
        const pos = this.player.pos.x;
        let offset = 1;
        this.rotateMatrix(this.player.matrix, dir);
        if (this.checkCollision(this.board, this.player)) {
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
        this.audio.playTick();
    }

    flipPlayer() {
        if (!this.isStarted || this.isPaused || this.isGameOver) return;
        this.player.matrix.forEach(row => row.reverse());
        if (this.checkCollision(this.board, this.player)) {
            this.player.matrix.forEach(row => row.reverse());
            return;
        }
        this.audio.playTick();
        this.vibrate(30);
    }

    rotateMatrix(matrix, dir) {
        for (let y = 0; y < matrix.length; ++y) {
            for (let x = 0; x < y; ++x) [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
        if (dir > 0) matrix.forEach(row => row.reverse());
        else matrix.reverse();
    }

    movePlayer(dir) {
        if (!this.isStarted || this.isPaused || this.isGameOver) return;
        this.player.pos.x += dir;
        if (this.checkCollision(this.board, this.player)) {
            this.player.pos.x -= dir;
        } else {
            this.audio.playTick();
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
        while (!this.checkCollision(this.board, this.player)) this.player.pos.y++;
        this.player.pos.y--;
        this.settlePiece();
    }

    settlePiece() {
        this.audio.playLand();
        this.vibrate(50);
        this.mergeBoard();
        this.clearLines();

        if (!this.isGameOver) {
            this.checkStageClear();
        }
    }

    mergeBoard() {
        this.player.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    if (y + this.player.pos.y >= 0) {
                        this.board[y + this.player.pos.y][x + this.player.pos.x] = this.player.type;
                    }
                }
            });
        });
    }

    clearLines() {
        let linesCleared = 0;
        let targetsFound = 0;

        outer: for (let y = ROWS - 1; y >= 0; --y) {
            for (let x = 0; x < COLS; ++x) {
                if (this.board[y][x] === 0) continue outer;
            }

            // Check if there are targets before clearing
            for (let x = 0; x < COLS; ++x) {
                if (this.board[y][x].toString().includes('_target')) {
                    targetsFound++;
                    this.renderer.addTargetClearEffect(x, y);
                }
            }

            this.renderer.addLineClearEffect(y);
            const row = this.board.splice(y, 1)[0].fill(0);
            this.board.unshift(row);
            ++y; linesCleared++;
        }

        if (targetsFound > 0) {
            this.targetsCleared += targetsFound;
            if (this.ui.updateMission) this.ui.updateMission('targets', this.targetsCleared, this.targetsToClear);
        }

        if (linesCleared > 0) {
            this.linesClearedInStage += linesCleared;
            if (this.linesRequired > 0 && this.ui.updateMission) {
                this.ui.updateMission('lines', this.linesClearedInStage, this.linesRequired);
            }

            this.combo++;
            if (this.combo > 1) {
                this.renderer.addComboEffect(this.combo);
                this.score += this.combo * 50;
            }
            this.audio.playClear();
            this.vibrate([100, 50, 100]);
            this.score += linesCleared * 10 * this.level;
            this.lines += linesCleared;
        } else {
            this.combo = 0;
        }
    }

    checkStageClear() {
        let isClear = false;

        if (this.targetsToClear > 0 && this.targetsCleared >= this.targetsToClear) {
            isClear = true;
        } else if (this.linesRequired > 0 && this.linesClearedInStage >= this.linesRequired) {
            isClear = true;
        }

        if (isClear) {
            this.isPaused = true;
            this.ui.showStageClear(this.lastStage, () => {
                this.lastStage++;
                this.updateStageCharacters(this.lastStage);
                this.start(); // Next stage
            });
        } else {
            this.spawnPiece();
            this.updateUI();
        }
    }

    getGhostY() {
        const ghost = { pos: { ...this.player.pos }, matrix: this.player.matrix };
        while (!this.checkCollision(this.board, ghost)) ghost.pos.y++;
        return ghost.pos.y - 1;
    }

    gameOver() {
        this.audio.playGameOver();
        this.vibrate(500);
        this.isGameOver = true;
        this.ui.showGameOver(this.score);
    }

    updateUI() {
        this.ui.updateStats({ score: this.score, lines: this.lines, level: this.level, stage: this.lastStage });
    }

    animate(time = performance.now()) {
        if (!this.isStarted || this.isGameOver) return;
        if (!this.isPaused) {
            const deltaTime = time - this.lastTime;
            this.lastTime = time;
            this.dropCounter += deltaTime;
            if (this.dropCounter > this.dropInterval) {
                this.dropPlayer();
            }
        } else {
            this.lastTime = time;
        }

        let ghostY = -1;
        if (this.player.matrix) ghostY = this.getGhostY();

        this.renderer.drawBoard(this.board, this.player, ghostY, {
            score: this.score,
            level: this.level,
            lines: this.lines
        });

        // Overlay effects (handled inside renderer automatically)
        this.animId = requestAnimationFrame((t) => this.animate(t));
    }
}
