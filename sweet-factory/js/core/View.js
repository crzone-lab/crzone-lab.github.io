// FruitRabbit: Sweet Factory — Canvas 2D renderer (living factory line + glossy jelly trays)
import {
  C, STAGES, factoryInfo, stageFruits, fruitInfo, jellySrc, formatNum, crewMember, crewCount,
} from '../data/content.js';

const PLANT = {
  gear: 'assets/plant/gear.webp',
  robot: 'assets/plant/robot_arm.webp',
  vat: 'assets/plant/vat.webp',
  packer: 'assets/plant/packer.webp',
  crown: 'assets/plant/crown.webp',
};
const SPECIAL_ICON = { gold: 'assets/jelly/gold_jelly.webp', rainbow: 'assets/jelly/rainbow_jelly.webp' };
const FEVER_COLS = ['#FF3EA5', '#FFD23F', '#37E6FF', '#9A6BFF', '#4BE08F'];

function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}
function hsla(hex, a) {
  // hex '#RRGGBB' → rgba(...)
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}
function lerp(a, b, t) { return a + (b - a) * t; }
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }

export class View {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.engine = engine;
    this.imgs = new Map();
    this.t = (k) => k;
    this.beltOffset = 0;
    this.bgKey = null;
    this.prevBgKey = null;
    this.bgFadeLocal = 0;
    this.lastNow = 0;
    this.feverSpin = 0;
    this.jackpot = null;
    // full-bleed logical stage (set by UI.resize) + offset of the 720×1280 play scene inside it
    this.lw = canvas.width; this.lh = canvas.height; this.ox = 0; this.oy = 0;

    engine.on('expanded', () => {
      this.bgKey = engine.info().stage.bg;
      this.prevBgKey = engine.prevBg;
      this.bgFadeLocal = 1;
      this.jackpot = { text: '', t: 0 };
    });
    engine.on('jackpot', (d) => {
      engine.floats.push({ x: 360, y: 540, text: this.t('jackpot_banner'), color: '#FFE066', size: 46, life: 1.35, max: 1.35, vy: -26, bold: true });
      this.jackpot = { x: d.x, y: d.y, t: 1 };
    });
    engine.on('merge', (d) => {
      const bin = engine.save.bins[d.bin];
      const fi = bin ? fruitInfo(bin.fruit) : fruitInfo('strawberry');
      engine.floats.push({ x: d.x + 26, y: d.y - 58, text: `${this.t('merge_label')} Lv${d.tier}`, color: fi.color2, size: 28, life: 0.95, max: 0.95, vy: -66 });
    });
    engine.on('fever', () => {
      engine.floats.push({ x: 360, y: 470, text: this.t('toast_fever'), color: '#FF8FE0', size: 44, life: 1.5, max: 1.5, vy: -18, bold: true });
    });

