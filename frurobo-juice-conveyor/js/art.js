// ============================================================================
//  art.js — v2.5 JUICE FACTORY look
//    · prerendered background: bright blue-gray conveyor, stainless rails,
//      big glass juice tanks (left citrus gold / right berry ruby) with fruit
//      slices, pipes, valves, pressure gauges, nozzles, juice-press hatch
//    · animated layer: sloshing waves, bubbles, floating slices, flowing pipes,
//      gauge needles, valve wheels, press rollers, lamps, arrows
//    · juice core, ELITE SQUAD (4 different fruit robots), gates, slots, HUD
// ============================================================================
import { W, BELT_X0, LANE_W, LANES, laneCenter, WEAPONS, SQUAD_ROSTER, SQUAD_MAX, OD, UPGRADES, AFF, AFF_KEYS, weaponAffinity, JUICE, JUICE_BOTTLES, SWAPBAR, SQUAD_SCALE } from './config.js';
export { SWAPBAR };
import { clamp, loc, fmt, t as tr } from './engine.js';
import { drawUnitPropeller, drawMuzzleFlash } from './propeller.js';

const TAU = Math.PI * 2;
export function rrPath(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }
function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rad(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }

function rivet(ctx, x, y, r = 3.5, c = 'rgba(255,255,255,0.7)') { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.35, r * 0.6, 0, TAU); ctx.fill(); }

