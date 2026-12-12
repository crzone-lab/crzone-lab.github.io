// FruitRabbit: Sky Angel — engine (save · endless hybrid sky run · auto-pilot · live upgrades · idle cloud garden)
import {
  C, ZONES, FRUITS, OBSTACLES, SKY_EVENTS, FACILITIES, UPGRADES, LIVE_UPGRADES, HELPERS, ANGELS, DEFAULT_ANGEL,
  WING_FORMATION, wingmanAngel, obstaclePool, STICKERS,
  facilityCost, upgradeCost, liveCost, zoneInfo, zoneAt, tierMult, pickFruit, formatNum,
} from '../data/content.js?v=20261212r';

const SAVE_KEY = 'fruitrabbit_sky_angel_v1';
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

function defaultSave() {
  return {
    v: 2,
    gold: 0,
    totalGold: 0,
    bestAltitude: 0,
    bestFruits: 0,
    bestCombo: 0,
    runs: 0,
    flights: 0,
    stickerUnlocked: 1,
    stickerDist: 0,
    stickerV: 3,
    totalFruits: 0,
    totalObstacles: 0,
    facilities: { nest: 1, tree: 0, fountain: 0, arch: 0 },
    upgrades: { wing: 0, magnet: 0, hearts: 0, fever: 0, gold: 0 },
    live: { wing: 0, magnet: 0, value: 0, wingman: 0 },
    helpers: {},
    assigned: { nest: null, tree: null, fountain: null, arch: null },
    angel: DEFAULT_ANGEL,
    lastSeen: Date.now(),
    settings: { sfx: true, haptics: true, lang: null, auto: true },
  };
}

