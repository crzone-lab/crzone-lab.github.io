// ============================================================================
//  art_bugs.js — BUG BOT renderers (10 types)
//  Primary path: 3D toy-mecha WebP sprites (art_sprites.js).
//  Fallback path: procedural gradient-shaded canvas drawings (kept below).
//  Every bug is drawn centered at (0,0), facing DOWN (+y = toward defense line)
// ============================================================================
import { getBugSprite, getBugSilhouette } from './art_sprites.js';
import { drawAffBadge } from './art.js';
import { AFF } from './config.js';

const OL = '#1A0E0A';
const TAU = Math.PI * 2;

function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}
function stroke(ctx, c = OL, lw = 3.5) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); }
function fill(ctx, c) { ctx.fillStyle = c; ctx.fill(); }

function sphere(ctx, x, y, rx, ry, c1, c2, c3, rot = 0) {
  const g = ctx.createRadialGradient(x - rx * 0.36, y - ry * 0.48, rx * 0.06, x, y, Math.max(rx, ry) * 1.1);
  g.addColorStop(0, c1); g.addColorStop(0.5, c2); g.addColorStop(1, c3);
  ell(ctx, x, y, rx, ry, rot); ctx.fillStyle = g; ctx.fill();
}
function gloss(ctx, x, y, rx, ry, rot = 0, a = 0.5) {
  ctx.save(); ctx.globalAlpha = a;
  const g = ctx.createLinearGradient(x, y - ry, x, y + ry); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ell(ctx, x, y, rx, ry, rot); ctx.fillStyle = g; ctx.fill(); ctx.restore();
}
function steel(ctx, x, y, rx, ry, rot = 0, light = '#F2F7FB', mid = '#AEBBC8', dark = '#55626F') {
  const g = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  g.addColorStop(0, light); g.addColorStop(0.45, mid); g.addColorStop(0.55, mid); g.addColorStop(1, dark);
  ell(ctx, x, y, rx, ry, rot); ctx.fillStyle = g; ctx.fill();
}
function glowEye(ctx, x, y, r, color, dark = '#0C1420') {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.6); g.addColorStop(0, color); g.addColorStop(0.35, color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.75; ell(ctx, x, y, r * 2.6, r * 2.6); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  ell(ctx, x, y, r, r * 1.12); ctx.fillStyle = dark; ctx.fill(); ctx.strokeStyle = '#000'; ctx.lineWidth = 1.5; ctx.stroke();
  ell(ctx, x, y, r * 0.66, r * 0.8); ctx.fillStyle = color; ctx.fill();
  ell(ctx, x - r * 0.22, y - r * 0.3, r * 0.28, r * 0.3); ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fill();
}
function shadow(ctx, rx, ry) {
  ctx.save(); ctx.globalAlpha = 0.42; ell(ctx, 0, ry * 0.55, rx, ry * 0.42); ctx.fillStyle = '#000'; ctx.filter = 'blur(2px)'; ctx.fill(); ctx.restore();
}
// segmented legs: draws n legs per side
function legs(ctx, n, yTop, yBot, spread, phase, color, dark, thick = 5, amp = 0.5) {
  for (let s = -1; s <= 1; s += 2) {
    for (let i = 0; i < n; i++) {
      const k = n === 1 ? 0.5 : i / (n - 1);
      const bx = s * spread * 0.62, by = yTop + (yBot - yTop) * k;
      const sw = Math.sin(phase + i * 1.7 + (s > 0 ? Math.PI : 0)) * amp;
      const jx = s * (spread + 16 + sw * 6), jy = by - 10 + sw * 12;
      const ex = s * (spread + 26 + sw * 14), ey = by + 24 + sw * 10;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(jx, jy); ctx.lineTo(ex, ey);
      stroke(ctx, OL, thick + 4); ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(jx, jy); ctx.lineTo(ex, ey); stroke(ctx, dark, thick);
      ell(ctx, jx, jy, thick * 0.75, thick * 0.75); ctx.fillStyle = color; ctx.fill(); stroke(ctx, OL, 2);
    }
  }
}
function antenna(ctx, x1, y1, x2, y2, x3, y3, phase, color, tip) {
  const sx = Math.sin(phase) * 4;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(x2 + sx, y2, x3 + sx * 1.6, y3);
  stroke(ctx, OL, 6); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(x2 + sx, y2, x3 + sx * 1.6, y3); stroke(ctx, color, 3);
  ell(ctx, x3 + sx * 1.6, y3, 5, 5); fill(ctx, tip); stroke(ctx, OL, 2);
}
function wings(ctx, phase, l, alpha = 0.42, c = '#DFF7FF') {
  const flap = 0.55 + Math.sin(phase * 9) * 0.35;
  for (let s = -1; s <= 1; s += 2) {
    ctx.save(); ctx.translate(s * 12, -12); ctx.rotate(s * flap * 0.8 + s * 0.35); ctx.globalAlpha = alpha;
    const g = ctx.createLinearGradient(0, 0, 0, -l); g.addColorStop(0, c); g.addColorStop(1, 'rgba(255,255,255,0.05)');
    ell(ctx, 0, -l * 0.5, l * 0.32, l * 0.58); ctx.fillStyle = g; ctx.fill();
    ctx.globalAlpha = alpha + 0.25; stroke(ctx, '#BFE9FF', 2); ctx.globalAlpha = alpha * 0.8;
    ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(0, -l * 0.96); stroke(ctx, '#FFFFFF', 1.5);
    ctx.restore();
  }
}
function sawBlade(ctx, x, y, r, rot, teeth = 12) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) { const a = (i / (teeth * 2)) * TAU; const rr2 = i % 2 ? r : r * 0.78; ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); }
  ctx.closePath();
  const g = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.45, '#C7D3DE'); g.addColorStop(1, '#6D7C8B');
  ctx.fillStyle = g; ctx.fill(); stroke(ctx, OL, 3);
  ell(ctx, 0, 0, r * 0.36, r * 0.36); fill(ctx, '#3E4B58'); stroke(ctx, OL, 2.5);
  ell(ctx, 0, 0, r * 0.14, r * 0.14); fill(ctx, '#FFB545');
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  1. ANT COG — fast, saw blades on its head, blue glowing eyes
// ---------------------------------------------------------------------------
function drawAnt(ctx, b, t) {
  shadow(ctx, 44, 52);
  legs(ctx, 3, -12, 20, 40, b.walk, '#C24E2E', '#8E331C', 5);
  // abdomen
  sphere(ctx, 0, -24, 30, 26, '#FF9A6B', '#D65A33', '#7A2A15'); stroke(ctx, OL, 3.5);
  ell(ctx, 0, -24, 30, 26); stroke(ctx, OL, 3.5);
  ell(ctx, -12, -30, 9, 5, -0.4); fill(ctx, 'rgba(255,255,255,0.45)');
  // thorax
  sphere(ctx, 0, 2, 23, 19, '#FF8E5C', '#C64A28', '#6E2312'); ell(ctx, 0, 2, 23, 19); stroke(ctx, OL, 3.5);
  // head
  sphere(ctx, 0, 26, 23, 20, '#FFA070', '#D4512B', '#74260F'); ell(ctx, 0, 26, 23, 20); stroke(ctx, OL, 3.5);
  antenna(ctx, -9, 18, -22, 2, -28, -12, b.walk * 0.5, '#A33A1E', '#FFD45E');
  antenna(ctx, 9, 18, 22, 2, 28, -12, b.walk * 0.5 + 1, '#A33A1E', '#FFD45E');
  glowEye(ctx, -10, 30, 6.5, '#5FE0FF'); glowEye(ctx, 10, 30, 6.5, '#5FE0FF');
  // saw blades (front)
  sawBlade(ctx, -14, 48, 15, b.walk * 6); sawBlade(ctx, 14, 48, 15, -b.walk * 6);
  // mandibles
  ctx.beginPath(); ctx.moveTo(-6, 42); ctx.lineTo(-14, 56); ctx.lineTo(-2, 48); ctx.closePath(); fill(ctx, '#E7D7C0'); stroke(ctx, OL, 2.5);
  ctx.beginPath(); ctx.moveTo(6, 42); ctx.lineTo(14, 56); ctx.lineTo(2, 48); ctx.closePath(); fill(ctx, '#E7D7C0'); stroke(ctx, OL, 2.5);
}

