// FruitRabbit: Sky Angel — engine (save · sky run simulation · idle cloud garden)
import {
  C, ZONES, FRUITS, OBSTACLES, FACILITIES, UPGRADES, HELPERS, ANGELS, DEFAULT_ANGEL,
  facilityCost, upgradeCost, zoneAt, pickFruit, formatNum,
} from '../data/content.js?v=20261212o';

const SAVE_KEY = 'fruitrabbit_sky_angel_v1';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function defaultSave() {
  return {
    v: 1,
    gold: 0,
    totalGold: 0,
    bestAltitude: 0,
    bestFruits: 0,
    runs: 0,
    totalFruits: 0,
    totalObstacles: 0,
    facilities: { nest: 1, tree: 0, fountain: 0, arch: 0 },
    upgrades: { wing: 0, magnet: 0, hearts: 0, fever: 0, gold: 0 },
    helpers: {},
    assigned: { nest: null, tree: null, fountain: null, arch: null },
    angel: DEFAULT_ANGEL,
    lastSeen: Date.now(),
    settings: { sfx: true, haptics: true, lang: null },
  };
}

export class Engine {
  constructor(sfx) {
    this.sfx = sfx;
    this.listeners = {};
    this.save = this.load();
    this.run = null;
    this.paused = false;
    this.input = { targetX: null, dir: 0, active: false };
    this.lastPersist = 0;
  }

  // ---------- events ----------
  on(ev, fn) { (this.listeners[ev] || (this.listeners[ev] = [])).push(fn); }
  emit(ev, data) { (this.listeners[ev] || []).forEach((fn) => { try { fn(data); } catch (e) { /* ignore */ } }); }