export class Engine {
  constructor(sfx) {
    this.sfx = sfx;
    this.listeners = {};
    this.save = this.load();
    this.run = null;
    this.paused = false;
    this.input = { active: false, targetX: null, targetY: null, dirX: 0, dirY: 0, manualAge: 99 };
    this.drag = null;
    this.lastPersist = 0;
    this.dirty = false;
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
      out.live = Object.assign(base.live, s.live || {});
      out.assigned = Object.assign(base.assigned, s.assigned || {});
      out.helpers = s.helpers || {};
      out.settings = Object.assign(base.settings, s.settings || {});
      if (!ANGELS.some((a) => a.id === out.angel)) out.angel = DEFAULT_ANGEL;
      out.gold = Number(out.gold) || 0;
      out.totalGold = Number(out.totalGold) || 0;
      out.bestAltitude = Number(out.bestAltitude) || 0;
      out.lastSeen = Number(out.lastSeen) || Date.now();
      // v3: sticker gifts are earned by flight distance now (the old gold-gated list is retired,
      // so every player starts the new gift track with their one free sticker)
      if (Number(s.stickerV) !== 3) { out.stickerUnlocked = 1; out.stickerDist = 0; }
      out.stickerUnlocked = Math.max(1, Math.min(STICKERS.length, Math.floor(Number(out.stickerUnlocked) || 1)));
      out.stickerDist = Math.max(0, Number(out.stickerDist) || 0);
      out.stickerV = 3;
      out.v = 2;
      return out;
    } catch (e) { return base; }
  }

  persist(force) {
    try {
      this.save.lastSeen = this.save.lastSeen || Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      this.lastPersist = performance.now();
      this.dirty = false;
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
  liveLv(id) { return this.save.live[id] || 0; }
  goldMult() { return (1 + 0.1 * (this.save.upgrades.gold || 0)) * (1 + 0.12 * this.liveLv('value')); }
  maxHearts() { return 3 + Math.floor((this.save.upgrades.hearts || 0) / 3); }
  moveSpeed() { return 620 * (1 + 0.06 * (this.save.upgrades.wing || 0) + 0.02 * this.liveLv('wing')); }
  climbSpeed(tier) { return C.CLIMB * (1 + 0.05 * (this.save.upgrades.wing || 0) + 0.03 * this.liveLv('wing')) * (1 + 0.04 * ((tier || 1) - 1)); }
  magnetRange() { return 78 * (1 + 0.08 * (this.save.upgrades.magnet || 0) + 0.12 * this.liveLv('magnet')); }
  feverSeconds() { return C.FEVER_BASE + C.FEVER_ADD * (this.save.upgrades.fever || 0); }
  wingmanCount() { return clamp(this.liveLv('wingman') | 0, 0, C.MAX_WINGMEN); }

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

  // live in-flight upgrade: spends banked gold on the spot and applies immediately
  liveCostOf(id) {
    const u = LIVE_UPGRADES.find((x) => x.id === id);
    if (!u) return 0;
    const lvl = this.liveLv(id);
    if (lvl >= u.max) return 0;
    return liveCost(u, lvl);
  }

  buyLive(id) {
    const u = LIVE_UPGRADES.find((x) => x.id === id);
    if (!u) return false;
    const lvl = this.liveLv(id);
    if (lvl >= u.max) return false;
    const cost = liveCost(u, lvl);
    if (this.save.gold < cost) { this.emit('toast', 'not_enough'); return false; }
    this.save.gold -= cost;
    this.save.live[id] = lvl + 1;
    this.persist();
    if (id === 'wingman' && this.run) this.rebuildWingmen();
    this.emit('live-bought', { id, lvl: this.save.live[id] });
    this.emit('save-changed');
    return true;
  }

  setLang(lang) { this.save.settings.lang = lang; this.persist(); }
  setSetting(k, v) { this.save.settings[k] = v; this.persist(); }

  setAuto(on) {
    this.save.settings.auto = !!on;
    if (this.run) this.run.auto = !!on;
    this.persist();
    this.emit('auto-changed', !!on);
    return !!on;
  }

  // ---------- run ----------
  startRun() {
    const maxH = this.maxHearts();
    this.paused = false;
    this.drag = null;
    this.input.active = false;
    this.input.dirX = 0;
    this.input.dirY = 0;
    this.input.manualAge = 99;
    const info = zoneInfo(0);
    this.run = {
      phase: 'play',
      t: 0,
      alt: 0,
      tier: info.tier,
      zoneId: info.zone.id,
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
      player: { x: C.W / 2, y: 800, vx: 0, vy: 0, tilt: 0, pitch: 0, bob: 0 },
      fruitsList: [],
      obstacles: [],
      warnings: [],
      particles: [],
      texts: [],
      wingmen: [],
      spawnFT: 0.5,
      spawnOT: 3.6,
      shake: 0,
      flash: 0,
      scroll: 0,
      ended: false,
      restT: 0,
      auto: this.save.settings.auto !== false,
      stickerBase: this.save.stickerDist || 0,
      zoneShown: 1,
      tierShown: 1,
      revives: 0,
      autoSteer: null,
      trail: [],
      event: { active: false, kind: null, t: 0, dur: 0, nextT: C.EVENT_FIRST, idx: 0, spawnT: 0, wind: 0, windT: 0, hits0: 0 },
    };
    this.input.targetX = C.W / 2;
    this.input.targetY = 800;
    this.rebuildWingmen();
    this.emit('run-started');
  }

  rebuildWingmen() {
    const r = this.run;
    if (!r) return;
    const n = this.wingmanCount();
    const keep = r.wingmen.slice(0, n);
    r.wingmen = keep;
    for (let i = keep.length; i < n; i++) {
      const slot = WING_FORMATION[i] || [0, -150];
      const ang = wingmanAngel(i);
      r.wingmen.push({
        ang,
        ox: slot[0],
        oy: slot[1],
        x: r.player.x + slot[0],
        y: r.player.y + slot[1],
        phase: Math.random() * Math.PI * 2,
        bob: 0,
        pop: 1,
      });
    }
    // re-index the formation so slots stay tidy after a level up
    r.wingmen.forEach((w, i) => {
      const slot = WING_FORMATION[i] || [0, -150];
      w.ox = slot[0];
      w.oy = slot[1];
    });
  }

  quitRun() {
    this.commitStickerDist();
    this.run = null;
    this.paused = false;
    this.drag = null;
  }

  setPaused(v) {
    if (this.run && (this.run.phase === 'play' || this.run.phase === 'rest')) this.paused = !!v;
  }

  // ---------- pointer / keyboard input (UI feeds design-space coordinates) ----------
  pointerDown(x, y) {
    const r = this.run;
    if (!r || r.phase !== 'play' || this.paused) return;
    this.drag = { x, y, px: r.player.x, py: r.player.y };
    this.input.active = true;
    this.input.targetX = r.player.x;
    this.input.targetY = r.player.y;
    this.input.manualAge = 0;
    if (!r.auto) r.autoSteer = null;
  }

  pointerDrag(x, y) {
    const r = this.run;
    if (!r || !this.drag) return;
    const sens = 1.35;
    this.input.targetX = clamp(this.drag.px + (x - this.drag.x) * sens, C.MIN_X, C.MAX_X);
    this.input.targetY = clamp(this.drag.py + (y - this.drag.y) * sens, C.MIN_Y, C.MAX_Y);
    this.input.manualAge = 0;
  }

  pointerUp() {
    this.drag = null;
    this.input.active = false;
  }

  // ---------- update ----------
  update(dt) {
    if (!this.run || this.paused) return;
    const r = this.run;
    if (r.phase === 'rest') { this.updateRest(dt); return; }
    if (r.phase !== 'play') return;
    r.t += dt;
    this.input.manualAge += dt;

    // ---- climb & endless zones ----
    const climbing = this.climbSpeed(r.tier) * (r.feverT > 0 ? C.CLIMB_FEVER : 1);
    r.alt += climbing * dt;
    r.scroll += climbing * dt * C.SPACING;
    const info = zoneInfo(r.alt);
    if (info.zone.id !== r.zoneId || info.tier !== r.tier) {
      const advanced = info.tier > r.tier || (info.tier === r.tier && info.zone.id > r.zoneId);
      r.zoneId = info.zone.id;
      r.tier = info.tier;
      r.zoneMix = 1;
      if (advanced) {
        const bonus = Math.round(C.ZONE_BONUS * info.zone.id * (1 + 0.35 * (info.tier - 1)));
        this.addGold(bonus, r.player.x, r.player.y - 70, true);
        this.emit('zone', { zone: info.zone, tier: info.tier, bonus });
        this.emit('toast', { key: 'toast_zone', bonus });
        this.burst(r.player.x, r.player.y, '#FFE28A', 22);
        this.sfx.play('sfx_clear');
        this.sfx.vibrate('medium');
      }
    }
    if (r.zoneMix > 0) r.zoneMix = Math.max(0, r.zoneMix - dt * 0.9);
    this.checkStickerGifts();

    this.updatePlayer(dt);
    this.updateWingmen(dt);
    this.updateEvents(dt);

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
    if (!r.event.active || r.event.kind !== 'shower') {
      if (r.spawnFT <= 0) {
        const hard = clamp(r.t / 90, 0, 1);
        r.spawnFT = 0.74 - 0.28 * hard + Math.random() * 0.14;
        this.spawnFruit();
        if (r.t > 40 && Math.random() < 0.25 + 0.2 * hard) this.spawnFruit();
      }
    }

    // ---- spawn obstacles (the storm wave brings its own hazards) ----
    if (r.t > 4.6 && !(r.event.active && r.event.kind === 'storm')) {
      r.spawnOT -= dt;
      if (r.spawnOT <= 0) {
        const hard = clamp((r.t - 4.6) / 110, 0, 1);
        r.spawnOT = 3.4 - 1.7 * hard + Math.random() * 0.5;
        this.queueObstacle();
        if (r.t > 55 && Math.random() < 0.3) this.queueObstacle(0.35);
      }
    }

    this.updateWarnings(dt);
    this.updateObstacles(dt);
    this.updateFruits(dt);
    this.updateParticles(dt);

    // ---- soft rest instead of a dead run ----
    if (r.hearts <= 0) { this.enterRest(); return; }

    if (this.dirty && performance.now() - this.lastPersist > 4000) this.persist();
  }

  updateRest(dt) {
    const r = this.run;
    r.t += dt;
    r.restT -= dt;
    r.scroll += C.CLIMB * 0.4 * dt * C.SPACING;
    r.player.bob += dt;
    r.shake = Math.max(0, r.shake - dt * 2.4);
    r.flash = Math.max(0, r.flash - dt * 3);
    this.updateParticles(dt);
    for (const w of r.wingmen) {
      w.x += (r.player.x + w.ox - w.x) * Math.min(1, 3 * dt);
      w.y += (r.player.y + w.oy - w.y) * Math.min(1, 3 * dt);
      w.bob += dt;
    }
    if (r.restT <= 0) this.revive();
  }

  enterRest() {
    const r = this.run;
    if (!r || r.phase !== 'play') return;
    r.phase = 'rest';
    r.restT = C.REST_SEC;
    r.hearts = 0;
    r.feverT = 0;
    r.fever = 0;
    r.combo = 0;
    r.comboT = 0;
    r.revives += 1;
    r.invulnT = 0;
    this.sfx.play('sfx_fail');
    this.burst(r.player.x, r.player.y, '#BFE9FF', 24);
    this.emit('rest', { sec: C.REST_SEC });
  }

  revive() {
    const r = this.run;
    if (!r) return;
    r.phase = 'play';
    r.restT = 0;
    r.hearts = r.maxHearts;
    r.invulnT = 2.8;
    r.shake = 0;
    this.burst(r.player.x, r.player.y, '#FFE28A', 26);
    this.sfx.play('sfx_upgrade');
    this.emit('revived');
  }

  // ---------- player steering: manual 2D takes over instantly, auto-pilot resumes after 1.5s ----------
  updatePlayer(dt) {
    const r = this.run;
    const p = r.player;
    const keys = this.input.dirX !== 0 || this.input.dirY !== 0;
    const manual = this.input.active || keys;
    const autoOn = !!r.auto && !manual && this.input.manualAge > C.AUTO_RESUME;

    if (keys) {
      const spd = this.moveSpeed();
      p.x += this.input.dirX * spd * dt;
      p.y += this.input.dirY * spd * 0.86 * dt;
      this.input.targetX = p.x;
      this.input.targetY = p.y;
      this.input.manualAge = 0;
    }

    if (manual && !keys) {
      // exponential follow straight to the finger's target — zero lag, no overshoot
      const k = Math.min(1, 22 * dt);
      const nx = p.x + (this.input.targetX - p.x) * k;
      const ny = p.y + (this.input.targetY - p.y) * k;
      p.vx = (nx - p.x) / Math.max(dt, 0.0001);
      p.vy = (ny - p.y) / Math.max(dt, 0.0001);
      p.x = nx; p.y = ny;
      this.pickAutoTarget(dt, true);
    } else if (autoOn) {
      const t = this.pickAutoTarget(dt, false);
      const spd = 330 + 16 * this.liveLv('wing') + (r.feverT > 0 ? 150 : 0);
      const dx = t.x - p.x;
      const dy = t.y - p.y;
      const kAcc = Math.min(1, dt * 10);
      p.vx += (dx * 5.2 - p.vx) * kAcc;
      p.vy += (dy * 5.2 - p.vy) * kAcc;
      const sp = Math.hypot(p.vx, p.vy);
      if (sp > spd) { p.vx *= spd / sp; p.vy *= spd / sp; }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    } else {
      // no auto, no touch: keep a gentle hover where the player left the rabbit
      p.vx *= Math.max(0, 1 - 6 * dt);
      p.vy *= Math.max(0, 1 - 6 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }

    // storm wind nudges the rabbit sideways — stay on the wings
    if (r.event.active && r.event.kind === 'storm' && r.event.wind) {
      p.x += r.event.wind * dt;
      p.vx += r.event.wind * 0.35;
    }

    p.x = clamp(p.x, C.MIN_X, C.MAX_X);
    p.y = clamp(p.y, C.MIN_Y, C.MAX_Y);
    p.tilt += (clamp(p.vx / 520, -1, 1) * 0.34 - p.tilt) * Math.min(1, 9 * dt);
    p.pitch += (clamp(p.vy / 620, -1, 1) * 0.26 - p.pitch) * Math.min(1, 9 * dt);
    p.bob += dt;

    // golden aura trail while Angel Fever burns
    if (r.feverT > 0) {
      r.trail.push({ x: p.x, y: p.y, life: 0.6, max: 0.6, size: 34 + Math.random() * 14 });
      if (r.trail.length > 26) r.trail.shift();
    }
  }

  // where Auto-Pilot wants to be: chase the best fruit, then steer away from danger
  pickAutoTarget(dt, manualGhost) {
    const r = this.run;
    const p = r.player;
    let tx = p.x;
    let ty = p.y;

    let best = null;
    let bestScore = Infinity;
    for (const fr of r.fruitsList) {
      if (fr.y < -30 || fr.y > C.MAX_Y + 30) continue;
      const dx = Math.abs(fr.x - p.x);
      // chase the fruit that is closest to falling out of the sky, so the rabbit works the whole height
      const score = -fr.y + dx * 0.75 - (fr.f.rare ? 220 : 0);
      if (score < bestScore) { bestScore = score; best = fr; }
    }

    if (best) {
      tx = best.x + best.drift * 0.25;
      // the rabbit holds the middle of the sky and lets fruit fall into its lap,
      // rising only when the fruit is already low/close — keeps the whole height in play
      const HOME_Y = 800;
      ty = best.y - HOME_Y > -250 ? best.y + 34 : HOME_Y;
    } else {
      tx = p.x + (C.W / 2 - p.x) * 0.35;
      ty = p.y + (800 - p.y) * 0.3;
    }

    // dodge anything about to cross the flight lane
    for (const ob of r.obstacles) {
      const fx = ob.x + ob.vx * 0.34;
      const fy = ob.y + ob.vy * 0.34;
      const dx = p.x - fx;
      const dy = p.y - fy;
      const d = Math.hypot(dx, dy);
      if (d < 235) {
        const push = (235 - d) / 235;
        tx += (dx / (d || 1)) * 190 * push;
        ty += (dy / (d || 1)) * 300 * push;
      }
    }
    for (const w of r.warnings) {
      const gap = p.y - w.y;
      if (Math.abs(gap) < 190) {
        const away = gap >= 0 ? 1 : -1;
        ty += away * (190 - Math.abs(gap)) * 1.4;
      }
    }

    // keep a little distance from the screen edges so side obstacles are dodgeable
    tx += (C.W / 2 - tx) * 0.05;
    tx = clamp(tx, C.MIN_X + 40, C.MAX_X - 40);
    ty = clamp(ty, C.MIN_Y + 20, C.MAX_Y - 10);
    r.autoSteer = { x: tx, y: ty };
    return r.autoSteer;
  }

  updateWingmen(dt) {
    const r = this.run;
    for (const w of r.wingmen) {
      const tx = clamp(r.player.x + w.ox, 28, C.W - 28);
      const ty = clamp(r.player.y + w.oy, C.MIN_Y - 40, C.MAX_Y + 40);
      w.x += (tx - w.x) * Math.min(1, 6 * dt);
      w.y += (ty - w.y) * Math.min(1, 6 * dt);
      w.bob += dt;
      if (w.pop > 0) w.pop = Math.max(0, w.pop - dt * 1.4);
    }
  }

  // ---------- sky events: fruit shower & storm wave keep every session different ----------
  updateEvents(dt) {
    const r = this.run;
    const ev = r.event;
    if (ev.active) {
      ev.t += dt;
      if (ev.kind === 'shower') {
        ev.spawnT -= dt;
        let guard = 0;
        while (ev.spawnT <= 0 && guard++ < 4) {
          ev.spawnT += 0.1;
          this.spawnShowerFruit();
        }
      } else if (ev.kind === 'storm') {
        ev.spawnT -= dt;
        if (ev.spawnT <= 0) {
          ev.spawnT = 1.05;
          this.spawnTwin();
        }
        ev.windT -= dt;
        if (ev.windT <= 0) {
          ev.windT = 1.15;
          ev.wind = (Math.random() < 0.5 ? -1 : 1) * (80 + Math.min(50, (r.tier - 1) * 14));
        }
      }
      if (ev.t >= ev.dur) this.endEvent();
    } else {
      ev.nextT -= dt;
      if (ev.nextT <= 0) this.startEvent();
    }
  }

  startEvent() {
    const r = this.run;
    const ev = r.event;
    const kind = ev.idx % 2 === 0 ? 'shower' : 'storm';
    ev.idx += 1;
    ev.active = true;
    ev.kind = kind;
    ev.t = 0;
    ev.spawnT = 0;
    ev.wind = 0;
    ev.windT = 0;
    ev.hits0 = r.hearts;
    ev.dur = kind === 'shower' ? C.SHOWER_SEC : C.STORM_SEC;
    this.sfx.play(kind === 'shower' ? 'sfx_gold' : 'sfx_fever');
    this.emit('event', { kind, dur: ev.dur });
    this.burst(r.player.x, r.player.y, kind === 'shower' ? '#FFD34A' : '#9FB4FF', 20);
  }

  endEvent() {
    const r = this.run;
    const ev = r.event;
    const kind = ev.kind;
    if (kind === 'storm') {
      if (r.hearts >= ev.hits0 && r.hearts > 0) {
        const bonus = Math.round(90 * (1 + 0.45 * (r.tier - 1)));
        this.addGold(bonus, r.player.x, r.player.y - 80, true);
        this.emitText(r.player.x, r.player.y - 120, `STORM CLEAR +${formatNum(bonus)}`, '#FFE28A');
        this.emit('toast', { key: 'event_storm_clear', bonus });
        this.sfx.play('sfx_clear');
        this.sfx.vibrate('medium');
      }
    }
    ev.active = false;
    ev.kind = null;
    ev.t = 0;
    ev.wind = 0;
    ev.nextT = C.EVENT_GAP_MIN + Math.random() * (C.EVENT_GAP_MAX - C.EVENT_GAP_MIN);
    this.emit('event-end', { kind });
  }

  spawnShowerFruit() {
    const r = this.run;
    const f = pickFruit(4, r.tier);
    const margin = 60;
    r.fruitsList.push({
      f,
      x: margin + Math.random() * (C.W - margin * 2),
      y: -40 - Math.random() * 420,
      vy: 250 + Math.random() * 150,
      drift: (Math.random() - 0.5) * 40,
      rot: (Math.random() - 0.5) * 0.8,
      spin: (Math.random() - 0.5) * 2.2,
      age: 0,
      got: false,
      shower: true,
      r: f.size * 0.42,
    });
  }

  // synchronized twin pincers from both sides, crossing at the same altitude
  spawnTwin() {
    const r = this.run;
    const y = C.MIN_Y + 30 + Math.random() * (C.MAX_Y - C.MIN_Y - 120);
    const pool = obstaclePool(r.zoneId);
    const o = pool[Math.floor(Math.random() * pool.length)];
    const spd = o.vx * 1.05 * (1 + 0.1 * (r.tier - 1));
    for (const side of ['L', 'R']) {
      r.warnings.push({
        side,
        y,
        obs: o,
        t: 0.66,
        total: 0.66,
        vx: side === 'L' ? spd : -spd,
        preset: true,
      });
    }
  }

  // ---------- entities ----------
  spawnFruit() {
    const r = this.run;
    const f = pickFruit(r.zoneId, r.tier);
    const margin = 90;
    r.fruitsList.push({
      f,
      x: margin + Math.random() * (C.W - margin * 2),
      y: -70 - Math.random() * 40,
      vy: 205 + Math.random() * 85 + Math.min(60, r.tier * 6),
      drift: (Math.random() - 0.5) * 26,
      rot: (Math.random() - 0.5) * 0.6,
      spin: (Math.random() - 0.5) * 1.4,
      age: 0,
      got: false,
      r: f.size * 0.42,
    });
  }

  // obstacle formations escalate with the sky zone: zig-zag pairs, twin pincers, fast storm birds, patrol ships
  queueObstacle(delayBias) {
    const r = this.run;
    const z = r.zoneId;
    const roll = Math.random();
    if (z >= 23 && roll < 0.34) {
      // deep space: a squadron of three patrol ships sweeps in one after another
      for (let i = 0; i < 3; i++) {
        this.queueWarning({ id: 'spaceship', delay: -0.08 + i * 0.14, spd: 1 + i * 0.06 });
      }
      return;
    }
    if (z >= 8 && roll < 0.26) { this.spawnTwin(); return; }
    if (z >= 11 && roll < 0.44) { this.queueWarning({ id: 'stormbird', spd: 1.42 }); return; }
    if (z >= 4 && roll < 0.66) {
      const side = Math.random() < 0.5 ? 'L' : 'R';
      const y = C.MIN_Y + 40 + Math.random() * 200;
      this.queueWarning({ side, y, preset: true });
      this.queueWarning({ side: side === 'L' ? 'R' : 'L', y: y + 150, preset: true });
      return;
    }
    this.queueWarning({ delay: delayBias ? -0.12 : 0 });
  }

  queueWarning(opts) {
    const r = this.run;
    const pool = obstaclePool(r.zoneId);
    const o = opts && opts.id
      ? (OBSTACLES.find((x) => x.id === opts.id) || pool[0])
      : pool[Math.floor(Math.random() * pool.length)];
    const side = (opts && opts.side) || (Math.random() < 0.5 ? 'L' : 'R');
    const y0 = opts && opts.y != null ? opts.y : C.MIN_Y + 40 + Math.random() * (C.MAX_Y - C.MIN_Y - 80);
    const speed = o.vx * ((opts && opts.spd) || 1) * (1 + Math.min(0.5, r.t / 190)) * (side === 'L' ? 1 : -1);
    const warn = Math.max(0.5, (0.82 - Math.min(0.2, r.t / 400)) + ((opts && opts.delay) || 0));
    r.warnings.push({ side, y: y0, obs: o, t: warn, total: warn, vx: speed, preset: !!(opts && opts.y != null) });
  }

  updateWarnings(dt) {
    const r = this.run;
    for (let i = r.warnings.length - 1; i >= 0; i--) {
      const w = r.warnings[i];
      w.t -= dt;
      if (w.t <= 0) {
        const o = w.obs;
        const x0 = w.side === 'L' ? -o.w * 0.6 : C.W + o.w * 0.6;
        // the hazard sweeps across one altitude band: the rabbit dodges by moving up or down in 2D
        if (!w.preset) w.y = C.MIN_Y + 30 + Math.random() * (C.MAX_Y - C.MIN_Y - 100);
        r.obstacles.push({
          o,
          x: x0,
          y: w.y,
          baseY: w.y,
          vx: w.vx,
          vy: (Math.random() - 0.5) * 26,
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
    const magnet = fever ? 330 : this.magnetRange();
    for (const fr of r.fruitsList) {
      fr.age += dt;
      fr.y += fr.vy * dt;
      fr.x += fr.drift * dt;
      fr.rot += fr.spin * dt;
      const dx = p.x - fr.x;
      const dy = p.y - fr.y;
      const d = Math.hypot(dx, dy);
      if (d < magnet && d > 1 && fr.y > -40) {
        const pull = fever ? 620 : 150;
        fr.x += (dx / d) * pull * dt;
        fr.y += (dy / d) * pull * dt;
      }
      if (d < fr.r + C.PLAYER_R * 0.82) {
        fr.got = true;
        this.catchFruit(fr, false);
        continue;
      }
      let taken = false;
      for (const w of r.wingmen) {
        if (Math.hypot(fr.x - w.x, fr.y - w.y) < 52) {
          fr.got = true;
          this.catchFruit(fr, true, w);
          taken = true;
          break;
        }
      }
      if (taken) continue;
      if (fr.y > C.H + 80) fr.got = true;
    }
    r.fruitsList = r.fruitsList.filter((f) => !f.got);
  }

  // ---- photo-zone sticker gifts: cumulative flight distance opens one sticker per milestone ----
  stickerDistNow() {
    const r = this.run;
    if (!r) return Math.max(0, Math.floor(this.save.stickerDist || 0));
    return Math.max(0, Math.floor((r.stickerBase || 0) + (r.alt || 0)));
  }

  commitStickerDist() {
    const d = this.stickerDistNow();
    if (d > (this.save.stickerDist || 0)) { this.save.stickerDist = d; this.dirty = true; }
  }

  checkStickerGifts() {
    const r = this.run;
    if (!r) return;
    const total = this.stickerDistNow();
    if (total > (this.save.stickerDist || 0)) this.save.stickerDist = total;
    let n = Math.max(1, Math.min(STICKERS.length, Math.floor(Number(this.save.stickerUnlocked) || 1)));
    while (n < STICKERS.length && total >= STICKERS[n].dist) {
      n += 1;
      this.save.stickerUnlocked = n;
      const st = STICKERS[n - 1];
      this.sfx.play('sfx_upgrade');
      this.emit('sticker-gift', {
        index: n - 1, total: STICKERS.length, nameKey: st.nameKey, src: st.src,
        dist: st.dist, flown: total,
      });
      this.burst(r.player.x, r.player.y, '#FFE28A', 18);
      this.persist();
    }
  }

  catchFruit(fr, byWing, wing) {
    const r = this.run;
    const f = fr.f;
    if (!byWing) {
      r.combo = Math.min(C.COMBO_MAX, r.combo + 1);
      r.comboT = C.COMBO_WINDOW;
      r.bestCombo = Math.max(r.bestCombo, r.combo);
    }
    const comboMult = 1 + Math.min(r.combo, 20) * 0.08;
    const amount = Math.max(1, Math.round(f.gold * this.goldMult() * comboMult * tierMult(r.tier) * (byWing ? 0.8 : 1)));
    const sx = wing ? wing.x : fr.x;
    const sy = wing ? wing.y : fr.y;
    this.addGold(amount, sx, sy);
    r.fruits += 1;
    r.alt += f.alt;
    if (r.feverT <= 0) {
      r.fever = Math.min(C.FEVER_MAX, r.fever + f.fever * (byWing ? 0.6 : 1));
      if (r.fever >= C.FEVER_MAX) this.startFever();
    }
    this.burst(sx, sy, f.rare ? '#FFD34A' : '#FFB6D5', f.rare ? 16 : 9);
    if (byWing && wing) {
      wing.pop = 1;
      this.burst(sx, sy, '#FFE9A3', 9);
      this.emitText(sx, sy - 10, '✨', '#FFF6CF');
    }
    if (!byWing && r.combo > 0 && r.combo % 10 === 0) {
      this.emitText(r.player.x, r.player.y - 100, `COMBO ×${r.combo}!`, '#FFD24A');
      this.burst(r.player.x, r.player.y, '#FFD24A', 14);
      this.sfx.vibrate('medium');
    }
    this.sfx.play(f.rare ? 'sfx_gold' : 'sfx_catch', { pitch: 1 + Math.min(0.5, r.combo * 0.02) });
    // a crisp little tap for every fruit the player catches (gold/rainbow apples get a richer pulse)
    if (!byWing) this.sfx.vibrate(f.rare ? [14, 26, 20] : 'light');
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

  // gold is banked the moment it is earned so live upgrades and idle sessions never lose it
  addGold(n, x, y, quiet) {
    const r = this.run;
    if (!r) return;
    r.gold += n;
    this.save.gold += n;
    this.save.totalGold += n;
    this.dirty = true;
    if (x != null) this.emitText(x, y - 26, '+' + formatNum(n), quiet ? '#FFE9A3' : '#FFD24A');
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
    for (const t of r.trail) t.life -= dt;
    r.trail = r.trail.filter((t) => t.life > 0);
    for (const t of r.texts) { t.life -= dt; t.y -= 46 * dt; }
    r.texts = r.texts.filter((t) => t.life > 0);
  }

  // end the current flight and report the session (gold is already banked)
  endRun(reason) {
    const r = this.run;
    if (!r || r.ended) return;
    r.ended = true;
    r.phase = 'end';
    const alt = Math.round(r.alt);
    const prevBest = this.save.bestAltitude || 0;
    const isBest = alt > prevBest;
    this.save.runs = (this.save.runs || 0) + 1;
    this.save.totalFruits = (this.save.totalFruits || 0) + r.fruits;
    this.save.totalObstacles = (this.save.totalObstacles || 0) + r.revives;
    this.save.bestAltitude = Math.max(prevBest, alt);
    this.save.bestFruits = Math.max(this.save.bestFruits || 0, r.fruits);
    this.save.bestCombo = Math.max(this.save.bestCombo || 0, r.bestCombo);
    this.commitStickerDist();
    this.persist();
    this.emit('result', {
      complete: false,
      reason: reason || 'quit',
      alt,
      tier: r.tier,
      fruits: r.fruits,
      gold: r.gold,
      combo: r.bestCombo,
      time: Math.round(r.t),
      revives: r.revives,
      isBest,
      best: this.save.bestAltitude,
      zoneId: r.zoneId,
    });
  }
}
