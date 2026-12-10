// FruitRabbit: Terra Farm — 캔버스 렌더 (720×1280)
import { W, H, LOCK_Y, CELL, KIND } from './burrow.js';
import { CONTENT } from '../data/content.js';
import { fruitName, FRUIT_BY_FILE } from './game.js';

const SOIL_RGB = {
  humus: [122, 90, 58], sand: [201, 169, 106], loam: [138, 91, 60], clay: [110, 74, 52],
  sandstone: [185, 142, 92], rootmat: [94, 122, 69], honeycomb: [199, 154, 46],
  silt: [154, 139, 106], amethyst_soil: [123, 95, 168], limestone: [200, 195, 176],
  amber: [201, 130, 46], crystal: [127, 199, 217], core: [59, 62, 107],
};

const FLUID_RGB = {
  [KIND.WATER]: [64, 146, 232],
  [KIND.HONEY]: [232, 172, 44],
  [KIND.SODA]: [244, 146, 214],
  [KIND.ACID]: [156, 226, 74],
  [KIND.LAVA]: [252, 96, 36],
};

const IMG = {};
function loadImg(key, src) {
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => { IMG[key] = im; };
  im.onerror = () => { IMG[key] = null; };
  im.src = src;
  return im;
}

export function preloadAssets() {
  for (let i = 1; i <= 10; i++) loadImg('strata' + i, `assets/bg/strata_${i}.webp`);
  loadImg('greenhouse', 'assets/bg/greenhouse.webp');
  loadImg('waterwheel', 'assets/gimmick/waterwheel.webp');
  loadImg('mole', 'assets/gimmick/mole.webp');
  loadImg('mite', 'assets/gimmick/mite.webp');
  loadImg('mirror', 'assets/gimmick/mirror.webp');
  loadImg('lava', 'assets/gimmick/lava_pool.webp');
  loadImg('acid', 'assets/gimmick/acid_pool.webp');
  loadImg('honey', 'assets/gimmick/honey_pool.webp');
  loadImg('soda', 'assets/gimmick/soda_pool.webp');
  loadImg('gate', 'assets/gimmick/gate.webp');
  loadImg('seed_sleep', 'assets/seed/seed_sleep.webp');
  loadImg('seed_sprout', 'assets/seed/seed_sprout.webp');
  loadImg('seed_bud', 'assets/seed/seed_bud.webp');
  loadImg('seed_frozen', 'assets/seed/seed_frozen.webp');
  loadImg('seed_poof', 'assets/seed/seed_poof.webp');
  loadImg('logo', 'assets/store/logo.webp');
  loadImg('icon', 'assets/store/icon.webp');
  for (const f of CONTENT.fruits) {
    loadImg('rabbit:' + f.file, `assets/rabbits/${encodeURIComponent(f.file)}.webp`);
  }
}

function rabbitImg(file) { return IMG['rabbit:' + file] || null; }

function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) ^ 0x5bf03635;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) & 0xffff) / 0xffff;
}

