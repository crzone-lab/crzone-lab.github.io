import * as T from '../vendor/three.module.min.js';

const cache = new Map();

function makeCanvas(w, h, draw) {
 if (typeof document === 'undefined') return null;
 const canvas = document.createElement('canvas');
 canvas.width = w;
 canvas.height = h;
 const ctx = canvas.getContext('2d');
 if (!ctx) return null;
 draw(ctx, w, h);
 const tex = new T.CanvasTexture(canvas);
 tex.colorSpace = T.SRGBColorSpace;
 tex.needsUpdate = true;
 return tex;
}

export function cobblestoneTexture(variant = 'warm') {
 const key = 'cobble:' + variant;
 if (cache.has(key)) return cache.get(key);
 const palettes = {
  warm: ['#e7d3b0', '#dcc299', '#e2caa3', '#d4b588', '#c6a77d'],
  market: ['#dfb996', '#d4a682', '#e4c4a2', '#c89674', '#b88565'],
  plaza: ['#eadec5', '#dfd0b3', '#e6d8bd', '#d6c4a4', '#c5b08f'],
  festival: ['#dec9d4', '#d1b5c5', '#e4d2db', '#c3a4b8', '#9f8096'],
  snow: ['#e8f2fa', '#dbe9f5', '#f2f8fd', '#cfe1f0', '#b7cde0'],
 };
 const colors = palettes[variant] || palettes.warm;
 const tex = makeCanvas(256, 256, (ctx, w, h) => {
  ctx.fillStyle = variant === 'snow' ? '#a9bfd4' : '#9c8468';
  ctx.fillRect(0, 0, w, h);
  const rows = 8, cols = 6, rw = w / cols, rh = h / rows;
  let seed = variant.length * 97 + 13;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let r = 0; r < rows; r++) {
   const offset = (r % 2) * (rw * 0.5);
   for (let c = -1; c <= cols; c++) {
    const x = c * rw + offset + 2, y = r * rh + 2;
    const bw = rw - 4, bh = rh - 4;
    ctx.fillStyle = colors[Math.floor(rnd() * colors.length)];
    ctx.beginPath();
    ctx.roundRect(x, y, bw, bh, 5);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(x + 3, y + 2, bw - 6, 3);
    ctx.fillStyle = 'rgba(60,40,20,0.08)';
    ctx.fillRect(x + 2, y + bh - 4, bw - 4, 3);
   }
  }
  // Subtle central stone lane inlay
  ctx.fillStyle = variant === 'snow' ? 'rgba(255,255,255,0.28)' : 'rgba(255,248,225,0.24)';
  ctx.fillRect(w * 0.45, 0, w * 0.1, h);
  ctx.fillStyle = variant === 'festival' ? 'rgba(245,170,190,0.35)' : 'rgba(240,198,95,0.32)';
  ctx.fillRect(w * 0.08, 0, 5, h);
  ctx.fillRect(w * 0.92 - 5, 0, 5, h);
 });
 if (tex) {
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(1, 1);
 }
 cache.set(key, tex);
 return tex;
}

export function waterTexture(variant = 'turquoise') {
 const key = 'water:' + variant;
 if (cache.has(key)) return cache.get(key);
 const schemes = {
  turquoise: ['#2b9eb3', '#43bcd0', '#7ae0ea', '#d6fbff'],
  golden: ['#2d7f9c', '#4ca1b4', '#f3b76e', '#ffecc2'],
  ice: ['#58a6d8', '#83c7f0', '#bce8ff', '#ffffff'],
 };
 const [c0, c1, c2, c3] = schemes[variant] || schemes.turquoise;
 const tex = makeCanvas(256, 256, (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, c0);
  g.addColorStop(0.5, c1);
  g.addColorStop(1, c0);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Soft caustic bands
  for (let i = 0; i < 28; i++) {
   const x = (i * 47) % w, y = (i * 83) % h;
   const rx = 22 + (i % 5) * 12, ry = 7 + (i % 3) * 4;
   ctx.fillStyle = i % 3 === 0 ? c3 + '44' : c2 + '55';
   ctx.beginPath();
   ctx.ellipse(x, y, rx, ry, (i % 2 ? 0.18 : -0.18), 0, Math.PI * 2);
   ctx.fill();
  }
  // Shimmering highlights
  ctx.strokeStyle = c3 + '66';
  ctx.lineWidth = 2;
  for (let y = 12; y < h; y += 24) {
   ctx.beginPath();
   for (let x = 0; x <= w; x += 16) {
    const yy = y + Math.sin((x / w) * Math.PI * 4 + y) * 3.5;
    if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
   }
   ctx.stroke();
  }
 });
 if (tex) {
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(2, 16);
 }
 cache.set(key, tex);
 return tex;
}

