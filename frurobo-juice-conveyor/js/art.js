// ============================================================================
//  art.js — factory background (prerendered), juice core, squad heroes, gates,
//           weapon slot icons, HUD, IDLE OVERDRIVE overlay
// ============================================================================
import { W, BELT_X0, LANE_W, LANES, laneCenter, COLORS, WEAPONS, SQUAD_ROSTER, OD, UPGRADES } from './config.js';
import { clamp, lerp, fmt, loc, t as tr } from './engine.js';

const TAU = Math.PI * 2;
export function rrPath(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
function ell(ctx, x, y, rx, ry, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); }
function lin(ctx, x0, y0, x1, y1, stops) { const g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }
function rad(ctx, x, y, r0, r1, stops) { const g = ctx.createRadialGradient(x, y, r0, x, y, r1); stops.forEach(([o, c]) => g.addColorStop(o, c)); return g; }

function rivet(ctx, x, y, r = 3.5, c = 'rgba(220,240,255,0.35)') { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(x + r * 0.3, y + r * 0.35, r * 0.6, 0, TAU); ctx.fill(); }

function hazardStrip(ctx, x, y, w, h, step = 18, c1 = '#FFC53D', c2 = '#15191F') {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = c2; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = c1;
  for (let i = -h; i < w + h; i += step * 2) { ctx.beginPath(); ctx.moveTo(x + i, y + h); ctx.lineTo(x + i + step, y + h); ctx.lineTo(x + i + step + h, y); ctx.lineTo(x + i + h, y); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
}

function metalPanel(ctx, x, y, w, h, c1, c2, c3) {
  ctx.fillStyle = lin(ctx, x, y, x, y + h, [[0, c1], [0.5, c2], [1, c3]]); rrPath(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = 'rgba(190,230,255,0.18)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 6, y + 4); ctx.lineTo(x + w - 6, y + 4); ctx.stroke();
}

// ---------------------------------------------------------------------------
//  Glass juice tank (static part baked into background)
// ---------------------------------------------------------------------------
function drawTank(ctx, cx, top, w, h, kind) {
  const x = cx - w / 2;
  // soft cast shadow on the wall behind the tank
  ctx.save();
  const shg = ctx.createRadialGradient(cx + 12, top + h * 0.53, w * 0.22, cx + 12, top + h * 0.53, h * 0.62);
  shg.addColorStop(0, 'rgba(0,0,0,0.62)'); shg.addColorStop(0.65, 'rgba(0,0,0,0.35)'); shg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = shg; ctx.fillRect(x - 30, top - 34, w + 72, h + 78);
  ctx.restore();
  const juice = kind === 'citrus'
    ? lin(ctx, 0, top, 0, top + h, [[0, '#FFF6C0'], [0.3, '#FFD24A'], [0.72, '#FF8A1F'], [1, '#B8430A']])
    : lin(ctx, 0, top, 0, top + h, [[0, '#FFD0DC'], [0.3, '#FF6684'], [0.72, '#DC1F48'], [1, '#7A0A22']]);
  // steel caps (bevel + rivets)
  metalPanel(ctx, x - 6, top - 18, w + 12, 26, '#F2F8FC', '#9AA8B6', '#4A5765');
  metalPanel(ctx, x - 6, top + h - 10, w + 12, 26, '#D4DEE7', '#8A99A8', '#3E4B58');
  ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(x + 4, top - 14, w - 8, 2);
  for (const rx of [x - 1, x + w + 1]) { rivet(ctx, rx, top - 5, 3.2); rivet(ctx, rx, top + h + 3, 3.2); }
  // glass body + juice
  rrPath(ctx, x, top, w, h, 14); ctx.save(); ctx.clip();
  ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [[0, 'rgba(180,230,255,0.20)'], [0.2, 'rgba(255,255,255,0.08)'], [0.8, 'rgba(255,255,255,0.04)'], [1, 'rgba(10,20,30,0.35)']]); ctx.fillRect(x, top, w, h);
  ctx.fillStyle = juice; ctx.fillRect(x + 5, top + 16, w - 10, h - 22);
  // cylindrical volume shading across the glass
  ctx.fillStyle = lin(ctx, x, 0, x + w, 0, [[0, 'rgba(0,0,0,0.34)'], [0.14, 'rgba(255,255,255,0.26)'], [0.3, 'rgba(255,255,255,0.05)'], [0.68, 'rgba(0,0,0,0.04)'], [0.88, 'rgba(0,0,0,0.26)'], [1, 'rgba(0,0,0,0.46)']]); ctx.fillRect(x, top, w, h);
  // bright meniscus line on the juice surface
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.beginPath();
  for (let px = x + 6; px <= x + w - 6; px += 6) { const yy = top + 17 + Math.sin(px * 0.13) * 2.2; if (px === x + 6) ctx.moveTo(px, yy); else ctx.lineTo(px, yy); }
  ctx.stroke();
  // fruit slices floating inside
  const sliceC = kind === 'citrus' ? '#FFF0A8' : '#FFB0BE'; const rind = kind === 'citrus' ? '#FFB02E' : '#FF3D6D';
  const slices = kind === 'citrus' ? [[0.34, 0.27, 0.2], [0.66, 0.54, 0.17], [0.4, 0.78, 0.16]] : [[0.36, 0.29, 0.15], [0.63, 0.52, 0.19], [0.42, 0.8, 0.14]];
  for (const [fx, fy, fr] of slices) {
    const sx = x + w * fx, sy = top + h * fy, sr = w * fr;
    ctx.save(); ctx.globalAlpha = 0.5; ell(ctx, sx + 4, sy + 6, sr * 1.05, sr * 1.05, 0); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
    ell(ctx, sx, sy, sr, sr, 0); ctx.fillStyle = rind; ctx.fill();
    ell(ctx, sx, sy, sr * 0.82, sr * 0.82); ctx.fillStyle = sliceC; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * sr * 0.8, sy + Math.sin(a) * sr * 0.8); ctx.stroke(); }
    ell(ctx, sx - sr * 0.3, sy - sr * 0.32, sr * 0.25, sr * 0.16, -0.5); ctx.fillStyle = 'rgba(255,255,255,0.7)'; ctx.fill();
  }
  // glass highlight streaks (primary + thin core + right rim)
  ctx.fillStyle = lin(ctx, x, 0, x + 26, 0, [[0, 'rgba(255,255,255,0.62)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(x + 6, top + 8, 20, h - 16);
  ctx.fillStyle = 'rgba(255,255,255,0.34)'; ctx.fillRect(x + 12, top + 12, 4, h - 24);
  ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(x + w - 22, top + 14, 5, h - 28);
  // curved corner glint
  ctx.save(); ctx.globalAlpha = 0.6; ell(ctx, x + w * 0.36, top + 36, w * 0.22, 9, -0.45); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(); ctx.restore();
  // bottom inner shadow
  ctx.fillStyle = lin(ctx, 0, top + h - 56, 0, top + h, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.5)']]); ctx.fillRect(x, top + h - 56, w, 56);
  ctx.restore();
  rrPath(ctx, x, top, w, h, 14); ctx.strokeStyle = 'rgba(8,14,22,0.9)'; ctx.lineWidth = 5; ctx.stroke();
  rrPath(ctx, x + 2, top + 2, w - 4, h - 4, 12); ctx.strokeStyle = 'rgba(200,240,255,0.55)'; ctx.lineWidth = 2.5; ctx.stroke();
  // metal band rings around the tank
  for (let i = 0; i < 4; i++) {
    const ry = top + 20 + i * (h - 40) / 3 - 6;
    ctx.fillStyle = 'rgba(10,16,24,0.8)'; ctx.fillRect(x - 5, ry, w + 10, 7);
    ctx.fillStyle = 'rgba(190,225,250,0.45)'; ctx.fillRect(x - 5, ry, w + 10, 2);
  }
}

// ---------------------------------------------------------------------------
//  Background prerender
// ---------------------------------------------------------------------------
export function renderBackground(L) {
  const c = document.createElement('canvas'); c.width = W; c.height = L.H; const ctx = c.getContext('2d');
  const H = L.H, beltTop = L.beltTop, defLine = L.defLine, bx0 = L.beltX0, bx1 = L.beltX1;
  // base wall
  ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#0A1622'], [0.3, '#122A3D'], [0.62, '#0F2334'], [1, '#070E17']]); ctx.fillRect(0, 0, W, H);
  // subtle wall light shafts
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const gx = 130 + i * 260; const g = ctx.createLinearGradient(gx, 0, gx + 120, beltTop + 400); g.addColorStop(0, 'rgba(90,170,220,0.10)'); g.addColorStop(1, 'rgba(90,170,220,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(gx - 30, 0); ctx.lineTo(gx + 60, 0); ctx.lineTo(gx + 210, beltTop + 500); ctx.lineTo(gx + 40, beltTop + 500); ctx.closePath(); ctx.fill(); }
  ctx.restore();

  // wall panels (sides)
  for (let y = 0; y < defLine + 200; y += 190) {
    for (const [px, pw] of [[0, 112], [968, 112]]) {
      ctx.fillStyle = 'rgba(255,255,255,0.022)'; rrPath(ctx, px + 4, y + 6, pw - 8, 176, 8); ctx.fill();
      ctx.strokeStyle = 'rgba(140,190,220,0.08)'; ctx.lineWidth = 2; ctx.stroke();
      rivet(ctx, px + 14, y + 18); rivet(ctx, px + pw - 14, y + 18); rivet(ctx, px + 14, y + 170); rivet(ctx, px + pw - 14, y + 170);
    }
  }

  // side pipes (juice) running along outer edges into the core
  for (const side of [-1, 1]) {
    const px = side < 0 ? 8 : W - 32;
    ctx.fillStyle = lin(ctx, px, 0, px + 24, 0, [[0, '#8A3A06'], [0.3, '#FFC53D'], [0.5, '#FFF3A8'], [0.7, '#FF8A1F'], [1, '#6E2C04']]);
    rrPath(ctx, px, 0, 24, H, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2.5; rrPath(ctx, px, 0, 24, H, 10); ctx.stroke();
    for (let y = 80; y < H; y += 260) { metalPanel(ctx, px - 5, y, 34, 22, '#D9E2EA', '#8A99A8', '#3E4B58'); }
  }

  // ---- glass juice tanks on both sides
  const tankW = 92, tankH = Math.min(300, Math.max(210, L.beltLen * 0.24));
  const t1 = { cx: 58, top: beltTop + L.beltLen * 0.16, w: tankW, h: tankH, kind: 'citrus' };
  const t2 = { cx: W - 58, top: beltTop + L.beltLen * 0.30, w: tankW, h: tankH, kind: 'berry' };
  L.tanks = [t1, t2];
  // pipes connecting tanks to rail
  for (const [tk, side] of [[t1, -1], [t2, 1]]) {
    const py = tk.top + tk.h * 0.5;
    for (const yy of [tk.top + tk.h * 0.22, tk.top + tk.h * 0.74]) {
      const x0 = side < 0 ? tk.cx + tk.w / 2 : 112, wdt = 38;
      ctx.fillStyle = lin(ctx, 0, yy - 10, 0, yy + 10, [[0, '#FFE08A'], [0.4, '#FF9A2E'], [0.75, '#C2560A'], [1, '#6E2C04']]);
      rrPath(ctx, side < 0 ? x0 : 930 - wdt + 12, yy, wdt, 18, 6); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2.5; ctx.stroke();
    }
    drawTank(ctx, tk.cx, tk.top, tk.w, tk.h, tk.kind);
  }
  // warning lamps
  L.lamps = [{ x: 48, y: beltTop + L.beltLen * 0.16 - 46, c: '#FF4D4D' }, { x: W - 48, y: beltTop + L.beltLen * 0.30 - 46, c: '#FFC53D' }, { x: 40, y: defLine - 90, c: '#FF4D4D' }, { x: W - 40, y: defLine - 150, c: '#FF4D4D' }];
  for (const lp of L.lamps) { metalPanel(ctx, lp.x - 18, lp.y - 4, 36, 20, '#C9D4DE', '#6E7C8A', '#2B3642'); ell(ctx, lp.x, lp.y - 6, 12, 12); ctx.fillStyle = lp.c; ctx.fill(); ell(ctx, lp.x - 4, lp.y - 10, 4, 4); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fill(); }

  // vertical neon signs
  ctx.save(); ctx.translate(1014, beltTop + 54); ctx.rotate(Math.PI / 2); ctx.font = '900 40px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#7DF0FF'; ctx.shadowColor = '#35C8FF'; ctx.shadowBlur = 22; ctx.fillText('JUICE', 0, 0); ctx.shadowBlur = 6; ctx.fillStyle = '#E8FCFF'; ctx.fillText('JUICE', 0, 0); ctx.restore();
  ctx.save(); ctx.translate(66, beltTop + L.beltLen * 0.52); ctx.rotate(-Math.PI / 2); ctx.font = '900 34px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFD45E'; ctx.shadowColor = '#FF8A1F'; ctx.shadowBlur = 20; ctx.fillText('LINE 7', 0, 0); ctx.shadowBlur = 5; ctx.fillStyle = '#FFF6D0'; ctx.fillText('LINE 7', 0, 0); ctx.restore();

  // ---- top area / spawn hatch
  ctx.fillStyle = lin(ctx, 0, 0, 0, beltTop, [[0, '#0B1826'], [0.6, '#16324A'], [1, '#1D3E58']]); ctx.fillRect(0, 0, W, beltTop + 30);
  // hatch frame
  metalPanel(ctx, bx0 - 24, 212, bx1 - bx0 + 48, beltTop - 212 + 14, '#506072', '#2B3948', '#131C27');
  for (let i = 0; i < LANES; i++) {
    const cx = laneCenter(i), hw0 = 62, hw1 = 84, y0 = 232, y1 = beltTop + 6;
    ctx.beginPath(); ctx.moveTo(cx - hw0, y0); ctx.lineTo(cx + hw0, y0); ctx.lineTo(cx + hw1, y1); ctx.lineTo(cx - hw1, y1); ctx.closePath();
    ctx.fillStyle = lin(ctx, 0, y0, 0, y1, [[0, '#03070C'], [0.6, '#0A1620'], [1, '#1A3548']]); ctx.fill();
    ctx.save(); ctx.clip(); ctx.fillStyle = rad(ctx, cx, y1, 10, 110, [[0, 'rgba(255,150,60,0.55)'], [1, 'rgba(255,120,30,0)']]); ctx.fillRect(cx - 90, y0, 180, y1 - y0 + 2); ctx.restore();
    ctx.strokeStyle = '#FFC53D'; ctx.lineWidth = 5; ctx.stroke(); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.stroke();
    // teeth of the hatch
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(cx + k * 26 - 12, y0); ctx.lineTo(cx + k * 26, y0 + 18); ctx.lineTo(cx + k * 26 + 12, y0); ctx.closePath(); ctx.fillStyle = '#7E8C9A'; ctx.fill(); ctx.strokeStyle = '#0A0F15'; ctx.lineWidth = 2; ctx.stroke(); }
  }
  // hazard strips over hatch top
  hazardStrip(ctx, bx0 - 24, 202, bx1 - bx0 + 48, 16, 16);

  // ---- conveyor belt surface
  ctx.fillStyle = lin(ctx, 0, beltTop, 0, defLine, [[0, '#0B141C'], [0.08, '#1C2A39'], [0.5, '#22313F'], [0.92, '#17232F'], [1, '#0B121A']]); ctx.fillRect(bx0, beltTop, bx1 - bx0, defLine - beltTop);
  ctx.save(); ctx.beginPath(); ctx.rect(bx0, beltTop, bx1 - bx0, defLine - beltTop); ctx.clip();
  // metal rollers — horizontal cylinders with specular highlights, end caps & butt joints
  const rollerGap = 84, rollerH = 30;
  for (let y = beltTop + 4; y < defLine; y += rollerGap) {
    // groove shadow under the roller
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(bx0, y + rollerH, bx1 - bx0, 10);
    // cylinder body
    ctx.fillStyle = lin(ctx, 0, y, 0, y + rollerH, [[0, '#5F7488'], [0.16, '#8FA4B8'], [0.38, '#4C6074'], [0.68, '#2A3949'], [1, '#101922']]);
    rrPath(ctx, bx0 + 2, y, bx1 - bx0 - 4, rollerH, rollerH / 2); ctx.fill();
    // top edge highlight + bottom rim dark
    ctx.fillStyle = 'rgba(225,245,255,0.32)'; ctx.fillRect(bx0 + 30, y + 3.5, bx1 - bx0 - 60, 2.5);
    ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(bx0 + 30, y + rollerH - 5, bx1 - bx0 - 60, 3);
    // specular blobs near the ends and lane centres
    for (let i = 0; i < LANES; i++) {
      const cx = laneCenter(i);
      const g = ctx.createLinearGradient(cx - LANE_W * 0.5, 0, cx + LANE_W * 0.5, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.3, 'rgba(230,246,255,0.22)'); g.addColorStop(0.42, 'rgba(255,255,255,0.05)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(cx - LANE_W * 0.5, y + 5, LANE_W, rollerH - 10);
    }
    // end caps (bearing hubs)
    for (const ex of [bx0 + 16, bx1 - 16]) {
      ell(ctx, ex, y + rollerH / 2, 9, 9); ctx.fillStyle = '#1A2530'; ctx.fill(); ctx.strokeStyle = 'rgba(190,220,245,0.6)'; ctx.lineWidth = 2; ctx.stroke();
      ell(ctx, ex, y + rollerH / 2, 3.5, 3.5); ctx.fillStyle = '#FFC53D'; ctx.fill();
    }
  }
  // longitudinal sheen
  ctx.fillStyle = lin(ctx, bx0, 0, bx1, 0, [[0, 'rgba(0,0,0,0.42)'], [0.1, 'rgba(255,255,255,0.03)'], [0.5, 'rgba(255,255,255,0.06)'], [0.9, 'rgba(255,255,255,0.03)'], [1, 'rgba(0,0,0,0.42)']]); ctx.fillRect(bx0, beltTop, bx1 - bx0, defLine - beltTop);
  // hatch drop shadow onto the belt top
  ctx.fillStyle = lin(ctx, 0, beltTop, 0, beltTop + 70, [[0, 'rgba(0,0,0,0.72)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(bx0, beltTop, bx1 - bx0, 70);
  ctx.restore();
  // lane dividers (raised metal strips with highlight)
  for (let i = 1; i < LANES; i++) {
    const x = bx0 + i * LANE_W;
    ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(x - 5, beltTop, 10, defLine - beltTop);
    ctx.fillStyle = lin(ctx, x - 3, 0, x + 3, 0, [[0, '#4B5D70'], [0.45, '#B8CAD9'], [1, '#25313D']]); ctx.fillRect(x - 3, beltTop, 6, defLine - beltTop);
  }
  // belt edges glow
  ctx.fillStyle = lin(ctx, bx0, 0, bx0 + 44, 0, [[0, 'rgba(0,0,0,0.6)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(bx0, beltTop, 44, defLine - beltTop);
  ctx.fillStyle = lin(ctx, bx1 - 44, 0, bx1, 0, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.6)']]); ctx.fillRect(bx1 - 44, beltTop, 44, defLine - beltTop);

  // ---- side rails (stainless + hazard)
  for (const side of [-1, 1]) {
    const rx = side < 0 ? 112 : 930;
    ctx.fillStyle = lin(ctx, rx, 0, rx + 38, 0, side < 0 ? [[0, '#E8F1F8'], [0.25, '#9FB0BF'], [0.6, '#5D6C7B'], [1, '#2A343F']] : [[0, '#2A343F'], [0.4, '#5D6C7B'], [0.75, '#9FB0BF'], [1, '#E8F1F8']]);
    ctx.fillRect(rx, beltTop - 8, 38, defLine - beltTop + 8);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(side < 0 ? rx + 4 : rx + 34, beltTop - 8, 3, defLine - beltTop + 8);
    for (let y = beltTop + 30; y < defLine; y += 150) { rivet(ctx, rx + 19, y, 5); }
    const hx = side < 0 ? 134 : 930; hazardStrip(ctx, hx, beltTop, 16, defLine - beltTop, 14);
  }

  // defense line marker (static part)
  ctx.save();
  ctx.fillStyle = lin(ctx, bx0, defLine - 12, bx0, defLine + 4, [[0, 'rgba(53,200,255,0)'], [0.7, 'rgba(53,200,255,0.55)'], [1, 'rgba(53,200,255,0.9)']]); ctx.fillRect(bx0, defLine - 12, bx1 - bx0, 16);
  ctx.fillStyle = '#BFF3FF'; ctx.fillRect(bx0, defLine - 2, bx1 - bx0, 4);
  ctx.restore();

  // ---- defense platform deck
  const pt = defLine, ph = 200;
  ctx.fillStyle = lin(ctx, 0, pt, 0, pt + ph, [[0, '#3E4E60'], [0.12, '#2C3A4A'], [0.7, '#1A2532'], [1, '#101820']]); ctx.fillRect(0, pt, W, ph);
  ctx.save(); ctx.beginPath(); ctx.rect(0, pt, W, ph); ctx.clip();
  ctx.strokeStyle = 'rgba(190,230,255,0.06)'; ctx.lineWidth = 3;
  for (let y = pt + 20; y < pt + ph; y += 34) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.fillStyle = 'rgba(160,210,240,0.08)';
  for (let y = pt + 26; y < pt + ph - 10; y += 34) for (let x = (y / 34) % 2 ? 24 : 44; x < W; x += 54) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillRect(-5, -5, 10, 10); ctx.restore(); }
  ctx.restore();
  hazardStrip(ctx, 0, pt, W, 14, 16);
  // front lip
  ctx.fillStyle = lin(ctx, 0, pt + ph - 16, 0, pt + ph, [[0, 'rgba(0,0,0,0)'], [0.5, '#42301A'], [1, '#0C1118']]); ctx.fillRect(0, pt + ph - 16, W, 16);
  ctx.fillStyle = '#FFC53D'; ctx.fillRect(0, pt + ph - 2, W, 4);
  // guard rails
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 14 : W - 64;
    ctx.fillStyle = lin(ctx, x0, 0, x0 + 50, 0, [[0, '#FFE9A3'], [0.4, '#FFC53D'], [1, '#8A5208']]);
    rrPath(ctx, x0, pt + 8, 50, 12, 6); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2.5; ctx.stroke();
    for (let k = 0; k < 2; k++) { const px = x0 + 8 + k * 26; ctx.fillStyle = lin(ctx, px, 0, px + 12, 0, [[0, '#FFF3C0'], [1, '#B97310']]); rrPath(ctx, px, pt - 40, 12, 60, 5); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2; ctx.stroke(); }
  }

  // ---- core chamber + bottom panel
  if (!L.optionalCoreOff) {
    const ct = L.coreTop;
    ctx.fillStyle = lin(ctx, 0, ct - 10, 0, H, [[0, '#0D1824'], [0.6, '#0A121C'], [1, '#060B12']]); ctx.fillRect(0, ct - 10, W, H - ct + 10);
    // platform drop shadow falling onto the core chamber
    ctx.fillStyle = lin(ctx, 0, ct - 10, 0, ct + 40, [[0, 'rgba(0,0,0,0.78)'], [1, 'rgba(0,0,0,0)']]); ctx.fillRect(0, ct - 10, W, 50);
    // chamber pipes to core
    for (const side of [-1, 1]) {
      const px = side < 0 ? 100 : 900;
      ctx.fillStyle = lin(ctx, 0, ct + 40, 0, ct + 66, [[0, '#FFE08A'], [0.4, '#FF9A2E'], [0.75, '#C2560A'], [1, '#6E2C04']]);
      rrPath(ctx, px, ct + 36, 80, 26, 8); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.6)'; ctx.lineWidth = 2.5; ctx.stroke();
      metalPanel(ctx, px + 26, ct + 30, 22, 38, '#D9E2EA', '#8A99A8', '#3E4B58');
    }
    // bottom weapon-slot bar
    const sy = L.slotsY - 10;
    ctx.fillStyle = lin(ctx, 0, sy, 0, H, [[0, '#3A4A5C'], [0.16, '#1D2A38'], [1, '#0A1119']]); rrPath(ctx, 0, sy, W, H - sy + 12, 26); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = lin(ctx, 0, sy, W, sy, [[0, 'rgba(53,200,255,0)'], [0.5, 'rgba(120,220,255,0.65)'], [1, 'rgba(53,200,255,0)']]); ctx.fillRect(0, sy, W, 3);
  }
  return c;
}

// animated parts of the background: bubbles, lamp pulses, belt chevrons
export function drawBgAnim(ctx, L, t, scroll) {
  // bubbles + glass sheen in tanks
  for (const tk of L.tanks) {
    ctx.save(); ctx.beginPath(); ctx.rect(tk.cx - tk.w / 2 + 6, tk.top + 16, tk.w - 12, tk.h - 22); ctx.clip();
    for (let i = 0; i < 20; i++) {
      const seed = i * 97.13 + (tk.kind === 'citrus' ? 0 : 500);
      const spd = 22 + (seed % 34); const range = tk.h - 26;
      const by = tk.top + tk.h - 6 - (((t * spd + seed * 3.1) % range + range) % range);
      const bx = tk.cx - tk.w / 2 + 14 + ((seed * 7.3) % (tk.w - 28)) + Math.sin(t * 1.7 + seed) * 4;
      const br = 2.2 + (seed % 5) * 0.95;
      // glassy bubble ring + inner highlight
      ctx.globalAlpha = 0.55; ell(ctx, bx, by, br, br); ctx.fillStyle = 'rgba(255,255,255,0.26)'; ctx.fill();
      ctx.globalAlpha = 0.9; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 1.4; ctx.stroke();
      ctx.globalAlpha = 0.95; ell(ctx, bx - br * 0.3, by - br * 0.32, br * 0.34, br * 0.34); ctx.fillStyle = '#fff'; ctx.fill();
    }
    // moving diagonal glass sheen sweeping up the tank
    const sweep = tk.top + tk.h - (((t * 120 + (tk.kind === 'citrus' ? 0 : tk.h * 0.6)) % (tk.h + 160)));
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16;
    ctx.fillStyle = lin(ctx, 0, sweep - 34, 0, sweep + 34, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.95)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(tk.cx - tk.w / 2 + 6, sweep - 34, tk.w - 12, 68);
    ctx.restore();
  }
  // belt gloss band sliding down with the conveyor
  if (L.mode !== 'title') {
    const band = L.beltTop + (((scroll * 0.85) % (L.beltLen + 260)) - 130);
    ctx.save(); ctx.beginPath(); ctx.rect(L.beltX0, L.beltTop, L.beltX1 - L.beltX0, L.defLine - L.beltTop); ctx.clip();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.1;
    ctx.fillStyle = lin(ctx, 0, band - 90, 0, band + 90, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(210,240,255,0.9)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(L.beltX0, band - 90, L.beltX1 - L.beltX0, 180);
    ctx.restore();
  }
  // lamp pulses
  if (L.lamps) for (let i = 0; i < L.lamps.length; i++) {
    const lp = L.lamps[i]; const bl = 0.45 + 0.55 * Math.abs(Math.sin(t * 3 + i * 1.7));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 * bl; ctx.fillStyle = lp.c;
    ctx.beginPath(); ctx.arc(lp.x, lp.y - 6, 34, 0, TAU); ctx.fill(); ctx.restore();
  }
  // belt chevrons (scrolling arrows)
  const bx0 = L.beltX0, bx1 = L.beltX1; const gap = 190;
  ctx.save(); ctx.beginPath(); ctx.rect(bx0, L.beltTop, bx1 - bx0, L.defLine - L.beltTop); ctx.clip();
  for (let i = 0; i < LANES; i++) {
    const cx = laneCenter(i);
    let y = L.beltTop + ((scroll % gap) + gap) % gap;
    for (; y < L.defLine + 40; y += gap) {
      const fade = clamp((y - L.beltTop) / 90, 0, 1) * clamp((L.defLine - y) / 90, 0, 1);
      ctx.globalAlpha = 0.20 * fade;
      ctx.beginPath(); ctx.moveTo(cx - 40, y); ctx.lineTo(cx, y + 26); ctx.lineTo(cx + 40, y); ctx.lineTo(cx + 40, y + 14); ctx.lineTo(cx, y + 40); ctx.lineTo(cx - 40, y + 14); ctx.closePath(); ctx.fillStyle = '#FFD45E'; ctx.fill();
    }
  }
  ctx.restore();
  // defense line pulse + soft contact shadow under the platform edge
  ctx.save(); ctx.fillStyle = lin(ctx, 0, L.defLine - 4, 0, L.defLine + 26, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0.55)']]); ctx.fillRect(L.beltX0, L.defLine - 4, L.beltX1 - L.beltX0, 30); ctx.restore();
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + Math.sin(t * 4) * 0.12;
  ctx.fillStyle = lin(ctx, 0, L.defLine - 26, 0, L.defLine + 2, [[0, 'rgba(53,200,255,0)'], [1, 'rgba(53,200,255,0.8)']]); ctx.fillRect(bx0, L.defLine - 26, bx1 - bx0, 28);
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
  metalPanel(ctx, x - 26, top - 10, w + 52, h + 22, '#4C5C6E', '#243241', '#0D1620');
  // glass cylinder
  rrPath(ctx, x, top + 6, w, h - 8, 20); ctx.save(); ctx.clip();
  ctx.fillStyle = lin(ctx, 0, top, 0, bot, [[0, '#1A2A3A'], [1, '#0A121C']]); ctx.fillRect(x, top, w, h);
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
  // faceted core sphere
  const og = rad(ctx, ox - 18, oy - 18, 4, 74, [[0, '#FFFFFF'], [0.3, '#FFE066'], [0.7, '#FF8A1F'], [1, '#B83A06']]);
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * 0.3; ctx.lineTo(ox + Math.cos(a) * 62, oy + Math.sin(a) * 62); } ctx.closePath(); ctx.fillStyle = og; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + t * 0.3; ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + Math.cos(a) * 60, oy + Math.sin(a) * 60); ctx.stroke(); }
  // bubbles
  for (let i = 0; i < 9; i++) { const bx = x + 30 + ((i * 73.7) % (w - 60)); const byy = bot - (((t * (40 + i * 7) + i * 61) % (h - 16))); const br = 3 + (i % 4) * 1.5; ctx.globalAlpha = 0.7; ell(ctx, bx, byy, br, br); ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fill(); }
  // glass highlight
  ctx.fillStyle = lin(ctx, x, 0, x + 40, 0, [[0, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(x + 8, top + 10, 36, h - 20);
  ctx.restore();
  rrPath(ctx, x, top + 6, w, h - 8, 20); ctx.strokeStyle = 'rgba(8,14,22,0.9)'; ctx.lineWidth = 6; ctx.stroke();
  rrPath(ctx, x + 3, top + 9, w - 6, h - 14, 17); ctx.strokeStyle = 'rgba(190,235,255,0.4)'; ctx.lineWidth = 2.5; ctx.stroke();
  // damage flash
  if (g.coreFlash > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(0.8, g.coreFlash * 3); ctx.fillStyle = '#FF3D3D'; rrPath(ctx, x, top + 6, w, h - 8, 20); ctx.fill(); ctx.restore(); }

  // HP bar above core tank
  const bw = 620, bh = 34, bx = cx - bw / 2, by = L.coreTop - 46;
  rrPath(ctx, bx - 6, by - 6, bw + 12, bh + 12, 20); ctx.fillStyle = 'rgba(6,12,20,0.88)'; ctx.fill(); ctx.strokeStyle = 'rgba(120,180,220,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  const col = hpK > 0.6 ? ['#B6FF8A', '#39C95B', '#1C8A3C'] : hpK > 0.3 ? ['#FFF3A0', '#FFC53D', '#D07A0A'] : ['#FFB0B0', '#FF4D4D', '#A8102A'];
  rrPath(ctx, bx, by, Math.max(12, bw * hpK), bh, 14); ctx.fillStyle = lin(ctx, 0, by, 0, by + bh, [[0, col[0]], [0.45, col[1]], [1, col[2]]]); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; rrPath(ctx, bx + 4, by + 3, Math.max(4, bw * hpK - 8), 8, 5); ctx.fill();
  ctx.font = '900 22px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#08101A';
  ctx.strokeText(`CORE  ${Math.ceil(g.coreHP)} / ${g.coreMaxHP}`, cx, by + bh / 2 + 1); ctx.fillStyle = '#FFFFFF'; ctx.fillText(`CORE  ${Math.ceil(g.coreHP)} / ${g.coreMaxHP}`, cx, by + bh / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

// ---------------------------------------------------------------------------
//  SQUAD HEROES
// ---------------------------------------------------------------------------
export const heroImages = {};
export function loadHeroImages() {
  return Promise.all(SQUAD_ROSTER.map((h) => new Promise((res) => {
    const im = new Image(); im.onload = () => { heroImages[h.id] = im; res(); }; im.onerror = () => res(); im.src = h.img;
  })));
}

// Every unit in the squad is the SAME selected robot (a cloned formation).
export function squadLayout(count, hero) {
  const units = [];
  const h = hero || SQUAD_ROSTER[0];
  for (let i = 0; i < count; i++) {
    if (count <= 4) {
      const sp = count === 1 ? 0 : count === 2 ? 116 : 100;
      units.push({ hero: h, dx: (i - (count - 1) / 2) * sp, dy: count === 1 ? 0 : (i % 2) * 6, size: count === 1 ? 140 : 124, row: 0, i });
    } else {
      const perRow = Math.ceil(count / 2); const row = i < perRow ? 0 : 1; const col = row === 0 ? i : i - perRow;
      const cols = row === 0 ? perRow : count - perRow;
      units.push({ hero: h, dx: (col - (cols - 1) / 2) * 96, dy: row === 0 ? 16 : -60, size: row === 0 ? 92 : 78, row, i });
    }
  }
  return units;
}

export function drawSquad(ctx, g, L, t) {
  const sq = g.squad; const px = sq.x, py = L.platY;
  // platform glow under squad
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const gl = ctx.createRadialGradient(px, py + 10, 10, px, py + 10, 190); gl.addColorStop(0, g.od.active ? 'rgba(255,200,60,0.5)' : 'rgba(80,220,255,0.28)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = gl; ell(ctx, px, py + 10, 190, 70); ctx.fill(); ctx.restore();

  // back row first
  const order = [...sq.units].sort((a, b) => b.row - a.row);
  for (const u of order) {
    const bob = Math.sin(t * 4 + u.i * 0.9) * 3.2;
    const jump = g.od.active ? Math.abs(Math.sin(t * 5 + u.i * 1.3)) * 14 : 0;
    const ux = px + u.dx, uy = py + u.dy + bob - jump;
    const img = heroImages[u.hero.id];
    const sz = u.size;
    // shadow
    ctx.save(); ctx.globalAlpha = 0.45; ell(ctx, ux, py + u.dy + sz * 0.44, sz * 0.34, sz * 0.1); ctx.fillStyle = '#000'; ctx.fill(); ctx.restore();
    // golden overdrive aura
    if (g.od.active) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const ag = ctx.createRadialGradient(ux, uy, 6, ux, uy, sz * 0.72); ag.addColorStop(0, 'rgba(255,225,120,0.38)'); ag.addColorStop(0.6, 'rgba(255,170,40,0.16)'); ag.addColorStop(1, 'rgba(255,170,40,0)');
      ctx.fillStyle = ag; ell(ctx, ux, uy, sz * 0.72, sz * 0.78); ctx.fill();
      ctx.strokeStyle = `rgba(255,233,163,${0.35 + Math.sin(t * 8 + u.i) * 0.18})`; ctx.lineWidth = 3; ell(ctx, ux, uy, sz * 0.54, sz * 0.6); ctx.stroke();
      ctx.restore();
    }
    // recoil lean
    const lean = clamp(-sq.vx * 0.00045, -0.16, 0.16);
    ctx.save(); ctx.translate(ux, uy); ctx.rotate(lean + Math.sin(t * 2 + u.i) * 0.02);
    if (img && img.complete && img.naturalWidth) {
      const ratio = img.naturalWidth / img.naturalHeight; const dw = sz * ratio * 0.92, dh = sz;
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    } else {
      ell(ctx, 0, 0, sz * 0.36, sz * 0.36); ctx.fillStyle = u.hero.color; ctx.fill();
    }
    ctx.restore();
    // muzzle flash when firing
    const mf = (u.flash || 0);
    if (mf > 0) {
      const fx = ux + (u.dx >= 0 ? 1 : -1) * 6 + (u.i % 2 ? 14 : -14), fy = uy - sz * 0.42;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, mf * 6);
      const fg = ctx.createRadialGradient(fx, fy, 2, fx, fy, 42); fg.addColorStop(0, '#FFFFFF'); fg.addColorStop(0.3, g.od.active ? '#FFE066' : '#7FE9FF'); fg.addColorStop(1, 'rgba(80,200,255,0)');
      ctx.fillStyle = fg; ell(ctx, fx, fy, 42, 42); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(fx - 5, fy); ctx.lineTo(fx, fy - 26); ctx.lineTo(fx + 5, fy); ctx.lineTo(fx, fy + 8); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
  }
  // weapon-fired timer decay for flash
  for (const u of sq.units) if (u.flash > 0) u.flash -= 0.016 * 3.2;

  // OVERDRIVE countdown ring around squad
  if (g.od.active) {
    const cx = px, cy = py - 52, R = 150; const k = clamp(g.od.t / g.od.dur, 0, 1);
    ctx.save();
    ctx.lineWidth = 14; ctx.strokeStyle = 'rgba(8,14,22,0.65)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255,233,163,0.35)'; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
    const rg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); rg.addColorStop(0, '#FFF7C0'); rg.addColorStop(0.5, '#FFC53D'); rg.addColorStop(1, '#39FF88');
    ctx.strokeStyle = rg; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + TAU * k); ctx.stroke();
    // ticks
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU - Math.PI / 2; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * (R - 26), cy + Math.sin(a) * (R - 26)); ctx.lineTo(cx + Math.cos(a) * (R - 18), cy + Math.sin(a) * (R - 18)); ctx.stroke(); }
    // AUTO badge
    const bx = cx, by = cy - R - 30;
    rrPath(ctx, bx - 76, by - 22, 152, 44, 22); ctx.fillStyle = 'rgba(10,20,30,0.9)'; ctx.fill(); ctx.strokeStyle = '#39FF88'; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = '900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#39FF88'; ctx.fillText(`AUTO ▶ ${Math.ceil(g.od.t)}`, bx, by + 1); ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
//  IN-GAME HERO BADGE — selected robot icon + passive badge (bottom-left)
// ---------------------------------------------------------------------------
export function drawHeroBadge(ctx, L, g, t) {
  if (L.mode === 'title' || !g.hero) return;
  const h = g.hero;
  const x = 12, y = L.H - 106, w = 392, hh = 96;
  ctx.save();
  // plate
  rrPath(ctx, x, y, w, hh, 22); ctx.fillStyle = lin(ctx, 0, y, 0, y + hh, [[0, 'rgba(46,80,112,0.92)'], [0.5, 'rgba(20,40,60,0.94)'], [1, 'rgba(8,18,30,0.96)']]); ctx.fill();
  ctx.strokeStyle = h.color; ctx.lineWidth = 3.5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 1.5; rrPath(ctx, x + 4, y + 4, w - 8, hh - 8, 18); ctx.stroke();
  // portrait
  const cx = x + 54, cy = y + hh / 2;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 36, 0, TAU); ctx.clip();
  ctx.fillStyle = rad(ctx, cx, cy - 8, 2, 40, [[0, 'rgba(120,170,210,0.6)'], [1, 'rgba(8,16,26,0.95)']]); ctx.fillRect(cx - 38, cy - 38, 76, 76);
  const img = heroImages[h.id];
  if (img && img.complete && img.naturalWidth) ctx.drawImage(img, cx - 32, cy - 32, 64, 64);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, 36, 0, TAU); ctx.strokeStyle = h.color; ctx.lineWidth = 4.5; ctx.stroke();
  // name
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = '900 29px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif';
  ctx.lineWidth = 6; ctx.strokeStyle = '#08101A'; ctx.fillStyle = '#FFFFFF';
  const nm = loc(h.name).toUpperCase();
  ctx.strokeText(nm, x + 104, y + 29); ctx.fillText(nm, x + 104, y + 29);
  // passive badge pill
  const badge = '✦ ' + loc(h.badge);
  const maxW = w - 116;
  let fs = 22; ctx.font = `900 ${fs}px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif`;
  let tw = ctx.measureText(badge).width;
  while (tw > maxW - 26 && fs > 12) { fs -= 1; ctx.font = `900 ${fs}px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif`; tw = ctx.measureText(badge).width; }
  const pw = Math.min(maxW, tw + 26);
  rrPath(ctx, x + 102, y + 48, pw, 36, 18); ctx.fillStyle = 'rgba(255,197,61,0.18)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,214,120,0.9)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#FFE9A3'; ctx.fillText(badge, x + 115, y + 67);
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  GATES (hologram barriers)
// ---------------------------------------------------------------------------
const GATE_STYLE = {
  x2: { c: '#39FF88', c2: '#0B6B3A', label: '×2', sub: 'SQUAD' },
  weapon: { c: '#35C8FF', c2: '#0B3F66', label: 'WEAPON', sub: 'BOX' },
  evolve: { c: '#FFC53D', c2: '#5A2A9A', label: 'EVOLVE', sub: 'POWER UP' },
  trap: { c: '#FF4D4D', c2: '#6B0B12', label: 'TRAP', sub: 'SHOCK' },
};

function gateIcon(ctx, type, x, y, s, col) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 5; ctx.lineJoin = 'round';
  if (type === 'weapon') {
    // crate
    rrPath(ctx, -s, -s, s * 2, s * 2, 8); ctx.fillStyle = 'rgba(53,200,255,0.18)'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s, -s); ctx.lineTo(s, s); ctx.moveTo(s, -s); ctx.lineTo(-s, s); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5; ctx.lineTo(Math.cos(a) * s * 0.52, Math.sin(a) * s * 0.52); } ctx.closePath(); ctx.fill();
  } else if (type === 'evolve') {
    ctx.beginPath(); ctx.moveTo(-s, 0); ctx.lineTo(0, -s); ctx.lineTo(s, 0); ctx.lineTo(s * 0.55, 0); ctx.lineTo(0, -s * 0.5); ctx.lineTo(-s * 0.55, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s, s); ctx.lineTo(0, 0); ctx.lineTo(s, s); ctx.lineTo(s * 0.55, s); ctx.lineTo(0, s * 0.5); ctx.lineTo(-s * 0.55, s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#B36BFF'; for (const [sx, sy, r] of [[-s * 1.15, -s * 0.9, 5], [s * 1.1, s * 0.8, 6], [s * 1.15, -s * 0.6, 4]]) { ell(ctx, sx, sy, r, r); ctx.fill(); }
  } else if (type === 'trap') {
    ctx.beginPath(); ctx.moveTo(s * 0.25, -s); ctx.lineTo(-s * 0.55, s * 0.1); ctx.lineTo(-s * 0.02, s * 0.1); ctx.lineTo(-s * 0.3, s); ctx.lineTo(s * 0.6, -s * 0.15); ctx.lineTo(s * 0.05, -s * 0.15); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

export function drawGate(ctx, gt, L, t, odAuto) {
  const st = GATE_STYLE[gt.type]; const w = 386, h = 132; const x = gt.cx - w / 2, y = gt.y - h / 2;
  const warn = gt.warn || 0; // 0..1 urgency when near defLine
  const pulse = 0.75 + Math.sin(t * 7 + gt.cx) * 0.25; const boost = 1 + warn * 0.35 * pulse;
  ctx.save();
  // outer glow
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (0.22 + warn * 0.3) * pulse;
  ctx.fillStyle = st.c; rrPath(ctx, x - 10, y - 10, w + 20, h + 20, 30); ctx.fill();
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  // glass panel
  rrPath(ctx, x, y, w, h, 24);
  ctx.fillStyle = lin(ctx, 0, y, 0, y + h, [[0, `${st.c}44`], [0.5, `${st.c2}CC`], [1, `${st.c}33`]]); ctx.fill();
  ctx.save(); ctx.clip();
  // scanlines
  ctx.fillStyle = 'rgba(255,255,255,0.10)'; for (let yy = y; yy < y + h; yy += 8) ctx.fillRect(x, yy, w, 2);
  // moving sweep
  const sy2 = y + ((t * 160 + gt.cx) % (h + 60)) - 30; ctx.fillStyle = lin(ctx, 0, sy2 - 24, 0, sy2 + 24, [[0, 'rgba(255,255,255,0)'], [0.5, 'rgba(255,255,255,0.28)'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(x, sy2 - 24, w, 48);
  ctx.restore();
  // neon border
  ctx.lineJoin = 'round'; ctx.shadowColor = st.c; ctx.shadowBlur = (18 + warn * 26) * boost;
  rrPath(ctx, x + 4, y + 4, w - 8, h - 8, 20); ctx.strokeStyle = st.c; ctx.lineWidth = 6 + warn * 3; ctx.stroke();
  ctx.shadowBlur = 0; rrPath(ctx, x + 4, y + 4, w - 8, h - 8, 20); ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2; ctx.stroke();
  // corner brackets
  ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; const cb = 26;
  for (const [sx, sy, dx, dy] of [[x + 4, y + 4, 1, 1], [x + w - 4, y + 4, -1, 1], [x + 4, y + h - 4, 1, -1], [x + w - 4, y + h - 4, -1, -1]]) { ctx.beginPath(); ctx.moveTo(sx + dx * cb, sy); ctx.lineTo(sx, sy); ctx.lineTo(sx, sy + dy * cb); ctx.stroke(); }
  // content
  const cy = y + h / 2;
  if (gt.type === 'x2') {
    ctx.font = '900 86px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 12; ctx.strokeStyle = '#063A1C'; ctx.strokeText('×2', gt.cx, cy - 4);
    ctx.fillStyle = lin(ctx, 0, y + 10, 0, y + h, [[0, '#FFFFFF'], [0.45, '#B6FFD2'], [1, '#39FF88']]); ctx.fillText('×2', gt.cx, cy - 4);
    ctx.font = '900 20px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.fillStyle = '#EAFFF2'; ctx.strokeStyle = '#063A1C'; ctx.lineWidth = 6; ctx.strokeText('SQUAD ×2', gt.cx, y + h - 22); ctx.fillText('SQUAD ×2', gt.cx, y + h - 22);
  } else {
    gateIcon(ctx, gt.type, x + 76, cy, 38, '#FFFFFF');
    ctx.font = '900 40px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(6,12,20,0.85)'; ctx.strokeText(st.label, x + 136, cy - 10);
    ctx.fillStyle = '#FFFFFF'; ctx.fillText(st.label, x + 136, cy - 10);
    ctx.font = '900 19px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.fillStyle = st.c; ctx.strokeStyle = 'rgba(6,12,20,0.85)'; ctx.lineWidth = 6; ctx.strokeText(st.sub, x + 138, cy + 26); ctx.fillText(st.sub, x + 138, cy + 26);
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
  const ALIAS = { plasma: 'blaster', prism: 'laser', thunder: 'chain' };
  const id = ALIAS[id0] || id0;
  const w = WEAPONS[id0];
  ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (id === 'blaster') {
    // plasma orb + streaks
    const g = ctx.createRadialGradient(-s * 0.1, -s * 0.1, 1, 0, 0, s * 0.62); g.addColorStop(0, '#FFFFFF'); g.addColorStop(0.35, '#7FE9FF'); g.addColorStop(0.75, '#1F8FE0'); g.addColorStop(1, '#0B3A66');
    ell(ctx, 0, 0, s * 0.5, s * 0.5); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#E8FCFF'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-s * 0.8, s * 0.62); ctx.lineTo(-s * 0.3, s * 0.25); ctx.moveTo(s * 0.8, -s * 0.62); ctx.lineTo(s * 0.3, -s * 0.25); ctx.stroke();
    if (evolved) { for (let i = -1; i <= 1; i++) { ctx.strokeStyle = 'rgba(127,233,255,0.8)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(i * s * 0.72, -s * 0.72); ctx.stroke(); } }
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
  }
  ctx.restore();
}

export function drawSlots(ctx, L, g, t) {
  if (L.mode === 'title') return;
  const cy = L.H - 50; const sz = 78; const gap = 16; const total = sz * 3 + gap * 2; let x0 = W / 2 - total / 2;
  for (let i = 0; i < 3; i++) {
    const x = x0 + i * (sz + gap), y = cy - sz / 2;
    const wp = g.weapons[i];
    rrPath(ctx, x, y, sz, sz, 18); ctx.fillStyle = lin(ctx, 0, y, 0, y + sz, [[0, '#2B3E54'], [1, '#0C1622']]); ctx.fill();
    if (wp) {
      const wd = WEAPONS[wp.id]; const evo = wp.evolved;
      if (evo) { ctx.save(); ctx.shadowColor = '#FFC53D'; ctx.shadowBlur = 16; rrPath(ctx, x, y, sz, sz, 18); ctx.strokeStyle = '#FFC53D'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
      else { rrPath(ctx, x, y, sz, sz, 18); ctx.strokeStyle = wd.color; ctx.lineWidth = 3; ctx.stroke(); }
      drawWeaponGlyph(ctx, wp.id, x + sz / 2, y + sz / 2 - 2, sz * 0.36, evo);
      // level badge
      rrPath(ctx, x + sz - 34, y + sz - 24, 30, 20, 8); ctx.fillStyle = evo ? '#FFC53D' : '#1B2B3C'; ctx.fill(); ctx.strokeStyle = evo ? '#FFF6CC' : wd.color; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = '900 14px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = evo ? '#3A1300' : '#FFFFFF'; ctx.fillText(evo ? 'EVO' : `L${wp.level}`, x + sz - 19, y + sz - 13.5);
    } else {
      rrPath(ctx, x, y, sz, sz, 18); ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(130,170,200,0.45)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.setLineDash([]);
      ctx.font = '900 30px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = 'rgba(130,170,200,0.45)'; ctx.fillText('+', x + sz / 2, cy); ctx.textBaseline = 'alphabetic';
    }
  }
  drawHeroBadge(ctx, L, g, t);
}

// ---------------------------------------------------------------------------
//  HUD (score, wave, overdrive gauge, boss bar, pause button)
// ---------------------------------------------------------------------------
export function drawHUD(ctx, L, g, t) {
  if (L.mode === 'title') return;
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  // --- score chip
  const sx = 22, sy = 36, sw = 372, sh = 84;
  rrPath(ctx, sx, sy, sw, sh, 42); ctx.fillStyle = lin(ctx, 0, sy, 0, sy + sh, [[0, '#2C5E92'], [0.45, '#173A5E'], [1, '#0B1E33']]); ctx.fill();
  ctx.strokeStyle = '#FFC53D'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; rrPath(ctx, sx + 5, sy + 5, sw - 10, sh - 10, 38); ctx.stroke();
  // star
  starPath(ctx, sx + 46, sy + sh / 2, 20, 9, 5); ctx.fillStyle = '#FFD45E'; ctx.fill();
  ctx.font = '900 20px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#BFE6FF'; ctx.fillText('SCORE', sx + 78, sy + 30);
  ctx.font = '900 42px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#07131F'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; const sc = fmt(g.score); ctx.strokeText(sc, sx + 76, sy + 72); ctx.fillText(sc, sx + 76, sy + 72);

  // --- wave chip (center)
  const ww = 300, wx = W / 2 - ww / 2 + 40, wy = 36, wh = 84;
  rrPath(ctx, wx, wy, ww, wh, 22); ctx.fillStyle = lin(ctx, 0, wy, 0, wy + wh, [[0, '#40546B'], [0.5, '#20303F'], [1, '#0E1924']]); ctx.fill();
  ctx.strokeStyle = 'rgba(190,225,250,0.6)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.font = '900 38px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#07131F'; ctx.lineWidth = 7; const wtxt = `WAVE ${g.wave + 1}/${g.totalWaves}`; ctx.strokeText(wtxt, wx + ww / 2, wy + 52); ctx.fillText(wtxt, wx + ww / 2, wy + 52);
  // wave progress bar
  rrPath(ctx, wx + 20, wy + 62, ww - 40, 12, 6); ctx.fillStyle = 'rgba(6,12,20,0.9)'; ctx.fill();
  const wk = g.general ? (g.general.hp / g.general.maxHp) : clamp(g.waveT / g.waveDur, 0, 1);
  if (wk > 0.01) { rrPath(ctx, wx + 20, wy + 62, (ww - 40) * wk, 12, 6); ctx.fillStyle = lin(ctx, wx, 0, wx + ww, 0, [[0, '#FF8A1F'], [0.5, '#FF4D4D'], [1, '#FF2E6E']]); ctx.fill(); }

  // --- pause button
  const pbx = W - 96, pby = 36, pbs = 74;
  rrPath(ctx, pbx, pby, pbs, pbs, 20); ctx.fillStyle = lin(ctx, 0, pby, 0, pby + pbs, [[0, '#3E536B'], [1, '#12202F']]); ctx.fill(); ctx.strokeStyle = 'rgba(190,225,250,0.65)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = '#EAF7FF'; rrPath(ctx, pbx + 24, pby + 20, 9, 34, 4); ctx.fill(); rrPath(ctx, pbx + 41, pby + 20, 9, 34, 4); ctx.fill();

  // --- OVERDRIVE gauge
  const bw = 760, bh = 36, bx = W / 2 - bw / 2, by = 154;
  const pct = clamp(g.gauge / OD.max, 0, 1); const high = pct >= 0.8; const pulse = 0.5 + 0.5 * Math.sin(t * (high ? 14 : 5));
  ctx.font = '900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center';
  const label = g.od.active ? `IDLE OVERDRIVE  ${Math.ceil(g.od.t)}s` : `OVERDRIVE ${Math.floor(pct * 100)}%`;
  ctx.strokeStyle = '#1A0E0A'; ctx.lineWidth = 8; ctx.strokeText(label, W / 2, by - 12);
  ctx.fillStyle = g.od.active ? '#FFF7C0' : (high ? '#FFF7C0' : '#FFE066'); ctx.fillText(label, W / 2, by - 12);
  rrPath(ctx, bx - 6, by - 6, bw + 12, bh + 12, 24); ctx.fillStyle = 'rgba(6,12,20,0.9)'; ctx.fill(); ctx.strokeStyle = high ? '#FFF3B0' : 'rgba(255,197,61,0.75)'; ctx.lineWidth = high ? 4 : 3; ctx.stroke();
  if (high) { ctx.save(); ctx.shadowColor = '#FFC53D'; ctx.shadowBlur = 22 * pulse + 8; rrPath(ctx, bx, by, Math.max(10, bw * pct), bh, 16); ctx.fillStyle = lin(ctx, bx, 0, bx + bw, 0, [[0, '#FFC53D'], [0.55, '#FFE066'], [1, '#39FF88']]); ctx.fill(); ctx.restore(); }
  else if (pct > 0.01) { rrPath(ctx, bx, by, Math.max(10, bw * pct), bh, 16); ctx.fillStyle = lin(ctx, bx, 0, bx + bw, 0, [[0, '#FFC53D'], [0.55, '#FFE066'], [1, '#39FF88']]); ctx.fill(); }
  if (pct > 0.02) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; rrPath(ctx, bx + 6, by + 4, Math.max(6, bw * pct - 12), 9, 5); ctx.fill(); }
  // segments
  for (let i = 1; i < 10; i++) { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(bx + bw * i / 10 - 1.5, by + 2, 3, bh - 4); }
  // flame icon
  ctx.save(); ctx.translate(bx + bw + 42, by + bh / 2); flameIcon(ctx, 20 + pulse * 4, g.od.active); ctx.restore();

  // --- boss bar
  if (g.general) drawBossBar(ctx, L, g, t);
  ctx.restore();
}

export function drawBossBar(ctx, L, g, t) {
  const gn = g.general, def = gn.def; const bw = 800, bh = 30, bx = W / 2 - bw / 2, by = 238;
  const k = clamp(gn.hp / gn.maxHp, 0, 1); const p2 = gn.phase === 2;
  ctx.save();
  // dark plate so the name stays crisp over the hatch hazard strip
  rrPath(ctx, bx - 54, by - 46, bw + 108, bh + 60, 20); ctx.fillStyle = 'rgba(6,10,18,0.82)'; ctx.fill(); ctx.strokeStyle = p2 ? 'rgba(255,176,46,0.7)' : 'rgba(255,106,90,0.6)'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.font = '900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center';
  ctx.lineWidth = 8; ctx.lineJoin = 'round'; ctx.strokeStyle = '#12060A'; ctx.strokeText(loc(def.name), W / 2, by - 10);
  ctx.fillStyle = p2 ? '#FFD0A0' : '#FFE9A3'; ctx.fillText(loc(def.name), W / 2, by - 10);
  rrPath(ctx, bx - 6, by - 6, bw + 12, bh + 12, 18); ctx.fillStyle = 'rgba(8,6,12,0.92)'; ctx.fill(); ctx.strokeStyle = p2 ? '#FFB02E' : '#FF6A5A'; ctx.lineWidth = 4; ctx.stroke();
  if (k > 0.005) { rrPath(ctx, bx, by, Math.max(10, bw * k), bh, 12); ctx.fillStyle = p2 ? lin(ctx, bx, 0, bx + bw, 0, [[0, '#FFE066'], [1, '#FF4D2E']]) : lin(ctx, bx, 0, bx + bw, 0, [[0, '#FF8A1F'], [0.5, '#FF4D4D'], [1, '#FF2E6E']]); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.35)'; rrPath(ctx, bx + 5, by + 4, Math.max(4, bw * k - 10), 7, 4); ctx.fill(); }
  // phase marker
  const mk = def.phase2; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(bx + bw * mk - 2, by - 4, 4, bh + 8);
  // icon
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
    const k = clamp(od.t / od.dur, 0, 1); const introK = clamp((od.t - (od.dur - 0.5)) / 0.5, 0, 1); const outK = clamp(od.t / 0.6, 0, 1);
    ctx.save();
    // golden tint vignette
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 0.55 + Math.sin(t * 10) * 0.18;
    const vg = ctx.createRadialGradient(W / 2, L.H * 0.5, L.H * 0.22, W / 2, L.H * 0.5, L.H * 0.62);
    vg.addColorStop(0, 'rgba(255,190,60,0)'); vg.addColorStop(0.7, `rgba(255,150,30,${0.16 * pulse})`); vg.addColorStop(1, `rgba(255,200,60,${0.42 * pulse})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, L.H);
    // rotating rays from top
    ctx.save(); ctx.translate(W / 2, -120); ctx.rotate(t * 0.25);
    for (let i = 0; i < 12; i++) { ctx.rotate(TAU / 12); const grad = ctx.createLinearGradient(0, 0, 0, L.H * 0.9); grad.addColorStop(0, 'rgba(255,225,120,0.22)'); grad.addColorStop(1, 'rgba(255,225,120,0)'); ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-58, L.H * 0.9); ctx.lineTo(58, L.H * 0.9); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    ctx.restore();

    // banner
    ctx.save();
    const by = 350 - (1 - outK) * 30 + Math.sin(t * 5) * 3; const sc = 1 + introK * 0.4; const settle = clamp(od.t / Math.max(0.1, od.dur - 2.5), 0, 1);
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
    // AUTO badge (inside the frame)
    ctx.save(); ctx.translate(316, -62); ctx.rotate(0.07); rrPath(ctx, -62, -22, 124, 44, 12); ctx.fillStyle = 'rgba(8,24,38,0.94)'; ctx.fill(); ctx.strokeStyle = '#7FE9FF'; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = '900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.fillStyle = '#7FE9FF'; ctx.fillText('AUTO ▶', 0, 1); ctx.restore();
    // subtitle
    ctx.font = 'italic 900 26px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.lineWidth = 9; ctx.strokeStyle = '#3A1A00'; ctx.strokeText('FEVER  /  AUTO-SWEEP', 0, 98); ctx.fillStyle = '#FFE9A3'; ctx.fillText('FEVER  /  AUTO-SWEEP', 0, 98);
    ctx.restore();

    // combo (right side)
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

// start countdown ("READY / GO")
export function drawCountdown(ctx, L, n) {
  if (n <= 0) return; const txt = n > 1 ? String(Math.ceil(n - 1)) : 'GO!';
  ctx.save(); ctx.translate(W / 2, L.H * 0.42); const s = 1 + (Math.ceil(n - 1) - (n - 1)) * 0.4; ctx.scale(s, s);
  ctx.font = 'italic 900 180px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 26; ctx.strokeStyle = '#3A1402'; ctx.strokeText(txt, 0, 0); ctx.fillStyle = lin(ctx, 0, -90, 0, 90, [[0, '#FFFFFF'], [0.5, '#FFE066'], [1, '#FF8A1F']]); ctx.fillText(txt, 0, 0);
  ctx.restore();
}
