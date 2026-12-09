// Canvas 2D 60fps 4-Lane Auto-Battle Renderer — Dynamic DPR-Safe Aspect-Locked Rendering!
import { ENEMIES, BOSSES, heroImgUrl } from '../data/saladData.js';

export class SaladBattleView {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.engine = engine;
    this.cache = new Map();
    this.time = 0;
    this._cw = 0;
    this._ch = 0;
  }

  _img(src) {
    if (!src) return null;
    if (!this.cache.has(src)) {
      const im = new Image();
      im.src = src;
      this.cache.set(src, im);
    }
    return this.cache.get(src);
  }

  // Draw an image centered at (0, 0) preserving its EXACT original aspect ratio!
  _drawFit(ctx, im, maxH) {
    const ar = im.naturalWidth / Math.max(1, im.naturalHeight);
    const h = maxH;
    const w = h * ar;
    ctx.drawImage(im, -w / 2, -h / 2, w, h);
    return { w, h };
  }

  _syncSize() {
    const rect = this.canvas.getBoundingClientRect();
    const cw = Math.max(1, Math.round(rect.width));
    const ch = Math.max(1, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pw = Math.round(cw * dpr);
    const ph = Math.round(ch * dpr);
    if (this.canvas.width !== pw || this.canvas.height !== ph) {
      this.canvas.width = pw;
      this.canvas.height = ph;
    }
    this._cw = cw;
    this._ch = ch;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render(dt = 0.016) {
    this.time += dt;
    const r = this.engine.run;
    if (!r) return;

    this._syncSize();
    const ctx = this.ctx;
    const W = this._cw;
    const H = this._ch;

    ctx.clearRect(0, 0, W, H);

    // 0. Illustrated Branch Cafe Backdrop (1호점~10호점) + Warm Bistro Vignette!
    const bgIm = this._img(r.chapter?.bg || 'assets/bg/bg_branch1.webp');
    if (bgIm && bgIm.complete && bgIm.naturalWidth > 0) {
      // Aspect-preserved cover-fit (zero stretching!)
      const scale = Math.max(W / bgIm.naturalWidth, H / bgIm.naturalHeight);
      const dw = bgIm.naturalWidth * scale;
      const dh = bgIm.naturalHeight * scale;
      ctx.drawImage(bgIm, (W - dw) / 2, (H - dh) / 2, dw, dh);
      // Soft warm bistro glaze so enemies, HP bars & hero rabbit pop with crystal clarity
      const glaze = ctx.createLinearGradient(0, 0, 0, H);
      glaze.addColorStop(0, 'rgba(20, 48, 32, 0.42)');
      glaze.addColorStop(0.55, 'rgba(24, 54, 36, 0.24)');
      glaze.addColorStop(1, 'rgba(18, 42, 28, 0.48)');
      ctx.fillStyle = glaze;
      ctx.fillRect(0, 0, W, H);
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#1D4230');
      bgGrad.addColorStop(0.5, '#2C5E44');
      bgGrad.addColorStop(1, '#3D7857');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);
    }

    // Floating sunlit dust/sparkle particles for cozy living atmosphere
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const px = ((i * 137 + this.time * (10 + (i % 3) * 4)) % (W + 20)) - 10;
      const py = 28 + ((i * 53 + Math.sin(this.time * 1.4 + i) * 14) % Math.max(40, H - 50));
      const alpha = 0.22 + 0.18 * Math.sin(this.time * 2.2 + i * 1.3);
      ctx.fillStyle = `rgba(255, 250, 220, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(px, py, 2 + (i % 2), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Bistro awning scallop strip at top spawn edge with soft drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(0, 12, W, 11);
    const stripeW = Math.max(26, W / 12);
    for (let i = 0; i * stripeW < W + stripeW; i++) {
      const x = i * stripeW;
      ctx.fillStyle = i % 2 === 0 ? '#E05A47' : '#FFF7E8';
      ctx.fillRect(x, 0, stripeW + 0.5, 10);
      ctx.beginPath();
      ctx.arc(x + stripeW / 2, 10, stripeW / 2, 0, Math.PI);
      ctx.fill();
    }

    // 1. Subtle Translucent Lane Guides matching bowl width (r.w = 3 or 4)
    const laneW = W / r.w;
    for (let c = 0; c < r.w; c++) {
      ctx.fillStyle = c % 2 === 0 ? 'rgba(255, 252, 240, 0.10)' : 'rgba(255, 252, 240, 0.03)';
      ctx.fillRect(c * laneW + 4, 24, laneW - 8, H - 34);
      if (c > 0) {
        ctx.strokeStyle = 'rgba(255, 248, 225, 0.42)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(c * laneW, 26);
        ctx.lineTo(c * laneW, H - 12);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Warm maple kitchen counter rail at bottom edge
    ctx.fillStyle = '#C9894B';
    ctx.fillRect(0, H - 10, W, 10);
    ctx.fillStyle = '#E6B27A';
    ctx.fillRect(0, H - 10, W, 2.5);

    // 2. Hero Rabbit Chef — EXACT 1:1 true aspect ratio across ALL pages & screen sizes!
    const heroIm = this._img(heroImgUrl(r.hero.file));
    const heroSize = 78; // Consistent fixed visual height on every phase & page!
    const hop = Math.abs(Math.sin(this.time * (r.phase === 'battle' ? 4.2 : 2.2))) * 5;
    if (heroIm && heroIm.complete && heroIm.naturalWidth > 0) {
      ctx.save();
      ctx.translate(W / 2, H - 10 - heroSize * 0.48 - hop);
      // Soft spotlight halo behind chef
      ctx.fillStyle = 'rgba(255, 248, 220, 0.24)';
      ctx.beginPath();
      ctx.ellipse(0, heroSize * 0.42 + hop * 0.5, heroSize * 0.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      if (r.shieldTimer > 0) {
        ctx.strokeStyle = '#6EE7B7';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, heroSize * 0.62, 0, Math.PI * 2);
        ctx.stroke();
      }
      this._drawFit(ctx, heroIm, heroSize);
      ctx.restore();
    }

    // 3. Enemies marching down lanes (true aspect ratio!)
    for (const e of r.enemies) {
      const def = e.isBoss ? BOSSES[e.type] : ENEMIES[e.type];
      const im = this._img(def?.img);
      const ex = (e.lane + 0.5) * laneW;
      const ey = 26 + e.y * Math.max(40, H - 46);
      const sz = e.isBoss ? 58 : 34;
      const wobble = Math.sin(this.time * 7 + e.id) * 0.08;

      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(wobble);
      if (e.flash > 0) ctx.filter = 'brightness(1.8)';
      if (im && im.complete && im.naturalWidth > 0) {
        this._drawFit(ctx, im, sz);
      } else {
        ctx.fillStyle = '#84CC16';
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.filter = 'none';
      ctx.restore();

      const pct = Math.max(0, e.hp / e.maxHp);
      if (e.isBoss || pct < 1) {
        const bw = e.isBoss ? 54 : 30;
        const bh = e.isBoss ? 6 : 4;
        ctx.fillStyle = 'rgba(40, 26, 16, 0.75)';
        ctx.beginPath();
        ctx.roundRect(ex - bw / 2, ey - sz / 2 - 8, bw, bh, 3);
        ctx.fill();
        ctx.fillStyle = e.isBoss ? '#F43F5E' : pct > 0.45 ? '#22C55E' : '#F59E0B';
        ctx.beginPath();
        ctx.roundRect(ex - bw / 2 + 0.5, ey - sz / 2 - 7.5, (bw - 1) * pct, bh - 1, 2);
        ctx.fill();
      }
    }

    // 4. Projectiles flying from bowl up to enemies
    for (const p of r.projectiles) {
      const f = 1 - p.life / p.maxLife;
      const x = (p.x + (p.tx - p.x) * f) * W;
      const y = (p.y + (p.ty - p.y) * f) * H;
      ctx.save();
      ctx.fillStyle = p.isCrit ? '#F59E0B' : p.color;
      ctx.beginPath();
      ctx.arc(x, y, p.isCrit ? 6 : 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x - 1.5, y - 1.5, 1.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. FX particles & damage numbers (mapped cleanly from 1080x520 engine coords to current WxH)
    for (const fx of r.effects) {
      const p = 1 - fx.life / fx.maxLife;
      const fxX = (fx.x / 1080) * W;
      const fxY = (fx.y / 520) * H;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p);
      if (fx.type === 'dmg') {
        ctx.font = '900 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = 'rgba(30, 20, 12, 0.8)';
        ctx.lineWidth = 3;
        ctx.strokeText(fx.text, fxX, fxY - p * 20);
        ctx.fillStyle = fx.color;
        ctx.fillText(fx.text, fxX, fxY - p * 20);
      } else if (fx.type === 'burst') {
        const bIm = this._img('assets/fx/fx_juice_burst.png');
        const sz = 32 * (0.7 + p * 0.6);
        if (bIm && bIm.complete && bIm.naturalWidth > 0) {
          ctx.translate(fxX, fxY);
          this._drawFit(ctx, bIm, sz);
        }
      } else if (fx.type === 'ult') {
        const wIm = this._img('assets/fx/fx_fever_wave.png');
        if (wIm && wIm.complete && wIm.naturalWidth > 0) ctx.drawImage(wIm, 0, H * (1 - p) - 60, W, 110);
      }
      ctx.restore();
    }
  }
}