export function fruitSliceTexture(kind = 'kiwi') {
 const key = 'slice:' + kind;
 if (cache.has(key)) return cache.get(key);
 const specs = {
  lemon: { rind: '#f0b81d', pith: '#fff9d6', flesh: '#ffe14d', core: '#fff7bd', seeds: '#fffdf0', segs: 8 },
  kiwi: { rind: '#7ba638', pith: '#c8ea68', flesh: '#9ad63d', core: '#f4f9d4', seeds: '#233118', segs: 12 },
  watermelon: { rind: '#2e7d47', pith: '#c5e898', flesh: '#f45d68', core: '#ff8a90', seeds: '#2b2024', segs: 10 },
  citrus: { rind: '#eb7a24', pith: '#ffedd0', flesh: '#ff9d3b', core: '#ffe6b3', seeds: '#fff7e0', segs: 8 },
  cherry: { rind: '#b5284c', pith: '#ffd4e0', flesh: '#f2577e', core: '#ffe4ec', seeds: '#fff5f8', segs: 8 },
  ice: { rind: '#54b7f5', pith: '#d8f4ff', flesh: '#8fdcff', core: '#ffffff', seeds: '#e6f9ff', segs: 6 },
  snow: { rind: '#7cb5d9', pith: '#ffffff', flesh: '#b9e3f7', core: '#ffffff', seeds: '#ffffff', segs: 6 },
  gold: { rind: '#f5a623', pith: '#fff8c4', flesh: '#ffd94a', core: '#ffffff', seeds: '#fff6b0', segs: 10 },
 };
 const s = specs[kind] || specs.kiwi;
 const tex = makeCanvas(256, 256, (ctx, w, h) => {
  const cx = w / 2, cy = h / 2;
  ctx.clearRect(0, 0, w, h);
  // Outer soft watery halo
  const glow = ctx.createRadialGradient(cx, cy, 74, cx, cy, 126);
  glow.addColorStop(0, 'rgba(255,255,255,0)');
  glow.addColorStop(0.28, s.flesh + '44');
  glow.addColorStop(0.65, s.pith + '66');
  glow.addColorStop(0.86, s.rind + '55');
  glow.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, 126, 0, Math.PI * 2);
  ctx.fill();

  // Translucent liquid-glass ring band
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, 114, 0, Math.PI * 2);
  ctx.arc(cx, cy, 78, 0, Math.PI * 2, true);
  ctx.clip();

  const liquid = ctx.createRadialGradient(cx, cy, 76, cx, cy, 116);
  liquid.addColorStop(0, 'rgba(255,255,255,0.58)');
  liquid.addColorStop(0.35, s.flesh + '48');
  liquid.addColorStop(0.75, s.rind + '52');
  liquid.addColorStop(1, 'rgba(255,255,255,0.72)');
  ctx.fillStyle = liquid;
  ctx.beginPath();
  ctx.arc(cx, cy, 114, 0, Math.PI * 2);
  ctx.fill();

  // Subtle translucent fruit segment ripples
  ctx.strokeStyle = 'rgba(255,255,255,0.48)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < s.segs; i++) {
   const a = (i / s.segs) * Math.PI * 2;
   ctx.beginPath();
   ctx.moveTo(cx + Math.cos(a) * 78, cy + Math.sin(a) * 78);
   ctx.lineTo(cx + Math.cos(a) * 112, cy + Math.sin(a) * 112);
   ctx.stroke();
  }

  // Sparkling water-droplet bubbles inside the ring
  for (let i = 0; i < s.segs * 2; i++) {
   const a = ((i + 0.5) / (s.segs * 2)) * Math.PI * 2;
   const r = 88 + (i % 3) * 7;
   const bx = cx + Math.cos(a) * r, by = cy + Math.sin(a) * r;
   ctx.fillStyle = 'rgba(255,255,255,0.68)';
   ctx.beginPath();
   ctx.arc(bx, by, 2.2 + (i % 2) * 1.4, 0, Math.PI * 2);
   ctx.fill();
  }

  // Specular liquid meniscus highlight (top-left & bottom-right)
  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(cx, cy, 108, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.52)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, cy, 82, Math.PI * 0.1, Math.PI * 0.85);
  ctx.stroke();
  ctx.restore();
 });
 cache.set(key, tex);
 return tex;
}

export function chevronTexture(color = '#fff3a1') {
 const key = 'chevron:' + color;
 if (cache.has(key)) return cache.get(key);
 const tex = makeCanvas(256, 128, (ctx, w, h) => {
  ctx.clearRect(0, 0, w, h);
  ctx.shadowColor = color;
  ctx.shadowBlur = 16;
  ctx.strokeStyle = color;
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
   const x = 52 + i * 64;
   ctx.globalAlpha = 0.55 + i * 0.22;
   ctx.beginPath();
   ctx.moveTo(x - 22, 26);
   ctx.lineTo(x + 18, h / 2);
   ctx.lineTo(x - 22, h - 26);
   ctx.stroke();
  }
 });
 cache.set(key, tex);
 return tex;
}

export function sparkTexture() {
 if (cache.has('spark')) return cache.get('spark');
 const tex = makeCanvas(64, 64, (ctx, w, h) => {
  const g = ctx.createRadialGradient(w / 2, h / 2, 1, w / 2, h / 2, w / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,235,0.85)');
  g.addColorStop(0.7, 'rgba(255,240,180,0.25)');
  g.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
 });
 cache.set('spark', tex);
 return tex;
}