// ---------------------------------------------------------------------------
//  2. LADYBUG SHIELD — armored front shield (-60% frontal damage)
// ---------------------------------------------------------------------------
function drawLadybug(ctx, b, t) {
  shadow(ctx, 54, 56);
  legs(ctx, 2, 0, 26, 46, b.walk * 1.3, '#3A3F48', '#23272E', 5);
  // red dome shell
  sphere(ctx, 0, -6, 46, 44, '#FF8A7A', '#E5332A', '#7A0D0B'); ell(ctx, 0, -6, 46, 44); stroke(ctx, OL, 4);
  // shell split line
  ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, 30); stroke(ctx, '#4A0A08', 3);
  gloss(ctx, -14, -30, 24, 13, -0.5, 0.55);
  // black spots
  const spots = [[-26, -22, 10], [-18, 4, 9], [26, -20, 10], [20, 6, 8], [-8, -36, 7], [12, -34, 6]];
  for (const [sx, sy, sr] of spots) { ell(ctx, sx, sy, sr, sr * 0.92); fill(ctx, '#1D1216'); ell(ctx, sx - sr * 0.3, sy - sr * 0.35, sr * 0.3, sr * 0.22); fill(ctx, 'rgba(255,255,255,0.35)'); }
  // head (below shell, dark with yellow eyes)
  sphere(ctx, 0, 26, 28, 18, '#5A5F6B', '#2B2F38', '#101216'); ell(ctx, 0, 26, 28, 18); stroke(ctx, OL, 3.5);
  glowEye(ctx, -11, 26, 6, '#FFD23D'); glowEye(ctx, 11, 26, 6, '#FFD23D');
  antenna(ctx, -14, 16, -28, 4, -34, -6, b.walk * 0.5, '#2B2F38', '#FFD23D');
  antenna(ctx, 14, 16, 28, 4, 34, -6, b.walk * 0.5 + 1, '#2B2F38', '#FFD23D');
  // big front shield (steel heater shield covering the front)
  ctx.save(); ctx.translate(0, 46);
  ctx.beginPath(); ctx.moveTo(-34, -22); ctx.lineTo(34, -22); ctx.lineTo(34, 10); ctx.quadraticCurveTo(0, 40, -34, 10); ctx.closePath();
  const g = ctx.createLinearGradient(-34, -22, 34, 30); g.addColorStop(0, '#F4F8FB'); g.addColorStop(0.35, '#AEBBC8'); g.addColorStop(0.55, '#7A8896'); g.addColorStop(0.56, '#9CAAB8'); g.addColorStop(1, '#4B5866');
  ctx.fillStyle = g; ctx.fill(); stroke(ctx, OL, 4);
  ctx.beginPath(); ctx.moveTo(-26, -15); ctx.lineTo(26, -15); ctx.lineTo(26, 8); ctx.quadraticCurveTo(0, 30, -26, 8); ctx.closePath(); stroke(ctx, 'rgba(255,255,255,0.55)', 2.5);
  for (const [rx, ry] of [[-26, -14], [26, -14], [0, 24], [-26, 6], [26, 6]]) { ell(ctx, rx, ry, 3.2, 3.2); fill(ctx, '#FFF0B0'); stroke(ctx, OL, 1.5); }
  // shield emblem
  ell(ctx, 0, 2, 9, 9); fill(ctx, '#E5332A'); stroke(ctx, OL, 2.5); ell(ctx, -3, -2, 2.6, 2.6); fill(ctx, '#fff');
  if (b.shieldBlockT > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, b.shieldBlockT * 4); ctx.beginPath(); ctx.moveTo(-36, -24); ctx.lineTo(36, -24); ctx.lineTo(36, 12); ctx.quadraticCurveTo(0, 42, -36, 12); ctx.closePath(); stroke(ctx, '#6EE7FF', 6); }
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  3. BEE DRONE — zigzag flyer, stinger cannon
// ---------------------------------------------------------------------------
function drawBee(ctx, b, t) {
  shadow(ctx, 34, 46);
  wings(ctx, b.walk, 46, 0.5, '#E8FAFF');
  // body stripes
  ctx.save();
  sphere(ctx, 0, 0, 34, 36, '#FFF0A0', '#FFC53D', '#B86B0A');
  ell(ctx, 0, 0, 34, 36); ctx.save(); ell(ctx, 0, 0, 34, 36); ctx.clip();
  ctx.fillStyle = '#2A1A08'; ctx.fillRect(-40, -8, 80, 9); ctx.fillRect(-40, 10, 80, 9);
  ctx.restore();
  ell(ctx, 0, 0, 34, 36); stroke(ctx, OL, 3.5);
  ctx.restore();
  gloss(ctx, -12, -20, 16, 9, -0.4, 0.55);
  // head
  sphere(ctx, 0, 28, 24, 20, '#FFE98A', '#F5B62E', '#A35E08'); ell(ctx, 0, 28, 24, 20); stroke(ctx, OL, 3.5);
  glowEye(ctx, -11, 28, 7, '#4FE3FF'); glowEye(ctx, 11, 28, 7, '#4FE3FF');
  antenna(ctx, -10, 20, -20, 6, -24, -4, b.walk * 0.6, '#3A260A', '#FFE066');
  antenna(ctx, 10, 20, 20, 6, 24, -4, b.walk * 0.6 + 1, '#3A260A', '#FFE066');
  // stinger cannon
  ctx.save(); ctx.translate(0, 46);
  const gg = ctx.createLinearGradient(-12, 0, 12, 0); gg.addColorStop(0, '#8A99A8'); gg.addColorStop(0.45, '#F4F8FB'); gg.addColorStop(0.55, '#AEBBC8'); gg.addColorStop(1, '#3E4B58');
  rr(ctx, -12, -2, 24, 24, 6); fill(ctx, gg); stroke(ctx, OL, 3.5);
  rr(ctx, -7, 14, 14, 12, 4); fill(ctx, '#FFD23D'); stroke(ctx, OL, 3);
  ell(ctx, 0, 26, 6, 4); fill(ctx, '#FF7A1F'); stroke(ctx, OL, 2);
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  4. BEETLE BULLDOZER — slow heavy, huge dozer blade
// ---------------------------------------------------------------------------
function drawBeetle(ctx, b, t) {
  shadow(ctx, 66, 66);
  // tracks
  for (let s = -1; s <= 1; s += 2) {
    rr(ctx, s * 58 - 12, -30, 24, 62, 10); fill(ctx, '#23292F'); stroke(ctx, OL, 3.5);
    for (let i = 0; i < 5; i++) { const yy = -24 + ((i * 13 + (b.walk * 26) % 13) % 58); rr(ctx, s * 58 - 9, yy, 18, 6, 3); fill(ctx, '#5A6672'); }
  }
  // olive armored dome
  sphere(ctx, 0, -8, 54, 46, '#D3E070', '#8C9A32', '#434A14'); ell(ctx, 0, -8, 54, 46); stroke(ctx, OL, 4);
  ctx.save(); ell(ctx, 0, -8, 54, 46); ctx.clip();
  ctx.globalAlpha = 0.28; ctx.strokeStyle = '#2A3008'; ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 16, -56); ctx.lineTo(i * 16 + 20, 40); ctx.stroke(); }
  ctx.restore();
  gloss(ctx, -16, -34, 26, 12, -0.4, 0.5);
  // horn
  ctx.beginPath(); ctx.moveTo(-14, -42); ctx.quadraticCurveTo(-22, -72, 2, -86); ctx.quadraticCurveTo(6, -64, 16, -42); ctx.closePath();
  const hg = ctx.createLinearGradient(-16, -86, 16, -40); hg.addColorStop(0, '#FFF2B0'); hg.addColorStop(0.5, '#C89A1E'); hg.addColorStop(1, '#5E3F06'); ctx.fillStyle = hg; ctx.fill(); stroke(ctx, OL, 3.5);
  // glowing eyes peeking
  glowEye(ctx, -16, 22, 6, '#FFE066'); glowEye(ctx, 16, 22, 6, '#FFE066');
  // giant dozer blade in front
  ctx.save(); ctx.translate(0, 44);
  ctx.beginPath(); ctx.moveTo(-62, 6); ctx.lineTo(-52, -14); ctx.lineTo(52, -14); ctx.lineTo(62, 6); ctx.lineTo(58, 26); ctx.lineTo(-58, 26); ctx.closePath();
  const g = ctx.createLinearGradient(0, -14, 0, 26); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.25, '#C9D4DE'); g.addColorStop(0.6, '#7E8C9A'); g.addColorStop(1, '#44515F');
  ctx.fillStyle = g; ctx.fill(); stroke(ctx, OL, 4);
  // hazard stripes
  ctx.save(); ctx.beginPath(); ctx.moveTo(-62, 6); ctx.lineTo(-52, -14); ctx.lineTo(52, -14); ctx.lineTo(62, 6); ctx.closePath(); ctx.clip();
  for (let i = -7; i < 7; i++) { ctx.fillStyle = i % 2 ? '#1B1B1B' : '#FFD23D'; ctx.beginPath(); ctx.moveTo(i * 20, -14); ctx.lineTo(i * 20 + 20, -14); ctx.lineTo(i * 20 + 8, 8); ctx.lineTo(i * 20 - 12, 8); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  // teeth
  for (let i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(i * 13 - 6, 26); ctx.lineTo(i * 13, 38); ctx.lineTo(i * 13 + 6, 26); ctx.closePath(); fill(ctx, '#E7EEF4'); stroke(ctx, OL, 2.5); }
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  5. MANTIS CUTTER — scythe arms, dashes
// ---------------------------------------------------------------------------
function drawMantis(ctx, b, t) {
  shadow(ctx, 48, 52);
  legs(ctx, 2, 6, 26, 30, b.walk * 1.4, '#5FBF3F', '#3A8526', 4);
  wings(ctx, b.walk * 0.6, 38, 0.35, '#D9FFB8');
  // abdomen
  sphere(ctx, 0, -20, 22, 30, '#D4FF9A', '#76D24D', '#2E7A1C'); ell(ctx, 0, -20, 22, 30); stroke(ctx, OL, 3.5);
  // thorax + head
  sphere(ctx, 0, 12, 22, 20, '#D9FFA0', '#7ED957', '#338C20'); ell(ctx, 0, 12, 22, 20); stroke(ctx, OL, 3.5);
  ctx.beginPath(); ctx.moveTo(-20, 26); ctx.lineTo(0, 50); ctx.lineTo(20, 26); ctx.closePath();
  const hg = ctx.createLinearGradient(0, 26, 0, 50); hg.addColorStop(0, '#E8FFC0'); hg.addColorStop(1, '#6FC746'); ctx.fillStyle = hg; ctx.fill(); stroke(ctx, OL, 3.5);
  glowEye(ctx, -12, 30, 7, '#FF9A2E'); glowEye(ctx, 12, 30, 7, '#FF9A2E');
  antenna(ctx, -8, 28, -26, 34, -34, 22, b.walk * 0.8, '#3A8526', '#FFE066');
  antenna(ctx, 8, 28, 26, 34, 34, 22, b.walk * 0.8 + 1, '#3A8526', '#FFE066');
  // scythe arms
  const sw = Math.sin(b.walk * 2.4) * 0.25;
  for (let s = -1; s <= 1; s += 2) {
    ctx.save(); ctx.translate(s * 24, 8); ctx.rotate(s * (0.35 + sw));
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 26, 18); stroke(ctx, OL, 13); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 26, 18); stroke(ctx, '#7ED957', 8);
    ctx.beginPath(); ctx.moveTo(s * 22, 12); ctx.quadraticCurveTo(s * 54, 28, s * 40, 66); ctx.quadraticCurveTo(s * 30, 44, s * 16, 28); ctx.closePath();
    const g = ctx.createLinearGradient(s * 20, 12, s * 44, 66); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.5, '#D3E0EC'); g.addColorStop(1, '#7E8C9A');
    ctx.fillStyle = g; ctx.fill(); stroke(ctx, OL, 3);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
