/**
 * Fruit Rabbit Tetris - Renderer
 */

class Renderer {
    constructor(gameCtx, nextCtx) {
        this.ctx = gameCtx;
        this.nextCtx = nextCtx;
        this.imageCache = {};
        this.gridSize = 0;
        this.effects = [];
        this.particles = [];
        this.preloadImages();
    }

    preloadImages() {
        Object.values(PIECES).forEach(p => {
            const img = new Image();
            img.src = p.image;
            this.imageCache[p.image] = img;
        });
        CHARACTER_POOL.forEach(fn => {
            const path = 'assets/' + fn;
            const img = new Image();
            img.src = path;
            this.imageCache[path] = img;
        });
        // Preload special blocks if any (brick is drawn procedurally for now)
    }

    getImage(path) {
        return this.imageCache[path];
    }

    setGridSize(size) {
        this.gridSize = size;
    }

    addLineClearEffect(y) {
        this.effects.push({
            type: 'lineClear',
            y: y,
            alpha: 1.0,
            life: 30 // frames
        });

        // Add particles
        for (let i = 0; i < 15; i++) {
            this.particles.push({
                x: Math.random() * this.ctx.canvas.width,
                y: y * this.gridSize + Math.random() * this.gridSize,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 30 + Math.random() * 20,
                color: `hsl(${Math.random() * 360}, 100%, 70%)`
            });
        }
    }

    addTargetClearEffect(x, y) {
        this.effects.push({
            type: 'targetClear',
            x: x,
            y: y,
            scale: 1,
            alpha: 1.0,
            life: 40
        });
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: x * this.gridSize + this.gridSize / 2,
                y: y * this.gridSize + this.gridSize / 2,
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 0.5) * 15,
                life: 30 + Math.random() * 30,
                color: '#fff'
            });
        }
    }

    drawBoard(board, player, ghostY, stats = {}) {
        const { ctx, gridSize } = this;
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Stage 6 Special: Fruit Montage Background
        const bgPath = 'assets/fruit back.png'; // In this folder it's 'fruit back.png'
        if (stats.stage === 6 && this.imageCache[bgPath]) {
            ctx.save();
            ctx.globalAlpha = 0.4; // Subtle background for visibility
            ctx.drawImage(this.imageCache[bgPath], 0, 0, ctx.canvas.width, ctx.canvas.height);
            ctx.restore();
        }

        // Draw Matrix
        this.drawMatrix(board, { x: 0, y: 0 }, ctx, gridSize);

        // Draw Player piece
        if (player && player.matrix) {
            this.drawMatrix(player.matrix, player.pos, ctx, gridSize, player.type, false);
        }

        // Draw Effects
        this.drawEffects();
    }

    drawEffects() {
        const { ctx, gridSize } = this;
        this.effects = this.effects.filter(eff => eff.life > 0);
        this.particles = this.particles.filter(p => p.life > 0);

        // Particles
        this.particles.forEach(p => {
            ctx.save();
            ctx.globalAlpha = p.life / 50;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 4 + (p.life / 10), 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.5; // Gravity
            p.life--;
        });

        // Other Effects
        this.effects.forEach(eff => {
            if (eff.type === 'lineClear') {
                ctx.save();
                ctx.globalAlpha = eff.alpha * 0.8;
                ctx.fillStyle = '#fff';
                ctx.shadowColor = '#fff';
                ctx.shadowBlur = 20;
                ctx.fillRect(0, eff.y * gridSize, ctx.canvas.width, gridSize);
                ctx.restore();
                eff.alpha -= 0.03;
                eff.life--;
            } else if (eff.type === 'combo') {
                ctx.save();
                ctx.font = `bold ${gridSize * 0.8 * eff.scale}px Outfit`;
                ctx.textAlign = 'center';
                ctx.fillStyle = `rgba(255, 255, 255, ${eff.alpha})`;
                ctx.strokeStyle = `rgba(255, 100, 100, ${eff.alpha})`; // Fruit Diary style
                ctx.lineWidth = 6;
                ctx.strokeText(eff.text, ctx.canvas.width / 2, ctx.canvas.height * 0.4 - (1 - eff.alpha) * 50);
                ctx.fillText(eff.text, ctx.canvas.width / 2, ctx.canvas.height * 0.4 - (1 - eff.alpha) * 50);
                ctx.restore();
                eff.alpha -= 0.02;
                eff.scale += 0.01;
                eff.life--;
            } else if (eff.type === 'targetClear') {
                ctx.save();
                ctx.globalAlpha = eff.alpha;
                ctx.strokeStyle = '#FFD700';
                ctx.lineWidth = 4;
                ctx.beginPath();
                ctx.arc((eff.x + 0.5) * gridSize, (eff.y + 0.5) * gridSize, gridSize * eff.scale, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
                eff.scale += 0.1;
                eff.alpha -= 0.025;
                eff.life--;
            }
        });
    }

    addComboEffect(count) {
        this.effects.push({
            type: 'combo',
            text: count > 3 ? "AMAZING!" : (count > 2 ? "GREAT!" : `COMBO ${count}`),
            alpha: 1.0,
            scale: 0.8,
            life: 50
        });
    }

    drawMatrix(matrix, offset, targetCtx, targetSize, overrideType = null, isGhost = false) {
        matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    const type = overrideType || value;
                    this.drawBlock(targetCtx, x + offset.x, y + offset.y, targetSize, type, isGhost);
                }
            });
        });
    }

    drawBlock(ctx, x, y, size, type, isGhost = false) {
        ctx.save();
        ctx.translate(x * size, y * size);

        if (isGhost) {
            ctx.globalAlpha = 0.3;
        }

        if (type === 'brick') {
            // Draw procedural brick
            ctx.fillStyle = '#C05A41';
            ctx.fillRect(1, 1, size - 2, size - 2);
            ctx.fillStyle = '#A04A31';
            ctx.fillRect(1, size / 2, size - 2, 2);
            ctx.fillRect(size / 2, 1, 2, size / 2);
            ctx.fillRect(size / 4, size / 2, 2, size / 2);
            ctx.fillRect(size * 0.75, size / 2, 2, size / 2);
            ctx.restore();
            return;
        }

        const isTarget = type.toString().includes('_target');
        const baseType = isTarget ? type.split('_')[0] : type;

        if (!PIECES[baseType]) {
            ctx.restore();
            return;
        }

        const color = PIECES[baseType].color;
        const img = this.imageCache[PIECES[baseType].image];

        // 1. Prepare Shape Path
        ctx.beginPath();
        this.drawRoundedRect(ctx, 1, 1, size - 2, size - 2, size * 0.2);
        
        // 2. Clipping for Image (Ensures rounded corners)
        ctx.save();
        ctx.clip();
        
        // 3. Image Rendering
        if (img) {
            try {
                ctx.drawImage(img, size * 0.1, size * 0.1, size * 0.8, size * 0.8);
            } catch (e) { }
        }
        ctx.restore();

        // 4. PREMIUM 3D BEVEL EFFECTS (Drawn over the image)
        ctx.save();
        ctx.beginPath();
        this.drawRoundedRect(ctx, 1, 1, size - 2, size - 2, size * 0.2);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.translate(1, 1);
        ctx.beginPath();
        this.drawRoundedRect(ctx, 1, 1, size - 2, size - 2, size * 0.2);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.15)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        ctx.restore();
    }

    drawRoundedRect(ctx, x, y, w, h, r) {
        if (w < 2 * r) r = w / 2; if (h < 2 * r) r = h / 2;
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }
}
