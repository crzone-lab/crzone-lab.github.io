// FruitRabbit: Orbit Survivor — Canvas 2D field renderer (720×1280 design space)
import { C, FAMILIES, statsOf } from '../data/fruits.js?v=1029';

const CX = C.center.x;
const CY = C.center.y;
// satellites + core are drawn 1.2x larger than their hit radius so the rabbits read big on a phone
const SATS = C.satScale || 1.2;
const LVL_RING = ['#FFFFFF', '#FFF2C9', '#F7D046', '#FF9BE0'];

function loadImg(src, onState) {
  const im = new Image();
  im.decoding = 'async';
  im.onload = () => onState && onState(true);
  im.onerror = () => onState && onState(false);
  im.src = src;
  return im;
}

export class FieldView {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.engine = engine;
    this.ctx = canvas.getContext('2d');
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.imgs = { rabbits: {}, enemies: {}, boss: {}, bg: {}, core: null, logo: null, fx: {} };
    this.imgStats = { total: 0, ok: 0, fail: 0, failed: [] };
    this._loadAll();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  _track(ok, src) {
    this.imgStats.total++;
    if (ok) { this.imgStats.ok++; if (src.indexOf('assets/bg/') === 0) this.bgCache = null; }
    else { this.imgStats.fail++; this.imgStats.failed.push(src); }
    window.__ORBIT_IMG_STATS__ = this.imgStats;
  }

