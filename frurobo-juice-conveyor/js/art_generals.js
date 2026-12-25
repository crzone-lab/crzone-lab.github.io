// ============================================================================
//  art_generals.js — the three GENERAL BUG BOTS (bosses)
//  Primary path: 3D toy-mecha WebP sprites (art_sprites.js) + phase-2 aura.
//  Fallback path: procedural & layered canvas drawings (kept below).
// ============================================================================
import { getGeneralSprite, getGeneralSilhouette } from './art_sprites.js';

const OL = '#140B08';
const TAU = Math.PI * 2;
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }
function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
function stroke(ctx, c = OL, lw = 4) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function fill(ctx, c) { ctx.fillStyle = c; ctx.fill(); }
function sph(ctx, x, y, rx, ry, c1, c2, c3, rot = 0) { const g = ctx.createRadialGradient(x - rx * 0.36, y - ry * 0.46, rx * 0.06, x, y, Math.max(rx, ry) * 1.12); g.addColorStop(0, c1); g.addColorStop(0.5, c2); g.addColorStop(1, c3); ell(ctx, x, y, rx, ry, rot); ctx.fillStyle = g; ctx.fill(); }
function metal(ctx, x, y, rx, ry, rot, hi, mid, lo) { const g = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry); g.addColorStop(0, hi); g.addColorStop(0.45, mid); g.addColorStop(0.62, mid); g.addColorStop(1, lo); ell(ctx, x, y, rx, ry, rot); ctx.fillStyle = g; ctx.fill(); }
function orb(ctx, x, y, r, c1, c2, pulse = 1) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3.2 * pulse); g.addColorStop(0, c1); g.addColorStop(0.28, c2); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.85; ell(ctx, x, y, r * 3.2 * pulse, r * 3.2 * pulse); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  const g2 = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r); g2.addColorStop(0, '#FFFFFF'); g2.addColorStop(0.35, c1); g2.addColorStop(1, c2);
  ell(ctx, x, y, r, r); ctx.fillStyle = g2; ctx.fill(); stroke(ctx, OL, 3);
}
function eg(ctx, x, y, r, color) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.8); g.addColorStop(0, color); g.addColorStop(0.4, color); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = 0.7; ell(ctx, x, y, r * 2.8, r * 2.8); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  ell(ctx, x, y, r, r * 1.15); fill(ctx, '#0A0A10'); stroke(ctx, '#000', 2);
  ell(ctx, x, y, r * 0.62, r * 0.82); fill(ctx, color);
  ell(ctx, x - r * 0.22, y - r * 0.3, r * 0.26, r * 0.3); fill(ctx, 'rgba(255,255,255,0.95)');
}
function baseShadow(ctx, rx, ry) { ctx.save(); ctx.globalAlpha = 0.5; ell(ctx, 0, ry, rx, ry * 0.3); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore(); }
function wingSet(ctx, t, spread, len, c1, c2, alpha = 0.5) {
  const fl = 0.5 + Math.sin(t * 6) * 0.3;
  for (let s = -1; s <= 1; s += 2) {
    ctx.save(); ctx.translate(s * 40, -60); ctx.rotate(s * (0.45 + fl * 0.35));
    const g = ctx.createLinearGradient(0, 0, s * len * 0.8, -len * 0.4); g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.globalAlpha = alpha; ell(ctx, s * len * 0.42, -len * 0.22, len * 0.5, len * 0.22, s * -0.45); ctx.fillStyle = g; ctx.fill();
    ctx.globalAlpha = alpha + 0.25; stroke(ctx, '#FFFFFF', 2.5);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * len * 0.82, -len * 0.4); stroke(ctx, 'rgba(255,255,255,0.6)', 1.8);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
//  G1 — STAGBLADE GENERAL (mecha stag beetle, crimson armor + gold pauldrons)
// ---------------------------------------------------------------------------
function stag(ctx, g) {
  const t = g.t, p = 0.85 + Math.sin(t * 4) * 0.15, p2 = g.phase === 2;
  baseShadow(ctx, 150, 176);
  wingSet(ctx, t, 1, 150, p2 ? 'rgba(255,170,90,0.75)' : 'rgba(255,220,180,0.5)', 'rgba(255,120,40,0.1)', p2 ? 0.62 : 0.42);
  // legs (4 armored)
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 2; i++) {
    const bx = s * 80, by = 40 + i * 52; const sw = Math.sin(t * 3 + i * 1.4 + (s > 0 ? 1.6 : 0)) * 12;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(s * 132, by + 22 + sw); ctx.lineTo(s * 142, by + 68 + sw * 0.4);
    stroke(ctx, OL, 30); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(s * 132, by + 22 + sw); ctx.lineTo(s * 142, by + 68 + sw * 0.4); stroke(ctx, '#5B1E12', 20);
    ell(ctx, s * 132, by + 22 + sw, 17, 17); metal(ctx, s * 132, by + 22 + sw, 14, 14, 0, '#FFC58A', '#C25A2E', '#5C1E0E'); ell(ctx, s * 132, by + 22 + sw, 14, 14); stroke(ctx, OL, 3.5);
  }
  // abdomen armor
  sph(ctx, 0, -66, 104, 78, '#FF9B62', '#B33A22', '#4A130C', 0); ell(ctx, 0, -66, 104, 78); stroke(ctx, OL, 5);
  ctx.save(); ell(ctx, 0, -66, 104, 78); ctx.clip(); ctx.fillStyle = 'rgba(40,10,6,0.45)'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(0, -66 + i * 30, 120, 11, 0, 0, TAU); ctx.fill(); } ctx.restore();
  // gold armor trim over abdomen
  ctx.beginPath(); ctx.moveTo(-96, -44); ctx.quadraticCurveTo(0, -132, 96, -44); ctx.quadraticCurveTo(60, -84, 0, -88); ctx.quadraticCurveTo(-60, -84, -96, -44); ctx.closePath();
  const tg = ctx.createLinearGradient(-96, -130, 96, -40); tg.addColorStop(0, '#FFF6C2'); tg.addColorStop(0.45, '#FFC53D'); tg.addColorStop(1, '#A8640A'); ctx.fillStyle = tg; ctx.fill(); stroke(ctx, OL, 4.5);
  // torso (front armor)
  sph(ctx, 0, 22, 96, 86, '#FF9A70', '#A93220', '#3F100A'); ell(ctx, 0, 22, 96, 86); stroke(ctx, OL, 5);
  // chest plate gold
  ctx.beginPath(); ctx.moveTo(-58, -12); ctx.lineTo(58, -12); ctx.lineTo(72, 46); ctx.lineTo(34, 84); ctx.lineTo(-34, 84); ctx.lineTo(-72, 46); ctx.closePath();
  const cg = ctx.createLinearGradient(-70, -12, 70, 84); cg.addColorStop(0, '#FFE9A3'); cg.addColorStop(0.4, '#E7A42A'); cg.addColorStop(0.62, '#B97310'); cg.addColorStop(1, '#6E3D04'); ctx.fillStyle = cg; ctx.fill(); stroke(ctx, OL, 4.5);
  // chest core
  orb(ctx, 0, 30, 26, '#FFE066', '#FF7A1F', p);
  // shoulder pauldrons
  for (let s = -1; s <= 1; s += 2) {
    ctx.save(); ctx.translate(s * 112, -8); ctx.rotate(s * 0.18);
    sph(ctx, 0, 0, 56, 46, '#FFF2B0', '#FFC53D', '#96560A'); ell(ctx, 0, 0, 56, 46); stroke(ctx, OL, 5);
    ell(ctx, -s * 12, -16, 24, 12, s * -0.3); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
    // spike
    ctx.beginPath(); ctx.moveTo(s * 30, -20); ctx.lineTo(s * 72, -58); ctx.lineTo(s * 40, 6); ctx.closePath(); const sg = ctx.createLinearGradient(s * 30, -58, s * 60, 0); sg.addColorStop(0, '#FFFFFF'); sg.addColorStop(1, '#B97310'); ctx.fillStyle = sg; ctx.fill(); stroke(ctx, OL, 4);
    ctx.restore();
  }
  // arms + claws
  for (let s = -1; s <= 1; s += 2) {
    const sw = Math.sin(t * 2.5 + (s > 0 ? 1.6 : 0)) * 8;
    ctx.beginPath(); ctx.moveTo(s * 118, 34); ctx.lineTo(s * 136, 100 + sw); stroke(ctx, OL, 44); ctx.beginPath(); ctx.moveTo(s * 118, 34); ctx.lineTo(s * 136, 100 + sw); stroke(ctx, '#8E2A1A', 32);
    // claw pincer
    ctx.save(); ctx.translate(s * 136, 116 + sw); ctx.rotate(s * 0.12);
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-46, 44, -14, 78); ctx.quadraticCurveTo(-4, 46, 4, 8); ctx.closePath(); const g1 = ctx.createLinearGradient(-40, 0, 0, 78); g1.addColorStop(0, '#FFE9A3'); g1.addColorStop(0.5, '#D08A1C'); g1.addColorStop(1, '#5E3404'); ctx.fillStyle = g1; ctx.fill(); stroke(ctx, OL, 4);
    ctx.beginPath(); ctx.moveTo(26, 0); ctx.quadraticCurveTo(46, 44, 14, 78); ctx.quadraticCurveTo(4, 46, -4, 8); ctx.closePath(); ctx.fillStyle = g1; ctx.fill(); stroke(ctx, OL, 4);
    ctx.restore();
  }
  // head helmet
  sph(ctx, 0, 88, 70, 54, '#FFB088', '#B33A22', '#4A130C'); ell(ctx, 0, 88, 70, 54); stroke(ctx, OL, 5);
  // face mask
  ctx.beginPath(); ctx.moveTo(-44, 82); ctx.lineTo(-30, 122); ctx.lineTo(0, 136); ctx.lineTo(30, 122); ctx.lineTo(44, 82); ctx.closePath();
  const mg = ctx.createLinearGradient(0, 82, 0, 136); mg.addColorStop(0, '#FFE9A3'); mg.addColorStop(1, '#A8640A'); ctx.fillStyle = mg; ctx.fill(); stroke(ctx, OL, 4);
  eg(ctx, -24, 96, 10, p2 ? '#FF4D2E' : '#FFB02E'); eg(ctx, 24, 96, 10, p2 ? '#FF4D2E' : '#FFB02E');
  // giant crown pincer horns
  for (let s = -1; s <= 1; s += 2) {
    ctx.save(); ctx.translate(s * 34, 62); ctx.rotate(s * (p2 ? 0.06 : 0.14));
    ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(s * 96, -18, s * 78, -112); ctx.quadraticCurveTo(s * 52, -60, s * 18, -44); ctx.quadraticCurveTo(s * 10, -20, 14, 0); ctx.closePath();
    const hg = ctx.createLinearGradient(0, 0, s * 90, -110); hg.addColorStop(0, '#FFE2A0'); hg.addColorStop(0.45, '#E08A1E'); hg.addColorStop(1, '#FFD45E'); ctx.fillStyle = hg; ctx.fill(); stroke(ctx, OL, 5);
    ctx.beginPath(); ctx.moveTo(s * 22, -34); ctx.quadraticCurveTo(s * 52, -56, s * 68, -92); stroke(ctx, 'rgba(255,255,255,0.55)', 4);
    // inner teeth
    for (let i = 0; i < 3; i++) { const k = i / 3; ctx.beginPath(); ctx.moveTo(s * (30 + k * 40), -56 - k * 22); ctx.lineTo(s * (18 + k * 34), -46 - k * 20); stroke(ctx, '#5E3404', 3); }
    ctx.restore();
  }
  // crown jewel
  ctx.beginPath(); ctx.moveTo(-22, 56); ctx.lineTo(-26, 22); ctx.lineTo(-8, 40); ctx.lineTo(0, 14); ctx.lineTo(8, 40); ctx.lineTo(26, 22); ctx.lineTo(22, 56); ctx.closePath();
  const kg = ctx.createLinearGradient(0, 14, 0, 56); kg.addColorStop(0, '#FFF8D0'); kg.addColorStop(1, '#FFB01F'); ctx.fillStyle = kg; ctx.fill(); stroke(ctx, OL, 4);
  ell(ctx, 0, 44, 8, 8); fill(ctx, '#FF4D2E'); stroke(ctx, OL, 2.5);
}