function hazardStrip(ctx, x, y, w, h, step = 18, c1 = '#FFE066', c2 = '#22384C') {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = c2; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = c1;
  for (let i = -h; i < w + h; i += step * 2) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + step, y + h); ctx.lineTo(x + i + step + h, y); ctx.lineTo(x + i + h, y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

function metalPanel(ctx, x, y, w, h, c1, c2, c3) {
  ctx.fillStyle = lin(ctx, x, y, x, y + h, [[0, c1], [0.5, c2], [1, c3]]); rrPath(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(235,250,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 6, y + 4); ctx.lineTo(x + w - 6, y + 4); ctx.stroke();
}

// ---------------------------------------------------------------------------
//  v4.0 — AFFINITY BADGE (weakness icon above bugs + swap bar chips)
//    volt  ⚡ lightning bolt · blaze 🔥 flame · frost ❄ snowflake/crystal
// ---------------------------------------------------------------------------
export function affIcon(ctx, key, cx, cy, s, col) {
  ctx.save(); ctx.translate(cx, cy); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (key === 'volt') {
    ctx.fillStyle = col || '#FFE44D';
    ctx.beginPath(); ctx.moveTo(s * 0.26, -s * 0.95); ctx.lineTo(-s * 0.52, s * 0.12); ctx.lineTo(-s * 0.06, s * 0.12); ctx.lineTo(-s * 0.3, s * 0.95); ctx.lineTo(s * 0.56, -s * 0.14); ctx.lineTo(s * 0.08, -s * 0.14); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(60,40,0,0.55)'; ctx.lineWidth = Math.max(1, s * 0.08); ctx.stroke();
  } else if (key === 'blaze') {
    const g = ctx.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#FFF3A0'); g.addColorStop(0.4, '#FF9A2E'); g.addColorStop(1, '#FF3D1F');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(s * 0.05, -s * 1.0); ctx.bezierCurveTo(s * 0.72, -s * 0.32, s * 0.74, s * 0.42, 0, s * 0.92); ctx.bezierCurveTo(-s * 0.74, s * 0.42, -s * 0.7, -s * 0.1, -s * 0.32, -s * 0.42); ctx.bezierCurveTo(-s * 0.28, -s * 0.05, -s * 0.05, -s * 0.12, s * 0.05, -s * 1.0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFF7C0'; ctx.beginPath(); ctx.moveTo(0, s * 0.1); ctx.bezierCurveTo(s * 0.34, s * 0.42, s * 0.28, s * 0.72, 0, s * 0.86); ctx.bezierCurveTo(-s * 0.28, s * 0.72, -s * 0.34, s * 0.42, 0, s * 0.1); ctx.closePath(); ctx.fill();
  } else {
    // frost: six-armed snow crystal
    ctx.strokeStyle = col || '#BFF3FF'; ctx.lineWidth = Math.max(2, s * 0.2);
    for (let i = 0; i < 6; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.92); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -s * 0.52); ctx.lineTo(s * 0.26, -s * 0.74); ctx.moveTo(0, -s * 0.52); ctx.lineTo(-s * 0.26, -s * 0.74); ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

// circular weakness badge (dark disc + coloured rim + icon)
export function drawAffBadge(ctx, cx, cy, r, key, opts = {}) {
  const a = AFF[key] || AFF.volt;
  ctx.save();
  if (opts.glow) { ctx.shadowColor = a.color; ctx.shadowBlur = r * 0.9; }
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.fillStyle = opts.bg || '#0A1420'; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = Math.max(2.5, r * 0.2); ctx.strokeStyle = a.color; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r - Math.max(2, r * 0.16), 0, TAU); ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = Math.max(1, r * 0.07); ctx.stroke();
  ctx.restore();
  affIcon(ctx, key, cx, cy, r * 0.62, a.color);
}

// bottom SWAP BAR geometry (4 robot/weapon slots) — shared with main.js tap hit-test
// (v4.6.1: SWAPBAR lives in config.js so engine.js can anchor the bottom stack to it)
export function swapBarGeom(L) {
  const w = (W - SWAPBAR.mx * 2 - SWAPBAR.gap * (SWAPBAR.n - 1)) / SWAPBAR.n;
  // v4.4 — lift above the bottom safe area (gesture bar / 3-button nav bar)
  const y0 = L.H - SWAPBAR.h - SWAPBAR.bottom - (L.bottomInset || 0);
  return { w, y0, h: SWAPBAR.h, xOf: (i) => SWAPBAR.mx + i * (w + SWAPBAR.gap) };
}

// ---------------------------------------------------------------------------
//  JUICE TANK palettes + fruit slices
// ---------------------------------------------------------------------------
const TANK_KINDS = {
  citrus: {
    juice: [[0, '#FFFBE0'], [0.22, '#FFE066'], [0.52, '#FFB02E'], [0.84, '#FF8A1F'], [1, '#B8430A']],
    wave: '#FFF6C0', glow: '#FFD24A', deep: '#FF8A1F', halo: 'rgba(255,170,40,0.34)',
    fruits: ['orange', 'lemon', 'pineapple'],
  },
  berry: {
    juice: [[0, '#FFE4EB'], [0.22, '#FF8AA0'], [0.52, '#FF3D6D'], [0.84, '#D81B47'], [1, '#7A0A22']],
    wave: '#FFD0DC', glow: '#FF6688', deep: '#D81B47', halo: 'rgba(255,70,110,0.34)',
    fruits: ['strawberry', 'watermelon', 'strawberry'],
  },
};

export function drawFruitSlice(ctx, x, y, r, rot, kind) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
  if (kind === 'strawberry') {
    // leafy crown
    ctx.fillStyle = '#3E9B33';
    for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(i * r * 0.26, -r * 0.72, r * 0.28, r * 0.16, i * 0.5, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(0, -r * 0.62);
    ctx.bezierCurveTo(r * 0.95, -r * 0.5, r * 1.0, r * 0.35, 0, r * 0.95);
    ctx.bezierCurveTo(-r * 1.0, r * 0.35, -r * 0.95, -r * 0.5, 0, -r * 0.62); ctx.closePath();
    const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r * 1.1); g.addColorStop(0, '#FF8A9A'); g.addColorStop(0.55, '#FF3D57'); g.addColorStop(1, '#A8102C');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#6B0A1C'; ctx.lineWidth = Math.max(1.5, r * 0.09); ctx.stroke();
    ctx.fillStyle = '#FFE066';
    for (const [sx, sy] of [[-0.32, -0.2], [0.3, -0.24], [0, -0.02], [-0.36, 0.24], [0.34, 0.22], [0, 0.44], [-0.14, -0.44], [0.16, -0.46]]) { ctx.beginPath(); ctx.ellipse(sx * r, sy * r, r * 0.055, r * 0.085, 0, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(-r * 0.36, -r * 0.12, r * 0.16, r * 0.3, -0.6, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fill();
  } else if (kind === 'watermelon') {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = '#2E9E4F'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.86, 0, TAU); ctx.fillStyle = '#D7F2B0'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.78, 0, TAU); ctx.fillStyle = '#FF5C6E'; ctx.fill();
    ctx.fillStyle = '#3A0A12';
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.3; const rr = r * (i % 2 ? 0.34 : 0.55); ctx.beginPath(); ctx.ellipse(Math.cos(a) * rr, Math.sin(a) * rr, r * 0.06, r * 0.1, a, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(-r * 0.32, -r * 0.36, r * 0.22, r * 0.11, -0.7, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fill();
    ctx.strokeStyle = 'rgba(20,60,30,0.7)'; ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  } else {
    // citrus wheel: orange / lemon / pineapple
    const C = kind === 'lemon' ? { rind: '#FFE04A', pith: '#FFF9D0', flesh: '#FFE98A' }
      : kind === 'pineapple' ? { rind: '#F2A41C', pith: '#FFE9A0', flesh: '#FFD24A' }
      : { rind: '#FF9A1F', pith: '#FFF0C0', flesh: '#FFC53D' };
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = C.rind; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, TAU); ctx.fillStyle = C.pith; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.74, 0, TAU); ctx.fillStyle = C.flesh; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = Math.max(1.2, r * 0.07);
    const segs = 8;
    for (let i = 0; i < segs; i++) { const a = i / segs * TAU; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.12, 0, TAU); ctx.fillStyle = C.pith; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    for (let i = 0; i < segs; i++) { const a = (i + 0.5) / segs * TAU; ctx.beginPath(); ctx.ellipse(Math.cos(a) * r * 0.46, Math.sin(a) * r * 0.46, r * 0.14, r * 0.09, a, 0, TAU); ctx.fill(); }
    ctx.beginPath(); ctx.ellipse(-r * 0.34, -r * 0.4, r * 0.26, r * 0.12, -0.65, 0, TAU); ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fill();
    ctx.strokeStyle = 'rgba(120,60,0,0.55)'; ctx.lineWidth = Math.max(1.5, r * 0.09); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}

function drawBottleIcon(ctx, x, y, s = 13, c = '#7DF0FF') {
  ctx.save(); ctx.translate(x, y);
  ctx.strokeStyle = c; ctx.lineWidth = 2.6; ctx.lineJoin = 'round'; ctx.fillStyle = 'rgba(125,240,255,0.2)';
  rrPath(ctx, -s * 0.44, -s * 0.15, s * 0.88, s * 1.15, s * 0.25); ctx.fill(); ctx.stroke();
  rrPath(ctx, -s * 0.2, -s * 0.78, s * 0.4, s * 0.5, 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = c; ctx.fillRect(-s * 0.3, -s * 1.0, s * 0.6, s * 0.24);
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  Glass juice tank (static part baked into the background)
// ---------------------------------------------------------------------------
function drawTank(ctx, cx, top, w, h, kind) {
  const x = cx - w / 2;
  const pal = TANK_KINDS[kind] || TANK_KINDS.citrus;
  // soft coloured halo on the wall behind the tank
  ctx.save();
  const halo = ctx.createRadialGradient(cx, top + h * 0.5, w * 0.2, cx, top + h * 0.5, h * 0.78);
  halo.addColorStop(0, pal.halo); halo.addColorStop(0.6, 'rgba(0,0,0,0.22)'); halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo; ctx.fillRect(x - 30, top - 46, w + 60, h + 92);
  ctx.restore();
  // stainless caps (top & bottom)
  metalPanel(ctx, x - 6, top - 22, w + 12, 30, '#FFFFFF', '#BFD0DF', '#5E7082');
  metalPanel(ctx, x - 6, top + h - 8, w + 12, 30, '#EAF3FA', '#9AAEBF', '#46586A');
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(x + 2, top - 18, w - 4, 3);
  for (const rx of [x + 3, cx, x + w - 3]) { rivet(ctx, rx, top - 7, 3.2); rivet(ctx, rx, top + h + 7, 3.2); }
  // little pressure dome knob on the cap
  ctx.fillStyle = lin(ctx, cx - 20, 0, cx + 20, 0, [[0, '#FFFFFF'], [0.5, '#CBD9E6'], [1, '#6B7E90']]);
  rrPath(ctx, cx - 20, top - 36, 40, 16, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  // glass body — interior (juice level · slices · bubbles · live % · sheen) is drawn every frame in drawBgAnim (v4.2)
  rrPath(ctx, x, top, w, h, 18); ctx.save(); ctx.clip();
  ctx.fillStyle = lin(ctx, 0, top, 0, top + h, [[0, 'rgba(16,48,74,0.94)'], [0.5, 'rgba(9,32,52,0.96)'], [1, 'rgba(5,18,32,0.98)']]); ctx.fillRect(x, top, w, h);
  ctx.restore();
  // rim
  rrPath(ctx, x, top, w, h, 18); ctx.strokeStyle = 'rgba(8,14,22,0.9)'; ctx.lineWidth = 5; ctx.stroke();
  rrPath(ctx, x + 2, top + 2, w - 4, h - 4, 16); ctx.strokeStyle = 'rgba(215,245,255,0.75)'; ctx.lineWidth = 2.5; ctx.stroke();
  // stainless band rings
  for (let i = 0; i < 4; i++) {
    const ry = top + 18 + i * (h - 36) / 3 - 6;
    ctx.fillStyle = 'rgba(12,22,34,0.55)'; ctx.fillRect(x - 5, ry + 6, w + 10, 3);
    ctx.fillStyle = lin(ctx, 0, ry, 0, ry + 7, [[0, '#FFFFFF'], [0.5, '#B9CAD9'], [1, '#5E7184']]); ctx.fillRect(x - 5, ry, w + 10, 7);
  }
  // bottom outlet nozzle
  ctx.fillStyle = lin(ctx, cx - 16, 0, cx + 16, 0, [[0, '#FFFFFF'], [0.4, '#BCCBD9'], [0.75, '#6F8193'], [1, '#39495B']]);
  ctx.beginPath(); ctx.moveTo(cx - 15, top + h + 22); ctx.lineTo(cx + 15, top + h + 22); ctx.lineTo(cx + 9, top + h + 42); ctx.lineTo(cx - 9, top + h + 42); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = pal.glow; ell(ctx, cx, top + h + 42, 6, 3); ctx.fill();
}

function drawGaugeFace(ctx, ga) {
  const { x, y, r } = ga;
  const pal = TANK_KINDS[ga.kind] || TANK_KINDS.citrus;
  // stem
  ctx.fillStyle = lin(ctx, x - 5, 0, x + 5, 0, [[0, '#FFFFFF'], [0.5, '#B9C8D6'], [1, '#5A6A7A']]); ctx.fillRect(x - 5, y + r - 2, 10, 26);
  // brass rim
  ell(ctx, x, y, r + 5, r + 5); ctx.fillStyle = lin(ctx, x - r, y - r, x + r, y + r, [[0, '#FFF3C0'], [0.4, '#FFC53D'], [1, '#8A5208']]); ctx.fill();
  ell(ctx, x, y, r + 5, r + 5); ctx.strokeStyle = 'rgba(40,22,0,0.75)'; ctx.lineWidth = 2.5; ctx.stroke();
  // white dial
  ell(ctx, x, y, r, r); ctx.fillStyle = rad(ctx, x - r * 0.3, y - r * 0.35, 2, r * 1.2, [[0, '#FFFFFF'], [0.7, '#E9F2F8'], [1, '#B7C8D6']]); ctx.fill();
  // coloured high-pressure arc
  ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  ctx.strokeStyle = '#39C95B'; ctx.beginPath(); ctx.arc(x, y, r * 0.74, Math.PI * 1.08, Math.PI * 1.45); ctx.stroke();
  ctx.strokeStyle = '#FFC53D'; ctx.beginPath(); ctx.arc(x, y, r * 0.74, Math.PI * 1.45, Math.PI * 1.78); ctx.stroke();
  ctx.strokeStyle = '#FF4D4D'; ctx.beginPath(); ctx.arc(x, y, r * 0.74, Math.PI * 1.78, Math.PI * 2.05); ctx.stroke();
  // tick marks
  ctx.strokeStyle = '#22384C'; ctx.lineWidth = 2;
  for (let i = 0; i < 9; i++) { const a = Math.PI * 1.05 + i * (Math.PI * 0.95 / 8); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.86, y + Math.sin(a) * r * 0.86); ctx.lineTo(x + Math.cos(a) * (i % 2 ? r * 0.72 : r * 0.64), y + Math.sin(a) * (i % 2 ? r * 0.72 : r * 0.64)); ctx.stroke(); }
  // unit label + glass glint
  ctx.fillStyle = '#36506A'; ctx.font = '900 12px "Arial Black","Noto Sans CJK KR",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BAR', x, y + r * 0.46);
  ctx.save(); ctx.globalAlpha = 0.55; ell(ctx, x - r * 0.32, y - r * 0.44, r * 0.42, r * 0.2, -0.6); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
  ctx.fillStyle = pal.glow; ell(ctx, x, y + r + 14, 4, 2.4); ctx.fill();
}

function drawVertSign(ctx, x, y, rot, text, c, glow) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.font = '900 34px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = glow; ctx.shadowBlur = 16; ctx.fillStyle = c; ctx.fillText(text, 0, 0);
  ctx.shadowBlur = 0; ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.35; ctx.fillText(text, 0, 0);
  ctx.restore();
}

// stainless pipe section with a glass juice window + flanges
function drawPipeRun(ctx, x0, x1, y, th, pal) {
  const w = x1 - x0;
  ctx.fillStyle = lin(ctx, 0, y - th / 2, 0, y + th / 2, [[0, '#FFFFFF'], [0.22, '#D2DFEA'], [0.55, '#93A6B8'], [1, '#3B4C5D']]);
  rrPath(ctx, x0, y - th / 2, w, th, th * 0.36); ctx.fill();
  ctx.strokeStyle = 'rgba(8,14,22,0.8)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fillRect(x0 + 8, y - th / 2 + 3, w - 16, 2.5);
  // glass window showing juice
  const gx0 = x0 + w * 0.30, gw = w * 0.40;
  rrPath(ctx, gx0, y - th / 2 + 3, gw, th - 6, 5);
  ctx.fillStyle = lin(ctx, 0, y - th / 2, 0, y + th / 2, [[0, pal.wave], [0.5, pal.glow], [1, pal.deep]]); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(gx0 + 4, y - th / 2 + 5, gw - 8, 2);
  // flanges
  for (const fx of [x0 - 4, x1 - 8]) { metalPanel(ctx, fx, y - th / 2 - 5, 12, th + 10, '#FFFFFF', '#A9BBC9', '#4E6072'); }
}

function drawNozzle(ctx, x, y, pal) {
  // flared stainless spout pointing down into the belt
  ctx.fillStyle = lin(ctx, x - 11, 0, x + 11, 0, [[0, '#FFFFFF'], [0.4, '#C6D5E2'], [0.75, '#73869A'], [1, '#3A4B5C']]);
  ctx.beginPath(); ctx.moveTo(x - 8, y - 10); ctx.lineTo(x + 8, y - 10); ctx.lineTo(x + 12, y + 8); ctx.lineTo(x - 12, y + 8); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2.4; ctx.stroke();
  ell(ctx, x, y + 8, 12, 4); ctx.fillStyle = '#233648'; ctx.fill(); ctx.strokeStyle = 'rgba(220,240,255,0.7)'; ctx.lineWidth = 1.8; ctx.stroke();
  ell(ctx, x, y + 8, 7, 2.4); ctx.fillStyle = pal.glow; ctx.fill();
}

// ---------------------------------------------------------------------------
//  Background prerender
// ---------------------------------------------------------------------------
export function renderBackground(L) {
  const c = document.createElement('canvas'); c.width = W; c.height = L.H; const ctx = c.getContext('2d');
  const H = L.H, beltTop = L.beltTop, defLine = L.defLine, bx0 = L.beltX0, bx1 = L.beltX1;

  // ---- clean food-plant wall (blue instead of sooty grey)
  ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#123F5E'], [0.28, '#1D587E'], [0.62, '#174E72'], [1, '#0B2A42']]); ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const gx = 130 + i * 260; const g = ctx.createLinearGradient(gx, 0, gx + 120, beltTop + 400); g.addColorStop(0, 'rgba(150,225,255,0.14)'); g.addColorStop(1, 'rgba(150,225,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(gx - 30, 0); ctx.lineTo(gx + 60, 0); ctx.lineTo(gx + 210, beltTop + 500); ctx.lineTo(gx + 40, beltTop + 500); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // side wall panels
  for (let y = 0; y < defLine + 200; y += 190) {
    for (const [px, pw] of [[0, 110], [970, 110]]) {
      ctx.fillStyle = 'rgba(255,255,255,0.05)'; rrPath(ctx, px + 4, y + 6, pw - 8, 176, 10); ctx.fill();
      ctx.strokeStyle = 'rgba(190,235,255,0.16)'; ctx.lineWidth = 2; ctx.stroke();
    }
  }

  // ---- BIG glass juice tanks on both sides
  const tankW = 104;
  const tankH = Math.min(430, Math.max(270, L.beltLen * 0.28));
  const t1 = { cx: 52, top: beltTop + L.beltLen * 0.10, w: tankW, h: tankH, kind: 'citrus' };
  const t2 = { cx: W - 52, top: beltTop + L.beltLen * 0.30, w: tankW, h: tankH, kind: 'berry' };
  L.tanks = [t1, t2];
  for (const tk of [t1, t2]) drawTank(ctx, tk.cx, tk.top, tk.w, tk.h, tk.kind);

  // pressure gauges above each tank (needle is animated in drawBgAnim)
  L.gauges = [
    { x: 52, y: t1.top - 72, r: 25, base: -1.05, amp: 0.5, speed: 1.7, phase: 0, kind: 'citrus' },
    { x: W - 52, y: t2.top - 72, r: 25, base: -1.05, amp: 0.5, speed: 2.1, phase: 1.4, kind: 'berry' },
  ];
  for (const ga of L.gauges) drawGaugeFace(ctx, ga);

  // warning lamps
  L.lamps = [{ x: 52, y: beltTop + 16, c: '#FF4D4D' }, { x: W - 52, y: beltTop + 16, c: '#FFC53D' }, { x: 36, y: defLine - 84, c: '#FF4D4D' }, { x: W - 36, y: defLine - 146, c: '#FF4D4D' }];
  for (const lp of L.lamps) { metalPanel(ctx, lp.x - 18, lp.y - 4, 36, 20, '#F2F8FC', '#93A6B8', '#3B4C5D'); ell(ctx, lp.x, lp.y - 6, 12, 12); ctx.fillStyle = lp.c; ctx.fill(); ell(ctx, lp.x - 4, lp.y - 10, 4, 4); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); }

  // vertical neons below the tanks
  drawVertSign(ctx, 52, Math.min(defLine - 78, t1.top + t1.h + 74), -Math.PI / 2, 'LINE 7', '#FFE066', '#FF8A1F');
  drawVertSign(ctx, W - 52, Math.min(defLine - 78, t2.top + t2.h + 74), Math.PI / 2, 'JUICE', '#8FF4FF', '#35C8FF');

  // ---- top area: JUICE PRESS intake
  // press band is anchored to the belt top (pressTop = beltTop - 206) so the whole top stack
  // (Orb buttons → score/wave/vibration/pause → OVERDRIVE gauge → PRESS) can slide down together
  const pressTop = L.hud ? L.hud.pressTop : 194;
  ctx.fillStyle = lin(ctx, 0, 0, 0, beltTop, [[0, '#0F3554'], [0.55, '#1C5880'], [1, '#2A6D96']]); ctx.fillRect(0, 0, W, beltTop + 30);
  // stainless press frame
  metalPanel(ctx, bx0 - 26, pressTop + 10, bx1 - bx0 + 52, beltTop - (pressTop + 10) + 16, '#E6F0F8', '#9FB6CA', '#42586D');
  hazardStrip(ctx, bx0 - 26, pressTop, bx1 - bx0 + 52, 14, 16);
  // header band with fruit + PRESS + bottle per lane
  ctx.fillStyle = lin(ctx, 0, pressTop + 20, 0, pressTop + 58, [[0, '#F8FCFF'], [0.45, '#BFD6E8'], [1, '#7D9AB3']]); rrPath(ctx, bx0 - 10, pressTop + 20, bx1 - bx0 + 20, 40, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(10,22,36,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  const fruitByLane = ['orange', 'strawberry', 'watermelon', 'lemon'];
  for (let i = 0; i < LANES; i++) {
    const cx = laneCenter(i);
    drawFruitSlice(ctx, cx - 72, pressTop + 40, 13, i * 0.5, fruitByLane[i]);
    drawBottleIcon(ctx, cx + 72, pressTop + 40, 12, '#2E6E96');
    ctx.font = '900 17px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#1E4A6A'; ctx.fillText('PRESS', cx, pressTop + 41);
  }
  // lane intake openings with press glow
  for (let i = 0; i < LANES; i++) {
    const cx = laneCenter(i), hw0 = 60, hw1 = 86, y0 = pressTop + 64, y1 = beltTop + 6;
    ctx.beginPath(); ctx.moveTo(cx - hw0, y0); ctx.lineTo(cx + hw0, y0); ctx.lineTo(cx + hw1, y1); ctx.lineTo(cx - hw1, y1); ctx.closePath();
    ctx.fillStyle = lin(ctx, 0, y0, 0, y1, [[0, '#08222F'], [0.55, '#123C52'], [1, '#2A6E8C']]); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = rad(ctx, cx, y1, 10, 120, [[0, 'rgba(255,190,70,0.6)'], [1, 'rgba(255,150,30,0)']]); ctx.fillRect(cx - 100, y0, 200, y1 - y0 + 2); ctx.restore();
    ctx.strokeStyle = '#FFD45E'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    // press teeth along the top lip
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 26 - 11, y0); ctx.lineTo(cx + k * 26, y0 + 17); ctx.lineTo(cx + k * 26 + 11, y0); ctx.closePath(); ctx.fillStyle = '#C9D9E7'; ctx.fill(); ctx.strokeStyle = '#213648'; ctx.lineWidth = 2; ctx.stroke(); }
    // press-gate mouth housing (rollers are animated in drawBgAnim)
    ctx.fillStyle = '#1A3247'; rrPath(ctx, cx - 58, beltTop - 46, 116, 52, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,255,0.65)'; ctx.lineWidth = 2.5; ctx.stroke();
  }
  L.pressRollers = [];
  for (let i = 0; i < LANES; i++) {
    const cx = laneCenter(i);
    L.pressRollers.push({ x: cx - 26, y: beltTop - 20, r: 20, dir: 1, ph: i * 1.3 });
    L.pressRollers.push({ x: cx + 26, y: beltTop - 20, r: 20, dir: -1, ph: i * 1.3 + 0.7 });
  }

  // ---- conveyor belt surface (fresh blue-gray slats, stainless, cream lines)
  ctx.fillStyle = lin(ctx, 0, beltTop, 0, defLine, [[0, '#35566F'], [0.06, '#7FA3C0'], [0.5, '#8FB2CD'], [0.94, '#7094B0'], [1, '#33536D']]); ctx.fillRect(bx0, beltTop, bx1 - bx0, defLine - beltTop);
  ctx.save(); ctx.beginPath(); ctx.rect(bx0, beltTop, bx1 - bx0, defLine - beltTop); ctx.clip();
  const slatGap = 58, slatH = 44;
  for (let y = beltTop + 2; y < defLine; y += slatGap) {
    // groove between slats
    ctx.fillStyle = 'rgba(18,38,56,0.6)'; ctx.fillRect(bx0, y + slatH, bx1 - bx0, slatGap - slatH + 2);
    // slat body
    ctx.fillStyle = lin(ctx, 0, y, 0, y + slatH, [[0, '#C4DCEE'], [0.16, '#9ABDD9'], [0.55, '#7DA2BF'], [0.86, '#648AA8'], [1, '#476A88']]);
    rrPath(ctx, bx0 + 1, y, bx1 - bx0 - 2, slatH, 10); ctx.fill();
    // top highlight + bottom shade
    ctx.fillStyle = 'rgba(245,253,255,0.65)'; ctx.fillRect(bx0 + 12, y + 3, bx1 - bx0 - 24, 3);
    ctx.fillStyle = 'rgba(10,26,42,0.3)'; ctx.fillRect(bx0 + 10, y + slatH - 6, bx1 - bx0 - 20, 4);
    // grip dots
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    for (let gx = bx0 + 28; gx < bx1 - 16; gx += 40) { ctx.beginPath(); ctx.arc(gx, y + slatH * 0.55, 2.6, 0, TAU); ctx.fill(); }
    // end bearing hubs
    for (const ex of [bx0 + 14, bx1 - 14]) { ell(ctx, ex, y + slatH / 2, 7.5, 7.5); ctx.fillStyle = '#27435C'; ctx.fill(); ctx.strokeStyle = 'rgba(235,250,255,0.85)'; ctx.lineWidth = 2; ctx.stroke(); ell(ctx, ex, y + slatH / 2, 3, 3); ctx.fillStyle = '#FFD45E'; ctx.fill(); }
  }
  // longitudinal sheen
  ctx.fillStyle = lin(ctx, bx0, 0, bx1, 0, [[0, 'rgba(8,22,36,0.4)'], [0.09, 'rgba(255,255,255,0.04)'], [0.5, 'rgba(255,255,255,0.1)'], [0.91, 'rgba(255,255,255,0.04)'], [1, 'rgba(8,22,36,0.4)']]); ctx.fillRect(bx0, beltTop, bx1 - bx0, defLine - beltTop);
  // cream safety guide lines near both belt edges
  ctx.fillStyle = 'rgba(255,246,190,0.95)'; ctx.fillRect(bx0 + 4, beltTop, 5, defLine - beltTop);
  ctx.fillStyle = 'rgba(255,201,77,0.95)'; ctx.fillRect(bx1 - 9, beltTop, 5, defLine - beltTop);
  // hatch drop shadow onto the belt top (soft)
  ctx.fillStyle = lin(ctx, 0, beltTop, 0, beltTop + 70, [[0, 'rgba(4,16,28,0.55)'], [1, 'rgba(4,16,28,0)']]); ctx.fillRect(bx0, beltTop, bx1 - bx0, 70);
  ctx.restore();
  // lane dividers — bright stainless strips
  for (let i = 1; i < LANES; i++) {
    const x = bx0 + i * LANE_W;
    ctx.fillStyle = 'rgba(10,26,42,0.45)'; ctx.fillRect(x - 6, beltTop, 12, defLine - beltTop);
    ctx.fillStyle = lin(ctx, x - 4, 0, x + 4, 0, [[0, '#7A9AB6'], [0.45, '#FFFFFF'], [1, '#547594']]); ctx.fillRect(x - 4, beltTop, 8, defLine - beltTop);
  }
  // belt edge shading
  ctx.fillStyle = lin(ctx, bx0, 0, bx0 + 40, 0, [[0, 'rgba(6,20,34,0.5)'], [1, 'rgba(6,20,34,0)']]); ctx.fillRect(bx0, beltTop, 40, defLine - beltTop);
  ctx.fillStyle = lin(ctx, bx1 - 40, 0, bx1, 0, [[0, 'rgba(6,20,34,0)'], [1, 'rgba(6,20,34,0.5)']]); ctx.fillRect(bx1 - 40, beltTop, 40, defLine - beltTop);

  // ---- side rails (stainless + cream/yellow hazard)
  for (const side of [-1, 1]) {
    const rx = side < 0 ? 112 : 930;
    ctx.fillStyle = lin(ctx, rx, 0, rx + 38, 0, side < 0 ? [[0, '#FFFFFF'], [0.22, '#CADAE8'], [0.6, '#7E97AE'], [1, '#3B5269']] : [[0, '#3B5269'], [0.4, '#7E97AE'], [0.78, '#CADAE8'], [1, '#FFFFFF']]);
    ctx.fillRect(rx, beltTop - 8, 38, defLine - beltTop + 8);
    ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fillRect(side < 0 ? rx + 4 : rx + 34, beltTop - 8, 3, defLine - beltTop + 8);
    for (let y = beltTop + 30; y < defLine; y += 150) rivet(ctx, rx + 19, y, 5);
    const hx = side < 0 ? 134 : 930; hazardStrip(ctx, hx, beltTop, 16, defLine - beltTop, 14, '#FFE066', '#22384C');
  }

  // defense line marker
  ctx.save();
  ctx.fillStyle = lin(ctx, bx0, defLine - 12, bx0, defLine + 4, [[0, 'rgba(53,200,255,0)'], [0.7, 'rgba(53,200,255,0.6)'], [1, 'rgba(53,200,255,0.95)']]); ctx.fillRect(bx0, defLine - 12, bx1 - bx0, 16);
  ctx.fillStyle = '#DFFAFF'; ctx.fillRect(bx0, defLine - 2, bx1 - bx0, 4);
  ctx.restore();

  // ---- defense platform deck (lighter blue-gray, juice drain channel)
  const pt = defLine, ph = 200;
  ctx.fillStyle = lin(ctx, 0, pt, 0, pt + ph, [[0, '#6990B0'], [0.12, '#48708F'], [0.7, '#2C4B68'], [1, '#19324A']]); ctx.fillRect(0, pt, W, ph);
  ctx.save(); ctx.beginPath(); ctx.rect(0, pt, W, ph); ctx.clip();
  ctx.strokeStyle = 'rgba(220,244,255,0.10)'; ctx.lineWidth = 3;
  for (let y = pt + 20; y < pt + ph; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(190,228,255,0.10)';
  for (let y = pt + 26; y < pt + ph - 30; y += 34) for (let x = (y / 34) % 2 ? 24 : 44; x < W; x += 54) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -5, 10, 10); ctx.restore(); }
  // juice drain channel
  ctx.fillStyle = 'rgba(8,20,34,0.9)'; ctx.fillRect(0, pt + ph - 34, W, 16);
  ctx.fillStyle = lin(ctx, 0, pt + ph - 32, 0, pt + ph - 21, [[0, '#FFE066'], [0.5, '#FFA82E'], [1, '#C2560A']]); ctx.fillRect(0, pt + ph - 32, W, 11);
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(0, pt + ph - 31, W, 2.5);
  for (let gx = 30; gx < W; gx += 120) { ctx.fillStyle = 'rgba(20,34,48,0.95)'; ctx.fillRect(gx, pt + ph - 34, 7, 16); }
  ctx.restore();
  hazardStrip(ctx, 0, pt, W, 14, 16, '#FFE066', '#22384C');
  // front lip
  ctx.fillStyle = '#FFE066'; ctx.fillRect(0, pt + ph - 3, W, 4);
  // guard rails
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 14 : W - 64;
    ctx.fillStyle = lin(ctx, x0, 0, x0 + 50, 0, [[0, '#FFF3C0'], [0.4, '#FFC53D'], [1, '#8A5208']]);
    rrPath(ctx, x0, pt + 18, 50, 12, 6); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
    for (let k = 0; k < 2; k++) { const px = x0 + 8 + k * 26; ctx.fillStyle = lin(ctx, px, 0, px + 12, 0, [[0, '#FFF6CC'], [1, '#C98410']]); rrPath(ctx, px, pt - 34, 12, 64, 5); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2; ctx.stroke(); }
  }

  // ---- juice pipe runs: tanks → belt (drawn OVER the rails so the connection reads)
  L.flows = []; L.drips = []; L.valves = [];
  const addTankPipes = (tk, side) => {
    const pal = TANK_KINDS[tk.kind];
    const ys = [tk.top + tk.h * 0.28, tk.top + tk.h * 0.72];
    for (let k = 0; k < ys.length; k++) {
      const y = ys[k];
      const xa = side < 0 ? 100 : W - 170 - 4, xb = side < 0 ? 168 : W - 100 + 4;
      drawPipeRun(ctx, xa, xb, y, 20, pal);
      // nozzle + drip catch
      const nx = side < 0 ? xb - 2 : xa + 2;
      drawNozzle(ctx, nx, y + 4, pal);
      L.drips.push({ x: nx, y0: y + 16, y1: y + 58, color: pal.glow, phase: k * 0.37 });
      // flow direction: tank → belt
      const fx0 = side < 0 ? 108 : xb - 12, fx1 = side < 0 ? xb - 12 : 108;
      L.flows.push({ x0: fx0, x1: fx1, y, th: 14, speed: 0.85, phase: k * 0.5 + (side < 0 ? 0 : 0.25), r: 3.6, c2: pal.wave, glow: pal.glow });
    }
    // valve handwheel on the upper pipe
    const vy = ys[0];
    L.valves.push({ x: side < 0 ? 126 : W - 126, y: vy, r: 16, color: side < 0 ? '#FF8A1F' : '#FF4D6D', speed: 1.1, phase: side < 0 ? 0 : 1.3 });
  };
  addTankPipes(t1, -1); addTankPipes(t2, 1);

  // ---- core chamber + bottom panel
  if (!L.optionalCoreOff) {
    const ct = L.coreTop;
    ctx.fillStyle = lin(ctx, 0, ct - 10, 0, H, [[0, '#103A56'], [0.6, '#0C2B43'], [1, '#071B2D']]); ctx.fillRect(0, ct - 10, W, H - ct + 10);
    ctx.fillStyle = lin(ctx, 0, ct - 10, 0, ct + 40, [[0, 'rgba(0,0,0,0.75)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, ct - 10, W, 50);
    // juice chamber pipes into the core (glass flow runs)
    for (const side of [-1, 1]) {
      const pal = side < 0 ? TANK_KINDS.citrus : TANK_KINDS.berry;
      const cy = ct + 52;
      const xa = side < 0 ? 74 : W - 226, xb = side < 0 ? 226 : W - 74;
      drawPipeRun(ctx, xa, xb, cy, 26, pal);
      metalPanel(ctx, side < 0 ? xa + 40 : xb - 62, cy - 24, 22, 48, '#FFFFFF', '#A9BBC9', '#4E6072');
      L.flows.push({ x0: side < 0 ? xa + 16 : xb - 16, x1: side < 0 ? xb - 16 : xa + 16, y: cy, th: 18, speed: 0.7, phase: 0.2, r: 4.4, c2: pal.wave, glow: pal.glow });
    }
    // bottom weapon-slot bar
    const sy = L.slotsY - 10;
    ctx.fillStyle = lin(ctx, 0, sy, 0, H, [[0, '#3E5B78'], [0.16, '#213E58'], [1, '#0C2034']]); rrPath(ctx, 0, sy, W, H - sy + 12, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = lin(ctx, 0, sy, W, sy, [[0, 'rgba(53,200,255,0)'], [0.5, 'rgba(150,230,255,0.75)'], [1, 'rgba(53,200,255,0)']]); ctx.fillRect(0, sy, W, 3);
  }
  return c;
}

// animated parts of the background: waves, bubbles, slices, pipes, needles, valves, rollers, lamps, arrows
export function drawBgAnim(ctx, L, t, scroll, g) {
  // ---- v4.2 tanks: LIVE 0–100% juice level · bubbling · % readout · buff glow · TAP! badge when full
  if (L.tanks) for (const tk of L.tanks) {
    const pal = TANK_KINDS[tk.kind] || TANK_KINDS.citrus;
    const isCitrus = tk.kind === 'citrus';
    const key = isCitrus ? 'citrus' : 'berry';
    const J = (g && g.juice) || null;
    const inPlay = !!(g && g.mode === 'play');
    const charge = clamp(J ? (isCitrus ? J.citrus : J.berry) : 100, 0, 100);
    const x = tk.cx - tk.w / 2, top = tk.top, w = tk.w, h = tk.h, bottom = top + h;
    const ix = x + 5, iw = w - 10;
    const fullK = charge / 100;
    const surfY = top + 15 + (1 - fullK) * (h - 22);
    const FONT = '"Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif';
    ctx.save(); rrPath(ctx, x, top, w, h, 18); ctx.clip();
    // empty glass background
    ctx.fillStyle = lin(ctx, 0, top, 0, bottom, [[0, 'rgba(16,48,74,0.94)'], [0.5, 'rgba(9,32,52,0.96)'], [1, 'rgba(5,18,32,0.98)']]); ctx.fillRect(x, top, w, h);
    if (charge > 0.6) {
      const amp = 4.2 + fullK * 1.2;
      const surfAt = (px) => surfY + Math.sin(px * 0.085 + t * 2.9) * amp + Math.sin(px * 0.21 - t * 2.1) * amp * 0.4;
      // liquid body — gradient maps over the whole tank so the surface always reads bright & the bottom deep
      ctx.beginPath(); ctx.moveTo(ix, bottom);
      for (let px = ix; px <= ix + iw + 1; px += 6) ctx.lineTo(px, surfAt(px));
      ctx.lineTo(ix + iw + 1, bottom); ctx.closePath();
      ctx.fillStyle = lin(ctx, 0, top, 0, bottom, pal.juice); ctx.fill();
      // shaded interior of the liquid (clipped to the juice body)
      ctx.save(); ctx.clip();
      ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [[0, 'rgba(0,0,0,0.34)'], [0.12, 'rgba(255,255,255,0.32)'], [0.27, 'rgba(255,255,255,0.07)'], [0.66, 'rgba(0,0,0,0.03)'], [0.86, 'rgba(0,0,0,0.28)'], [1, 'rgba(0,0,0,0.52)']]); ctx.fillRect(x, surfY - 24, w, bottom - surfY + 24);
      ctx.fillStyle = lin(ctx, 0, bottom - 60, 0, bottom, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.45)']]); ctx.fillRect(x, Math.max(surfY, bottom - 60), w, bottom - Math.max(surfY, bottom - 60));
      // floating fruit slices (float with the juice level)
      const kinds = pal.fruits; const wv = g ? (g.wave | 0) : 0;
      const span = bottom - surfY;
      for (let i = 0; i < 3; i++) {
        const seed = i * 71.3 + (tk.kind === 'berry' ? 230 : 0);
        const fk = kinds[(i + wv + (tk.kind === 'berry' ? 1 : 0)) % kinds.length];
        const sr = tk.w * (0.185 + (i === 1 ? 0.03 : 0));
        const fx = tk.cx + (i - 1) * (tk.w * 0.24) + Math.sin(t * 0.7 + seed) * 6;
        const fy = surfY + span * (0.28 + i * 0.23) + Math.sin(t * 0.9 + seed * 1.7) * 7 - clamp(1 - span / 130, 0, 1) * 22;
        ctx.save(); ctx.globalAlpha = 0.92; drawFruitSlice(ctx, fx, fy, sr, Math.sin(t * 0.6 + seed) * 0.5 + i * 0.6, fk); ctx.restore();
      }
      // lively bubbles — the fuller the tank, the denser the fizz (buffed tanks fizz harder)
      const bfK = (J && J.buffFlash) ? (isCitrus ? J.buffFlash.citrus : J.buffFlash.berry) : 0;
      const nb = 8 + Math.round(fullK * 20);
      for (let i = 0; i < nb; i++) {
        const seed = i * 97.13 + (isCitrus ? 0 : 500);
        const spd = 26 + (seed % 40) + bfK * 50;
        const range = Math.max(30, span - 4);
        const by = bottom - 5 - (((t * spd + seed * 3.1) % range + range) % range);
        const bx = ix + 8 + ((seed * 7.3) % Math.max(8, iw - 16)) + Math.sin(t * 1.7 + seed) * 4;
        const br = 2.0 + (seed % 5) * 1.0;
        ctx.globalAlpha = 0.55; ell(ctx, bx, by, br, br); ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fill();
        ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.globalAlpha = 0.95; ell(ctx, bx - br * 0.3, by - br * 0.32, br * 0.34, br * 0.34); ctx.fillStyle = '#fff'; ctx.fill();
      }
      ctx.restore();
      // sloshing crest layers + bright surface line at the live level
      for (let layer = 0; layer < 2; layer++) {
        const a2 = layer === 0 ? 4.2 : 3.0; const ph = layer === 0 ? 0 : 1.7;
        ctx.beginPath(); ctx.moveTo(ix, surfY + 34);
        for (let px = ix; px <= ix + iw + 1; px += 6) ctx.lineTo(px, surfY + layer * 5 + Math.sin(px * 0.085 + t * (layer ? 3.4 : 2.6) + ph) * a2 + Math.sin(px * 0.21 - t * 2.1 + ph) * a2 * 0.4);
        ctx.lineTo(ix + iw + 1, surfY + 44); ctx.lineTo(ix, surfY + 44); ctx.closePath();
        ctx.fillStyle = layer === 0 ? pal.wave : '#FFFFFF'; ctx.globalAlpha = layer === 0 ? 0.5 : 0.2; ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.6; ctx.beginPath();
      for (let px = ix; px <= ix + iw + 1; px += 6) { const yy = surfAt(px); if (px === ix) ctx.moveTo(px, yy); else ctx.lineTo(px, yy); }
      ctx.stroke();
    }
    // glass highlight streaks · gloss · sweeping sheen (always on the glass)
    ctx.fillStyle = lin(ctx, x, 0, x + 30, 0, [[0, 'rgba(255,255,255,0.68)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(x + 6, top + 8, 24, h - 16);
    ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(x + 13, top + 12, 4, h - 24);
    ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.fillRect(x + w - 24, top + 14, 5, h - 28);
    ctx.save(); ctx.globalAlpha = 0.6; ell(ctx, x + w * 0.36, top + 38, w * 0.22, 9, -0.45); ctx.fillStyle = 'rgba(255,255,255,0.65)'; ctx.fill(); ctx.restore();
    const sweep = bottom - (((t * 120 + (isCitrus ? 0 : tk.h * 0.6)) % (tk.h + 160)));
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16;
    ctx.fillStyle = lin(ctx, 0, sweep - 34, 0, sweep + 34, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.95)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(tk.cx - tk.w / 2 + 6, sweep - 34, tk.w - 12, 68);
    ctx.restore(); // glass clip

    // ---- live readouts over the glass: buff glow · affinity icons · % · buff label · TAP!
    const bf = (J && J.buffFlash) ? (isCitrus ? J.buffFlash.citrus : J.buffFlash.berry) : 0;
    const rf = (J && J.readyFlash) ? (isCitrus ? J.readyFlash.citrus : J.readyFlash.berry) : 0;
    if (inPlay && charge >= JUICE.buffAt) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 6);
      ctx.save();
      ctx.shadowColor = isCitrus ? '#FFD24A' : '#FF6E9C'; ctx.shadowBlur = 12 + pulse * 10 + bf * 26 + rf * 20;
      ctx.strokeStyle = isCitrus ? `rgba(255,214,90,${0.82 + 0.18 * pulse})` : `rgba(255,116,160,${0.82 + 0.18 * pulse})`;
      ctx.lineWidth = 5.5 + bf * 3 + (charge >= JUICE.max ? 2.5 : 0);
      rrPath(ctx, x - 2, top - 2, w + 4, h + 4, 20); ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    // affinity icons: which bugs fill this tank (citrus ← ⚡+🔥 · berry ← ❄+🍓)
    if (isCitrus) { drawAffBadge(ctx, tk.cx - 15, top + 22, 11, 'volt'); drawAffBadge(ctx, tk.cx + 15, top + 22, 11, 'blaze'); }
    else { drawAffBadge(ctx, tk.cx - 15, top + 22, 11, 'frost'); ctx.save(); drawFruitSlice(ctx, tk.cx + 15, top + 22, 10, 0.2, 'strawberry'); ctx.restore(); }
    // big charge %
    const num = Math.round(charge) + '%';
    ctx.font = `900 34px ${FONT}`; ctx.lineWidth = 8; ctx.strokeStyle = '#08131F';
    const ny = top + h * 0.48;
    ctx.strokeText(num, tk.cx, ny); ctx.fillStyle = '#FFFFFF'; ctx.fillText(num, tk.cx, ny);
    // live buff label (only while playing)
    if (inPlay && charge >= JUICE.buffAt) {
      const lbl = tr(isCitrus ? 'juiceAtkBuff' : 'juiceRateBuff'); let fs = 16; ctx.font = `900 ${fs}px ${FONT}`;
      while (ctx.measureText(lbl).width > w - 14 && fs > 10) { fs--; ctx.font = `900 ${fs}px ${FONT}`; }
      const ly = ny + 29; ctx.lineWidth = 5; ctx.strokeStyle = '#08131F';
      ctx.strokeText(lbl, tk.cx, ly); ctx.fillStyle = isCitrus ? '#FFE066' : '#FF9CC0'; ctx.fillText(lbl, tk.cx, ly);
      if (!isCitrus) {
        const h2 = tr('juiceHealBuff'); let fs2 = 13; ctx.font = `900 ${fs2}px ${FONT}`;
        while (ctx.measureText(h2).width > w - 14 && fs2 > 9) { fs2--; ctx.font = `900 ${fs2}px ${FONT}`; }
        ctx.lineWidth = 4; ctx.strokeText(h2, tk.cx, ly + 19); ctx.fillStyle = '#B8F2FF'; ctx.fillText(h2, tk.cx, ly + 19);
      }
    }
    // TAP! badge when full — the tank itself is the touch button (no extra button)
    if (inPlay && charge >= JUICE.max) {
      const bl = 0.62 + 0.38 * Math.abs(Math.sin(t * 8.5));
      ctx.save(); ctx.globalAlpha = bl;
      ctx.shadowColor = isCitrus ? '#FFE066' : '#FF6E9C'; ctx.shadowBlur = 20;
      rrPath(ctx, tk.cx - 40, top + 42, 80, 32, 16); ctx.fillStyle = isCitrus ? '#FFE066' : '#FF5C8A'; ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; rrPath(ctx, tk.cx - 40, top + 42, 80, 32, 16); ctx.stroke();
      ctx.font = `900 21px ${FONT}`; ctx.fillStyle = isCitrus ? '#3A1A00' : '#FFFFFF'; ctx.fillText(tr('juiceTap'), tk.cx, top + 59);
      ctx.restore();
    }
    ctx.restore();
  }
  // ---- pipe flows (coloured juice droplets racing through the glass windows)
  if (L.flows) for (const f of L.flows) {
    for (let i = 0; i < 4; i++) {
      const k = ((t * f.speed + i / 4 + (f.phase || 0)) % 1 + 1) % 1;
      const px = f.x0 + (f.x1 - f.x0) * k;
      const pyy = f.y + Math.sin(t * 9 + i * 2 + px * 0.12) * (f.th * 0.18);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.92;
      ctx.fillStyle = f.c2 || '#FFF3B0'; ell(ctx, px, pyy, f.r || 3.4, f.r || 3.4); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ell(ctx, px - (f.r || 3.4) * 0.3, pyy - (f.r || 3.4) * 0.4, (f.r || 3.4) * 0.42, (f.r || 3.4) * 0.42); ctx.fill();
      ctx.restore();
    }
  }
  // ---- nozzle drips
  if (L.drips) for (const d of L.drips) {
    for (let i = 0; i < 3; i++) {
      const k = ((t * 1.5 + i / 3 + (d.phase || 0)) % 1 + 1) % 1;
      const yy = d.y0 + (d.y1 - d.y0) * k;
      ctx.save(); ctx.globalAlpha = (1 - k) * 0.95; ctx.fillStyle = d.color; ell(ctx, d.x + Math.sin(t * 4 + i * 2) * 3, yy, 4.2 - k * 1.2, 5.6); ctx.fill(); ctx.restore();
    }
  }
  // ---- pressure gauge needles (gently wobbling)
  if (L.gauges) for (const ga of L.gauges) {
    const ang = ga.base + Math.sin(t * ga.speed + (ga.phase || 0)) * ga.amp + Math.sin(t * ga.speed * 4.7 + 1.3) * ga.amp * 0.16;
    ctx.save(); ctx.translate(ga.x, ga.y); ctx.rotate(ang);
    ctx.strokeStyle = '#D8322E'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-ga.r * 0.16, 0); ctx.lineTo(ga.r * 0.66, 0); ctx.stroke();
    ctx.fillStyle = '#3A1414'; ell(ctx, 0, 0, ga.r * 0.14, ga.r * 0.14); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ell(ctx, -ga.r * 0.04, -ga.r * 0.04, ga.r * 0.05, ga.r * 0.05); ctx.fill();
    ctx.restore();
  }
  // ---- valve handwheels (slow wobble)
  if (L.valves) for (const v of L.valves) {
    const rot = Math.sin(t * (v.speed || 1.2) + (v.phase || 0)) * 0.45;
    ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(rot);
    ctx.strokeStyle = 'rgba(10,20,30,0.85)'; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(0, 0, v.r, 0, TAU); ctx.stroke();
    ctx.strokeStyle = v.color || '#FF5C5C'; ctx.lineWidth = 5.5; ctx.beginPath(); ctx.arc(0, 0, v.r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 4.5; for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; ctx.beginPath(); ctx.moveTo(Math.cos(a) * v.r, Math.sin(a) * v.r); ctx.lineTo(-Math.cos(a) * v.r, -Math.sin(a) * v.r); ctx.stroke(); }
    ctx.fillStyle = '#FFF3B0'; ell(ctx, 0, 0, v.r * 0.3, v.r * 0.3); ctx.fill(); ctx.strokeStyle = '#5A1B02'; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.restore();
  }
  // ---- press-gate rollers (gear teeth rotating at the hatch mouth)
  if (L.pressRollers) for (const pr of L.pressRollers) {
    ctx.save(); ctx.translate(pr.x, pr.y); ctx.rotate(t * 2.6 * (pr.dir || 1) + pr.ph);
    const teeth = 9; ctx.beginPath();
    for (let i = 0; i < teeth * 2; i++) { const a = i / (teeth * 2) * TAU; const rr = i % 2 ? pr.r : pr.r * 0.78; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath();
    ctx.fillStyle = rad(ctx, -pr.r * 0.3, -pr.r * 0.3, 1, pr.r * 1.2, [[0, '#FFFFFF'], [0.5, '#CFDFEC'], [1, '#6F869C']]); ctx.fill();
    ctx.strokeStyle = 'rgba(20,36,52,0.85)'; ctx.lineWidth = 2.5; ctx.stroke();
    ell(ctx, 0, 0, pr.r * 0.34, pr.r * 0.34); ctx.fillStyle = '#2F4A62'; ctx.fill();
    ctx.restore();
  }
  // belt gloss band sliding down with the conveyor
  if (L.mode !== 'title') {
    const band = L.beltTop + (((scroll * 0.85) % (L.beltLen + 260)) - 130);
    ctx.save(); ctx.beginPath(); ctx.rect(L.beltX0, L.beltTop, L.beltX1 - L.beltX0, L.defLine - L.beltTop); ctx.clip();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.12;
    ctx.fillStyle = lin(ctx, 0, band - 90, 0, band + 90, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(220,245,255,0.9)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(L.beltX0, band - 90, L.beltX1 - L.beltX0, 180);
    ctx.restore();
  }
  // lamp pulses
  if (L.lamps) for (let i = 0; i < L.lamps.length; i++) {
    const lp = L.lamps[i]; const bl = 0.45 + 0.55 * Math.abs(Math.sin(t * 3 + i * 1.7));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * bl; ctx.fillStyle = lp.c;
    ctx.beginPath(); ctx.arc(lp.x, lp.y - 6, 34, 0, TAU); ctx.fill(); ctx.restore();
  }
  // clean cream arrows scrolling down the belt
  const bx0 = L.beltX0, bx1 = L.beltX1; const gap = 196;
  ctx.save(); ctx.beginPath(); ctx.rect(bx0, L.beltTop, bx1 - bx0, L.defLine - L.beltTop); ctx.clip();
  for (let i = 0; i < LANES; i++) {
    const cx = laneCenter(i);
    let y = L.beltTop + ((scroll % gap) + gap) % gap;
    for (; y < L.defLine + 40; y += gap) {
      const fade = clamp((y - L.beltTop) / 90, 0, 1) * clamp((L.defLine - y) / 90, 0, 1);
      if (fade <= 0.01) continue;
      ctx.globalAlpha = 0.38 * fade; ctx.fillStyle = '#FFF6C0';
      ctx.beginPath(); ctx.moveTo(cx - 42, y); ctx.lineTo(cx, y + 26); ctx.lineTo(cx + 42, y); ctx.lineTo(cx + 42, y + 16); ctx.lineTo(cx, y + 44); ctx.lineTo(cx - 42, y + 16); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.5 * fade; ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(cx - 42, y + 58); ctx.lineTo(cx, y + 86); ctx.lineTo(cx + 42, y + 58); ctx.lineTo(cx + 42, y + 68); ctx.lineTo(cx, y + 96); ctx.lineTo(cx - 42, y + 68); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  // defense line pulse + soft contact shadow under the platform edge
  ctx.save(); ctx.fillStyle = lin(ctx, 0, L.defLine - 4, 0, L.defLine + 26, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(L.beltX0, L.defLine - 4, L.beltX1 - L.beltX0, 30); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + Math.sin(t * 4) * 0.12;
  ctx.fillStyle = lin(ctx, 0, L.defLine - 26, 0, L.defLine + 2, [[0, 'rgba(53,200,255,0)'], [1, 'rgba(53,200,255,0.85)']]); ctx.fillRect(bx0, L.defLine - 26, bx1 - bx0, 28);
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  JUICE CORE (bottom tank)
// ---------------------------------------------------------------------------
export function drawCore(ctx, L, g, t) {
  if (L.mode === 'title') return;
  const hpK = clamp(g.coreHP / g.coreMaxHP, 0, 1);
  const cx = W / 2, top = L.coreTop + 4, bot = L.coreBottom - 2, w = 470, h = bot - top;
  const x = cx - w / 2;
  // housing
  metalPanel(ctx, x - 26, top - 10, w + 52, h + 22, '#6A8CA8', '#2C4963', '#10263A');
  // glass cylinder
  rrPath(ctx, x, top + 6, w, h - 8, 20); ctx.save(); ctx.clip();
  ctx.fillStyle = lin(ctx, 0, top, 0, bot, [[0, '#1F425E'], [1, '#0B2236']]); ctx.fillRect(x, top, w, h);
  const lvl = top + 14 + (1 - hpK) * (h - 30) * 0.55;
  // glowing juice
  const juiceGrad = lin(ctx, 0, top + 10, 0, bot, [[0, '#FFF7B0'], [0.3, '#FFD23D'], [0.65, '#FF8A1F'], [1, '#D2450A']]);
  ctx.fillStyle = juiceGrad; ctx.beginPath(); ctx.moveTo(x + 4, lvl);
  for (let px = x + 4; px <= x + w - 4; px += 20) ctx.lineTo(px, lvl + Math.sin(px * 0.03 + t * 4) * 6);
  ctx.lineTo(x + w - 4, bot); ctx.lineTo(x + 4, bot); ctx.closePath(); ctx.fill();
  // core orb
  const ox = cx, oy = top + h * 0.54; const pulse = 1 + Math.sin(t * 3.5) * 0.05;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.85; ctx.fillStyle = rad(ctx, ox, oy, 10, 210 * pulse, [[0, 'rgba(255,250,200,0.95)'], [0.35, 'rgba(255,190,60,0.6)'], [1, 'rgba(255,100,0,0)']]); ctx.beginPath(); ctx.arc(ox, oy, 210 * pulse, 0, TAU); ctx.fill(); ctx.restore();
  const og = rad(ctx, ox - 18, oy - 18, 4, 74, [[0, '#FFFFFF'], [0.3, '#FFE066'], [0.7, '#FF8A1F'], [1, '#B83A06']]);
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.3; ctx.lineTo(ox + Math.cos(a) * 62, oy + Math.sin(a) * 62); } ctx.closePath(); ctx.fillStyle = og; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 0.3; ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(a) * 60, oy + Math.sin(a) * 60); ctx.stroke(); }
  for (let i = 0; i < 9; i++) { const bx = x + 30 + ((i * 73.7) % (w - 60)); const byy = bot - (((t * (40 + i * 7) + i * 61) % (h - 16))); const br = 3 + (i % 4) * 1.5; ctx.globalAlpha = 0.7; ell(ctx, bx, byy, br, br); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(); }
  ctx.fillStyle = lin(ctx, x, 0, x + 40, 0, [[0, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(x + 8, top + 10, 36, h - 20);
  ctx.restore();
  rrPath(ctx, x, top + 6, w, h - 8, 20); ctx.strokeStyle = 'rgba(8,14,22,0.9)'; ctx.lineWidth = 6; ctx.stroke();
  rrPath(ctx, x + 3, top + 9, w - 6, h - 14, 17); ctx.strokeStyle = 'rgba(190,235,255,0.45)'; ctx.lineWidth = 2.5; ctx.stroke();
  if (g.coreFlash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(0.8, g.coreFlash * 3); ctx.fillStyle = '#FF3D3D'; rrPath(ctx, x, top + 6, w, h - 8, 20); ctx.fill(); ctx.restore(); }

  // HP bar above core tank
  const bw = 620, bh = 34, bx = cx - bw / 2, by = L.coreTop - 46;
  rrPath(ctx, bx - 6, by - 6, bw + 12, bh + 12, 20); ctx.fillStyle = 'rgba(6,12,20,0.88)'; ctx.fill(); ctx.strokeStyle = 'rgba(120,180,220,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  const col = hpK > 0.6 ? ['#B6FF8A', '#39C95B', '#1C8A3C'] : hpK > 0.3 ? ['#FFF3A0', '#FFC53D', '#D07A0A'] : ['#FFB0B0', '#FF4D4D', '#A8102A'];
  rrPath(ctx, bx, by, Math.max(12, bw * hpK), bh, 14); ctx.fillStyle = lin(ctx, 0, by, 0, by + bh, [[0, col[0]], [0.45, col[1]], [1, col[2]]]); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; rrPath(ctx, bx + 4, by + 3, Math.max(4, bw * hpK - 8), 8, 5); ctx.fill();
  ctx.font = '900 22px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#08101A';
  ctx.strokeText(`${tr('hudCore')}  ${Math.ceil(g.coreHP)} / ${g.coreMaxHP}`, cx, by + bh / 2 + 1); ctx.fillStyle = '#FFFFFF'; ctx.fillText(`${tr('hudCore')}  ${Math.ceil(g.coreHP)} / ${g.coreMaxHP}`, cx, by + bh / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

// ---------------------------------------------------------------------------
//  ELITE SQUAD — up to 4 DIFFERENT fruit robots in one clean row
// ---------------------------------------------------------------------------
export const heroImages = {};
export function loadHeroImages() {
  // preload any extra sprite path from the hero data (not only the current roster)
  return Promise.all(SQUAD_ROSTER.map((h) => new Promise((res) => {
    const im = new Image(); im.onload = () => { heroImages[h.id] = im; res(); }; im.onerror = () => res(); im.src = h.sprite || h.img;
  })));
}

export function squadLayout(members) {
  const n = members.length; const units = [];
  if (!n) return units;
  // single clean row; leader sits in the middle for 3+ units, on the left for 1-2
  let order;
  if (n === 1) order = [0];
  else if (n === 2) order = [0, 1];
  else if (n === 3) order = [1, 0, 2];
  else order = [1, 0, 2, 3];
  // v4.6.1 — played robots 1.25× bigger (SQUAD_SCALE); spacing scales with them so a 4-robot squad
  // still fits the 780-wide belt deck. Propeller / muzzle (propeller.js unitAnchor) read u.size → follow automatically.
  const sp = (n <= 2 ? 124 : 106) * SQUAD_SCALE;
  for (let k = 0; k < n; k++) {
    const mi = order[k]; const m = members[mi]; const leader = mi === 0;
    units.push({ m, hero: m.hero, heroId: m.heroId, dx: (k - (n - 1) / 2) * sp, dy: 0, size: (leader ? (n === 1 ? 140 : 124) : 108) * SQUAD_SCALE, row: 0, k, leader });
  }
  return units;
}

export function drawSquad(ctx, g, L, t) {
  const sq = g.squad; const px = sq.x, py = L.platY;
  // v4.0: the robot just exploded — the fireball & debris take over until the next robot deploys
  if (g.robotDead && g.mode === 'play') return;
  const inv = (g.invulnT || 0) > 0 && g.mode === 'play';
  // platform glow under squad
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(px, py + 10, 10, px, py + 10, 210); gl.addColorStop(0, g.od.active ? 'rgba(255,200,60,0.5)' : 'rgba(80,220,255,0.28)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl; ell(ctx, px, py + 10, 210, 70); ctx.fill(); ctx.restore();

  for (const u of sq.units) {
    const m = u.m; const hero = u.hero;
    const bob = Math.sin(t * 4 + u.k * 0.9) * 3.2;
    const jump = g.od.active ? Math.abs(Math.sin(t * 5 + u.k * 1.3)) * 14 : 0;
    const ux = px + u.dx, uy = py + u.dy + bob - jump;
    const img = heroImages[hero.id];
    const sz = u.size;
    const wd = WEAPONS[m.id] || {};
    // hero-coloured base ring on the deck
    ctx.save(); ctx.globalAlpha = 0.55; ell(ctx, ux, py + u.dy + sz * 0.45, sz * 0.38, sz * 0.11); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.85; ctx.strokeStyle = hero.color; ctx.lineWidth = 3; ell(ctx, ux, py + u.dy + sz * 0.45, sz * 0.36, sz * 0.1); ctx.stroke(); ctx.restore();
    // golden overdrive aura
    if (g.od.active) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const ag = ctx.createRadialGradient(ux, uy, 6, ux, uy, sz * 0.72); ag.addColorStop(0, 'rgba(255,225,120,0.4)'); ag.addColorStop(0.6, 'rgba(255,170,40,0.17)'); ag.addColorStop(1, 'rgba(255,170,40,0)');
      ctx.fillStyle = ag; ell(ctx, ux, uy, sz * 0.72, sz * 0.78); ctx.fill();
      ctx.strokeStyle = `rgba(255,233,163,${0.35 + Math.sin(t * 8 + u.k) * 0.18})`; ctx.lineWidth = 3; ell(ctx, ux, uy, sz * 0.54, sz * 0.6); ctx.stroke();
      ctx.restore();
    }
    // recoil lean + v3.1 recoil squash (feet-anchored, decays with the muzzle pulse)
    const lean = clamp(-sq.vx * 0.00045, -0.16, 0.16);
    const rec = clamp((u.mzT || 0) / (u.mzMax || 0.12), 0, 1);
    ctx.save(); ctx.translate(ux, uy); ctx.rotate(lean + Math.sin(t * 2 + u.k) * 0.02);
    if (inv) ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(t * 20 + u.k));
    if (rec > 0) { ctx.translate(0, sz * 0.5); ctx.scale(1 + rec * 0.032, 1 - rec * 0.045); ctx.translate(0, -sz * 0.5); }
    if (img && img.complete && img.naturalWidth) {
      const ratio = img.naturalWidth / img.naturalHeight; const dw = sz * ratio * 0.92, dh = sz;
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    } else {
      ell(ctx, 0, 0, sz * 0.36, sz * 0.36); ctx.fillStyle = hero.color; ctx.fill();
    }
    ctx.restore();
    // v3.1: spinning propeller overlay (motion-blur disc + 2-blade streak + metal spinner cap) on top of the static blades
    drawUnitPropeller(ctx, g, u, wd, t);
    // leader chevron tag
    if (u.leader && sq.units.length > 1) {
      ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#3A1A00'; ctx.lineWidth = 4; ctx.lineJoin = 'round';
      const ty = uy - sz * 0.62;
      ctx.beginPath(); ctx.moveTo(ux - 13, ty - 11); ctx.lineTo(ux, ty + 3); ctx.lineTo(ux + 13, ty - 11); ctx.lineTo(ux + 13, ty - 1); ctx.lineTo(ux, ty + 13); ctx.lineTo(ux - 13, ty - 1); ctx.closePath(); ctx.stroke(); ctx.fill();
      ctx.restore();
    }
    // v3.1: weapon-coloured muzzle flash right at the pointed propeller hub tip
    drawMuzzleFlash(ctx, g, u, t);
    // v4.0: spawn-in shield bubble during post-loss / post-swap invulnerability
    if (inv) {
      const blink = 0.55 + 0.45 * Math.sin(t * 30 + u.k);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 + 0.3 * blink;
      ctx.strokeStyle = '#7FE9FF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(ux, uy, sz * 0.64, sz * 0.72, 0, 0, TAU); ctx.stroke();
      const sg = ctx.createRadialGradient(ux, uy, sz * 0.2, ux, uy, sz * 0.74); sg.addColorStop(0, 'rgba(127,233,255,0)'); sg.addColorStop(0.78, 'rgba(127,233,255,0.2)'); sg.addColorStop(1, 'rgba(127,233,255,0)');
      ctx.fillStyle = sg; ell(ctx, ux, uy, sz * 0.7, sz * 0.78); ctx.fill(); ctx.restore();
    }
  }
  // fire timer decay
  for (const u of sq.units) if (u.m.flash > 0) u.m.flash -= 0.016 * 3.2;

  // OVERDRIVE countdown ring around squad
  if (g.od.active) {
    const cx = px, cy = py - 52, R = 170; const k = clamp(g.od.t / g.od.dur, 0, 1);
    ctx.save();
    ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(8,14,22,0.65)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,233,163,0.35)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    const rg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); rg.addColorStop(0, '#FFF7C0'); rg.addColorStop(0.5, '#FFC53D'); rg.addColorStop(1, '#39FF88');
    ctx.strokeStyle = rg; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - Math.PI / 2; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R - 26), cy + Math.sin(a) * (R - 26)); ctx.lineTo(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18)); ctx.stroke(); }
    const bx = cx, by = cy - R - 30;
    rrPath(ctx, bx - 76, by - 22, 152, 44, 22); ctx.fillStyle = 'rgba(10,20,30,0.9)'; ctx.fill(); ctx.strokeStyle = '#39FF88'; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = '900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#39FF88'; ctx.fillText(`AUTO ▶ ${Math.ceil(g.od.t)}`, bx, by + 1); ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
//  IN-GAME LEADER BADGE (bottom-left)
// ---------------------------------------------------------------------------
export function drawHeroBadge(ctx, L, g, t, x0, y0, w, hh) {
  if (L.mode === 'title' || !g.hero) return;
  const h = g.hero;
  const x = x0 != null ? x0 : 12, y = y0 != null ? y0 : L.H - 104, Wd = w || 340, Hh = hh || 96;
  ctx.save();
  rrPath(ctx, x, y, Wd, Hh, 22); ctx.fillStyle = lin(ctx, 0, y, 0, y + Hh, [[0, 'rgba(52,94,130,0.94)'], [0.5, 'rgba(22,46,70,0.95)'], [1, 'rgba(8,20,34,0.96)']]); ctx.fill();
  ctx.strokeStyle = h.color; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5; rrPath(ctx, x + 4, y + 4, Wd - 8, Hh - 8, 18); ctx.stroke();
  // portrait
  const cx = x + 52, cy = y + Hh / 2;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 34, 0, TAU); ctx.clip();
  ctx.fillStyle = rad(ctx, cx, cy - 8, 2, 40, [[0, 'rgba(140,190,230,0.65)'], [1, 'rgba(8,16,26,0.95)']]); ctx.fillRect(cx - 36, cy - 36, 72, 72);
  const img = heroImages[h.id];
  if (img && img.complete && img.naturalWidth) ctx.drawImage(img, cx - 31, cy - 31, 62, 62);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, 34, 0, TAU); ctx.strokeStyle = h.color; ctx.lineWidth = 4.5; ctx.stroke();
  // name
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif';
  ctx.lineWidth = 6; ctx.strokeStyle = '#08101A'; ctx.fillStyle = '#FFFFFF';
  const nm = loc(h.name).toUpperCase();
  ctx.strokeText(nm, x + 98, y + 28); ctx.fillText(nm, x + 98, y + 28);
  // passive badge pill
  const badge = '✦ ' + loc(h.badge);
  const maxW = Wd - 110;
  let fs = 19; ctx.font = `900 ${fs}px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif`;
  let tw = ctx.measureText(badge).width;
  while (tw > maxW - 24 && fs > 11) { fs -= 1; ctx.font = `900 ${fs}px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif`; tw = ctx.measureText(badge).width; }
  const pw = Math.min(maxW, tw + 24);
  rrPath(ctx, x + 96, y + 46, pw, 34, 17); ctx.fillStyle = 'rgba(255,197,61,0.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,0.9)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#FFE9A3'; ctx.fillText(badge, x + 108, y + 64);
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  GATES (hologram barriers)
// ---------------------------------------------------------------------------
const GATE_STYLE = {
  ally:    { c: '#39FF88', c2: '#0B6B3A', label: '+1 ROBOT', sub: 'EXTRA LIFE' },
  power:   { c: '#FFC53D', c2: '#7A4A08', label: 'POWER UP', sub: 'ALL Lv+1 · +20%' },
  weapon:  { c: '#35C8FF', c2: '#0B3F66', label: 'WEAPON', sub: 'BOX' },
  evolve:  { c: '#FFC53D', c2: '#5A2A9A', label: 'EVOLVE', sub: 'POWER UP' },
  missile: { c: '#FF5C7C', c2: '#6B1024', label: 'MISSILE', sub: 'BARRAGE' },
  trap:    { c: '#FF4D4D', c2: '#6B0B12', label: 'TRAP', sub: 'SHOCK' },
  x2:      { c: '#39FF88', c2: '#0B6B3A', label: '+ALLY', sub: 'NEW ROBOT' },
};

function gateIcon(ctx, type, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  if (type === 'weapon') {
    rrPath(ctx, -s, -s, s * 2, s * 2, 8); ctx.fillStyle = 'rgba(53,200,255,0.18)'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; ctx.lineTo(Math.cos(a) * s * 0.52, Math.sin(a) * s * 0.52); } ctx.closePath(); ctx.fill();
  } else if (type === 'evolve') {
    ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(s * 0.55, 0); ctx.lineTo(0, -s * 0.5); ctx.lineTo(-s * 0.55, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s, s); ctx.lineTo(0, 0); ctx.lineTo(s, s); ctx.lineTo(s * 0.55, s); ctx.lineTo(0, s * 0.5); ctx.lineTo(-s * 0.55, s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#B36BFF'; for (const [sx, sy, r] of [[-s * 1.15, -s * 0.9, 5], [s * 1.1, s * 0.8, 6], [s * 1.15, -s * 0.6, 4]]) { ell(ctx, sx, sy, r, r); ctx.fill(); }
  } else if (type === 'power') {
    // triple up-chevron + sparks
    for (let i = 0; i < 3; i++) { const oy = -s * 0.72 + i * s * 0.62; ctx.beginPath(); ctx.moveTo(-s * 0.82, oy + s * 0.42); ctx.lineTo(0, oy - s * 0.1); ctx.lineTo(s * 0.82, oy + s * 0.42); ctx.lineTo(s * 0.82, oy + s * 0.72); ctx.lineTo(0, oy + s * 0.2); ctx.lineTo(-s * 0.82, oy + s * 0.72); ctx.closePath(); ctx.fill(); }
  } else if (type === 'missile') {
    ctx.save(); ctx.rotate(-0.6);
    ctx.beginPath(); ctx.moveTo(0, -s * 1.05); ctx.quadraticCurveTo(s * 0.42, -s * 0.4, s * 0.32, s * 0.4); ctx.lineTo(-s * 0.32, s * 0.4); ctx.quadraticCurveTo(-s * 0.42, -s * 0.4, 0, -s * 1.05); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.moveTo(-s * 0.3, s * 0.42); ctx.lineTo(0, s * 0.95); ctx.lineTo(s * 0.3, s * 0.42); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (type === 'trap') {
    ctx.beginPath(); ctx.moveTo(s * 0.25, -s); ctx.lineTo(-s * 0.55, s * 0.1); ctx.lineTo(-s * 0.02, s * 0.1); ctx.lineTo(-s * 0.3, s); ctx.lineTo(s * 0.6, -s * 0.15); ctx.lineTo(s * 0.05, -s * 0.15); ctx.closePath(); ctx.fill();
  } else if (type === 'ally') {
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-s * 0.7, 0); ctx.lineTo(s * 0.7, 0); ctx.moveTo(0, -s * 0.7); ctx.lineTo(0, s * 0.7); ctx.stroke();
  }
  ctx.restore();
}

// G is passed so the gate can preview dynamic types (+ALLY → POWER UP when full) and show the next ally
export function drawGate(ctx, gt, L, t, g) {
  const odAuto = !!(g && g.od.active && g.mode === 'play');
  let type = gt.type || 'x2';
  let nextAlly = null;
  if (type === 'x2') type = 'ally';
  if (type === 'ally' && g) {
    if (g.mode !== 'title' && g.lives >= g.maxLives) type = 'power';
    else nextAlly = g.mode === 'title' ? (g.hero || SQUAD_ROSTER[0]) : (g.hero || SQUAD_ROSTER[0]);
  }
  const st = GATE_STYLE[type] || GATE_STYLE.weapon;
  const w = 386, h = 132; const x = gt.cx - w / 2, y = gt.y - h / 2;
  const warn = gt.warn || 0;
  const pulse = 0.75 + Math.sin(t * 7 + gt.cx) * 0.25; const boost = 1 + warn * 0.35 * pulse;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.22 + warn * 0.3) * pulse;
  ctx.fillStyle = st.c; rrPath(ctx, x - 10, y - 10, w + 20, h + 20, 30); ctx.fill();
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  rrPath(ctx, x, y, w, h, 24);
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, `${st.c}44`], [0.5, `${st.c2}CC`], [1, `${st.c}33`]]); ctx.fill();
  ctx.save(); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; for (let yy = y; yy < y + h; yy += 8) ctx.fillRect(x, yy, w, 2);
  const sy2 = y + ((t * 160 + gt.cx) % (h + 60)) - 30; ctx.fillStyle = lin(ctx, 0, sy2 - 24, 0, sy2 + 24, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.28)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(x, sy2 - 24, w, 48);
  ctx.restore();
  ctx.lineJoin = 'round'; ctx.shadowColor = st.c; ctx.shadowBlur = (18 + warn * 26) * boost;
  rrPath(ctx, x + 4, y + 4, w - 8, h - 8, 20); ctx.strokeStyle = st.c; ctx.lineWidth = 6 + warn * 3; ctx.stroke();
  ctx.shadowBlur = 0; rrPath(ctx, x + 4, y + 4, w - 8, h - 8, 20); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; const cb = 26;
  for (const [sx, sy, dx, dy] of [[x + 4, y + 4, 1, 1], [x + w - 4, y + 4, -1, 1], [x + 4, y + h - 4, 1, -1], [x + w - 4, y + h - 4, -1, -1]]) { ctx.beginPath(); ctx.moveTo(sx + dx * cb, sy); ctx.lineTo(sx, sy); ctx.lineTo(sx, sy + dy * cb); ctx.stroke(); }
  const cy = y + h / 2;
  if (type === 'ally') {
    // next robot portrait in a glowing ring
    const hcx = x + 76;
    ctx.beginPath(); ctx.arc(hcx, cy, 44, 0, TAU); ctx.fillStyle = 'rgba(6,34,18,0.82)'; ctx.fill();
    ctx.strokeStyle = '#39FF88'; ctx.lineWidth = 5; ctx.stroke();
    const img = nextAlly ? heroImages[nextAlly.id] : null;
    if (img && img.complete && img.naturalWidth) ctx.drawImage(img, hcx - 36, cy - 36, 72, 72);
    else gateIcon(ctx, 'ally', hcx, cy, 22, '#B6FFD2');
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = '900 44px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif';
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(4,20,10,0.9)'; ctx.strokeText('+1 ROBOT', x + 130, cy - 14);
    ctx.fillStyle = '#FFFFFF'; ctx.fillText('+1 ROBOT', x + 130, cy - 14);
    ctx.font = '900 20px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif';
    const sub = 'EXTRA LIFE  ·  +1';
    ctx.lineWidth = 6; ctx.strokeText(sub, x + 132, cy + 28); ctx.fillStyle = st.c; ctx.fillText(sub, x + 132, cy + 28);
  } else {
    gateIcon(ctx, type, x + 76, cy, 38, '#FFFFFF');
    ctx.font = '900 40px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const lab = st.label;
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(6,12,20,0.85)'; ctx.strokeText(lab, x + 134, cy - 10);
    ctx.fillStyle = '#FFFFFF'; ctx.fillText(lab, x + 134, cy - 10);
    ctx.font = '900 19px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.fillStyle = st.c; ctx.strokeStyle = 'rgba(6,12,20,0.85)'; ctx.lineWidth = 6; ctx.strokeText(st.sub, x + 136, cy + 26); ctx.fillText(st.sub, x + 136, cy + 26);
  }
  // warning chevrons when about to trigger
  if (warn > 0.01) { ctx.globalAlpha = warn * pulse; ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 3; i++) { const ax = x + w / 2 + (i - 1) * 30; ctx.beginPath(); ctx.moveTo(ax - 10, y - 26); ctx.lineTo(ax, y - 12); ctx.lineTo(ax + 10, y - 26); ctx.lineTo(ax + 10, y - 16); ctx.lineTo(ax, y - 2); ctx.lineTo(ax - 10, y - 16); ctx.closePath(); ctx.fill(); } ctx.globalAlpha = 1; }
  if (odAuto) { ctx.font = '900 20px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#1A0E0A'; ctx.lineWidth = 5; ctx.strokeText('AUTO', gt.cx, y - 12); ctx.fillText('AUTO', gt.cx, y - 12); }
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  WEAPON ICONS
// ---------------------------------------------------------------------------
export function drawWeaponGlyph(ctx, id0, cx, cy, s, evolved) {
  ctx.save(); ctx.translate(cx, cy);
  const ALIAS = { plasma: 'blaster', prism: 'laser', thunder: 'chain', dragonfire: 'flame', void: 'void', rapid: 'rapid',
    // v4.6 LEGENDARY hangar weapons
    voidnova: 'void', singularity: 'vortex', corrosivebeam: 'acidbeam', infernodragon: 'flame' };
  const id = ALIAS[id0] || id0;
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (id === 'blaster') {
    const g = ctx.createRadialGradient(-s * 0.1, -s * 0.1, 1, 0, 0, s * 0.62); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.35, '#7FE9FF'); g.addColorStop(0.75, '#1F8FE0'); g.addColorStop(1, '#0B3A66');
    ell(ctx, 0, 0, s * 0.5, s * 0.5); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#E8FCFF'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.62); ctx.lineTo(-s * 0.3, s * 0.25); ctx.moveTo(s * 0.8, -s * 0.62); ctx.lineTo(s * 0.3, -s * 0.25); ctx.stroke();
    if (evolved) { for (let i = -1; i <= 1; i++) { ctx.strokeStyle = 'rgba(127,233,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(i * s * 0.72, -s * 0.72); ctx.stroke(); } }
  } else if (id === 'rapid') {
    // bullet stream
    for (let i = 0; i < 3; i++) { const yy = -s * 0.6 + i * s * 0.6; ctx.fillStyle = '#FFE066'; rrPath(ctx, -s * 0.86 + i * s * 0.28, yy - s * 0.16, s * 0.86, s * 0.32, s * 0.16); ctx.fill(); ctx.fillStyle = '#FFFFFF'; rrPath(ctx, -s * 0.78 + i * s * 0.28, yy - s * 0.1, s * 0.34, s * 0.1, 4); ctx.fill(); }
    ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(s * 0.7, -s * 0.8); ctx.lineTo(s * 0.7, s * 0.8); ctx.stroke();
  } else if (id === 'laser') {
    ctx.strokeStyle = 'rgba(53,200,255,0.4)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(-s * 0.72, s * 0.72); ctx.lineTo(s * 0.72, -s * 0.72); ctx.stroke();
    ctx.strokeStyle = '#7FE9FF'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-s * 0.72, s * 0.72); ctx.lineTo(s * 0.72, -s * 0.72); ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-s * 0.72, s * 0.72); ctx.lineTo(s * 0.72, -s * 0.72); ctx.stroke();
    const fg = rad(ctx, s * 0.7, -s * 0.7, 1, s * 0.36, [[0, '#FFFFFF'], [0.4, '#7FE9FF'], [1, 'rgba(53,200,255,0)']]); ell(ctx, s * 0.66, -s * 0.66, s * 0.36, s * 0.36); ctx.fillStyle = fg; ctx.fill();
  } else if (id === 'flame') {
    ctx.beginPath(); ctx.moveTo(0, -s * 0.86); ctx.bezierCurveTo(s * 0.62, -s * 0.2, s * 0.62, s * 0.5, 0, s * 0.82); ctx.bezierCurveTo(-s * 0.62, s * 0.5, -s * 0.62, -s * 0.2, 0, -s * 0.86); ctx.closePath();
    const g = lin(ctx, 0, -s * 0.8, 0, s * 0.8, [[0, '#FFE066'], [0.45, '#FF8A1F'], [1, '#E0340A']]); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -s * 0.2); ctx.bezierCurveTo(s * 0.3, s * 0.15, s * 0.28, s * 0.5, 0, s * 0.66); ctx.bezierCurveTo(-s * 0.28, s * 0.5, -s * 0.3, s * 0.15, 0, -s * 0.2); ctx.closePath(); ctx.fillStyle = '#FFF7B0'; ctx.fill();
  } else if (id === 'chain') {
    ctx.beginPath(); ctx.moveTo(s * 0.22, -s * 0.9); ctx.lineTo(-s * 0.5, s * 0.1); ctx.lineTo(-s * 0.02, s * 0.1); ctx.lineTo(-s * 0.28, s * 0.9); ctx.lineTo(s * 0.56, -s * 0.14); ctx.lineTo(s * 0.05, -s * 0.14); ctx.closePath();
    const g = lin(ctx, 0, -s, 0, s, [[0, '#FFFFFF'], [0.4, '#E0B8FF'], [1, '#8A3DFF']]); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#F3E2FF'; ctx.lineWidth = 3; ctx.stroke();
  } else if (id === 'missile') {
    ctx.save(); ctx.rotate(-0.7);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.86); ctx.quadraticCurveTo(s * 0.42, -s * 0.3, s * 0.3, s * 0.34); ctx.lineTo(-s * 0.3, s * 0.34); ctx.quadraticCurveTo(-s * 0.42, -s * 0.3, 0, -s * 0.86); ctx.closePath();
    const g = lin(ctx, -s * 0.4, 0, s * 0.4, 0, [[0, '#FF9AAA'], [0.5, '#FF3D57'], [1, '#A8102C']]); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#FFD0D8'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#58C93A'; for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.ellipse(Math.sin(a) * s * 0.3, s * 0.3 + Math.cos(a) * s * 0.1, s * 0.14, s * 0.08, a, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#FFE066'; for (const [dx2, dy2] of [[-0.12, -0.1], [0.12, 0], [-0.02, 0.12], [0.16, -0.2], [-0.16, 0.18]]) ell(ctx, dx2 * s, dy2 * s, 2.5, 3); ctx.fill();
    ctx.fillStyle = '#FF8A1F'; ctx.beginPath(); ctx.moveTo(-s * 0.24, s * 0.34); ctx.lineTo(0, s * 0.86); ctx.lineTo(s * 0.24, s * 0.34); ctx.closePath(); ctx.fill();
    ctx.restore();
  } else if (id === 'saw') {
    ctx.save(); ctx.rotate(0.3); const r = s * 0.68; ctx.beginPath();
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; const rr2 = i % 2 ? r : r * 0.76; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
    ctx.closePath(); const g = rad(ctx, -r * 0.3, -r * 0.3, 2, r, [[0, '#FFFFFF'], [0.5, '#C9D4DE'], [1, '#5D6C7B']]); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#1A2634'; ctx.lineWidth = 3; ctx.stroke();
    ell(ctx, 0, 0, r * 0.34, r * 0.34); ctx.fillStyle = '#2C3A4A'; ctx.fill(); ell(ctx, 0, 0, r * 0.14, r * 0.14); ctx.fillStyle = '#FFC53D'; ctx.fill();
    ctx.restore();
  } else if (id === 'jelly') {
    ctx.beginPath(); ctx.moveTo(0, -s * 0.72); ctx.lineTo(s * 0.62, s * 0.4); ctx.lineTo(0, s * 0.74); ctx.lineTo(-s * 0.62, s * 0.4); ctx.closePath();
    const g = lin(ctx, 0, -s * 0.7, 0, s * 0.7, [[0, '#E8FCFF'], [0.4, '#8FE8FF'], [1, '#FF7BC2']]); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI; ctx.moveTo(Math.cos(a) * s * 0.42, Math.sin(a) * s * 0.42 + s * 0.1); ctx.lineTo(-Math.cos(a) * s * 0.42, -Math.sin(a) * s * 0.42 + s * 0.1); } ctx.stroke();
  } else if (id === 'void') {
    const g = rad(ctx, -s * 0.15, -s * 0.15, 2, s * 0.72, [[0, '#FFFFFF'], [0.3, '#EBD4FF'], [0.65, '#B36BFF'], [1, '#3A0A66']]);
    ell(ctx, 0, 0, s * 0.62, s * 0.62); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#F3E2FF'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,123,194,0.9)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, s * 0.84, 0.4, 2.2); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, s * 0.84, 3.6, 5.4); ctx.stroke();
    ell(ctx, 0, 0, s * 0.22, s * 0.22); ctx.fillStyle = '#1A0533'; ctx.fill();
  } else if (id === 'heart') {
    // peach bubble heart
    ctx.fillStyle = rad(ctx, -s * 0.2, -s * 0.25, 1, s * 0.95, [[0, '#FFFFFF'], [0.45, '#FFB0D0'], [1, '#FF4D8D']]); ell(ctx, 0, 0, s * 0.72, s * 0.72); ctx.fill(); ctx.strokeStyle = '#FFE3EE'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#FF2E6E'; ctx.beginPath(); ctx.moveTo(0, s * 0.42); ctx.bezierCurveTo(-s * 0.8, -s * 0.1, -s * 0.45, -s * 0.66, 0, -s * 0.24); ctx.bezierCurveTo(s * 0.45, -s * 0.66, s * 0.8, -s * 0.1, 0, s * 0.42); ctx.closePath(); ctx.fill();
  } else if (id === 'coreburst') {
    // apple precision double-shot
    for (let i = -1; i <= 1; i += 2) { ctx.save(); ctx.rotate(i * 0.16); ctx.fillStyle = lin(ctx, 0, s * 0.8, 0, -s * 0.8, [[0, '#FF5A4A'], [1, '#FFE9A3']]); rrPath(ctx, -s * 0.2, -s * 0.85, s * 0.4, s * 1.6, s * 0.2); ctx.fill(); ctx.fillStyle = '#FFFFFF'; rrPath(ctx, -s * 0.08, -s * 0.8, s * 0.16, s * 0.9, s * 0.08); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.arc(0, -s * 0.62, s * 0.16, 0, TAU); ctx.fill();
  } else if (id === 'sonic') {
    // pear shockwave arcs
    for (let i = 0; i < 3; i++) { ctx.strokeStyle = i === 0 ? '#FFFFFF' : '#D8F26A'; ctx.globalAlpha = 1 - i * 0.25; ctx.lineWidth = 6 - i * 1.2; ctx.beginPath(); ctx.arc(0, s * 0.72, s * (0.42 + i * 0.32), -Math.PI + 0.5, -0.5); ctx.stroke(); }
    ctx.globalAlpha = 1; ctx.fillStyle = '#D8F26A'; ell(ctx, 0, s * 0.62, s * 0.2, s * 0.16); ctx.fill();
  } else if (id === 'acidspray') {
    // grapefruit acid spray
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.2; const rr = s * (0.45 + (i % 3) * 0.22); ctx.fillStyle = i % 2 ? '#B6FF3C' : '#EFFFCF'; ell(ctx, Math.cos(a) * rr, Math.sin(a) * rr + s * 0.35, s * 0.16, s * 0.16); ctx.fill(); }
    ctx.fillStyle = '#FF6B3D'; ell(ctx, 0, s * 0.68, s * 0.34, s * 0.22); ctx.fill();
  } else if (id === 'ruby') {
    // pomegranate ruby cluster
    ctx.fillStyle = rad(ctx, -s * 0.25, -s * 0.3, 1, s * 0.95, [[0, '#FFE6EC'], [0.4, '#FF7A96'], [0.75, '#D81B3C'], [1, '#7A0A22']]);
    ctx.beginPath(); ctx.moveTo(0, -s * 0.8); ctx.lineTo(s * 0.62, -s * 0.1); ctx.lineTo(s * 0.4, s * 0.55); ctx.lineTo(-s * 0.4, s * 0.55); ctx.lineTo(-s * 0.62, -s * 0.1); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#FFD6E0'; ctx.lineWidth = 2.5; ctx.stroke();
    for (const [dx, dy] of [[-0.5, 0.32], [0.5, 0.32], [0, -0.42]]) { ctx.fillStyle = '#FF5C7C'; ell(ctx, dx * s, dy * s, s * 0.15, s * 0.15); ctx.fill(); }
  } else if (id === 'seedgun') {
    // papaya 5-seed fan
    for (let i = -2; i <= 2; i++) { const a = -Math.PI / 2 + i * 0.28; ctx.fillStyle = i % 2 ? '#FFB347' : '#FFE0A0'; ell(ctx, Math.cos(a) * s * 0.68, Math.sin(a) * s * 0.68, s * 0.16, s * 0.12, a + Math.PI / 2); ctx.fill(); }
    ctx.fillStyle = '#7A3E10'; ell(ctx, 0, s * 0.62, s * 0.24, s * 0.2); ctx.fill();
  } else if (id === 'vortex') {
    // fig purple vortex
    ctx.strokeStyle = '#C88BFF'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, s * (0.35 + i * 0.22), i * 2.1, i * 2.1 + 1.7); ctx.stroke(); }
    ctx.fillStyle = rad(ctx, 0, 0, 1, s * 0.36, [[0, '#000000'], [0.6, '#2A0A4E'], [1, '#8A3DFF']]); ell(ctx, 0, 0, s * 0.34, s * 0.34); ctx.fill();
  } else if (id === 'acidbeam') {
    // lemon acid beam
    ctx.strokeStyle = 'rgba(182,255,60,0.45)'; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(-s * 0.72, s * 0.72); ctx.lineTo(s * 0.72, -s * 0.72); ctx.stroke();
    ctx.strokeStyle = '#C8FF3C'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-s * 0.72, s * 0.72); ctx.lineTo(s * 0.72, -s * 0.72); ctx.stroke();
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-s * 0.72, s * 0.72); ctx.lineTo(s * 0.72, -s * 0.72); ctx.stroke();
    const fg = rad(ctx, s * 0.68, -s * 0.68, 1, s * 0.4, [[0, '#FFFFFF'], [0.4, '#C8FF3C'], [1, 'rgba(120,200,30,0)']]); ell(ctx, s * 0.66, -s * 0.66, s * 0.4, s * 0.4); ctx.fillStyle = fg; ctx.fill();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  v4.0 — BOTTOM SWAP BAR: 4 fruit-robot / weapon slots
