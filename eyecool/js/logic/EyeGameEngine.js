/**
 * EyeGameEngine - Game rules, state, rows, and item management
 */
class EyeGameEngine {
    constructor(options = {}) {
        this.score = 0;
        this.targetFruitId = '';
        this.rowsData = [];
        this.itemW = 0;
        this.itemH = 0;
        this.numRows = 6;
        this.spacing = 4;
        this.offsetY = 0;
        this.containerW = 0;
        this.containerH = 0;
        this.lastSpeedChange = 0;

        this.fruits = [
            { id: 'kp01', name: '시원한 눈' }, { id: 'kp02', name: '시원한 눈' }, { id: 'kp03', name: '시원한 눈' },
            { id: 'kp04', name: '시원한 눈' }, { id: 'gp01', name: '골드톡톡' }, { id: 'gp02', name: '골드톡톡' },
            { id: 'sp01', name: '스타톡톡' }, { id: 'sp02', name: '스타톡톡' }, { id: 'sp03', name: '스타톡톡' },
            { id: 'sp04', name: '스타톡톡' }, { id: 'op01', name: '오렌지톡톡' }, { id: 'rp01', name: '레인보우' },
            { id: 'rp02', name: '레인보우' }, { id: 'rp03', name: '레인보우' }, { id: 'rp04', name: '레인보우' }
        ];

        this.onMatch = options.onMatch || (() => { });
        this.onTargetChange = options.onTargetChange || (() => { });
        this.onScoreUpdate = options.onScoreUpdate || (() => { });
    }

    calculateLayout(rect) {
        // Enforce minimum dimensions to prevent calculation errors on mobile
        let trueH = Math.max(rect.height, 300);
        let trueW = Math.max(rect.width, 300);

        // Adjust for portrait vs landscape
        if (trueH > trueW) {
            this.itemW = Math.max(trueW / 5.5, 70);
            this.numRows = 8;
        } else {
            this.itemW = Math.max(trueW / 8.5, 70);
            this.numRows = 6;
        }

        this.itemH = this.itemW;
        this.spacing = 4;
        this.offsetY = (trueH - (this.numRows * (this.itemH + this.spacing))) / 2;
        this.containerW = trueW;
        this.containerH = trueH;

        console.log("Layout calculated:", { trueW, trueH, itemW: this.itemW });
    }

    pickNewTarget() {
        const target = this.fruits[Math.floor(Math.random() * this.fruits.length)];
        this.targetFruitId = target.id;
        this.onTargetChange(target);
    }

    updateRows(rowX, rowSpeed) {
        // row movement and randomization
        const now = Date.now();
        if (!this.lastSpeedChange || now - this.lastSpeedChange > 3000) {
            this.rowsData.forEach(row => {
                if (Math.random() > 0.6) {
                    row.speed *= (Math.random() > 0.5 ? -1.1 : -0.9);
                    if (Math.abs(row.speed) > 5) row.speed *= 0.5;
                    if (Math.abs(row.speed) < 1) row.speed *= 2;
                }
            });
            this.lastSpeedChange = now;
        }

        this.rowsData.forEach(row => {
            row.x += row.speed;
            const totalWidth = row.items.length * (this.itemW + this.spacing);
            if (row.speed > 0 && row.x > 0) row.x = -totalWidth / 3;
            if (row.speed < 0 && row.x < -totalWidth / 3) row.x = 0;
        });
    }

    handleMatch(foundItem) {
        this.score += 10;
        this.onScoreUpdate(this.score);
        this.onMatch(foundItem);
        this.pickNewTarget();

        // Swap fruit ID for the matched item
        const newFruit = this.fruits[Math.floor(Math.random() * this.fruits.length)];
        foundItem.fruitId = newFruit.id;
        return newFruit;
    }
}

window.EyeGameEngine = EyeGameEngine;