// ---------------------------------------------------------------------------
//  G2 — HERCULES COMMANDER (purple/gold, Y horn, twin shoulder cannons)
// ---------------------------------------------------------------------------
function hercules(ctx, g) {
  const t = g.t, p = 0.85 + Math.sin(t * 4) * 0.15, p2 = g.phase === 2;
  baseShadow(ctx, 165, 186);
  // back shield plates
  for (let s = -1; s <= 1; s += 2) {
    ctx.save(); ctx.translate(s * 128, -38 + Math.sin(t * 2 + s) * 4); ctx.rotate(s * 0.25);
    ctx.beginPath(); ctx.moveTo(-44, -66); ctx.lineTo(44, -48); ctx.lineTo(40, 70); ctx.lineTo(0, 88); ctx.lineTo(-40, 70); ctx.closePath();
    const g1 = ctx.createLinearGradient(-44, -66, 44, 88); g1.addColorStop(0, '#D9C2FF'); g1.addColorStop(0.4, '#6A44C9'); g1.addColorStop(0.65, '#3E2484'); g1.addColorStop(1, '#1E0F4A'); ctx.fillStyle = g1; ctx.fill(); stroke(ctx, OL, 5);
    ctx.beginPath(); ctx.moveTo(-28, -44); ctx.lineTo(28, -32); ctx.lineTo(26, 54); ctx.lineTo(0, 68); ctx.lineTo(-26, 54); ctx.closePath(); stroke(ctx, '#FFD45E', 3.5);
    ell(ctx, 0, 8, 10, 10); fill(ctx, '#FFD45E'); stroke(ctx, OL, 2.5);
    ctx.restore();
  }
  // legs
  for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 2; i++) {
    const bx = s * 86, by = 48 + i * 54; const sw = Math.sin(t * 2.6 + i * 1.5 + (s > 0 ? 1.7 : 0)) * 9;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(s * 136, by + 20 + sw); ctx.lineTo(s * 144, by + 66 + sw * 0.3);
    stroke(ctx, OL, 32); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(s * 136, by + 20 + sw); ctx.lineTo(s * 144, by + 66 + sw * 0.3); stroke(ctx, '#3E2484', 22);
    metal(ctx, s * 136, by + 20 + sw, 16, 16, 0, '#E2D0FF', '#6A44C9', '#2A1560'); ell(ctx, s * 136, by + 20 + sw, 16, 16); stroke(ctx, OL, 3.5);
  }
  // abdomen
  sph(ctx, 0, -62, 108, 80, '#B894FF', '#4B2AA6', '#190B42'); ell(ctx, 0, -62, 108, 80); stroke(ctx, OL, 5);
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.ellipse(0, -62 + i * 34, 100, 13, 0, 0.15, Math.PI - 0.15); stroke(ctx, '#FFD45E', 4); }
  // torso
  sph(ctx, 0, 26, 104, 92, '#C4A4FF', '#4B2AA6', '#180A40'); ell(ctx, 0, 26, 104, 92); stroke(ctx, OL, 5);
  // black-gold chest armor
  ctx.beginPath(); ctx.moveTo(-72, -16); ctx.lineTo(72, -16); ctx.lineTo(86, 48); ctx.lineTo(40, 92); ctx.lineTo(-40, 92); ctx.lineTo(-86, 48); ctx.closePath();
  const cg = ctx.createLinearGradient(-80, -16, 80, 92); cg.addColorStop(0, '#5E5A78'); cg.addColorStop(0.35, '#262238'); cg.addColorStop(0.6, '#141020'); cg.addColorStop(1, '#3A3350'); ctx.fillStyle = cg; ctx.fill(); stroke(ctx, OL, 5);
  ctx.beginPath(); ctx.moveTo(-66, -10); ctx.lineTo(66, -10); ctx.lineTo(78, 46); ctx.lineTo(36, 84); ctx.lineTo(-36, 84); ctx.lineTo(-78, 46); ctx.closePath(); stroke(ctx, '#FFD45E', 5);
  orb(ctx, 0, 34, 30, '#E8D0FF', '#8A4DFF', p);
  // shoulder cannons
  for (let s = -1; s <= 1; s += 2) {
    ctx.save(); ctx.translate(s * 124, -26); ctx.rotate(s * 0.1);
    sph(ctx, 0, 0, 62, 52, '#E2D0FF', '#6A44C9', '#2A1560'); ell(ctx, 0, 0, 62, 52); stroke(ctx, OL, 5);
    ell(ctx, -s * 14, -20, 26, 12, s * -0.3); ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fill();
    // cannon barrel pointing down
    ctx.save(); ctx.translate(s * 30, 18); ctx.rotate(s * 0.12);
    rr(ctx, -20, -14, 40, 96, 10); const bg = ctx.createLinearGradient(-20, 0, 20, 0); bg.addColorStop(0, '#4A4660'); bg.addColorStop(0.4, '#B8B4D0'); bg.addColorStop(0.6, '#6A6686'); bg.addColorStop(1, '#232038'); ctx.fillStyle = bg; ctx.fill(); stroke(ctx, OL, 5);
    rr(ctx, -24, 68, 48, 20, 8); fill(ctx, '#FFD45E'); stroke(ctx, OL, 4);
    ell(ctx, 0, 88, 15, 7); fill(ctx, p2 ? '#FF6BD0' : '#9C6BFF'); stroke(ctx, OL, 3);
    for (let i = 0; i < 3; i++) { rr(ctx, -22, 6 + i * 18, 44, 6, 3); fill(ctx, '#FFD45E'); }
    ctx.restore();
    ctx.restore();
  }
  // head
  sph(ctx, 0, 92, 66, 50, '#C9ACFF', '#4B2AA6', '#190B42'); ell(ctx, 0, 92, 66, 50); stroke(ctx, OL, 5);
  ctx.beginPath(); ctx.moveTo(-40, 86); ctx.lineTo(-26, 126); ctx.lineTo(0, 138); ctx.lineTo(26, 126); ctx.lineTo(40, 86); ctx.closePath(); const mg = ctx.createLinearGradient(0, 86, 0, 138); mg.addColorStop(0, '#FFEAB0'); mg.addColorStop(1, '#B0730E'); ctx.fillStyle = mg; ctx.fill(); stroke(ctx, OL, 4);
  eg(ctx, -22, 100, 10, p2 ? '#FF4DD2' : '#C59BFF'); eg(ctx, 22, 100, 10, p2 ? '#FF4DD2' : '#C59BFF');
  // giant Y horn
  ctx.beginPath(); ctx.moveTo(-30, 68); ctx.quadraticCurveTo(-26, 10, -4, -8); ctx.lineTo(-4, -70); ctx.lineTo(-18, -96); ctx.lineTo(0, -74); ctx.lineTo(18, -96); ctx.lineTo(4, -70); ctx.lineTo(4, -8); ctx.quadraticCurveTo(26, 10, 30, 68); ctx.closePath();
  const hg = ctx.createLinearGradient(-24, 68, 24, -96); hg.addColorStop(0, '#FFE9A8'); hg.addColorStop(0.45, '#E0A82E'); hg.addColorStop(1, '#FFF0B0'); ctx.fillStyle = hg; ctx.fill(); stroke(ctx, OL, 5);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75 + Math.sin(t * 5) * 0.2; ell(ctx, 0, -72, 12, 12); ctx.fillStyle = '#E7B0FF'; ctx.fill(); ctx.restore();
  if (g.shieldUp > 0) {
    // frontal shield bubble
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + Math.sin(t * 8) * 0.12;
    const gx = ctx.createRadialGradient(0, 40, 60, 0, 40, 210); gx.addColorStop(0, 'rgba(120,200,255,0)'); gx.addColorStop(0.8, 'rgba(90,180,255,0.55)'); gx.addColorStop(1, 'rgba(160,230,255,0.9)');
    ell(ctx, 0, 40, 205, 200); ctx.fillStyle = gx; ctx.fill(); ctx.globalAlpha = 0.9; ell(ctx, 0, 40, 205, 200); stroke(ctx, '#9FE0FF', 7);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
//  G3 — QUEEN BEE ADMIRAL (gold/black, crown, 4 wings, honeycomb cells)
// ---------------------------------------------------------------------------
function queen(ctx, g) {
  const t = g.t, p = 0.85 + Math.sin(t * 4) * 0.15, p2 = g.phase === 2;
  baseShadow(ctx, 130, 180);
  // 4 wings
  const fl = 0.5 + Math.sin(t * 9) * 0.35;
  for (let s = -1; s <= 1; s += 2) {
    for (let k = 0; k < 2; k++) {
      ctx.save(); ctx.translate(s * 34, -50 - k * 20); ctx.rotate(s * (0.5 + k * 0.3 + fl * 0.35));
      const len = k === 0 ? 190 : 140; const g1 = ctx.createLinearGradient(0, 0, s * len, -len * 0.35); g1.addColorStop(0, 'rgba(255,250,200,0.85)'); g1.addColorStop(0.6, 'rgba(255,220,120,0.45)'); g1.addColorStop(1, 'rgba(255,200,80,0.05)');
      ell(ctx, s * len * 0.45, -len * 0.18, len * 0.52, len * 0.2, s * -0.40); ctx.fillStyle = g1; ctx.fill(); stroke(ctx, 'rgba(255,255,255,0.8)', 3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * len * 0.9, -len * 0.36); stroke(ctx, 'rgba(255,240,170,0.8)', 2.5);
      ctx.beginPath(); ctx.moveTo(s * len * 0.25, 0); ctx.lineTo(s * len * 0.62, -len * 0.34); stroke(ctx, 'rgba(255,240,170,0.55)', 1.8);
      ctx.restore();
    }
  }
  // striped abdomen (missile pod)
  sph(ctx, 0, -66, 86, 76, '#FFE98A', '#F2A81C', '#7A4204'); ell(ctx, 0, -66, 86, 76); stroke(ctx, OL, 5);
  ctx.save(); ell(ctx, 0, -66, 86, 76); ctx.clip(); ctx.fillStyle = '#1E1408'; for (let i = -1; i <= 2; i++) ctx.fillRect(-100, -120 + i * 44 + 10, 200, 22); ctx.restore();
  ell(ctx, 0, -66, 86, 76); stroke(ctx, OL, 5);
  // missile pod hexagons
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
    const hx = -26 + i * 26, hy = -84 + j * 26 + (i % 2 ? 13 : 0);
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + 0.52; ctx.lineTo(hx + Math.cos(a) * 11, hy + Math.sin(a) * 11); } ctx.closePath(); fill(ctx, i % 2 === j % 2 ? '#C9D4DE' : '#8A99A8'); stroke(ctx, OL, 2.5);
    ell(ctx, hx, hy, 4, 4); fill(ctx, p2 ? '#FF4D4D' : '#FFB02E');
  }
  // torso armor
  sph(ctx, 0, 30, 84, 78, '#FFF0A8', '#E7A21C', '#6E3A04'); ell(ctx, 0, 30, 84, 78); stroke(ctx, OL, 5);
  ctx.beginPath(); ctx.moveTo(-52, -8); ctx.lineTo(52, -8); ctx.lineTo(64, 44); ctx.lineTo(28, 84); ctx.lineTo(-28, 84); ctx.lineTo(-64, 44); ctx.closePath();
  const cg = ctx.createLinearGradient(0, -8, 0, 84); cg.addColorStop(0, '#FFFBE0'); cg.addColorStop(0.4, '#FFC53D'); cg.addColorStop(1, '#A8640A'); ctx.fillStyle = cg; ctx.fill(); stroke(ctx, OL, 4.5);
  orb(ctx, 0, 36, 26, '#FFF6C0', '#FFB01F', p);
  // shoulders + arms
  for (let s = -1; s <= 1; s += 2) {
    sph(ctx, s * 100, 4, 46, 40, '#FFF0A8', '#E7A21C', '#6E3A04'); ell(ctx, s * 100, 4, 46, 40); stroke(ctx, OL, 5);
    const sw = Math.sin(t * 3 + (s > 0 ? 1.6 : 0)) * 10;
    ctx.beginPath(); ctx.moveTo(s * 108, 30); ctx.lineTo(s * 126, 92 + sw); stroke(ctx, OL, 36); ctx.beginPath(); ctx.moveTo(s * 108, 30); ctx.lineTo(s * 126, 92 + sw); stroke(ctx, '#3A2C14', 24);
    // blade hand
    ctx.beginPath(); ctx.moveTo(s * 126, 94 + sw); ctx.lineTo(s * 116, 146 + sw); ctx.lineTo(s * 144, 122 + sw); ctx.closePath(); const bg2 = ctx.createLinearGradient(s * 118, 94, s * 144, 146); bg2.addColorStop(0, '#FFFFFF'); bg2.addColorStop(1, '#8A99A8'); ctx.fillStyle = bg2; ctx.fill(); stroke(ctx, OL, 4);
  }
  // head
  sph(ctx, 0, 92, 58, 46, '#FFF0A8', '#E7A21C', '#6E3A04'); ell(ctx, 0, 92, 58, 46); stroke(ctx, OL, 5);
  eg(ctx, -22, 98, 11, p2 ? '#FF3D6E' : '#FFD24D'); eg(ctx, 22, 98, 11, p2 ? '#FF3D6E' : '#FFD24D');
  // antennae
  for (let s = -1; s <= 1; s += 2) { ctx.beginPath(); ctx.moveTo(s * 16, 58); ctx.quadraticCurveTo(s * 44, 12, s * 34 + Math.sin(t * 4 + s) * 6, -16); stroke(ctx, OL, 11); ctx.beginPath(); ctx.moveTo(s * 16, 58); ctx.quadraticCurveTo(s * 44, 12, s * 34 + Math.sin(t * 4 + s) * 6, -16); stroke(ctx, '#E7A21C', 6); ell(ctx, s * 34 + Math.sin(t * 4 + s) * 6, -18, 9, 9); fill(ctx, '#FFD45E'); stroke(ctx, OL, 3); }
  // crown
  ctx.beginPath(); ctx.moveTo(-38, 54); ctx.lineTo(-44, 6); ctx.lineTo(-20, 28); ctx.lineTo(0, -8); ctx.lineTo(20, 28); ctx.lineTo(44, 6); ctx.lineTo(38, 54); ctx.closePath();
  const kg = ctx.createLinearGradient(0, -8, 0, 54); kg.addColorStop(0, '#FFFCE0'); kg.addColorStop(0.5, '#FFC53D'); kg.addColorStop(1, '#B97310'); ctx.fillStyle = kg; ctx.fill(); stroke(ctx, OL, 4.5);
  for (let i = -1; i <= 1; i++) { ell(ctx, i * 22, 36, 6.5, 6.5); fill(ctx, i === 0 ? '#FF3D6E' : '#4FD8FF'); stroke(ctx, OL, 2.5); }
  // stinger drill
  ctx.beginPath(); ctx.moveTo(-22, 104); ctx.lineTo(22, 104); ctx.lineTo(6, 168); ctx.closePath(); const dg = ctx.createLinearGradient(-22, 104, 22, 168); dg.addColorStop(0, '#FFFFFF'); dg.addColorStop(0.5, '#C9D4DE'); dg.addColorStop(1, '#55626F'); ctx.fillStyle = dg; ctx.fill(); stroke(ctx, OL, 4.5);
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-16 + i * 2, 114 + i * 12); ctx.lineTo(16 - i * 2, 122 + i * 12); stroke(ctx, '#3E4B58', 3); }
  // honeycomb shield cells
  if (g.cells > 0) {
    for (let i = 0; i < g.cells; i++) {
      const a = -Math.PI / 2 + (i - (g.cells - 1) / 2) * 0.95; const hx = Math.cos(a) * 168, hy = 40 + Math.sin(a) * 130;
      ctx.save(); ctx.translate(hx, hy);
      const pulse = 0.75 + Math.sin(t * 6 + i) * 0.25;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * pulse; ell(ctx, 0, 0, 62, 62); fill(ctx, '#FFD45E'); ctx.globalCompositeOperation = 'source-over';
      ctx.beginPath(); for (let k = 0; k < 6; k++) { const aa = k / 6 * TAU + 0.52; ctx.lineTo(Math.cos(aa) * 44, Math.sin(aa) * 44); } ctx.closePath();
      const hg = ctx.createLinearGradient(-44, -44, 44, 44); hg.addColorStop(0, 'rgba(255,250,210,0.95)'); hg.addColorStop(0.5, 'rgba(255,197,61,0.85)'); hg.addColorStop(1, 'rgba(190,110,10,0.9)'); ctx.fillStyle = hg; ctx.fill(); stroke(ctx, OL, 4);
      ctx.beginPath(); for (let k = 0; k < 6; k++) { const aa = k / 6 * TAU + 0.52; ctx.lineTo(Math.cos(aa) * 30, Math.sin(aa) * 30); } ctx.closePath(); stroke(ctx, 'rgba(255,255,255,0.75)', 3);
      ctx.restore();
    }
  }
}