  _loadAll() {
    const { FRUITS } = window.__ORBIT_DATA__ || {};
    const files = (FRUITS || []).map((f) => f.file);
    listDefaults().forEach((f) => { if (files.indexOf(f) < 0) files.push(f); });
    for (const f of files) {
      const src = 'assets/rabbits/' + encodeURIComponent(f) + '.webp';
      this.imgs.rabbits[f] = loadImg(src, (ok) => this._track(ok, src));
    }
    const enemyMap = {
      fly: 'enemy_fly', rotapple: 'enemy_rotapple', mold: 'enemy_mold', beetle: 'enemy_beetle',
      wasp: 'enemy_wasp', jelly: 'enemy_jelly', spore: 'enemy_mold', mini: 'enemy_jelly',
    };
    for (const [k, v] of Object.entries(enemyMap)) {
      const src = `assets/enemy/${v}.webp`;
      this.imgs.enemies[k] = loadImg(src, (ok) => this._track(ok, src));
    }
    this.imgs.boss.queen = loadImg('assets/boss/boss_queen.webp', (ok) => this._track(ok, 'assets/boss/boss_queen.webp'));
    this.imgs.boss.crown = loadImg('assets/boss/boss_crown.webp', (ok) => this._track(ok, 'assets/boss/boss_crown.webp'));
    this.imgs.boss.eater = loadImg('assets/boss/boss_eater.png', (ok) => this._track(ok, 'assets/boss/boss_eater.png'));
    // One dedicated background per chapter (1..10). bg_branch{N}.webp matches STAGES[].chapter.
    for (let i = 1; i <= 10; i++) {
      const src = `assets/bg/bg_branch${i}.webp`;
      this.imgs.bg[i] = loadImg(src, (ok) => this._track(ok, src));
    }
    this.imgs.core = loadImg('assets/core/core_mixer.webp', (ok) => this._track(ok, 'assets/core/core_mixer.webp'));
    for (const fx of ['fx_merge', 'fx_acid', 'fx_thorn', 'fx_seed', 'fx_hit', 'fx_vortex']) {
      const src = `assets/fx/${fx}.webp`;
      this.imgs.fx[fx] = loadImg(src, (ok) => this._track(ok, src));
    }
    this.bgCache = null;
    this.bgChapter = -1;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = dpr;
    this.canvas.width = 720 * dpr;
    this.canvas.height = 1280 * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  render(now) {
    const ctx = this.ctx;
    const eng = this.engine;
    const r = eng.run;
    ctx.save();
    ctx.clearRect(0, 0, 720, 1280);
    this.drawBackground(ctx, r);
    if (!r) { ctx.restore(); return; }

    // shake
    let sx = 0, sy = 0;
    if (r.shakeT > 0 && r.shakeMag > 0) {
      const k = r.shakeT / 0.3;
      sx = (Math.random() - 0.5) * r.shakeMag * Math.min(1, k);
      sy = (Math.random() - 0.5) * r.shakeMag * Math.min(1, k);
    }
    ctx.translate(sx, sy);

    this.drawPools(ctx, r);
    this.drawGuide(ctx, r);
    this.drawRings(ctx, r);
    this.drawCore(ctx, r, now);
    this.drawUnits(ctx, r, now);
    this.drawEnemies(ctx, r, now);
    this.drawFx(ctx, r);
    if (r.vortexFx > 0) this.drawVortex(ctx, r);
    if (r.flash > 0) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.35, r.flash);
      ctx.fillStyle = '#F26D6D';
      ctx.fillRect(0, 0, 720, 1280);
      ctx.restore();
    }
    if (r.hp / r.maxHp < 0.3 && r.phase === 'play') this.drawLowHp(ctx, now);
    ctx.restore();
  }

  drawBackground(ctx, r) {
    const ch = r ? (r.stage.chapter || 1) : 1;
    if (!this.bgCache || this.bgChapter !== ch) this.buildBgCache(ch);
    if (this.bgCache) {
      ctx.drawImage(this.bgCache, 0, 0, 720, 1280);
    } else {
      ctx.fillStyle = '#FDF3DE';
      ctx.fillRect(0, 0, 720, 1280);
    }
  }

  buildBgCache(ch) {
    const c = document.createElement('canvas');
    c.width = 720; c.height = 1280;
    const g = c.getContext('2d');
    const n = Math.max(1, Math.min(10, ch || 1));
    const bg = this.imgs.bg[n];
    if (bg && bg.complete && bg.naturalWidth > 0) {
      g.drawImage(bg, 0, 0, 720, 1280);
      // light per-chapter wash so the dedicated art keeps its own color and detail
      const tint = CHAPTER_TINT[ch] || '#FDF3DE';
      g.globalAlpha = 0.06;
      g.fillStyle = tint;
      g.fillRect(0, 0, 720, 1280);
      g.globalAlpha = 1;
      const grad = g.createLinearGradient(0, 0, 0, 1280);
      grad.addColorStop(0, 'rgba(255,255,255,0.28)');
      grad.addColorStop(0.5, 'rgba(255,255,255,0)');
      grad.addColorStop(1, 'rgba(255,255,255,0.18)');
      g.fillStyle = grad;
      g.fillRect(0, 0, 720, 1280);
    } else {
      const grad = g.createLinearGradient(0, 0, 0, 1280);
      grad.addColorStop(0, '#FDF3DE');
      grad.addColorStop(0.5, '#F7E7E1');
      grad.addColorStop(1, '#CFE8D5');
      g.fillStyle = grad;
      g.fillRect(0, 0, 720, 1280);
    }
    const rg = g.createRadialGradient(360, 700, 130, 360, 740, 660);
    rg.addColorStop(0, 'rgba(255,255,255,0.42)');
    rg.addColorStop(0.7, 'rgba(255,255,255,0.12)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = rg;
    g.fillRect(0, 0, 720, 1280);
    this.bgCache = c;
    this.bgChapter = ch;
  }

  sprite(name, x, y, size, alpha, rot) {
    const im = this.imgs.fx[name];
    if (!im || !im.complete || !im.naturalWidth) return false;
    const ctx = this.ctx;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(x, y);
    if (rot) ctx.rotate(rot);
    ctx.drawImage(im, -size / 2, -size / 2, size, size);
    ctx.restore();
    return true;
  }

  drawPools(ctx, r) {
    for (const p of r.pools) {
      const a = Math.max(0, Math.min(1, p.life / p.max));
      if (this.sprite('fx_acid', p.x, p.y, p.r * 2.9, 0.55 * a, p.x * 0.01)) continue;
      ctx.save();
      ctx.globalAlpha = 0.32 * a;
      ctx.fillStyle = '#9CCB3B';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 0.55 * a;
      ctx.strokeStyle = '#7FA82F';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }
  }

  drawRings(ctx, r) {
    const n = r.rings;
    for (let k = 0; k < n; k++) {
      const R = C.rings[k] * r.s;
      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, CY, R, 0, Math.PI * 2);
      ctx.strokeStyle = k === 0 ? 'rgba(226,120,120,0.35)' : k === 1 ? 'rgba(120,160,200,0.28)' : 'rgba(150,120,190,0.25)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 14]);
      ctx.lineDashOffset = -(r.t * 40 * Math.sign(r.omega || 1)) % 24;
      ctx.stroke();
      ctx.restore();
    }
    // core guard circle
    ctx.save();
    ctx.beginPath();
    ctx.arc(CX, CY, C.coreR + 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();
    ctx.restore();
  }

  drawCore(ctx, r, now) {
    const bob = Math.sin(now / 520) * 3;
    const im = this.imgs.core;
    const size = 190 * SATS;
    ctx.save();
    ctx.translate(CX, CY + bob);
    // shadow
    ctx.globalAlpha = 0.18;
    ctx.fillStyle = '#5E8C4A';
    ctx.beginPath();
    ctx.ellipse(0, 66 * SATS, 58 * SATS, 16 * SATS, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    if (im && im.complete && im.naturalWidth > 0) {
      ctx.drawImage(im, -size / 2, -size / 2, size, size);
    } else {
      this.drawMixerFallback(ctx, r, now);
    }
    // hp arc
    const hpPct = Math.max(0, r.hp / r.maxHp);
    ctx.beginPath();
    ctx.arc(0, 0, 76 * SATS, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hpPct);
    ctx.strokeStyle = hpPct > 0.6 ? '#9CCB3B' : hpPct > 0.3 ? '#F7D046' : '#F26D6D';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.restore();
  }

  drawMixerFallback(ctx, r, now) {
    // pastel blender drawn with vectors (used until core_mixer.png exists)
    ctx.save();
    // glass jar
    const glass = ctx.createLinearGradient(-52, -60, 52, 60);
    glass.addColorStop(0, 'rgba(255,255,255,0.94)');
    glass.addColorStop(1, 'rgba(220,235,247,0.92)');
    ctx.fillStyle = glass;
    ctx.strokeStyle = 'rgba(150,170,190,0.55)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-50, -52, 100, 112, 26);
    ctx.fill(); ctx.stroke();
    // juice
    const juice = ctx.createLinearGradient(0, -6, 0, 56);
    juice.addColorStop(0, '#FFC6CF');
    juice.addColorStop(1, '#F26D6D');
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-43, -8, 86, 62, 20);
    ctx.clip();
    ctx.fillStyle = juice;
    ctx.beginPath();
    ctx.moveTo(-43, 6);
    for (let x = -43; x <= 43; x += 6) ctx.lineTo(x, 4 + Math.sin(x / 9 + now / 300) * 4);
    ctx.lineTo(43, 56); ctx.lineTo(-43, 56); ctx.closePath();
    ctx.fill();
    ctx.restore();
    // shine
    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(-38, -44, 14, 44, 7);
    ctx.fill();
    ctx.globalAlpha = 1;
    // blade
    ctx.save();
    ctx.translate(0, 38);
    ctx.rotate(now / 160);
    ctx.fillStyle = '#DCEBF7';
    ctx.strokeStyle = '#A9C6D8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-34, 0); ctx.lineTo(0, -12); ctx.lineTo(34, 0); ctx.lineTo(0, 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // cream lid + rabbit ears
    ctx.fillStyle = '#FFF6E8';
    ctx.strokeStyle = '#E7C9BC';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-54, -66, 108, 22, 11);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF6E8';
    ctx.beginPath();
    ctx.ellipse(-24, -78, 11, 22, -0.18, 0, Math.PI * 2);
    ctx.ellipse(24, -78, 11, 22, 0.18, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#F7B9C4';
    ctx.beginPath();
    ctx.ellipse(-24, -78, 5, 12, -0.18, 0, Math.PI * 2);
    ctx.ellipse(24, -78, 5, 12, 0.18, 0, Math.PI * 2);
    ctx.fill();
    // little face on the jar
    ctx.fillStyle = '#4A3F3A';
    ctx.beginPath();
    ctx.arc(-14, -26, 3.5, 0, Math.PI * 2);
    ctx.arc(14, -26, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4A3F3A';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -20, 6, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  drawUnits(ctx, r, now) {
    for (const u of r.units) {
      const bodies = this.bodyPositions(u, r);
      for (const b of bodies) this.drawUnitBody(ctx, r, u, b, now);
    }
  }

  bodyPositions(u, r) {
    const fam = u.fruit.family;
    const R = C.rings[u.ring] * r.s;
    if (fam !== 'E') return [{ x: CX + R * Math.cos(u.theta), y: CY + R * Math.sin(u.theta) }];
    const n = u.lv >= 3 ? 3 : 2;
    const out = [];
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * 0.12;
      out.push({ x: CX + R * Math.cos(u.theta + off), y: CY + R * Math.sin(u.theta + off) });
    }
    return out;
  }

  drawUnitBody(ctx, r, u, pos, now) {
    const st = statsOf(u.fruit, u.lv);
    const rad = st.r * SATS;
    const size = rad * 2.55;
    const im = this.imgs.rabbits[u.file];
    const fam = FAMILIES[u.fruit.family];
    ctx.save();
    ctx.translate(pos.x, pos.y);
    // ground shadow
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = '#3B2E28';
    ctx.beginPath();
    ctx.ellipse(0, rad * 0.72, rad * 0.85, rad * 0.28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // level ring
    if (u.lv >= 2) {
      const pulse = 1 + Math.sin(now / 260 + u.id) * 0.04;
      ctx.beginPath();
      ctx.arc(0, 0, rad * 1.12 * pulse, 0, Math.PI * 2);
      ctx.strokeStyle = LVL_RING[Math.min(3, u.lv - 1)];
      ctx.lineWidth = u.lv >= 4 ? 7 : 4;
      ctx.globalAlpha = 0.95;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // family tint glow
    ctx.globalAlpha = 0.16;
    ctx.fillStyle = fam ? fam.color : '#FFF';
    ctx.beginPath();
    ctx.arc(0, 0, rad * 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // squash transform
    if (u.squash > 0) {
      const d = Math.min(0.3, u.squash * 0.6);
      ctx.rotate(u.squashAng || 0);
      ctx.scale(1 + d, 1 - d);
      ctx.rotate(-(u.squashAng || 0));
    }

    if (im && im.complete && im.naturalWidth > 0) {
      ctx.drawImage(im, -size / 2, -size / 2, size, size);
    } else {
      // fallback: pastel fruit-rabbit token
      ctx.fillStyle = fam ? fam.color : '#F7B9C4';
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFF6E8';
      ctx.beginPath();
      ctx.ellipse(-rad * 0.35, -rad * 0.95, rad * 0.18, rad * 0.45, -0.18, 0, Math.PI * 2);
      ctx.ellipse(rad * 0.35, -rad * 0.95, rad * 0.18, rad * 0.45, 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4A3F3A';
      ctx.beginPath();
      ctx.arc(-rad * 0.28, -rad * 0.05, rad * 0.1, 0, Math.PI * 2);
      ctx.arc(rad * 0.28, -rad * 0.05, rad * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    // Lv badge
    ctx.fillStyle = 'rgba(74,63,58,0.82)';
    ctx.beginPath();
    ctx.roundRect(rad * 0.35, rad * 0.35, 32, 24, 8);
    ctx.fill();
    ctx.fillStyle = '#FFF6E8';
    ctx.font = 'bold 17px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('L' + u.lv, rad * 0.35 + 16, rad * 0.35 + 13);
    ctx.restore();
  }

  drawEnemies(ctx, r, now) {
    for (const e of r.enemies) {
      const im = e.boss ? this.imgs.boss[e.type] : this.imgs.enemies[e.type];
      const size = e.r * (e.boss ? 2.6 : 2.5);
      ctx.save();
      ctx.translate(e.x, e.y);
      // shadow
      ctx.globalAlpha = 0.15;
      ctx.fillStyle = '#3B2E28';
      ctx.beginPath();
      ctx.ellipse(0, e.r * 0.8, e.r * 0.8, e.r * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (e.invuln > 0) {
        ctx.beginPath();
        ctx.arc(0, 0, e.r * 1.2, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(123,211,240,0.9)';
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      const wob = Math.sin(now / 180 + e.id) * 0.06;
      ctx.rotate(wob);
      if (im && im.complete && im.naturalWidth > 0) {
        if (e.flash > 0) ctx.globalAlpha = 0.72;
        ctx.drawImage(im, -size / 2, -size / 2, size, size);
      } else {
        this.drawBugFallback(ctx, e);
      }
      ctx.globalAlpha = 1;
      // hp bar for boss / elite
      if (e.boss || e.maxHp > 60) {
        const w = Math.max(40, e.r * 2.2);
        const pct = Math.max(0, e.hp / e.maxHp);
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.beginPath();
        ctx.roundRect(-w / 2, -e.r - 22, w, 8, 4);
        ctx.fill();
        ctx.fillStyle = e.boss ? '#E4595C' : '#F7A23B';
        ctx.beginPath();
        ctx.roundRect(-w / 2, -e.r - 22, w * pct, 8, 4);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  drawBugFallback(ctx, e) {
    const colors = {
      fly: '#8C9BB0', rotapple: '#C06A5E', mold: '#A88BD0', beetle: '#6E7B8B',
      wasp: '#E5B33A', jelly: '#7BC7B0', spore: '#C7B0E0', mini: '#9AD6C4',
      queen: '#D06A8A', crown: '#B58A3A', eater: '#7BB0C0',
    };
    const col = colors[e.type] || '#C06A5E';
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.ellipse(0, 0, e.r, e.r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(-e.r * 0.32, -e.r * 0.2, e.r * 0.2, 0, Math.PI * 2);
    ctx.arc(e.r * 0.32, -e.r * 0.2, e.r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3B2E28';
    ctx.beginPath();
    ctx.arc(-e.r * 0.32, -e.r * 0.2, e.r * 0.09, 0, Math.PI * 2);
    ctx.arc(e.r * 0.32, -e.r * 0.2, e.r * 0.09, 0, Math.PI * 2);
    ctx.fill();
  }

  drawFx(ctx, r) {
    for (const p of r.particles) {
      const a = Math.max(0, p.life / p.max);
      if (p.type === 'text') {
        ctx.save();
        ctx.globalAlpha = Math.min(1, a * 1.4);
        ctx.fillStyle = p.color;
        ctx.font = `bold ${p.size}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.strokeText(p.text, p.x, p.y);
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * a, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    for (const g of r.rings_fx) {
      const a = Math.max(0, g.life / g.maxLife);
      if (g.kind && this.sprite(g.kind, g.x, g.y, Math.max(60, g.r * 2.2), a * 0.95, g.rot || 0)) continue;
      ctx.save();
      ctx.globalAlpha = a * 0.9;
      if (g.line) {
        ctx.strokeStyle = g.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(g.x1, g.y1);
        ctx.lineTo(g.x2, g.y2);
        ctx.stroke();
      } else {
        ctx.strokeStyle = g.color;
        ctx.lineWidth = 4 + 6 * a;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawVortex(ctx, r) {
    const k = 1 - r.vortexFx / 0.7;
    if (this.sprite('fx_vortex', CX, CY, 640 * (0.75 + k * 0.3), 0.85 * (1 - k) + 0.15, k * Math.PI * 1.5)) return;
    ctx.save();
    ctx.translate(CX, CY);
    ctx.rotate(k * Math.PI * 2);
    ctx.globalAlpha = 0.5 * (1 - k);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(0, 0, 80 + i * 70, i * 2, i * 2 + 2.2);
      ctx.strokeStyle = i % 2 ? '#BEE3F2' : '#F7D046';
      ctx.lineWidth = 12;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawLowHp(ctx, now) {
    const a = 0.12 + 0.08 * Math.sin(now / 220);
    if (!this._lowGrad) {
      const g = ctx.createRadialGradient(CX, CY, 220, CX, CY, 700);
      g.addColorStop(0, 'rgba(242,109,109,0)');
      g.addColorStop(1, 'rgba(242,109,109,0.2)');
      this._lowGrad = g;
    }
    ctx.save();
    ctx.globalAlpha = a / 0.2;
    ctx.fillStyle = this._lowGrad;
    ctx.fillRect(0, 0, 720, 1280);
    ctx.restore();
  }

  drawGuide(ctx, r) {
    if (!r.guideArrows) return;
    // subtle swipe hints on the first stage
    const t = (r.realT % 3) / 3;
    ctx.save();
    ctx.globalAlpha = 0.35 * Math.sin(t * Math.PI);
    ctx.strokeStyle = '#E4595C';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (const dir of [-1, 1]) {
      const x0 = CX + dir * 150;
      ctx.beginPath();
      ctx.moveTo(x0, CY + 300);
      ctx.quadraticCurveTo(x0 + dir * 60, CY + 300, x0 + dir * 90, CY + 300);
      ctx.stroke();
    }
    ctx.restore();
  }
}

const CHAPTER_TINT = {
  1: '#FDF3DE', 2: '#F7B9C4', 3: '#F7D046', 4: '#9CCB3B', 5: '#F0A860',
  6: '#B49BE0', 7: '#7FB59A', 8: '#A88BD0', 9: '#8FA8D8', 10: '#F2C64B',
};

function listDefaults() {
  return ['watermelon', 'apple', 'orange', 'cherry', 'pineapple', 'pear', 'berry', 'lemon',
    'melon', 'persimmon', 'sugar apple', 'wax apple', 'avocado', 'abocado', 'jujube', 'loquat',
    'lime', 'yuzu', 'hallabong', 'grapefruit', 'sweetie', 'pomero', 'schisandra', 'kiwi', 'gold kiwi',
    'strawberry', 'blueberry', 'blueberries', 'pomegranate', 'odi', 'darae', 'passion fruit', 'olive', 'tomoto',
    'durian', 'dragon fruit', 'rambutan', 'mangosteen', 'snake fruit', 'jackfruit', 'guava', 'coconut', 'fig',
    'grape', 'lychee', 'longan', 'sapodilla', 'banana', 'mango', 'papaya', 'peach'];
}
