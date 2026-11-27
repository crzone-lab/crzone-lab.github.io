/**
 * Fruit Rabbit Tetris - Rendering Module
 */

import { PIECES, adjustColor } from '../config/Constants.js';

export class Renderer {
    constructor(gameCtx, nextCtx) {
        this.ctx = gameCtx;
        this.nextCtx = nextCtx;
        this.imageCache = {};
        this.gridSize = 0;
    }

    preloadImages() {
        Object.keys(PIECES).forEach(type => {
            const img = new Image();
            img.src = PIECES[type].image;
            this.imageCache[type] = img;
        });
    }

    setGridSize(size) {
        this.gridSize = size;
    }

    drawBoard(board, player, ghostY) {
        const { ctx, gridSize } = this;
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Grid Lines
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        for (let x = 0; x <= ctx.canvas.width; x += gridSize) {
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ctx.canvas.height); ctx.stroke();
        }
        for (let y = 0; y <= ctx.canvas.height; y += gridSize) {
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(ctx.canvas.width, y); ctx.stroke();
        }

        // Settled Blocks
        this.drawMatrix(board, { x: 0, y: 0 }, ctx, gridSize);

        // Player & Ghost
        if (player && player.matrix) {
            this.drawBlock(ctx, player.pos.x, ghostY, gridSize, player.type, true); // Ghost
            this.drawMatrix(player.matrix, player.pos, ctx, gridSize, player.type); // Player
        }
    }

    drawMatrix(matrix, offset, targetCtx, targetSize, overrideType = null) {
        matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    const type = overrideType || value;
                    this.drawBlock(targetCtx, x + offset.x, y + offset.y, targetSize, type);
                }
            });
        });
    }

    drawBlock(ctx, x, y, size, type, isGhost = false) {
        const color = PIECES[type].color;
        const img = this.imageCache[type];
        const r = size * 0.22;

        ctx.save();
        ctx.translate(x * size, y * size);
        if (isGhost) ctx.globalAlpha = 0.25;

        // Base 3D Body
        const bodyGrad = ctx.createLinearGradient(0, 0, 0, size);
        bodyGrad.addColorStop(0, adjustColor(color, 40));
        bodyGrad.addColorStop(1, adjustColor(color, -30));

        ctx.beginPath();
        this.drawRoundedRect(ctx, 1.5, 1.5, size - 3, size - 3, r);
        ctx.fillStyle = bodyGrad; ctx.fill();

        // Inner Bevel
        ctx.beginPath();
        this.drawRoundedRect(ctx, 4, 4, size - 8, size - 8, r * 0.82);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)'; ctx.lineWidth = 2; ctx.stroke();

        // Shadow Edge
        ctx.beginPath(); ctx.moveTo(size - 3, 3); ctx.lineTo(size - 3, size - 3); ctx.lineTo(3, size - 3);
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.stroke();

        // Icon
        if (img && img.complete) {
            const pad = size * 0.18;
            ctx.drawImage(img, pad, pad, size - pad * 2, size - pad * 2);
        }
        ctx.restore();
    }

    drawNext(pieceType) {
        const { nextCtx } = this;
        nextCtx.clearRect(0, 0, nextCtx.canvas.width, nextCtx.canvas.height);
        if (!pieceType) return;

        const matrix = PIECES[pieceType].shape;
        const scale = Math.min(nextCtx.canvas.width / 4, nextCtx.canvas.height / 4);
        const ox = (nextCtx.canvas.width - matrix[0].length * scale) / (2 * scale);
        const oy = (nextCtx.canvas.height - matrix.length * scale) / (2 * scale);

        matrix.forEach((row, y) => {
            row.forEach((val, x) => {
                if (val !== 0) this.drawBlock(nextCtx, ox + x, oy + y, scale, pieceType);
            });
        });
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
