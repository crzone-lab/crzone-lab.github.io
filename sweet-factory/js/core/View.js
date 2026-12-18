// FruitRabbit: Sweet Factory — Canvas 2D renderer (bright fruit-shop × fancy sweet shop, big cheer-leading FruitRabbits, glossy jelly trays)
import {
  C, STAGES, factoryInfo, stageFruits, fruitInfo, jellySrc, formatNum, crewMember, crewCount,
  rabbitSrc, mascotRabbits, fruitRabbit,
} from '../data/content.js?v=20261218f';

const PLANT = {
  packer: 'assets/plant/packer.webp',
};
const SPECIAL_ICON = { gold: 'assets/jelly/gold_jelly.webp', rainbow: 'assets/jelly/rainbow_jelly.webp' };
const FEVER_COLS = ['#FF3EA5', '#FFD23F', '#37E6FF', '#9A6BFF', '#4BE08F'];
const CREW_H = 208;       // staff FruitRabbit height (was 148 → ×1.40)
const FRUIT_RABBITS = ['strawberry', 'lemon', 'blueberry', 'watermelon', 'peach', 'pineapple'];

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
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}
function lerp(a, b, t) { return a + (b - a) * t; }
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function easeOutBack(t) { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }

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
    this.cheerT = 0;       // shared joyful jump timer for crew + mascots
    this.cheerDur = 1;
    this.pops = [];        // big rabbit pop-up celebrations (Lv3 merge, jackpot, fever)
    // full-bleed logical stage (set by UI.resize) + offset of the 720×1280 play scene inside it
    this.lw = canvas.width; this.lh = canvas.height; this.ox = 0; this.oy = 0;

    engine.on('expanded', () => {
      this.bgKey = engine.info().stage.bg;
      this.prevBgKey = engine.prevBg;
      this.bgFadeLocal = 1;
      this.jackpot = { text: '', t: 0 };
      this.cheer(1.3);
      for (const f of engine.sessionFruits()) for (let t = 1; t <= 3; t++) this.img(jellySrc(f, t));
      for (const f of engine.crewFiles()) this.img(rabbitSrc(f));
      this._preloadMascots();
      const mf = engine.mascotFiles();
      this.popRabbit(mf[0], 360, 420, 190, 1.15);
    });
    // new remix session (every start): swap in the rolled backdrop / fruit line / rabbit crew
    engine.on('session-start', () => {
      this.bgKey = engine.info().stage.bg;
      this.prevBgKey = engine.prevBg;
      this.bgFadeLocal = 1;
      this.jackpot = null;
      this.cheer(1.4);
      for (const f of engine.sessionFruits()) for (let t = 1; t <= 3; t++) this.img(jellySrc(f, t));
      for (const f of engine.crewFiles()) this.img(rabbitSrc(f));
      this._preloadMascots();
      const mf = engine.mascotFiles();
      this.popRabbit(mf[0], 360, 430, 190, 1.15);
      this.popRabbit(mf[1], 168, 590, 140, 1.0);
      this.popRabbit(mf[2], 552, 590, 140, 1.0);
    });
    // Sweet Challenge mini-event announcement
    engine.on('event-start', (d) => {
      const def = d.def || {};
      const col = d.type === 'goldRush' ? '#FFE066' : d.type === 'cheerParty' ? '#FF8FE0' : '#7FF3FF';
      engine.floats.push({ x: 360, y: 432, text: this.t(def.nameKey || ''), color: col, size: 42, life: 1.7, max: 1.7, vy: -18, bold: true });
      this.cheer(1.9);
      const mf = engine.mascotFiles();
      this.popRabbit(mf[0], 170, 560, 150, 1.05);
      this.popRabbit(mf[1], 360, 470, 192, 1.25);
      this.popRabbit(mf[2], 550, 560, 150, 1.05);
    });
    engine.on('jackpot', (d) => {
      engine.floats.push({ x: 360, y: 540, text: this.t('jackpot_banner'), color: '#FFE066', size: 46, life: 1.35, max: 1.35, vy: -26, bold: true });
      this.jackpot = { x: d.x, y: d.y, t: 1 };
      this.cheer(1.5);
      const bin = engine.save.bins[d.bin];
      const file = bin ? fruitRabbit(bin.fruit) : 'strawberry';
      this.popRabbit(file, 360, 540, 230, 1.35);
      const mf = engine.mascotFiles();
      this.popRabbit(mf[1], 180, 600, 150, 1.1);
      this.popRabbit(mf[2], 545, 600, 150, 1.1);
    });
    engine.on('merge', (d) => {
      const bin = engine.save.bins[d.bin];
      const fi = bin ? fruitInfo(bin.fruit) : fruitInfo('strawberry');
      engine.floats.push({ x: d.x + 26, y: d.y - 58, text: `${this.t('merge_label')} Lv${d.tier}`, color: fi.color2, size: 28, life: 0.95, max: 0.95, vy: -66 });
      this.cheer(d.tier >= 3 ? 1.2 : 0.8);
      if (d.tier >= 3) {
        const file = bin ? fruitRabbit(bin.fruit) : 'strawberry';
        this.popRabbit(file, d.x, d.y + 30, 150, 0.95);
      }
    });
    engine.on('fever', () => {
      engine.floats.push({ x: 360, y: 470, text: this.t('toast_fever'), color: '#FF8FE0', size: 44, life: 1.5, max: 1.5, vy: -18, bold: true });
      this.cheer(1.7);
      const mf = engine.mascotFiles();
      this.popRabbit(mf[0], 185, 560, 156, 1.05);
      this.popRabbit(mf[1], 360, 470, 196, 1.25);
      this.popRabbit(mf[2], 540, 560, 156, 1.05);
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
    for (const f of e.crewFiles()) this.img(rabbitSrc(f));
    this._preloadMascots();
    for (const f of FRUIT_RABBITS) this.img(rabbitSrc(f));
  }

  _preloadMascots() {
    for (const f of this.engine.mascotFiles()) this.img(rabbitSrc(f));
  }

  _preloadRest() {
    // background-load every other backdrop & the 51 rabbits a few at a time so expansions are instant
    const queue = [];
    for (const s of STAGES) if (s.bg !== this.bgKey) queue.push(`assets/bg/${s.bg}.webp`);
    for (let i = 0; i < 51; i++) queue.push(rabbitSrc(crewMember(i + 1, 0)));
    for (let i = 0; i < 51; i++) queue.push(rabbitSrc(crewMember(i + 1, 1)));
    let idx = 0;
    const step = () => {
      if (idx >= queue.length) return;
      this.img(queue[idx++]);
      setTimeout(step, 40);
    };
    setTimeout(step, 300);
  }

  // ---------- celebration helpers ----------
  cheer(sec) {
    if (this.cheerT <= 0 || sec >= this.cheerT) { this.cheerT = sec; this.cheerDur = sec; }
  }
  _cheerHop(delay) {
    if (this.cheerT <= 0) return 0;
    const k = 1 - this.cheerT / this.cheerDur;
    const local = Math.max(0, k - (delay || 0));
    const env = Math.min(1, this.cheerT / 0.3);
    return Math.abs(Math.sin(local * Math.PI * 5)) * 24 * env;
  }
  popRabbit(file, x, y, size, dur) {
    this.pops.push({ file, x, y, size: size || 180, dur: dur || 1.1, t: 0 });
    if (this.pops.length > 6) this.pops.shift();
  }
  _star(ctx, x, y, s, alpha, color) {
    if (alpha <= 0.02 || s <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(x, y);
    ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let k = 0; k < 4; k++) {
      const ang = k * Math.PI / 2;
      ctx.lineTo(Math.cos(ang) * s, Math.sin(ang) * s);
      ctx.lineTo(Math.cos(ang + Math.PI / 4) * s * 0.34, Math.sin(ang + Math.PI / 4) * s * 0.34);
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  _heartShape(ctx, s) {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.85);
    ctx.bezierCurveTo(-s * 1.15, s * 0.12, -s * 0.92, -s * 0.78, -s * 0.4, -s * 0.78);
    ctx.bezierCurveTo(-s * 0.12, -s * 0.78, 0, -s * 0.5, 0, -s * 0.32);
    ctx.bezierCurveTo(0, -s * 0.5, s * 0.12, -s * 0.78, s * 0.4, -s * 0.78);
    ctx.bezierCurveTo(s * 0.92, -s * 0.78, s * 1.15, s * 0.12, 0, s * 0.85);
    ctx.closePath();
  }
  _heart(ctx, x, y, s, alpha, color) {
    if (alpha <= 0.02 || s <= 0) return;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(x, y);
    ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 8;
    this._heartShape(ctx, s); ctx.fill();
    ctx.restore();
  }

  // =========================================================
  render(now) {
    const ctx = this.ctx;
    const e = this.engine;
    const t = e.t;
    const dt = this.lastNow ? Math.min(0.1, Math.max(0, (now - this.lastNow) / 1000)) : 0.016;
    this.feverSpin += 0.012;
    if (this.cheerT > 0) this.cheerT = Math.max(0, this.cheerT - dt);
    if (this.cheerT <= 0) this.cheerDur = 1;
    for (let i = this.pops.length - 1; i >= 0; i--) {
      this.pops[i].t += dt;
      if (this.pops[i].t >= this.pops[i].dur) this.pops.splice(i, 1);
    }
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

    // soft warm readability washes (top for HUD, bottom for the tray & dock) — light enough for the bright shop
    const gradTop = ctx.createLinearGradient(0, -OY, 0, 360);
    gradTop.addColorStop(0, 'rgba(82,30,72,0.52)'); gradTop.addColorStop(0.5, 'rgba(82,30,72,0.2)'); gradTop.addColorStop(1, 'rgba(82,30,72,0)');
    ctx.fillStyle = gradTop; ctx.fillRect(-OX, -OY, LW, 360 + OY);
    const gradBot = ctx.createLinearGradient(0, 820, 0, 1280 + OY);
    gradBot.addColorStop(0, 'rgba(82,30,72,0)'); gradBot.addColorStop(0.45, 'rgba(82,30,72,0.18)'); gradBot.addColorStop(1, 'rgba(64,22,58,0.42)');
    ctx.fillStyle = gradBot; ctx.fillRect(-OX, 820, LW, 460 + OY);

    // ---------- 2. sweet-shop air: bokeh, twinkles ----------
    this._drawShopDecor(ctx, t);

    // ---------- 3. shelf / corner mascot FruitRabbits (behind the crew row & belt) ----------
    this._drawMascots(ctx, t);

    // ---------- 4. crew mezzanine + big rabbits + packers ----------
    this._drawCrew(ctx, t);

    // ---------- 5. conveyor belt ----------
    this._drawBelt(ctx, t);

    // ---------- 6. belt jellies & flying jellies ----------
    this._drawJellies(ctx, t);

    // ---------- 7. sorting tray / fruit jars with rabbit badges ----------
    this._drawTray(ctx, t);

    // ---------- 8. effects ----------
    this._drawRabbitPops(ctx, t);
    this._drawParticles(ctx);
    this._drawCoinFly(ctx);
    this._drawFloats(ctx);

    // ---------- 9. fever / mini-event overlay / flash ----------
    if (e.event) this._drawEvent(ctx, t);
    if (e.feverT > 0) this._drawFever(ctx, t);
    if (e.flash > 0) { ctx.fillStyle = `rgba(255,252,244,${Math.min(0.72, e.flash)})`; ctx.fillRect(-OX - 30, -OY - 30, LW + 60, LH + 60); }

    ctx.restore();
    this.lastNow = now;
  }

  _drawBackdrop(ctx, t) {
    const e = this.engine;
    if (!this.bgKey) this.bgKey = e.info().stage.bg;
    const LW = this.lw, LH = this.lh;
    // object-fit: cover — scale the 720×1280 shop illustration so it fills the whole screen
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
    if (!cover(cur)) { ctx.fillStyle = '#ffeef5'; ctx.fillRect(0, 0, LW, LH); }

    // expansion crossfade: the old backdrop dissolves away
    const fade = this.bgFadeLocal > 0 ? this.bgFadeLocal : e.bgFade;
    if (fade > 0 && this.prevBgKey && this.prevBgKey !== this.bgKey) {
      cover(this.img('assets/bg/' + this.prevBgKey + '.webp'), Math.min(1, fade));
    }
    if (this.bgFadeLocal > 0) this.bgFadeLocal = Math.max(0, this.bgFadeLocal - 1 / 60);
    if (e.bgFade <= 0 && this.bgFadeLocal <= 0) this.prevBgKey = null;

    // gentle cream wash so foreground graphics pop without darkening the shop
    ctx.fillStyle = 'rgba(255,248,240,0.06)';
    ctx.fillRect(0, 0, LW, LH);
  }

  _drawShopDecor(ctx, t) {
    // soft pastel bokeh bubbles
    const cols = ['#FFD1E8', '#FFF0B8', '#CFF6FF', '#FFE0CC', '#E4D4FF'];
    for (let i = 0; i < 14; i++) {
      const rnd = Math.abs(Math.sin(i * 12.9898 + 4.1) * 43758.5453) % 1;
      const rnd2 = Math.abs(Math.sin(i * 78.233 + 1.7) * 23421.631) % 1;
      const x = 40 + rnd * (C.W - 80);
      const y = 160 + rnd2 * 840 + Math.sin(t * 0.5 + i) * 14;
      const r = 16 + rnd * 30;
      const a = 0.12 + 0.1 * Math.sin(t * 1.4 + i * 1.9);
      if (a <= 0.02) continue;
      const g = ctx.createRadialGradient(x, y, 1, x, y, r);
      g.addColorStop(0, hsla(cols[i % cols.length], 0.5));
      g.addColorStop(1, hsla(cols[i % cols.length], 0));
      ctx.save(); ctx.globalAlpha = Math.min(0.5, a * 2.2); ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill(); ctx.restore();
    }
    // twinkling 4-point stars
    for (let i = 0; i < 14; i++) {
      const rnd = Math.abs(Math.sin(i * 21.17 + 9.3) * 9173.21) % 1;
      const rnd2 = Math.abs(Math.sin(i * 5.77 + 3.3) * 5173.11) % 1;
      const x = 30 + rnd * (C.W - 60);
      const y = 170 + rnd2 * 830;
      const tw = 0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7);
      if (tw < 0.4) continue;
      this._star(ctx, x, y, 5 + rnd * 5, (tw - 0.4) * 1.3, i % 3 === 0 ? '#FFFFFF' : (i % 3 === 1 ? '#FFE066' : '#FFB3DE'));
    }
  }

  _drawMascots(ctx, t) {
    const e = this.engine;
    const files = e.mascotFiles();
    const spots = [
      { x: 66, y: 292, h: 122, shelf: true },   // top-left shelf
      { x: 654, y: 292, h: 122, shelf: true },  // top-right shelf
      { x: 54, y: 1004, h: 112, shelf: false }, // lower-left flank
      { x: 666, y: 1004, h: 112, shelf: false },// lower-right flank
      { x: 360, y: 1008, h: 112, shelf: false },// bottom counter, peeking below the tray
    ];
    for (let i = 0; i < spots.length; i++) {
      const sp = spots[i];
      const file = files[i % files.length];
      const im = this.img(rabbitSrc(file));
      const h = sp.h;
      const w = im.__ok ? (im.width / im.height) * h : h;
      const bob = Math.sin(t * 2.1 + i * 1.25) * 4.5;
      const hop = this._cheerHop(i * 0.06);
      const breathe = 1 + Math.sin(t * 2.7 + i * 1.4) * 0.035;
      const tilt = Math.sin(t * 1.7 + i * 0.9) * 0.05;

      // pastel wooden shelf plank under the two top-corner mascots
      if (sp.shelf) {
        const sw = Math.max(108, w * 1.04);
        const sx = sp.x - sw / 2, sy = sp.y - 1;
        const g = ctx.createLinearGradient(0, sy, 0, sy + 14);
        g.addColorStop(0, '#fff8fb'); g.addColorStop(0.4, '#ffd3e8'); g.addColorStop(1, '#ef8fbe');
        ctx.save(); ctx.shadowColor = 'rgba(150,60,110,0.25)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
        ctx.fillStyle = g; rr(ctx, sx, sy, sw, 13, 6.5); ctx.fill(); ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.5; rr(ctx, sx, sy, sw, 13, 6.5); ctx.stroke();
        ctx.fillStyle = 'rgba(233,120,170,0.75)';
        rr(ctx, sx + 12, sy + 13, 8, 12, 3); ctx.fill();
        rr(ctx, sx + sw - 20, sy + 13, 8, 12, 3); ctx.fill();
      }

      // ground shadow
      ctx.beginPath(); ctx.ellipse(sp.x, sp.y + 4, w * 0.3, 8, 0, 0, 6.28);
      ctx.fillStyle = 'rgba(140,56,104,0.22)'; ctx.fill();

      if (im.__ok) {
        ctx.save();
        ctx.translate(sp.x, sp.y - hop + bob * 0.3);
        ctx.rotate(tilt);
        ctx.scale(1 / Math.sqrt(breathe), breathe);
        ctx.shadowColor = 'rgba(255,120,180,0.35)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
        ctx.drawImage(im, -w / 2, -h, w, h);
        ctx.restore();
      }

      if (this.cheerT > 0) {
        const ca = Math.min(1, this.cheerT * 1.4);
        this._star(ctx, sp.x - w * 0.42, sp.y - h - 8 - hop, 9, ca, '#FFE066');
        this._star(ctx, sp.x + w * 0.4, sp.y - h * 0.55 - hop, 7, ca, '#7FF3FF');
        this._heart(ctx, sp.x + w * 0.12, sp.y - h - 16 - hop, 7, ca, '#FF6EB4');
      } else {
        const tw = 0.5 + 0.5 * Math.sin(t * 2.4 + i * 2.1);
        if (tw > 0.62) this._star(ctx, sp.x - w * 0.36, sp.y - h - 6, 6, (tw - 0.62) * 2.4, '#FFFFFF');
      }
    }
  }

  _drawCrew(ctx, t) {
    const e = this.engine;
    const files = e.crewFiles();
    const active = files.length;

    // pastel candy-shop shelf (mezzanine platform)
    const py = C.CREW_FEET_Y - 2;
    const g = ctx.createLinearGradient(0, py, 0, py + 26);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.3, '#ffe1f0'); g.addColorStop(0.65, '#ffa9d2'); g.addColorStop(1, '#e774ae');
    ctx.save(); ctx.shadowColor = 'rgba(150,60,110,0.3)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 5;
    ctx.fillStyle = g;
    rr(ctx, 10, py, 700, 24, 12); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; ctx.stroke();
    // pastel ribbon strip under the shelf
    const neon = ctx.createLinearGradient(30, 0, 690, 0);
    neon.addColorStop(0, '#FF7EC2'); neon.addColorStop(0.35, '#FFD23F'); neon.addColorStop(0.7, '#37E6FF'); neon.addColorStop(1, '#9A6BFF');
    ctx.save(); ctx.shadowColor = 'rgba(255,120,190,0.55)'; ctx.shadowBlur = 10;
    ctx.fillStyle = neon; rr(ctx, 34, py + 21, 652, 5, 2.5); ctx.fill(); ctx.restore();
    // tiny white pearls
    for (let k = 0; k < 12; k++) {
      ctx.beginPath(); ctx.arc(34 + k * 59, py + 11, 3.2, 0, 6.28);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
    }

    const packer = this.img(PLANT.packer);
    for (let i = 0; i < 4; i++) {
      const cx = C.CREW_X[i];
      const fx = e.crewFx[i] || 0;
      if (i < active) {
        // (packing machine is drawn in front of the rabbit below)
      } else {
        // empty station card (crew slot unlocks every 3 staff levels)
        ctx.save();
        ctx.shadowColor = 'rgba(150,60,110,0.25)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
        const pg = ctx.createLinearGradient(0, C.CREW_FEET_Y - 132, 0, C.CREW_FEET_Y - 8);
        pg.addColorStop(0, 'rgba(255,255,255,0.86)'); pg.addColorStop(1, 'rgba(255,214,238,0.88)');
        ctx.fillStyle = pg; rr(ctx, cx - 50, C.CREW_FEET_Y - 132, 100, 124, 20); ctx.fill();
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = 'rgba(255,95,162,0.85)'; ctx.lineWidth = 3;
        rr(ctx, cx - 50, C.CREW_FEET_Y - 132, 100, 124, 20); ctx.stroke();
        ctx.setLineDash([]);
        // padlock icon
        ctx.strokeStyle = 'rgba(214,140,20,0.95)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(cx, C.CREW_FEET_Y - 96, 14, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = 'rgba(255,196,66,0.98)'; rr(ctx, cx - 20, C.CREW_FEET_Y - 96, 40, 30, 7); ctx.fill();
        ctx.fillStyle = 'rgba(120,60,10,0.95)'; ctx.beginPath(); ctx.arc(cx, C.CREW_FEET_Y - 82, 4.5, 0, 6.28); ctx.fill();
        ctx.fillStyle = 'rgba(160,50,100,0.9)'; ctx.font = '800 20px "Fredoka","Noto Sans KR",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('+1', cx, C.CREW_FEET_Y - 30);
        ctx.restore();
      }
    }

    // big staff FruitRabbits (original artwork — never redrawn)
    for (let i = 0; i < active; i++) {
      const src = rabbitSrc(files[i]);
      const im = this.img(src);
      const cx = C.CREW_X[i];
      const fx = e.crewFx[i] || 0;
      const bob = Math.sin(t * 2.6 + i * 1.3) * 5;
      const breath = 1 + Math.sin(t * 3.2 + i * 1.7) * 0.03;
      const squash = fx > 0 ? Math.sin(fx * Math.PI) : 0;
      const hop = (fx > 0 ? Math.sin(fx * Math.PI) * 18 : 0) + this._cheerHop(i * 0.07);
      const h = CREW_H;
      const w = im.__ok ? (im.width / im.height) * h : 170;
      // shadow on the shelf
      ctx.beginPath(); ctx.ellipse(cx - 6, C.CREW_FEET_Y + 6, w * 0.3, 10, 0, 0, 6.28);
      ctx.fillStyle = 'rgba(140,56,104,0.28)'; ctx.fill();
      if (im.__ok) {
        ctx.save();
        ctx.translate(cx - 6, C.CREW_FEET_Y + bob * 0.25 - hop);
        ctx.rotate(Math.sin(t * 1.9 + i * 1.1) * 0.025);
        ctx.scale((1 - (breath - 1) * 0.7) * (1 + squash * 0.05), breath * (1 - squash * 0.05));
        // soft candy glow behind the staff rabbit
        ctx.shadowColor = fx > 0 ? 'rgba(255,196,60,0.75)' : (this.cheerT > 0 ? 'rgba(255,95,162,0.7)' : 'rgba(255,150,200,0.42)');
        ctx.shadowBlur = fx > 0 ? 22 : (this.cheerT > 0 ? 24 : 14);
        ctx.drawImage(im, -w / 2, -h + 4, w, h);
        ctx.restore();
      }
      // little sparkle lamp above each staff rabbit + hearts/stars drifting up
      const ly = C.CREW_FEET_Y - h - 8 - hop;
      const lamp = ctx.createRadialGradient(cx - 6, ly, 1, cx - 6, ly, 16);
      lamp.addColorStop(0, (fx > 0 || this.cheerT > 0) ? 'rgba(255,236,150,0.95)' : 'rgba(255,170,215,0.75)'); lamp.addColorStop(1, 'rgba(255,170,215,0)');
      ctx.fillStyle = lamp; ctx.beginPath(); ctx.arc(cx - 6, ly, 16 + fx * 6 + this.cheerT * 5, 0, 6.28); ctx.fill();

      for (let k = 0; k < 2; k++) {
        const ph = ((t * 0.3 + i * 0.29 + k * 0.5) % 1);
        const a = Math.sin(ph * Math.PI);
        if (a < 0.12) continue;
        const px = cx - 6 + Math.sin((t + i) * 1.7 + k * 2.2) * 40;
        const py = C.CREW_FEET_Y - h - 4 - ph * 56 - hop;
        if ((i + k) % 2 === 0) this._heart(ctx, px, py, 7 + k * 2, a * 0.9, k === 0 ? '#FF6EB4' : '#FF9ED0');
        else this._star(ctx, px, py, 7 + k * 2, a * 0.95, k === 0 ? '#FFE066' : '#FFFFFF');
      }
    }

    // packing machine at each staff rabbit's feet (auto-pack cue, bounces while packing)
    if (packer.__ok) {
      for (let i = 0; i < active; i++) {
        const cx = C.CREW_X[i];
        const fx = e.crewFx[i] || 0;
        const bounce = fx > 0 ? Math.sin(fx * Math.PI) * 8 : 0;
        const hop = this._cheerHop(i * 0.07);
        ctx.save();
        ctx.translate(cx + 80, C.CREW_FEET_Y - 24 - bounce * 0.4 - hop * 0.4);
        ctx.rotate(fx > 0 ? Math.sin(fx * 22) * 0.05 : 0);
        ctx.shadowColor = 'rgba(120,50,90,0.3)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
        ctx.drawImage(packer, -24, -26, 48, 52);
        ctx.restore();
      }
    }
  }

  _drawBelt(ctx, t) {
    const e = this.engine;
    const x0 = -30, w = 780;
    const top = 544, h = 152;

    // candy-cream housing
    const body = ctx.createLinearGradient(0, top, 0, top + h);
    body.addColorStop(0, '#ffffff'); body.addColorStop(0.12, '#ffe9f4'); body.addColorStop(0.28, '#ffbcdd'); body.addColorStop(0.55, '#f58ec0'); body.addColorStop(0.85, '#ffc6e3'); body.addColorStop(1, '#d96ba6');
    ctx.save();
    ctx.shadowColor = 'rgba(140,56,104,0.35)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    rr(ctx, x0, top, w, h, 26); ctx.fillStyle = body; ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.5; rr(ctx, x0, top, w, h, 26); ctx.stroke();

    // belt band (pastel ribbed, moving stripes)
    const bandTop = C.BELT_TOP, bandH = C.BELT_BOT - C.BELT_TOP;
    ctx.save();
    rr(ctx, x0 + 8, bandTop, w - 16, bandH, 12); ctx.clip();
    const band = ctx.createLinearGradient(0, bandTop, 0, bandTop + bandH);
    band.addColorStop(0, '#ffe6f2'); band.addColorStop(0.5, '#ffc4df'); band.addColorStop(1, '#ff9fc9');
    ctx.fillStyle = band; ctx.fillRect(x0, bandTop, w, bandH);
    const off = this.beltOffset % 62;
    for (let x = -140 + off; x < 800; x += 62) {
      ctx.beginPath();
      ctx.moveTo(x, bandTop); ctx.lineTo(x + 26, bandTop); ctx.lineTo(x + 6, bandTop + bandH); ctx.lineTo(x - 20, bandTop + bandH); ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.42)'; ctx.fill();
    }
    // glowing guide rails on the belt
    ctx.fillStyle = 'rgba(55,230,255,0.8)'; ctx.fillRect(x0, bandTop + 6, w, 2.5);
    ctx.fillStyle = 'rgba(255,62,165,0.65)'; ctx.fillRect(x0, bandTop + bandH - 8, w, 2.5);
    ctx.restore();

    // rainbow top edge
    const neon = ctx.createLinearGradient(0, 0, C.W, 0);
    neon.addColorStop(0, '#FF3EA5'); neon.addColorStop(0.5, '#FFD23F'); neon.addColorStop(1, '#37E6FF');
    ctx.save(); ctx.shadowColor = 'rgba(255,120,190,0.65)'; ctx.shadowBlur = 10;
    ctx.fillStyle = neon; rr(ctx, 14, bandTop - 5, C.W - 28, 4, 2); ctx.fill(); ctx.restore();

    // rollers
    const rollerY = C.BELT_BOT + 14;
    for (let k = 0; k < 11; k++) {
      const rx = 8 + k * 68;
      const ang = this.beltOffset / 15;
      ctx.save(); ctx.translate(rx, rollerY);
      const rg = ctx.createRadialGradient(-4, -5, 1, 0, 0, 17);
      rg.addColorStop(0, '#ffffff'); rg.addColorStop(0.45, '#ffd3e8'); rg.addColorStop(0.8, '#ef8cbc'); rg.addColorStop(1, '#c2568f');
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 16, 0, 6.28); ctx.fill();
      ctx.rotate(ang);
      ctx.strokeStyle = 'rgba(180,70,130,0.8)'; ctx.lineWidth = 3;
      for (let s = 0; s < 3; s++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(s * 2.094) * 11, Math.sin(s * 2.094) * 11); ctx.stroke(); }
      ctx.beginPath(); ctx.arc(0, 0, 4, 0, 6.28); ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.restore();
    }

    // right-side packing gate (aqua ribbon frame the jellies pass toward)
    ctx.save();
    ctx.shadowColor = 'rgba(55,230,255,0.85)'; ctx.shadowBlur = 14;
    ctx.fillStyle = 'rgba(55,230,255,0.9)'; rr(ctx, 696, 548, 9, 120, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,62,165,0.85)'; rr(ctx, 712, 548, 5, 120, 2.5); ctx.fill();
    ctx.restore();

    // left entry chute (frosted glass)
    ctx.save();
    const chute = ctx.createLinearGradient(0, 560, 0, 660);
    chute.addColorStop(0, 'rgba(255,255,255,0.72)'); chute.addColorStop(1, 'rgba(255,190,225,0.3)');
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
          ctx.fillStyle = 'rgba(130,44,96,0.35)'; ctx.fill();
        } else {
          // drag glow & drop line
          ctx.beginPath(); ctx.ellipse(j.x, j.y + size * 0.45, size * 0.36, 10, 0, 0, 6.28);
          ctx.fillStyle = 'rgba(55,230,255,0.35)'; ctx.fill();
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
          ctx.shadowColor = 'rgba(120,230,255,0.85)'; ctx.shadowBlur = 14 + Math.sin(t * 5) * 5;
        } else {
          ctx.shadowColor = 'rgba(160,60,110,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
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
          ctx.save(); ctx.fillStyle = '#37E6FF'; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 4;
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
        ctx.shadowColor = 'rgba(255,120,180,0.5)'; ctx.shadowBlur = 12;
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

    // frosted candy-glass tray panel
    ctx.save();
    ctx.shadowColor = 'rgba(140,56,104,0.32)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 6;
    const base = ctx.createLinearGradient(0, C.BIN_TOP - 12, 0, C.BIN_TOP + C.BIN_H + 14);
    base.addColorStop(0, 'rgba(255,252,254,0.9)'); base.addColorStop(1, 'rgba(255,226,242,0.92)');
    rr(ctx, 8, C.BIN_TOP - 12, C.W - 16, C.BIN_H + 26, 26); ctx.fillStyle = base; ctx.fill();
    ctx.restore();
    const frame = ctx.createLinearGradient(0, C.BIN_TOP - 12, 0, C.BIN_TOP + C.BIN_H + 14);
    frame.addColorStop(0, '#ffffff'); frame.addColorStop(0.35, '#ffd9ec'); frame.addColorStop(0.7, '#ff9ecb'); frame.addColorStop(1, '#fff2c8');
    ctx.strokeStyle = frame; ctx.lineWidth = 4; rr(ctx, 8, C.BIN_TOP - 12, C.W - 16, C.BIN_H + 26, 26); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5; rr(ctx, 12, C.BIN_TOP - 8, C.W - 24, C.BIN_H + 18, 22); ctx.stroke();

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
      jar.addColorStop(0, hsla(fi.color2, 0.4)); jar.addColorStop(0.55, hsla(fi.color, 0.26)); jar.addColorStop(1, hsla(fi.color, 0.42));
      rr(ctx, x, y, w, h, 28); ctx.fillStyle = jar; ctx.fill();

      // juice fill inside = the 3-pip progress (rises with count)
      if (bin.count > 0) {
        ctx.save(); rr(ctx, x + 4, y + 4, w - 8, h - 8, 25); ctx.clip();
        const fillH = (bin.count / 3) * (h - 10);
        const fy = y + h - 4 - fillH;
        const lg = ctx.createLinearGradient(0, fy, 0, y + h);
        lg.addColorStop(0, hsla(fi.color2, 0.7)); lg.addColorStop(1, hsla(fi.color, 0.78));
        ctx.fillStyle = lg;
        ctx.beginPath(); ctx.moveTo(x, y + h);
        ctx.lineTo(x, fy);
        for (let px = 0; px <= w; px += 16) {
          ctx.lineTo(x + px, fy + Math.sin(px * 0.07 + t * 3 + i * 1.7) * 4);
        }
        ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
        ctx.restore();
      }

      // pearl glass frame
      const rim = ctx.createLinearGradient(0, y, 0, y + h);
      rim.addColorStop(0, '#ffffff'); rim.addColorStop(0.3, '#ffd6e9'); rim.addColorStop(0.55, '#ffffff'); rim.addColorStop(0.8, '#ffb5d8'); rim.addColorStop(1, '#ffffff');
      ctx.strokeStyle = targeted ? '#37E6FF' : rim; ctx.lineWidth = targeted ? 5 : 3.5;
      if (targeted) { ctx.shadowColor = 'rgba(80,235,255,0.9)'; ctx.shadowBlur = 18; }
      rr(ctx, x, y, w, h, 28); ctx.stroke();
      ctx.shadowBlur = 0;
      // glass shine streak
      const shine = ctx.createLinearGradient(x, y, x + w, y + h);
      shine.addColorStop(0, 'rgba(255,255,255,0.7)'); shine.addColorStop(0.35, 'rgba(255,255,255,0.12)'); shine.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = shine; rr(ctx, x + 6, y + 6, w - 12, 40, 18); ctx.fill();

      // the tier item
      if (im.__ok) {
        const bob = Math.sin(t * 2.4 + i * 1.2) * 3;
        const sz = 88;
        ctx.save(); ctx.translate(cx - 4, cy - 10 + bob);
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
      ctx.fillStyle = hsla(fi.color, 0.95);
      ctx.shadowColor = hsla(fi.color, 0.9); ctx.shadowBlur = 10;
      rr(ctx, x + 8, y + 8, tw, 27, 13); ctx.fill();
      ctx.shadowBlur = 0; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(tb, x + 17, y + 22);
      ctx.restore();

      // ---- fruit-rabbit mini mascot badge (original artwork, top-right of each jar) ----
      const rbIm = this.img(rabbitSrc(fruitRabbit(bin.fruit)));
      const br = 30 + fx.pulse * 2.5;
      const bx = x + w - 31, by = y + 21;
      ctx.save();
      ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.28);
      ctx.fillStyle = '#FFFFFF'; ctx.shadowColor = hsla(fi.color, 0.85); ctx.shadowBlur = 10 + fx.pulse * 10; ctx.fill();
      ctx.shadowBlur = 0;
      ctx.beginPath(); ctx.arc(bx, by, br - 3.5, 0, 6.28);
      ctx.fillStyle = hsla(fi.color2, 0.98); ctx.fill();
      if (rbIm.__ok) {
        ctx.save();
        ctx.beginPath(); ctx.arc(bx, by, br - 3.5, 0, 6.28); ctx.clip();
        const rh = br * 1.86;
        const rw = (rbIm.width / rbIm.height) * rh;
        ctx.drawImage(rbIm, bx - rw / 2, by - rh / 2 + 2.5, rw, rh);
        ctx.restore();
      }
      ctx.beginPath(); ctx.arc(bx, by, br, 0, 6.28);
      ctx.lineWidth = 2.5; ctx.strokeStyle = hsla(fi.color, 0.95); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, by, br - 3, 0, 6.28);
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.stroke();
      ctx.restore();

      // progress pips
      for (let k = 0; k < 3; k++) {
        const px = cx - 26 + k * 26, py = y + h - 44;
        ctx.beginPath(); ctx.arc(px, py, 8.5, 0, 6.28);
        if (k < bin.count) { ctx.fillStyle = fi.color; ctx.shadowColor = fi.color; ctx.shadowBlur = 10; ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2; ctx.stroke(); }
        else { ctx.fillStyle = 'rgba(170,90,140,0.16)'; ctx.fill(); ctx.strokeStyle = 'rgba(160,80,130,0.5)'; ctx.lineWidth = 2; ctx.stroke(); }
      }

      // fruit name
      ctx.font = '900 20px "Noto Sans KR","Fredoka",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(110,34,86,0.9)';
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
        ctx.save(); ctx.fillStyle = '#37E6FF'; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 4;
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
      } else if (p.shape === 'heart') {
        ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 8;
        const s = p.size * (0.7 + a * 0.45);
        this._heartShape(ctx, s); ctx.fill();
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
      ctx.lineWidth = Math.max(5, f.size * 0.22); ctx.strokeStyle = 'rgba(96,28,76,0.92)';
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
      ctx.restore();
    }
  }

  // big bouncing FruitRabbit pop-up (Lv3 merge / jackpot / fever / new factory)
  _drawRabbitPops(ctx, t) {
    for (const p of this.pops) {
      const k = Math.min(1, p.t / p.dur);
      const im = this.img(rabbitSrc(p.file));
      if (!im.__ok) continue;
      const inK = Math.min(1, k / 0.32);
      const sc = easeOutBack(inK) * (k > 0.72 ? 1 + (k - 0.72) * 0.5 : 1);
      const alpha = k > 0.78 ? Math.max(0, (1 - k) / 0.22) : 1;
      const x = p.x + Math.sin(k * Math.PI * 2) * 10;
      const y = p.y - Math.sin(k * Math.PI) * 48;
      const h = p.size * sc;
      const w = (im.width / im.height) * h;
      ctx.save();
      ctx.globalAlpha = alpha;
      // warm glow disc behind the popping rabbit
      const g = ctx.createRadialGradient(x, y - h * 0.5, 4, x, y - h * 0.5, h * 0.9);
      g.addColorStop(0, 'rgba(255,250,214,0.9)'); g.addColorStop(0.55, 'rgba(255,180,226,0.4)'); g.addColorStop(1, 'rgba(255,180,226,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - h * 0.5, h * 0.92, 0, 6.28); ctx.fill();
      ctx.translate(x, y);
      ctx.rotate(Math.sin(k * Math.PI * 4) * 0.1 * (1 - k));
      ctx.shadowColor = 'rgba(255,110,180,0.55)'; ctx.shadowBlur = 20;
      ctx.drawImage(im, -w / 2, -h, w, h);
      ctx.restore();
      // circling sparkles
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 + k * 2.4;
        const rad = h * (0.5 + 0.26 * inK);
        this._star(ctx, x + Math.cos(a) * rad, y - h * 0.5 + Math.sin(a) * rad, 8 + (i % 2) * 3,
          alpha * (0.55 + 0.45 * Math.sin(k * Math.PI)), i % 2 ? '#FFE066' : '#FFFFFF');
      }
    }
  }

  _drawEvent(ctx, t) {
    const e = this.engine;
    if (!e.event) return;
    const type = e.event.type;
    const pulse = 0.5 + 0.5 * Math.sin(t * 5.5);
    ctx.save();
    if (type === 'goldRush') {
      // warm golden edge glow + drifting gold sparkles
      const g = ctx.createRadialGradient(360, 610, 160, 360, 610, 760);
      g.addColorStop(0, 'rgba(255,214,90,0)');
      g.addColorStop(0.72, `rgba(255,214,90,${0.06 + pulse * 0.05})`);
      g.addColorStop(1, `rgba(255,196,40,${0.24 + pulse * 0.08})`);
      ctx.fillStyle = g; ctx.fillRect(-this.ox, -this.oy, this.lw, this.lh);
      for (let i = 0; i < 18; i++) {
        const ph = (t * (0.35 + (i % 5) * 0.05) + i * 0.173) % 1;
        const x = 30 + ((i * 97.3) % 660) + Math.sin(t * 2 + i) * 10;
        const y = 560 + ph * 420;
        this._star(ctx, x, y, 7 + (i % 3) * 3, Math.sin(ph * Math.PI) * 0.95, i % 3 === 0 ? '#FFFFFF' : '#FFE066');
      }
    } else if (type === 'cheerParty') {
      // pink cheer glow + rising hearts
      const g = ctx.createLinearGradient(0, -this.oy, 0, this.lh);
      g.addColorStop(0, `rgba(255,110,190,${0.10 + pulse * 0.05})`);
      g.addColorStop(0.5, 'rgba(255,110,190,0.02)');
      g.addColorStop(1, `rgba(255,110,190,${0.12 + pulse * 0.05})`);
      ctx.fillStyle = g; ctx.fillRect(-this.ox, -this.oy, this.lw, this.lh + this.oy);
      for (let i = 0; i < 16; i++) {
        const ph = (t * 0.32 + i * 0.137) % 1;
        const x = 40 + ((i * 89.7) % 640) + Math.sin(t * 1.8 + i * 1.3) * 22;
        const y = 620 - ph * 470;
        this._heart(ctx, x, y, 7 + (i % 3) * 2.5, Math.sin(ph * Math.PI) * 0.9, i % 2 ? '#FF8FD0' : '#FFE066');
      }
    } else if (type === 'expressOrder') {
      // cyan express streaks racing along the belt
      ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const ph = (t * (0.9 + (i % 4) * 0.12) + i * 0.083) % 1;
        const y = 560 + ((i * 37) % 110);
        const x = -80 + ph * 900;
        const len = 70 + (i % 4) * 26;
        ctx.strokeStyle = `rgba(127,243,255,${0.55 * Math.sin(ph * Math.PI)})`;
        ctx.lineWidth = 5;
        ctx.shadowColor = '#37E6FF'; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
      }
      const g = ctx.createLinearGradient(0, -this.oy, 0, this.lh);
      g.addColorStop(0, `rgba(55,230,255,${0.08 + pulse * 0.04})`);
      g.addColorStop(1, `rgba(55,230,255,${0.14 + pulse * 0.05})`);
      ctx.fillStyle = g; ctx.fillRect(-this.ox, -this.oy, this.lw, this.lh + this.oy);
    }
    ctx.restore();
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
      ctx.fillStyle = hsla(FEVER_COLS[k % FEVER_COLS.length], 0.13);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.restore();

    // rainbow edge glow
    const eg = ctx.createLinearGradient(0, -this.oy, 0, C.H + this.oy);
    eg.addColorStop(0, 'rgba(255,62,165,0.26)'); eg.addColorStop(0.5, 'rgba(154,107,255,0.06)'); eg.addColorStop(1, 'rgba(55,230,255,0.26)');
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