const GEN = { stag, hercules, queen };
const GEN_SPRITE_K = 2.72;

function hexA(hex, a) {
  const h = String(hex || '#FFC53D').replace('#', '');
  const n = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const r = parseInt(n.slice(0, 2), 16), g2 = parseInt(n.slice(2, 4), 16), b = parseInt(n.slice(4, 6), 16);
  return `rgba(${r},${g2},${b},${a})`;
}

// honeycomb shield cells (queen) — shared by sprite & procedural paths
function drawHoneyCells(ctx, g) {
  if (!(g.cells > 0)) return;
  const t = g.t;
  for (let i = 0; i < g.cells; i++) {
    const a = -Math.PI / 2 + (i - (g.cells - 1) / 2) * 0.95; const hx = Math.cos(a) * 168, hy = 40 + Math.sin(a) * 130;
    ctx.save(); ctx.translate(hx, hy);
    const pulse = 0.75 + Math.sin(t * 6 + i) * 0.25;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * pulse; ell(ctx, 0, 0, 62, 62); fill(ctx, '#FFD45E'); ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const aa = k / 6 * TAU + 0.52; ctx.lineTo(Math.cos(aa) * 44, Math.sin(aa) * 44); } ctx.closePath();
    const hg = ctx.createLinearGradient(-44, -44, 44, 44); hg.addColorStop(0, 'rgba(255,250,210,0.95)'); hg.addColorStop(0.5, 'rgba(255,197,61,0.85)'); hg.addColorStop(1, 'rgba(190,110,10,0.9)'); ctx.fillStyle = hg; ctx.fill(); stroke(ctx, OL, 4);
    ctx.beginPath(); for (let k = 0; k < 6; k++) { const aa = k / 6 * TAU + 0.52; ctx.lineTo(Math.cos(aa) * 30, Math.sin(aa) * 30); } ctx.closePath(); stroke(ctx, 'rgba(255,255,255,0.75)', 3);
    ctx.restore();
  }
}