//  6. SPIDER TRAPBOT — web-pattern abdomen, 8 legs
// ---------------------------------------------------------------------------
function drawSpider(ctx, b, t) {
  shadow(ctx, 60, 56);
  legs(ctx, 4, -8, 18, 34, b.walk * 1.1, '#7B3FC4', '#4A1E86', 4.5, 0.55);
  // abdomen with web
  sphere(ctx, 0, -18, 38, 34, '#D9A8FF', '#8B48D9', '#3E1470'); ell(ctx, 0, -18, 38, 34); stroke(ctx, OL, 4);
  ctx.save(); ell(ctx, 0, -18, 34, 30); ctx.clip();
  ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(240,200,255,0.75)'; ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(Math.cos(a) * 40, -18 + Math.sin(a) * 36); ctx.stroke(); }
  for (let r = 1; r <= 3; r++) { ctx.beginPath(); ctx.arc(0, -18, r * 10, 0, TAU); ctx.stroke(); }
  ctx.restore();
  gloss(ctx, -12, -34, 16, 8, -0.4, 0.45);
  // cephalothorax + face
  sphere(ctx, 0, 14, 26, 22, '#B57CFF', '#6A32B8', '#2E0F5C'); ell(ctx, 0, 14, 26, 22); stroke(ctx, OL, 3.5);
  glowEye(ctx, -11, 16, 6, '#FF5EDB'); glowEye(ctx, 11, 16, 6, '#FF5EDB');
  glowEye(ctx, -21, 6, 3.2, '#FFE066'); glowEye(ctx, 21, 6, 3.2, '#FFE066');
  // fangs
  ctx.beginPath(); ctx.moveTo(-8, 30); ctx.lineTo(-10, 42); ctx.lineTo(-2, 34); ctx.closePath(); fill(ctx, '#E9D9FF'); stroke(ctx, OL, 2.5);
  ctx.beginPath(); ctx.moveTo(8, 30); ctx.lineTo(10, 42); ctx.lineTo(2, 34); ctx.closePath(); fill(ctx, '#E9D9FF'); stroke(ctx, OL, 2.5);
  if (b.webCharge > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, b.webCharge); ell(ctx, 0, 38, 14, 14); fill(ctx, '#E9C8FF'); ctx.restore(); }
}