    this._preloadCore();
    this._preloadRest();
  }

  setT(fn) { this.t = fn; }

  // The canvas is the whole phone screen in logical units (always ≥ 720×1280). The 720×1280 play scene
  // stays at its designed size and is centered; the backdrop is drawn cover-style over everything.
  setLayout(w, h) {
    this.lw = w; this.lh = h;
    this.ox = Math.max(0, (w - C.W) / 2);
    this.oy = Math.max(0, (h - C.H) / 2);
  }

  img(src) {
    let im = this.imgs.get(src);
    if (!im) {
      im = new Image();
      im.onload = () => { im.__ok = true; };
      im.src = src;
      this.imgs.set(src, im);
    }
    return im;
  }
  drawImageIf(img, x, y, w, h, alpha) {
    if (!img || !img.__ok) return;
    if (alpha != null) { const pa = this.ctx.globalAlpha; this.ctx.globalAlpha = pa * alpha; this.ctx.drawImage(img, x, y, w, h); this.ctx.globalAlpha = pa; }
    else this.ctx.drawImage(img, x, y, w, h);
  }

  _preloadCore() {
    const e = this.engine;
    this.bgKey = e.info().stage.bg;
    this.img('assets/bg/' + this.bgKey + '.webp');
    for (const k of Object.values(PLANT)) this.img(k);
    for (const sp of Object.values(SPECIAL_ICON)) this.img(sp);
    for (const f of ['strawberry', 'lemon', 'blueberry', 'watermelon', 'peach', 'pineapple']) {
      for (let t = 1; t <= 3; t++) this.img(jellySrc(f, t));
    }
    for (const f of e.crewFiles()) this.img('assets/rabbits/' + encodeURIComponent(f) + '.webp');
  }

  _preloadRest() {
    // background-load every other backdrop & the 51 rabbits a few at a time so expansions are instant
    const queue = [];
    for (const s of STAGES) if (s.bg !== this.bgKey) queue.push(`assets/bg/${s.bg}.webp`);
    for (let i = 0; i < 51; i++) queue.push('assets/rabbits/' + encodeURIComponent(crewMember(i + 1, 0)) + '.webp');
    for (let i = 0; i < 51; i++) queue.push('assets/rabbits/' + encodeURIComponent(crewMember(i + 1, 1)) + '.webp');
    let idx = 0;
    const step = () => {
      if (idx >= queue.length) return;
      this.img(queue[idx++]);
      setTimeout(step, 40);
    };
    setTimeout(step, 300);
  }

  // =========================================================
  render(now) {
    const ctx = this.ctx;
    const e = this.engine;
    const t = e.t;
    this.feverSpin += 0.012;
    const LW = this.lw, LH = this.lh, OX = this.ox, OY = this.oy;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, LW, LH);

    // ---------- 1. full-bleed backdrop (crossfade on expansion) — covers the entire screen ----------
    this._drawBackdrop(ctx, t);

    // screen shake (play scene only)
    let shx = 0, shy = 0;
    if (e.shake > 0) {
      const m = e.shake * 14;
      shx = (Math.random() - 0.5) * 2 * m; shy = (Math.random() - 0.5) * 2 * m;
    }
    ctx.save();
    ctx.translate(OX + shx, OY + shy);

    // readability gradients (top for HUD, bottom for the tray & dock) — stretched over the extra bands
    const gradTop = ctx.createLinearGradient(0, -OY, 0, 360);
    gradTop.addColorStop(0, 'rgba(8,5,24,0.78)'); gradTop.addColorStop(0.55, 'rgba(8,5,24,0.3)'); gradTop.addColorStop(1, 'rgba(8,5,24,0)');
    ctx.fillStyle = gradTop; ctx.fillRect(-OX, -OY, LW, 360 + OY);
    const gradBot = ctx.createLinearGradient(0, 660, 0, 1280 + OY);
    gradBot.addColorStop(0, 'rgba(8,5,24,0)'); gradBot.addColorStop(0.35, 'rgba(8,5,24,0.42)'); gradBot.addColorStop(0.72, 'rgba(8,5,24,0.78)'); gradBot.addColorStop(1, 'rgba(6,4,18,0.94)');
    ctx.fillStyle = gradBot; ctx.fillRect(-OX, 660, LW, 620 + OY);

    // ---------- 2. factory machinery behind the crew ----------
    this._drawFactoryDecor(ctx, t);

    // ---------- 3. crew mezzanine + rabbits + packers ----------
    this._drawCrew(ctx, t);

    // ---------- 4. conveyor belt (machine + rollers) ----------
    this._drawBelt(ctx, t);

    // ---------- 5. belt jellies & flying jellies ----------
    this._drawJellies(ctx, t);

    // ---------- 6. sorting tray / glass jars ----------
    this._drawTray(ctx, t);

    // ---------- 7. effects ----------
    this._drawParticles(ctx);
    this._drawCoinFly(ctx);
    this._drawFloats(ctx);

    // ---------- 8. fever overlay / flash ----------
    if (e.feverT > 0) this._drawFever(ctx, t);
    if (e.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${Math.min(0.8, e.flash)})`; ctx.fillRect(-OX - 30, -OY - 30, LW + 60, LH + 60); }

    ctx.restore();
    this.lastNow = now;
  }

  _drawBackdrop(ctx, t) {
    const e = this.engine;
    if (!this.bgKey) this.bgKey = e.info().stage.bg;
    const LW = this.lw, LH = this.lh;
    // object-fit: cover — scale the 720×1280 factory illustration so it fills the whole screen
    const cover = (im, alpha) => {
      if (!im || !im.__ok) return false;
      const f = Math.max(LW / C.W, LH / C.H);
      const w = C.W * f, h = C.H * f;
      const pa = ctx.globalAlpha;
      if (alpha != null) ctx.globalAlpha = pa * alpha;
      ctx.drawImage(im, (LW - w) / 2, (LH - h) / 2, w, h);
      ctx.globalAlpha = pa;
      return true;
    };
    const cur = this.img('assets/bg/' + this.bgKey + '.webp');
    if (!cover(cur)) { ctx.fillStyle = '#140c2e'; ctx.fillRect(0, 0, LW, LH); }

    // expansion crossfade: the old backdrop dissolves away
    const fade = this.bgFadeLocal > 0 ? this.bgFadeLocal : e.bgFade;
    if (fade > 0 && this.prevBgKey && this.prevBgKey !== this.bgKey) {
      cover(this.img('assets/bg/' + this.prevBgKey + '.webp'), Math.min(1, fade));
    }
    if (this.bgFadeLocal > 0) this.bgFadeLocal = Math.max(0, this.bgFadeLocal - 1 / 60);
    if (e.bgFade <= 0 && this.bgFadeLocal <= 0) this.prevBgKey = null;

    // backdrop soft blur illusion: translucent wash so foreground graphics pop
    ctx.fillStyle = 'rgba(12,7,32,0.18)';
    ctx.fillRect(0, 0, LW, LH);
  }

  _drawFactoryDecor(ctx, t) {
    // rotating brass gears on the upper factory wall
    const gear = this.img(PLANT.gear);
    const drawGear = (cx, cy, size, ang, alpha) => {
      if (!gear.__ok) return;
      ctx.save();
      ctx.translate(cx, cy); ctx.rotate(ang);
      ctx.globalAlpha = alpha;
      ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
      ctx.drawImage(gear, -size / 2, -size / 2, size, size);
      ctx.restore();
    };
    drawGear(92, 246, 200, t * 0.32, 0.92);
    drawGear(626, 226, 164, -t * 0.42, 0.92);
    drawGear(212, 178, 86, t * 0.7, 0.85);
    drawGear(534, 300, 62, -t * 0.9, 0.8);

    // jelly cooking vat (left wall)
    const vat = this.img(PLANT.vat);
    if (vat.__ok) {
      ctx.save(); ctx.translate(64, 372); const s = 1 + 0.015 * Math.sin(t * 2.2); ctx.scale(s, s);
      ctx.shadowColor = 'rgba(255,80,180,0.45)'; ctx.shadowBlur = 22;
      ctx.drawImage(vat, -72, -84, 144, 144);
      ctx.restore();
      // bubbles rising from the vat
      for (let i = 0; i < 3; i++) {
        const ph = ((t * 0.5 + i * 0.37) % 1);
        ctx.beginPath();
        ctx.arc(64 + Math.sin(t * 2 + i * 2) * 16, 330 - ph * 54, 3 + i, 0, 6.28);
        ctx.fillStyle = `rgba(255,170,225,${0.65 * (1 - ph)})`;
        ctx.fill();
      }
    }

    // robot arm on the right
    const arm = this.img(PLANT.robot);
    if (arm.__ok) {
      ctx.save(); ctx.translate(662, 398); ctx.rotate(Math.sin(t * 1.4) * 0.055);
      ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 14; ctx.shadowOffsetY = 5;
      ctx.drawImage(arm, -66, -86, 132, 150);
      ctx.restore();
    }

    // glossy jelly pipes along the edges with flowing beads
    const pipe = (x, y0, y1, col) => {
      const g = ctx.createLinearGradient(x - 9, 0, x + 9, 0);
      g.addColorStop(0, 'rgba(255,255,255,0.28)'); g.addColorStop(0.35, 'rgba(150,160,210,0.20)'); g.addColorStop(0.65, 'rgba(40,34,80,0.34)'); g.addColorStop(1, 'rgba(180,190,240,0.16)');
      ctx.fillStyle = g;
      rr(ctx, x - 9, y0, 18, y1 - y0, 9); ctx.fill();
      ctx.strokeStyle = 'rgba(200,215,255,0.28)'; ctx.lineWidth = 2; ctx.stroke();
      for (let k = 0; k < 3; k++) {
        const ph = ((t * 0.16 + k / 3) % 1);
        const yy = y1 - ph * (y1 - y0);
        const rg = ctx.createRadialGradient(x - 2, yy - 2, 1, x, yy, 8);
        rg.addColorStop(0, '#FFFFFF'); rg.addColorStop(0.4, col); rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, yy, 8, 0, 6.28); ctx.fill();
      }
    };
    pipe(20, 150, 540, '#FF6FBE');
    pipe(700, 150, 540, '#5FF0FF');
  }

  _drawCrew(ctx, t) {
    const e = this.engine;
    const files = e.crewFiles();
    const active = files.length;

    // mezzanine platform
    const py = C.CREW_FEET_Y - 2;
    const g = ctx.createLinearGradient(0, py, 0, py + 26);
    g.addColorStop(0, '#eef2ff'); g.addColorStop(0.28, '#9aa6c9'); g.addColorStop(0.6, '#4b5478'); g.addColorStop(1, '#232a4a');
    ctx.fillStyle = g;
    rr(ctx, 10, py, 700, 24, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    // neon strip under the platform
    const neon = ctx.createLinearGradient(30, 0, 690, 0);
    neon.addColorStop(0, '#FF3EA5'); neon.addColorStop(0.5, '#B388FF'); neon.addColorStop(1, '#37E6FF');
    ctx.save(); ctx.shadowColor = 'rgba(255,62,165,0.6)'; ctx.shadowBlur = 12;
    ctx.fillStyle = neon; rr(ctx, 34, py + 21, 652, 4, 2); ctx.fill(); ctx.restore();
    // rivets
    for (let k = 0; k < 12; k++) {
      ctx.beginPath(); ctx.arc(34 + k * 59, py + 11, 3.2, 0, 6.28);
      ctx.fillStyle = 'rgba(30,34,66,0.55)'; ctx.fill();
    }

    const packer = this.img(PLANT.packer);
    for (let i = 0; i < 4; i++) {
      const cx = C.CREW_X[i];
      const fx = e.crewFx[i] || 0;
      if (i < active) {
        // packing machine beside the rabbit
        if (packer.__ok) {
          const bounce = fx > 0 ? Math.sin(fx * Math.PI) * 8 : 0;
          ctx.save(); ctx.translate(cx + 56, C.CREW_FEET_Y - 34 - bounce * 0.4); ctx.rotate(fx > 0 ? Math.sin(fx * 22) * 0.05 : 0);
          ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
          ctx.drawImage(packer, -30, -32, 60, 64);
          ctx.restore();
        }
      } else {
        // empty station plate (crew slot unlocks every 3 staff levels)
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
        const pg = ctx.createLinearGradient(0, C.CREW_FEET_Y - 112, 0, C.CREW_FEET_Y - 6);
        pg.addColorStop(0, 'rgba(26,18,62,0.78)'); pg.addColorStop(1, 'rgba(10,7,30,0.82)');
        ctx.fillStyle = pg; rr(ctx, cx - 48, C.CREW_FEET_Y - 112, 96, 104, 18); ctx.fill();
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = 'rgba(127,243,255,0.75)'; ctx.lineWidth = 3;
        rr(ctx, cx - 48, C.CREW_FEET_Y - 112, 96, 104, 18); ctx.stroke();
        ctx.setLineDash([]);
        // padlock icon
        ctx.strokeStyle = 'rgba(255,214,102,0.9)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx, C.CREW_FEET_Y - 78, 14, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = 'rgba(255,214,102,0.92)'; rr(ctx, cx - 20, C.CREW_FEET_Y - 78, 40, 30, 7); ctx.fill();
        ctx.fillStyle = 'rgba(26,18,62,0.95)'; ctx.beginPath(); ctx.arc(cx, C.CREW_FEET_Y - 64, 4.5, 0, 6.28); ctx.fill();
        ctx.fillStyle = 'rgba(210,235,255,0.85)'; ctx.font = '800 20px "Fredoka","Noto Sans KR",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+1', cx, C.CREW_FEET_Y - 26);
        ctx.restore();
      }
    }

    // rabbits (original PNG originals — never redrawn)
    for (let i = 0; i < active; i++) {
      const src = 'assets/rabbits/' + encodeURIComponent(files[i]) + '.webp';
      const im = this.img(src);
      const cx = C.CREW_X[i];
      const fx = e.crewFx[i] || 0;
      const bob = Math.sin(t * 2.1 + i * 1.4) * 4;
      const squash = fx > 0 ? Math.sin(fx * Math.PI) : 0;
      const h = 148;
      const w = im.__ok ? (im.width / im.height) * h : 120;
      // shadow on the platform
      ctx.beginPath(); ctx.ellipse(cx - 6, C.CREW_FEET_Y + 6, w * 0.34, 9, 0, 0, 6.28);
      ctx.fillStyle = 'rgba(8,6,26,0.42)'; ctx.fill();
      if (im.__ok) {
        ctx.save();
        ctx.translate(cx - 6, C.CREW_FEET_Y + bob * 0.4);
        ctx.scale(1 + squash * 0.06, 1 - squash * 0.06);
        // soft neon rim light behind crew
        ctx.shadowColor = fx > 0 ? 'rgba(255,224,102,0.75)' : 'rgba(120,200,255,0.35)';
        ctx.shadowBlur = fx > 0 ? 20 : 10;
        ctx.drawImage(im, -w / 2, -h + 4 + bob, w, h);
        ctx.restore();
      }
      // tiny neon name lamp above the rabbit
      const lamp = ctx.createRadialGradient(cx - 6, C.CREW_FEET_Y - h - 12, 1, cx - 6, C.CREW_FEET_Y - h - 12, 16);
      lamp.addColorStop(0, fx > 0 ? 'rgba(255,240,150,0.95)' : 'rgba(120,230,255,0.75)'); lamp.addColorStop(1, 'rgba(120,230,255,0)');
      ctx.fillStyle = lamp; ctx.beginPath(); ctx.arc(cx - 6, C.CREW_FEET_Y - h - 12, 16 + fx * 6, 0, 6.28); ctx.fill();
    }
  }

  _drawBelt(ctx, t) {
    const e = this.engine;
    const x0 = -30, w = 780;
    const top = 544, h = 152;

    // housing
    const body = ctx.createLinearGradient(0, top, 0, top + h);
    body.addColorStop(0, '#dfe6fb'); body.addColorStop(0.10, '#8b97bf'); body.addColorStop(0.22, '#3d4668'); body.addColorStop(0.55, '#1c2140'); body.addColorStop(0.86, '#394166'); body.addColorStop(1, '#0d1026');
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
    rr(ctx, x0, top, w, h, 26); ctx.fillStyle = body; ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(220,232,255,0.5)'; ctx.lineWidth = 2.5; rr(ctx, x0, top, w, h, 26); ctx.stroke();

    // belt band (moving stripes)
    const bandTop = C.BELT_TOP, bandH = C.BELT_BOT - C.BELT_TOP;
    ctx.save();
    rr(ctx, x0 + 8, bandTop, w - 16, bandH, 12); ctx.clip();
    const band = ctx.createLinearGradient(0, bandTop, 0, bandTop + bandH);
    band.addColorStop(0, '#2c2650'); band.addColorStop(0.5, '#171331'); band.addColorStop(1, '#241d47');
    ctx.fillStyle = band; ctx.fillRect(x0, bandTop, w, bandH);
    const off = this.beltOffset % 62;
    for (let x = -140 + off; x < 800; x += 62) {
      ctx.beginPath();
      ctx.moveTo(x, bandTop); ctx.lineTo(x + 26, bandTop); ctx.lineTo(x + 6, bandTop + bandH); ctx.lineTo(x - 20, bandTop + bandH); ctx.closePath();
      ctx.fillStyle = 'rgba(190,205,255,0.075)'; ctx.fill();
    }
    // glowing guide rails on the belt
    ctx.fillStyle = 'rgba(55,230,255,0.55)'; ctx.fillRect(x0, bandTop + 6, w, 2.5);
    ctx.fillStyle = 'rgba(255,62,165,0.5)'; ctx.fillRect(x0, bandTop + bandH - 8, w, 2.5);
    ctx.restore();

    // top neon edge
    const neon = ctx.createLinearGradient(0, 0, C.W, 0);
    neon.addColorStop(0, '#FF3EA5'); neon.addColorStop(0.5, '#B388FF'); neon.addColorStop(1, '#37E6FF');
    ctx.save(); ctx.shadowColor = 'rgba(120,220,255,0.65)'; ctx.shadowBlur = 10;
    ctx.fillStyle = neon; rr(ctx, 14, bandTop - 5, C.W - 28, 4, 2); ctx.fill(); ctx.restore();

    // rollers
    const rollerY = C.BELT_BOT + 14;
    for (let k = 0; k < 11; k++) {
      const rx = 8 + k * 68;
      const ang = this.beltOffset / 15;
      ctx.save(); ctx.translate(rx, rollerY);
      const rg = ctx.createRadialGradient(-4, -5, 1, 0, 0, 17);
      rg.addColorStop(0, '#fbfdff'); rg.addColorStop(0.45, '#98a4c9'); rg.addColorStop(0.8, '#414a70'); rg.addColorStop(1, '#1c2140');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 6.28); ctx.fill();
      ctx.rotate(ang);
      ctx.strokeStyle = 'rgba(20,24,50,0.85)'; ctx.lineWidth = 3;
      for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(s * 2.094) * 11, Math.sin(s * 2.094) * 11); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, 6.28); ctx.fillStyle = '#1b2040'; ctx.fill();
      ctx.restore();
    }

    // right-side packing gate (neon frame the jellies pass toward)
    ctx.save();
    ctx.shadowColor = 'rgba(55,230,255,0.85)'; ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(55,230,255,0.85)'; rr(ctx, 696, 548, 9, 120, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,62,165,0.8)'; rr(ctx, 712, 548, 5, 120, 2.5); ctx.fill();
    ctx.restore();

    // left entry chute
    ctx.save();
    const chute = ctx.createLinearGradient(0, 560, 0, 660);
    chute.addColorStop(0, 'rgba(255,255,255,0.34)'); chute.addColorStop(1, 'rgba(120,130,190,0.08)');
    ctx.fillStyle = chute; rr(ctx, -20, 556, 34, 104, 10); ctx.fill();
    ctx.restore();

    // belt drive = advances the moving stripes & rollers
    this.beltOffset += e.beltSpeedPx() * 0.016;
  }

  _drawJellies(ctx, t) {
    const e = this.engine;
    const list = e.jellies.slice().sort((a, b) => (a.state === 'drag' ? 1 : 0) - (b.state === 'drag' ? 1 : 0) || a.id - b.id);
    for (const j of list) {
      const isSpecial = !!j.special;
      const src = j.special ? SPECIAL_ICON[j.special] : jellySrc(j.fruit, 1);
      const im = this.img(src);
      const size = C.JELLY_SIZE;

      if (j.state === 'belt' || j.state === 'drag') {
        const dragging = j.state === 'drag';
        const bobY = dragging ? 0 : Math.sin(t * 3.4 + j.wob) * 3;
        const wob = dragging ? 1.08 : 1 + Math.sin(t * 4.6 + j.wob) * 0.055;
        const sx = 1 / wob, sy = wob;

        if (!dragging) {
          // shadow on the belt
          ctx.beginPath(); ctx.ellipse(j.x, j.y + size * 0.40, size * 0.34, 7, 0, 0, 6.28);
          ctx.fillStyle = 'rgba(4,2,16,0.55)'; ctx.fill();
        } else {
          // drag glow & drop line
          ctx.beginPath(); ctx.ellipse(j.x, j.y + size * 0.45, size * 0.36, 10, 0, 0, 6.28);
          ctx.fillStyle = 'rgba(55,230,255,0.25)'; ctx.fill();
        }

        ctx.save();
        ctx.translate(j.x, j.y + bobY);
        if (dragging) ctx.rotate(Math.sin(t * 14) * 0.08);
        ctx.scale(sx * (dragging ? 1.12 : 1), sy * (dragging ? 1.12 : 1));
        if (isSpecial) {
          ctx.shadowColor = j.special === 'rainbow' ? 'rgba(180,140,255,0.95)' : 'rgba(255,210,63,0.95)';
          ctx.shadowBlur = 24 + Math.sin(t * 6) * 6;
        } else if (e.feverT > 0) {
          ctx.shadowColor = FEVER_COLS[((t * 6 + j.id) | 0) % FEVER_COLS.length];
          ctx.shadowBlur = 20;
        } else if (e.save.totalTaps < 4) {
          // gentle tutorial glow on the first jellies
          ctx.shadowColor = 'rgba(120,230,255,0.75)'; ctx.shadowBlur = 14 + Math.sin(t * 5) * 5;
        }
        if (im.__ok) ctx.drawImage(im, -size / 2, -size / 2, size, size);
        ctx.restore();

        // fever rainbow ring / shimmer
        if (e.feverT > 0 && !isSpecial) {
          ctx.save();
          ctx.lineWidth = 4; ctx.strokeStyle = FEVER_COLS[((t * 7 + j.id) | 0) % FEVER_COLS.length]; ctx.globalAlpha = 0.75;
          ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 10;
          ctx.beginPath(); ctx.arc(j.x, j.y + bobY, size * 0.5 + Math.sin(t * 8 + j.id) * 3, 0, 6.28); ctx.stroke();
          ctx.restore();
        }
        // tutorial tap arrow above the middle jelly
        if (!dragging && e.save.totalTaps < 3 && j.x > 180 && j.x < 520 && j.x === this._hintJellyX(list, j)) {
          const ay = j.y - size * 0.62 - Math.abs(Math.sin(t * 5)) * 10;
          ctx.save(); ctx.fillStyle = '#7FF3FF'; ctx.strokeStyle = 'rgba(10,10,40,0.8)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(j.x, ay + 16); ctx.lineTo(j.x - 13, ay - 2); ctx.lineTo(j.x + 13, ay - 2); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        }
      } else if (j.state === 'fly') {
        const k = easeOut(Math.min(1, j.t));
        const x = lerp(j.x0, j.tx, k);
        const arc = Math.sin(Math.min(1, j.t) * Math.PI) * 66;
        const y = lerp(j.y0, j.ty, k) - arc;
        const sc = lerp(1, 0.72, k);
        ctx.save(); ctx.translate(x, y); ctx.rotate(k * 3.2); ctx.scale(sc, sc);
        ctx.shadowColor = 'rgba(255,255,255,0.4)'; ctx.shadowBlur = 12;
        if (im.__ok) ctx.drawImage(im, -size / 2, -size / 2, size, size);
        ctx.restore();
      } else if (j.state === 'flyCoin') {
        const k = Math.min(1, Math.max(0, j.t));
        const x = lerp(j.x0, C.COIN_UI_X, k);
        const y = lerp(j.y0, C.COIN_UI_Y, k) - Math.sin(k * Math.PI) * 120;
        const sc = lerp(1, 0.34, k);
        ctx.save(); ctx.translate(x, y); ctx.rotate(k * 5); ctx.scale(sc, sc);
        ctx.shadowColor = j.special === 'rainbow' ? 'rgba(180,140,255,0.95)' : 'rgba(255,210,63,0.95)'; ctx.shadowBlur = 26;
        if (im.__ok) ctx.drawImage(im, -size / 2, -size / 2, size, size);
        ctx.restore();
      }
    }
  }

  _hintJellyX(list, j) {
    // the belt jelly closest to the screen centre among normal jellies
    let best = null, bd = 1e9;
    for (const o of list) {
      if (o.state !== 'belt' || o.special) continue;
      const d = Math.abs(o.x - 360);
      if (d < bd) { bd = d; best = o; }
    }
    return best ? best.id : -1;
  }

  _drawTray(ctx, t) {
    const e = this.engine;
    const bins = e.save.bins || [];
    const hover = e.input && e.input.active && e.input.jelly && e.input.jelly.state === 'drag' ? e.input.jelly.fruit : null;
    const hoverSpecial = e.input && e.input.active && e.input.jelly && e.input.jelly.special ? true : false;

    // tray base panel (dark glass + chrome frame)
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
    const base = ctx.createLinearGradient(0, C.BIN_TOP - 12, 0, C.BIN_TOP + C.BIN_H + 14);
    base.addColorStop(0, 'rgba(30,22,66,0.86)'); base.addColorStop(1, 'rgba(10,7,28,0.92)');
    rr(ctx, 8, C.BIN_TOP - 12, C.W - 16, C.BIN_H + 26, 26); ctx.fillStyle = base; ctx.fill();
    ctx.restore();
    const frame = ctx.createLinearGradient(0, C.BIN_TOP - 12, 0, C.BIN_TOP + C.BIN_H + 14);
    frame.addColorStop(0, 'rgba(244,248,255,0.85)'); frame.addColorStop(0.35, 'rgba(140,152,190,0.55)'); frame.addColorStop(0.7, 'rgba(70,80,120,0.5)'); frame.addColorStop(1, 'rgba(200,212,245,0.6)');
    ctx.strokeStyle = frame; ctx.lineWidth = 3; rr(ctx, 8, C.BIN_TOP - 12, C.W - 16, C.BIN_H + 26, 26); ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const bin = bins[i];
      if (!bin) continue;
      const fi = fruitInfo(bin.fruit);
      const x = C.BIN_LEFT + i * (C.BIN_W + C.BIN_GAP);
      const y = C.BIN_TOP;
      const w = C.BIN_W, h = C.BIN_H;
      const cx = x + w / 2, cy = y + h / 2;
      const fx = e.binFx[i] || { pulse: 0, tierUp: 0 };
      const scale = 1 + fx.pulse * 0.035 + fx.tierUp * 0.09;
      const targeted = hover === bin.fruit;
      const im = this.img(jellySrc(bin.fruit, bin.tier));

      ctx.save();
      ctx.translate(cx, cy); ctx.scale(scale, scale); ctx.translate(-cx, -cy);

      // jar glass body
      const jar = ctx.createLinearGradient(0, y, 0, y + h);
      jar.addColorStop(0, hsla(fi.color2, 0.22)); jar.addColorStop(0.55, hsla(fi.color, 0.20)); jar.addColorStop(1, hsla(fi.color, 0.36));
      rr(ctx, x, y, w, h, 28); ctx.fillStyle = jar; ctx.fill();

      // juice fill inside = the 3-pip progress (rises with count)
      if (bin.count > 0) {
        ctx.save(); rr(ctx, x + 4, y + 4, w - 8, h - 8, 25); ctx.clip();
        const fillH = (bin.count / 3) * (h - 10);
        const fy = y + h - 4 - fillH;
        const lg = ctx.createLinearGradient(0, fy, 0, y + h);
        lg.addColorStop(0, hsla(fi.color2, 0.55)); lg.addColorStop(1, hsla(fi.color, 0.65));
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.moveTo(x, y + h);
        ctx.lineTo(x, fy);
        for (let px = 0; px <= w; px += 16) {
          ctx.lineTo(x + px, fy + Math.sin(px * 0.07 + t * 3 + i * 1.7) * 4);
        }
        ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // chrome glass frame
      const rim = ctx.createLinearGradient(0, y, 0, y + h);
      rim.addColorStop(0, '#ffffff'); rim.addColorStop(0.25, '#aab7d9'); rim.addColorStop(0.5, '#5a658c'); rim.addColorStop(0.75, '#b9c4e4'); rim.addColorStop(1, '#6d789e');
      ctx.strokeStyle = targeted ? '#7FF3FF' : rim; ctx.lineWidth = targeted ? 5 : 3.5;
      if (targeted) { ctx.shadowColor = 'rgba(80,235,255,0.9)'; ctx.shadowBlur = 18; }
      rr(ctx, x, y, w, h, 28); ctx.stroke();
      ctx.shadowBlur = 0;
      // glass shine streak
      const shine = ctx.createLinearGradient(x, y, x + w, y + h);
      shine.addColorStop(0, 'rgba(255,255,255,0.42)'); shine.addColorStop(0.35, 'rgba(255,255,255,0.05)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = shine; rr(ctx, x + 6, y + 6, w - 12, 44, 20); ctx.fill();

      // the tier item
      if (im.__ok) {
        const bob = Math.sin(t * 2.4 + i * 1.2) * 3;
        const sz = 92;
        ctx.save(); ctx.translate(cx, cy - 14 + bob);
        if (fx.tierUp > 0) ctx.rotate(Math.sin(fx.tierUp * 9) * 0.08 * fx.tierUp);
        ctx.shadowColor = hsla(fi.color, 0.85); ctx.shadowBlur = 14 + fx.tierUp * 22;
        ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      }

      // tier badge (top-left)
      const tb = `Lv${bin.tier}`;
      ctx.save();
      ctx.font = '800 21px "Fredoka","Noto Sans KR",sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const tw = ctx.measureText(tb).width + 18;
      ctx.fillStyle = hsla(fi.color, 0.92);
      ctx.shadowColor = hsla(fi.color, 0.9); ctx.shadowBlur = 10;
      rr(ctx, x + 9, y + 9, tw, 27, 13); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(tb, x + 18, y + 23);
      ctx.restore();

      // progress pips
      for (let k = 0; k < 3; k++) {
        const px = cx - 26 + k * 26, py = y + h - 44;
        ctx.beginPath(); ctx.arc(px, py, 8.5, 0, 6.28);
        if (k < bin.count) { ctx.fillStyle = fi.color; ctx.shadowColor = fi.color; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.stroke(); }
        else { ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill(); ctx.strokeStyle = 'rgba(220,230,255,0.45)'; ctx.lineWidth = 2; ctx.stroke(); }
      }

      // fruit name
      ctx.font = '900 20px "Noto Sans KR","Fredoka",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(8,6,26,0.85)';
      const label = this.t('fruit_' + bin.fruit);
      ctx.strokeText(label, cx, y + h - 14);
      ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, cx, y + h - 14);

      ctx.restore();
    }

    // "drag me here" hint on the target jar while dragging a normal jelly
    if (hover) {
      const idx = bins.findIndex((b) => b.fruit === hover);
      if (idx >= 0) {
        const cx = C.BIN_LEFT + idx * (C.BIN_W + C.BIN_GAP) + C.BIN_W / 2;
        const ay = C.BIN_TOP - 30 - Math.abs(Math.sin(t * 6)) * 10;
        ctx.save(); ctx.fillStyle = '#7FF3FF'; ctx.strokeStyle = 'rgba(8,10,36,0.85)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(cx, ay + 20); ctx.lineTo(cx - 15, ay); ctx.lineTo(cx + 15, ay); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
      }
    }
    void hoverSpecial;
  }

  _drawParticles(ctx) {
    const e = this.engine;
    for (const p of e.particles) {
      const a = Math.max(0, Math.min(1, p.life / p.max));
      ctx.save();
      ctx.globalAlpha = a;
      if (p.shape === 'blob') {
        ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size, p.size * 0.78, Math.atan2(p.vy, p.vx), 0, 6.28); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        ctx.beginPath(); ctx.arc(p.x - p.size * 0.28, p.y - p.size * 0.3, p.size * 0.26, 0, 6.28); ctx.fill();
      } else if (p.shape === 'confetti') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        // 4-point sparkle
        ctx.translate(p.x, p.y); ctx.fillStyle = p.color;
        ctx.shadowColor = p.color; ctx.shadowBlur = 10;
        const s = p.size * (0.6 + a * 0.7);
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
          const ang = k * Math.PI / 2;
          ctx.lineTo(Math.cos(ang) * s, Math.sin(ang) * s);
          ctx.lineTo(Math.cos(ang + Math.PI / 4) * s * 0.36, Math.sin(ang + Math.PI / 4) * s * 0.36);
        }
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  _drawCoinFly(ctx) {
    const e = this.engine;
    for (const c of e.coinFly) {
      if (c.t < 0) continue;
      const k = Math.min(1, c.t);
      const e2 = easeOut(k);
      const x = (1 - e2) * (1 - e2) * c.x0 + 2 * (1 - e2) * e2 * c.cx + e2 * e2 * C.COIN_UI_X;
      const y = (1 - e2) * (1 - e2) * c.y0 + 2 * (1 - e2) * e2 * c.cy + e2 * e2 * C.COIN_UI_Y;
      const r = lerp(14, 8, k);
      ctx.save(); ctx.translate(x, y); ctx.rotate(c.spin + k * 8);
      ctx.shadowColor = 'rgba(255,210,63,0.9)'; ctx.shadowBlur = 10;
      const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
      g.addColorStop(0, '#fff8c4'); g.addColorStop(0.55, '#ffd23f'); g.addColorStop(1, '#c9860a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.82, r, 0, 0, 6.28); ctx.fill();
      ctx.strokeStyle = 'rgba(255,250,210,0.9)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, 0, r * 0.5, r * 0.66, 0, 0, 6.28); ctx.stroke();
      ctx.restore();
    }
  }

  _drawFloats(ctx) {
    const e = this.engine;
    for (const f of e.floats) {
      if (!f.size) continue;
      const a = Math.max(0, Math.min(1, f.life / (f.max * 0.6)));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = `${f.bold ? '900' : '800'} ${f.size}px "Fredoka","Noto Sans KR",sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(4, f.size * 0.2); ctx.strokeStyle = 'rgba(12,8,34,0.88)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  _drawFever(ctx, t) {
    const e = this.engine;
    ctx.save();
    // rotating rainbow light beams
    ctx.translate(360, 600);
    ctx.rotate(this.feverSpin);
    ctx.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 12; k++) {
      const a0 = (k / 12) * Math.PI * 2;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.arc(0, 0, 900, a0, a0 + 0.22); ctx.closePath();
      ctx.fillStyle = hsla(FEVER_COLS[k % FEVER_COLS.length], 0.10);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();

    // neon edge glow
    const eg = ctx.createLinearGradient(0, -this.oy, 0, C.H + this.oy);
    eg.addColorStop(0, 'rgba(255,62,165,0.30)'); eg.addColorStop(0.5, 'rgba(154,107,255,0.08)'); eg.addColorStop(1, 'rgba(55,230,255,0.30)');
    ctx.fillStyle = eg; ctx.fillRect(-this.ox, -this.oy, this.lw, this.lh);

    // random rainbow sparkles
    const seed = ((t * 3) | 0);
    for (let k = 0; k < 14; k++) {
      const rnd = Math.abs(Math.sin(seed * 12.9898 + k * 78.233) * 43758.5453) % 1;
      const rnd2 = Math.abs(Math.sin(seed * 4.898 + k * 12.233) * 23421.631) % 1;
      const x = rnd * C.W, y = 160 + rnd2 * 820;
      const ph = (t * 2 + k * 0.37) % 1;
      const s = 6 + rnd2 * 10;
      ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI) * 0.85; ctx.translate(x, y); ctx.rotate(t * 2 + k);
      ctx.fillStyle = FEVER_COLS[(k + seed) % FEVER_COLS.length]; ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 12;
      ctx.beginPath();
      for (let q = 0; q < 4; q++) { const ang = q * Math.PI / 2; ctx.lineTo(Math.cos(ang) * s, Math.sin(ang) * s); ctx.lineTo(Math.cos(ang + Math.PI / 4) * s * 0.34, Math.sin(ang + Math.PI / 4) * s * 0.34); }
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    void e;
  }
}