// hercules frontal shield bubble — shared by sprite & procedural paths
function drawFrontShield(ctx, g) {
  if (!(g.shieldUp > 0)) return;
  const t = g.t;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + Math.sin(t * 8) * 0.12;
  const gx = ctx.createRadialGradient(0, 40, 60, 0, 40, 210); gx.addColorStop(0, 'rgba(120,200,255,0)'); gx.addColorStop(0.8, 'rgba(90,180,255,0.55)'); gx.addColorStop(1, 'rgba(160,230,255,0.9)');
  ell(ctx, 0, 40, 205, 200); ctx.fillStyle = gx; ctx.fill(); ctx.globalAlpha = 0.9; ell(ctx, 0, 40, 205, 200); stroke(ctx, '#9FE0FF', 7);
  ctx.restore();
}

function drawGeneralSprite(ctx, g, spr) {
  const p2 = g.phase === 2;
  const bob = Math.sin(g.t * 2) * (g.flying ? 6 : 4);
  const S = g.r * GEN_SPRITE_K;
  // ---- phase-2 aura / glow behind the boss
  if (p2) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.62 + Math.sin(g.t * 5) * 0.22;
    const R = g.r * 1.75;
    const gr = ctx.createRadialGradient(g.x, g.y, R * 0.32, g.x, g.y, R);
    gr.addColorStop(0, hexA(g.def.accent, 0)); gr.addColorStop(0.6, hexA(g.def.accent, 0.26 * pulse)); gr.addColorStop(1, hexA(g.def.accent, 0));
    ctx.fillStyle = gr; ell(ctx, g.x, g.y, R, R); ctx.fill();
    ctx.strokeStyle = hexA(g.def.accent, 0.62 * pulse); ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const a0 = g.t * 1.5 + i * TAU / 3; ctx.beginPath(); ctx.arc(g.x, g.y, g.r * 1.3, a0, a0 + 0.72); ctx.stroke(); }
    ctx.restore();
  }
  // grounded contact shadow
  ctx.save(); ctx.globalAlpha = 0.5; ctx.translate(g.x, g.y + g.r * 0.88); ell(ctx, 0, 0, g.r * 1.04, g.r * 0.3); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
  // queen flight glow beneath
  if (g.flying) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28 + Math.sin(g.t * 4) * 0.1;
    const fg = ctx.createRadialGradient(g.x, g.y + g.r * 0.4, 10, g.x, g.y + g.r * 0.4, g.r * 1.3); fg.addColorStop(0, 'rgba(255,214,100,0.55)'); fg.addColorStop(1, 'rgba(255,180,40,0)');
    ctx.fillStyle = fg; ell(ctx, g.x, g.y + g.r * 0.4, g.r * 1.3, g.r * 0.72); ctx.fill(); ctx.restore();
  }
  const breathe = 1 + Math.sin(g.t * 3.2) * 0.016;
  ctx.save();
  ctx.translate(g.x, g.y + bob);
  if (g.flying) ctx.rotate(Math.sin(g.t * 1.9) * 0.045);
  ctx.scale(breathe, breathe);
  ctx.drawImage(spr, -S / 2, -S / 2 - g.r * 0.05, S, S);
  drawFrontShield(ctx, g);
  drawHoneyCells(ctx, g);
  ctx.restore();
}