//    tap a card (or keys 1-4 / Q-E) to instantly switch the active robot so the
//    weapon affinity matches the weakness badge of the bugs on screen.
// ---------------------------------------------------------------------------
export function drawSlots(ctx, L, g, t) {
  if (L.mode === 'title') return;
  const cards = g.loadout || [];
  const geom = swapBarGeom(L);
  const { w, y0, h } = geom;
  const dead = g.robotDead && g.mode === 'play';
  const FONT = '"Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif';
  // v4.6.1 — big thumb-friendly card: Ø114 robot portrait (≈43.5 CSS px @412 · 38 CSS px @360),
  //   name ≥ 30 logical (≈11.4 / 10 CSS px, usually 36 → 13.7 / 12), badges ≥ 27 logical (≥10 CSS px)
  const ICON_R = 57, ICON_CY = 69, BADGE_R = 25;
  const dbg = [];
  for (let i = 0; i < SWAPBAR.n; i++) {
    const m = cards[i]; const x = geom.xOf(i);
    const active = i === g.slot;
    const wd = m ? (WEAPONS[m.id] || {}) : null;
    const aff = wd ? (AFF[wd.affinity] || AFF.frost) : null;
    const cx = x + w / 2;
    ctx.save();
    if (active && !dead) { ctx.shadowColor = aff ? aff.color : '#FFE066'; ctx.shadowBlur = 26; }
    rrPath(ctx, x, y0, w, h, 26);
    ctx.fillStyle = active ? lin(ctx, 0, y0, 0, y0 + h, [[0, '#35699B'], [0.5, '#1B466D'], [1, '#0C243C']]) : lin(ctx, 0, y0, 0, y0 + h, [[0, '#1B3248'], [1, '#091727']]);
    ctx.fill(); ctx.shadowBlur = 0;
    ctx.lineWidth = active ? 6 : 3;
    ctx.strokeStyle = active ? (aff ? aff.color : '#FFE066') : (aff ? aff.color + '99' : 'rgba(150,195,230,0.4)');
    ctx.stroke();
    if (active) { ctx.strokeStyle = 'rgba(255,255,255,0.42)'; ctx.lineWidth = 2; rrPath(ctx, x + 8, y0 + 8, w - 16, h - 16, 19); ctx.stroke(); }
    if (m) {
      const hero = m.hero;
      // ---- robot portrait (clipped disc + hero-colour ring)
      const pcx = cx, pcy = y0 + ICON_CY;
      ctx.save(); ctx.beginPath(); ctx.arc(pcx, pcy, ICON_R, 0, TAU); ctx.clip();
      ctx.fillStyle = rad(ctx, pcx, pcy - 16, 8, ICON_R * 1.35, [[0, 'rgba(150,210,245,0.65)'], [1, 'rgba(8,16,26,0.95)']]);
      ctx.fillRect(pcx - ICON_R, pcy - ICON_R, ICON_R * 2, ICON_R * 2);
      const img = heroImages[hero.id];
      if (img && img.complete && img.naturalWidth) ctx.drawImage(img, pcx - 54, pcy - 52, 108, 108);
      ctx.restore();
      ctx.beginPath(); ctx.arc(pcx, pcy, ICON_R, 0, TAU); ctx.strokeStyle = hero.color; ctx.lineWidth = 5; ctx.stroke();
      // ---- key number badge (top-left) 1~4
      rrPath(ctx, x + 10, y0 + 10, 42, 38, 12); ctx.fillStyle = active ? '#FFE066' : 'rgba(8,20,34,0.92)'; ctx.fill();
      ctx.strokeStyle = active ? '#FFF6CC' : 'rgba(160,205,240,0.65)'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = active ? '#3A1A00' : '#CFEFFF';
      ctx.fillText(String(i + 1), x + 31, y0 + 30);
      // ---- affinity element badge (top-right): ⚡ volt · 🔥 blaze · ❄ frost (icon only, no tiny text)
      if (aff) drawAffBadge(ctx, x + w - 36, y0 + 40, BADGE_R, aff.key, { glow: active });
      // ---- level / evo pill riding the portrait's lower-right rim
      const st = m.evolved ? 'EVO' : `L${m.level}`;
      const lvlFs = 30; ctx.font = `900 ${lvlFs}px ${FONT}`;
      const lw = Math.min(w - 24, Math.max(58, ctx.measureText(st).width + 26)); const lh = 36;
      const lx = Math.min(x + w - lw - 8, pcx + 16), ly = y0 + 92;
      rrPath(ctx, lx, ly, lw, lh, lh / 2); ctx.fillStyle = m.evolved ? '#FFC53D' : 'rgba(8,26,42,0.94)'; ctx.fill();
      ctx.strokeStyle = m.evolved ? '#FFF6CC' : (aff ? aff.color : '#7FE9FF'); ctx.lineWidth = 2.5; ctx.stroke();
      ctx.font = `900 ${lvlFs}px ${FONT}`; ctx.textAlign = 'center'; ctx.fillStyle = m.evolved ? '#3A1300' : '#EAF7FF';
      ctx.fillText(st, lx + lw / 2, ly + lh / 2 + 1);
      // ---- robot name: big bold, centred under the portrait, auto-fit (never clipped, no '…')
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      const nm = loc(hero.name).toUpperCase(); let fs = 36;
      ctx.font = `900 ${fs}px ${FONT}`;
      while (ctx.measureText(nm).width > w - 18 && fs > 30) { fs--; ctx.font = `900 ${fs}px ${FONT}`; }
      const nw = ctx.measureText(nm).width;
      const ny = y0 + 148;
      ctx.lineWidth = 7; ctx.strokeStyle = '#06101C'; ctx.strokeText(nm, cx, ny); ctx.fillStyle = '#FFFFFF'; ctx.fillText(nm, cx, ny);
      if (active && !dead) {
        // ACTIVE ribbon rides the card's top edge
        const at = '▶ ' + tr('activeSlot').toUpperCase();
        let rfs = 30; ctx.font = `900 ${rfs}px ${FONT}`;
        while (ctx.measureText(at).width + 30 > w - 16 && rfs > 22) { rfs--; ctx.font = `900 ${rfs}px ${FONT}`; }
        const tw2 = Math.min(w - 16, ctx.measureText(at).width + 30);
        const tx = cx, ty = y0 - 4, rh = 32;
        rrPath(ctx, tx - tw2 / 2, ty - rh / 2, tw2, rh, rh / 2);
        ctx.fillStyle = '#FFE066'; ctx.fill(); ctx.strokeStyle = '#FFF6CC'; ctx.lineWidth = 3; ctx.stroke();
        ctx.fillStyle = '#3A1A00'; ctx.fillText(at, tx, ty + 1);
        dbg.push({ i, name: nm, nameFs: fs, nameW: +nw.toFixed(1), nameMaxW: w - 18, level: st, lvlFs, iconD: ICON_R * 2, badgeR: BADGE_R, numFs: 30, rib: at, ribFs: rfs, cardW: +w.toFixed(1), cardH: h, fits: nw <= w - 18 });
      } else {
        dbg.push({ i, name: nm, nameFs: fs, nameW: +nw.toFixed(1), nameMaxW: w - 18, level: st, lvlFs, iconD: ICON_R * 2, badgeR: BADGE_R, numFs: 30, rib: null, ribFs: null, cardW: +w.toFixed(1), cardH: h, fits: nw <= w - 18 });
      }
      if (dead) { ctx.save(); ctx.globalAlpha = 0.6; rrPath(ctx, x, y0, w, h, 26); ctx.fillStyle = '#04090F'; ctx.fill(); ctx.restore(); }
    } else {
      rrPath(ctx, x + 5, y0 + 5, w - 10, h - 10, 21); ctx.setLineDash([10, 8]); ctx.strokeStyle = 'rgba(150,195,230,0.35)'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.restore();
  }
  g._slotVisual = dbg;   // v4.6.1 QA only — actual drawn metrics (logical px) of the last frame
}

// ---------------------------------------------------------------------------
//  HUD (score, wave, overdrive gauge, boss bar, pause button)
// ---------------------------------------------------------------------------
export function drawHUD(ctx, L, g, t) {
  if (L.mode === 'title') return;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  const hy = L.hud.top; // row 2 top (below the row-1 Orb toolbar)
  // --- score chip
  const sx = 22, sy = hy, sw = 372, sh = 84;
  rrPath(ctx, sx, sy, sw, sh, 42); ctx.fillStyle = lin(ctx, 0, sy, 0, sy + sh, [[0, '#2E6EA8'], [0.45, '#1A4A78'], [1, '#0B2340']]); ctx.fill();
  ctx.strokeStyle = '#FFD45E'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; rrPath(ctx, sx + 5, sy + 5, sw - 10, sh - 10, 38); ctx.stroke();
  starPath(ctx, sx + 46, sy + sh / 2, 20, 9, 5); ctx.fillStyle = '#FFE066'; ctx.fill();
  ctx.font = '900 20px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#CFEFFF'; ctx.fillText(tr('hudScore'), sx + 78, sy + 30);
  ctx.font = '900 42px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#07131F'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; const sc = fmt(g.score); ctx.strokeText(sc, sx + 76, sy + 72); ctx.fillText(sc, sx + 76, sy + 72);

  // --- wave chip (center)
  const ww = 300, wx = W / 2 - ww / 2 + 40, wy = hy, wh = 84;
  rrPath(ctx, wx, wy, ww, wh, 22); ctx.fillStyle = lin(ctx, 0, wy, 0, wy + wh, [[0, '#4A708E'], [0.5, '#274A68'], [1, '#0F263C']]); ctx.fill();
  ctx.strokeStyle = 'rgba(200,235,255,0.7)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.font = '900 38px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#07131F'; ctx.lineWidth = 7; const wtxt = `${tr('hudWave')} ${g.wave + 1}/${g.totalWaves}`; ctx.strokeText(wtxt, wx + ww / 2, wy + 52); ctx.fillText(wtxt, wx + ww / 2, wy + 52);
  rrPath(ctx, wx + 20, wy + 62, ww - 40, 12, 6); ctx.fillStyle = 'rgba(6,12,20,0.9)'; ctx.fill();
  const wk = g.general ? (g.general.hp / g.general.maxHp) : (g.form ? clamp(1 - (g.form.alive || 0) / Math.max(1, g.form.total || 1), 0, 1) : clamp(g.waveT / g.waveDur, 0, 1));
  if (wk > 0.01) { rrPath(ctx, wx + 20, wy + 62, (ww - 40) * wk, 12, 6); ctx.fillStyle = lin(ctx, wx, 0, wx + ww, 0, [[0, '#FF8A1F'], [0.5, '#FF4D4D'], [1, '#FF2E6E']]); ctx.fill(); }

  // --- pause button
  const pbx = W - 96, pby = hy, pbs = 74;
  rrPath(ctx, pbx, pby, pbs, pbs, 20); ctx.fillStyle = lin(ctx, 0, pby, 0, pby + pbs, [[0, '#4A6E8E'], [1, '#12304A']]); ctx.fill(); ctx.strokeStyle = 'rgba(200,235,255,0.75)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#EAF7FF'; rrPath(ctx, pbx + 24, pby + 20, 9, 34, 4); ctx.fill(); rrPath(ctx, pbx + 41, pby + 20, 9, 34, 4); ctx.fill();

  // --- OVERDRIVE gauge
  const bw = 760, bh = 36, bx = W / 2 - bw / 2, by = L.hud.odY;
  const pct = clamp(g.gauge / OD.max, 0, 1); const high = pct >= 0.8; const pulse = 0.5 + 0.5 * Math.sin(t * (high ? 14 : 5));
  ctx.font = '900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center';
  const label = g.od.active ? `IDLE OVERDRIVE  ${Math.ceil(g.od.t)}s` : `OVERDRIVE ${Math.floor(pct * 100)}%`;
  ctx.strokeStyle = '#1A0E0A'; ctx.lineWidth = 8; ctx.strokeText(label, W / 2, by - 12);
  ctx.fillStyle = g.od.active ? '#FFF7C0' : (high ? '#FFF7C0' : '#FFE066'); ctx.fillText(label, W / 2, by - 12);
  rrPath(ctx, bx - 6, by - 6, bw + 12, bh + 12, 24); ctx.fillStyle = 'rgba(6,12,20,0.9)'; ctx.fill(); ctx.strokeStyle = high ? '#FFF3B0' : 'rgba(255,197,61,0.75)'; ctx.lineWidth = high ? 4 : 3; ctx.stroke();
  if (high) { ctx.save(); ctx.shadowColor = '#FFC53D'; ctx.shadowBlur = 22 * pulse + 8; rrPath(ctx, bx, by, Math.max(10, bw * pct), bh, 16); ctx.fillStyle = lin(ctx, bx, 0, bx + bw, 0, [[0, '#FFC53D'], [0.55, '#FFE066'], [1, '#39FF88']]); ctx.fill(); ctx.restore(); }
  else if (pct > 0.01) { rrPath(ctx, bx, by, Math.max(10, bw * pct), bh, 16); ctx.fillStyle = lin(ctx, bx, 0, bx + bw, 0, [[0, '#FFC53D'], [0.55, '#FFE066'], [1, '#39FF88']]); ctx.fill(); }
  if (pct > 0.02) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; rrPath(ctx, bx + 6, by + 4, Math.max(6, bw * pct - 12), 9, 5); ctx.fill(); }
  for (let i = 1; i < 10; i++) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(bx + bw * i / 10 - 1.5, by + 2, 3, bh - 4); }
  ctx.save(); ctx.translate(bx + bw + 42, by + bh / 2); flameIcon(ctx, 20 + pulse * 4, g.od.active); ctx.restore();

  // --- boss bar
  if (g.general) drawBossBar(ctx, L, g, t);
  ctx.restore();
}