export class View {
  constructor(canvas, game) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.game = game;
    this.off = document.createElement('canvas');
    this.off.width = W;
    this.off.height = H;
    this.octx = this.off.getContext('2d');
    this.img = this.octx.createImageData(W, H);
    this.particles = [];
    this.flyers = [];
    this.lastSeedState = new Map();
    this.dpr = 1;
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.setupStage();
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.dpr = dpr;
    this.cv.width = 720 * dpr;
    this.cv.height = 1280 * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.gradCache = null;
  }

  setupStage() { this.cache = {}; }

  addDust(gx, gy, n = 6, rock = 0) {
    for (let i = 0; i < n; i++) {
      this.particles.push({
        x: gx + (Math.random() - 0.5) * 16,
        y: gy + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 60,
        vy: -Math.random() * 70 - 10,
        life: 0.35 + Math.random() * 0.3,
        t: 0,
        r: 1.6 + Math.random() * 2.4,
        c: rock ? '178,170,158' : '150,116,84',
      });
    }
  }

  addSplash(gx, gy) {
    for (let i = 0; i < 3; i++) {
      this.particles.push({ x: gx, y: gy, vx: (Math.random() - 0.5) * 70, vy: -Math.random() * 80, life: 0.4, t: 0, r: 2, c: '120,190,255' });
    }
  }

  soilColor(chapter) {
    const ch = CONTENT.chapters[Math.max(0, Math.min(9, chapter - 1))];
    const base = SOIL_RGB[ch.soil] || SOIL_RGB.humus;
    return base;
  }

  // ─────────────────────────────────────────── 매 프레임
  render(now) {
    const ctx = this.ctx;
    const t = now / 1000;
    ctx.clearRect(0, 0, 720, 1280);
    this.drawUndergroundBg();
    this.drawGreenhouse(t);
    const st = this.game.stage;
    if (st) {
      this.paintGrid(st);
      this.drawPools(st, t);
      this.drawSource(st, t);
      this.drawSeeds(st, t);
      this.drawCreatures(st, t);
      this.drawWheel(st, t);
    }
    this.drawParticles();
    this.drawFlyers(now);
    this.drawGroundLine();
  }

  drawUndergroundBg() {
    const ctx = this.ctx;
    const ch = this.game.stage ? this.game.stage.level.ch : 1;
    const base = this.soilColor(ch);
    const g = ctx.createLinearGradient(0, 320, 0, 1184);
    g.addColorStop(0, `rgb(${Math.round(base[0] * 0.22)},${Math.round(base[1] * 0.2)},${Math.round(base[2] * 0.2)})`);
    g.addColorStop(1, 'rgb(18,14,20)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 320, 720, 864);
  }

  // ─────────────────────────────────────────── 지상 온실
  drawGreenhouse(t) {
    const ctx = this.ctx;
    const game = this.game;
    const y0 = 96, y1 = 320;
    const gh = IMG.greenhouse;
    if (gh) {
      const ih = gh.naturalHeight || 640, iw = gh.naturalWidth || 1440;
      const sc = Math.max(720 / iw, (y1 - y0) / ih);
      const dw = iw * sc, dh = ih * sc;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, y0, 720, y1 - y0); ctx.clip();
      ctx.drawImage(gh, (720 - dw) / 2, y0 + (y1 - y0 - dh) / 2, dw, dh);
      ctx.fillStyle = 'rgba(255,248,232,0.18)';
      ctx.fillRect(0, y0, 720, y1 - y0);
      ctx.restore();
    } else {
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, '#DFF3EC');
      g.addColorStop(0.55, '#EAF6DC');
      g.addColorStop(1, '#D9E9B8');
      ctx.fillStyle = g;
      ctx.fillRect(0, y0, 720, y1 - y0);
      // 해
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#FFE9A1';
      ctx.beginPath(); ctx.arc(628, 138, 26, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.25;
      ctx.beginPath(); ctx.arc(628, 138, 44, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // 유리 온실 프레임
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(24, y1 - 18);
      ctx.lineTo(96, y0 + 8);
      ctx.lineTo(624, y0 + 8);
      ctx.lineTo(696, y1 - 18);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 3;
      for (let i = 0; i <= 6; i++) {
        const x = 60 + i * 100;
        ctx.beginPath(); ctx.moveTo(x, y0 + 10); ctx.lineTo(x + (x - 360) * 0.09, y1 - 20); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(30, y0 + 90); ctx.lineTo(690, y0 + 90); ctx.stroke();
      // 화분
      ctx.fillStyle = 'rgba(120,160,110,0.35)';
      for (let i = 0; i < 10; i++) {
        const x = 46 + i * 70;
        ctx.beginPath(); ctx.ellipse(x, y1 - 26, 24, 9, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
    // 입주 토끼
    const species = game.save.species;
    const slots = Math.max(1, game.residentRabbits());
    const shown = Math.min(6, species.length, slots);
    const t2 = t;
    for (let i = 0; i < shown; i++) {
      const file = species[i];
      const im = rabbitImg(file);
      const baseX = 96 + (i + 0.5) * (520 / shown);
      const x = baseX + Math.sin(t2 * 0.55 + i * 1.7) * 26;
      const y = 240 + Math.sin(t2 * 1.6 + i) * 3;
      const size = 58;
      ctx.save();
      ctx.globalAlpha = 0.18;
      ctx.fillStyle = '#2C3A22';
      ctx.beginPath(); ctx.ellipse(x, y + size * 0.42, size * 0.34, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      if (im) {
        ctx.drawImage(im, x - size / 2, y - size / 2, size, size);
      } else {
        this.fallbackRabbit(x, y, size);
      }
    }
    if (species.length > shown) {
      ctx.fillStyle = 'rgba(74,63,58,0.75)';
      ctx.font = '700 20px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('+' + (species.length - shown), 690, 300);
    }
    // 과즙 탱크
    const gx = 648, gy = 108, gw = 54, gh2 = 88;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    this.roundRect(ctx, gx, gy, gw, gh2, 12); ctx.fill();
    const pct = Math.min(1, (game.save.juice % 500) / 500);
    ctx.fillStyle = 'rgba(255,176,64,0.85)';
    this.roundRect(ctx, gx + 5, gy + gh2 - 6 - (gh2 - 12) * (0.18 + pct * 0.82), gw - 10, (gh2 - 12) * (0.18 + pct * 0.82), 8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 3;
    this.roundRect(ctx, gx, gy, gw, gh2, 12); ctx.stroke();
    ctx.fillStyle = '#8A5B2A';
    ctx.font = '800 16px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('💧', gx + gw / 2, gy + 22);
    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  drawGroundLine() {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(58,42,30,0.35)';
    ctx.fillRect(0, 314, 720, 6);
    ctx.fillStyle = '#7FB35A';
    ctx.beginPath();
    ctx.moveTo(0, 320);
    for (let x = 0; x <= 720; x += 24) {
      ctx.lineTo(x, 314 + Math.sin(x * 0.08) * 2.5);
    }
    ctx.lineTo(720, 320);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // ─────────────────────────────────────────── 지하 격자
  paintGrid(st) {
    const b = st.burrow;
    const data = this.img.data;
    const base = this.soilColor(st.level.ch);
    const bandMul = (y) => 0.86 + 0.2 * ((Math.sin(y * 0.22) + 1) / 2);
    for (let y = 0; y < LOCK_Y; y++) {
      const rowBand = bandMul(y);
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const p = i * 4;
        if (b.solid[i]) {
          const n = hash(x, y);
          let r, g, bl;
          if (b.rock[i]) {
            const s = b.rock[i] === 2 ? 0.62 : 0.78;
            r = 118 * s; g = 112 * s; bl = 116 * s;
          } else {
            const shade = (0.82 + n * 0.3) * rowBand;
            r = base[0] * shade; g = base[1] * shade; bl = base[2] * shade;
          }
          // 깎인 단면 음영
          const up = y > 0 ? b.solid[i - W] : 1;
          const dn = y < H - 1 ? b.solid[i + W] : 1;
          const lf = x > 0 ? b.solid[i - 1] : 1;
          const rt = x < W - 1 ? b.solid[i + 1] : 1;
          if (!up) { r *= 1.28; g *= 1.28; bl *= 1.26; }
          if (!dn) { r *= 0.72; g *= 0.72; bl *= 0.74; }
          if (!lf) { r *= 0.88; g *= 0.88; bl *= 0.9; }
          if (!rt) { r *= 0.92; g *= 0.92; bl *= 0.94; }
          if (n > 0.86 && !b.rock[i]) { r *= 0.9; g *= 0.9; bl *= 0.92; }
          data[p] = r > 255 ? 255 : r;
          data[p + 1] = g > 255 ? 255 : g;
          data[p + 2] = bl > 255 ? 255 : bl;
          data[p + 3] = 255;
        } else {
          const m = b.mass[i];
          data[p + 3] = 0;
          if (m > 0.03) {
            const k = b.kind[i] || KIND.WATER;
            const c = FLUID_RGB[k] || FLUID_RGB[KIND.WATER];
            let sh = 0.78 + 0.35 * Math.min(1, m);
            const above = y > 0 ? b.mass[i - W] : 0;
            if (above < 0.12) sh *= 1.18;
            data[p] = Math.min(255, c[0] * sh);
            data[p + 1] = Math.min(255, c[1] * sh);
            data[p + 2] = Math.min(255, c[2] * sh);
            data[p + 3] = Math.min(255, 110 + m * 145);
          }
        }
      }
    }
    this.octx.putImageData(this.img, 0, 0);
    const ctx = this.ctx;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.off, 0, 0, W, LOCK_Y, 0, 320, 720, LOCK_Y * CELL);
    ctx.restore();
  }

  cellX(x) { return x * CELL; }
  cellY(y) { return 320 + y * CELL; }

  // ─────────────────────────────────────────── 기믹
  drawPools(st, t) {
    const ctx = this.ctx;
    for (const p of st.burrow.pools) {
      const x = this.cellX(p.x), y = this.cellY(p.y);
      const key = { [KIND.LAVA]: 'lava', [KIND.ACID]: 'acid', [KIND.HONEY]: 'honey', [KIND.SODA]: 'soda' }[p.kind];
      const im = key ? IMG[key] : null;
      ctx.save();
      if (im) {
        ctx.drawImage(im, x - 20, y - 16, 40, 32);
      } else {
        const col = FLUID_RGB[p.kind] || FLUID_RGB[KIND.WATER];
        ctx.globalAlpha = 0.55 + Math.sin(t * 2 + p.x) * 0.08;
        ctx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
        ctx.beginPath(); ctx.ellipse(x, y, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
  }

  drawSource(st, t) {
    const ctx = this.ctx;
    for (const s of st.burrow.sources) {
      if (s.left <= 0.2) continue;
      const x = this.cellX(s.x) + 4, y = this.cellY(s.y);
      ctx.save();
      const pulse = 0.5 + 0.5 * Math.sin(t * 4);
      ctx.globalAlpha = 0.55 + pulse * 0.35;
      const g = ctx.createRadialGradient(x, y + 6, 2, x, y + 6, 26);
      g.addColorStop(0, 'rgba(150,215,255,0.95)');
      g.addColorStop(1, 'rgba(120,190,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y + 6, 26, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.beginPath();
      ctx.moveTo(x - 7, y - 12 + Math.sin(t * 5) * 2);
      ctx.lineTo(x + 7, y - 12 + Math.sin(t * 5) * 2);
      ctx.lineTo(x, y - 2 + Math.sin(t * 5) * 2);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }

  drawWheel(st, t) {
    const w = st.burrow.wheel;
    if (!w) return;
    const ctx = this.ctx;
    const x = this.cellX(w.x) + 4, y = this.cellY(w.y) + 4;
    const im = IMG.waterwheel;
    const spin = st.burrow.mass[w.y * W + w.x] > 0.02 || w.open ? t * 3 : 0;
    ctx.save();
    ctx.translate(x, y);
    if (im) {
      ctx.rotate(spin);
      ctx.drawImage(im, -20, -20, 40, 40);
    } else {
      ctx.rotate(spin);
      ctx.strokeStyle = '#8A5B2C'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); ctx.stroke();
      }
    }
    ctx.restore();
  }

  drawCreatures(st, t) {
    const ctx = this.ctx;
    const all = st.burrow.moles.concat(st.burrow.mites);
    for (const g of all) {
      const big = g.r >= 3;
      const im = big ? IMG.mole : IMG.mite;
      const x = this.cellX(g.x) + 4;
      const y = this.cellY(g.y) + 4 + Math.sin(t * 3 + g.t) * 2;
      const size = big ? 40 : 22;
      ctx.save();
      if (g.stun > 0) ctx.globalAlpha = 0.5;
      if (im) ctx.drawImage(im, x - size / 2, y - size / 2, size, size);
      else {
        ctx.fillStyle = big ? '#6B4B33' : '#8E5A3A';
        ctx.beginPath(); ctx.ellipse(x, y, size / 2, size / 2.6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2A1B12';
        ctx.beginPath(); ctx.arc(x - size * 0.16, y - size * 0.08, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + size * 0.16, y - size * 0.08, 2.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (st.burrow.mirror) {
      const [mx, my] = st.burrow.mirror;
      const x = this.cellX(mx), y = this.cellY(my);
      const im = IMG.mirror;
      ctx.save();
      if (im) ctx.drawImage(im, x - 12, y - 12, 24, 24);
      else {
        ctx.fillStyle = 'rgba(190,230,255,0.95)';
        ctx.beginPath(); ctx.moveTo(x, y - 12); ctx.lineTo(x + 14, y); ctx.lineTo(x, y + 12); ctx.lineTo(x - 14, y); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
  }

  drawSeeds(st, t) {
    const ctx = this.ctx;
    for (const s of st.seeds) {
      const x = this.cellX(s.cx) + 4;
      const y = this.cellY(s.cy) + 2;
      let key = 'seed_sleep';
      if (s.thaw > 0 && s.thawGot < s.thaw) key = 'seed_frozen';
      if (s.state === 4) key = null;
      else if (s.state === 3) key = 'seed_bud';
      else if (s.state >= 1) key = 'seed_sprout';
      const im = key ? IMG[key] : null;
      const pulse = 1 + Math.sin(t * 2.2 + s.cx) * 0.05;
      ctx.save();
      // 잠든 씨앗 표시 링
      if (s.state < 4) {
        ctx.globalAlpha = 0.5 + 0.3 * Math.sin(t * 2 + s.cx);
        ctx.strokeStyle = s.contam ? '#9CE04A' : (s.alive ? 'rgba(255,240,160,0.85)' : 'rgba(120,120,120,0.7)');
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x, y + 6, 17, 0, Math.PI * 2); ctx.stroke();
      }
      if (im) {
        ctx.translate(x, y);
        ctx.scale(pulse, pulse);
        ctx.drawImage(im, -17, -17, 34, 34);
        ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      } else {
        ctx.fillStyle = s.state === 0 ? '#B98A4A' : '#8CC65A';
        ctx.beginPath(); ctx.ellipse(x, y + 6, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.65)';
        ctx.beginPath(); ctx.arc(x - 3, y + 2, 2.6, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      if (s.state === 4) {
        const im2 = rabbitImg(s.species);
        const size = 40;
        ctx.save();
        if (im2) ctx.drawImage(im2, x - size / 2, y - size / 2, size, size);
        else this.fallbackRabbit(x, y, size);
        ctx.restore();
      }
      // 진행 게이지
      if (s.state > 0 && s.state < 4) {
        const pct = Math.min(1, s.got / (s.need * (s.contam ? 1.5 : 1) * 2));
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        this.roundRect(ctx, x - 16, y - 26, 32, 5, 2.5); ctx.fill();
        ctx.fillStyle = '#7ED0FF';
        this.roundRect(ctx, x - 16, y - 26, 32 * pct, 5, 2.5); ctx.fill();
        ctx.restore();
      }
      // 새 상태 알림 (뽁 연출)
      if (s.state === 4 && !this.lastSeedState.get(s)) {
        this.lastSeedState.set(s, true);
        this.flyers.push({ x, y, species: s.species, t: 0 });
        for (let i = 0; i < 16; i++) {
          this.particles.push({
            x, y, vx: (Math.random() - 0.5) * 180, vy: -Math.random() * 160 - 40,
            life: 0.6 + Math.random() * 0.4, t: 0, r: 2 + Math.random() * 2.5, c: '255,232,140',
          });
        }
      }
    }
  }

  drawParticles() {
    const ctx = this.ctx;
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.t += 1 / 60;
      if (p.t > p.life) { this.particles.splice(i, 1); continue; }
      p.x += p.vx / 60;
      p.y += p.vy / 60;
      p.vy += 320 / 60;
      const a = 1 - p.t / p.life;
      ctx.fillStyle = `rgba(${p.c},${a * 0.85})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.6 + a * 0.6), 0, Math.PI * 2); ctx.fill();
    }
  }

  drawFlyers(now) {
    const ctx = this.ctx;
    for (let i = this.flyers.length - 1; i >= 0; i--) {
      const f = this.flyers[i];
      f.t += 1 / 60;
      const k = Math.min(1, f.t / 1.15);
      const x = f.x + (300 - f.x) * k;
      const y = f.y + (250 - f.y) * k - Math.sin(k * Math.PI) * 60;
      const size = 40 + Math.sin(k * Math.PI) * 16;
      const im = rabbitImg(f.species);
      ctx.save();
      ctx.globalAlpha = 1 - k * 0.15;
      if (im) ctx.drawImage(im, x - size / 2, y - size / 2, size, size);
      else this.fallbackRabbit(x, y, size);
      ctx.restore();
      if (f.t > 1.35) {
        this.flyers.splice(i, 1);
        if (this.game.stage) this.game.stage.burrow.events.push({ type: 'home', x, y });
      }
    }
  }

  fallbackRabbit(x, y, size) {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath(); ctx.ellipse(x, y, size * 0.3, size * 0.34, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - size * 0.34, size * 0.24, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - size * 0.13, y - size * 0.55, size * 0.07, size * 0.16, -0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + size * 0.13, y - size * 0.55, size * 0.07, size * 0.16, 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4A3F3A';
    ctx.beginPath(); ctx.arc(x - size * 0.09, y - size * 0.37, size * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + size * 0.09, y - size * 0.37, size * 0.035, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}
