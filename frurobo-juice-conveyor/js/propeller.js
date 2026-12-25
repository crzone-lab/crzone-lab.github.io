// ============================================================================
//  propeller.js — v3.1 spinning propeller overlay & hub-tip muzzle geometry
//
//   · PROPELLA holds each fruit robot's propeller anatomy measured from the
//     ORIGINAL sprite PNG (no art is regenerated or modified):
//       tip  = pointed spinner tip (꼭지 끝)        → weapon muzzle (muzzleX/Y)
//       hub  = blade pivot centre                  → spin centre
//       R    = blade half-span (source px)         → motion-blur disc radius
//       blade= average blade colour sampled from the sprite
//   · drawUnitPropeller() redraws the propeller every frame on top of the
//     static painted blades: translucent motion-blur disc + 2-blade spin
//     streak + metallic spinner cap (faster & glowing while firing / OD)
//   · drawMuzzleFlash() draws the weapon-coloured muzzle spark at the tip
//   · muzzlePoint() is the single source of truth for where shots are born
// ============================================================================
import { clamp } from './engine.js';

const TAU = Math.PI * 2;

// source-image pixels (see js/config.js HEROES ids) — measured 2026-12-25
export const PROPELLA = {
  watermelon:  { w: 256, h: 256, tip: [127.0, 5],  hub: [127, 17],   R: 92,  blade: '#6F8D33', sq: 0.135 },
  strawberry:  { w: 256, h: 256, tip: [130.5, 5],  hub: [130, 21],   R: 69,  blade: '#71803A', sq: 0.19 },
  avocado:     { w: 252, h: 256, tip: [124.0, 4],  hub: [124, 16],   R: 108, blade: '#50631A', sq: 0.145 },
  pineapple:   { w: 249, h: 256, tip: [124.5, 0],  hub: [125, 14],   R: 99,  blade: '#7D6E18', sq: 0.135 },
  kiwi:        { w: 256, h: 255, tip: [126.5, 3],  hub: [126, 15],   R: 67,  blade: '#5D7A17', sq: 0.13 },
  orange:      { w: 233, h: 256, tip: [114.5, 3],  hub: [115, 19],   R: 53,  blade: '#CF7E15', sq: 0.135 },
  melon:       { w: 256, h: 238, tip: [126.5, 4],  hub: [126, 16],   R: 109, blade: '#668D1F', sq: 0.14 },
  starfruit:   { w: 226, h: 256, tip: [121.5, 3],  hub: [125, 17],   R: 103, blade: '#A2B236', sq: 0.14 },
  mangosteen:  { w: 256, h: 256, tip: [130.5, 5],  hub: [130, 20],   R: 80,  blade: '#878744', sq: 0.18 },
  dragonfruit: { w: 256, h: 256, tip: [122.5, 5],  hub: [123, 22],   R: 78,  blade: '#A0824C', sq: 0.17 },
  peach:       { w: 256, h: 256, tip: [128.0, 5],  hub: [128, 20],   R: 85,  blade: '#B9A260', sq: 0.155 },
  apple:       { w: 256, h: 256, tip: [120.0, 8],  hub: [120, 30],   R: 76,  blade: '#888C39', sq: 0.34 },
  pear:        { w: 256, h: 256, tip: [129.0, 6],  hub: [128, 17],   R: 81,  blade: '#8D7F3B', sq: 0.15 },
  grapefruit:  { w: 256, h: 256, tip: [124.0, 7],  hub: [124, 18],   R: 83,  blade: '#C46638', sq: 0.17 },
  pomegranate: { w: 256, h: 256, tip: [127.5, 5],  hub: [127.5, 16], R: 77,  blade: '#9B513E', sq: 0.185 },
  papaya:      { w: 256, h: 256, tip: [125.5, 5],  hub: [126, 17],   R: 70,  blade: '#6A763B', sq: 0.185 },
  fig:         { w: 256, h: 256, tip: [121.5, 5],  hub: [124, 18],   R: 68,  blade: '#7A7A43', sq: 0.19 },
  lemon:       { w: 256, h: 256, tip: [126.5, 11], hub: [126, 18],   R: 97,  blade: '#8B6219', sq: 0.15 },
};
export const DEFAULT_PROPELLA = { w: 256, h: 256, tip: [126, 5], hub: [126, 18], R: 80, blade: '#8A9A4A', sq: 0.16 };

