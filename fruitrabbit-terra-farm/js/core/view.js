// FruitRabbit: Terra Farm — 캔버스 렌더 (720×1280)
import { W, H, LOCK_Y, CELL, KIND } from './burrow.js?v=1.2.4';
import { CONTENT } from '../data/content.js?v=1.2.4';

const SOIL_RGB = {
  humus: [122, 90, 58], sand: [201, 169, 106], loam: [138, 91, 60], clay: [110, 74, 52],
  sandstone: [185, 142, 92], rootmat: [94, 122, 69], honeycomb: [199, 154, 46],
  silt: [154, 139, 106], amethyst_soil: [123, 95, 168], limestone: [200, 195, 176],
  amber: [201, 130, 46], crystal: [127, 199, 217], core: [84, 86, 132],
};

const FLUID_RGB = {
  [KIND.WATER]: [64, 146, 232],
  [KIND.HONEY]: [232, 172, 44],
  [KIND.SODA]: [244, 146, 214],
  [KIND.ACID]: [156, 226, 74],
  [KIND.LAVA]: [252, 96, 36],
};

const POOL_IMG = { [KIND.HONEY]: 'honey_pool', [KIND.SODA]: 'soda_pool', [KIND.ACID]: 'acid_pool', [KIND.LAVA]: 'lava_pool' };

const IMG = {};
const WANT = {};
function loadImg(key, src) {
  WANT[key] = src;
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => { IMG[key] = im; };
  im.onerror = () => { IMG[key] = null; };
  im.src = src;
}

