// ============================================================================
//  art_fx.js — weapon & projectile VFX (bolts, missiles, saws, jelly, laser,
//              flame cone, chain lightning, enemy shots, lane telegraphs)
// ============================================================================
import { W, LANE_W } from './config.js';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const TAU = Math.PI * 2;
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }
function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rad(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }

// ---------------------------------------------------------------------------
//  Plasma bolt (blaster) — v3.0 also routes the new projectile styles
// ---------------------------------------------------------------------------
export function drawBolt(ctx, s, t) {
  if (s.style === 'heart') { drawHeartBolt(ctx, s, t); return; }
  if (s.style === 'seed') { drawSeedBolt(ctx, s, t); return; }
  if (s.style === 'ruby') { drawRubyBolt(ctx, s, t); return; }
  if (s.style === 'vortex') { drawVortexOrb(ctx, s, t); return; }
  if (s.style === 'core') { drawCoreBolt(ctx, s, t); return; }
  const a = Math.atan2(s.vy, s.vx); const sp = s.speed || 1900; const stretch = 1 + Math.min(1.2, sp / 2600); const len = s.size * 2.5 * stretch; const wd = s.size;
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter';
  // glow halo
  ctx.globalAlpha = 0.55; ctx.fillStyle = rad(ctx, 0, 0, 1, wd * 3.2, [[0, s.glow || '#7FE9FF'], [1, 'rgba(0,0,0,0)']]); ell(ctx, 0, 0, wd * 3.2, wd * 3.2); ctx.fill();
  // tail
  ctx.globalAlpha = 0.8; ctx.fillStyle = lin(ctx, -len * 1.6, 0, 0, 0, [[0, 'rgba(255,255,255,0)'], [1, s.glow || '#7FE9FF']]); ctx.beginPath(); ctx.moveTo(-len * 1.7, 0); ctx.lineTo(0, -wd * 0.85); ctx.lineTo(0, wd * 0.85); ctx.closePath(); ctx.fill();
  // core
  ctx.globalAlpha = 1; ctx.fillStyle = '#FFFFFF'; ell(ctx, 0, 0, len, wd * 0.62); ctx.fill();
  ctx.fillStyle = s.color || '#FFB545'; ell(ctx, -len * 0.25, 0, len * 0.65, wd * 0.44); ctx.fill();
  ctx.restore();
}

