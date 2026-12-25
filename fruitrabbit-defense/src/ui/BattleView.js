// Canvas 2D 60fps Battlefield Renderer + Unified Touch/Mouse Drag (Merge / Swap / Move / Trash)
import { FIELD_W, FIELD_H, CLASSES, GRADES, rabbitImgUrl } from '../data/defenseData.js?v=20261225gacha';

// 10 Branch-Specific Full-Body Official Fruit Rabbit Background Guests (Zero ear hats — pure full-body charm!)
const BRANCH_BG_THEMES = [
  { stickers: ['sticker22.png', 'kiwi_cheer.png', 'sticker24.png', 'sticker25.png'], motion: 'cheer',  particle: '🌸' }, // 1: Spring Berry
  { stickers: ['kiwi_cheer.png', 'sticker5.png',  'sticker6.png',  'sticker7.png'],  motion: 'sway',   particle: '✨' }, // 2: Summer Beach
  { stickers: ['sticker1.png',  'sticker2.png',   'sticker14.png', 'sticker15.png'], motion: 'shiver', particle: '❄️' }, // 3: Snowflake Bingsu
  { stickers: ['sticker12.png', 'sticker16.png',  'sticker17.png', 'sticker18.png'], motion: 'lounge', particle: '✨' }, // 4: Ho Chi Minh Rooftop
  { stickers: ['sticker19.png', 'sticker20.png',  'sticker21.png', 'sticker12.png'], motion: 'hop',    particle: '🍁' }, // 5: Autumn Maple
  { stickers: ['kiwi_cheer.png', 'sticker22.png', 'sticker18.png', 'sticker8.png'],  motion: 'cheer',  particle: '💛' }, // 6: Night Market
  { stickers: ['sticker6.png',  'sticker20.png',  'kiwi_cheer.png', 'sticker24.png'], motion: 'jump',  particle: '⭐' }, // 7: Rainbow Park
  { stickers: ['sticker25.png', 'sticker17.png',  'sticker19.png', 'sticker21.png'], motion: 'float',  particle: '♨️' }, // 8: Moonlight Onsen
  { stickers: ['sticker5.png',  'sticker7.png',   'sticker8.png',  'kiwi_cheer.png'], motion: 'sway',  particle: '💧' }, // 9: Jungle Waterfall
  { stickers: ['sticker21.png', 'sticker23.png',  'sticker15.png', 'sticker1.png'],  motion: 'zeroG',  particle: '✨' }, // 10: Cloud Castle
];

// Scenic outer spots for full-body Fruit Rabbits (generous size ~98~108px so full body & poses shine!)
const BG_GUEST_SPOTS = [
  { x: 960,  y: 88,  sz: 104, phase: 0.0, flip: false },
  { x: 64,   y: 500, sz: 96,  phase: 1.6, flip: false },
  { x: 1016, y: 540, sz: 96,  phase: 3.1, flip: false },
  { x: 82,   y: 948, sz: 108, phase: 4.5, flip: false },
];

export class BattleView {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.engine = engine;
    this.imgCache = new Map();
    this.drag = null; // { fromSlot, x, y, hoverSlot }
    this.time = 0;