export function preloadAssets() {
  for (let i = 1; i <= 10; i++) loadImg('strata' + i, `assets/bg/strata_${i}.webp`);
  loadImg('greenhouse', 'assets/bg/greenhouse.webp');
  for (const k of ['waterwheel', 'mole', 'mite', 'mirror', 'rock', 'gate_closed', 'gate_open',
    'lava_pool', 'acid_pool', 'honey_pool', 'soda_pool',
    'seed_dormant', 'seed_sprout', 'seed_bud', 'seed_frozen', 'seed_glow',
    'tank_water', 'tank_honey', 'tank_soda', 'tool_shovel', 'tool_refill', 'tool_bomb']) {
    loadImg(k, `assets/props/${k}.webp`);
  }
  loadImg('logo', 'assets/store/logo.webp');
  for (const f of CONTENT.fruits) loadImg('rabbit:' + f.file, `assets/rabbits/${encodeURIComponent(f.file)}.webp`);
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
    this.particles = [];
    this.flyers = [];
    this.lastSeedState = new Map();
    this.dpr = 1;
    this._soilCv = null;
    this._soilKey = '';
    this._maskCv = null;
    this._maskCv = null;
    this._softCv = null;
    this._ringCv = null;
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.dpr = dpr;
    this.cv.width = 720 * dpr;
    this.cv.height = 1280 * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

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
        c: rock ? '196,186,170' : '166,126,88',
      });
    }
  }

  addSplash(gx, gy) {
    for (let i = 0; i < 3; i++) {
      this.particles.push({ x: gx, y: gy, vx: (Math.random() - 0.5) * 70, vy: -Math.random() * 80, life: 0.4, t: 0, r: 2, c: '120,190,255' });
    }
  }

  soilColor(chapter) {
    const ch = CONTENT.chapters[Math.max(0, Math.min(9, (chapter || 1) - 1))];
    return SOIL_RGB[ch.soil] || SOIL_RGB.humus;
  }

  // ─────────────────────────────────────────── 매 프레임
  render(now) {
    const ctx = this.ctx;
    const t = now / 1000;
    ctx.clearRect(0, 0, 720, 1280);
    const st = this.game.stage;
    const ch = st ? st.level.ch : 1;
    this.drawStrata(ch);
    this.drawGreenhouse(t);
    if (st) {
      this.drawSeedRooms(st);
      this.drawPools(st);
      this.drawSoil(st);
      this.drawFluid(st);
      this.drawRocks(st);
      this.drawWheel(st, t);
      this.drawSource(st, t);
      this.drawSeeds(st, t);
      this.drawCreatures(st, t);
    }
    this.drawParticles();
    this.drawFlyers(now);
    this.drawGroundLine();
  }

  drawStrata(ch) {
    const ctx = this.ctx;
    const im = IMG['strata' + ch];
    if (im) {
      ctx.drawImage(im, 0, 0, 720, 1280);
      // 지하 영역은 그림에서 흙만 있는 더 깊은 부분을 다시 깐다 — 굴 안에 잔디·하늘이 비치지 않게
      ctx.drawImage(im, 0, 460, 720, 820, 0, 320, 720, 864);
    } else {
      ctx.fillStyle = '#EFE4CE';
      ctx.fillRect(0, 0, 720, 320);
      const base = this.soilColor(ch);
      const g = ctx.createLinearGradient(0, 320, 0, 1280);
      g.addColorStop(0, `rgb(${Math.round(base[0] * 0.8)},${Math.round(base[1] * 0.78)},${Math.round(base[2] * 0.8)})`);
      g.addColorStop(1, 'rgb(38,28,22)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 320, 720, 960);
    }
    // 굴 안쪽은 차갑고 어수룩한 그늘 — 지층 그림의 결은 남기고 단단한 흙과 구분되게
    const dg = ctx.createLinearGradient(0, 320, 0, 1184);
    dg.addColorStop(0, 'rgba(30,26,34,0.50)');
    dg.addColorStop(0.5, 'rgba(26,22,30,0.58)');
    dg.addColorStop(1, 'rgba(18,15,24,0.68)');
    ctx.fillStyle = dg;
    ctx.fillRect(0, 320, 720, 864);
  }

  // ─────────────────────────────────────────── 지상 온실
  drawGreenhouse(t) {
    const ctx = this.ctx;
    const game = this.game;
    const y0 = 96, y1 = 320;
    const h = y1 - y0;
    const gh = IMG.greenhouse;
    ctx.save();
    ctx.beginPath(); ctx.rect(0, y0, 720, h); ctx.clip();
    if (gh) {
      ctx.drawImage(gh, 0, y0, 720, h);
      ctx.fillStyle = 'rgba(255,250,232,0.10)';
      ctx.fillRect(0, y0, 720, h);
    } else {
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      g.addColorStop(0, '#E7F5EC');
      g.addColorStop(0.55, '#EFF7DE');
      g.addColorStop(1, '#DCEBBB');
      ctx.fillStyle = g;
      ctx.fillRect(0, y0, 720, h);
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(24, y1 - 18); ctx.lineTo(96, y0 + 8); ctx.lineTo(624, y0 + 8); ctx.lineTo(696, y1 - 18);
      ctx.stroke();
    }
    // 입주 토끼 — 온실 창을 가득 채우는 큼직한 크기(예전 60px의 약 1.9배)
    // 온실 바닥(308)에 발을 딛고 서고, 머리는 위쪽 물·삽 게이지와 안내 토스트(y≈200) 아래에서 시작한다.
    const species = game.save.species;
    const slots = Math.max(1, game.residentRabbits());
    const shown = Math.min(6, species.length, slots);
    const FLOOR_Y = 308;
    const size = shown <= 4 ? 112 : (shown === 5 ? 98 : 88);
    for (let i = 0; i < shown; i++) {
      const file = species[i];
      const im = rabbitImg(file);
      const baseX = 96 + (i + 0.5) * (500 / shown);
      const x = baseX + Math.sin(t * 0.55 + i * 1.7) * 14;
      const y = FLOOR_Y - size / 2 + Math.sin(t * 1.6 + i) * 3;
      this.softShadow(x, y + size * 0.46, size * 0.30, size * 0.095);
      if (im) {
        // 그림 원본의 가로세로 비를 지켜 그린다(스트로베리처럼 세로로 긴 그림이 늘어나지 않게)
        const w = size * (im.width / im.height);
        ctx.drawImage(im, x - w / 2, y - size / 2, w, size);
      } else this.fallbackRabbit(x, y, size);
    }
    if (species.length > shown) {
      ctx.fillStyle = 'rgba(74,63,58,0.8)';
      ctx.font = '800 20px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('+' + (species.length - shown), 690, 300);
    }
    ctx.restore();
  }

  /** 발밑에 까는 부드러운 그림자 — 매 프레임 굽지 않고 한 번 만든 스프라이트를 늘려 쓴다 */
  softShadow(x, y, rx, ry) {
    let cv = this._shadowCv;
    if (!cv) {
      cv = this._shadowCv = document.createElement('canvas');
      cv.width = 64; cv.height = 64;
      const g = cv.getContext('2d');
      const rg = g.createRadialGradient(32, 32, 2, 32, 32, 32);
      rg.addColorStop(0, 'rgba(38,46,28,0.30)');
      rg.addColorStop(0.55, 'rgba(38,46,28,0.15)');
      rg.addColorStop(1, 'rgba(38,46,28,0)');
      g.fillStyle = rg;
      g.fillRect(0, 0, 64, 64);
    }
    this.ctx.drawImage(cv, x - rx, y - ry, rx * 2, ry * 2);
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
    ctx.fillStyle = 'rgba(58,42,30,0.30)';
    ctx.fillRect(0, 314, 720, 7);
    ctx.fillStyle = '#7FB35A';
    ctx.beginPath();
    ctx.moveTo(0, 321);
    for (let x = 0; x <= 720; x += 20) ctx.lineTo(x, 315 + Math.sin(x * 0.09) * 2.4);
    ctx.lineTo(720, 321);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(0, 315, 720, 2);
    ctx.restore();
  }

  // ─────────────────────────────────────────── 지하 흙 (부드러운 곡선 렌더)
  // 8px 셀을 그대로 칠하면 마인크래프트 도트처럼 보인다. 흙은 지층 그림을 살짝 눌러 구운
  // 한 장의 텍스처로 깔고, 파낸 곳만 둥근 브러시로 뚫어(부드러운 테두리 그림자) 뒤에 깔린
  // strata_1~10 지층 배경이 굴 안쪽과 테두리에 은은하게 비치도록 그린다.
  grainPattern(ctx, base) {
    const key = base.join(',');
    if (this._grain && this._grainKey === key) return this._grain;
    const c = document.createElement('canvas');
    c.width = 160; c.height = 160;
    const g = c.getContext('2d');
    for (let i = 0; i < 760; i++) {
      const x = Math.random() * 160, y = Math.random() * 160;
      const r = 0.5 + Math.random() * 1.8;
      const m = 1 + (Math.random() - 0.45) * 0.5;
      const a = 0.08 + Math.random() * 0.20;
      g.fillStyle = `rgba(${Math.min(255, Math.round(base[0] * m))},${Math.min(255, Math.round(base[1] * m))},${Math.min(255, Math.round(base[2] * m))},${a})`;
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    }
    this._grainKey = key;
    this._grain = ctx.createPattern(c, 'repeat');
    return this._grain;
  }

  /** 뚫린 칸을 둥근 원으로 찍은 마스크(굴 모양) */
  holeMask(st) {
    const b = st.burrow;
    const FH = LOCK_Y * CELL;
    const mk = this._maskCv || (this._maskCv = document.createElement('canvas'));
    if (mk.width !== 720 || mk.height !== FH) { mk.width = 720; mk.height = FH; }
    const c = mk.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.filter = 'none';
    c.clearRect(0, 0, 720, FH);
    // 열린 칸마다 반지름 5.4px 원을 찍는다 — 겹쳐서 부드러운 굴 모양이 된다
    const holes = new Path2D();
    const R = 5.4;
    for (let y = 0; y < LOCK_Y; y++) {
      const row = y * W;
      for (let x = 0; x < W; x++) {
        if (b.solid[row + x]) continue;
        const cx = x * CELL + 4, cy = y * CELL + 4;
        holes.moveTo(cx + R, cy);
        holes.arc(cx, cy, R, 0, Math.PI * 2);
      }
    }
    c.fillStyle = '#fff';
    c.fill(holes);
    // 8px 셀 계단을 지우개처럼 부드럽게 만든다(둥근 굴 입구)
    const sm = this._softCv || (this._softCv = document.createElement('canvas'));
    if (sm.width !== 720 || sm.height !== FH) { sm.width = 720; sm.height = FH; }
    const sc = sm.getContext('2d');
    sc.setTransform(1, 0, 0, 1, 0, 0);
    sc.globalCompositeOperation = 'source-over';
    sc.globalAlpha = 1;
    sc.clearRect(0, 0, 720, FH);
    sc.filter = 'blur(1.8px)';
    sc.drawImage(mk, 0, 0, 720, FH);
    sc.filter = 'none';
    return sm;
  }

  /** 굴 입구의 얕은 자국 — 마스크를 2px 부풀린 뒤 원본을 빼서 만든다(원을 칠하지 않아 물결무늬가 없다) */
  buildRing(mask, FH) {
    const rv = this._ringCv || (this._ringCv = document.createElement('canvas'));
    if (rv.width !== 720 || rv.height !== FH) { rv.width = 720; rv.height = FH; }
    const c = rv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.filter = 'none';
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, 720, FH);
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      c.drawImage(mask, Math.cos(a) * 3, Math.sin(a) * 3, 720, FH);
    }
    c.globalCompositeOperation = 'destination-out';
    c.drawImage(mask, 0, 0, 720, FH);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = 'rgb(64,38,18)';
    c.fillRect(0, 0, 720, FH);
    c.globalCompositeOperation = 'source-over';
    return rv;
  }

  drawSoil(st) {
    const b = st.burrow;
    const FH = LOCK_Y * CELL;
    const key = st.level.id + '|' + st.level.ch + '|' + b.terrain;
    const now = performance.now();
    const stale = this._soilKey !== key;
    // 파는 중 매 프레임 다시 굽지 않도록 55ms 간격으로만 갱신(폰 발열·프레임 보호)
    if (stale && (!this._soilCv || now - (this._soilBuiltAt || 0) > 55)) {
      const cv = this._soilCv || (this._soilCv = document.createElement('canvas'));
      if (cv.width !== 720 || cv.height !== FH) { cv.width = 720; cv.height = FH; }
      const c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      c.filter = 'none';
      c.clearRect(0, 0, 720, FH);
      const base = this.soilColor(st.level.ch);
      const im = IMG['strata' + st.level.ch];
      // ① 지층 그림을 그대로 쓰되 살짝 눌러 '단단한 흙'으로
      if (im) c.drawImage(im, 0, 460, 720, 820, 0, 0, 720, FH);
      else { c.fillStyle = `rgb(${base[0]},${base[1]},${base[2]})`; c.fillRect(0, 0, 720, FH); }
      c.fillStyle = `rgba(${Math.round(base[0] * 0.5)},${Math.round(base[1] * 0.5)},${Math.round(base[2] * 0.5)},0.26)`;
      c.fillRect(0, 0, 720, FH);
      // ② 알갱이 · 지층 띠 · 깊이 음영
      const pat = this.grainPattern(c, base);
      if (pat) { c.fillStyle = pat; c.fillRect(0, 0, 720, FH); }
      for (let y = 0; y < LOCK_Y; y += 7) {
        const tone = [0.05, -0.05, 0.01][(Math.floor(y / 7) + st.level.ch) % 3];
        c.fillStyle = tone > 0 ? `rgba(255,240,206,${tone})` : `rgba(34,20,12,${-tone})`;
        c.fillRect(0, y * CELL, 720, Math.min(7, LOCK_Y - y) * CELL);
      }
      const dg = c.createLinearGradient(0, 0, 0, FH);
      dg.addColorStop(0, 'rgba(36,22,14,0.02)');
      dg.addColorStop(1, 'rgba(24,14,9,0.26)');
      c.fillStyle = dg;
      c.fillRect(0, 0, 720, FH);
      // ③ 파낸 곳을 둥근 브러시로 뚫는다
      const mask = this.holeMask(st);
      c.globalCompositeOperation = 'destination-out';
      c.globalAlpha = 1;
      c.drawImage(mask, 0, 0, 720, FH);
      c.globalCompositeOperation = 'source-over';
      // ④ 굴 입구에 얕은 그늘 — 깊이감을 준다
      const ring = this.buildRing(mask, FH);
      c.globalAlpha = 0.6;
      c.filter = 'blur(0.9px)';
      c.drawImage(ring, 0, 0, 720, FH);
      // 천장은 그늘, 바닥은 빛 — 굴이 입체로 보이게
      c.globalAlpha = 0.34;
      c.filter = 'blur(2.5px)';
      c.drawImage(ring, 0, -3, 720, FH);
      c.globalAlpha = 0.15;
      c.filter = 'blur(2.5px)';
      c.drawImage(this._tintRing(ring, FH, '255,240,206'), 0, 4, 720, FH);
      c.filter = 'none';
      c.globalAlpha = 1;
      this._soilKey = key;
      this._soilBuiltAt = now;
    }
    this.ctx.drawImage(this._soilCv, 0, 320, 720, FH);
  }

  /** 같은 모양의 링을 다른 색으로 */
  _tintRing(src, FH, rgb) {
    let rv = this._liteRingCv;
    if (!rv) rv = this._liteRingCv = document.createElement('canvas');
    if (rv.width !== 720 || rv.height !== FH) { rv.width = 720; rv.height = FH; }
    const c = rv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    c.filter = 'none';
    c.clearRect(0, 0, 720, FH);
    c.drawImage(src, 0, 0, 720, FH);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = `rgb(${rgb})`;
    c.fillRect(0, 0, 720, FH);
    c.globalCompositeOperation = 'source-over';
    return rv;
  }

  // ─────────────────────────────────────────── 유체 (둥근 물방울)
  drawFluid(st) {
    const b = st.burrow;
    const ctx = this.ctx;
    const groups = new Map();
    for (let y = 0; y < LOCK_Y; y++) {
      const row = y * W;
      const py = 320 + y * CELL + 4;
      for (let x = 0; x < W; x++) {
        const i = row + x;
        const m = b.mass[i];
        if (m <= 0.04) continue;
        const k = b.kind[i] || KIND.WATER;
        let g = groups.get(k);
        if (!g) { g = { body: new Path2D(), shine: new Path2D() }; groups.set(k, g); }
        const px = x * CELL + 4;
        const r = 3.9 + Math.min(1, m) * 1.8;
        g.body.moveTo(px + r, py);
        g.body.arc(px, py, r, 0, Math.PI * 2);
        const above = y > 0 ? b.mass[i - W] : 0;
        if (m > 0.22 && above < 0.12) {
          g.shine.moveTo(px + 2.4, py - r * 0.52);
          g.shine.ellipse(px, py - r * 0.52, 2.4, 1.2, 0, 0, Math.PI * 2);
        }
      }
    }
    for (const [k, g] of groups) {
      const c = FLUID_RGB[k] || FLUID_RGB[KIND.WATER];
      ctx.save();
      ctx.globalAlpha = 0.92;
      let grad = this._fluidGrad && this._fluidGrad[k];
      if (!grad) {
        grad = ctx.createLinearGradient(0, 320, 0, 1184);
        const lite = `rgb(${Math.min(255, Math.round(c[0] * 1.25))},${Math.min(255, Math.round(c[1] * 1.25))},${Math.min(255, Math.round(c[2] * 1.12))})`;
        const deep = `rgb(${Math.round(c[0] * 0.82)},${Math.round(c[1] * 0.82)},${Math.round(c[2] * 0.88)})`;
        grad.addColorStop(0, lite);
        grad.addColorStop(0.55, `rgb(${c[0]},${c[1]},${c[2]})`);
        grad.addColorStop(1, deep);
        if (!this._fluidGrad) this._fluidGrad = {};
        this._fluidGrad[k] = grad;
      }
      ctx.fillStyle = grad;
      ctx.fill(g.body);
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = '#fff';
      ctx.fill(g.shine);
      ctx.restore();
    }
  }

  cellX(x) { return x * CELL; }
  cellY(y) { return 320 + y * CELL; }

  // ─────────────────────────────────────────── 기믹·소품
  drawSeedRooms(st) {
    const ctx = this.ctx;
    for (const s of st.seeds) {
      const cx = this.cellX(s.cx) + 4;
      const cy = this.cellY(s.cy) + 4;
      const w = 64, h = 62;
      ctx.save();
      const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, w * 0.75);
      g.addColorStop(0, 'rgba(84,58,36,0.42)');
      g.addColorStop(0.7, 'rgba(56,38,24,0.26)');
      g.addColorStop(1, 'rgba(34,22,14,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(cx, cy, w * 0.75, h * 0.72, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  drawRocks(st) {
    const im = IMG.rock;
    if (!im) return;
    const ctx = this.ctx;
    const b = st.burrow;
    for (const [rx, ry, rw, rh] of st.level.rocks) {
      let solid = 0, total = 0;
      for (let y = ry; y < Math.min(LOCK_Y, ry + rh); y++) {
        for (let x = rx; x < Math.min(W, rx + rw); x++) { total++; if (b.solid[y * W + x]) solid++; }
      }
      if (!total || solid / total < 0.3) continue;
      const x = rx * CELL - 4, y = 320 + ry * CELL - 4;
      const w = rw * CELL + 8, h = rh * CELL + 8;
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.25 + (solid / total) * 0.85);
      ctx.drawImage(im, x, y, w, h);
      ctx.restore();
    }
  }

  drawPools(st) {
    const ctx = this.ctx;
    for (const p of st.burrow.pools) {
      const x = this.cellX(p.x), y = this.cellY(p.y);
      const key = POOL_IMG[p.kind];
      const im = key ? IMG[key] : null;
      if (!im) continue;
      ctx.save();
      ctx.globalAlpha = 0.95;
      ctx.drawImage(im, x - 34, y - 26, 76, 44);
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
      ctx.globalAlpha = 0.45 + pulse * 0.35;
      const g = ctx.createRadialGradient(x, y + 4, 2, x, y + 4, 30);
      g.addColorStop(0, 'rgba(180,225,255,0.95)');
      g.addColorStop(1, 'rgba(120,190,255,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y + 4, 30, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  }

  drawWheel(st, t) {
    const w = st.burrow.wheel;
    if (!w) return;
    const ctx = this.ctx;
    const x = this.cellX(w.x) + 4, y = this.cellY(w.y) + 4;
    const im = IMG.waterwheel;
    const gate = w.open ? IMG.gate_open : IMG.gate_closed;
    ctx.save();
    if (gate) ctx.drawImage(gate, x - 26, y + 12, 52, 42);
    ctx.translate(x, y);
    const wet = st.burrow.mass[w.y * W + w.x] > 0.02 || w.open;
    if (wet) ctx.rotate(t * 2.4);
    if (im) ctx.drawImage(im, -26, -26, 52, 52);
    else {
      ctx.strokeStyle = '#8A5B2C'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  drawCreatures(st, t) {
    const ctx = this.ctx;
    for (const g of st.burrow.moles.concat(st.burrow.mites)) {
      const big = g.r >= 3;
      const im = big ? IMG.mole : IMG.mite;
      const x = this.cellX(g.x) + 4;
      const y = this.cellY(g.y) + 4 + Math.sin(t * 3 + g.t) * 2;
      const size = big ? 44 : 26;
      ctx.save();
      if (g.stun > 0) ctx.globalAlpha = 0.45;
      if (im) ctx.drawImage(im, x - size / 2, y - size / 2, size, size);
      else {
        ctx.fillStyle = big ? '#6B4B33' : '#8E5A3A';
        ctx.beginPath(); ctx.ellipse(x, y, size / 2, size / 2.6, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (st.burrow.mirror) {
      const [mx, my] = st.burrow.mirror;
      const x = this.cellX(mx), y = this.cellY(my);
      const im = IMG.mirror;
      if (im) ctx.drawImage(im, x - 20, y - 20, 40, 40);
    }
  }

  drawSeeds(st, t) {
    const ctx = this.ctx;
    for (const s of st.seeds) {
      const x = this.cellX(s.cx) + 4;
      const y = this.cellY(s.cy) + 2;
      let key = 'seed_dormant';
      if (s.thaw > 0 && s.thawGot < s.thaw) key = 'seed_frozen';
      if (s.state === 4) key = null;
      else if (s.state === 3) key = 'seed_bud';
      else if (s.state >= 1) key = 'seed_sprout';
      const im = key ? IMG[key] : null;
      const pulse = 1 + Math.sin(t * 2.2 + s.cx) * 0.045;
      ctx.save();
      if (s.state < 4) {
        const glow = ctx.createRadialGradient(x, y + 6, 2, x, y + 6, 30);
        const warm = s.contam ? '156,226,74' : (s.thaw > 0 && s.thawGot < s.thaw ? '150,220,255' : '255,236,160');
        glow.addColorStop(0, `rgba(${warm},${0.30 + 0.12 * Math.sin(t * 2 + s.cx)})`);
        glow.addColorStop(1, `rgba(${warm},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(x, y + 6, 30, 0, Math.PI * 2); ctx.fill();
      }
      if (im) {
        ctx.translate(x, y);
        ctx.scale(pulse, pulse);
        ctx.drawImage(im, -20, -20, 40, 40);
      } else {
        ctx.fillStyle = s.state === 0 ? '#B98A4A' : '#8CC65A';
        ctx.beginPath(); ctx.ellipse(x, y + 6, 9, 12, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
      if (s.state === 4) {
        const im2 = rabbitImg(s.species);
        const size = 42;
        ctx.save();
        if (im2) ctx.drawImage(im2, x - size / 2, y - size / 2, size, size);
        else this.fallbackRabbit(x, y, size);
        ctx.restore();
      }
      if (s.state > 0 && s.state < 4) {
        const pct = Math.min(1, s.got / (s.need * (s.contam ? 1.5 : 1) * 2));
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        this.roundRect(ctx, x - 17, y - 28, 34, 6, 3); ctx.fill();
        ctx.fillStyle = '#7ED0FF';
        this.roundRect(ctx, x - 17, y - 28, 34 * pct, 6, 3); ctx.fill();
        ctx.restore();
      }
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

  drawFlyers() {
    const ctx = this.ctx;
    for (let i = this.flyers.length - 1; i >= 0; i--) {
      const f = this.flyers[i];
      f.t += 1 / 60;
      const k = Math.min(1, f.t / 1.15);
      const x = f.x + (300 - f.x) * k;
      const y = f.y + (262 - f.y) * k - Math.sin(k * Math.PI) * 70;
      const size = 42 + Math.sin(k * Math.PI) * 16;
      const im = rabbitImg(f.species);
      ctx.save();
      ctx.globalAlpha = 1 - k * 0.1;
      if (im) ctx.drawImage(im, x - size / 2, y - size / 2, size, size);
      else this.fallbackRabbit(x, y, size);
      ctx.restore();
      if (f.t > 1.35) this.flyers.splice(i, 1);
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
