// FruitRabbit: Sky Angel — canvas view (720×1280 design space)
import { C, ZONES, ANGELS, zoneBg, angelSrc } from '../data/content.js?v=20261212q';

const IMG = {};
function img(path) {
  if (!IMG[path]) {
    const im = new Image();
    im.src = path;
    IMG[path] = im;
  }
  return IMG[path];
}

export class View {
  constructor(canvas, engine) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.engine = engine;
    this.bgCur = 1;
    this.bgPrev = 1;
    this.mix = 0;
    this.t = 0;
    this.clouds = [];
    this.sparkles = [];
    this.wingT = 0;
    this.cloudSprite = this.makeCloudSprite();
    this.glowWhite = this.makeGlowSprite('255,255,255');
    this.glowGold = this.makeGlowSprite('255,226,130');
    this.gradTop = null;
    this.gradBottom = null;
    const rnd = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 11; i++) {
      this.clouds.push({ x: rnd(-60, C.W + 60), y: rnd(-200, C.H), s: rnd(0.6, 1.6), a: rnd(0.06, 0.17), d: rnd(0.4, 1.2) });
    }
    for (let i = 0; i < 34; i++) {
      this.sparkles.push({ x: rnd(0, C.W), y: rnd(0, C.H), s: rnd(1.5, 4.5), a: rnd(0.18, 0.7), v: rnd(24, 90) });
    }
    // preload only what is needed: the current stage and the next two, so 26 backdrops never slow the start
    this.ensureBg(1);
    for (const a of ANGELS) img(a.src);
    img('assets/fruit/fruit_strawberry.webp');
  }

  // lazy background loading: current stage + next two (wraps around the 26-stage loop)
  ensureBg(id) {
    const n = ZONES.length;
    const base = ((Math.max(1, id | 0) - 1) % n + n) % n;
    for (let k = 0; k < 3; k++) {
      const z = ZONES[(base + k) % n];
      if (z) img(zoneBg(z.bg));
    }
  }

  busy() { return false; }

  render(now) {
    const g = this.ctx;
    const e = this.engine;
    const run = e.run;
    this.t += 0.016;
    if (!run) return; // keep the last frame behind overlays

    // zone transition bookkeeping
    if (run.zoneId !== this.bgCur) {
      this.bgPrev = this.bgCur;
      this.bgCur = run.zoneId;
      this.mix = 1;
      this.ensureBg(run.zoneId);
    }
    if (this.mix > 0) this.mix = Math.max(0, this.mix - 0.02);

    const shakeX = run.shake > 0 ? (Math.random() - 0.5) * 22 * run.shake : 0;
    const shakeY = run.shake > 0 ? (Math.random() - 0.5) * 22 * run.shake : 0;
    g.save();
    g.translate(shakeX, shakeY);

    this.drawBg(g);
    this.drawClouds(g, run);
    this.drawSpeedLines(g, run);
    this.drawWarnings(g, run);
    this.drawObstacles(g, run);
    this.drawFruits(g, run);
    this.drawWingmen(g, run);
    this.drawPlayer(g, run);
    this.drawParticles(g, run);
    this.drawTexts(g, run);

    g.restore();

    if (run.flash > 0) {
      g.fillStyle = `rgba(255,120,120,${0.32 * run.flash})`;
      g.fillRect(0, 0, C.W, C.H);
    }
    if (run.feverT > 0) {
      const a = 0.10 + Math.sin(this.t * 8) * 0.03;
      g.fillStyle = `rgba(255,214,110,${a})`;
      g.fillRect(0, 0, C.W, C.H);
    }
    // sky-event mood tint: warm for the fruit shower, cool violet for the storm wave
    if (run.event && run.event.active) {
      const a = 0.05 + Math.sin(this.t * 5) * 0.02;
      g.fillStyle = run.event.kind === 'shower' ? `rgba(255,196,120,${a})` : `rgba(120,140,255,${a + 0.03})`;
      g.fillRect(0, 0, C.W, C.H);
    }
    // top / bottom readability gradients (built once)
    if (!this.gradTop) {
      this.gradTop = g.createLinearGradient(0, 0, 0, 250);
      this.gradTop.addColorStop(0, 'rgba(30,34,64,0.30)');
      this.gradTop.addColorStop(1, 'rgba(30,34,64,0)');
      this.gradBottom = g.createLinearGradient(0, C.H - 300, 0, C.H);
      this.gradBottom.addColorStop(0, 'rgba(255,255,255,0)');
      this.gradBottom.addColorStop(1, 'rgba(38,40,70,0.32)');
    }
    g.fillStyle = this.gradTop; g.fillRect(0, 0, C.W, 250);
    g.fillStyle = this.gradBottom; g.fillRect(0, C.H - 300, C.W, 300);
  }

  drawBg(g) {
    const prev = img(zoneBg(ZONES.find((z) => z.id === this.bgPrev).bg));
    const cur = img(zoneBg(ZONES.find((z) => z.id === this.bgCur).bg));
    g.fillStyle = '#BFE9FF';
    g.fillRect(0, 0, C.W, C.H);
    if (prev.complete && prev.naturalWidth) g.drawImage(prev, 0, 0, C.W, C.H);
    if (cur.complete && cur.naturalWidth) {
      g.globalAlpha = this.bgPrev === this.bgCur ? 1 : 1 - this.mix;
      g.drawImage(cur, 0, 0, C.W, C.H);
      g.globalAlpha = 1;
    }
  }

  makeGlowSprite(rgb) {
    const cv = document.createElement('canvas');
    cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    const gr = c.createRadialGradient(128, 128, 6, 128, 128, 126);
    gr.addColorStop(0, `rgba(${rgb},0.9)`);
    gr.addColorStop(0.5, `rgba(${rgb},0.32)`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    c.fillStyle = gr;
    c.fillRect(0, 0, 256, 256);
    return cv;
  }

  makeCloudSprite() {
    const cv = document.createElement('canvas');
    cv.width = 320; cv.height = 150;
    const c = cv.getContext('2d');
    if ('filter' in c) c.filter = 'blur(7px)';
    c.fillStyle = '#FFFFFF';
    const blob = (x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fill(); };
    blob(160, 96, 140, 40);
    blob(96, 84, 74, 30);
    blob(228, 82, 78, 32);
    blob(150, 66, 58, 30);
    return cv;
  }

  drawClouds(g, run) {
    const scroll = run.scroll * 0.22;
    const fever = run.feverT > 0;
    // the deep-space stages (7+) have no sea of clouds — the star sparkles take over
    if (run.zoneId >= 7) {
      const a = 0.5 + Math.sin(this.t * 2) * 0.12;
      for (const s of this.sparkles) {
        const y = (s.y + scroll * 0.5 * s.v * 0.02) % C.H;
        g.globalAlpha = s.a * a * 0.8;
        g.fillStyle = '#FFFFFF';
        g.fillRect(s.x, y, s.s, s.s * 2.4);
      }
      g.globalAlpha = 1;
      return;
    }
    for (const c of this.clouds) {
      c.y += (fever ? 150 : 70) * c.d * 0.016;
      if (c.y > C.H + 200) { c.y = -220; c.x = Math.random() * (C.W + 120) - 60; }
      const y = (c.y + scroll * c.d) % (C.H + 340);
      const w = 320 * c.s;
      const h = 150 * c.s;
      g.globalAlpha = c.a;
      g.drawImage(this.cloudSprite, c.x - w / 2, y - h / 2, w, h);
    }
    g.globalAlpha = 1;
  }

  drawSpeedLines(g, run) {
    const fever = run.feverT > 0;
    const bonus = run.zoneId >= 3 ? 0.5 : 0;
    const count = fever ? 26 : Math.round(8 + bonus * 8);
    g.save();
    g.strokeStyle = fever ? 'rgba(255,232,150,0.55)' : 'rgba(255,255,255,0.34)';
    g.lineWidth = fever ? 4 : 2.4;
    for (let i = 0; i < count; i++) {
      const seed = i * 97.13;
      const x = ((seed * 37) % C.W);
      const y = ((seed * 53 + this.t * (fever ? 1900 : 900) * (0.6 + (i % 3) * 0.3)) % (C.H + 240)) - 120;
      const len = fever ? 90 + (i % 4) * 30 : 40 + (i % 3) * 18;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (i % 2 ? 0.18 : -0.18) * len, y + len);
      g.stroke();
    }
    g.restore();
  }

  drawWarnings(g, run) {
    for (const w of run.warnings) {
      const k = 1 - Math.max(0, w.t) / w.total;
      const pulse = 0.35 + 0.65 * Math.abs(Math.sin(this.t * 14));
      g.save();
      g.globalAlpha = (0.45 + 0.55 * k) * pulse;
      g.fillStyle = w.obs.warn;
      g.strokeStyle = 'rgba(255,255,255,0.95)';
      g.lineWidth = 5;
      const edgeX = w.side === 'L' ? 14 : C.W - 14;
      const dir = w.side === 'L' ? 1 : -1;
      g.beginPath();
      g.moveTo(edgeX, w.y);
      g.lineTo(edgeX + dir * 54, w.y - 30);
      g.lineTo(edgeX + dir * 54, w.y + 30);
      g.closePath();
      g.fill();
      g.stroke();
      // dashed dive lane (angled down toward the flight path)
      g.setLineDash([16, 16]);
      g.globalAlpha *= 0.45;
      g.beginPath();
      g.moveTo(edgeX + dir * 66, w.y);
      g.lineTo(edgeX + dir * (66 + 230 * k), w.y + 230 * k * 0.62);
      g.strokeStyle = w.obs.warn;
      g.lineWidth = 8;
      g.stroke();
      g.restore();
    }
  }

  drawObstacles(g, run) {
    for (const ob of run.obstacles) {
      const im = img(`assets/obstacle/${ob.o.src.split('/').pop()}.webp`);
      const w = ob.o.w;
      const h = ob.o.h;
      g.save();
      g.translate(ob.x, ob.y);
      const tilt = Math.sin(ob.age * 3 + ob.phase) * 0.08;
      g.rotate(tilt);
      // spaceships always point the way they fly
      if (ob.o.sf) g.scale(ob.vx >= 0 ? 1 : -1, 1);
      if (im.complete && im.naturalWidth) g.drawImage(im, -w / 2, -h / 2, w, h);
      else { g.fillStyle = ob.o.warn; g.beginPath(); g.arc(0, 0, w * 0.4, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
  }

  drawFruits(g, run) {
    for (const fr of run.fruitsList) {
      const im = img(`assets/fruit/${fr.f.src}.webp`);
      const s = fr.f.size;
      const pulse = fr.f.rare ? 1.06 + Math.sin(fr.age * 6) * 0.06 : 1;
      g.save();
      g.translate(fr.x, fr.y);
      if (fr.f.rare) {
        const gr = s * 1.25;
        g.globalAlpha = fr.f.rainbow ? 0.95 : 0.85;
        g.drawImage(this.glowGold, -gr, -gr, gr * 2, gr * 2);
        g.globalAlpha = 1;
      }
      if (fr.f.rainbow) {
        // rainbow fruit: a spinning ring of colours around the golden apple
        const rr = s * 0.62;
        const hue = (this.t * 90) % 360;
        g.lineWidth = 7;
        for (let i = 0; i < 6; i++) {
          g.strokeStyle = `hsla(${(hue + i * 60) % 360},95%,68%,0.85)`;
          g.beginPath();
          g.arc(0, 0, rr, (i * Math.PI) / 3, ((i + 1) * Math.PI) / 3);
          g.stroke();
        }
      }
      g.rotate(fr.rot);
      if (im.complete && im.naturalWidth) g.drawImage(im, (-s * pulse) / 2, (-s * pulse) / 2, s * pulse, s * pulse);
      else { g.fillStyle = '#FF7BA9'; g.beginPath(); g.arc(0, 0, s * 0.4, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
  }

  // the wingman angels that fly in formation and catch fruit for the player
  drawWingmen(g, run) {
    if (!run.wingmen || !run.wingmen.length) return;
    for (let i = 0; i < run.wingmen.length; i++) {
      const w = run.wingmen[i];
      const im = img(angelSrc(w.ang));
      const bob = Math.sin(w.bob * 3 + w.phase) * 7;
      const pop = 1 + (w.pop || 0) * 0.22;
      const size = 96 * pop;
      g.save();
      g.translate(w.x, w.y + bob);
      // soft halo behind each wingman
      const gr = 62 * pop;
      g.globalAlpha = 0.42 + 0.12 * Math.sin(this.t * 3 + i);
      g.drawImage(this.glowWhite, -gr, -gr, gr * 2, gr * 2);
      g.globalAlpha = 1;
      g.rotate(Math.sin(w.bob * 2 + w.phase) * 0.06);
      if (im.complete && im.naturalWidth) g.drawImage(im, -size / 2, -size / 2, size, size);
      else { g.fillStyle = '#FFE7F0'; g.beginPath(); g.arc(0, 0, 30, 0, Math.PI * 2); g.fill(); }
      g.restore();
    }
  }

  drawPlayer(g, run) {
    const p = run.player;
    const fever = run.feverT > 0;
    const blink = run.invulnT > 0 && run.feverT <= 0;
    const im = img(angelSrc(this.engine.angelId()));
    const w = 186;
    const h = 186;
    g.save();
    g.translate(p.x, p.y);

    // aura
    const auraR = fever ? 132 : 84;
    g.globalAlpha = fever ? 0.95 : 0.62;
    g.drawImage(fever ? this.glowGold : this.glowWhite, -auraR, -auraR, auraR * 2, auraR * 2);
    g.globalAlpha = 1;

    // magnet ring hint
    const mr = this.engine.magnetRange();
    if (fever || this.engine.save.upgrades.magnet > 0) {
      g.strokeStyle = fever ? 'rgba(255,214,90,0.55)' : 'rgba(255,255,255,0.28)';
      g.lineWidth = fever ? 4 : 2;
      g.setLineDash([12, 14]);
      g.beginPath(); g.arc(0, 0, fever ? 320 : mr, 0, Math.PI * 2); g.stroke();
      g.setLineDash([]);
    }

    g.rotate(p.tilt * 0.5);
    if (blink && Math.floor(run.t * 14) % 2 === 0) g.globalAlpha = 0.32;
    if (im.complete && im.naturalWidth) g.drawImage(im, -w / 2, -h / 2, w, h);
    else {
      g.fillStyle = '#FFC8DA';
      g.beginPath(); g.arc(0, 0, 46, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    g.restore();

    // thruster trail
    g.save();
    g.globalAlpha = fever ? 0.6 : 0.3;
    const tr = g.createLinearGradient(0, p.y + 40, 0, p.y + 150);
    tr.addColorStop(0, fever ? 'rgba(255,226,140,0.9)' : 'rgba(255,255,255,0.8)');
    tr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = tr;
    g.beginPath();
    g.moveTo(p.x - 26, p.y + 34);
    g.lineTo(p.x + 26, p.y + 34);
    g.lineTo(p.x + 6, p.y + 152);
    g.lineTo(p.x - 6, p.y + 152);
    g.closePath();
    g.fill();
    g.restore();
  }

  drawParticles(g, run) {
    for (const p of run.particles) {
      const a = Math.max(0, p.life / p.max);
      g.save();
      g.globalAlpha = a;
      g.fillStyle = p.color;
      g.translate(p.x, p.y);
      g.rotate(p.spin * p.life * 6);
      const s = p.size * (0.5 + a * 0.8);
      g.fillRect(-s / 2, -s / 2, s, s);
      g.restore();
    }
  }

  drawTexts(g, run) {
    for (const t of run.texts) {
      const a = Math.min(1, t.life / 0.3);
      g.save();
      g.globalAlpha = a;
      g.font = '900 30px "Noto Sans KR", system-ui, sans-serif';
      g.textAlign = 'center';
      g.lineWidth = 7;
      g.strokeStyle = 'rgba(60,45,30,0.55)';
      g.strokeText(t.text, t.x, t.y);
      g.fillStyle = t.color;
      g.fillText(t.text, t.x, t.y);
      g.restore();
    }
  }
}