    this.canvas.width = FIELD_W;
    this.canvas.height = FIELD_H;
    this._preloadStaticFx();
    this._bindPointer();
  }

  _getImg(src) {
    if (!src) return null;
    if (this.imgCache.has(src)) return this.imgCache.get(src);
    const im = new Image();
    im.src = src;
    this.imgCache.set(src, im);
    return im;
  }

  _preloadStaticFx() {
    [
      'assets/fx/fx_juice_burst.png',
      'assets/fx/fx_sour_puff.png',
      'assets/fx/fx_fever_wave.png',
      'assets/fx/fx_sparkle.png',
      'assets/fx/fx_levelup_ring.png',
      'assets/fx/spawn_portal.png',
      'assets/ui/slot_pad.png',
      'assets/costume/hat_royal.webp',
      'assets/prop/base_counter.png',
      'assets/prop/prop_counter_wood.png',
    ].forEach((s) => this._getImg(s));
  }

  _toFieldCoords(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - r.left) / r.width) * FIELD_W,
      y: ((clientY - r.top) / r.height) * FIELD_H,
    };
  }

  _findSlotAt(x, y, radius = 64) {
    const slots = this.engine.run.branch.slots;
    const maxS = this.engine.getMaxSlots();
    let best = -1;
    let bestD = radius;
    for (let i = 0; i < maxS; i++) {
      const d = Math.hypot(slots[i][0] - x, slots[i][1] - y);
      if (d < bestD) { bestD = d; best = i; }
    }
    return best;
  }

  _bindPointer() {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.engine.run.ended || this.engine.run.pendingCards) return;
      const pt = this._toFieldCoords(e.clientX, e.clientY);
      const slot = this._findSlotAt(pt.x, pt.y, 68);
      if (slot >= 0 && this.engine.run.field[slot]) {
        this.engine.run.selectedSlot = slot;
        this.drag = { fromSlot: slot, x: pt.x, y: pt.y, hoverSlot: slot, moved: false, startX: pt.x, startY: pt.y };
        this.canvas.setPointerCapture?.(e.pointerId);
      } else {
        this.engine.run.selectedSlot = null;
      }
    });

    this.canvas.addEventListener('pointermove', (e) => {
      if (!this.drag) return;
      const pt = this._toFieldCoords(e.clientX, e.clientY);
      this.drag.x = pt.x;
      this.drag.y = pt.y;
      if (Math.hypot(pt.x - this.drag.startX, pt.y - this.drag.startY) > 18) {
        this.drag.moved = true;
      }
      this.drag.hoverSlot = this._findSlotAt(pt.x, pt.y, 70);
    });

    const finishDrag = (e) => {
      if (!this.drag) return;
      const d = this.drag;
      this.drag = null;

      // Check if dropped onto trash button in DOM
      const trashEl = document.getElementById('btn-trash');
      if (d.moved && trashEl) {
        const tr = trashEl.getBoundingClientRect();
        if (e.clientX >= tr.left - 12 && e.clientX <= tr.right + 12 && e.clientY >= tr.top - 12 && e.clientY <= tr.bottom + 12) {
          this.engine.trashSlot(d.fromSlot);
          return;
        }
      }

      if (d.moved && d.hoverSlot >= 0 && d.hoverSlot !== d.fromSlot) {
        this.engine.dropSlot(d.fromSlot, d.hoverSlot);
      }
    };

    this.canvas.addEventListener('pointerup', finishDrag);
    this.canvas.addEventListener('pointercancel', () => { this.drag = null; });
  }

  render(dt = 0.016) {
    this.time += dt;
    const ctx = this.ctx;
    const r = this.engine.run;
    if (!r) return;

    ctx.clearRect(0, 0, FIELD_W, FIELD_H);

    // 1. Canvas stays transparent over .battle-wrap's single full-bleed cafe backdrop
    //    (prevents any top/bottom horizontal seam on tall mobile screens!).
    // 1b. Lively full-body official Fruit Rabbit background guests (zero ear hats, auto-dodging portal/base!)
    const branchIdx = r.branchId % BRANCH_BG_THEMES.length;
    const theme = BRANCH_BG_THEMES[branchIdx] || BRANCH_BG_THEMES[0];
    for (let i = 0; i < BG_GUEST_SPOTS.length; i++) {
      const sp = BG_GUEST_SPOTS[i];
      // Auto-mirror corner guests if random road portal/base occupies that corner!
      let gx = sp.x;
      let gFlip = sp.flip;
      const startPt0 = r.pathMeta[0]?.pts[0];
      const endPt0 = r.pathMeta[0]?.pts[r.pathMeta[0].pts.length - 1];
      if (startPt0 && Math.hypot(gx - startPt0[0], sp.y - startPt0[1]) < 150) {
        gx = FIELD_W - gx;
        gFlip = !gFlip;
      }
      if (endPt0 && Math.hypot(gx - endPt0[0], sp.y - endPt0[1]) < 170) {
        gx = FIELD_W - gx;
        gFlip = !gFlip;
      }
      const stFile = theme.stickers[i % theme.stickers.length];
      const gImg = this._getImg(`assets/stickers/${stFile}`);
      if (!gImg || !gImg.complete || gImg.naturalWidth <= 0) continue;
      const drawSz = sp.sz;

      const t = this.time + sp.phase;
      let dx = 0;
      let dy = 0;
      let rot = 0;
      let sx = 1;
      let sy = 1;

      if (theme.motion === 'cheer') {
        const s = Math.abs(Math.sin(t * 3.1));
        dy = -s * 12;
        sx = 1 + (1 - s) * 0.08;
        sy = 1 - (1 - s) * 0.07;
        rot = Math.sin(t * 3.1) * 0.1;
      } else if (theme.motion === 'sway') {
        dx = Math.sin(t * 2.1) * 7;
        dy = -Math.abs(Math.sin(t * 2.1)) * 5;
        rot = Math.sin(t * 2.1) * 0.14;
      } else if (theme.motion === 'shiver') {
        dx = Math.sin(t * 14) * 1.8;
        dy = -Math.abs(Math.sin(t * 2.6)) * 6;
        sx = 1.03;
        sy = 0.97;
      } else if (theme.motion === 'lounge') {
        dy = Math.sin(t * 1.9) * 5;
        rot = Math.sin(t * 1.4) * 0.08;
      } else if (theme.motion === 'hop') {
        const s = Math.pow(Math.abs(Math.sin(t * 2.8)), 0.7);
        dy = -s * 16;
        sx = 1 + (1 - s) * 0.1;
        sy = 1 - (1 - s) * 0.09;
      } else if (theme.motion === 'jump') {
        const s = Math.abs(Math.sin(t * 3.4));
        dy = -s * 20;
        rot = Math.sin(t * 3.4) * 0.18;
        sx = 1 - s * 0.06;
        sy = 1 + s * 0.08;
      } else if (theme.motion === 'float') {
        dy = Math.sin(t * 1.8) * 7;
        rot = Math.sin(t * 1.2) * 0.06;
        sx = 1 + Math.sin(t * 1.8) * 0.04;
        sy = 1 - Math.sin(t * 1.8) * 0.04;
      } else if (theme.motion === 'zeroG') {
        dy = -8 + Math.sin(t * 2.0) * 11;
        dx = Math.cos(t * 1.3) * 6;
        rot = Math.sin(t * 1.6) * 0.12;
      }

      ctx.save();
      ctx.translate(gx + dx, sp.y + dy);
      // Soft ground shadow
      ctx.fillStyle = 'rgba(90, 62, 43, 0.16)';
      ctx.beginPath();
      ctx.ellipse(0, drawSz * 0.42 - dy * 0.55, drawSz * 0.34, drawSz * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.rotate(rot);
      ctx.scale((gFlip ? -1 : 1) * sx, sy);
      ctx.globalAlpha = 0.96;
      ctx.drawImage(gImg, -drawSz / 2, -drawSz / 2, drawSz, drawSz);
      ctx.restore();

      // Theme-matched floating particle (blossom, snowflake, maple leaf, star, steam)
      const pCycle = (t * 0.55) % 1;
      const px = gx + Math.sin(t * 2.2) * 18;
      const py = sp.y - sp.sz * 0.48 - pCycle * 36;
      ctx.save();
      ctx.globalAlpha = Math.sin(pCycle * Math.PI) * 0.9;
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(theme.particle, px, py);
      ctx.restore();
    }

    // 2. Enemy Paths (Distinct road visual style per mode: dashed / cobble / neon!)
    const decor = r.branch.roadDecor || 'dashed';
    for (const pm of r.pathMeta) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (decor === 'neon' || decor === 'prism' || decor === 'rainbow') {
        ctx.shadowColor = r.branch.pathBorder;
        ctx.shadowBlur = decor === 'prism' ? 22 : 16;
      }

      // Outer road border
      ctx.strokeStyle = r.branch.pathBorder;
      ctx.lineWidth = decor === 'cobble' || decor === 'royal' ? 78 : 74;
      ctx.beginPath();
      pm.pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();

      ctx.shadowBlur = 0;

      // Inner road fill
      ctx.strokeStyle = r.branch.pathColor;
      ctx.lineWidth = 60;
      ctx.stroke();

      // Mode-specific center road decoration (6 distinct themes!)
      if (decor === 'cobble') {
        ctx.setLineDash([4, 24]);
        ctx.strokeStyle = r.branch.dashColor || 'rgba(180, 120, 100, 0.5)';
        ctx.lineWidth = 14;
        ctx.stroke();
      } else if (decor === 'neon') {
        ctx.setLineDash([22, 12]);
        ctx.strokeStyle = r.branch.dashColor || 'rgba(255, 230, 150, 0.78)';
        ctx.lineWidth = 5;
        ctx.stroke();
      } else if (decor === 'royal') {
        ctx.setLineDash([18, 10, 4, 10]);
        ctx.strokeStyle = r.branch.dashColor || 'rgba(255, 214, 102, 0.85)';
        ctx.lineWidth = 7;
        ctx.stroke();
      } else if (decor === 'rainbow') {
        const grad = ctx.createLinearGradient(0, 0, FIELD_W, FIELD_H);
        grad.addColorStop(0, '#FF5E8A');
        grad.addColorStop(0.25, '#F5B82E');
        grad.addColorStop(0.5, '#34D399');
        grad.addColorStop(0.75, '#38BDF8');
        grad.addColorStop(1, '#A855F7');
        ctx.setLineDash([20, 14]);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 8;
        ctx.stroke();
      } else if (decor === 'prism') {
        ctx.setLineDash([8, 12]);
        ctx.strokeStyle = r.branch.dashColor || 'rgba(250, 204, 21, 0.9)';
        ctx.lineWidth = 9;
        ctx.stroke();
      } else {
        ctx.setLineDash([16, 18]);
        ctx.strokeStyle = r.branch.dashColor || 'rgba(200, 164, 106, 0.38)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }
      ctx.restore();

      // Spawn Portal Swirl at path start (spawn_portal.png!)
      const [sx, sy] = pm.pts[0];
      const portalImg = this._getImg('assets/fx/spawn_portal.png');
      ctx.save();
      ctx.translate(sx, sy + 14);
      ctx.rotate(this.time * 1.1);
      if (portalImg && portalImg.complete && portalImg.naturalWidth > 0) {
        const ps = 88 + Math.sin(this.time * 4) * 5;
        ctx.drawImage(portalImg, -ps / 2, -ps / 2, ps, ps);
      } else {
        ctx.fillStyle = '#75C963';
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Cafe Counter Base at end of first path (base_counter.png — generously sized & edge-safe!)
    const endPt = r.pathMeta[0].pts[r.pathMeta[0].pts.length - 1];
    const baseCx = Math.max(128, Math.min(FIELD_W - 128, endPt[0]));
    const baseCy = Math.min(FIELD_H - 68, endPt[1] - 24);
    const baseImg = this._getImg('assets/prop/base_counter.png');
    if (baseImg && baseImg.complete && baseImg.naturalWidth > 0) {
      ctx.drawImage(baseImg, baseCx - 122, baseCy - 74, 244, 148);
    } else {
      ctx.fillStyle = '#C8A46A';
      ctx.fillRect(baseCx - 72, baseCy - 36, 144, 72);
    }
    // Freshness badge on base
    ctx.save();
    ctx.fillStyle = 'rgba(255, 93, 143, 0.96)';
    ctx.beginPath();
    ctx.roundRect(baseCx - 48, baseCy + 34, 96, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`❤️ ${r.freshness}`, baseCx, baseCy + 56);
    ctx.restore();

    // 3. 18~22 Tower Placement Slots (slot_pad.png!)
    const slots = r.branch.slots;
    const maxS = this.engine.getMaxSlots();
    const padImg = this._getImg('assets/ui/slot_pad.png');
    for (let i = 0; i < maxS; i++) {
      const [x, y] = slots[i];
      const isHover = this.drag && this.drag.moved && this.drag.hoverSlot === i;
      const isSel = r.selectedSlot === i;
      ctx.save();
      if (padImg && padImg.complete && padImg.naturalWidth > 0) {
        const ps = isHover ? 122 : 112;
        ctx.drawImage(padImg, x - ps / 2, y - ps / 2, ps, ps);
        if (isHover || isSel) {
          ctx.strokeStyle = isHover ? '#489762' : '#FF5D8F';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(x, y, 54, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = isHover ? 'rgba(98, 181, 125, 0.35)' : 'rgba(255, 251, 242, 0.85)';
        ctx.strokeStyle = isHover ? '#489762' : isSel ? '#FF5D8F' : '#D9B77F';
        ctx.lineWidth = isHover || isSel ? 5 : 3;
        ctx.beginPath();
        ctx.arc(x, y, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Selected Unit Range Ring
    const rangeSlot = this.drag ? this.drag.fromSlot : r.selectedSlot;
    if (rangeSlot !== null && r.field[rangeSlot]) {
      const u = r.field[rangeSlot];
      const stats = this.engine.getUnitStats(u, rangeSlot);
      const cx = this.drag && this.drag.moved ? this.drag.x : slots[rangeSlot][0];
      const cy = this.drag && this.drag.moved ? this.drag.y : slots[rangeSlot][1];
      ctx.save();
      ctx.fillStyle = 'rgba(255, 126, 157, 0.12)';
      ctx.strokeStyle = 'rgba(255, 93, 143, 0.65)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.arc(cx, cy, stats.rangePx, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 5. Chain Synergy Pastel Beams (Spec 4.1)
    for (const link of r.synergyLinks) {
      ctx.save();
      ctx.strokeStyle = link.color;
      ctx.globalAlpha = 0.6 + Math.sin(this.time * 6) * 0.2;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(link.x1, link.y1);
      ctx.lineTo(link.x2, link.y2);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Field Fruit Rabbit Units (with Tier T1~T4 Visuals!)
    const crownImg = this._getImg('assets/costume/hat_royal.webp');
    const ringImg = this._getImg('assets/fx/fx_levelup_ring.png');
    for (let i = 0; i < maxS; i++) {
      const u = r.field[i];
      if (!u) continue;
      if (this.drag && this.drag.moved && this.drag.fromSlot === i) continue; // drawn as ghost
      this._drawUnit(ctx, u, slots[i][0], slots[i][1], crownImg, ringImg);
    }

    // 7. Enemies & Bosses (User's 10 Custom Defense PNGs!)
    for (const e of r.enemies) {
      const im = this._getImg(e.img);
      const bob = Math.sin(this.time * 8 + e.id) * 4;
      ctx.save();
      ctx.translate(e.x, e.y + bob);

      // Shadow
      ctx.fillStyle = 'rgba(90, 62, 43, 0.22)';
      ctx.beginPath();
      ctx.ellipse(0, e.size * 0.42, e.size * 0.36, e.size * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Boss shield aura
      if (e.shieldTimer > 0) {
        ctx.strokeStyle = '#60A5FA';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(0, 0, e.size * 0.62, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (e.flash > 0) ctx.filter = 'brightness(1.65)';
      if (im && im.complete && im.naturalWidth > 0) {
        ctx.drawImage(im, -e.size / 2, -e.size / 2, e.size, e.size);
      } else {
        ctx.fillStyle = '#84CC16';
        ctx.beginPath();
        ctx.arc(0, 0, e.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.filter = 'none';

      // Status dots (slow/poison/stun)
      if (e.slowTimer > 0) {
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(-e.size * 0.3, -e.size * 0.4, 6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (e.dotStacks > 0) {
        ctx.fillStyle = '#A855F7';
        ctx.beginPath();
        ctx.arc(e.size * 0.3, -e.size * 0.4, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // HP Bar
      const bw = e.isBoss ? 92 : 48;
      const bh = e.isBoss ? 10 : 7;
      const by = -e.size * 0.58 - 6;
      const ratio = Math.max(0, Math.min(1, e.hp / e.maxHp));
      ctx.fillStyle = 'rgba(58, 38, 24, 0.65)';
      ctx.fillRect(-bw / 2, by, bw, bh);
      ctx.fillStyle = e.isBoss ? '#FF4D6D' : '#62B57D';
      ctx.fillRect(-bw / 2 + 1, by + 1, (bw - 2) * ratio, bh - 2);
      ctx.restore();
    }

    // 8. Projectiles (Zero-image crisp glowing canvas orbs per spec!)
    for (const p of r.projectiles) {
      ctx.save();
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(p.x - p.size * 0.28, p.y - p.size * 0.28, p.size * 0.32, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 9. FX Particles (juice burst, sour puff, sparkle, levelup ring, floating sun)
    for (const fx of r.effects) {
      const p = 1 - fx.life / fx.maxLife;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p);
      if (fx.type === 'float') {
        ctx.font = 'bold 22px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = fx.color || '#F59E0B';
        ctx.fillText(fx.text, fx.x, fx.y - p * 36);
      } else if (fx.type === 'confetti') {
        ctx.translate(fx.x, fx.y);
        ctx.rotate(fx.rot || 0);
        ctx.fillStyle = fx.color || '#FF5E8A';
        ctx.fillRect(-fx.size / 2, -fx.size * 0.32, fx.size, fx.size * 0.64);
      } else if (fx.type === 'gradeRing') {
        this._drawGradeRing(ctx, fx, p);
      } else if (fx.type === 'gradeBurst') {
        this._drawGradeBurst(ctx, fx, p);
      } else if (fx.type === 'gradeSpark') {
        ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.fillStyle = fx.color || '#F59E0B';
        ctx.shadowColor = fx.color || '#F59E0B';
        ctx.shadowBlur = 10;
        ctx.translate(fx.x, fx.y);
        ctx.rotate(p * 3);
        const s = fx.size || 7;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const rr = k % 2 === 0 ? s : s * 0.38;
          const ang = (Math.PI / 4) * k - Math.PI / 2;
          if (k === 0) ctx.moveTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
          else ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        const map = {
          juice: 'assets/fx/fx_juice_burst.png',
          puff: 'assets/fx/fx_sour_puff.png',
          sparkle: 'assets/fx/fx_sparkle.png',
          ring: 'assets/fx/fx_levelup_ring.png',
        };
        const im = this._getImg(map[fx.type]);
        const sz = (fx.r || 60) * (0.65 + p * 0.75);
        if (im && im.complete && im.naturalWidth > 0) {
          ctx.drawImage(im, fx.x - sz / 2, fx.y - sz / 2, sz, sz);
        }
      }
      ctx.restore();
    }

    // 10. Harvest Fever Wave Mask Overlay
    if (r.feverTimer > 0) {
      const waveImg = this._getImg('assets/fx/fx_fever_wave.png');
      ctx.save();
      ctx.globalAlpha = 0.55;
      if (waveImg && waveImg.complete && waveImg.naturalWidth > 0) {
        const yOff = ((this.time * 420) % (FIELD_H + 260)) - 260;
        ctx.drawImage(waveImg, 0, yOff, FIELD_W, 240);
      } else {
        ctx.fillStyle = 'rgba(255, 180, 200, 0.22)';
        ctx.fillRect(0, 0, FIELD_W, FIELD_H);
      }
      ctx.restore();
    }

    // 11. Dragged Ghost Rabbit on top
    if (this.drag && this.drag.moved && r.field[this.drag.fromSlot]) {
      this._drawUnit(ctx, r.field[this.drag.fromSlot], this.drag.x, this.drag.y, crownImg, ringImg, 1.15);
    }
  }

  _drawGradeRing(ctx, fx, p) {
    const color = fx.color || '#94A3B8';
    const glow = fx.glow || color;
    const grade = fx.grade || 'common';
    const ease = 1 - Math.pow(1 - p, 2);
    ctx.save();
    ctx.translate(fx.x, fx.y);
    ctx.globalAlpha = Math.max(0, 1 - p);
    ctx.strokeStyle = color;
    ctx.shadowColor = glow;
    ctx.shadowBlur = grade === 'legend' ? 26 : grade === 'epic' ? 20 : 12;
    ctx.lineWidth = grade === 'legend' ? 9 : grade === 'epic' ? 7 : 5;
    ctx.beginPath();
    ctx.arc(0, 0, 46 + ease * ((fx.r || 84) - 40), 0, Math.PI * 2);
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#FFFFFF';
    ctx.globalAlpha = Math.max(0, 1 - p) * 0.85;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 40 + ease * ((fx.r || 84) - 46), 0, Math.PI * 2);
    ctx.stroke();

    // Radiating light rays for Epic / Legend reveal
    if (grade === 'epic' || grade === 'legend') {
      const rays = grade === 'legend' ? 14 : 8;
      ctx.globalAlpha = Math.max(0, 1 - p) * 0.9;
      ctx.strokeStyle = glow;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 14;
      ctx.lineWidth = grade === 'legend' ? 5 : 3.5;
      ctx.lineCap = 'round';
      const spin = this.time * (grade === 'legend' ? 1.8 : 1.1);
      const r1 = 34;
      const r2 = (grade === 'legend' ? 66 : 56) + ease * 22;
      for (let i = 0; i < rays; i++) {
        const a = spin + (Math.PI * 2 * i) / rays;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _drawGradeBurst(ctx, fx, p) {
    const color = fx.color || '#94A3B8';
    const glow = fx.glow || color;
    const grade = fx.grade || 'common';
    const count = grade === 'legend' ? 12 : grade === 'epic' ? 9 : grade === 'rare' ? 7 : 5;
    const spread = (fx.r || 66) * (0.5 + Math.min(1, p * 2.2) * 0.7);
    ctx.save();
    ctx.translate(fx.x, fx.y);
    ctx.globalAlpha = Math.max(0, 1 - p);
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + p * 0.8;
      ctx.fillStyle = i % 2 === 0 ? color : glow;
      ctx.shadowColor = glow;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * spread, Math.sin(a) * spread, (grade === 'legend' ? 4.5 : 3.5) * (1 - p * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawUnit(ctx, u, x, y, crownImg, ringImg, extraScale = 1) {
    const cls = CLASSES[u.cls];
    const bounce = u.spawnAnim > 0 ? 1 + Math.sin(u.spawnAnim * Math.PI) * 0.25 : 1;
    const sc = bounce * extraScale;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(sc, sc);

    // T4 Golden Rotating Aura Ring
    if (u.tier === 4 && ringImg && ringImg.complete && ringImg.naturalWidth > 0) {
      ctx.save();
      ctx.rotate(this.time * 1.5);
      ctx.drawImage(ringImg, -67, -67, 134, 134);
      ctx.restore();
    } else if (u.tier >= 2) {
      ctx.strokeStyle = u.tier === 3 ? '#FF7E9D' : cls.color;
      ctx.lineWidth = u.tier === 3 ? 5 : 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Original Fruit Rabbit PNG untouched (scaled up for crisp mobile visibility!)
    const im = this._getImg(rabbitImgUrl(u.key));
    if (u.stunTimer > 0) ctx.filter = 'grayscale(0.8) opacity(0.65)';
    if (im && im.complete && im.naturalWidth > 0) {
      ctx.drawImage(im, -52, -56, 104, 104);
    }
    ctx.filter = 'none';

    // Gacha grade reveal ring + star badge (temporary, fades out after summon)
    if (u.revealTimer > 0 && GRADES[u.grade]) {
      const gr = GRADES[u.grade];
      const fade = Math.min(1, u.revealTimer / 0.45);
      const pulse = 1 + Math.sin(this.time * 12) * 0.045;
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.strokeStyle = gr.color;
      ctx.shadowColor = gr.glow || gr.color;
      ctx.shadowBlur = u.grade === 'legend' ? 24 : u.grade === 'epic' ? 18 : 10;
      ctx.lineWidth = u.grade === 'legend' ? 7 : u.grade === 'epic' ? 6 : 4.5;
      ctx.beginPath();
      ctx.arc(0, 0, 58 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      if (u.grade === 'legend') {
        ctx.strokeStyle = gr.glow || '#FCD34D';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 67 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }
      const stars = '★'.repeat(gr.stars || 1);
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const tw = ctx.measureText(stars).width;
      ctx.shadowBlur = 4;
      ctx.fillStyle = 'rgba(58, 38, 24, 0.8)';
      ctx.beginPath();
      ctx.roundRect(-tw / 2 - 12, -94, tw + 24, 28, 14);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = gr.glow || '#FFFFFF';
      ctx.fillText(stars, 0, -79);
      ctx.restore();
    }

    // (No crown/hat above ears — keep original Fruit Rabbit ears 100% clean!)

    // Tier Pill Badge
    ctx.fillStyle = u.tier === 4 ? '#F59E0B' : u.tier === 3 ? '#EC4899' : u.tier === 2 ? '#3B82F6' : '#5A3E2B';
    ctx.beginPath();
    ctx.roundRect(18, 22, 34, 24, 11);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`T${u.tier}`, 35, 39);
    ctx.restore();
  }
}