// ---------------------------------------------------------------------------
//  7. FIREFLY BOMBER — glowing bomb abdomen (self-destruct)
// ---------------------------------------------------------------------------
function drawFirefly(ctx, b, t) {
  shadow(ctx, 34, 46);
  wings(ctx, b.walk * 1.2, 42, 0.5, '#FFF2C0');
  // glowing abdomen
  const pulse = 0.75 + Math.sin(b.walk * 6) * 0.25;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(0, -14, 2, 0, -14, 54 * pulse); gl.addColorStop(0, 'rgba(255,240,150,0.95)'); gl.addColorStop(0.4, 'rgba(255,170,40,0.55)'); gl.addColorStop(1, 'rgba(255,120,0,0)');
  ctx.globalAlpha = 0.9; ell(ctx, 0, -14, 54 * pulse, 54 * pulse); ctx.fillStyle = gl; ctx.fill(); ctx.restore();
  sphere(ctx, 0, -16, 30, 30, '#FFFBD0', '#FFC53D', '#C6570A'); ell(ctx, 0, -16, 30, 30); stroke(ctx, OL, 3.5);
  // battery segment lines
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, -16, 10 + i * 7, 0.25, Math.PI - 0.25); stroke(ctx, '#8A3A06', 2.5); }
  // thorax / head
  sphere(ctx, 0, 18, 24, 18, '#FFD98A', '#C9722A', '#5E2A0A'); ell(ctx, 0, 18, 24, 18); stroke(ctx, OL, 3.5);
  glowEye(ctx, -10, 20, 6.5, '#FF7A2E'); glowEye(ctx, 10, 20, 6.5, '#FF7A2E');
  antenna(ctx, -9, 8, -20, -6, -24, -18, b.walk * 0.7, '#3A260A', '#FFE94D');
  antenna(ctx, 9, 8, 20, -6, 24, -18, b.walk * 0.7 + 1, '#3A260A', '#FFE94D');
  // little bomb
  sphere(ctx, 0, 40, 11, 11, '#5A6470', '#2B323B', '#0E1216'); ell(ctx, 0, 40, 11, 11); stroke(ctx, OL, 2.5);
  ctx.beginPath(); ctx.moveTo(0, 30); ctx.quadraticCurveTo(8, 22, 2, 18); stroke(ctx, '#FFB02E', 3);
}

