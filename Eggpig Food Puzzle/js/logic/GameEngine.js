/**
 * Fruit Rabbit Match Puzzle - Game Engine (Logic)
 */

class GameEngine {
    constructor(rows, cols) {
        this.rows = rows;
        this.cols = cols;
        this.grid = [];
    }

    createGrid(level, activeFruits) {
        let solvable = false;
        let tries = 0;
        while (!solvable && tries < 30) {
            tries++;
            this.grid = [];
            for (let r = 0; r < this.rows; r++) {
                this.grid[r] = [];
                for (let c = 0; c < this.cols; c++) {
                    // Brick Obstacles (Lvl 11+)
                    if (level >= 11 && Math.random() < 0.1) {
                        this.grid[r][c] = 'brick';
                        continue;
                    }
                    // Initial Fruit
                    let fruit;
                    do {
                        fruit = activeFruits[Math.floor(Math.random() * activeFruits.length)];
                    } while (this.isMatchAt(r, c, fruit, level));

                    // Ice (Lvl 15+)
                    if (level >= 15 && Math.random() < 0.1) {
                        this.grid[r][c] = 'ice_' + fruit;
                    } else {
                        this.grid[r][c] = fruit;
                    }
                }
            }
            if (this.findAllPossibleMoves(level).length >= 2) solvable = true;
        }
        return this.grid;
    }

    isMatchAt(r, c, fruit, level) {
        if (!fruit || fruit === 'brick') return false;
        const h1 = (c >= 2 && this.getRealFruit(r, c - 1) === fruit && this.getRealFruit(r, c - 2) === fruit);
        const h2 = (c <= this.cols - 3 && this.getRealFruit(r, c + 1) === fruit && this.getRealFruit(r, c + 2) === fruit);
        const h3 = (c >= 1 && c <= this.cols - 2 && this.getRealFruit(r, c - 1) === fruit && this.getRealFruit(r, c + 1) === fruit);
        if (h1 || h2 || h3) return true;

        const v1 = (r >= 2 && this.getRealFruit(r - 1, c) === fruit && this.getRealFruit(r - 2, c) === fruit);
        const v2 = (r <= this.rows - 3 && this.getRealFruit(r + 1, c) === fruit && this.getRealFruit(r + 2, c) === fruit);
        const v3 = (r >= 1 && r <= this.rows - 2 && this.getRealFruit(r - 1, c) === fruit && this.getRealFruit(r + 1, c) === fruit);
        if (v1 || v2 || v3) return true;

        if (level >= 5 && level <= 10 && r > 0 && c > 0) {
            const tl = this.getRealFruit(r - 1, c - 1), tr = this.getRealFruit(r - 1, c), bl = this.getRealFruit(r, c - 1);
            let count = 0;
            if (tl === fruit) count++;
            if (tr === fruit) count++;
            if (bl === fruit) count++;
            if (count >= 2) return true;
        }
        return false;
    }

    getRealFruit(r, c) {
        if (!this.grid[r] || !this.grid[r][c]) return null;
        return typeof this.grid[r][c] === 'string' ? this.grid[r][c].split('_').pop() : null;
    }