export function drawBossBar(ctx, L, g, t) {
  const gn = g.general, def = gn.def; const bw = 800, bh = 30, bx = W / 2 - bw / 2, by = L.hud.bossY;
  const k = clamp(gn.hp / gn.maxHp, 0, 1); const p2 = gn.phase === 2;
  ctx.save();
  rrPath(ctx, bx - 54, by - 46, bw + 108, bh + 60, 20); ctx.fillStyle = 'rgba(6,12,22,0.85)'; ctx.fill(); ctx.strokeStyle = p2 ? 'rgba(255,176,46,0.75)' : 'rgba(255,106,90,0.65)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.font = '900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center';
  ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.strokeStyle = '#12060A'; ctx.strokeText(loc(def.name), W / 2, by - 10);
  ctx.fillStyle = p2 ? '#FFD0A0' : '#FFE9A3'; ctx.fillText(loc(def.name), W / 2, by - 10);
  rrPath(ctx, bx - 6, by - 6, bw + 12, bh + 12, 18); ctx.fillStyle = 'rgba(8,6,12,0.92)'; ctx.fill(); ctx.strokeStyle = p2 ? '#FFB02E' : '#FF6A5A'; ctx.lineWidth = 4; ctx.stroke();
  if (k > 0.005) { rrPath(ctx, bx, by, Math.max(10, bw * k), bh, 12); ctx.fillStyle = p2 ? lin(ctx, bx, 0, bx + bw, 0, [[0, '#FFE066'], [1, '#FF4D2E']]) : lin(ctx, bx, 0, bx + bw, 0, [[0, '#FF8A1F'], [0.5, '#FF4D4D'], [1, '#FF2E6E']]); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; rrPath(ctx, bx + 5, by + 4, Math.max(4, bw * k - 10), 7, 4); ctx.fill(); }
  const mk = def.phase2; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx + bw * mk - 2, by - 4, 4, bh + 8);
  ctx.save(); ctx.translate(bx - 44, by + bh / 2); ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.lineTo(Math.cos(a) * 28, Math.sin(a) * 28); } ctx.closePath(); ctx.fillStyle = '#3A1414'; ctx.fill(); ctx.strokeStyle = '#FFC53D'; ctx.lineWidth = 4; ctx.stroke(); flameIcon(ctx, 15, p2); ctx.restore();
  ctx.restore();
}