export function propellaOf(hero) {
  return (hero && PROPELLA[hero.id]) || DEFAULT_PROPELLA;
}

// '#RRGGBB' → 'rgba(r,g,b,a)'
export function hexA(hex, a) {
  if (!hex || hex[0] !== '#') return `rgba(255,255,255,${a})`;
  let s = hex.slice(1);
  if (s.length === 3) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
  const n = parseInt(s, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

// Shared sprite placement math — MUST mirror drawSquad() (art.js):
//   bob / OD jump / lean rotation / recoil squash (anchored at the feet)
// Returns the logical (canvas) positions of the whole unit, its propeller hub
// and the pointed hub tip (the muzzle).
export function unitAnchor(G, u, t) {
  const L = G.L, sq = G.squad;
  const pr = propellaOf(u.hero);
  const sz = u.size || 120;
  const bob = Math.sin(t * 4 + u.k * 0.9) * 3.2;
  const jump = G.od.active ? Math.abs(Math.sin(t * 5 + u.k * 1.3)) * 14 : 0;
  const ux = sq.x + (u.dx || 0);
  const uy = L.platY + (u.dy || 0) + bob - jump;
  const dw = sz * (pr.w / pr.h) * 0.92, dh = sz;
  const rot = clamp(-sq.vx * 0.00045, -0.16, 0.16) + Math.sin(t * 2 + u.k) * 0.02;
  const cr = Math.cos(rot), sr = Math.sin(rot);
  const rec = clamp((u.mzT || 0) / (u.mzMax || 0.12), 0, 1);       // 1 → 0 recoil squash
  const sx = 1 + rec * 0.032, sy = 1 - rec * 0.045;
  const map = (px, py) => {
    const lx = ((px / pr.w) - 0.5) * dw;
    const ly = ((py / pr.h) - 0.5) * dh;
    const qx = lx * sx, qy = (ly - dh / 2) * sy + dh / 2;           // feet-anchored squash
    return { x: ux + qx * cr - qy * sr, y: uy + qx * sr + qy * cr };
  };
  const tip = map(pr.tip[0], pr.tip[1]);
  const hub = map(pr.hub[0], pr.hub[1]);
  const Rx = (pr.R / pr.w) * dw * 0.98;                             // blade half-span (logical)
  return {
    pr, sz, ux, uy, dw, dh, rot, cr, sr, sx, sy, rec,
    tipX: tip.x, tipY: tip.y, hubX: hub.x, hubY: hub.y, Rx,
    tipDist: Math.hypot(tip.x - hub.x, tip.y - hub.y),              // hub → tip length (logical)
  };
}

// Weapon muzzle origin: the pointed propeller hub tip of the firing robot.
export function muzzlePoint(G, u) {
  const a = unitAnchor(G, u, G.time);
  return { x: a.tipX, y: a.tipY };
}

// ---------------------------------------------------------------------------
//  Per-frame propeller overlay (drawn on top of the static sprite blades)
// ---------------------------------------------------------------------------
export function drawUnitPropeller(ctx, G, u, wd, t) {
  const a = unitAnchor(G, u, t);
  const pr = a.pr, Rx = a.Rx;
  // ---- spin integration — faster while firing / in IDLE OVERDRIVE
  const dt = clamp(t - (u.spinT == null ? t : u.spinT), 0, 0.05);
  u.spinT = t;
  const firing = (u.mzT || 0) > 0 || (u.m && u.m.flash > 0);
  const od = G.od.active;
  const dir = (u.k % 2) ? 1 : -1;
  const idleV = 27, fireV = 54, odV = 78;
  const target = od ? odV : (firing ? fireV : idleV);
  const prevV = u.spinV == null ? idleV : u.spinV;
  u.spinV = prevV + (target - prevV) * Math.min(1, dt * 11);
  u.spinA = ((u.spinA || 0) + dir * u.spinV * dt) % TAU;
  const boost = clamp((u.spinV - idleV) / (odV - idleV), 0, 1);
  const glowCol = od ? '#FFE066' : ((wd && (wd.glow || wd.color)) || (u.hero && u.hero.color) || '#7FE9FF');
  const SQUASH = pr.sq || 0.16;                                     // disc tilt (ellipse) measured per sprite
  const capR = clamp(a.tipDist * 0.86, Rx * 0.11, Rx * 0.24);

  ctx.save();
  ctx.translate(a.hubX, a.hubY);

  // ---- 1) translucent motion-blur disc that washes out the static painted blades
  ctx.save();
  ctx.scale(1, SQUASH);
  // soft shadow under the disc so it reads as a floating spinning blur
  ctx.fillStyle = 'rgba(8,16,26,0.22)';
  ctx.beginPath(); ctx.ellipse(0, Rx * 0.06, Rx * 1.02, Rx * 0.30, 0, 0, TAU); ctx.fill();
  const g0 = ctx.createRadialGradient(0, 0, Rx * 0.03, 0, 0, Rx * 1.06);
  g0.addColorStop(0.00, hexA(pr.blade, 0.70));
  g0.addColorStop(0.40, hexA(pr.blade, 0.78));
  g0.addColorStop(0.76, hexA(pr.blade, 0.74));
  g0.addColorStop(0.91, hexA(pr.blade, 0.52));
  g0.addColorStop(1.00, hexA(pr.blade, 0));
  ctx.fillStyle = g0;
  ctx.beginPath(); ctx.arc(0, 0, Rx * 1.06, 0, TAU); ctx.fill();
  // blurred blade-coloured ring (the spinning sweep itself)
  ctx.strokeStyle = hexA(pr.blade, 0.34 + 0.22 * boost); ctx.lineWidth = Rx * 0.22;
  ctx.beginPath(); ctx.arc(0, 0, Rx * 0.80, 0, TAU); ctx.stroke();

  // ---- 2) 2-blade spin streak + swept motion blur (additive)
  ctx.globalCompositeOperation = 'lighter';
  const sweep = 1.0 + 0.6 * boost;
  const N = 12;
  for (let k = 0; k < 2; k++) {
    const ang = u.spinA + k * Math.PI;
    // fading swept arc behind the blade
    for (let j = 0; j < N; j++) {
      const a1 = ang - dir * (j / N) * sweep, a0 = ang - dir * ((j + 1) / N) * sweep;
      const kk = 1 - j / N;
      ctx.beginPath(); ctx.arc(0, 0, Rx * (0.58 + 0.30 * kk), Math.min(a0, a1), Math.max(a0, a1));
      ctx.strokeStyle = `rgba(255,255,255,${(0.11 + 0.24 * boost) * kk * kk})`;
      ctx.lineWidth = Rx * 0.22 * kk; ctx.lineCap = 'round';
      ctx.stroke();
    }
    // blade silhouette (tapered lens hub→tip)
    ctx.save(); ctx.rotate(ang);
    const inner = Rx * 0.08, outer = Rx * 0.99, wb = Rx * (0.10 + 0.02 * boost);
    const bg = ctx.createLinearGradient(inner, 0, outer, 0);
    bg.addColorStop(0.00, hexA(pr.blade, 0));
    bg.addColorStop(0.16, hexA(pr.blade, 0.86));
    bg.addColorStop(0.72, hexA(pr.blade, 0.96));
    bg.addColorStop(1.00, 'rgba(255,255,255,1)');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.moveTo(inner, 0);
    ctx.quadraticCurveTo(Rx * 0.56, -wb, outer, 0);
    ctx.quadraticCurveTo(Rx * 0.56, wb, inner, 0);
    ctx.closePath(); ctx.fill();
    // bright leading edge
    ctx.strokeStyle = `rgba(255,255,255,${0.55 + 0.4 * boost})`; ctx.lineWidth = Rx * 0.035;
    ctx.beginPath(); ctx.moveTo(Rx * 0.18, 0); ctx.lineTo(outer, 0); ctx.stroke();
    // faint blade-colour tip glint
    ctx.fillStyle = hexA(pr.blade, 0.9);
    ctx.beginPath(); ctx.ellipse(Rx * 0.66, 0, Rx * 0.20, wb * 0.5, 0, 0, TAU); ctx.fill();
    ctx.restore();
  }
  // ring rim highlight (spinning-disc edge)
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = `rgba(255,255,255,${0.26 + 0.28 * boost})`; ctx.lineWidth = Rx * 0.035;
  ctx.beginPath(); ctx.arc(0, 0, Rx * 0.95, 0, TAU); ctx.stroke();
  // overdrive gold halo ring
  if (od) {
    ctx.strokeStyle = `rgba(255,224,102,${0.45 + Math.sin(t * 14 + u.k) * 0.2})`; ctx.lineWidth = Rx * 0.06;
    ctx.beginPath(); ctx.arc(0, 0, Rx * 1.07, 0, TAU); ctx.stroke();
  }
  ctx.restore(); // scale(1,SQUASH)

  // ---- 3) firing / overdrive glow around the hub
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const ga = 0.10 + 0.32 * boost + (od ? 0.16 + Math.sin(t * 10 + u.k) * 0.06 : 0);
  const gg = ctx.createRadialGradient(0, 0, 1, 0, 0, Rx * 0.95);
  gg.addColorStop(0, hexA(glowCol, Math.min(0.7, ga)));
  gg.addColorStop(0.55, hexA(glowCol, Math.min(0.5, ga * 0.55)));
  gg.addColorStop(1, hexA(glowCol, 0));
  ctx.fillStyle = gg;
  ctx.beginPath(); ctx.ellipse(0, 0, Rx * 0.95, Rx * 0.95 * SQUASH + capR, 0, 0, TAU); ctx.fill();
  ctx.restore();

  // ---- 4) metallic spinner cap + pointed 꼭지 (apex sits exactly on the muzzle point)
  const tipY = -a.tipDist;                                          // local; cap stays upright
  // cone (spinner tip) — drawn first so the dome overlaps its base
  const cg = ctx.createLinearGradient(-capR * 0.8, 0, capR * 0.8, 0);
  cg.addColorStop(0, '#5B6E80'); cg.addColorStop(0.32, '#F2F7FB');
  cg.addColorStop(0.58, '#B4C2CE'); cg.addColorStop(1, '#263646');
  ctx.beginPath();
  ctx.moveTo(-capR * 0.78, -capR * 0.35);
  ctx.quadraticCurveTo(-capR * 0.22, tipY * 0.55, 0, tipY);
  ctx.quadraticCurveTo(capR * 0.22, tipY * 0.55, capR * 0.78, -capR * 0.35);
  ctx.closePath();
  ctx.fillStyle = cg; ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,32,0.7)'; ctx.lineWidth = Math.max(1, capR * 0.12); ctx.lineJoin = 'round'; ctx.stroke();
  // hub dome (steel, not white)
  const dg = ctx.createRadialGradient(-capR * 0.34, -capR * 0.36, capR * 0.05, 0, 0, capR * 1.08);
  dg.addColorStop(0, '#FFFFFF'); dg.addColorStop(0.22, '#D5E0EA'); dg.addColorStop(0.55, '#8C9DAD'); dg.addColorStop(0.86, '#3E5063'); dg.addColorStop(1, '#1C2B3B');
  ctx.beginPath(); ctx.arc(0, 0, capR, 0, TAU); ctx.fillStyle = dg; ctx.fill();
  ctx.strokeStyle = 'rgba(10,20,32,0.75)'; ctx.lineWidth = Math.max(1, capR * 0.14); ctx.stroke();
  // robot-colour collar at the base
  ctx.beginPath(); ctx.arc(0, capR * 0.18, capR * 0.74, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.strokeStyle = hexA((u.hero && u.hero.color) || '#FFE066', 0.95); ctx.lineWidth = Math.max(1.2, capR * 0.24); ctx.stroke();
  // muzzle hot point at the very tip
  ctx.beginPath(); ctx.arc(0, tipY, Math.max(1.5, capR * 0.22), 0, TAU);
  ctx.fillStyle = firing || od ? glowCol : 'rgba(255,255,255,0.95)'; ctx.fill();

  ctx.restore();
  return a;
}

// ---------------------------------------------------------------------------
//  Muzzle flash at the pointed hub tip (weapon-coloured cross spark + ring)
// ---------------------------------------------------------------------------
export function drawMuzzleFlash(ctx, G, u, t) {
  const ttl = u.mzT || 0;
  if (ttl <= 0) return;
  const a = unitAnchor(G, u, t);
  const k = clamp(ttl / (u.mzMax || 0.12), 0, 1);                   // 1 → 0
  const col = u.mzCol || '#FFE066', glow = u.mzGlow || '#FFFFFF';
  const R = a.Rx;
  const x = a.tipX, y = a.tipY;
  const grow = 1.25 - 0.35 * k;
  const L1 = R * 0.72 * grow;                                       // long spike (pointing up the lane)
  const L2 = R * 0.44 * grow;                                       // side spikes
  const L3 = R * 0.30 * grow;                                       // diagonal spikes
  ctx.save();
  ctx.translate(x, y);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.min(1, 0.35 + k);
  // halo
  const hg = ctx.createRadialGradient(0, 0, 1, 0, 0, R * 0.62);
  hg.addColorStop(0, 'rgba(255,255,255,0.95)'); hg.addColorStop(0.28, hexA(glow, 0.85));
  hg.addColorStop(0.6, hexA(col, 0.45)); hg.addColorStop(1, hexA(col, 0));
  ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(0, 0, R * 0.62, 0, TAU); ctx.fill();
  // 8-point flash star (long vertical spike, shorter sides/diagonals)
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * TAU - Math.PI / 2;
    let rad;
    if (i % 2 === 0) rad = (i % 4 === 0) ? L1 : L2; else rad = L3 * 0.42;
    ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = hexA(glow, 0.95); ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath(); ctx.arc(0, 0, Math.max(2, R * 0.12 * grow), 0, TAU); ctx.fill();
  // expanding shock ring
  const rr = R * (0.14 + (1 - k) * 0.5);
  ctx.strokeStyle = hexA(glow, 0.8 * k); ctx.lineWidth = Math.max(1.5, R * 0.07 * k);
  ctx.beginPath(); ctx.ellipse(0, 0, rr, rr * 0.72, 0, 0, TAU); ctx.stroke();
  // tiny sparks
  for (let i = 0; i < 4; i++) {
    const ang = -Math.PI / 2 + (i - 1.5) * 0.55 + (u.k * 0.7);
    const d0 = R * (0.16 + (1 - k) * 0.5), d1 = d0 + R * 0.16 * k;
    ctx.strokeStyle = hexA(col, 0.9 * k); ctx.lineWidth = Math.max(1.4, R * 0.045);
    ctx.beginPath(); ctx.moveTo(Math.cos(ang) * d0, Math.sin(ang) * d0); ctx.lineTo(Math.cos(ang) * d1, Math.sin(ang) * d1); ctx.stroke();
  }
  ctx.restore();
}