export function drawGeneral(ctx, g) {
  const spr = getGeneralSprite(g.def.id);
  if (spr) {
    drawGeneralSprite(ctx, g, spr);
  } else {
    ctx.save();
    ctx.translate(g.x, g.y + Math.sin(g.t * 2) * 4);
    const k = g.r / 150; ctx.scale(k, k);
    (GEN[g.def.id] || stag)(ctx, g);
    ctx.restore();
  }
  if (g.flash > 0) {
    const sil = spr ? getGeneralSilhouette(g.def.id) : null;
    if (sil) {
      const S = g.r * GEN_SPRITE_K;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.55, g.flash * 4.0);
      ctx.drawImage(sil, g.x - S / 2, g.y - S / 2 - g.r * 0.05, S, S);
      ctx.globalAlpha = Math.min(0.4, g.flash * 2.6); ctx.fillStyle = '#FF6A4A'; ell(ctx, g.x, g.y, g.r * 0.86, g.r * 0.9); ctx.fill();
      ctx.restore();
    } else {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(0.3, g.flash * 2.2); ctx.fillStyle = '#fff'; ell(ctx, g.x, g.y, g.r * 1.12, g.r * 1.22); ctx.fill(); ctx.restore();
    }
  }
  if (g.freezeT > 0) { ctx.save(); ctx.globalAlpha = 0.42; const gr = ctx.createLinearGradient(g.x - g.r, g.y - g.r * 1.4, g.x + g.r, g.y + g.r * 1.4); gr.addColorStop(0, '#D8F7FF'); gr.addColorStop(0.5, '#6ED6FF'); gr.addColorStop(1, '#B5ECFF'); ctx.fillStyle = gr; rr(ctx, g.x - g.r * 1.35, g.y - g.r * 1.5, g.r * 2.7, g.r * 3.0, 44); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
}