  // ---------- persistence ----------
  load() {
    const base = defaultSave();
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return base;
      const s = JSON.parse(raw);
      const out = Object.assign(base, s);
      out.facilities = Object.assign(base.facilities, s.facilities || {});
      out.upgrades = Object.assign(base.upgrades, s.upgrades || {});
      out.assigned = Object.assign(base.assigned, s.assigned || {});
      out.helpers = s.helpers || {};
      out.settings = Object.assign(base.settings, s.settings || {});
      if (!ANGELS.some((a) => a.id === out.angel)) out.angel = DEFAULT_ANGEL;
      out.gold = Number(out.gold) || 0;
      out.totalGold = Number(out.totalGold) || 0;
      out.bestAltitude = Number(out.bestAltitude) || 0;
      out.lastSeen = Number(out.lastSeen) || Date.now();
      return out;
    } catch (e) { return base; }
  }

  persist() {
    try {
      this.save.lastSeen = this.save.lastSeen || Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      this.lastPersist = performance.now();
    } catch (e) { /* storage full / private mode */ }
  }

  resetSave() {
    this.save = defaultSave();
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    this.persist();
    this.emit('save-changed');
  }

  // ---------- angel skin ----------
  angelId() { return ANGELS.some((a) => a.id === this.save.angel) ? this.save.angel : DEFAULT_ANGEL; }
  setAngel(id) {
    if (!ANGELS.some((a) => a.id === id) || this.angelId() === id) return false;
    this.save.angel = id;
    this.persist();
    this.emit('angel-changed', id);
    return true;
  }

  // ---------- derived ----------
  goldMult() { return 1 + 0.1 * (this.save.upgrades.gold || 0); }
  maxHearts() { return 3 + Math.floor((this.save.upgrades.hearts || 0) / 3); }
  moveSpeed() { return 620 * (1 + 0.06 * (this.save.upgrades.wing || 0)); }
  magnetRange() { return 74 * (1 + 0.08 * (this.save.upgrades.magnet || 0)); }
  feverSeconds() { return C.FEVER_BASE + C.FEVER_ADD * (this.save.upgrades.fever || 0); }

  helperBonus(facId) {
    const id = this.save.assigned[facId];
    if (!id) return 0;
    const h = HELPERS.find((x) => x.id === id);
    return h ? h.bonus : 0;
  }

  perHour() {
    let sum = 0;
    for (const f of FACILITIES) {
      const lvl = this.save.facilities[f.id] || 0;
      if (!lvl) continue;
      sum += f.base * lvl * (1 + this.helperBonus(f.id) / 100);
    }
    return sum * this.goldMult();
  }

  idlePending() {
    const elapsed = Math.max(0, (Date.now() - this.save.lastSeen) / 1000);
    const capped = Math.min(elapsed, C.IDLE_CAP_H * 3600);
    return Math.floor((this.perHour() * capped) / 3600);
  }

  idleIdleSeconds() { return Math.min(Math.max(0, (Date.now() - this.save.lastSeen) / 1000), C.IDLE_CAP_H * 3600); }

  collectIdle() {
    const p = this.idlePending();
    if (p <= 0) return 0;
    this.save.gold += p;
    this.save.totalGold += p;
    this.save.lastSeen = Date.now();
    this.persist();
    this.emit('save-changed');
    return p;
  }

  // ---------- spending / buying ----------
  unlockHelper(id) {
    const h = HELPERS.find((x) => x.id === id);
    if (!h || this.save.helpers[id]) return false;
    if (this.save.gold < h.cost) { this.emit('toast', 'not_enough'); return false; }
    this.save.gold -= h.cost;
    this.save.helpers[id] = true;
    this.persist();
    this.emit('save-changed');
    return true;
  }

  assignHelper(facId, id) {
    if (id && !this.save.helpers[id]) return false;
    // one rabbit cannot tend two facilities
    if (id) {
      for (const k of Object.keys(this.save.assigned)) {
        if (k !== facId && this.save.assigned[k] === id) this.save.assigned[k] = null;
      }
    }
    this.save.assigned[facId] = id || null;
    this.persist();
    this.emit('save-changed');
    return true;
  }

  buyFacility(facId) {
    const f = FACILITIES.find((x) => x.id === facId);
    if (!f) return false;
    const lvl = this.save.facilities[f.id] || 0;
    if (lvl >= f.max) return false;
    const cost = facilityCost(f, lvl + 1);
    if (this.save.gold < cost) { this.emit('toast', 'not_enough'); return false; }
    this.save.gold -= cost;
    this.save.facilities[f.id] = lvl + 1;
    this.persist();
    this.emit('save-changed');
    return true;
  }

  buyUpgrade(upId) {
    const u = UPGRADES.find((x) => x.id === upId);
    if (!u) return false;
    const lvl = this.save.upgrades[u.id] || 0;
    if (lvl >= u.max) return false;
    const cost = upgradeCost(u, lvl);
    if (this.save.gold < cost) { this.emit('toast', 'not_enough'); return false; }
    this.save.gold -= cost;
    this.save.upgrades[u.id] = lvl + 1;
    this.persist();
    this.emit('save-changed');
    return true;
  }

  setLang(lang) { this.save.settings.lang = lang; this.persist(); }
  setSetting(k, v) { this.save.settings[k] = v; this.persist(); }

  // ---------- run ----------
  startRun() {
    const maxH = this.maxHearts();
    this.paused = false;
    this.run = {
      phase: 'play',
      t: 0,
      alt: 0,
      zoneId: 1,
      zoneMix: 0,
      hearts: maxH,
      maxHearts: maxH,
      fever: 0,
      feverT: 0,
      invulnT: 1.2,
      gold: 0,
      fruits: 0,
      combo: 0,
      comboT: 0,
      bestCombo: 0,
      player: { x: C.W / 2, y: C.PLAYER_Y, tilt: 0, bob: 0 },
      fruitsList: [],
      obstacles: [],
      warnings: [],
      particles: [],
      texts: [],
      spawnFT: 0.5,
      spawnOT: 3.6,
      shake: 0,
      flash: 0,
      scroll: 0,
      ended: false,
      zoneShown: 1,
      timeUp: false,
    };
    this.input.targetX = C.W / 2;
    this.input.dir = 0;
    this.emit('run-started');
  }

  quitRun() { this.run = null; this.paused = false; }

  setPaused(v) { if (this.run && this.run.phase === 'play') this.paused = !!v; }

  update(dt) {
    if (!this.run || this.paused || this.run.phase !== 'play') return;
    const r = this.run;
    r.t += dt;

    // ---- climb & zones ----
    const climbing = C.CLIMB * (r.feverT > 0 ? C.CLIMB_FEVER : 1);
    r.alt += climbing * dt;
    r.scroll += climbing * dt * C.SPACING;
    const z = zoneAt(r.alt);
    if (z.id !== r.zoneId) {
      r.zoneId = z.id;
      r.zoneMix = 1;
      if (z.id > r.zoneShown) {
        r.zoneShown = z.id;
        this.emit('zone', z);
        this.emit('toast', { key: 'toast_zone' });
      }
    }
    if (r.zoneMix > 0) r.zoneMix = Math.max(0, r.zoneMix - dt * 0.9);

    // ---- player steering ----
    const p = r.player;
    const spd = this.moveSpeed();
    if (this.input.targetX != null) {
      p.x += (this.input.targetX - p.x) * Math.min(1, 10 * dt);
    }
    if (this.input.dir) { p.x += this.input.dir * spd * dt; this.input.targetX = p.x; }
    const prevX = p.x;
    p.x = clamp(p.x, 70, C.W - 70);
    const vx = (p.x - prevX) / Math.max(dt, 0.0001);
    p.tilt += (clamp(vx / 500, -1, 1) * 0.34 - p.tilt) * Math.min(1, 9 * dt);
    p.bob += dt;
    p.y = C.PLAYER_Y + Math.sin(p.bob * 2.4) * 9 - (r.feverT > 0 ? 12 : 0);

    // ---- timers ----
    if (r.invulnT > 0) r.invulnT -= dt;
    if (r.feverT > 0) {
      r.feverT -= dt;
      if (r.feverT <= 0) { r.feverT = 0; r.fever = 0; this.emit('fever-end'); }
    }
    if (r.comboT > 0) { r.comboT -= dt; if (r.comboT <= 0) r.combo = 0; }
    if (r.shake > 0) r.shake = Math.max(0, r.shake - dt * 2.4);
    if (r.flash > 0) r.flash = Math.max(0, r.flash - dt * 3);

    // ---- spawn fruit ----
    r.spawnFT -= dt;
    if (r.spawnFT <= 0) {
      const hard = clamp(r.t / 60, 0, 1);
      r.spawnFT = 0.72 - 0.3 * hard + Math.random() * 0.16;
      this.spawnFruit();
      if (r.t > 45 && Math.random() < 0.22 + 0.2 * hard) this.spawnFruit();
    }

    // ---- spawn obstacles ----
    if (r.t > 4.6) {
      r.spawnOT -= dt;
      if (r.spawnOT <= 0) {
        const hard = clamp((r.t - 4.6) / 74, 0, 1);
        r.spawnOT = 3.4 - 1.8 * hard + Math.random() * 0.5;
        this.queueObstacle();
        if (r.t > 58 && Math.random() < 0.32) this.queueObstacle(0.35);
      }
    }

    this.updateWarnings(dt);
    this.updateObstacles(dt);
    this.updateFruits(dt);
    this.updateParticles(dt);

    // ---- end ----
    if (r.hearts <= 0) { this.endRun(false); return; }
    if (r.t >= C.RUN_TIME) { this.endRun(true); return; }
  }

  // ---------- entities ----------
  spawnFruit() {
    const r = this.run;
    const f = pickFruit();
    const margin = 90;
    r.fruitsList.push({
      f,
      x: margin + Math.random() * (C.W - margin * 2),
      y: -70 - Math.random() * 40,
      vy: 205 + Math.random() * 85,
      drift: (Math.random() - 0.5) * 26,
      rot: (Math.random() - 0.5) * 0.6,
      spin: (Math.random() - 0.5) * 1.4,
      age: 0,
      got: false,
      r: f.size * 0.42,
    });
  }

  queueObstacle(delayBias) {
    const r = this.run;
    const o = OBSTACLES[Math.floor(Math.random() * OBSTACLES.length)];
    const side = Math.random() < 0.5 ? 'L' : 'R';
    // obstacles dive in from the upper side edges: their path crosses the player's lane at one x,
    // which is what the player steps away from
    const y0 = 280 + Math.random() * 160;
    const speed = o.vx * (1 + Math.min(0.5, r.t / 180)) * (side === 'L' ? 1 : -1);
    const warn = (0.8 - Math.min(0.18, r.t / 400)) + (delayBias ? -0.1 : 0);
    r.warnings.push({ side, y: y0, obs: o, t: warn, total: warn, vx: speed });
  }

  updateWarnings(dt) {
    const r = this.run;
    for (let i = r.warnings.length - 1; i >= 0; i--) {
      const w = r.warnings[i];
      w.t -= dt;
      if (w.t <= 0) {
        const o = w.obs;
        const x0 = w.side === 'L' ? -o.w * 0.6 : C.W + o.w * 0.6;
        // aim the crossing point beside the player *now*, always at least 115px away
        let sign = Math.random() < 0.5 ? -1 : 1;
        if (r.player.x < 210) sign = 1;
        else if (r.player.x > C.W - 210) sign = -1;
        // some obstacles are aimed at the player (dodge by stepping aside), the rest sweep past
        const aimed = Math.random() < (r.t < 14 ? 0.18 : 0.38);
        const off = aimed ? 52 + Math.random() * 58 : 168 + Math.random() * 165;
        let xCross = r.player.x + sign * off;
        if (xCross < 80 || xCross > C.W - 80) xCross = r.player.x - sign * off;
        xCross = clamp(xCross, 80, C.W - 80);
        if (!aimed && Math.abs(xCross - r.player.x) < 118) {
          xCross = r.player.x < C.W / 2 ? r.player.x + 135 : r.player.x - 135;
          xCross = clamp(xCross, 80, C.W - 80);
        }
        const tCross = Math.max(0.45, Math.abs(xCross - x0) / Math.abs(w.vx));
        const vy = clamp((C.PLAYER_Y - w.y) / tCross, -700, 700);
        r.obstacles.push({
          o,
          x: x0,
          y: w.y,
          baseY: w.y,
          vx: w.vx,
          vy,
          age: 0,
          sineAmp: 0,
          phase: Math.random() * Math.PI * 2,
          dead: false,
          r: Math.min(o.w, o.h) * 0.33,
        });
        r.warnings.splice(i, 1);
      }
    }
  }

  updateObstacles(dt) {
    const r = this.run;
    const p = r.player;
    for (const ob of r.obstacles) {
      ob.age += dt;
      ob.x += ob.vx * dt;
      ob.y += ob.vy * dt;
      if (ob.x < -260 || ob.x > C.W + 260 || ob.y < -260 || ob.y > C.H + 260) ob.dead = true;

      // collision
      const dx = ob.x - p.x;
      const dy = ob.y - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist < ob.r + C.PLAYER_R * 0.72) {
        if (r.feverT > 0) {
          ob.dead = true;
          this.addGold(4 + Math.floor(Math.random() * 4), ob.x, ob.y);
          this.burst(ob.x, ob.y, '#FFD86B', 14);
          this.sfx.play('sfx_smash');
        } else if (r.invulnT <= 0) {
          ob.dead = true;
          r.hearts -= 1;
          r.invulnT = C.INVULN;
          r.shake = 1;
          r.combo = 0;
          r.comboT = 0;
          r.flash = 0.6;
          this.burst(ob.x, ob.y, '#C9A7FF', 20);
          this.sfx.play('sfx_hit');
          this.sfx.vibrate('heavy');
          this.emit('hurt', r.hearts);
        }
      }
    }
    r.obstacles = r.obstacles.filter((o) => !o.dead);
  }

  updateFruits(dt) {
    const r = this.run;
    const p = r.player;
    const fever = r.feverT > 0;
    const magnet = fever ? 320 : this.magnetRange();
    for (const fr of r.fruitsList) {
      fr.age += dt;
      fr.y += fr.vy * dt;
      fr.x += fr.drift * dt;
      fr.rot += fr.spin * dt;
      if (fever) {
        const dx = p.x - fr.x;
        const dy = p.y - fr.y;
        const d = Math.hypot(dx, dy);
        if (d < magnet && d > 1) {
          fr.x += (dx / d) * 520 * dt;
          fr.y += (dy / d) * 520 * dt;
        }
      }
      const dx = fr.x - p.x;
      const dy = fr.y - p.y;
      if (Math.hypot(dx, dy) < fr.r + C.PLAYER_R * 0.82) {
        fr.got = true;
        this.catchFruit(fr);
        continue;
      }
      if (fr.y > C.H + 80) fr.got = true;
    }
    r.fruitsList = r.fruitsList.filter((f) => !f.got);
  }

  catchFruit(fr) {
    const r = this.run;
    const f = fr.f;
    r.combo = Math.min(C.COMBO_MAX, r.combo + 1);
    r.comboT = C.COMBO_WINDOW;
    r.bestCombo = Math.max(r.bestCombo, r.combo);
    const comboMult = 1 + Math.min(r.combo, 20) * 0.08;
    const amount = Math.max(1, Math.round(f.gold * this.goldMult() * comboMult));
    this.addGold(amount, fr.x, fr.y);
    r.fruits += 1;
    r.alt += f.alt;
    if (r.feverT <= 0) {
      r.fever = Math.min(C.FEVER_MAX, r.fever + f.fever);
      if (r.fever >= C.FEVER_MAX) this.startFever();
    }
    this.burst(fr.x, fr.y, f.rare ? '#FFD34A' : '#FFB6D5', f.rare ? 16 : 9);
    this.sfx.play(f.rare ? 'sfx_gold' : 'sfx_catch', { pitch: 1 + Math.min(0.5, r.combo * 0.02) });
    if (r.combo > 0 && r.combo % 5 === 0) this.sfx.vibrate('light');
  }

  startFever() {
    const r = this.run;
    r.fever = C.FEVER_MAX;
    r.feverT = this.feverSeconds();
    this.sfx.play('sfx_fever');
    this.sfx.vibrate('heavy');
    this.emit('fever');
    this.emit('toast', { key: 'toast_fever' });
    this.burst(r.player.x, r.player.y, '#FFE28A', 26);
  }

  addGold(n, x, y) {
    const r = this.run;
    r.gold += n;
    if (x != null) this.emitText(x, y - 26, '+' + formatNum(n), '#FFD24A');
  }

  emitText(x, y, text, color) {
    const r = this.run;
    if (!r) return;
    r.texts.push({ x, y, text, color, life: 0.85, max: 0.85 });
  }

  burst(x, y, color, n) {
    const r = this.run;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 90 + Math.random() * 260;
      r.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        life: 0.5 + Math.random() * 0.5, max: 1, color,
        size: 3 + Math.random() * 6, spin: Math.random() * 3,
      });
    }
  }

  updateParticles(dt) {
    const r = this.run;
    for (const p of r.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 380 * dt;
      p.vx *= 0.98;
    }
    r.particles = r.particles.filter((p) => p.life > 0);
    for (const t of r.texts) { t.life -= dt; t.y -= 46 * dt; }
    r.texts = r.texts.filter((t) => t.life > 0);
  }

  endRun(complete) {
    const r = this.run;
    if (!r || r.ended) return;
    r.ended = true;
    r.phase = 'end';
    const alt = Math.round(r.alt);
    const prevBest = this.save.bestAltitude || 0;
    const isBest = alt > prevBest;
    this.save.gold += r.gold;
    this.save.totalGold += r.gold;
    this.save.runs = (this.save.runs || 0) + 1;
    this.save.totalFruits = (this.save.totalFruits || 0) + r.fruits;
    this.save.totalObstacles = (this.save.totalObstacles || 0) + Math.round(r.alt / 100);
    this.save.bestAltitude = Math.max(prevBest, alt);
    this.save.bestFruits = Math.max(this.save.bestFruits || 0, r.fruits);
    this.save.lastSeen = this.save.lastSeen;
    this.persist();
    this.sfx.play(complete ? 'sfx_clear' : 'sfx_fail');
    this.emit('result', {
      complete, alt, fruits: r.fruits, gold: r.gold, combo: r.bestCombo,
      isBest, best: this.save.bestAltitude, zoneId: r.zoneId,
    });
  }
}