// ---------------------------------------------------------------------------
//  8. LOCUST JUMPER — big hind legs
// ---------------------------------------------------------------------------
function drawLocust(ctx, b, t) {
  shadow(ctx, 44, 50);
  const j = b.jumpT > 0 ? Math.sin(b.jumpT * Math.PI) : 0;
  ctx.save(); ctx.translate(0, -j * 26); ctx.scale(1 + j * 0.12, 1 + j * 0.12);
  // hind legs
  for (let s = -1; s <= 1; s += 2) {
    ctx.beginPath(); ctx.moveTo(s * 20, -4); ctx.lineTo(s * 50, -26); ctx.lineTo(s * 46, 40); stroke(ctx, OL, 12);
    ctx.beginPath(); ctx.moveTo(s * 20, -4); ctx.lineTo(s * 50, -26); ctx.lineTo(s * 46, 40); stroke(ctx, '#7ED957', 7);
    ell(ctx, s * 50, -26, 8, 8); fill(ctx, '#C6F27A'); stroke(ctx, OL, 2.5);
  }
  // body
  sphere(ctx, 0, -8, 24, 34, '#F6FFC8', '#B7E84A', '#5B8A14'); ell(ctx, 0, -8, 24, 34); stroke(ctx, OL, 3.5);
  wings(ctx, b.walk * 0.7, 36, 0.4, '#E6FFC9');
  // head
  sphere(ctx, 0, 26, 22, 18, '#FFF6B8', '#C9E24A', '#6B8A14'); ell(ctx, 0, 26, 22, 18); stroke(ctx, OL, 3.5);
  glowEye(ctx, -11, 26, 7, '#FF8A1F'); glowEye(ctx, 11, 26, 7, '#FF8A1F');
  antenna(ctx, -9, 18, -22, 4, -28, -10, b.walk * 0.6, '#3A8526', '#FFE066');
  antenna(ctx, 9, 18, 22, 4, 28, -10, b.walk * 0.6 + 1, '#3A8526', '#FFE066');
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  9. RHINO BEETLE RAM — elite, armored, Y-horn
// ---------------------------------------------------------------------------
function drawRhino(ctx, b, t) {
  shadow(ctx, 66, 68);
  legs(ctx, 2, 6, 28, 52, b.walk * 1.2, '#6C7783', '#3B444E', 7);
  // armored dome
  sphere(ctx, 0, -10, 56, 50, '#DDE6EE', '#8A98A8', '#37414C'); ell(ctx, 0, -10, 56, 50); stroke(ctx, OL, 4.5);
  ctx.save(); ell(ctx, 0, -10, 56, 50); ctx.clip();
  ctx.fillStyle = 'rgba(30,40,52,0.55)';
  ctx.beginPath(); ctx.moveTo(0, -62); ctx.lineTo(56, 16); ctx.lineTo(56, 44); ctx.lineTo(-56, 44); ctx.lineTo(-56, 16); ctx.closePath(); ctx.fill();
  ctx.restore();
  // gold shoulder trim
  for (let s = -1; s <= 1; s += 2) { ell(ctx, s * 44, -8, 18, 26, s * 0.25); fill(ctx, '#C99A2A'); stroke(ctx, OL, 3.5); ell(ctx, s * 42, -14, 7, 10, s * 0.25); fill(ctx, 'rgba(255,240,180,0.55)'); }
  gloss(ctx, -18, -32, 24, 10, -0.45, 0.5);
  // face plate
  sphere(ctx, 0, 22, 30, 22, '#B8C4CF', '#5D6B79', '#232B34'); ell(ctx, 0, 22, 30, 22); stroke(ctx, OL, 4);
  glowEye(ctx, -13, 24, 7, '#FFE066'); glowEye(ctx, 13, 24, 7, '#FFE066');
  // big horn (curved down-forward, gold-tipped fork)
  ctx.beginPath(); ctx.moveTo(-17, 40); ctx.quadraticCurveTo(-26, 86, -6, 108); ctx.quadraticCurveTo(0, 114, 6, 108); ctx.quadraticCurveTo(26, 86, 17, 40); ctx.closePath();
  const hg = ctx.createLinearGradient(-20, 40, 20, 112); hg.addColorStop(0, '#FFF6C8'); hg.addColorStop(0.4, '#FFD45E'); hg.addColorStop(0.75, '#C98A1A'); hg.addColorStop(1, '#6E3E06'); ctx.fillStyle = hg; ctx.fill(); stroke(ctx, OL, 4);
  // tip fork prongs
  for (let s = -1; s <= 1; s += 2) { ctx.beginPath(); ctx.moveTo(s * 2, 102); ctx.quadraticCurveTo(s * 16, 96, s * 24, 80); ctx.quadraticCurveTo(s * 12, 90, s * 2, 92); ctx.closePath(); ctx.fillStyle = '#FFE9A3'; ctx.fill(); stroke(ctx, OL, 3); }
  ctx.beginPath(); ctx.moveTo(0, 56); ctx.quadraticCurveTo(-6, 80, 0, 100); stroke(ctx, 'rgba(255,255,255,0.65)', 3);
}

// ---------------------------------------------------------------------------
// 10. SCORPION SNIPER — tail cannon, pincers
// ---------------------------------------------------------------------------
function drawScorpion(ctx, b, t) {
  shadow(ctx, 54, 56);
  legs(ctx, 4, -6, 20, 32, b.walk * 1.1, '#8E5AD9', '#5A2E9E', 4.5);
  // tail segments curling up behind
  ctx.save();
  const segs = [[0, -34, 16], [16, -50, 14], [30, -40, 13], [34, -20, 12], [28, 0, 11]];
  for (let i = segs.length - 1; i >= 0; i--) {
    const [sx, sy, sr] = segs[i]; sphere(ctx, sx, sy, sr, sr, '#D9B8FF', '#8E5AD9', '#40207A'); ell(ctx, sx, sy, sr, sr); stroke(ctx, OL, 3);
  }
  // cannon barrel at the tip
  ctx.translate(28, 2); ctx.rotate(0.5);
  rr(ctx, -8, -4, 16, 36, 5); fill(ctx, '#5D6B79'); stroke(ctx, OL, 3);
  rr(ctx, -5, 6, 10, 26, 3); fill(ctx, '#9AA7B3');
  ell(ctx, 0, 32, 6, 4); fill(ctx, b.charge > 0 ? '#7DF3FF' : '#2B3A46'); stroke(ctx, OL, 2);
  ctx.restore();
  // body
  sphere(ctx, 0, -8, 34, 28, '#D9B8FF', '#7C4BCB', '#361A6E'); ell(ctx, 0, -8, 34, 28); stroke(ctx, OL, 4);
  for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.arc(0, -8 + i * 12, 26, 0.3, Math.PI - 0.3); stroke(ctx, '#3A1E78', 2.5); }
  gloss(ctx, -12, -24, 16, 8, -0.4, 0.4);
  // head with cyan eyes
  sphere(ctx, 0, 20, 24, 18, '#C9A2FF', '#6A3BB8', '#2A1058'); ell(ctx, 0, 20, 24, 18); stroke(ctx, OL, 3.5);
  glowEye(ctx, -11, 22, 6, '#5FF3FF'); glowEye(ctx, 11, 22, 6, '#5FF3FF');
  // pincers
  for (let s = -1; s <= 1; s += 2) {
    ctx.save(); ctx.translate(s * 26, 28); ctx.rotate(s * 0.5);
    ell(ctx, s * 14, 0, 16, 10, s * 0.3); fill(ctx, '#9B6BE0'); stroke(ctx, OL, 3);
    ctx.beginPath(); ctx.moveTo(s * 26, -6); ctx.lineTo(s * 44, -12); ctx.lineTo(s * 40, 2); ctx.lineTo(s * 26, 4); ctx.closePath(); fill(ctx, '#C9A2FF'); stroke(ctx, OL, 2.5);
    ctx.beginPath(); ctx.moveTo(s * 24, 2); ctx.lineTo(s * 40, 12); ctx.lineTo(s * 26, 10); ctx.closePath(); fill(ctx, '#8E5AD9'); stroke(ctx, OL, 2.5);
    ctx.restore();
  }
}