export function flameIcon(ctx, s, hot) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(0, -s); ctx.bezierCurveTo(s * 0.8, -s * 0.2, s * 0.7, s * 0.6, 0, s); ctx.bezierCurveTo(-s * 0.7, s * 0.6, -s * 0.8, -s * 0.2, 0, -s); ctx.closePath();
  ctx.fillStyle = hot ? '#FFF7C0' : '#FFB02E'; ctx.fill(); ctx.strokeStyle = '#8A3A06'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -s * 0.1); ctx.bezierCurveTo(s * 0.35, s * 0.25, s * 0.3, s * 0.65, 0, s * 0.8); ctx.bezierCurveTo(-s * 0.3, s * 0.65, -s * 0.35, s * 0.25, 0, -s * 0.1); ctx.closePath(); ctx.fillStyle = hot ? '#FFFFFF' : '#FFF3A0'; ctx.fill();
  ctx.restore();
}

export function starPath(ctx, cx, cy, R, r, n) {
  ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n; const rr2 = i % 2 ? r : R; ctx.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } ctx.closePath();
}

// ---------------------------------------------------------------------------
//  IDLE OVERDRIVE overlay (tint, rays, banner, combo, end flash)
// ---------------------------------------------------------------------------
export function drawOverdriveOverlay(ctx, L, g, t) {
  const od = g.od; if (!od.active && od.endFlash <= 0) return;
  if (od.active) {
    const introK = clamp((od.t - (od.dur - 0.5)) / 0.5, 0, 1); const outK = clamp(od.t / 0.6, 0, 1);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.55 + Math.sin(t * 10) * 0.18;
    const vg = ctx.createRadialGradient(W / 2, L.H * 0.5, L.H * 0.22, W / 2, L.H * 0.5, L.H * 0.62);
    vg.addColorStop(0, 'rgba(255,190,60,0)'); vg.addColorStop(0.7, `rgba(255,150,30,${0.16 * pulse})`); vg.addColorStop(1, `rgba(255,200,60,${0.42 * pulse})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, L.H);
    ctx.save(); ctx.translate(W / 2, -120); ctx.rotate(t * 0.25);
    for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); const grad = ctx.createLinearGradient(0, 0, 0, L.H * 0.9); grad.addColorStop(0, 'rgba(255,225,120,0.22)'); grad.addColorStop(1, 'rgba(255,225,120,0)'); ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-58, L.H * 0.9); ctx.lineTo(58, L.H * 0.9); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.restore();

    ctx.save();
    // banner lives inside the play field (top of the belt), never over the top bar
    const by = (L.beltTop + 150) - (1 - outK) * 30 + Math.sin(t * 5) * 3; const sc = 1 + introK * 0.4; const settle = clamp(od.t / Math.max(0.1, od.dur - 2.5), 0, 1);
    ctx.globalAlpha = 0.72 + 0.28 * settle;
    ctx.translate(W / 2, by); ctx.scale(sc, sc);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.font = 'italic 900 62px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif';
    ctx.save(); ctx.shadowColor = '#FF9A1F'; ctx.shadowBlur = 26; ctx.lineWidth = 16; ctx.strokeStyle = '#1E0E6E'; ctx.strokeText('IDLE', -130, -30); ctx.restore();
    ctx.lineWidth = 16; ctx.strokeStyle = '#1E0E6E'; ctx.strokeText('IDLE', -130, -30);
    let grd = lin(ctx, 0, -62, 0, 2, [[0, '#FFFFFF'], [0.3, '#FFF3A0'], [0.6, '#FFC53D'], [1, '#FF7A1F']]);
    ctx.fillStyle = grd; ctx.fillText('IDLE', -130, -30);
    ctx.font = 'italic 900 86px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif';
    ctx.save(); ctx.shadowColor = '#FF9A1F'; ctx.shadowBlur = 30; ctx.lineWidth = 20; ctx.strokeStyle = '#1E0E6E'; ctx.strokeText('OVERDRIVE', 0, 40); ctx.restore();
    ctx.lineWidth = 20; ctx.strokeStyle = '#1E0E6E'; ctx.strokeText('OVERDRIVE', 0, 40);
    grd = lin(ctx, 0, -4, 0, 84, [[0, '#FFFFFF'], [0.3, '#FFF3A0'], [0.6, '#FFC53D'], [1, '#FF7A1F']]);
    ctx.fillStyle = grd; ctx.fillText('OVERDRIVE', 0, 40);
    ctx.save(); ctx.translate(316, -62); ctx.rotate(0.07); rrPath(ctx, -62, -22, 124, 44, 12); ctx.fillStyle = 'rgba(8,24,38,0.94)'; ctx.fill(); ctx.strokeStyle = '#7FE9FF'; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = '900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.fillStyle = '#7FE9FF'; ctx.fillText('AUTO ▶', 0, 1); ctx.restore();
    ctx.font = 'italic 900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.lineWidth = 9; ctx.strokeStyle = '#3A1A00'; ctx.strokeText('FEVER  /  AUTO-SWEEP', 0, 98); ctx.fillStyle = '#FFE9A3'; ctx.fillText('FEVER  /  AUTO-SWEEP', 0, 98);
    ctx.restore();

    if (g.combo >= 3) {
      const cs = 1 + Math.min(0.5, (g.comboPop || 0) * 1.2); const cx = W - 170, cy = L.H * 0.44;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.12); ctx.scale(cs, cs);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const sg = rad(ctx, 0, 0, 10, 190, [[0, 'rgba(255,220,90,0.75)'], [0.5, 'rgba(255,150,30,0.35)'], [1, 'rgba(255,150,30,0)']]); ctx.fillStyle = sg; starBurst(ctx, 0, 0, 190, 110, 12, t); ctx.restore();
      ctx.font = 'italic 900 54px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = '#4A1200'; ctx.strokeText('COMBO', 0, -44); ctx.fillStyle = '#FFF3A0'; ctx.fillText('COMBO', 0, -44);
      ctx.font = 'italic 900 100px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.lineWidth = 18; ctx.strokeText(`×${g.combo}`, 0, 40); ctx.fillStyle = lin(ctx, 0, -10, 0, 90, [[0, '#FFFFFF'], [0.4, '#FFE066'], [1, '#FF8A1F']]); ctx.fillText(`×${g.combo}`, 0, 40);
      ctx.restore();
    }
  }
  if (od.endFlash > 0) {
    ctx.save(); ctx.globalAlpha = Math.min(1, od.endFlash / 0.5); const k = 1 - clamp(od.endFlash / 1.5, 0, 1);
    ctx.translate(W / 2, L.H * 0.42); ctx.scale(0.8 + k * 0.35, 0.8 + k * 0.35);
    ctx.font = 'italic 900 92px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = 20; ctx.strokeStyle = '#0A2A3A'; ctx.strokeText('OVERDRIVE END', 0, 0);
    ctx.fillStyle = lin(ctx, 0, -50, 0, 50, [[0, '#FFFFFF'], [0.5, '#7FE9FF'], [1, '#35C8FF']]); ctx.fillText('OVERDRIVE END', 0, 0);
    ctx.restore();
  }
}
function starBurst(ctx, cx, cy, R, r, n, t) { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = t * 0.6 + i * Math.PI / n; const rr2 = i % 2 ? r : R; ctx.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } ctx.closePath(); ctx.fill(); }

// hit-stop / screen flash
export function drawFlash(ctx, L, a, color = '#FFFFFF') { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = color; ctx.fillRect(0, 0, W, L.H); ctx.restore(); }

// ---------------------------------------------------------------------------
//  v4.2 — SPECIAL JUICE bottle popup (brewed by mixing the 2 tanks & auto-sold)
// ---------------------------------------------------------------------------
export function drawJuicePopup(ctx, L, g, t) {
  const J = g.juice; if (!J || !J.popup || J.popupT <= 0) return;
  const pop = J.popup; const b = JUICE_BOTTLES[pop.idx % JUICE_BOTTLES.length]; if (!b) return;
  const inK = clamp(J.popupT / 0.3, 0, 1);
  const popK = clamp((J.popupMax - J.popupT) / 0.28, 0, 1);
  const cx = W / 2, cy = L.beltTop + 330 - (1 - inK) * 24 + Math.sin(t * 3) * 2;
  const w = 810, h = 156;
  const FONT = '"Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif';
  ctx.save();
  ctx.globalAlpha = Math.min(1, inK);
  ctx.translate(cx, cy); const sc = 0.86 + 0.14 * popK; ctx.scale(sc, sc);
  rrPath(ctx, -w / 2, -h / 2, w, h, 30); ctx.fillStyle = lin(ctx, 0, -h / 2, 0, h / 2, [[0, 'rgba(24,54,84,0.97)'], [1, 'rgba(7,20,34,0.98)']]); ctx.fill();
  ctx.strokeStyle = '#FFD45E'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; rrPath(ctx, -w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 24); ctx.stroke();
  // bottle medallion
  const bx = -w / 2 + 86, by = 0;
  ctx.save(); ctx.shadowColor = b.c2; ctx.shadowBlur = 26;
  ctx.beginPath(); ctx.arc(bx, by, 54, 0, TAU); ctx.fillStyle = rad(ctx, bx - 12, by - 14, 4, 68, [[0, b.c2], [1, b.c1]]); ctx.fill(); ctx.restore();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(bx, by, 54, 0, TAU); ctx.stroke();
  drawBottleIcon(ctx, bx, by + 3, 34, '#FFFFFF');
  // texts
  const tx = -w / 2 + 162;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = `900 23px ${FONT}`; ctx.fillStyle = '#FFE066'; ctx.fillText(tr('bottleKicker'), tx, -52);
  const nm = loc(b.name).toUpperCase(); let fs = 42; ctx.font = `900 ${fs}px ${FONT}`;
  while (ctx.measureText(nm).width > w - 196 && fs > 18) { fs--; ctx.font = `900 ${fs}px ${FONT}`; }
  ctx.lineWidth = 7; ctx.strokeStyle = '#06101C'; ctx.strokeText(nm, tx, -12); ctx.fillStyle = '#FFFFFF'; ctx.fillText(nm, tx, -12);
  ctx.font = `900 26px ${FONT}`; ctx.lineWidth = 6; ctx.strokeStyle = '#06101C'; ctx.strokeText(tr('bottleSold')(fmt(pop.coins)), tx, 24);
  ctx.fillStyle = '#FFD45E'; ctx.fillText(tr('bottleSold')(fmt(pop.coins)), tx, 24);
  ctx.font = `900 21px ${FONT}`; ctx.lineWidth = 5; ctx.strokeStyle = '#06101C';
  const dexTxt = tr('bottleDex')(pop.dex, pop.total) + (pop.isNew ? '  NEW!' : '');
  ctx.strokeText(dexTxt, tx, 54); ctx.fillStyle = pop.isNew ? '#B6FFD2' : '#CFEFFF'; ctx.fillText(dexTxt, tx, 54);
  ctx.restore();
}

// start countdown ("READY / GO")
export function drawCountdown(ctx, L, n) {
  if (n <= 0) return; const txt = n > 1 ? String(Math.ceil(n - 1)) : 'GO!';
  ctx.save(); ctx.translate(W / 2, L.H * 0.42); const s = 1 + (Math.ceil(n - 1) - (n - 1)) * 0.4; ctx.scale(s, s);
  ctx.font = 'italic 900 180px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 26; ctx.strokeStyle = '#3A1402'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = lin(ctx, 0, -90, 0, 90, [[0, '#FFFFFF'], [0.5, '#FFE066'], [1, '#FF8A1F']]); ctx.fillText(txt, 0, 0);
  ctx.restore();
}
