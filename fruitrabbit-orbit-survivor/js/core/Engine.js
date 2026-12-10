// FruitRabbit: Orbit Survivor — core game engine
// Orbit (ω ← horizontal drag, s ← vertical drag) · orbit merge Lv1→Lv4 · 5 family effects
// enemies 6 + 3 bosses · waves · 24 roguelike cards · vortex · 100 stages · idle farm · save
import {
  C, FAMILIES, FRUITS, FRUIT_BY_FILE, CARDS, CARD_BY_ID, UPGRADES, IDLE, STAGES, CHAPTERS,
  ENEMY_DEFS, BOSS_IDS, GRADE_COST, STARTERS, RARITY_W, statsOf, starsFor,
} from '../data/fruits.js?v=1027';

const FIXED = 1 / 60;
const CX = C.center.x;
const CY = C.center.y;
const SATS = C.satScale || 1.2; // satellite hit radius follows the 1.2x drawn size
const SAVE_KEY = 'fr_orbit_v1';
const K_SQUEEZE = 0.0022;
const HIT_GRACE = C.bladeGrace;

// ---------- save ----------
function defaultSave() {
  return {
    v: 1,
    coins: 200,
    totalCoins: 200,
    gems: 5,
    cleared: [],
    stars: {},
    best: 0,
    codex: { watermelon: 1, apple: 1 },
    upg: { core_hp: 0, base_spin: 0, start_slots: 0, idle_rate: 0 },
    idle: { lastClaim: Date.now() - 3 * 3600e3 },
    iap: { no_ads: false, starter: false },
    settings: { sfx: true, haptics: true, lang: null },
    stats: { runs: 0, merges: 0, playSec: 0 },
  };
}

function loadSave() {
  const base = defaultSave();
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return base;
    const s = JSON.parse(raw);
    if (!s || typeof s !== 'object') return base;
    const out = { ...base, ...s };
    out.upg = { ...base.upg, ...(s.upg || {}) };
    out.settings = { ...base.settings, ...(s.settings || {}) };
    out.stats = { ...base.stats, ...(s.stats || {}) };
    out.idle = { ...base.idle, ...(s.idle || {}) };
    out.iap = { ...base.iap, ...(s.iap || {}) };
    out.codex = s.codex && typeof s.codex === 'object' ? s.codex : base.codex;
    out.cleared = Array.isArray(s.cleared) ? s.cleared : [];
    out.stars = s.stars && typeof s.stars === 'object' ? s.stars : {};
    return out;
  } catch (e) {
    return base;
  }
}

let _uid = 1;

export class Engine {
  constructor(sfx) {
    this.sfx = sfx;
    this.save = loadSave();
    this.run = null;
    this.handlers = {};
    this.t = 0;
    this.acc = 0;
  }

  // ---------- events ----------
  on(ev, fn) { (this.handlers[ev] || (this.handlers[ev] = [])).push(fn); return this; }
  emit(ev, data) { (this.handlers[ev] || []).forEach((fn) => { try { fn(data); } catch (e) { console.error(e); } }); }

  // ---------- money ----------
  get coins() { return this.run && (this.run.phase === 'play' || this.run.phase === 'card' || this.run.phase === 'ready') ? this.run.wallet : this.save.coins; }
  get gems() { return this.save.gems; }

  persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.save)); } catch (e) { /* quota */ }
  }

  // ---------- meta ----------
  clearedCount() { return this.save.cleared.length; }
  isCleared(id) { return this.save.cleared.indexOf(id) >= 0; }
  starsOf(id) { return this.save.stars[id] || 0; }
  codexCount() { return Object.keys(this.save.codex).filter((k) => this.save.codex[k]).length; }

  stageUnlocked(id) {
    const idx = STAGES.findIndex((s) => s.id === id);
    if (idx <= 0) return true;
    return this.isCleared(STAGES[idx - 1].id);
  }
  nextStageId() {
    for (const s of STAGES) if (!this.isCleared(s.id)) return s.id;
    return STAGES[STAGES.length - 1].id;
  }
  infinityUnlocked() { return this.isCleared('10-10'); }

  idlePerHour() {
    const base = IDLE.basePerHour + IDLE.perStage * this.clearedCount();
    const unlock = 1 + IDLE.perRabbit * this.codexCount();
    const upg = 1 + IDLE.perLevel * (this.save.upg.idle_rate || 0);
    return base * unlock * upg;
  }

  idlePending(now) {
    const last = this.save.idle.lastClaim || 0;
    now = now || Date.now();
    if (!last) return 0;
    let h = (now - last) / 3600e3;
    if (!isFinite(h) || h <= 0) return 0; // clock rolled back → nothing
    h = Math.min(h, IDLE.capHours);
    if (h * 60 < IDLE.claimMinMinutes) return 0;
    return Math.floor(this.idlePerHour() * h);
  }

  claimIdle() {
    const now = Date.now();
    const pending = this.idlePending(now);
    if (pending <= 0) return 0;
    this.save.coins += pending;
    this.save.totalCoins = (this.save.totalCoins || 0) + pending;
    this.save.idle.lastClaim = now;
    this.persist();
    this.emit('coins', pending);
    return pending;
  }

  upgradeCost(key) {
    const track = UPGRADES.find((u) => u.key === key);
    if (!track) return Infinity;
    const lv = this.save.upg[key] || 0;
    if (lv >= track.maxLv) return Infinity;
    return track.levels[lv].cost;
  }

  buyUpgrade(key) {
    const cost = this.upgradeCost(key);
    if (!isFinite(cost) || this.save.coins < cost) return false;
    this.save.coins -= cost;
    this.save.upg[key] = (this.save.upg[key] || 0) + 1;
    this.persist();
    this.emit('coins', -cost);
    this.sfx.play('sfx_card');
    return true;
  }

  unlockFruit(file) {
    const f = FRUIT_BY_FILE[file];
    if (!f || this.save.codex[file]) return false;
    const cost = GRADE_COST[f.grade] || 400;
    if (this.save.coins < cost) return false;
    this.save.coins -= cost;
    this.save.codex[file] = 1;
    this.persist();
    this.emit('coins', -cost);
    this.sfx.play('sfx_coin');
    return true;
  }

  unlockNextFruit() {
    const order = [...FRUITS].sort((a, b) => {
      const w = { '일반': 0, '희귀': 1, '영웅': 2, '전설': 3 };
      return (w[a.grade] - w[b.grade]) || (a.family < b.family ? -1 : 1);
    });
    for (const f of order) {
      if (!this.save.codex[f.file]) { this.save.codex[f.file] = 1; return f; }
    }
    return null;
  }

  setLang(lang) { this.save.settings.lang = lang; this.persist(); }
  setSetting(key, val) { this.save.settings[key] = val; this.persist(); }
  resetSave() { this.save = defaultSave(); this.persist(); }

  // ---------- run ----------
  maxSlots() {
    const lv = this.save.upg.start_slots || 0;
    return 6 + Math.floor(lv / 3); // 6 → 9
  }

  startRun(stageId, mode) {
    mode = mode || 'stage';
    let stage = STAGES.find((s) => s.id === stageId) || STAGES[0];
    if (mode === 'infinity') {
      stage = { ...STAGES[99], id: '∞', boss: false, bossType: null, waves: [], waveCount: 0, hpMul: 3.2, chapterKo: '오빗 인피니티', chapterEn: 'Orbit Infinity', bg: 'bg_branch10.webp', stage: 0, chapter: 10 };
    }
    const cards = {};
    const maxHp = 100 + 10 * (this.save.upg.core_hp || 0);
    const rings = 2;
    const run = {
      mode,
      stage,
      stageId: stage.id,
      phase: 'ready',
      readyT: 1.6,
      waveIndex: 0,
      waveTotal: mode === 'infinity' ? Infinity : (stage.waves ? stage.waves.length : 4),
      wave: null,
      hp: maxHp,
      maxHp,
      wallet: this.save.coins,
      earned: 0,
      spent: 0,
      coins: 0,
      gemsGained: 0,
      kills: 0,
      merges: 0,
      eliteKills: 0,
      t: 0,
      elapsed: 0,
      realT: 0,
      omega: C.omegaIdle * (1 + 0.04 * (this.save.upg.base_spin || 0)),
      omegaTarget: C.omegaIdle * (1 + 0.04 * (this.save.upg.base_spin || 0)),
      s: 1,
      sTarget: 1,
      dragging: false,
      rings,
      units: [],
      enemies: [],
      pools: [],
      particles: [],
      rings_fx: [],
      spawnGroups: [],
      cards,
      cardOffer: [],
      freeRerollUsed: false,
      adRerollUsed: false,
      insertCount: 0,
      tray: [],
      speed: 1,
      paused: false,
      hitstop: 0,
      shakeT: 0,
      shakeMag: 0,
      flash: 0,
      vortexCd: 0,
      vortexFx: 0,
      overdrive: 0,
      shield: 0,
      blendUsed: false,
      hint: 0,
      acc: 0,
      coreDamage: 0,
      banner: null,
      infinityWaveMul: 1,
      score: 0,
      dead: false,
    };
    // starting units: pairs so the first merge is reachable
    const g = stage.g || 1;
    let nUnits = 4;
    if (stage.id === '1-1') nUnits = 2;
    nUnits = Math.max(nUnits, 2 + Math.floor((this.save.upg.start_slots || 0) / 3));
    if (mode === 'infinity') nUnits = 6;
    const pool = STARTERS;
    const f1 = pool[(g - 1) % pool.length];
    const f2 = pool[(g + 2) % pool.length];
    const pairFruits = nUnits <= 2 ? [f1, f1] : [f1, f1, f2, f2, pool[(g + 4) % pool.length], pool[(g + 5) % pool.length]];
    const count = Math.min(nUnits, this.maxSlots());
    for (let i = 0; i < count; i++) {
      const file = pairFruits[i % pairFruits.length] || f1;
      const ring = i < 3 ? 0 : 1;
      run.units.push(this.makeUnit(file, 1, ring, 0.3 + i * 0.7));
    }
    run.tray = this.rollTray(run);
    this.run = run;
    this.save.stats.runs++;
    this.emit('run-start', run);
    this.emit('banner', { wave: 1, total: run.waveTotal, mode, text: null });
    this.sfx.play('sfx_spawn');
    return run;
  }

  makeUnit(file, lv, ring, theta) {
    const fruit = FRUIT_BY_FILE[file] || FRUITS[0];
    return {
      id: _uid++,
      file: fruit.file,
      fruit,
      lv,
      ring,
      theta: theta != null ? theta : Math.random() * Math.PI * 2,
      jitter: (Math.random() * 2 - 1) * 0.07,
      mergeLock: 0,
      squash: 0,
      squashAng: 0,
      acidT: Math.random() * 0.4,
      seedT: Math.random() * 0.6,
      spikeT: Math.random() * 0.8,
      glow: 0,
    };
  }

  rollTray(run) {
    const out = [];
    const onOrbit = run.units.map((u) => u.file);
    for (let i = 0; i < 3; i++) {
      if (onOrbit.length && Math.random() < 0.55) {
        out.push(onOrbit[Math.floor(Math.random() * onOrbit.length)]);
      } else {
        out.push(STARTERS[Math.floor(Math.random() * STARTERS.length)]);
      }
    }
    return out;
  }

  // ---------- input ----------
  pointerDown(x, y) {
    const r = this.run;
    if (!r) return;
    this._px = x; this._py = y;
    r.dragging = true;
  }
  pointerMove(x, y) {
    const r = this.run;
    if (!r || !r.dragging) return;
    const dx = x - this._px;
    const dy = y - this._py;
    this._px = x; this._py = y;
    // horizontal → angular speed ; vertical → orbit squeeze (spec 10.3 vector ratio)
    const ax = Math.abs(dx), ay = Math.abs(dy);
    if (ax > 0) r.omegaTarget = Math.max(C.omegaMin, Math.min(C.omegaMax, r.omegaTarget + dx * C.spinPerDrag * (ax > ay * 1.4 ? 1 : 0.7)));
    if (ay > 0) r.sTarget = Math.max(C.squeeze.min, Math.min(C.squeeze.max, r.sTarget - dy * K_SQUEEZE * (ay > ax * 1.4 ? 1 : 0.7)));
  }
  pointerUp() { if (this.run) this.run.dragging = false; }

  toggleSpeed() { if (this.run) this.run.speed = this.run.speed === 1 ? 2 : 1; return this.run ? this.run.speed : 1; }
  setPaused(p) { if (this.run) this.run.paused = p; }

  // ---------- main update ----------
  update(dt) {
    const r = this.run;
    if (!r) return;
    if (r.paused) return;
    r.realT += dt;
    if (r.shakeT > 0) r.shakeT -= dt;
    if (r.flash > 0) r.flash -= dt;
    if (r.vortexFx > 0) r.vortexFx -= dt;

    // orbit is always live (READY included) — feels responsive even between waves
    const idle = C.omegaIdle * (1 + 0.04 * (this.save.upg.base_spin || 0));
    r.omega += (r.omegaTarget - r.omega) * Math.min(1, dt / C.omegaDecay);
    if (!r.dragging) r.omegaTarget += (idle - r.omegaTarget) * Math.min(1, dt / 1.6);
    r.s += (r.sTarget - r.s) * Math.min(1, dt / 0.12);
    if (!r.dragging) r.sTarget += (1 - r.sTarget) * Math.min(1, dt / 0.55);

    if (r.phase === 'ready') {
      r.readyT -= dt;
      if (r.readyT <= 0) { r.phase = 'play'; this.beginWave(); }
    }
    if (r.phase !== 'play') { this.updateFx(dt); return; }
    if (r.hitstop > 0) { r.hitstop -= dt; this.updateFx(dt); return; }

    r.elapsed += dt;
    r.acc += Math.min(dt, 0.1) * r.speed;
    let n = 0;
    while (r.acc >= FIXED && n < 3) { this.step(FIXED); r.acc -= FIXED; n++; }
    if (n === 3) r.acc = 0;
    this.updateFx(dt);
  }

  // ---------- one physics step ----------
  step(dt) {
    const r = this.run;
    r.t += dt;

    // units
    const sizeCard = this.st('sat_size');
    const dmgCard = this.st('sat_dmg');
    for (const u of r.units) {
      u.theta = (u.theta + r.omega * statsOf(u.fruit, u.lv).spin * (1 + u.jitter) * dt) % (Math.PI * 2);
      if (u.mergeLock > 0) u.mergeLock -= dt;
      if (u.squash > 0) u.squash = Math.max(0, u.squash - dt * 3.2);
      if (u.glow > 0) u.glow -= dt;
    }

    // family timers (B acid, C seeds, D spikes)
    this.familyTick(dt, sizeCard, dmgCard);

    // identical fruits on the same ring drift together (merge assist)
    this.mergeAttract(dt);

    // spawn queue
    this.spawnTick(dt);

    // enemies
    this.enemyTick(dt);

    // acid pools
    this.poolTick(dt);

    // unit ↔ enemy blades
    this.bladeTick(sizeCard, dmgCard);

    // merges
    this.mergeTick();

    // vortex cooldown / overdrive
    if (r.vortexCd > 0) r.vortexCd = Math.max(0, r.vortexCd - dt);
    if (r.overdrive > 0) {
      r.overdrive -= dt;
      r.omegaTarget = Math.max(r.omegaTarget, 5.6);
      r.sTarget = Math.min(r.sTarget, 0.66);
    }

    // wave clear check
    if (r.phase === 'play' && this.spawnEmpty() && r.enemies.length === 0) this.waveClear();
  }

  mergeAttract(dt) {
    const r = this.run;
    const us = r.units;
    for (let i = 0; i < us.length; i++) {
      for (let j = i + 1; j < us.length; j++) {
        const a = us[i], b = us[j];
        if (a.file !== b.file || a.lv !== b.lv || a.lv > 4 || a.ring !== b.ring) continue;
        let d = b.theta - a.theta;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        if (Math.abs(d) > 1.3) continue;
        const k = 0.16 * dt;
        a.theta += d * k;
        b.theta -= d * k;
      }
    }
  }

  st(id) { const r = this.run; return (r && r.cards[id]) || 0; }

  // ---------- families ----------
  familyTick(dt, sizeCard, dmgCard) {
    const r = this.run;
    for (const u of r.units) {
      const fam = u.fruit.family;
      if (fam === 'B') {
        u.acidT -= dt;
        if (u.acidT <= 0) {
          u.acidT = 0.5;
          const p = this.unitDrawPos(u);
          const dmg = (8 * u.lv) * (1 + 0.5 * this.st('acid_amp'));
          r.pools.push({ x: p.x, y: p.y, r: 36, life: 2.5, max: 2.5, dps: dmg, lv: u.lv });
          if (r.pools.length > 24) r.pools.shift();
        }
      } else if (fam === 'C') {
        u.seedT -= dt;
        if (u.seedT <= 0) {
          u.seedT = 0.85;
          const targets = this.nearestEnemies(this.unitDrawPos(u), 260, 1 + this.st('seed_multi'));
          const dmg = (14 * u.lv) * (1 + 0.25 * dmgCard);
          for (const e of targets) {
            const p = this.unitDrawPos(u);
            this.hitEnemyRaw(e, dmg, { kind: 'seed' });
            this.fxLine(p.x, p.y, e.x, e.y, '#9CCB3B');
          }
          if (targets.length) this.sfx.play('sfx_blade', { pitch: 1.15 });
        }
      } else if (fam === 'D') {
        u.spikeT -= dt;
        if (u.spikeT <= 0) {
          const p = this.unitDrawPos(u);
          const near = r.enemies.filter((e) => !e.dead && (e.x - p.x) ** 2 + (e.y - p.y) ** 2 < 150 * 150);
          if (near.length) {
            u.spikeT = 1.2;
            const dmg = (9 * u.lv) * (1 + 0.25 * dmgCard);
            for (const e of near) this.hitEnemyRaw(e, dmg, { kind: 'spike' });
            r.rings_fx.push({ kind: 'fx_thorn', x: p.x, y: p.y, r0: 20, r: 20, max: 150, life: 0.35, maxLife: 0.35, color: '#A86BD8' });
            this.sfx.play('sfx_blade', { pitch: 0.8 });
          }
        }
      }
    }
  }

  poolTick(dt) {
    const r = this.run;
    for (let i = r.pools.length - 1; i >= 0; i--) {
      const p = r.pools[i];
      p.life -= dt;
      const dmg = p.dps * dt;
      for (const e of r.enemies) {
        if (e.dead) continue;
        const dx = e.x - p.x, dy = e.y - p.y;
        const rr = p.r + e.r * 0.8;
        if (dx * dx + dy * dy < rr * rr) this.hitEnemyRaw(e, dmg, { kind: 'acid', silent: true });
      }
      if (p.life <= 0) r.pools.splice(i, 1);
    }
  }

  // ---------- spawn / waves ----------
  currentWave() {
    const r = this.run;
    if (r.mode === 'infinity') return this.infinityWave(r.waveIndex);
    const w = r.stage.waves && r.stage.waves[r.waveIndex];
    if (!w) return { index: r.waveIndex + 1, groups: [{ type: 'fly', count: 4, interval: 0.55 }], boss: null };
    return w;
  }

  infinityWave(idx) {
    const ch = 10;
    const pool = ['fly', 'rotapple', 'mold', 'beetle', 'wasp', 'jelly'];
    const boss = idx > 0 && (idx + 1) % 10 === 0;
    const n = Math.min(26, 8 + Math.floor(idx * 1.4));
    const groups = [];
    if (boss) {
      groups.push({ type: ['queen', 'crown', 'eater'][Math.floor(idx / 10) % 3], count: 1, interval: 0 });
    } else {
      for (let gi = 0; gi < 3; gi++) {
        groups.push({ type: pool[Math.floor(Math.random() * pool.length)], count: Math.max(2, Math.round(n / 3)), interval: 0.5 });
      }
    }
    return { index: idx + 1, groups, boss: boss ? groups[0].type : null };
  }

  beginWave() {
    const r = this.run;
    const w = this.currentWave();
    r.wave = w;
    r.spawnGroups = (w.groups || []).map((g) => ({ type: g.type, left: g.count, interval: g.interval || 0.55, timer: 0.2 }));
    const isBoss = !!(w.boss || (w.groups || []).some((g) => BOSS_IDS.includes(g.type)));
    this.emit('banner', { wave: r.waveIndex + 1, total: r.waveTotal, boss: isBoss });
    // cold-open card: freeze enemies at wave start
    if (this.st('freeze_start')) r.freezeT = 2;
    this.sfx.play(isBoss ? 'sfx_vortex' : 'sfx_spawn');
  }

  spawnEmpty() { const r = this.run; return !r.spawnGroups.some((g) => g.left > 0); }

  spawnTick(dt) {
    const r = this.run;
    for (const g of r.spawnGroups) {
      if (g.left <= 0) continue;
      g.timer -= dt;
      if (g.timer <= 0) {
        if (r.enemies.length < C.enemyMax) {
          this.spawnEnemy(g.type);
          g.left--;
          g.timer = g.interval;
        } else {
          g.timer = 0.4;
        }
        if (g.left > 0) { /* keep queue drained in order */ }
      }
      break; // only the first unfinished group spawns → ordered groups
    }
  }

  spawnEnemy(type, x, y) {
    const r = this.run;
    const def = ENEMY_DEFS[type];
    if (!def) return null;
    const angle = Math.random() * Math.PI * 2;
    const hpMul = r.mode === 'infinity' ? r.stage.hpMul * Math.pow(1.06, r.waveIndex) : r.stage.hpMul;
    const boss = BOSS_IDS.includes(type);
    const hp = def.hp * hpMul * (boss ? 0.85 : 1);
    const e = {
      id: _uid++,
      type,
      def,
      hp,
      maxHp: hp,
      r: def.r,
      speed: def.speed,
      armor: def.armor || 0,
      coin: def.coin,
      coreDmg: def.coreDmg || 1,
      x: x != null ? x : CX + Math.cos(angle) * C.spawnR,
      y: y != null ? y : CY + Math.sin(angle) * C.spawnR,
      stun: 0,
      kbx: 0,
      kby: 0,
      atkCd: 0.6,
      hitBy: {},
      dead: false,
      boss,
      t: Math.random() * 4,
      flash: 0,
      invuln: 0,
      phaseDone: {},
      split: def.behavior === 'split2' ? 2 : def.behavior === 'split3' ? 3 : 0,
    };
    r.enemies.push(e);
    return e;
  }

  enemyTick(dt) {
    const r = this.run;
    if (r.freezeT > 0) r.freezeT -= dt;
    const slow = 1 - 0.15 * this.st('slow_aura');
    for (let i = r.enemies.length - 1; i >= 0; i--) {
      const e = r.enemies[i];
      if (e.dead) { r.enemies.splice(i, 1); continue; }
      e.t += dt;
      if (e.flash > 0) e.flash -= dt;
      if (e.invuln > 0) e.invuln -= dt;
      if (e.stun > 0) e.stun -= dt;

      // boss patterns
      if (e.type === 'queen') {
        e.summonT = (e.summonT || 6) - dt;
        if (e.summonT <= 0) {
          e.summonT = 6;
          for (let k = 0; k < 3; k++) this.spawnEnemy('fly', e.x + Math.cos(k * 2.1) * 40, e.y + Math.sin(k * 2.1) * 40);
        }
      } else if (e.type === 'eater') {
        [0.75, 0.5, 0.25].forEach((th, k) => {
          if (e.hp / e.maxHp <= th && !e.phaseDone[k]) {
            e.phaseDone[k] = true;
            e.invuln = 1.5;
            for (let m = 0; m < 2; m++) this.spawnEnemy('jelly', e.x + 30, e.y + m * 30);
            this.fxRing(e.x, e.y, 60, 160, '#7BD3F0');
            this.sfx.play('sfx_merge1');
          }
        });
      }

      const dx = CX - e.x;
      const dy = CY - e.y;
      const d = Math.hypot(dx, dy) || 1;
      const stop = C.coreR + e.r + C.stopMargin;
      const frozen = r.freezeT > 0 || e.stun > 0;
      if (d > stop) {
        if (!frozen) {
          let sp = e.speed * slow;
          if (e.def.behavior === 'dash' && (e.t % 4) < 1) sp = 120;
          e.x += (dx / d) * sp * dt;
          e.y += (dy / d) * sp * dt;
        }
      } else {
        e.atkCd -= dt;
        if (e.atkCd <= 0) {
          e.atkCd = e.boss ? C.bossAtkInterval : C.enemyAtkInterval;
          this.damageCore(e.coreDmg, e);
        }
      }
      // knockback
      e.x += e.kbx * dt;
      e.y += e.kby * dt;
      const decay = Math.max(0, 1 - C.kbDecay * dt);
      e.kbx *= decay;
      e.kby *= decay;
      // keep on field (never push out of the arena)
      const ox = e.x - CX, oy = e.y - CY;
      const od = Math.hypot(ox, oy);
      const lim = C.spawnR + 40;
      if (od > lim) { e.x = CX + (ox / od) * lim; e.y = CY + (oy / od) * lim; e.kbx *= 0.5; e.kby *= 0.5; }
    }
  }

  damageCore(amount, src) {
    const r = this.run;
    if (r.phase !== 'play') return;
    if (r.shield > 0) {
      r.shield--;
      this.fxRing(CX, CY, 60, 150, '#7BD3F0', 'fx_hit');
      this.emit('toast', { type: 'shield' });
      return;
    }
    r.hp -= amount;
    r.coreDamage += amount;
    this.shake(6 + 2 * ((src && src.r) || 20) / 30, 0.18);
    r.flash = 0.18;
    this.sfx.play('sfx_core_hit');
    // thorns
    const th = this.st('thorns');
    if (th) {
      for (const e of r.enemies) {
        const dd = (e.x - CX) ** 2 + (e.y - CY) ** 2;
        if (dd < 170 * 170) this.hitEnemyRaw(e, 30 * th, { kind: 'thorn' });
      }
    }
    if (r.hp <= 0) { r.hp = 0; this.finish(false); }
  }

  // ---------- combat ----------
  unitDrawPos(u) {
    const r = this.run;
    const R = C.rings[u.ring] * r.s;
    return { x: CX + R * Math.cos(u.theta), y: CY + R * Math.sin(u.theta) };
  }
  unitBodies(u) {
    const fam = u.fruit.family;
    if (fam !== 'E') return [{ x: this.unitDrawPos(u).x, y: this.unitDrawPos(u).y, mul: 1, dmgMul: 1 }];
    const n = u.lv >= 3 ? 3 : 2;
    const out = [];
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * 0.12;
      const R = C.rings[u.ring] * this.run.s;
      out.push({ x: CX + R * Math.cos(u.theta + off), y: CY + R * Math.sin(u.theta + off), mul: 0.8, dmgMul: 0.55 });
    }
    return out;
  }

  bladeTick(sizeCard, dmgCard) {
    const r = this.run;
    if (!r.enemies.length) return;
    const sizeMul = 1 + 0.12 * sizeCard;
    for (const u of r.units) {
      const bodies = this.unitBodies(u);
      for (const b of bodies) {
        for (const e of r.enemies) {
          if (e.dead) continue;
          const last = e.hitBy[u.id] || -99;
          if (r.t - last < C.hitCd) continue;
          const rr = C.satR[u.lv - 1] * SATS * sizeMul * b.mul + HIT_GRACE + e.r;
          const dx = e.x - b.x, dy = e.y - b.y;
          if (dx * dx + dy * dy > rr * rr) continue;
          e.hitBy[u.id] = r.t;
          this.hitEnemy(u, e, b.x, b.y, b.dmgMul);
          break; // one hit per body per step
        }
      }
    }
  }

  unitDamage(u, dmgMul, e) {
    const r = this.run;
    let dmg = statsOf(u.fruit, u.lv).dmg * dmgMul;
    dmg *= 1 + 0.25 * this.st('sat_dmg');
    const sync = this.st('orbit_sync');
    if (sync) {
      const same = r.units.filter((x) => x.ring === u.ring).length;
      if (same >= 2) dmg *= 1 + 0.2 * sync;
    }
    if (r.hp / r.maxHp <= 0.3 && this.st('last_stand')) dmg *= 1 + 0.5;
    if (this.st('crit') && Math.random() < 0.15 * this.st('crit')) dmg *= 1.8;
    if (e && e.boss && this.st('boss_slayer')) dmg *= 1 + 0.35 * this.st('boss_slayer');
    return dmg;
  }

  hitEnemy(u, e, fromX, fromY, dmgMul) {
    const r = this.run;
    const fam = u.fruit.family;
    let dmg = this.unitDamage(u, dmgMul || 1, e);
    dmg = Math.max(1, dmg - e.armor);
    if (this.crownAura(e)) dmg *= 0.8;
    e.hp -= dmg;
    e.flash = 0.12;
    // stun / knockback
    const stunT = fam === 'A' ? 0.45 : 0.12;
    e.stun = Math.max(e.stun, e.boss ? stunT * 0.35 : stunT);
    if (this.st('stun_hit') && Math.random() < 0.08 * this.st('stun_hit')) e.stun = Math.max(e.stun, 0.6);
    const famDef = FAMILIES[fam] || FAMILIES.A;
    const kbMul = e.boss ? 0.35 : 1;
    const kb = 60 * famDef.kb * (1 + 0.4 * this.st('knock')) * Math.sqrt(statsOf(u.fruit, u.lv).mass) * kbMul;
    const dx = e.x - fromX, dy = e.y - fromY;
    const dd = Math.hypot(dx, dy) || 1;
    e.kbx += (dx / dd) * kb;
    e.kby += (dy / dd) * kb;
    const kbm = Math.hypot(e.kbx, e.kby);
    if (kbm > C.kbMax) { e.kbx = (e.kbx / kbm) * C.kbMax; e.kby = (e.kby / kbm) * C.kbMax; }
    // squash on the unit
    u.squash = 0.3;
    u.squashAng = Math.atan2(-dy, -dx);
    this.fxText(e.x, e.y - e.r * 0.8, Math.round(dmg), famDef.color);
    if (r.enemies.length < 40) this.sfx.play('sfx_blade', { pitch: 0.9 + Math.random() * 0.25 });
    if (e.hp <= 0) this.killEnemy(e);
  }

  // damage without a source unit (acid, seed, spike, thorn, shockwave)
  hitEnemyRaw(e, dmg, opts) {
    if (e.dead) return;
    opts = opts || {};
    let d = Math.max(1, dmg - e.armor * (opts.kind === 'acid' ? 0.5 : 1));
    if (e.invuln > 0) return;
    if (this.crownAura(e)) d *= 0.8;
    e.hp -= d;
    e.flash = 0.1;
    if (!opts.silent) this.fxText(e.x, e.y - e.r * 0.7, Math.round(d), opts.kind === 'acid' ? '#9CCB3B' : '#A86BD8');
    if (e.hp <= 0) this.killEnemy(e);
  }

  crownAura(target) {
    const r = this.run;
    if (!r || target.type === 'crown') return false;
    for (const e of r.enemies) {
      if (e.dead || e.type !== 'crown') continue;
      if ((e.x - target.x) ** 2 + (e.y - target.y) ** 2 < 220 * 220) return true;
    }
    return false;
  }

  killEnemy(e) {
    if (e.dead) return;
    const r = this.run;
    e.dead = true;
    r.kills++;
    const coins = Math.round(e.coin * (this.st('juice_gain') ? 1 + 0.25 * this.st('juice_gain') : 1));
    r.wallet += coins;
    r.earned += coins;
    r.coins += coins;
    if (e.boss) {
      r.gemsGained += 8;
      r.score += 500;
      this.fxRing(e.x, e.y, e.r, e.r * 3, '#F7D046');
      this.sfx.play('sfx_merge3');
    }
    if (e.type === 'beetle' || e.boss) {
      r.eliteKills++;
      if (this.st('bounty')) r.gemsGained += this.st('bounty');
    }
    this.fxBurst(e.x, e.y, e.boss ? 26 : 8, e.def.color || '#E4595C');
    // splits
    if (e.split && r.enemies.length < C.enemyMax - 3) {
      const type = e.def.behavior === 'split2' ? 'spore' : 'mini';
      for (let i = 0; i < e.split; i++) {
        const a = (i / e.split) * Math.PI * 2;
        this.spawnEnemy(type, e.x + Math.cos(a) * 18, e.y + Math.sin(a) * 18);
      }
    }
    r.enemies = r.enemies.filter((x) => x !== e);
    if (r.enemies.length < 20) this.sfx.play('sfx_coin');
  }

  nearestEnemies(pos, range, count) {
    const r = this.run;
    const cands = [];
    for (const e of r.enemies) {
      if (e.dead) continue;
      const d2 = (e.x - pos.x) ** 2 + (e.y - pos.y) ** 2;
      if (d2 < range * range) cands.push([d2, e]);
    }
    cands.sort((a, b) => a[0] - b[0]);
    return cands.slice(0, Math.max(1, count)).map((c) => c[1]);
  }

  // ---------- merge ----------
  mergeTick() {
    const r = this.run;
    if (r.units.length < 2) return;
    for (let i = 0; i < r.units.length; i++) {
      const a = r.units[i];
      if (!a || a.mergeLock > 0) continue;
      for (let j = i + 1; j < r.units.length; j++) {
        const b = r.units[j];
        if (!b || b.mergeLock > 0) continue;
        if (a.file !== b.file || a.lv !== b.lv || a.lv > 4) continue;
        const pa = this.unitDrawPos(a);
        const pb = this.unitDrawPos(b);
        const rr = (C.satR[a.lv - 1] + C.satR[b.lv - 1]) * SATS;
        if ((pa.x - pb.x) ** 2 + (pa.y - pb.y) ** 2 > rr * rr) continue;
        this.doMerge(a, b);
        return; // one merge per step (no triple in one frame)
      }
    }
  }

  doMerge(a, b) {
    const r = this.run;
    const pa = this.unitDrawPos(a);
    const pb = this.unitDrawPos(b);
    const ma = statsOf(a.fruit, a.lv).mass;
    const mb = statsOf(b.fruit, b.lv).mass;
    const x = (pa.x * ma + pb.x * mb) / (ma + mb);
    const y = (pa.y * ma + pb.y * mb) / (ma + mb);
    const ring = Math.min(a.ring, b.ring);
    const idxA = r.units.indexOf(a);
    const idxB = r.units.indexOf(b);
    r.units = r.units.filter((u) => u !== a && u !== b);
    const lv = a.lv + 1;

    if (a.lv === 4) {
      // 두 Lv4 → 한 알 블렌드 (스테이지당 1회)
      if (r.blendUsed) { r.units.push(a, b); return; }
      r.blendUsed = true;
      const keep = this.makeUnit(a.file, 4, ring, Math.atan2(y - CY, x - CX));
      keep.mergeLock = r.t + 0.3;
      r.units.push(keep);
      for (const e of r.enemies) { this.hitEnemyRaw(e, 200, { kind: 'blend' }); e.stun = Math.max(e.stun, 1.2); }
      this.fxRing(CX, CY, 80, 380, '#FFFFFF', 'fx_merge');
      this.hitstop(0.2);
      this.shake(12, 0.4);
      this.sfx.play('sfx_merge3');
      r.merges++;
      this.emit('toast', { type: 'blend' });
      return;
    }

    const out = this.makeUnit(a.file, lv, ring, Math.atan2(y - CY, x - CX));
    out.mergeLock = r.t + C.mergeLock;
    out.squash = 0.34;
    out.squashAng = Math.atan2(pb.y - pa.y, pb.x - pa.x);
    out.glow = 0.6;
    r.units.push(out);

    // shockwave
    this.shockwave(x, y, 130, 18 * lv);
    if (this.st('merge_shock')) this.shockwave(x, y, 130, 18 * lv * 0.5 * this.st('merge_shock'));

    // coins by grade
    const mul = a.fruit.coinMul || 1;
    const gain = Math.round([8, 20, 50][Math.min(2, lv - 2)] * mul);
    r.wallet += gain; r.earned += gain; r.coins += gain;
    r.merges++;
    this.save.stats.merges++;

    this.hitstop(lv === 2 ? 0.09 : lv === 3 ? 0.14 : 0.2);
    this.shake(lv === 2 ? 4 : lv === 3 ? 7 : 10, 0.25);
    if (lv === 4) { r.flash = 0.35; this.fxRing(x, y, 40, 260, '#FFFFFF', 'fx_merge'); }
    this.fxRing(x, y, 20, 130, lv >= 4 ? '#FFD6F2' : lv === 3 ? '#F7D046' : '#FFF2C9', 'fx_merge');
    this.fxBurst(x, y, 10 + lv * 5, '#FFF2C9');
    this.sfx.play(lv >= 4 ? 'sfx_merge3' : lv === 3 ? 'sfx_merge2' : 'sfx_merge1');
    this.emit('toast', { type: 'merge', lv });
    if (lv === 4) this.emit('toast', { type: 'levelup' });
  }

  shockwave(x, y, radius, dmg) {
    const r = this.run;
    for (const e of r.enemies) {
      if (e.dead) continue;
      if ((e.x - x) ** 2 + (e.y - y) ** 2 < (radius + e.r) ** 2) this.hitEnemyRaw(e, dmg, { kind: 'shock' });
    }
    this.fxRing(x, y, 10, radius, '#FFFFFF');
  }

  hitstop(s) { const r = this.run; if (r) r.hitstop = Math.max(r.hitstop, s); }
  shake(mag, t) { const r = this.run; if (!r) return; r.shakeMag = Math.max(r.shakeMag, mag); r.shakeT = Math.max(r.shakeT, t); }

  // ---------- wave flow ----------
  waveClear() {
    const r = this.run;
    if (r.clearing) return;
    r.clearing = true;
    r.hp = Math.min(r.maxHp, r.hp + C.waveHeal);
    this.fxRing(CX, CY, 40, 160, '#9CCB3B');
    this.sfx.play('sfx_wave_clear');
    this.emit('banner', { wave: r.waveIndex + 1, total: r.waveTotal, clear: true });
    const last = r.mode === 'infinity' ? false : (r.waveIndex + 1 >= r.waveTotal);
    if (r.mode === 'infinity') {
      const cardWave = (r.waveIndex + 1) % 5 === 0;
      r.waveIndex++;
      r.clearing = false;
      if (cardWave) { r.phase = 'card'; this.offerCards(); }
      else { r.phase = 'ready'; r.readyT = 1.2; this.emit('banner', { wave: r.waveIndex + 1, total: null }); }
      return;
    }
    if (last) { this.finish(true); return; }
    r.waveIndex++;
    r.phase = 'card';
    this.offerCards();
    r.clearing = false;
  }

  offerCards() {
    const r = this.run;
    r.freeRerollUsed = false;
    r.adRerollUsed = false;
    r.cardOffer = this.rollCards(3);
    this.sfx.play('sfx_card');
    this.emit('cards', r.cardOffer);
  }

  rollCards(n) {
    const r = this.run;
    const pool = CARDS.filter((c) => (r.cards[c.id] || 0) < c.stack);
    const out = [];
    let guard = 0;
    while (out.length < n && guard++ < 400) {
      const total = pool.reduce((s, c) => s + (RARITY_W[c.rarity] || 10), 0);
      let x = Math.random() * total;
      let pick = pool[0];
      for (const c of pool) { x -= (RARITY_W[c.rarity] || 10); if (x <= 0) { pick = c; break; } }
      if (!pick) break;
      if (!out.find((c) => c.id === pick.id)) out.push(pick);
      if (pool.length <= out.length) break;
    }
    // first offer of the first stage is always orbit_plus (FTUE)
    if (r.stage.id === '1-1' && r.waveIndex <= 1 && !r.cards.orbit_plus && out.length) {
      const op = CARD_BY_ID.orbit_plus;
      out[0] = op;
    }
    return out;
  }

  rerollCards(paid) {
    const r = this.run;
    if (!r || r.phase !== 'card') return false;
    if (!paid) {
      if (r.freeRerollUsed) return false;
      r.freeRerollUsed = true;
    } else if (r.adRerollUsed) return false;
    else r.adRerollUsed = true;
    r.cardOffer = this.rollCards(3);
    this.emit('cards', r.cardOffer);
    this.sfx.play('sfx_card');
    return true;
  }

  chooseCard(id) {
    const r = this.run;
    if (!r || r.phase !== 'card') return;
    if (id) this.applyCard(id);
    r.cardOffer = [];
    r.phase = 'ready';
    r.readyT = 1.5;
    r.clearing = false;
    this.emit('cards-closed');
    this.emit('banner', { wave: r.waveIndex + 1, total: r.waveTotal });
    this.persist();
  }

  skipCards() { this.chooseCard(null); }

  applyCard(id) {
    const r = this.run;
    const c = CARD_BY_ID[id];
    if (!c) return;
    r.cards[id] = (r.cards[id] || 0) + 1;
    switch (id) {
      case 'orbit_plus': r.rings = Math.min(3, r.rings + 1); break;
      case 'core_hp': r.maxHp += 30; r.hp = Math.min(r.maxHp, r.hp + 30); break;
      case 'shield_once': r.shield = 1; break;
      case 'lucky_merge': {
        const files = r.units.length ? r.units.map((u) => u.file) : [STARTERS[0]];
        const f = files[Math.floor(Math.random() * files.length)];
        const ring = this.ringForNewUnit(r);
        if (ring >= 0 && r.units.length < this.maxSlots()) {
          const u = this.makeUnit(f, 1, ring, Math.random() * Math.PI * 2);
          r.units.push(u);
          this.fxRing(CX, CY, 30, 120, '#F7D046');
        }
        break;
      }
      default: break;
    }
    r.tray = this.rollTray(r);
    this.sfx.play('sfx_card');
  }

  ringForNewUnit(r) {
    for (let k = 0; k < r.rings; k++) {
      if (r.units.filter((u) => u.ring === k).length < 3) return k;
    }
    return -1;
  }

  // ---------- special ----------
  vortexCdMax() { return C.vortex.cd * (1 - 0.25 * this.st('overdrive_cd')); }

  useVortex() {
    const r = this.run;
    if (!r || r.phase !== 'play' || r.vortexCd > 0) return false;
    r.vortexCd = this.vortexCdMax();
    r.vortexFx = 0.7;
    this.shake(9, 0.3);
    for (const e of r.enemies) {
      const dx = CX - e.x, dy = CY - e.y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > C.vortex.radius + e.r) continue;
      const pull = Math.min(C.vortex.pull, d - (C.coreR + e.r + C.stopMargin));
      e.x += (dx / d) * Math.max(0, pull);
      e.y += (dy / d) * Math.max(0, pull);
      this.hitEnemyRaw(e, e.boss ? C.vortex.dmg * 0.5 : C.vortex.dmg, { kind: 'vortex' });
      e.stun = Math.max(e.stun, 0.6);
    }
    this.fxRing(CX, CY, 40, C.vortex.radius, '#BEE3F2', 'fx_vortex');
    this.sfx.play('sfx_vortex');
    return true;
  }

  insertFruit(file) {
    const r = this.run;
    if (!r || (r.phase !== 'play' && r.phase !== 'ready')) return { ok: false, reason: 'phase' };
    const cost = 30 + 15 * r.insertCount;
    if (r.units.length >= this.maxSlots()) return { ok: false, reason: 'full' };
    if (r.wallet < cost) return { ok: false, reason: 'coins' };
    const ring = this.ringForNewUnit(r);
    if (ring < 0) return { ok: false, reason: 'full' };
    r.wallet -= cost;
    r.spent += cost;
    r.insertCount++;
    const u = this.makeUnit(file, 1, ring, Math.random() * Math.PI * 2);
    u.mergeLock = r.t + 0.4;
    r.units.push(u);
    this.fxRing(CX, CY, 20, 90, '#CFE8D5');
    this.sfx.play('sfx_spawn');
    r.tray = this.rollTray(r);
    return { ok: true, cost };
  }

  // ---------- finish ----------
  finished() { return !!(this.run && this.run.phase === 'result'); }

  finish(win) {
    const r = this.run;
    if (!r || r.phase === 'result') return;
    r.phase = 'result';
    const pct = r.maxHp > 0 ? r.hp / r.maxHp : 0;
    const stars = win ? starsFor(pct) : 0;
    const first = win && !this.isCleared(r.stageId);
    let base = 0;
    if (win && r.mode === 'stage') {
      const g = r.stage.g || 1;
      base = 40 + 8 * g + 37;
      if (stars === 2) base = Math.round(base * 1.25);
      if (stars === 3) base = Math.round(base * 1.6);
    }
    let gems = 0;
    if (win && r.mode === 'stage') {
      gems = (r.stage.boss ? 8 : 3) + (stars === 3 ? 1 : 0);
      if (!first) gems = 0;
    }
    const coins = Math.max(0, r.wallet - 0 + base);
    this.save.coins = coins;
    this.save.totalCoins = (this.save.totalCoins || 0) + Math.max(0, r.earned || 0) + base;
    this.save.gems += gems + r.gemsGained;
    if (win && r.mode === 'stage') {
      if (!this.isCleared(r.stageId)) {
        this.save.cleared.push(r.stageId);
        this.unlockNextFruit();
      }
      this.save.stars[r.stageId] = Math.max(this.starsOf(r.stageId), stars);
    }
    if (r.mode === 'infinity') {
      r.score = r.kills * 10 + r.waveIndex * 100 + Math.round(pct * 100 * 5);
      if (r.score > (this.save.best || 0)) this.save.best = r.score;
    }
    this.save.stats.playSec += Math.round(r.elapsed);
    this.persist();
    this.shake(win ? 5 : 10, 0.3);
    this.sfx.play(win ? 'sfx_wave_clear' : 'sfx_core_hit');
    this.emit('result', {
      win, stars, base, gems, coins,
      runCoins: r.coins, kills: r.kills, merges: r.merges,
      pct, stageId: r.stageId, mode: r.mode, first,
      score: r.score, best: this.save.best,
      waves: r.waveIndex + 1,
    });
  }

  quitRun() {
    const r = this.run;
    if (r && (r.phase === 'play' || r.phase === 'ready' || r.phase === 'card')) {
      this.save.coins = r.wallet;
      this.persist();
    }
    this.run = null;
  }

  // ---------- fx ----------
  updateFx(dt) {
    const r = this.run;
    if (!r) return;
    const keep = [];
    for (const p of r.particles) {
      p.life -= dt;
      if (p.life <= 0) continue;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.g || 0) * dt;
      if (p.type === 'text') p.y -= 18 * dt;
      keep.push(p);
    }
    r.particles = keep;
    const rings = [];
    for (const g of r.rings_fx) {
      g.life -= dt;
      if (g.life <= 0) continue;
      const k = 1 - g.life / g.maxLife;
      g.r = g.r0 + (g.max - g.r0) * k;
      rings.push(g);
    }
    r.rings_fx = rings;
    if (r.shakeT <= 0) r.shakeMag = 0;
  }

  fxText(x, y, text, color) {
    const r = this.run;
    if (!r || r.particles.length > 90) return;
    r.particles.push({ type: 'text', x, y, vx: (Math.random() - 0.5) * 30, vy: -40, life: 0.7, max: 0.7, text: String(text), color: color || '#fff', size: 22 });
  }
  fxBurst(x, y, n, color) {
    const r = this.run;
    if (!r) return;
    for (let i = 0; i < n; i++) {
      if (r.particles.length > 110) break;
      const a = Math.random() * Math.PI * 2;
      const sp = 60 + Math.random() * 220;
      r.particles.push({ type: 'spark', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.25 + Math.random() * 0.35, max: 0.6, color, size: 2 + Math.random() * 4 });
    }
  }
  fxRing(x, y, r0, rmax, color, kind) {
    const r = this.run;
    if (!r) return;
    r.rings_fx.push({ x, y, r0, r, max: rmax, life: 0.45, maxLife: 0.45, color, kind, rot: Math.random() * Math.PI });
  }
  fxLine(x1, y1, x2, y2, color) {
    const r = this.run;
    if (!r) return;
    r.rings_fx.push({ line: true, x1, y1, x2, y2, life: 0.18, maxLife: 0.18, color, r0: 0, r: 0, max: 0 });
  }
}