const DRAW = { ant: drawAnt, ladybug: drawLadybug, bee: drawBee, beetle: drawBeetle, mantis: drawMantis, spider: drawSpider, firefly: drawFirefly, locust: drawLocust, ram: drawRhino, scorpion: drawScorpion };

// ---------------------------------------------------------------------------
//  3D sprite path — rendered WebP, drawn with bounce / sway / wing flutter
// ---------------------------------------------------------------------------
const SPRITE_K = 2.62;
function drawBugSprite(ctx, b, spr) {
  const S = b.r * SPRITE_K;
  const flying = b.type === 'bee' || b.type === 'firefly' || b.type === 'locust';
  const bob = Math.sin(b.walk * 2 + b.seed) * (flying ? 4.5 : 2.4);
  const sway = Math.sin(b.walk * 2.6 + b.seed) * (flying ? 0.075 : 0.045);
  const flap = flying ? Math.sin(b.walk * 9.5 + b.seed) * 0.05 : 0;
  // grounded drop shadow (drawn flat under the body)
  ctx.save();
  ctx.globalAlpha = flying ? 0.26 : 0.44;
  ctx.translate(b.x, b.y + b.r * 0.74);
  ell(ctx, 0, 0, b.r * (flying ? 0.58 : 0.74), b.r * 0.23); ctx.fillStyle = '#000'; ctx.fill();
  ctx.restore();
  // firefly warm glow
  if (b.type === 'firefly') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + Math.sin(b.walk * 6 + b.seed) * 0.2;
    const g = ctx.createRadialGradient(b.x, b.y - b.r * 0.15, 2, b.x, b.y - b.r * 0.1, b.r * 1.25);
    g.addColorStop(0, 'rgba(255,236,150,0.85)'); g.addColorStop(0.5, 'rgba(255,170,40,0.4)'); g.addColorStop(1, 'rgba(255,120,0,0)');
    ctx.fillStyle = g; ell(ctx, b.x, b.y, b.r * 1.25, b.r * 1.3); ctx.fill(); ctx.restore();
  }
  // mantis dash after-image
  if (b.type === 'mantis' && b.dashK > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(0.34, b.dashK * 0.7);
    ctx.drawImage(spr, b.x - S / 2, b.y - S / 2 - 26 + bob, S, S); ctx.restore();
  }
  ctx.save();
  ctx.translate(b.x, b.y + bob);
  ctx.rotate(sway + flap);
  const squish = 1 + Math.sin(b.walk * 4.4 + b.seed) * 0.026;
  ctx.scale(1, squish);
  ctx.drawImage(spr, -S / 2, -S / 2, S, S);
  // elite (ram) golden rim pulse
  if (b.cfg && b.cfg.elite) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 + Math.sin(b.walk * 5) * 0.15;
    ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 4; ell(ctx, 0, 0, S * 0.44, S * 0.46); ctx.stroke(); ctx.restore();
  }
  // v4.0: diving bugs streak with an affinity-coloured aura
  if (b.state === 'dive') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + Math.sin(b.walk * 12) * 0.15;
    const dc = (AFF[b.cfg && b.cfg.weak] || { color: '#FFE066' }).color;
    const dg = ctx.createRadialGradient(0, 0, S * 0.12, 0, 0, S * 0.58); dg.addColorStop(0, dc + '00'); dg.addColorStop(0.6, dc + '66'); dg.addColorStop(1, dc + '00');
    ctx.fillStyle = dg; ell(ctx, 0, -S * 0.12, S * 0.5, S * 0.66); ctx.fill();
    ctx.strokeStyle = dc; ctx.lineWidth = 4; ctx.globalAlpha *= 0.7;
    ctx.beginPath(); ctx.moveTo(-S * 0.26, -S * 0.42); ctx.lineTo(-S * 0.26, -S * 0.7); ctx.moveTo(0, -S * 0.5); ctx.lineTo(0, -S * 0.84); ctx.moveTo(S * 0.26, -S * 0.42); ctx.lineTo(S * 0.26, -S * 0.7); ctx.stroke();
    ctx.restore();
  }
  // ladybug shield block feedback
  if (b.type === 'ladybug' && b.shieldBlockT > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, b.shieldBlockT * 4); ctx.strokeStyle = '#6EE7FF'; ctx.lineWidth = 6; ell(ctx, 0, S * 0.1, S * 0.36, S * 0.3); ctx.stroke(); ctx.restore();
  }
  // scorpion snipe charge
  if (b.type === 'scorpion' && b.charging > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, b.charging * 0.85);
    const cg = ctx.createRadialGradient(0, S * 0.33, 2, 0, S * 0.33, S * 0.3); cg.addColorStop(0, 'rgba(125,243,255,0.95)'); cg.addColorStop(1, 'rgba(125,243,255,0)');
    ctx.fillStyle = cg; ell(ctx, 0, S * 0.33, S * 0.3, S * 0.3); ctx.fill(); ctx.restore();
  }
  // spider web charge glow
  if (b.type === 'spider' && b.webCharge > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(0.8, b.webCharge); ell(ctx, 0, S * 0.3, S * 0.18, S * 0.18); ctx.fillStyle = '#E9C8FF'; ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  public: drawBug(ctx, bug)  — bug: {type, x, y, r, walk, flash, hp, maxHp, ...}
// ---------------------------------------------------------------------------
export function drawBug(ctx, b) {
  const spr = getBugSprite(b.type);
  if (spr) drawBugSprite(ctx, b, spr);
  else {
    const k = b.r / 48;
    ctx.save();
    ctx.translate(b.x, b.y);
    // gentle bob
    ctx.translate(0, Math.sin(b.walk * 2) * 2);
    ctx.scale(k, k);
    const fn = DRAW[b.type];
    if (fn) fn(ctx, b, 0);
    else { // generic fallback (e.g. a sprite file is missing)
      const c = (b.cfg && b.cfg.color) || '#FF8A3D';
      ell(ctx, 0, 0, b.r * 0.82, b.r * 0.86); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#1A0E0A'; ctx.lineWidth = 3.5; ctx.stroke();
      ell(ctx, -b.r * 0.26, -b.r * 0.2, b.r * 0.16, b.r * 0.2); ctx.fillStyle = '#FFE066'; ctx.fill();
      ell(ctx, b.r * 0.26, -b.r * 0.2, b.r * 0.16, b.r * 0.2); ctx.fillStyle = '#FFE066'; ctx.fill();
    }
    ctx.restore();
  }

  // v4.0 hit flash — crisp WHITE silhouette pop (+ soft warm rim) / white ellipse (fallback)
  if (b.flash > 0) {
    const sil = spr ? getBugSilhouette(b.type) : null;
    if (sil) {
      const S = b.r * SPRITE_K;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(0.95, b.flash * 7.5);
      ctx.drawImage(sil, b.x - S / 2, b.y - S / 2 + Math.sin(b.walk * 2 + b.seed) * 2.4, S, S);
      ctx.globalAlpha = Math.min(0.32, b.flash * 2.2); ctx.fillStyle = '#FFFFFF';
      ell(ctx, b.x, b.y, b.r * 0.86, b.r * 0.9); ctx.fill();
      ctx.restore();
    } else {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(0.8, b.flash * 6); ctx.fillStyle = '#fff';
      ell(ctx, b.x, b.y + 4, b.r * 0.96, b.r * 1.02); ctx.fill(); ctx.restore();
    }
  }
  // v4.0 BLOCK deflect arc (shot bounced off — mismatched weapon affinity)
  if (b.shieldBlockT > 0 && b.state !== 'dive') {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(0.9, b.shieldBlockT * 6);
    ctx.strokeStyle = '#9FDCFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 1.08, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.restore();
  }
  // status tints
  if (b.freezeT > 0) {
    ctx.save(); ctx.globalAlpha = 0.55; const g = ctx.createLinearGradient(b.x - b.r, b.y - b.r, b.x + b.r, b.y + b.r); g.addColorStop(0, '#D8F7FF'); g.addColorStop(0.5, '#6ED6FF'); g.addColorStop(1, '#B5ECFF');
    ctx.fillStyle = g; rr(ctx, b.x - b.r * 0.95, b.y - b.r * 1.05, b.r * 1.9, b.r * 2.1, b.r * 0.35); ctx.fill();
    ctx.globalAlpha = 0.9; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke();
    ctx.globalAlpha = 0.8; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x - b.r * 0.5, b.y - b.r * 0.6); ctx.lineTo(b.x - b.r * 0.15, b.y - b.r * 0.1); ctx.lineTo(b.x - b.r * 0.45, b.y + b.r * 0.3); ctx.stroke();
    ctx.restore();
  } else if (b.slowT > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28; ctx.fillStyle = '#5BC8FF'; ell(ctx, b.x, b.y, b.r * 1.05, b.r * 1.1); ctx.fill(); ctx.restore();
  }
  // stun stars
  if (b.stunT > 0) {
    ctx.save(); ctx.translate(b.x, b.y - b.r * 1.15); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 3; i++) { const a = b.walk * 5 + i * 2.09; ctx.fillStyle = '#FFE94D'; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.arc(Math.cos(a) * 22, Math.sin(a) * 7, 5, 0, TAU); ctx.fill(); }
    ctx.restore();
  }
  // burn glow (green when it is acid corrosion from grapefruit / lemon)
  if (b.burnT > 0) {
    const acid = b.acidT > 0;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + Math.sin(b.walk * 14) * 0.15; const g = ctx.createRadialGradient(b.x, b.y, b.r * 0.2, b.x, b.y, b.r * 1.25); g.addColorStop(0, acid ? 'rgba(180,255,80,0.7)' : 'rgba(255,150,40,0.7)'); g.addColorStop(1, acid ? 'rgba(60,190,0,0)' : 'rgba(255,60,0,0)'); ctx.fillStyle = g; ell(ctx, b.x, b.y, b.r * 1.25, b.r * 1.35); ctx.fill(); ctx.restore();
  }
  // v4.0 SLIM HP bar (armored tanks always, others once damaged) + weakness badge above the head
  const cfg = b.cfg;
  const armored = !!(cfg && cfg.armored);
  if (b.hp < b.maxHp || armored) {
    const w = armored ? b.r * 2.3 : b.r * 1.6, h = armored ? 8 : 6, yy = b.y - b.r * 1.36;
    ctx.save();
    rr(ctx, b.x - w / 2 - 2, yy - 2, w + 4, h + 4, 5); fill(ctx, 'rgba(6,12,20,0.9)');
    ctx.strokeStyle = armored ? 'rgba(255,214,120,0.85)' : 'rgba(160,205,240,0.55)'; ctx.lineWidth = 1.5; ctx.stroke();
    const k = Math.max(0, b.hp / b.maxHp);
    const g = ctx.createLinearGradient(b.x - w / 2, 0, b.x + w / 2, 0);
    if (armored) { g.addColorStop(0, '#FFE066'); g.addColorStop(0.6, '#FF9A3D'); g.addColorStop(1, '#FF4D4D'); } else { g.addColorStop(0, '#FF4D6D'); g.addColorStop(1, '#FF9A3D'); }
    if (k > 0.01) { rr(ctx, b.x - w / 2, yy, Math.max(3, w * k), h, 3); ctx.fillStyle = g; ctx.fill(); }
    // armor tick marks (durability segments)
    if (armored) { ctx.fillStyle = 'rgba(0,0,0,0.42)'; for (let i = 1; i < 4; i++) ctx.fillRect(b.x - w / 2 + (w * i) / 4 - 1, yy + 1, 2, h - 2); }
    ctx.restore();
    // weakness badge floats above the bar (replaces the old ELITE tag)
    if (cfg && cfg.weak) drawAffBadge(ctx, b.x, yy - 17, 14, cfg.weak, { glow: false });
  } else if (cfg && cfg.weak) {
    // undamaged basic bug: badge only
    drawAffBadge(ctx, b.x, b.y - b.r * 1.36 - 12, 12, cfg.weak, {});
  }
  // elite golden sparkle for un-badged elites (kept subtle)
  if (cfg && cfg.elite && !cfg.weak) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75;
    ctx.font = '900 15px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFE066'; ctx.strokeStyle = '#1A0E0A'; ctx.lineWidth = 4;
    ctx.strokeText('ELITE', b.x, b.y - b.r * 1.36 - 3); ctx.fillText('ELITE', b.x, b.y - b.r * 1.36 - 3); ctx.restore();
  }
}