    findAllPossibleMoves(level) {
        const moves = [];
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (c + 1 < this.cols && this.checkSwapMatches({ r, c }, { r, c: c + 1 }, level))
                    moves.push({ r1: r, c1: c, r2: r, c2: c + 1 });
                if (r + 1 < this.rows && this.checkSwapMatches({ r, c }, { r: r + 1, c }, level))
                    moves.push({ r1: r, c1: c, r2: r + 1, c2: c });
            }
        }
        return moves;
    }

    checkSwapMatches(cell1, cell2, level) {
        const f1 = this.grid[cell1.r][cell1.c];
        const f2 = this.grid[cell2.r][cell2.c];
        this.grid[cell1.r][cell1.c] = f2;
        this.grid[cell2.r][cell2.c] = f1;
        const hasMatch = this.hasAnyMatch(level);
        this.grid[cell1.r][cell1.c] = f1;
        this.grid[cell2.r][cell2.c] = f2;
        return hasMatch;
    }

    hasAnyMatch(level) {
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                const f = this.getRealFruit(r, c);
                if (!f || f === 'brick') continue;
                if (c < this.cols - 2 && this.getRealFruit(r, c + 1) === f && this.getRealFruit(r, c + 2) === f) return true;
                if (r < this.rows - 2 && this.getRealFruit(r + 1, c) === f && this.getRealFruit(r + 2, c) === f) return true;
                if (level >= 5 && level <= 10 && r < this.rows - 1 && c < this.cols - 1) {
                    // Check if 2x2 square or L-shape here
                    const fTR = this.getRealFruit(r, c + 1), fBL = this.getRealFruit(r + 1, c), fBR = this.getRealFruit(r + 1, c + 1);
                    if ((f === fTR && f === fBL) || (f === fTR && f === fBR) || (f === fBL && f === fBR) || (fTR === fBL && fTR === fBR)) return true;
                }
            }
        }
        return false;
    }

    getAllMatches(level) {
        const matches = new Set();
        const addMatch = (r, c) => {
            if (this.grid[r] && this.grid[r][c]) {
                matches.add(JSON.stringify({ r, c, fruit: this.getRealFruit(r, c) }));
            }
        };

        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols - 2; c++) {
                const f = this.getRealFruit(r, c);
                if (f && f !== 'brick' && f === this.getRealFruit(r, c + 1) && f === this.getRealFruit(r, c + 2)) {
                    addMatch(r, c); addMatch(r, c + 1); addMatch(r, c + 2);
                }
            }
        }
        for (let c = 0; c < this.cols; c++) {
            for (let r = 0; r < this.rows - 2; r++) {
                const f = this.getRealFruit(r, c);
                if (f && f !== 'brick' && f === this.getRealFruit(r + 1, c) && f === this.getRealFruit(r + 2, c)) {
                    addMatch(r, c); addMatch(r + 1, c); addMatch(r + 2, c);
                }
            }
        }

        if (level >= 5 && level <= 10) {
            for (let r = 0; r < this.rows - 1; r++) {
                for (let c = 0; c < this.cols - 1; c++) {
                    const f = this.getRealFruit(r, c);
                    if (!f || f === 'brick') continue;
                    const fTR = this.getRealFruit(r, c + 1), fBL = this.getRealFruit(r + 1, c), fBR = this.getRealFruit(r + 1, c + 1);
                    if (f === fTR && f === fBL && f === fBR) {
                        addMatch(r, c); addMatch(r, c + 1); addMatch(r + 1, c); addMatch(r + 1, c + 1);
                    } else {
                        const cellValues = [f, fTR, fBL, fBR];
                        if (cellValues.filter(v => v === f).length === 3) {
                            if (f === fTR && f === fBL) { addMatch(r, c); addMatch(r, c + 1); addMatch(r + 1, c); }
                            if (f === fTR && f === fBR) { addMatch(r, c); addMatch(r, c + 1); addMatch(r + 1, c + 1); }
                            if (f === fBL && f === fBR) { addMatch(r, c); addMatch(r + 1, c); addMatch(r + 1, c + 1); }
                        } else if (fTR && cellValues.filter(v => v === fTR).length === 3) {
                            if (fTR === f && fTR === fBR) { addMatch(r, c); addMatch(r, c + 1); addMatch(r + 1, c + 1); }
                            if (fTR === fBL && fTR === fBR) { addMatch(r, c + 1); addMatch(r + 1, c); addMatch(r + 1, c + 1); }
                        }
                    }
                }
            }
        }

        const expandedMatches = new Set();
        matches.forEach(mStr => {
            const m = JSON.parse(mStr);
            expandedMatches.add(mStr);
            const fs = this.grid[m.r][m.c];
            if (!fs) return;
            if (fs.startsWith('line-h')) {
                for (let i = 0; i < this.cols; i++) if (this.grid[m.r][i]) expandedMatches.add(JSON.stringify({ r: m.r, c: i, fruit: this.getRealFruit(m.r, i) }));
            } else if (fs.startsWith('line-v')) {
                for (let i = 0; i < this.rows; i++) if (this.grid[i][m.c]) expandedMatches.add(JSON.stringify({ r: i, c: m.c, fruit: this.getRealFruit(i, m.c) }));
            } else if (fs.startsWith('bomb')) {
                for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
                    const nr = m.r + dr, nc = m.c + dc;
                    if (this.grid[nr] && this.grid[nr][nc]) expandedMatches.add(JSON.stringify({ r: nr, c: nc, fruit: this.getRealFruit(nr, nc) }));
                }
            } else if (fs.startsWith('rocket')) {
                for (let i = 0; i < 3; i++) {
                    const rr = Math.floor(Math.random() * this.rows), rc = Math.floor(Math.random() * this.cols);
                    if (this.grid[rr] && this.grid[rr][rc]) expandedMatches.add(JSON.stringify({ r: rr, c: rc, fruit: this.getRealFruit(rr, rc) }));
                }
            }
        });
        return Array.from(expandedMatches).map(m => JSON.parse(m));
    }

    identifySpecialCreations(matches) {
        const groups = {};
        matches.forEach(m => {
            const key = m.fruit;
            if (!groups[key]) groups[key] = [];
            groups[key].push(m);
        });
        const creations = [];
        Object.keys(groups).forEach(fruit => {
            const group = groups[fruit];
            const rowsMatched = new Set(group.map(m => m.r)).size;
            const colsMatched = new Set(group.map(m => m.c)).size;
            if (group.length >= 5 && rowsMatched >= 3 && colsMatched >= 3) creations.push({ r: group[0].r, c: group[0].c, type: `bomb_${fruit}` });
            else if (group.length === 4 && rowsMatched === 2 && colsMatched === 2) creations.push({ r: group[0].r, c: group[0].c, type: `rocket_${fruit}` });
            else if (group.length === 4) {
                const isH = group.every(m => m.r === group[0].r);
                creations.push({ r: group[1].r, c: group[1].c, type: isH ? `line-h_${fruit}` : `line-v_${fruit}` });
            } else if (group.length >= 5) creations.push({ r: group[2].r, c: group[2].c, type: `rainbow_${fruit}` });
        });
        return creations;
    }

    refillGrid(activeFruits) {
        const drops = [];
        for (let c = 0; c < this.cols; c++) {
            const slots = [];
            for (let r = this.rows - 1; r >= 0; r--) if (this.grid[r][c] !== 'brick') slots.push(r);
            const remaining = [];
            for (const r of slots) if (this.grid[r][c] !== null) remaining.push({ fruit: this.grid[r][c], fromR: r });
            for (const r of slots) this.grid[r][c] = null;
            for (let i = 0; i < remaining.length; i++) {
                const targetR = slots[i], info = remaining[i];
                this.grid[targetR][c] = info.fruit;
                if (info.fromR !== targetR) drops.push({ fromR: info.fromR, fromC: c, toR: targetR, toC: c, fruit: info.fruit, isNew: false });
            }
            for (let i = remaining.length; i < slots.length; i++) {
                const targetR = slots[i], fruit = activeFruits[Math.floor(Math.random() * activeFruits.length)];
                this.grid[targetR][c] = fruit;
                drops.push({ fromR: targetR - this.rows, fromC: c, toR: targetR, toC: c, fruit: fruit, isNew: true });
            }
        }
        return drops;
    }
    shuffle(level, activeFruits) {
        let solvable = false;
        let tries = 0;
        const currentGrid = JSON.parse(JSON.stringify(this.grid));

        while (!solvable && tries < 30) {
            tries++;
            // Simple shuffle: collect all non-brick/non-ice fruits and redistribute
            const fruits = [];
            for (let r = 0; r < this.rows; r++) {
                for (let c = 0; c < this.cols; c++) {
                    const f = this.grid[r][c];
                    if (f && f !== 'brick' && !f.startsWith('ice_')) {
                        fruits.push(f);
                        this.grid[r][c] = null;
                    }
                }
            }

            // Randomly place them back
            for (let r = 0; r < this.rows; r++) {
                for (let c = 0; c < this.cols; c++) {
                    if (this.grid[r][c] === null) {
                        const idx = Math.floor(Math.random() * fruits.length);
                        this.grid[r][c] = fruits.splice(idx, 1)[0];
                    }
                }
            }

            // Check if solvable and no matches
            if (this.findAllPossibleMoves(level).length >= 1 && !this.hasAnyMatch(level)) {
                solvable = true;
            } else {
                // If not, revert and try again or just full regenerate if stuck
                this.grid = JSON.parse(JSON.stringify(currentGrid));
            }
        }

        if (!solvable) return this.createGrid(level, activeFruits);
        return this.grid;
    }
}