// PEACH — glossy bubble with a heart inside
function drawHeartBolt(ctx, s, t) {
  const r = s.size * 1.2; const a = Math.atan2(s.vy, s.vx);
  ctx.save(); ctx.translate(s.x, s.y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55;
  ctx.fillStyle = rad(ctx, 0, 0, 1, r * 2.7, [[0, s.glow || '#FFE3EE'], [1, 'rgba(255,120,170,0)']]); ell(ctx, 0, 0, r * 2.7, r * 2.7); ctx.fill(); ctx.restore();
  // bubble trail
  ctx.globalAlpha = 0.5; ctx.strokeStyle = 'rgba(255,220,235,0.8)'; ctx.lineWidth = 3;
  for (let i = 1; i <= 2; i++) { const bx = -Math.cos(a) * r * 1.5 * i + Math.sin(t * 12 + i) * 5, by = -Math.sin(a) * r * 1.5 * i + Math.cos(t * 12 + i) * 5; ctx.beginPath(); ctx.arc(bx, by, r * (0.42 - i * 0.09), 0, TAU); ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.fillStyle = rad(ctx, -r * 0.3, -r * 0.35, 1, r * 1.15, [[0, 'rgba(255,255,255,0.95)'], [0.5, 'rgba(255,175,205,0.8)'], [1, 'rgba(255,85,140,0.6)']]);
  ell(ctx, 0, 0, r, r); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.save(); ctx.scale(r / 15, r / 15); ctx.fillStyle = '#FF2E6E';
  ctx.beginPath(); ctx.moveTo(0, 7.5); ctx.bezierCurveTo(-13, -2, -7.5, -11, 0, -4.5); ctx.bezierCurveTo(7.5, -11, 13, -2, 0, 7.5); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.65)'; ell(ctx, -4.5, -4, 2.6, 1.8, -0.6); ctx.fill(); ctx.restore();
  ctx.restore();
}

// PAPAYA / POMEGRANATE seeds — small glossy seed with a streak
function drawSeedBolt(ctx, s, t) {
  const r = s.size; const a = Math.atan2(s.vy, s.vx);
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5;
  ctx.fillStyle = rad(ctx, 0, 0, 1, r * 2.8, [[0, s.glow || '#FFE9C0'], [1, 'rgba(0,0,0,0)']]); ell(ctx, 0, 0, r * 2.8, r * 2.8); ctx.fill(); ctx.restore();
  ctx.globalAlpha = 0.75; ctx.fillStyle = lin(ctx, -r * 4.4, 0, 0, 0, [[0, 'rgba(255,255,255,0)'], [1, s.color || '#FFB347']]);
  ctx.beginPath(); ctx.moveTo(-r * 4.6, 0); ctx.lineTo(0, -r * 0.8); ctx.lineTo(0, r * 0.8); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = rad(ctx, -r * 0.25, -r * 0.3, 1, r * 1.3, [[0, '#FFF4D8'], [0.45, s.color || '#FFB347'], [1, '#6B3410']]);
  ell(ctx, 0, 0, r * 1.35, r * 0.95); ctx.fill(); ctx.strokeStyle = 'rgba(55,20,0,0.8)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.restore();
}

// POMEGRANATE — faceted ruby shell
function drawRubyBolt(ctx, s, t) {
  const r = s.size;
  ctx.save(); ctx.translate(s.x, s.y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6;
  ctx.fillStyle = rad(ctx, 0, 0, 1, r * 2.4, [[0, s.glow || '#FF9AB0'], [0.5, 'rgba(224,36,74,0.55)'], [1, 'rgba(120,0,30,0)']]); ell(ctx, 0, 0, r * 2.4, r * 2.4); ctx.fill(); ctx.restore();
  ctx.fillStyle = rad(ctx, -r * 0.35, -r * 0.4, 1, r * 1.25, [[0, '#FFE6EC'], [0.35, '#FF7A96'], [0.75, '#D81B3C'], [1, '#7A0A22']]);
  ctx.beginPath(); ctx.moveTo(0, -r * 1.05); ctx.lineTo(r * 0.9, -r * 0.15); ctx.lineTo(r * 0.58, r * 0.85); ctx.lineTo(-r * 0.58, r * 0.85); ctx.lineTo(-r * 0.9, -r * 0.15); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#FFD6E0'; ctx.lineWidth = 2.2; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(0, -r * 1.05); ctx.lineTo(0, r * 0.85); ctx.moveTo(-r * 0.9, -r * 0.15); ctx.lineTo(r * 0.9, -r * 0.15); ctx.stroke();
  ctx.restore();
}

// APPLE — precision red-gold tracer
function drawCoreBolt(ctx, s, t) {
  const a = Math.atan2(s.vy, s.vx); const r = s.size;
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55;
  ctx.fillStyle = rad(ctx, 0, 0, 1, r * 3.2, [[0, s.glow || '#FFE9A3'], [1, 'rgba(0,0,0,0)']]); ell(ctx, 0, 0, r * 3.2, r * 3.2); ctx.fill(); ctx.restore();
  ctx.globalAlpha = 0.85; ctx.fillStyle = lin(ctx, -r * 6, 0, 0, 0, [[0, 'rgba(255,255,255,0)'], [1, s.color || '#FF5A4A']]);
  ctx.beginPath(); ctx.moveTo(-r * 6.5, 0); ctx.lineTo(r * 1.1, -r * 0.9); ctx.lineTo(r * 1.6, 0); ctx.lineTo(r * 1.1, r * 0.9); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1; ctx.fillStyle = '#FFFFFF'; ell(ctx, r * 0.5, 0, r * 1.05, r * 0.55); ctx.fill();
  ctx.fillStyle = s.color || '#FF5A4A'; ell(ctx, -r * 0.2, 0, r * 0.8, r * 0.4); ctx.fill();
  ctx.restore();
}

// FIG — dark purple black-hole orb
function drawVortexOrb(ctx, s, t) {
  const r = s.size;
  ctx.save(); ctx.translate(s.x, s.y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55;
  ctx.fillStyle = rad(ctx, 0, 0, r * 0.4, r * 2.6, [[0, '#C88BFF'], [0.5, 'rgba(140,60,255,0.45)'], [1, 'rgba(60,0,120,0)']]); ell(ctx, 0, 0, r * 2.6, r * 2.6); ctx.fill(); ctx.restore();
  ctx.save(); ctx.rotate(t * 9); ctx.strokeStyle = 'rgba(255,123,194,0.9)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, r * 1.15, i * 2.09, i * 2.09 + 1.5); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = rad(ctx, 0, 0, 1, r, [[0, '#000000'], [0.55, '#2A0A4E'], [0.85, '#8A3DFF'], [1, '#EBD4FF']]); ell(ctx, 0, 0, r, r); ctx.fill();
  ctx.strokeStyle = '#FFD0F0'; ctx.lineWidth = 2.5; ell(ctx, 0, 0, r, r); ctx.stroke();
  ctx.restore();
}

// pear shockwave — expanding arc pushed up the lanes
export function drawSonicWave(ctx, wv, t) {
  const k = clamp(wv.r / wv.maxR, 0, 1); const fade = (1 - k * k) * clamp(wv.life / 0.25, 0, 1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const a0 = -Math.PI + 0.34, a1 = -0.34; // upward fan
  ctx.globalAlpha = fade * 0.16; ctx.fillStyle = wv.color || '#D8F26A';
  ctx.beginPath(); ctx.arc(wv.x, wv.y, wv.r, a0, a1); ctx.lineTo(wv.x, wv.y); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 3; i++) {
    const rr = wv.r - i * 28; if (rr < 8) continue;
    ctx.globalAlpha = fade * (i === 0 ? 0.95 : 0.42 - i * 0.1);
    ctx.strokeStyle = i === 0 ? '#FFFFFF' : (wv.color || '#D8F26A'); ctx.lineWidth = i === 0 ? 14 : 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(wv.x, wv.y, rr, a0, a1); ctx.stroke();
  }
  ctx.restore();
}

// fig vortex field — swirling purple black hole on the belt
export function drawVortexField(ctx, v, t) {
  const k = clamp(v.t / v.dur, 0, 1); const grow = Math.min(1, (v.dur - v.t) / 0.15 + 0.05);
  const r = v.r * grow; const a = Math.min(1, k * 2.4);
  ctx.save(); ctx.translate(v.x, v.y); ctx.globalAlpha = a;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, r * 0.05, 0, 0, r * 1.15); g.addColorStop(0, 'rgba(10,0,25,0.85)'); g.addColorStop(0.45, 'rgba(90,30,170,0.45)'); g.addColorStop(0.8, 'rgba(179,107,255,0.28)'); g.addColorStop(1, 'rgba(179,107,255,0)');
  ctx.fillStyle = g; ell(ctx, 0, 0, r * 1.15, r * 1.15); ctx.fill(); ctx.restore();
  ctx.save(); ctx.rotate(v.rot);
  for (let arm = 0; arm < 4; arm++) {
    ctx.rotate(Math.PI / 2);
    ctx.strokeStyle = arm % 2 ? 'rgba(255,123,194,0.85)' : 'rgba(200,139,255,0.9)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let s = 0; s <= 14; s++) { const f = s / 14; const ang = f * 2.4; const rr = r * (0.12 + 0.8 * f); const x = Math.cos(ang) * rr, y = Math.sin(ang) * rr * 0.78; if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = a * 0.9; ctx.strokeStyle = '#EBD4FF'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
  ctx.globalAlpha = a * 0.6; ctx.strokeStyle = '#FF7BC2'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, v.rot, v.rot + 4.2); ctx.stroke();
  ctx.globalAlpha = a; ctx.fillStyle = rad(ctx, 0, 0, 1, r * 0.3, [[0, '#000000'], [0.6, '#1E0638'], [1, 'rgba(90,30,170,0)']]); ell(ctx, 0, 0, r * 0.3, r * 0.3); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  Homing strawberry missile
// ---------------------------------------------------------------------------
export function drawMissile(ctx, m, t) {
  const a = Math.atan2(m.vy, m.vx) + Math.PI / 2; // sprite points "up"
  const s = m.size || 26;
  ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(a);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + Math.random() * 0.25;
  ctx.fillStyle = rad(ctx, 0, s * 1.3, 1, s * 1.9, [[0, '#FFE066'], [0.5, 'rgba(255,120,30,0.6)'], [1, 'rgba(255,60,0,0)']]); ell(ctx, 0, s * 1.3, s * 1.9, s * 1.9); ctx.fill();
  // exhaust flame
  ctx.fillStyle = lin(ctx, 0, s * 0.5, 0, s * 2.3, [[0, '#FFFFFF'], [0.4, '#FFE066'], [1, 'rgba(255,80,0,0)']]);
  ctx.beginPath(); ctx.moveTo(-s * 0.4, s * 0.5); ctx.quadraticCurveTo(0, s * 2.4 + Math.random() * 10, s * 0.4, s * 0.5); ctx.closePath(); ctx.fill();
  ctx.restore();
  // body (strawberry cone)
  ctx.beginPath(); ctx.moveTo(0, -s * 1.15); ctx.quadraticCurveTo(s * 0.72, -s * 0.25, s * 0.5, s * 0.55); ctx.quadraticCurveTo(0, s * 0.9, -s * 0.5, s * 0.55); ctx.quadraticCurveTo(-s * 0.72, -s * 0.25, 0, -s * 1.15); ctx.closePath();
  ctx.fillStyle = lin(ctx, -s * 0.6, 0, s * 0.6, 0, [[0, '#FF8A9A'], [0.45, '#FF3D57'], [1, '#A8102C']]); ctx.fill(); ctx.strokeStyle = '#5A0814'; ctx.lineWidth = 2.5; ctx.stroke();
  // seeds
  ctx.fillStyle = '#FFE066'; for (const [dx, dy] of [[-0.22, -0.3], [0.2, -0.42], [0, -0.05], [-0.25, 0.15], [0.24, 0.12], [0, 0.4]]) { ell(ctx, dx * s, dy * s, 2.2, 3); ctx.fill(); }
  // leaf cap + tip
  ctx.fillStyle = '#58C93A'; for (const ang of [-0.7, 0, 0.7]) { ctx.beginPath(); ctx.ellipse(Math.sin(ang) * s * 0.32, -s * 0.78 + Math.cos(ang) * s * 0.06, s * 0.3, s * 0.13, ang, 0, TAU); ctx.fill(); }
  ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-s * 0.14, -s * 1.1); ctx.lineTo(0, -s * 1.42); ctx.lineTo(s * 0.14, -s * 1.1); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  Orbiting saw blade drone
// ---------------------------------------------------------------------------
export function drawSawEntity(ctx, sw, t) {
  const r = sw.size || 46;
  ctx.save(); ctx.translate(sw.x, sw.y);
  // motion trail ring
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35;
  ctx.strokeStyle = sw.evolved ? '#FFE066' : '#BFE9FF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r * 0.9, sw.angle - 1.2, sw.angle); ctx.stroke(); ctx.restore();
  ctx.rotate(sw.rot);
  ctx.beginPath(); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; const rr = i % 2 ? r : r * 0.74; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath();
  ctx.fillStyle = rad(ctx, -r * 0.3, -r * 0.3, 2, r * 1.1, [[0, '#FFFFFF'], [0.5, '#C9D4DE'], [1, '#55626F']]); ctx.fill();
  ctx.strokeStyle = sw.evolved ? '#FFC53D' : '#1A2634'; ctx.lineWidth = sw.evolved ? 5 : 3.5; ctx.stroke();
  ell(ctx, 0, 0, r * 0.36, r * 0.36); ctx.fillStyle = '#2C3A4A'; ctx.fill(); ctx.strokeStyle = '#8A99A8'; ctx.lineWidth = 2.5; ctx.stroke();
  ell(ctx, 0, 0, r * 0.15, r * 0.15); ctx.fillStyle = sw.evolved ? '#FFC53D' : '#FF8A1F'; ctx.fill();
  ctx.restore();
  if (sw.evolved) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + Math.sin(t * 20) * 0.15; ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(sw.x, sw.y, r * 1.08, 0, TAU); ctx.stroke(); ctx.restore(); }
}

// ---------------------------------------------------------------------------
//  Freeze jelly blob
// ---------------------------------------------------------------------------
export function drawJelly(ctx, j, t) {
  const s = j.size || 26; const wob = 1 + Math.sin(t * 16 + j.seed) * 0.08;
  ctx.save(); ctx.translate(j.x, j.y);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.fillStyle = rad(ctx, 0, 0, 2, s * 2.6, [[0, '#9BE8FF'], [1, 'rgba(120,200,255,0)']]); ell(ctx, 0, 0, s * 2.6, s * 2.6); ctx.fill(); ctx.restore();
  ctx.scale(wob, 2 - wob);
  ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(-s * 0.6, -s * 0.9, 0, -s * 0.8); ctx.quadraticCurveTo(s * 0.7, -s * 0.9, s, 0); ctx.quadraticCurveTo(s * 0.6, s * 0.85, s * 0.1, s * 0.8); ctx.quadraticCurveTo(-s * 0.7, s * 0.9, -s, 0); ctx.closePath();
  ctx.fillStyle = rad(ctx, -s * 0.3, -s * 0.3, 2, s * 1.3, [[0, '#FFFFFF'], [0.35, '#B8F3FF'], [0.7, '#FF9AD2'], [1, '#D64B9A']]); ctx.fill();
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.5; ctx.stroke();
  ell(ctx, -s * 0.3, -s * 0.3, s * 0.24, s * 0.15, -0.5); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  Laser beam (piercing) — vertical from squad up through the lane
//  acid=true → lemon's corroding acid beam (green core + rising bubbles)
// ---------------------------------------------------------------------------
export function drawLaserBeam(ctx, x, y0, y1, w, t, color = '#35C8FF', eval_ = false, acid = false) {
  const flick = 0.82 + Math.sin(t * 47 + x) * 0.1 + Math.sin(t * 31) * 0.08; const ww = w * flick;
  const midCol = acid ? '#E8FFB0' : (eval_ ? '#FFF3B0' : '#CFF4FF');
  const endCol = acid ? 'rgba(200,255,60,0.6)' : (eval_ ? 'rgba(255,224,102,0.55)' : 'rgba(127,233,255,0.55)');
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  // wide soft glow
  ctx.globalAlpha = 0.16; ctx.fillStyle = lin(ctx, x - ww * 1.8, 0, x + ww * 1.8, 0, [[0, 'rgba(0,0,0,0)'], [0.5, color], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - ww * 1.8, y1, ww * 3.6, y0 - y1);
  // mid glow
  ctx.globalAlpha = 0.42; ctx.fillStyle = lin(ctx, x - ww * 0.95, 0, x + ww * 0.95, 0, [[0, 'rgba(0,0,0,0)'], [0.5, midCol], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(x - ww * 0.95, y1, ww * 1.9, y0 - y1);
  // core
  ctx.globalAlpha = 0.95; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x - ww * 0.2, y1, ww * 0.4, y0 - y1);
  // impact burst at the far end
  ctx.fillStyle = rad(ctx, x, y1, 1, ww * 2.0, [[0, 'rgba(255,255,255,0.9)'], [0.35, endCol], [1, 'rgba(0,0,0,0)']]); ell(ctx, x, y1, ww * 2.0, ww * 2.0); ctx.fill();
  // pulses racing upward
  for (let i = 0; i < 4; i++) { const yy = y0 - (((t * 1500 + i * 380 + x * 3) % (y0 - y1 + 200))); ctx.globalAlpha = 0.55; ctx.fillStyle = '#FFFFFF'; ell(ctx, x, yy, ww * 0.4, 12); ctx.fill(); }
  // acid bubbles climbing the beam
  if (acid) {
    for (let i = 0; i < 7; i++) { const yy = y0 - (((t * 620 + i * 170 + x * 5) % (y0 - y1 + 120))); const bx = x + Math.sin(t * 9 + i * 2.1 + x) * ww * 0.85; ctx.globalAlpha = 0.7; ctx.fillStyle = 'rgba(210,255,120,0.85)'; ell(ctx, bx, yy, 5 + (i % 3) * 2.2, 5 + (i % 3) * 2.2); ctx.fill(); }
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  Flame cone (drawn as layered flickering tongues)
// ---------------------------------------------------------------------------
export function drawFlameCone(ctx, x, y0, len, halfW, t, eval_ = false, tint) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const DR = tint === 'dragon';
  const AC = tint === 'acid';
  const N = eval_ ? 34 : 26;
  for (let i = 0; i < N; i++) {
    const seed = i * 37.7;
    const life = (t * 2.4 + i * 0.137) % 1;
    const f = clamp((i + life) / N, 0.02, 1); // 0 at nozzle → 1 at the far end
    const wob = Math.sin(t * 21 + seed) * halfW * 0.30 * f + Math.sin(t * 12 + seed * 1.7) * halfW * 0.14 * f;
    const px = x + wob; const py = y0 - len * f * (0.86 + 0.14 * Math.sin(t * 17 + seed));
    const r = halfW * (0.16 + 0.84 * f) * (0.72 + 0.28 * Math.sin(t * 26 + seed * 3));
    if (r < 4) continue;
    const g = ctx.createRadialGradient(px, py, 1, px, py, r);
    if (AC) {
      if (f < 0.22) { g.addColorStop(0, 'rgba(246,255,214,0.55)'); g.addColorStop(0.45, 'rgba(214,255,110,0.4)'); g.addColorStop(1, 'rgba(150,220,40,0)'); }
      else if (f < 0.58) { g.addColorStop(0, eval_ ? 'rgba(240,255,190,0.52)' : 'rgba(200,255,70,0.46)'); g.addColorStop(0.42, 'rgba(140,230,40,0.3)'); g.addColorStop(1, 'rgba(70,150,10,0)'); }
      else { g.addColorStop(0, 'rgba(170,255,60,0.36)'); g.addColorStop(0.5, 'rgba(100,200,20,0.22)'); g.addColorStop(1, 'rgba(50,120,0,0)'); }
    } else if (DR) {
      if (f < 0.22) { g.addColorStop(0, 'rgba(255,246,250,0.55)'); g.addColorStop(0.45, 'rgba(255,150,210,0.4)'); g.addColorStop(1, 'rgba(255,70,150,0)'); }
      else if (f < 0.58) { g.addColorStop(0, eval_ ? 'rgba(255,240,220,0.52)' : 'rgba(255,130,190,0.5)'); g.addColorStop(0.42, 'rgba(255,60,140,0.34)'); g.addColorStop(1, 'rgba(200,20,110,0)'); }
      else { g.addColorStop(0, 'rgba(255,110,180,0.4)'); g.addColorStop(0.5, 'rgba(210,30,120,0.24)'); g.addColorStop(1, 'rgba(140,0,80,0)'); }
    } else {
      if (f < 0.22) { g.addColorStop(0, 'rgba(255,255,235,0.5)'); g.addColorStop(0.45, 'rgba(255,232,130,0.36)'); g.addColorStop(1, 'rgba(255,170,40,0)'); }
      else if (f < 0.58) { g.addColorStop(0, eval_ ? 'rgba(255,245,180,0.5)' : 'rgba(255,235,130,0.48)'); g.addColorStop(0.42, 'rgba(255,150,36,0.32)'); g.addColorStop(1, 'rgba(255,80,0,0)'); }
      else { g.addColorStop(0, 'rgba(255,165,60,0.38)'); g.addColorStop(0.5, 'rgba(255,90,20,0.22)'); g.addColorStop(1, 'rgba(255,40,0,0)'); }
    }
    ctx.fillStyle = g; ell(ctx, px, py, r, r * 1.3); ctx.fill();
  }
  // hot core at the nozzle
  const core = AC
    ? rad(ctx, x, y0, 2, halfW * 0.55, [[0, 'rgba(250,255,230,0.75)'], [0.5, 'rgba(200,255,90,0.42)'], [1, 'rgba(120,220,30,0)']])
    : DR
    ? rad(ctx, x, y0, 2, halfW * 0.55, [[0, 'rgba(255,250,250,0.75)'], [0.5, 'rgba(255,150,210,0.42)'], [1, 'rgba(255,60,140,0)']])
    : rad(ctx, x, y0, 2, halfW * 0.55, [[0, 'rgba(255,255,240,0.7)'], [0.5, 'rgba(255,220,110,0.4)'], [1, 'rgba(255,150,30,0)']]);
  ctx.fillStyle = core; ell(ctx, x, y0 - 8, halfW * 0.55, halfW * 0.8); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  Chain lightning
// ---------------------------------------------------------------------------
export function drawLightning(ctx, pts, color, t, alpha, seed = 0) {
  if (!pts || pts.length < 2) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const passes = [[26, 0.28, color], [12, 0.7, color], [4.5, 1, '#FFFFFF']];
  for (const [w, a, c] of passes) {
    ctx.globalAlpha = alpha * a; ctx.strokeStyle = c; ctx.lineWidth = w;
    ctx.beginPath();
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1]; const dx = q.x - p.x, dy = q.y - p.y; const d = Math.hypot(dx, dy) || 1; const nx = -dy / d, ny = dx / d;
      const segs = Math.max(2, Math.floor(d / 46));
      ctx.moveTo(p.x, p.y);
      for (let s = 1; s <= segs; s++) { const f = s / segs; const amp = (s === segs ? 0 : 1) * Math.sin(f * Math.PI) * 26; const j = Math.sin((i * 13 + s * 7 + seed + Math.floor(t * 30)) * 12.9898) * 43758.5453; const jit = (j - Math.floor(j) - 0.5) * 2 * amp; ctx.lineTo(p.x + dx * f + nx * jit, p.y + dy * f + ny * jit); }
    }
    ctx.stroke();
  }
  // sparks at hit points
  ctx.globalAlpha = alpha * 0.8; ctx.fillStyle = '#FFFFFF';
  for (const p of pts) { ell(ctx, p.x, p.y, 9, 9); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  Enemy projectile (bee sting / scorpion acid / boss orb)
// ---------------------------------------------------------------------------
export function drawEnemyShot(ctx, e, t) {
  const a = Math.atan2(e.vy, e.vx);
  ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(a);
  if (e.kind === 'acid') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.fillStyle = rad(ctx, 0, 0, 1, e.r * 3, [[0, '#B6FF5E'], [1, 'rgba(120,255,60,0)']]); ell(ctx, 0, 0, e.r * 3, e.r * 3); ctx.fill(); ctx.restore();
    ctx.fillStyle = rad(ctx, -e.r * 0.3, -e.r * 0.3, 1, e.r * 1.2, [[0, '#F2FFD0'], [0.4, '#A6F03C'], [1, '#3E8A0A']]); ell(ctx, 0, 0, e.r * 1.3, e.r); ctx.fill(); ctx.strokeStyle = '#1E4A06'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ell(ctx, e.r * 0.4, -e.r * 0.3, e.r * 0.35, e.r * 0.25); ctx.fill(); ell(ctx, e.r * 0.3, e.r * 0.35, e.r * 0.25, e.r * 0.2); ctx.fill();
  } else if (e.kind === 'sting') {
    ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.moveTo(e.r * 1.6, 0); ctx.lineTo(-e.r, -e.r * 0.7); ctx.lineTo(-e.r * 0.4, 0); ctx.lineTo(-e.r, e.r * 0.7); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#7A4204'; ctx.lineWidth = 2.5; ctx.stroke();
  } else {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7; ctx.fillStyle = rad(ctx, 0, 0, 1, e.r * 3.2, [[0, e.color || '#FF6BD0'], [1, 'rgba(0,0,0,0)']]); ell(ctx, 0, 0, e.r * 3.2, e.r * 3.2); ctx.fill(); ctx.restore();
    ctx.fillStyle = rad(ctx, -e.r * 0.3, -e.r * 0.3, 1, e.r * 1.2, [[0, '#FFFFFF'], [0.4, e.color || '#FF6BD0'], [1, '#5A0E5E']]); ell(ctx, 0, 0, e.r, e.r); ctx.fill(); ctx.strokeStyle = '#2A0630'; ctx.lineWidth = 2.5; ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  Lane telegraph (boss slam / beam / charge warning)
// ---------------------------------------------------------------------------
export function drawTelegraph(ctx, tg, t) {
  const k = 1 - Math.max(0, tg.t) / tg.dur; // 0→1 charging
  const x = tg.x0, w = tg.w, y0 = tg.y0, y1 = tg.y1; const pulse = 0.5 + 0.5 * Math.sin(t * 18);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y0, w, y1 - y0); ctx.save(); ctx.clip();
  ctx.globalAlpha = 0.16 + k * 0.2; ctx.fillStyle = tg.color || '#FF4D4D'; ctx.fillRect(x, y0, w, y1 - y0);
  // diagonal stripes moving
  ctx.globalAlpha = 0.28 + pulse * 0.15; ctx.strokeStyle = tg.color || '#FF4D4D'; ctx.lineWidth = 10;
  const off = (t * 90) % 60; for (let yy = y0 - 60 + off; yy < y1 + 60; yy += 60) { ctx.beginPath(); ctx.moveTo(x, yy + 40); ctx.lineTo(x + w, yy - 20); ctx.stroke(); }
  // charge fill rising from bottom
  ctx.globalAlpha = 0.35 + pulse * 0.2; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(x, y1 - (y1 - y0) * k, w, 6);
  ctx.restore();
  ctx.globalAlpha = 0.9; ctx.strokeStyle = tg.color || '#FF4D4D'; ctx.lineWidth = 5; ctx.setLineDash([22, 14]); ctx.strokeRect(x + 3, y0 + 3, w - 6, y1 - y0 - 6); ctx.setLineDash([]);
  if (tg.label) { ctx.font = '900 34px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#2A0606'; ctx.lineWidth = 8; ctx.lineJoin = 'round'; const mx = x + w / 2, my = Math.max(y0 + 50, (y0 + y1) / 2); ctx.strokeText(tg.label, mx, my); ctx.fillText(tg.label, mx, my); }
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  Shockwave ring (general quake / bomber blast)
// ---------------------------------------------------------------------------
export function drawShock(ctx, s, t) {
  const k = 1 - s.t / s.dur; const r = s.maxR * (1 - Math.pow(1 - k, 2));
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (1 - k) * 0.9;
  ctx.strokeStyle = s.color || '#FFB02E'; ctx.lineWidth = 16 * (1 - k * 0.5); ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, TAU); ctx.stroke();
  ctx.globalAlpha = (1 - k) * 0.3; ctx.fillStyle = s.color || '#FFB02E'; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, TAU); ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  v4.0 — BIG EXPLOSION fireball (robot lost on bug collision)
//  b: { x, y, t, dur, size, seed }  · additive white-hot core → orange → smoke rim
// ---------------------------------------------------------------------------
// ---------------------------------------------------------------------------
//  v4.2 — JUICE TSUNAMI: a thick liquid wave sweeping up the conveyor belt
//  wv = { kind:'citrus'|'berry', t, dur, front }
// ---------------------------------------------------------------------------
export function drawJuiceWave(ctx, wv, L, t) {
  const k = clamp(wv.t / wv.dur, 0, 1);
  const a = k < 0.12 ? k / 0.12 : (k > 0.72 ? Math.max(0, (1 - k) / 0.28) : 1);
  if (a <= 0.01) return;
  const x0 = L.beltX0 - 34, x1 = L.beltX1 + 34, w = x1 - x0;
  const front = wv.front, citrus = wv.kind === 'citrus';
  const cHi = citrus ? '#FFF7C0' : '#FFE4EB', cMid = citrus ? '#FFD24A' : '#FF7BA6';
  const cLo = citrus ? '#FF8A1F' : '#D81B47', cDeep = citrus ? '#B8430A' : '#7A0A22';
  const top = L.beltTop - 150, bot = L.defLine + 150;
  ctx.save();
  ctx.beginPath(); ctx.rect(x0, top, w, bot - top); ctx.clip();
  const edge = (px, off = 0) => front + off + Math.sin(px * 0.025 + t * 16) * 14 + Math.sin(px * 0.058 - t * 11) * 8;
  // flooded body below the wave front
  ctx.beginPath(); ctx.moveTo(x0, edge(x0));
  for (let px = x0; px <= x1 + 1; px += 14) ctx.lineTo(px, edge(px));
  ctx.lineTo(x1 + 1, bot); ctx.lineTo(x0, bot); ctx.closePath();
  const g = ctx.createLinearGradient(0, front - 30, 0, L.defLine + 60);
  g.addColorStop(0, cHi); g.addColorStop(0.18, cMid); g.addColorStop(0.55, cLo); g.addColorStop(1, cDeep);
  ctx.globalAlpha = 0.62 * a; ctx.fillStyle = g; ctx.fill();
  // glossy band under the crest
  ctx.globalAlpha = 0.42 * a; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 26; ctx.lineJoin = 'round';
  ctx.beginPath(); for (let px = x0; px <= x1 + 1; px += 14) { const yy = edge(px) + 24; if (px === x0) ctx.moveTo(px, yy); else ctx.lineTo(px, yy); } ctx.stroke();
  // bright foamy crest
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = a; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.shadowColor = cHi; ctx.shadowBlur = 30;
  ctx.beginPath(); for (let px = x0; px <= x1 + 1; px += 14) { const yy = edge(px); if (px === x0) ctx.moveTo(px, yy); else ctx.lineTo(px, yy); } ctx.stroke();
  ctx.restore();
  // foam caps riding the crest
  ctx.globalAlpha = 0.9 * a;
  for (let i = 0; i < 22; i++) {
    const px = x0 + ((i * 137.5 + t * 320 * (citrus ? 1 : 1.12)) % w);
    const yy = edge(px) - 4 - (i % 3) * 8;
    ctx.fillStyle = i % 2 ? '#FFFFFF' : cHi;
    ctx.beginPath(); ctx.arc(px, yy, 6 + (i % 4) * 3, 0, 6.2832); ctx.fill();
  }
  // glowing side rails of the flood
  ctx.globalAlpha = 0.55 * a; ctx.strokeStyle = cMid; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(x0, edge(x0) + 40); ctx.lineTo(x0, bot); ctx.moveTo(x1, edge(x1) + 40); ctx.lineTo(x1, bot); ctx.stroke();
  ctx.restore();
}

export function drawBoom(ctx, b) {
  if (b.t < 0) return;
  const k = clamp(b.t / b.dur, 0, 1);
  const grow = 1 - Math.pow(1 - k, 2.2);                    // fast burst, eases out
  const r = b.size * (0.22 + 0.78 * grow);
  const a = k < 0.18 ? k / 0.18 : Math.max(0, 1 - (k - 0.18) / 0.82);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = a * 0.95;
  // outer red-orange halo
  let g = ctx.createRadialGradient(b.x, b.y, r * 0.08, b.x, b.y, r * 1.18);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.22, 'rgba(255,244,190,0.98)');
  g.addColorStop(0.46, 'rgba(255,176,58,0.92)');
  g.addColorStop(0.72, 'rgba(255,92,24,0.62)');
  g.addColorStop(0.9, 'rgba(190,40,10,0.25)');
  g.addColorStop(1, 'rgba(120,20,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, r * 1.18, 0, TAU); ctx.fill();
  // rolling fireball lobes (keeps it from looking like a clean circle)
  for (let i = 0; i < 7; i++) {
    const ang = b.seed + i * 0.897 + k * 1.6;
    const dist = r * (0.28 + 0.24 * Math.sin(b.seed * 2.3 + i * 1.9)) * grow;
    const lr = r * (0.34 + 0.16 * Math.cos(b.seed + i * 2.1)) * (1 - k * 0.45);
    const lx = b.x + Math.cos(ang) * dist, ly = b.y + Math.sin(ang) * dist * 0.86;
    const lg = ctx.createRadialGradient(lx, ly, lr * 0.05, lx, ly, lr);
    lg.addColorStop(0, 'rgba(255,252,224,0.95)');
    lg.addColorStop(0.45, 'rgba(255,170,54,0.8)');
    lg.addColorStop(1, 'rgba(255,70,10,0)');
    ctx.globalAlpha = a * 0.72; ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, TAU); ctx.fill();
  }
  // white-hot core flash
  ctx.globalAlpha = a * (k < 0.35 ? 1 : Math.max(0, 1 - (k - 0.35) / 0.3));
  const cg = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, r * 0.52);
  cg.addColorStop(0, 'rgba(255,255,255,1)'); cg.addColorStop(0.55, 'rgba(255,246,200,0.85)'); cg.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.52, 0, TAU); ctx.fill();
  ctx.restore();
  // dark smoke ring that lingers behind the fire
  if (k > 0.15) {
    ctx.save(); ctx.globalAlpha = Math.min(0.5, (k - 0.15) * 1.2) * (1 - k * 0.6);
    const sg = ctx.createRadialGradient(b.x, b.y - r * 0.12, r * 0.2, b.x, b.y - r * 0.12, r * 1.05);
    sg.addColorStop(0, 'rgba(40,44,52,0.55)'); sg.addColorStop(0.65, 'rgba(70,76,86,0.42)'); sg.addColorStop(1, 'rgba(90,96,106,0)');
    ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(b.x, b.y - r * 0.12, r * 1.05, 0, TAU); ctx.fill();
    ctx.restore();
  }
}
