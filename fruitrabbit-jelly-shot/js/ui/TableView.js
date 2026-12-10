// 60fps Canvas 2D Pool Table Renderer (720x1280 Design Coords, Squash & Stretch, 4 Corner Mixers, Aim Ghost)
import { C } from '../data/constants.js';
import { rabbitImgUrl } from '../data/fruits.js';
import { OBSTACLES } from '../data/obstacles.js';
import { BRANCHES } from '../data/stages.js';

export class TableView {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.engine = engine;
    this.cache = new Map();
    this.time = 0;
    // Preload board / UI / FX artwork (design pack T0–T2)
    [
      'assets/board/felt.webp',
      'assets/board/pocket_mixer.webp',
      'assets/board/pocket_blade.webp',
      'assets/board/sling_pad.webp',
      'assets/fx/fx_merge_pop.webp',
      'assets/fx/fx_pocket_swirl.webp',
      'assets/fx/fx_squash_dust.webp',
    ].forEach((src) => this._img(src));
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

  // Convert client pointer coords to 720x1280 design space (matching cropped 680x870 table view)
  toDesign(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 680, rect.height / 870);
    const dw = 680 * scale;
    const dh = 870 * scale;
    const ox = rect.left + (rect.width - dw) / 2;
    const oy = rect.top + (rect.height - dh) / 2;
    return {
      x: ((clientX - ox) / Math.max(1, dw)) * 680 + 20,
      y: ((clientY - oy) / Math.max(1, dh)) * 870 + 295,
    };
  }

  render(dt = 0.016) {
    this.time += dt;
    const s = this.engine.state;
    if (!s) return;

    const ctx = this.ctx;
    const W = C.DESIGN.w;
    const H = C.DESIGN.h;
    const VW = 680;
    const VH = 870;
    if (this.canvas.width !== VW || this.canvas.height !== VH) {
      this.canvas.width = VW;
      this.canvas.height = VH;
    }

    ctx.save();
    ctx.clearRect(0, 0, VW, VH);
    ctx.translate(-20, -295);

    // 1. Lounge Backdrop (branch background tinted softly in deep arcade indigo)
    const br = BRANCHES[(s.stage.branch || 1) - 1] || BRANCHES[0];
    const bgIm = this._img(br.bg);
    if (bgIm && bgIm.complete && bgIm.naturalWidth > 0) {
      const sc = Math.max(W / bgIm.naturalWidth, H / bgIm.naturalHeight);
      const dw = bgIm.naturalWidth * sc;
      const dh = bgIm.naturalHeight * sc;
      ctx.drawImage(bgIm, (W - dw) / 2, (H - dh) / 2, dw, dh);
    }
    ctx.fillStyle = s.rushTimer > 0 ? 'rgba(65, 22, 72, 0.72)' : 'rgba(22, 18, 44, 0.74)';
    ctx.fillRect(0, 0, W, H);

    // 2. Pool Table Frame + Felt Surface (assets/board/felt.webp)
    const fx = C.FELT_IMG.x;
    const fy = C.FELT_IMG.y;
    const fw = C.FELT_IMG.w;
    const fh = C.FELT_IMG.h;

    // Outer neon-mint arcade rail glow
    ctx.save();
    ctx.fillStyle = '#2A2246';
    ctx.strokeStyle = s.rushTimer > 0 ? '#F472B6' : '#5EEAD4';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(fx - 20, fy - 20, fw + 40, fh + 40, 34);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    const feltIm = this._img('assets/board/felt.webp');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(fx, fy, fw, fh, 22);
    ctx.clip();
    if (feltIm && feltIm.complete && feltIm.naturalWidth > 0) {
      ctx.drawImage(feltIm, fx, fy, fw, fh);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(fx, fy, fw, fh);
    } else {
      ctx.fillStyle = '#E8FAF3';
      ctx.fillRect(fx, fy, fw, fh);
    }

    // Ice puddles (slippery zones)
    for (const p of s.puddles) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.65, p.life / 1.5);
      ctx.fillStyle = '#BAE6FD';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();

    // 3. 4 Corner Blender Pockets (pocket_mixer + spinning pocket_blade)
    const pR = this.engine.getPocketRadius();
    const mixerIm = this._img('assets/board/pocket_mixer.webp');
    const bladeIm = this._img('assets/board/pocket_blade.webp');
    const swirlIm = this._img('assets/fx/fx_pocket_swirl.webp');
    for (const p of C.POCKETS) {
      const swirl = s.pocketSwirl[p.id] || 0;
      const pulse = 1 + Math.sin(this.time * 5 + p.id) * 0.04 + swirl * 0.35;
      ctx.save();
      ctx.translate(p.x, p.y);
      // Pocket catch ring
      ctx.strokeStyle = s.rushTimer > 0 ? '#FDE047' : 'rgba(94, 234, 212, 0.85)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, pR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(22, 18, 44, 0.45)';
      ctx.fill();

      // Pocket swirl (assets/fx/fx_pocket_swirl.webp) — bursts while a jelly is swallowed
      if (swirl > 0.01 && swirlIm && swirlIm.complete && swirlIm.naturalWidth > 0) {
        const k = Math.min(1, swirl * 2.2);
        ctx.save();
        ctx.globalAlpha = 0.9 * k;
        ctx.rotate(this.time * 5.4 + p.id);
        const ss = pR * 4.4 * (0.72 + 0.3 * k) * pulse;
        ctx.drawImage(swirlIm, -ss / 2, -ss / 2, ss, ss);
        ctx.restore();
      }

      if (mixerIm && mixerIm.complete && mixerIm.naturalWidth > 0) {
        const ms = pR * 2.15 * pulse;
        ctx.drawImage(mixerIm, -ms / 2, -ms / 2, ms, ms);
      }
      if (bladeIm && bladeIm.complete && bladeIm.naturalWidth > 0) {
        ctx.rotate(this.time * (s.rushTimer > 0 ? 11 : 4.2) + swirl * 12);
        const bs = pR * 1.15;
        ctx.drawImage(bladeIm, -bs / 2, -bs / 2, bs, bs);
      }
      ctx.restore();
    }

    // 4. Obstacles (5 types)
    for (const o of s.obstacles) {
      if (o.dead) continue;
      const def = OBSTACLES[o.type];
      const src = o.type === 'ice' && o.hp === 1 && def.crackImg ? def.crackImg : def.img;
      const im = this._img(src);
      ctx.save();
      ctx.translate(o.x, o.y);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(0, o.r * 0.65, o.r * 0.85, o.r * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      if (im && im.complete && im.naturalWidth > 0) {
        const sz = o.r * 2.15;
        if (o.type === 'pest') ctx.filter = 'hue-rotate(110deg) saturate(1.4)';
        ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
        ctx.filter = 'none';
      } else {
        ctx.fillStyle = '#94A3B8';
        ctx.beginPath();
        ctx.arc(0, 0, o.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 5. Aim Raycast & Ghost Preview (Merge = Gold Ring, Spark = Rainbow Ring!)
    if (s.phase === 'PULLING' && s.aimPreview) {
      const aim = s.aimPreview;
      ctx.save();
      ctx.strokeStyle = aim.hit === 'merge' ? '#FDE047' : aim.hit === 'pocket' ? '#34D399' : 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 4;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      aim.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.stroke();
      ctx.setLineDash([]);

      if (aim.ghost) {
        ctx.strokeStyle = aim.hit === 'merge' ? '#F59E0B' : aim.hit === 'spark' ? '#EC4899' : '#5EEAD4';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(aim.ghost.x, aim.ghost.y, C.RADIUS[1], 0, Math.PI * 2);
        ctx.stroke();
      }
      if (aim.targetBall) {
        const tb = aim.targetBall;
        ctx.strokeStyle = aim.hit === 'merge' ? '#FDE047' : '#F472B6';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(tb.x, tb.y, tb.r + 7, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 6. Sling Pad & Elastic Band + Loaded Jelly Rabbit
    const slingIm = this._img('assets/board/sling_pad.webp');
    ctx.save();
    if (slingIm && slingIm.complete && slingIm.naturalWidth > 0) {
      ctx.drawImage(slingIm, C.LAUNCH.x - 115, C.LAUNCH.y - 26, 230, 88);
    }
    const pullPos = s.pullVec ? { x: s.pullVec.x, y: s.pullVec.y } : C.LAUNCH;
    if (s.loadedFruit) {
      ctx.strokeStyle = s.pullVec ? '#F472B6' : '#5EEAD4';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(C.LAUNCH.x - 66, C.LAUNCH.y - 4);
      ctx.lineTo(pullPos.x, pullPos.y);
      ctx.lineTo(C.LAUNCH.x + 66, C.LAUNCH.y - 4);
      ctx.stroke();

      // Draw loaded rabbit stretched along pull vector
      const lim = this._img(rabbitImgUrl(s.loadedFruit));
      const r = C.RADIUS[1];
      ctx.save();
      ctx.translate(pullPos.x, pullPos.y);
      if (s.pullVec) {
        const ang = Math.atan2(s.pullVec.dy, s.pullVec.dx);
        ctx.rotate(ang);
        ctx.scale(1 + 0.45 * s.pullVec.t, 1 - 0.16 * s.pullVec.t);
        ctx.rotate(-ang);
      }
      if (lim && lim.complete && lim.naturalWidth > 0) {
        ctx.drawImage(lim, -r, -r, r * 2, r * 2);
      }
      ctx.restore();
    }
    ctx.restore();

    // 7. Jelly Balls on Table (with Squash & Stretch + Lv2 Crimson / Lv3 Golden Rings!)
    for (const b of s.balls) {
      if (b.dead || b.state === 'pocketed') continue;
      const im = this._img(rabbitImgUrl(b.fruit));

      ctx.save();
      ctx.translate(b.x, b.y);
      // Drop shadow
      ctx.fillStyle = 'rgba(20, 16, 40, 0.25)';
      ctx.beginPath();
      ctx.ellipse(0, b.r * 0.78, b.r * 0.85, b.r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();

      // Squash & Stretch spring transform (Spec 2.6)
      if (b.squash) {
        const env = Math.exp(-b.squash.t / 0.09);
        const d = b.squash.d0 * env * Math.cos(2 * Math.PI * 7.0 * b.squash.t);
        ctx.rotate(b.squash.ang);
        ctx.scale(1 - d, 1 + 0.55 * d);
        ctx.rotate(-b.squash.ang);
      }

      // Lv2 & Lv3 Aura Rings
      if (b.lv >= 2) {
        ctx.strokeStyle = b.lv === 3 ? '#FDE047' : '#FB7185';
        ctx.lineWidth = b.lv === 3 ? 6 : 4;
        ctx.beginPath();
        ctx.arc(0, 0, b.r + 3, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (im && im.complete && im.naturalWidth > 0) {
        ctx.drawImage(im, -b.r, -b.r, b.r * 2, b.r * 2);
      } else {
        ctx.fillStyle = '#F472B6';
        ctx.beginPath();
        ctx.arc(0, 0, b.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Lv Badge on ball
      if (!b.isShard) {
        ctx.fillStyle = b.lv === 3 ? '#D97706' : b.lv === 2 ? '#E11D48' : '#334155';
        ctx.beginPath();
        ctx.roundRect(b.r * 0.35, -b.r * 0.95, 28, 20, 7);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = '900 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`L${b.lv}`, b.r * 0.35 + 14, -b.r * 0.95 + 15);
      }
      ctx.restore();
    }

    // 8. Effects (Juice Spark wave, Merge Pop, Pocket Coins, One-Shot Blend)
    for (const fx of s.effects) {
      const p = 1 - fx.life / fx.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p);
      if (fx.type === 'spark') {
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 8 * (1 - p) + 2;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 16 + p * fx.r, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.type === 'merge' || fx.type === 'oneshot') {
        const popIm = this._img('assets/fx/fx_merge_pop.webp');
        const base = fx.type === 'oneshot' ? 210 : 150;
        const popSize = base * (0.45 + p * 0.85);
        if (popIm && popIm.complete && popIm.naturalWidth > 0) {
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - p) * 0.95;
          ctx.translate(fx.x, fx.y);
          ctx.rotate(p * 0.5);
          ctx.drawImage(popIm, -popSize / 2, -popSize / 2, popSize, popSize);
          ctx.restore();
        }
        ctx.strokeStyle = fx.type === 'oneshot' ? '#FDE047' : '#F472B6';
        ctx.lineWidth = 6;
        ctx.globalAlpha = Math.max(0, 1 - p) * 0.6;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 24 + p * 85, 0, Math.PI * 2);
        ctx.stroke();
      } else if (fx.type === 'dust') {
        const dustIm = this._img('assets/fx/fx_squash_dust.webp');
        if (dustIm && dustIm.complete && dustIm.naturalWidth > 0) {
          const dSize = 40 + p * 52;
          ctx.save();
          ctx.globalAlpha = Math.max(0, 1 - p) * 0.9;
          ctx.translate(fx.x - (fx.nx || 0) * 4, fx.y - (fx.ny || 0) * 4);
          ctx.rotate(Math.atan2(fx.ny || 0, fx.nx || 1) + Math.PI / 2);
          ctx.drawImage(dustIm, -dSize / 2, -dSize / 2, dSize, dSize);
          ctx.restore();
        }
      } else if (fx.type === 'pocket') {
        ctx.font = '900 24px sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#1E1B4B';
        ctx.lineWidth = 5;
        ctx.strokeText(fx.text, fx.x, fx.y - p * 44);
        ctx.fillStyle = '#FDE047';
        ctx.fillText(fx.text, fx.x, fx.y - p * 44);
      } else if (fx.type === 'fanfare') {
        const colors = ['#FDE047', '#5EEAD4', '#F472B6', '#60A5FA', '#A78BFA', '#34D399'];
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 6 * (1 - p);
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 30 + p * 95, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 12; k++) {
          const ang = (k / 12) * Math.PI * 2 + p * 1.4;
          const dist = 22 + p * 110;
          ctx.fillStyle = colors[k % colors.length];
          ctx.beginPath();
          ctx.arc(fx.x + Math.cos(ang) * dist, fx.y + Math.sin(ang) * dist, Math.max(2, 7 * (1 - p)), 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (fx.type === 'break' || fx.type === 'pop') {
        ctx.fillStyle = fx.color || '#FDE047';
        for (let k = 0; k < 6; k++) {
          const ang = (k / 6) * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(fx.x + Math.cos(ang) * p * 42, fx.y + Math.sin(ang) * p * 42, 6 * (1 - p), 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }
}
