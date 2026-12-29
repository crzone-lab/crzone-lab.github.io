// ============================================================================
//  entities.js — Game: waves, bugs, generals, gates, ELITE SQUAD (max 4),
//                overdrive, economy, haptics triggers
// ============================================================================
import {
  W, LANES, LANE_W, BELT_X0, BELT_X1, laneCenter, BUGS, GENERALS, WEAPONS, WEAPON_POOL, WAVES, STAGES, OD, AFF, AFF_KEYS, WEAK_MULT, RESIST_MULT, LIVES_START, LIVES_MAX, buildLoadout, weaponAffinity,
  BASE_CORE_HP, SQUAD_MAX, FIRE_STACK_MAX, CRIT_CHANCE, UPGRADES, SQUAD_ROSTER, heroById,
  JUICE, JUICE_BOTTLES,
} from './config.js';
import { clamp, rand, pick, loc, fmt, t as tr } from './engine.js';
import { haptics } from './haptics.js';
import { squadLayout } from './art.js';
import { updateWeapons, updateProjectiles, resetWeapons } from './weapons.js';
import { muzzlePoint } from './propeller.js';

export const laneOfX = (x) => clamp(Math.floor((x - BELT_X0) / LANE_W), 0, LANES - 1);

export class Game {
  constructor(audio, particles, save, hooks) {
    this.audio = audio; this.P = particles; this.save = save; this.hooks = hooks || {};
    this.L = null; this.bgCanvas = null;
    this.mode = 'title';
    this.time = 0; this.scroll = 0;
    this.bugs = []; this.bolts = []; this.eShots = []; this.missiles = []; this.saws = []; this.jellies = [];
    this.lasers = []; this.flames = []; this.lights = []; this.gates = []; this.telegraphs = []; this.shocks = []; this.beams = [];
    this.waves = []; this.vortexes = [];   // v3.0 pear shockwaves · fig vortex fields
    this.general = null;
    this.support = [null, null];     // up to 2 support weapons picked up from WEAPON gates
    this.fireStacks = 0;             // POWER UP gates: +20% fire rate each
    this._uid = 1;                   // weapon instance ids (for per-weapon visual layers)
    this.gateFallbackSeq = 0;        // alternates full-squad +ALLY → POWER UP / MISSILE
    this.hero = SQUAD_ROSTER[0];
    this.squad = { x: 540, vx: 0, targetX: 540, count: 1, members: [], units: [], atkSlowT: 0, atkSlowPct: 0, speedSlowT: 0, speedSlowPct: 0, webT: 0 };
    this.od = { active: false, t: 0, dur: 15, cooldown: 0, endFlash: 0, invuln: 0, autoT: 0, killedGauge: 0 };
    this.gauge = 0; this.combo = 0; this.comboPop = 0; this.comboTimer = 0;
    this.score = 0; this.coins = 0; this.coreHP = 100; this.coreMaxHP = 100; this.coreFlash = 0;
    this.wave = 0; this.waveT = 0; this.waveDur = 15; this.spawnEvents = []; this.gateEvents = []; this.gateTick = 0;
    this.hitStop = 0; this.slowMo = 0; this.slowMoScale = 0.25; this.flash = 0; this.flashColor = '#FFFFFF'; this.shake = 0;
    this.countdown = 0; this.paused = false; this.result = null; this.stats = { kills: 0 };
    this.generalKilled = false; this.endDelay = 0; this.waveBanner = 0;
    this.attract = { spawnT: 0, gateT: 1, autoT: 0 };
    this._critTextT = -9;
    // v4.0 — lives (기체) · 4-robot swap loadout · Galaga formation · explosions
    this.lives = LIVES_START; this.maxLives = LIVES_MAX; this.slot = 0; this.loadout = [];
    this.form = null; this.booms = []; this.robotDead = null; this.invulnT = 0; this.flashWhite = 0;
    this._weakTextT = -9; this._blockTextT = -9; this._weakSndT = -9; this._blockSndT = -9; this._debrisT = -9; this._gameOver = false;
    // v4.2 — 4-in-1 JUICE TANK HYBRID (live tank charge · buffs · JUICE TSUNAMI · special bottle · offline juicing)
    this.juice = { citrus: 0, berry: 0, special: 0, waves: [], popup: null, popupT: 0, popupMax: 2.8, buffFlash: { citrus: 0, berry: 0 }, readyFlash: { citrus: 0, berry: 0 }, sellTotal: 0 };
    this._juiceDirty = false; this._inTsunami = false;
    this.loadJuiceFromSave();
    this._initPools();
  }

  _initPools() {
    this.boltPool = []; for (let i = 0; i < 150; i++) this.boltPool.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, dmg: 0, size: 7, color: '#FFB545', glow: '#7FE9FF', speed: 1900, aoe: 0 });
    this.bugPool = []; for (let i = 0; i < 80; i++) this.bugPool.push({ active: false });
  }

  // ------------------------------------------------------------------ setup
  setLayout(L, bg) { this.L = L; this.bgCanvas = bg; }

  startAttract() {
    this.mode = 'title'; this.paused = false; this.general = null;
    this.bugs.length = 0; this.gates.length = 0; this.telegraphs.length = 0; this.shocks.length = 0; this.beams.length = 0;
    this.bolts.forEach((b) => (b.active = false)); this.eShots.length = 0; this.missiles.length = 0; this.saws.length = 0; this.jellies.length = 0;
    this.lasers.length = 0; this.flames.length = 0; this.lights.length = 0; this.waves.length = 0; this.vortexes.length = 0;
    this.od.active = false; this.od.endFlash = 0; this.od.cooldown = 0;
    this.fireStacks = 0; this.gateFallbackSeq = 0;
    const ah = this.hero || SQUAD_ROSTER[0];
    // showcase: the leader + three fruit-robot allies covering every affinity
    this.loadout = buildLoadout(ah.id, this.save && this.save.owned).map((h) => { const m = this._newMember(h.id); m.cd = rand(0.05, 0.5); return m; });
    this.slot = 0; this.lives = LIVES_START; this.maxLives = LIVES_MAX; this.robotDead = null; this.invulnT = 0; this.flashWhite = 0;
    this.form = null; this.booms.length = 0;
    this.squad.x = 540; this.squad.targetX = 540; this.squad.vx = 0;
    this.squad.members = this.loadout.slice();
    this.rebuildUnits();
    this.squad.atkSlowT = 0; this.squad.speedSlowT = 0;
    this.support = [{ id: 'missile', level: 1, evolved: true, cd: 0.2, uid: this._uid++, snd: 0 }, null];
    this.attract = { spawnT: 0.2, gateT: 1.2, autoT: 0.5, k: 0 };
    this.gauge = 92; this.combo = 0; this.score = 0; this.coins = 0; this.coreHP = this.coreMaxHP = 100;
    this.flash = 0; this.shake = 0; this.hitStop = 0; this.slowMo = 0;
    this.loadJuiceFromSave();
  }

  startRun(stageId, L) {
    this.L = L; this.mode = 'play'; this.paused = false; this.result = null;
    this.stageId = stageId; this.stage = STAGES.find((s) => s.id === stageId) || STAGES[0];
    this.mult = this.stage.mult; this.totalWaves = WAVES.length;
    this.score = 0; this.coins = 0; this.combo = 0; this.comboPop = 0; this.comboTimer = 0; this.stats = { kills: 0 };
    const h = this.hero || SQUAD_ROSTER[0];
    this.coreMaxHP = (h.stats.coreHP || BASE_CORE_HP) + (this.save.upg.hp || 0) * UPGRADES.hp.per; this.coreHP = this.coreMaxHP; this.coreFlash = 0;
    this.gauge = 0; this.od = { active: false, t: 0, dur: 15, cooldown: 0, endFlash: 0, invuln: 0, autoT: 0, killedGauge: 0 };
    this.fireStacks = 0; this.gateFallbackSeq = 0; this._uid = 1; this._critTextT = -9;
    this._weakTextT = -9; this._blockTextT = -9; this._weakSndT = -9; this._blockSndT = -9; this._debrisT = -9; this._gameOver = false;
    this.lives = LIVES_START; this.maxLives = LIVES_MAX; this.slot = 0;
    this.loadout = buildLoadout(h.id, this.save && this.save.owned).map((hh) => { const m = this._newMember(hh.id); m.cd = 0.25; return m; });
    this.support = [null, null];
    this.squad = { x: 540, vx: 0, targetX: 540, count: 1, members: [this.loadout[0]], units: [], atkSlowT: 0, atkSlowPct: 0, speedSlowT: 0, speedSlowPct: 0, webT: 0 };
    this.rebuildUnits();
    resetWeapons(this);
    this.bugs.length = 0; this.gates.length = 0; this.telegraphs.length = 0; this.shocks.length = 0; this.beams.length = 0;
    this.bolts.forEach((b) => (b.active = false)); this.eShots.length = 0; this.missiles.length = 0; this.saws.length = 0; this.jellies.length = 0;
    this.lasers.length = 0; this.flames.length = 0; this.lights.length = 0; this.waves.length = 0; this.vortexes.length = 0;
    this.general = null; this.generalKilled = false; this.endDelay = 0; this._resultSent = false;
    this.hitStop = 0; this.slowMo = 0; this.flash = 0; this.shake = 0; this.flashWhite = 0;
    this.form = null; this.booms.length = 0; this.robotDead = null; this.invulnT = 1.2;
    this.P.clear();
    this.wave = -1; this.countdown = 1.2; this.waveBanner = 0;
    this.loadJuiceFromSave();
    this.audio.setMusicMode('normal');
  }

  // ------------------------------------------------------------------ squad helpers
  _newMember(heroId) {
    const h = heroById(heroId);
    return { heroId: h.id, hero: h, id: h.weapon || h.startWeapon, level: 1, evolved: false, cd: 0.25, flash: 0, snd: 0, uid: this._uid++ };
  }
  rebuildUnits() {
    const sq = this.squad;
    sq.count = sq.members.length;
    sq.units = squadLayout(sq.members);
  }
  nextAlly() {
    const owned = new Set(this.squad.members.map((m) => m.heroId));
    return SQUAD_ROSTER.find((h) => !owned.has(h.id)) || null;
  }
  addAlly(heroId) {
    const sq = this.squad; if (sq.members.length >= SQUAD_MAX) return null;
    const h = heroId ? heroById(heroId) : this.nextAlly();
    if (!h || sq.members.some((m) => m.heroId === h.id)) return null;
    const m = this._newMember(h.id); m.cd = 0.15;
    sq.members.push(m); this.rebuildUnits(); return m;
  }
  removeAlly() {
    const sq = this.squad; if (sq.members.length <= 1) return false;
    sq.members.pop(); this.rebuildUnits(); return true;
  }
  bumpWeapon(w) {
    if (!w) return false;
    if (w.level < 2) { w.level = 2; return 'lv2'; }
    if (!w.evolved) { w.evolved = true; return 'evo'; }
    return false;
  }
  allWeapons() { const list = (this.loadout && this.loadout.length) ? this.loadout : this.squad.members; return [...list, ...this.support.filter(Boolean)]; }
  countEvos() { let n = 0; for (const w of this.allWeapons()) if (w && w.evolved) n++; return n; }

  // ---- v4.0 swap bar: switch the active fruit robot instantly (all affinities on call) ----
  swapSlot(i, silent = false) {
    if (i == null || i < 0 || i >= (this.loadout ? this.loadout.length : 0)) return false;
    if (this.mode !== 'play' || this.countdown > 0 || this.robotDead || this.paused) return false;
    if (i === this.slot) return false;
    const L = this.L, sq = this.squad; if (!L) return false;
    this.slot = i; sq.members = [this.loadout[i]]; this.rebuildUnits();
    const u = sq.units[0]; if (u) { u.mzT = 0.12; u.mzMax = 0.12; u.mzCol = '#7FE9FF'; u.mzGlow = '#FFFFFF'; }
    this.invulnT = Math.max(this.invulnT || 0, 0.45);
    const aff = AFF[weaponAffinity(this.loadout[i].id)] || AFF.volt;
    this.P.ring(sq.x, L.platY - 40, aff.color, 210, 0.36, 9);
    this.P.ring(sq.x, L.platY - 40, '#FFFFFF', 130, 0.28, 5);
    this.P.burst(sq.x, L.platY - 50, 18, { color: [aff.color, aff.glow, '#FFFFFF'], speed: 480, size: 8, life: 0.5, glow: true, type: 'star' });
    this.addFlash(0.14, aff.glow);
    if (!silent) { this.audio.swap(); haptics.buzz('swap'); }
    this.hooks.onLives && this.hooks.onLives(this.lives, this.slot);
    return true;
  }
  cycleSlot(dir = 1) {
    const n = this.loadout ? this.loadout.length : 0; if (n < 2) return false;
    for (let k = 1; k < n; k++) { const j = ((this.slot + dir * k) % n + n) % n; if (this.swapSlot(j)) return true; }
    return false;
  }
  addLife(n = 1) {
    const before = this.lives;
    this.lives = Math.min(this.maxLives, this.lives + n);
    if (this.lives > before) { this.hooks.onLives && this.hooks.onLives(this.lives, this.slot); return true; }
    return false;
  }
  critChance() { return CRIT_CHANCE + (this.hero.stats.crit || 0) + (this.od.active ? 0.10 : 0); }

  // ------------------------------------------------------------------ helpers
  setHero(heroOrId) { this.hero = heroById(typeof heroOrId === 'string' ? heroOrId : (heroOrId && heroOrId.id)); return this.hero; }
  lane() { return laneOfX(this.squad.x); }
  atkMult() {
    // v4.2 — left (citrus) tank ≥ 50% → ATK +25%
    const jb = (this.mode === 'play' && this.juice && this.juice.citrus >= JUICE.buffAt) ? 1 + JUICE.atkBond : 1;
    return (1 + (this.save.upg.atk || 0) * UPGRADES.atk.per) * (this.hero.stats.atk || 1) * (this.od.active ? OD.dmgMult : 1) * jb;
  }
  cdMult() {
    // v4.2 — right (berry) tank ≥ 50% → fire rate +25% (cooldown ×0.75)
    const jb = (this.mode === 'play' && this.juice && this.juice.berry >= JUICE.buffAt) ? 1 - JUICE.rateBond : 1;
    return (this.od.active ? OD.cdMult : 1) * jb;
  }
  cdK() { return this.cdMult() / (1 + 0.2 * (this.fireStacks || 0)); }
  // hero economy hooks (coin gain, overdrive charge, debuff duration, OD length)
  addCoins(n) { this.coins += Math.max(0, Math.round(n * (this.hero.stats.coins || 1))); }
  gainGauge(n) { const v = n * (this.hero.stats.odCharge || 1); if (this.od.active) this.od.killedGauge += v; else this.gauge = Math.min(OD.max, this.gauge + v); }
  debuffDur(d) { return d * (1 - (this.hero.stats.debuffRes || 0)); }
  odDurFor(base) { return Math.min(OD.maxDur, base + (this.hero.stats.odDur || 0)); }
  pause() { this.paused = true; }
  resume() { this.paused = false; }

  addFlash(a, color = '#FFFFFF') { this.flash = Math.max(this.flash, a); this.flashColor = color; }
  addShake(a) { this.shake = Math.max(this.shake, a); }

  // ------------------------------------------------------------------ bugs
  spawnBug(type, lane, opts = {}) {
    const cfg = BUGS[type]; if (!cfg) return null;
    let b = null; for (let i = 0; i < this.bugPool.length; i++) if (!this.bugPool[i].active) { b = this.bugPool[i]; break; }
    if (!b) { b = { active: false }; this.bugPool.push(b); }
    const L = this.L; const scale = opts.hpMult || 1;
    const rk = opts.scale || 1;
    b.active = true; b.dead = false; b.type = type; b.cfg = cfg;
    b.lane = clamp(lane, 0, LANES - 1);
    b.r = cfg.r * rk;
    b.x = (opts.x != null ? opts.x : laneCenter(b.lane) + rand(-20, 20)); b.baseX = b.x;
    b.y = (opts.y != null ? opts.y : L.beltTop - 44);
    b.hp = b.maxHp = cfg.hp * this.mult * scale;
    b.spd = cfg.spd * (this.L.speedScale || 1) * (opts.spdMult || 1);
    b.dmg = cfg.dmg; b.walk = rand(0, 6); b.t = 0; b.seed = rand(0, 10);
    b.flash = 0; b.slowT = 0; b.slowPct = 0; b.freezeT = 0; b.stunT = 0; b.burnT = 0; b.burnDps = 0; b.crackT = 0; b.vulnT = 0; b.vulnPct = 0; b.shieldBlockT = 0; b.acidT = 0;
    b.shootT = cfg.shootCd ? rand(0.8, cfg.shootCd) : 0;
    b.dashT = cfg.dashCd ? rand(1.5, cfg.dashCd) : 0; b.dashK = 0;
    b.webT = cfg.webCd ? rand(1.2, cfg.webCd) : 0; b.webCharge = 0;
    b.hopT = cfg.hopCd ? rand(0.8, cfg.hopCd) : 0; b.jumpT = 0; b.jumpVX = 0;
    b.snipeT = cfg.snipeCd ? rand(1.2, cfg.snipeCd) : 0; b.charging = 0;
    b.stopY = cfg.stopFrac != null ? L.beltTop + L.beltLen * cfg.stopFrac : 0; b.stopped = false;
    b.charge = 0; b.knock = false; b.shieldMinion = !!opts.shieldMinion; b.burnFx = 0; b.trailT = 0;
    b.burstT = cfg.burstCd ? rand(1.0, cfg.burstCd) : null;
    // v4.0: formation slot (Galaga grid) or free-flying (attract / trickle / boss minion)
    b.state = opts.form ? 'form' : 'free';
    b.form = opts.form ? { col: opts.form.col, row: opts.form.row } : null;
    b.entryT = opts.form ? 0 : 1; b.diveT = 0; b.diveTargetX = W / 2; b.diveSpeed = 500 + rand(-40, 70); b.retT = 0;
    this.bugs.push(b);
    if (!opts.form) this.P.burst(b.x, b.y, 6, { color: ['#FFD45E', '#7FE9FF'], speed: 160, size: 5, life: 0.35, glow: true });
    return b;
  }

  removeBug(b) { b.active = false; const i = this.bugs.indexOf(b); if (i >= 0) this.bugs.splice(i, 1); }

  hitBug(b, dmg, opts = {}) {
    if (!b.active || b.dead) return;
    const cfg = b.cfg;
    // ---- v4.0 AFFINITY (상성): matching type ×2.5 WEAK!, any other type ×0.25 BLOCK
    let weakHit = false, blocked = false;
    const aff = opts.aff || null;
    if (cfg.weak && aff) {
      if (aff === cfg.weak) { dmg *= WEAK_MULT; weakHit = true; }
      else { dmg *= RESIST_MULT; blocked = true; }
    }
    if (cfg.shield && !opts.pierce) { dmg *= 0.4; b.shieldBlockT = 0.25; if (Math.random() < 0.3) this.P.burst(b.x, b.y + b.r * 0.8, 2, { color: ['#BFF3FF', '#FFFFFF'], speed: 220, size: 4, life: 0.2, glow: true }); }
    if (b.crackT > 0) dmg *= 1.2;
    if (b.vulnT > 0) dmg *= 1 + b.vulnPct;
    // critical hit — only discrete shots pass canCrit (flame / laser DoT never crit)
    if (opts.canCrit && Math.random() < this.critChance()) {
      dmg *= 1.7;
      this.P.burst(b.x, b.y, 7, { color: ['#FFF6C0', '#FFE066', '#FFFFFF'], speed: 430, size: 7, life: 0.32, glow: true, type: 'star' });
      this.addShake(3);
      if (this.time - this._critTextT > 0.18) { this._critTextT = this.time; this.P.text(b.x + rand(-14, 14), b.y - b.r * 0.7, 'CRIT!', { color: '#FFE066', size: 30, life: 0.45, vy: -110 }); }
    }
    b.hp -= dmg; b.flash = Math.max(b.flash, weakHit ? 0.22 : 0.15);
    if (weakHit) {
      // WEAK! ×2.5 — juicy critical rupture in the affinity colour
      const ac = AFF[cfg.weak];
      this.P.burst(b.x, b.y, 7, { color: [ac.color, '#FFFFFF', '#FFF7B0'], speed: 480, size: 7, life: 0.3, glow: true, type: 'spark' });
      this.P.ring(b.x, b.y, ac.color, b.r * 2.5, 0.24, 6);
      if (this.time - this._weakTextT > 0.22) { this._weakTextT = this.time; this.P.text(b.x, b.y - b.r * 1.9, `WEAK! ×${WEAK_MULT}`, { color: '#FFF36B', size: 30, life: 0.5, vy: -130 }); }
      if (this.time - this._weakSndT > 0.09) { this._weakSndT = this.time; this.audio.weakHit(); }
    } else if (blocked) {
      // BLOCK ×0.25 — the shot deflects with cold sparks
      this.P.burst(b.x, b.y - b.r * 0.25, 5, { color: ['#9FDCFF', '#D8F4FF', '#7A93A8'], speed: 360, size: 5, life: 0.24, glow: true, type: 'spark' });
      this.P.ring(b.x, b.y, '#9FDCFF', b.r * 1.8, 0.2, 3);
      if (this.time - this._blockTextT > 0.24) { this._blockTextT = this.time; this.P.text(b.x, b.y - b.r * 1.9, `BLOCK ×${RESIST_MULT}`, { color: '#9FDCFF', size: 24, life: 0.45, vy: -110 }); }
      if (this.time - this._blockSndT > 0.12) { this._blockSndT = this.time; this.audio.blockHit(); }
      b.shieldBlockT = Math.max(b.shieldBlockT, 0.16);
    }
    if (cfg.armored && b.active && this.time - this._debrisT > 0.05) {
      this._debrisT = this.time;
      this.P.burst(b.x + rand(-b.r * 0.3, b.r * 0.3), b.y, 2, { color: ['#9AA7B3', '#C9D4DE', '#FFE066'], speed: 340, size: 6, life: 0.45, type: 'shard', add: false, grav: 900 });
    }
    if (b.hp <= 0) this.killBug(b, opts);
  }

  killBug(b, opts = {}) {
    if (!b.active || b.dead) return; b.dead = true;
    const cfg = b.cfg; const od = this.od.active;
    let gain = cfg.score;
    if (od) { this.combo = Math.min(OD.comboMax, this.combo + 1); this.comboPop = 1; this.comboTimer = 1.2; gain = cfg.score * (1 + this.combo * 0.05) * 2; if (this.combo % 10 === 0) this.addShake(4); }
    this.score += gain; this.addCoins(Math.max(1, Math.round(cfg.score / 4))); this.stats.kills++;
    this.gainGauge(cfg.gauge);
    // v4.2 — every kill charges a tank (⚡/🔥 → left citrus · ❄/neutral → right berry) and brews the special gauge
    if (!this._inTsunami) {
      const weak = cfg.weak; const toCitrus = (weak === 'volt' || weak === 'blaze');
      this.addJuiceCharge(toCitrus ? 'citrus' : 'berry', JUICE.chargeKillBase + Math.min(JUICE.chargeKillCap, gain * JUICE.chargeKillScore));
      this.addSpecial(JUICE.specialKillBase + Math.min(JUICE.specialKillCap, gain * JUICE.specialKillScore));
    }
    // juice burst
    const cols = cfg.bomber ? ['#FFE066', '#FF8A1F', '#FF4D4D'] : (b.type === 'spider' || b.type === 'scorpion') ? ['#C88BFF', '#FF7BC2', '#FFE066'] : b.type === 'mantis' || b.type === 'locust' ? ['#9BFF5E', '#D2FF8A', '#FFE066'] : ['#FFB545', '#FFE066', '#FF7A1F', '#FFFFFF'];
    this.P.burst(b.x, b.y, cfg.elite ? 22 : 12, { color: cols, speed: cfg.elite ? 520 : 380, size: cfg.elite ? 9 : 6.5, life: 0.55, glow: true, type: 'circle' });
    this.P.burst(b.x, b.y, cfg.elite ? 12 : 5, { color: cols, speed: 420, size: 7, life: 0.4, type: 'spark', glow: true });
    this.P.burst(b.x, b.y, 3, { color: '#9AA7B3', speed: 260, size: 6, life: 0.7, type: 'shard', add: false, grav: 900 });
    // juicy splash droplets + loose casings / gears flying out
    this.P.burst(b.x, b.y, cfg.elite ? 14 : 7, { color: cols, speed: cfg.elite ? 480 : 320, size: cfg.elite ? 9 : 6, life: 0.6, type: 'circle', add: false, grav: 1500, drag: 0.99 });
    this.P.burst(b.x, b.y, cfg.elite ? 6 : 2, { color: ['#FFD45E', '#FFE9A3', '#D8B862'], speed: 360, size: 4, life: 0.85, type: 'casing', add: false, grav: 1400 });
    this.P.ring(b.x, b.y, cols[0], cfg.elite ? 150 : 88, 0.32, cfg.elite ? 8 : 5);
    if (od) this.P.text(b.x, b.y - b.r, `+${fmt(gain)}`, { color: '#FFF3A0', size: 26, life: 0.6 });
    this.audio.pop(b.r > 55 ? 0.7 : 1 + Math.random() * 0.25);
    if (cfg.elite) {
      this.addShake(12); this.hitStop = Math.max(this.hitStop, 0.055); this.addFlash(0.25, '#FFD45E');
      this.P.ring(b.x, b.y, '#FFFFFF', 110, 0.22, 5);
      haptics.buzz('elite');
    }
    this.removeBug(b);
  }

  // ------------------------------------------------------------------ v4.2 JUICE TANK HYBRID
  loadJuiceFromSave() {
    const sj = (this.save && this.save.juice) || {};
    const J = this.juice; if (!J) return;
    J.citrus = clamp(Number(sj.citrus) || 0, 0, JUICE.max);
    J.berry = clamp(Number(sj.berry) || 0, 0, JUICE.max);
    J.special = clamp(Number(sj.special) || 0, 0, JUICE.specialMax);
    J.waves.length = 0; J.popup = null; J.popupT = 0;
  }
  persistJuice() {
    if (!this.save) return;
    const J = this.juice; const sj = this.save.juice || (this.save.juice = { citrus: 0, berry: 0, special: 0, bottles: 0, dex: [] });
    sj.citrus = Math.round(J.citrus * 10) / 10; sj.berry = Math.round(J.berry * 10) / 10; sj.special = Math.round(J.special * 10) / 10;
    this._juiceDirty = false;
  }
  _tankOf(kind) {
    const list = (this.L && this.L.tanks) || [];
    return list.find((t) => t.kind === kind) || null;
  }
  addJuiceCharge(kind, amt) {
    const J = this.juice; const key = kind === 'berry' ? 'berry' : 'citrus';
    const prev = J[key]; const v = clamp(prev + amt, 0, JUICE.max); J[key] = v;
    this._juiceDirty = true;
    if (this.mode !== 'play') return;
    const tk = this._tankOf(key); const tx = tk ? tk.cx : (key === 'citrus' ? 52 : W - 52); const ty = tk ? tk.top - 26 : 200;
    if (prev < JUICE.buffAt && v >= JUICE.buffAt) {
      J.buffFlash[key] = 1; this.audio.juiceBuff(key);
      this.P.text(tx, ty, tr(key === 'citrus' ? 'juiceAtkBuff' : 'juiceRateBuff'), { color: key === 'citrus' ? '#FFE066' : '#FF9CC0', size: 34, life: 1.0, vy: -70 });
    }
    if (prev < JUICE.max && v >= JUICE.max) {
      J.readyFlash[key] = 1; this.audio.juiceReady(key); haptics.buzz('bottle');
      this.P.text(tx, ty - 24, tr('juiceTap'), { color: key === 'citrus' ? '#FFE066' : '#FF7BA6', size: 40, life: 0.9, vy: -70 });
      this.P.ring(tx, tk ? tk.top + tk.h * 0.5 : ty, key === 'citrus' ? '#FFD24A' : '#FF6E9C', 150, 0.4, 7);
    }
  }
  addSpecial(amt) {
    const J = this.juice; if (amt <= 0) return;
    J.special += amt; this._juiceDirty = true;
    if (J.special >= JUICE.specialMax) { J.special = 0; if (this.mode === 'play') this._completeBottle(); }
  }
  _completeBottle() {
    const sj = this.save.juice || (this.save.juice = { citrus: 0, berry: 0, special: 0, bottles: 0, dex: [] });
    const list = JUICE_BOTTLES; const n = Math.max(0, sj.bottles | 0); const idx = n % list.length; const b = list[idx];
    const want = Math.round(JUICE.bottleBaseCoins + Math.max(0, this.wave) * JUICE.bottleWaveCoins + ((this.stageId || 1) - 1) * JUICE.bottleStageCoins);
    const before = this.coins; this.addCoins(want); const got = this.coins - before;
    sj.bottles = n + 1; if (!Array.isArray(sj.dex)) sj.dex = [];
    const isNew = !sj.dex.includes(b.id); if (isNew) sj.dex.push(b.id);
    this.juice.popup = { idx, coins: got, dex: sj.dex.length, total: list.length, id: b.id, isNew };
    this.juice.popupT = this.juice.popupMax = 2.8; this.juice.sellTotal += got;
    this.audio.juiceBottle(); haptics.buzz('bottle');
    if (this.L) this.P.text(W / 2, this.L.beltTop + 210, `+${fmt(got)}`, { color: '#FFE066', size: 46, life: 1.1, vy: -46 });
    this._juiceDirty = true;
  }
  // tap a 100% tank → JUICE TSUNAMI!  citrus: AOE + bonus coins · berry: AOE + 3s sticky slow
  fireTsunami(kind) {
    if (this.mode !== 'play' || this.paused || this.countdown > 0) return false;
    const key = kind === 'berry' ? 'berry' : 'citrus'; const J = this.juice; const L = this.L; if (!L) return false;
    if (J[key] < JUICE.max) return false;
    const TS = JUICE.tsunami; const wv = this.wave | 0;
    const dmg = (key === 'citrus' ? TS.citrusBase + Math.max(0, wv) * TS.citrusPerWave : TS.berryBase + Math.max(0, wv) * TS.berryPerWave) * this.atkMult();
    J[key] = 0; J.buffFlash[key] = 1; J.readyFlash[key] = 0;
    J.waves.push({ kind: key, t: 0, dur: TS.dur, front: L.defLine + 70, dmg, hit: new Set(), generalHit: false });
    this.hitStop = Math.max(this.hitStop, 0.05);
    this.addShake(key === 'citrus' ? 18 : 14);
    this.addFlash(key === 'citrus' ? 0.34 : 0.28, key === 'citrus' ? '#FFD24A' : '#FF7BA6');
    this.audio.juiceTsunami(key); haptics.buzz('tsunami');
    this.P.text(W / 2, L.beltTop + 280, tr(key === 'citrus' ? 'tsunamiCitrus' : 'tsunamiBerry'), { color: key === 'citrus' ? '#FFE066' : '#FFB0D0', size: 58, life: 1.25, vy: -36 });
    const tk = this._tankOf(key); if (tk) { this.P.ring(tk.cx, tk.top + tk.h * 0.5, key === 'citrus' ? '#FFD24A' : '#FF7BA6', 260, 0.55, 12); }
    if (key === 'citrus') {
      const bonus = TS.citrusCoins + Math.max(0, wv) * TS.citrusCoinsPerWave; const before = this.coins; this.addCoins(bonus);
      this.P.text(W / 2, L.beltTop + 330, `+${fmt(this.coins - before)}`, { color: '#FFF3A0', size: 40, life: 1.0, vy: -60 });
      this.P.burst(W / 2, L.beltTop + 300, 26, { color: ['#FFE066', '#FFD24A', '#FFF7B0', '#FFB02E'], speed: 620, size: 9, life: 0.9, glow: true, type: 'star' });
    }
    this._juiceDirty = true;
    return true;
  }
  _tsunamiHitBug(b, wv) {
    this._inTsunami = true;
    try {
      this.hitBug(b, wv.dmg, { pierce: true });
      if (wv.kind === 'berry' && b.active && !b.dead) {
        b.slowT = Math.max(b.slowT || 0, JUICE.tsunami.slowDur);
        b.slowPct = Math.max(b.slowPct || 0, JUICE.tsunami.slowPct);
        b.stickyT = JUICE.tsunami.slowDur;
      }
    } finally { this._inTsunami = false; }
  }
  _updateJuice(dt) {
    const J = this.juice, L = this.L; if (!J || !L) return;
    J.buffFlash.citrus = Math.max(0, J.buffFlash.citrus - dt * 1.7); J.buffFlash.berry = Math.max(0, J.buffFlash.berry - dt * 1.7);
    J.readyFlash.citrus = Math.max(0, J.readyFlash.citrus - dt * 1.4); J.readyFlash.berry = Math.max(0, J.readyFlash.berry - dt * 1.4);
    if (J.popupT > 0) J.popupT = Math.max(0, J.popupT - dt);
    // right tank ≥ 50% → core shield slowly regenerates
    if (J.berry >= JUICE.buffAt && this.coreHP > 0 && this.coreHP < this.coreMaxHP && !this.robotDead && this.countdown <= 0 && !this.generalKilled) {
      this.coreHP = Math.min(this.coreMaxHP, this.coreHP + JUICE.healPerSec * dt);
    }
    // both tanks ≥ 50% → the mixed juice brews the special bottle gauge faster
    if (J.citrus >= JUICE.buffAt && J.berry >= JUICE.buffAt && !this.robotDead) this.addSpecial(JUICE.specialFlowPerSec * dt);
    // active JUICE TSUNAMI waves sweep the conveyor from the defense line up to the press
    for (let i = J.waves.length - 1; i >= 0; i--) {
      const wv = J.waves[i]; wv.t += dt;
      const k = clamp(wv.t / wv.dur, 0, 1);
      const from = L.defLine + 70, to = L.beltTop - 110;
      wv.front = from + (to - from) * (1 - Math.pow(1 - k, 2));
      for (const b of [...this.bugs]) {
        if (!b.active || wv.hit.has(b)) continue;
        if (b.y >= wv.front) { wv.hit.add(b); this._tsunamiHitBug(b, wv); }
      }
      const gn = this.general;
      if (!wv.generalHit && gn && !gn.dead && gn.y >= wv.front - 170) { wv.generalHit = true; this.hitGeneral(wv.dmg * JUICE.tsunami.generalMul, { pierce: true }); }
      if (Math.random() < 0.9) {
        const cols = wv.kind === 'citrus' ? ['#FFF3A0', '#FFE066', '#FFB02E', '#FFFFFF'] : ['#FFE4EB', '#FF8AA0', '#FF3D6D', '#FFFFFF'];
        this.P.spawn({ x: rand(L.beltX0, L.beltX1), y: wv.front + rand(-10, 22), vx: rand(-70, 70), vy: rand(-280, -120), life: 0.55, size: rand(6, 14), color: pick(cols), glow: true });
      }
      if (wv.t >= wv.dur) J.waves.splice(i, 1);
    }
  }

  // ------------------------------------------------------------------ waves
  startWave(i) {
    this.wave = i; this.waveT = 0;
    const wd = WAVES[i]; this.waveDur = wd.dur;
    this.gateEvents = [];
    for (const gt of (wd.gates || [])) this.gateEvents.push({ t: gt.t, set: gt.set, done: false });
    this.gateEvents.sort((a, b) => a.t - b.t);
    this.waveBanner = 1.6;
    // avocado/melon passive: heal core HP at the start of every new wave
    const heal = (this.hero.stats.waveHeal || 0);
    if (i > 0 && heal > 0 && this.coreHP > 0) {
      const before = this.coreHP; this.coreHP = Math.min(this.coreMaxHP, this.coreHP + heal);
      if (this.coreHP > before) this.P.text(W / 2, this.L.coreTop - 64, `+${Math.round(this.coreHP - before)} CORE`, { color: '#9BFF9B', size: 32, life: 1.1 });
    }
    if (i === WAVES.length - 1) { this.generalSpawnT = 1.2; }
    // v4.0 — Galaga-style packed formation swoops in from the top
    this.spawnFormation(wd.formation);
  }

  // ------------------------------------------------------------------ v4.0 formation (Galaga)
  spawnFormation(fd) {
    this.form = null; if (!fd || !fd.grid || !fd.grid.length) return;
    const L = this.L; const rows = fd.grid.length, cols = Math.max(...fd.grid.map((r) => r.length));
    const f = {
      cols, rows, cellX: fd.cellX, cellY: fd.cellY || 110, scale: fd.scale || 0.66,
      sway: fd.sway || 42, swaySpeed: fd.swaySpeed || 0.9, descend: fd.descend || 12,
      diveEvery: fd.diveEvery || 2.6, diveBurst: fd.diveBurst || 1,
      entryY: L.beltTop + 24, originY: L.beltTop - 470, ox: W / 2, t: 0, seed: rand(0, 9),
      phase: 'entry', diveT: Math.max(0.6, (fd.diveEvery || 2.6) * 0.55), alive: 0, total: 0, cleared: false,
    };
    f.maxOriginY = L.defLine - 4 - (rows - 1) * f.cellY;
    this.form = f;
    const startX = W / 2;
    for (let r = 0; r < rows; r++) for (let c = 0; c < fd.grid[r].length; c++) {
      const type = fd.grid[r][c]; if (!type || !BUGS[type]) continue;
      const bx = startX + (c - (cols - 1) / 2) * f.cellX, by = f.originY + r * f.cellY;
      this.spawnBug(type, 0, { form: { col: c, row: r }, scale: f.scale, x: bx, y: by });
      f.total++;
    }
    f.alive = f.total;
  }

  updateFormation(dt) {
    const f = this.form; if (!f) return;
    f.t += dt;
    if (f.phase === 'entry') {
      f.originY += 700 * dt;
      if (f.originY >= f.entryY) { f.originY = f.entryY; f.phase = 'march'; f.diveT = Math.max(0.8, f.diveEvery * 0.6); }
    } else {
      const alive = this.bugs.length;
      f.alive = alive;
      if (alive <= 0) { f.cleared = true; return; }
      const hurry = alive <= 5 ? 2.2 : 1; // last few bugs crawl down faster
      f.originY = Math.min(f.maxOriginY, f.originY + f.descend * hurry * dt);
      f.diveT -= dt;
      if (f.diveT <= 0 && !this.robotDead && !this.generalKilled && !this.od.active) {
        f.diveT = f.diveEvery * rand(0.75, 1.25);
        const cands = this.bugs.filter((b) => b.active && b.form && b.state === 'form' && b.freezeT <= 0 && b.stunT <= 0);
        if (cands.length) {
          cands.sort((a, b) => b.y - a.y); // bottom rows peel off first
          const pool = cands.slice(0, Math.min(cands.length, 3 + f.diveBurst * 2));
          const n = Math.min(pool.length, f.diveBurst);
          for (let k = 0; k < n; k++) {
            const b = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
            if (b) this.launchDive(b);
          }
        }
      }
    }
    f.ox = W / 2 + Math.sin(f.t * f.swaySpeed + f.seed) * f.sway;
  }

  launchDive(b) {
    b.state = 'dive'; b.diveT = 0; b.retT = 0;
    b.diveTargetX = clamp(this.squad.x + rand(-70, 70), BELT_X0 + 30, BELT_X1 - 30);
    b.diveSpeed = 470 + Math.min(240, (this.wave || 0) * 16 + rand(-40, 70));
    this.P.ring(b.x, b.y, AFF[b.cfg.weak] ? AFF[b.cfg.weak].color : '#FFE066', b.r * 2, 0.22, 4);
    this.audio.laserTick();
  }

  bugShootAt(b, kind, spd, dmg) {
    const sq = this.squad, L = this.L;
    const tx = sq.x + rand(-100, 100), ty = L.platY - 30; const d = Math.hypot(tx - b.x, ty - b.y) || 1;
    this.eShots.push({ x: b.x, y: b.y + b.r * 0.6, vx: (tx - b.x) / d * spd, vy: (ty - b.y) / d * spd, kind, r: 9, dmg: dmg || 0, life: 5 });
  }

  bugBurst(b) {
    const cfg = b.cfg, L = this.L; const n = cfg.burstN || 3;
    for (let k = 0; k < n; k++) {
      const tx = 540 + rand(-190, 190), ty = L.coreTop + 30; const sx = b.x, sy = b.y + b.r * 0.4; const d = Math.hypot(tx - sx, ty - sy) || 1;
      this.eShots.push({ x: sx, y: sy, vx: (tx - sx) / d * 420, vy: (ty - sy) / d * 420, kind: 'acid', r: 11, dmg: cfg.burstDmg || 5, life: 6 });
    }
    this.audio.shoot();
  }

  // ------------------------------------------------------------------ v4.0 robot loss & collision explosion
  spawnBigExplosion(x, y, s = 1) {
    const P = this.P;
    this.booms.push({ x, y, t: 0, dur: 0.62, size: 230 * s, seed: rand(0, 9) });
    this.booms.push({ x: x + rand(-46, 46), y: y + rand(-36, 36), t: -0.04, dur: 0.5, size: 160 * s, seed: rand(0, 9) });
    this.booms.push({ x: x + rand(-70, 70), y: y + rand(-50, 20), t: -0.08, dur: 0.46, size: 120 * s, seed: rand(0, 9) });
    // fireball + white-hot core sparks
    P.burst(x, y, 54, { color: ['#FFFFFF', '#FFF7C0', '#FFE066', '#FFB02E', '#FF6A1F', '#FF3D1F'], speed: 980, size: 26, life: 0.8, glow: true, grow: -18, drag: 0.94 });
    P.burst(x, y, 36, { color: ['#FFFFFF', '#FFE066', '#FFB02E', '#FF4D1D'], speed: 1250, size: 9, life: 0.55, type: 'spark', glow: true, drag: 0.95 });
    // smoke plume
    P.burst(x, y - 20, 26, { color: ['rgba(60,66,78,0.78)', 'rgba(96,104,116,0.7)', 'rgba(36,40,48,0.8)'], speed: 300, size: 40, life: 1.15, add: false, grow: 86, drag: 0.92 });
    // flying robot debris: shards, gears, casings
    P.burst(x, y, 34, { color: ['#9AA7B3', '#C9D4DE', '#6A7683', '#FFD45E', '#58C93A', '#FF4D5E'], speed: 900, size: 14, life: 1.25, type: 'shard', add: false, grav: 1100, drag: 0.985 });
    P.burst(x, y, 18, { color: ['#FFD45E', '#FFE9A3', '#D8B862'], speed: 720, size: 6, life: 1.15, type: 'casing', add: false, grav: 1500 });
    // shock rings
    P.ring(x, y, '#FFFFFF', 340 * s, 0.3, 16);
    P.ring(x, y, '#FFB347', 500 * s, 0.52, 22);
    P.ring(x, y, '#FF4D1D', 250 * s, 0.42, 12);
    P.ring(x, y, '#FFE066', 640 * s, 0.62, 8);
  }

  robotCollision(b) {
    const L = this.L; if (!b || !b.active) return;
    // impact point: between the bug and the robot line
    const ix = (b.x + this.squad.x) / 2, iy = Math.min(L.defLine - 6, (b.y + L.platY - 10) / 2);
    this.removeBug(b);
    this.P.burst(ix, iy, 18, { color: ['#FFFFFF', '#FFE066', '#FF8A1F', '#FF4D1D'], speed: 760, size: 14, life: 0.5, glow: true });
    this.P.ring(ix, iy, '#FFFFFF', 210, 0.24, 10);
    this.robotDestroy('collision');
  }

  robotDestroy(reason = 'collision') {
    if (this.robotDead || this.mode !== 'play') return;
    const L = this.L, sq = this.squad;
    this.robotDead = { t: 0.62, x: sq.x, y: L.platY - 12, reason };
    this.lives = Math.max(0, this.lives - 1);
    this.hooks.onLives && this.hooks.onLives(this.lives, this.slot);
    this.coreFlash = 1; this.coreHP = this.coreMaxHP;
    // heavy hit-stop (≈78 ms) + bright orange/white flash + strong shake + boom
    this.hitStop = Math.max(this.hitStop, 0.078);
    this.addFlash(0.92, '#FFB347'); this.flashWhite = 1;
    this.addShake(44);
    this.spawnBigExplosion(sq.x + rand(-10, 10), L.platY - 30, 1);
    this.audio.explosionBig();
    haptics.buzz('collide');
    this.P.text(sq.x, L.platY - 210, '−1 ROBOT', { color: '#FF6A5A', size: 48, life: 1.05, vy: -70 });
    if (this.lives <= 0) { this._gameOver = true; this.endDelay = 0.62; this.addShake(30); }
  }

  // an +ALLY gate auto-converts when the squad is already full (never wasted)
  resolveAllyFallback() {
    const t = (this.gateFallbackSeq++ % 2 === 0) ? 'power' : 'missile';
    return t;
  }
  effectiveGateType(type) {
    if (type === 'ally' && this.lives >= this.maxLives) return 'power';
    return type;
  }
  spawnGateSet(set, raw = false) {
    const [a, b] = set.split('|'); const L = this.L;
    const yStart = L.beltTop - 70;
    const leftCx = (BELT_X0 + 540) / 2, rightCx = (540 + BELT_X1) / 2;
    const full = this.lives >= this.maxLives;
    const conv = (t) => (t === 'ally' && full && !raw) ? this.resolveAllyFallback() : t;
    this.gates.push({ cx: leftCx, y: yStart, type: conv(a), base: a, side: 0, warn: 0, ticked: false });
    this.gates.push({ cx: rightCx, y: yStart, type: conv(b), base: b, side: 1, warn: 0, ticked: false });
  }

  applyGate(type, cx) {
    const sq = this.squad;
    type = this.effectiveGateType(type);
    let txt = '', col = '#39FF88';
    const defY = this.L.defLine - 40, py = this.L.platY;
    if (type === 'ally') {
      // v4.0: +1 ROBOT (extra life / 기체)
      if (this.addLife(1)) {
        txt = '+1 ROBOT!  LIFE ' + this.lives; col = '#39FF88';
        this.P.burst(sq.x, py - 40, 28, { color: ['#39FF88', '#B6FFD2', '#FFFFFF', '#FFE066'], speed: 540, size: 8, life: 0.8, glow: true, type: 'star' });
        this.P.ring(sq.x, py - 30, '#39FF88', 250, 0.5, 11); this.P.ring(sq.x, py - 30, '#FFFFFF', 150, 0.35, 6);
        this.addFlash(0.3, '#8CFFC0'); this.slowMo = Math.max(this.slowMo, 0.14); this.slowMoScale = 0.2; this.addShake(8); this.hitStop = Math.max(this.hitStop, 0.035);
        haptics.buzz('life');
      } else {
        return this.applyGate('power', cx);
      }
    } else if (type === 'power') {
      let bumped = 0;
      for (const w of this.allWeapons()) if (this.bumpWeapon(w)) bumped++;
      this.fireStacks = Math.min(FIRE_STACK_MAX, (this.fireStacks || 0) + 1);
      txt = 'POWER UP!  ALL Lv+ · +20% RATE'; col = '#FFC53D';
      this.P.burst(cx, defY, 28, { color: ['#FFC53D', '#FFE9A3', '#FFFFFF', '#B36BFF'], speed: 560, size: 9, life: 0.8, glow: true, type: 'star' });
      this.P.ring(cx, defY, '#FFC53D', 240, 0.5, 10);
      this.addFlash(0.3, '#FFE9A3'); this.slowMo = Math.max(this.slowMo, 0.12); this.slowMoScale = 0.22; this.addShake(8); this.hitStop = Math.max(this.hitStop, 0.03);
      haptics.buzz('evolve');
    } else if (type === 'weapon') {
      const owned = this.support.filter(Boolean).map((w) => w.id);
      const inSquad = this.loadout.map((m) => m.id);
      const unowned = WEAPON_POOL.filter((w) => !owned.includes(w.id) && !inSquad.includes(w.id));
      const freeSlot = this.support.findIndex((w) => !w);
      if (freeSlot >= 0 && unowned.length) {
        const nw = pick(unowned);
        this.support[freeSlot] = { id: nw.id, level: 1, evolved: false, cd: 0.25, uid: this._uid++, snd: 0 };
        txt = `${loc(nw.name).toUpperCase()}`; col = '#35C8FF';
      } else {
        const cands = this.allWeapons().filter((w) => w && !w.evolved && w.level < 2);
        const w = cands.length ? pick(cands) : null;
        if (w) { this.bumpWeapon(w); txt = `${loc(WEAPONS[w.id].name).toUpperCase()} Lv2`; col = '#35C8FF'; }
        else { this.addCoins(25); txt = 'COINS +25'; col = '#FFE066'; }
      }
      this.P.burst(cx, defY, 22, { color: ['#35C8FF', '#BFF3FF', '#FFFFFF'], speed: 480, size: 8, life: 0.7, glow: true, type: 'star' });
      this.P.ring(cx, defY, '#35C8FF', 200, 0.45, 8); this.addFlash(0.22, '#9FE8FF');
      haptics.buzz('gate');
    } else if (type === 'evolve') {
      const cands = this.allWeapons().filter((w) => w && !w.evolved);
      let w = null;
      if (cands.length) { cands.sort((a, b) => b.level - a.level); w = cands[0]; }
      if (w) {
        const r = this.bumpWeapon(w);
        if (r === 'evo') txt = `${tr('evolved')} ${loc(WEAPONS[w.id].evoName).toUpperCase()}`;
        else txt = `${loc(WEAPONS[w.id].name).toUpperCase()} Lv2`;
        col = '#FFC53D';
      } else { this.addCoins(30); txt = 'COINS +30'; col = '#FFC53D'; }
      this.P.burst(cx, defY, 26, { color: ['#FFC53D', '#FFE9A3', '#B36BFF', '#FFFFFF'], speed: 540, size: 9, life: 0.8, glow: true, type: 'star' });
      this.P.ring(cx, defY, '#FFC53D', 230, 0.5, 10); this.addFlash(0.3, '#FFE9A3'); this.slowMo = Math.max(this.slowMo, 0.12); this.slowMoScale = 0.22; this.addShake(8); this.hitStop = Math.max(this.hitStop, 0.035);
      haptics.buzz('evolve');
    } else if (type === 'missile') {
      const hasMissile = this.support.some((w) => w && w.id === 'missile');
      const freeSlot = this.support.findIndex((w) => !w);
      if (!hasMissile && freeSlot >= 0) {
        this.support[freeSlot] = { id: 'missile', level: 1, evolved: false, cd: 0.15, uid: this._uid++, snd: 0 };
        txt = 'MISSILE POD!'; col = '#FF5C7C';
      } else {
        const lv = 1; const n = 8;
        for (let i = 0; i < n; i++) {
          const u = sq.units[i % sq.units.length] || { dx: 0, dy: 0 };
          const mp = muzzlePoint(this, u); // v3.1: barrage leaves from each robot's propeller hub tip
          this.missiles.push({ x: mp.x + rand(-8, 8), y: mp.y, vx: rand(-300, 300), vy: -640, target: null, dmg: 36 * this.atkMult() * lv, aoe: 110, life: 3.0, size: 21, trailT: 0, spd: 820, aff: 'blaze' });
        }
        txt = 'MISSILE BARRAGE!'; col = '#FF5C7C';
      }
      this.P.burst(cx, defY, 24, { color: ['#FF5C7C', '#FFB0C0', '#FFFFFF', '#FFE066'], speed: 520, size: 8, life: 0.7, glow: true, type: 'star' });
      this.P.ring(cx, defY, '#FF5C7C', 210, 0.45, 9); this.addFlash(0.24, '#FFC0CE'); this.addShake(6);
      haptics.buzz('gate');
    } else if (type === 'trap') {
      sq.atkSlowT = 5; sq.atkSlowPct = 0.25; txt = 'ATTACK -25% (5s)';
      col = '#FF4D4D';
      this.P.burst(cx, defY, 20, { color: ['#FF4D4D', '#FFB0B0', '#FFFFFF'], speed: 460, size: 8, life: 0.6, glow: true, type: 'spark' });
      this.addFlash(0.32, '#FF6A6A'); this.addShake(16); this.coreFlash = 0;
      this.audio.hurt();
      haptics.buzz('trap');
    }
    this.audio.gate(type);
    this.P.text(this.squad.x, this.L.platY - 150, txt, { color: col, size: 40, life: 1.4, vy: -70 });
    this.gainGauge(this.od.active ? OD.gateGauge * 4 : OD.gateGauge);
  }

  // ------------------------------------------------------------------ general
  spawnGeneral() {
    const def = GENERALS[this.stage.general]; const L = this.L;
    this.general = {
      isGeneral: true, def, x: W / 2, y: L.beltTop - 140, targetY: L.beltTop + L.beltLen * def.holdFrac, r: def.r,
      hp: def.hp, maxHp: def.hp, phase: 1, t: 0, flash: 0, slowT: 0, slowPct: 0, freezeT: 0, crackT: 0,
      actionT: 2.2, action: null, actT: 0, cellHp: 0, cells: 0, shieldMinions: 0, shieldUp: 0, cycle: 0, beamT: 0, dead: false, flying: !!def.flying, dir: 1,
    };
    this.gainGauge(OD.generalSpawnGauge);
    this.audio.bossRoar(); this.addShake(24); this.addFlash(0.4, '#FF8080');
    this.hitStop = Math.max(this.hitStop, 0.05);
    haptics.buzz('bossSpawn');
    this.P.text(W / 2, L.H * 0.36, tr('warning') + '  ' + loc(def.name), { color: '#FF6A6A', size: 54, life: 2.0, vy: -30 });
  }

  hitGeneral(dmg, opts = {}) {
    const g = this.general; if (!g || g.dead) return;
    if (g.cells > 0 && !opts.ignoreCells) {
      g.cellHp -= dmg; g.flash = Math.max(g.flash, 0.08);
      if (g.cellHp <= 0) { g.cells--; g.cellHp = g.cells > 0 ? g.maxHp * 0.05 : 0; this.P.burst(g.x, g.y, 16, { color: ['#FFC53D', '#FFE9A3', '#FFFFFF'], speed: 480, size: 8, life: 0.6, glow: true, type: 'star' }); this.P.ring(g.x, g.y, '#FFC53D', 200, 0.35, 8); this.audio.pop(0.7); this.addShake(8); }
      return;
    }
    if (g.shieldMinions > 0) dmg *= 0.5;
    if (g.shieldUp > 0) dmg *= 0.3;
    if (g.crackT > 0) dmg *= 1.2;
    if (opts.canCrit && Math.random() < this.critChance()) {
      dmg *= 1.7;
      this.P.burst(g.x + rand(-g.r * 0.4, g.r * 0.4), g.y + rand(-g.r * 0.4, g.r * 0.4), 7, { color: ['#FFF6C0', '#FFE066', '#FFFFFF'], speed: 460, size: 8, life: 0.34, glow: true, type: 'star' });
      this.addShake(3);
    }
    g.hp -= dmg; g.flash = Math.max(g.flash, 0.12);
    if (g.hp <= 0) this.generalDefeated();
  }

  generalDefeated() {
    const g = this.general; const def = g.def; g.dead = true; this.general = null; this.generalKilled = true;
    this.score += def.score; this.addCoins(def.coins);
    this.addJuiceCharge('citrus', JUICE.chargeBoss); this.addJuiceCharge('berry', JUICE.chargeBoss); this.addSpecial(18);
    // huge explosion
    this.P.burst(g.x, g.y, 60, { color: ['#FFE066', '#FF8A1F', '#FF4D4D', '#FFFFFF', '#7FE9FF'], speed: 900, size: 12, life: 1.1, glow: true, type: 'circle' });
    this.P.burst(g.x, g.y, 30, { color: ['#9AA7B3', '#C9D4DE', '#FFE066'], speed: 800, size: 12, life: 1.2, type: 'shard', add: false, grav: 700 });
    this.P.burst(g.x, g.y, 18, { color: ['#FFD45E', '#FFE9A3', '#D8B862'], speed: 640, size: 5, life: 1.1, type: 'casing', add: false, grav: 1300 });
    this.P.ring(g.x, g.y, '#FFE066', 420, 0.7, 16); this.P.ring(g.x, g.y, '#FFFFFF', 260, 0.5, 10);
    this.audio.explosion(); this.audio.fanfare(true); this.addShake(40); this.addFlash(0.7, '#FFF7C0'); this.hitStop = 0.26;
    this.slowMo = Math.max(this.slowMo, 0.28); this.slowMoScale = 0.3;
    haptics.buzz('bossDefeat');
    this.P.text(W / 2, this.L.H * 0.4, 'DEFEATED', { color: '#FFE066', size: 70, life: 1.8, vy: -20 });
    this.telegraphs.length = 0; this.beams.length = 0;
    // clear remaining minors for the sweep feel
    for (const b of [...this.bugs]) if (!b.shieldMinion) this.removeBug(b);
    this.form = null;
    // guaranteed IDLE OVERDRIVE
    const evos = this.countEvos();
    const dur = this.odDurFor(def.od + evos * OD.perEvo + (this.save.upg.od || 0) * UPGRADES.od.per);
    this.triggerOD(dur);
  }

  updateGeneral(dt) {
    const g = this.general; if (!g) return; const L = this.L; const def = g.def;
    g.t += dt; g.flash = Math.max(0, g.flash - dt); g.slowT = Math.max(0, g.slowT - dt); g.freezeT = Math.max(0, g.freezeT - dt); g.crackT = Math.max(0, g.crackT - dt);
    g.shieldUp = Math.max(0, g.shieldUp - dt);
    g.shieldMinions = this.bugs.filter((b) => b.shieldMinion && b.active).length;
    const frozen = g.freezeT > 0;
    if (g.y < g.targetY && !g.flying) { g.y += 120 * dt; if (g.y >= g.targetY) { g.y = g.targetY; this.addShake(16); } return; }
    if (g.flying) { g.x = W / 2 + Math.sin(g.t * 0.75) * 290; g.y = g.targetY + Math.sin(g.t * 1.9) * 26; }
    if (frozen) return;
    // phase transition
    if (g.phase === 1 && g.hp / g.maxHp <= def.phase2) {
      g.phase = 2; this.audio.bossRoar(); this.addShake(24); this.addFlash(0.32, g.def.accent); this.hitStop = Math.max(this.hitStop, 0.06);
      haptics.buzz('bossPhase');
      this.P.ring(g.x, g.y, g.def.accent, 360, 0.6, 14); this.P.burst(g.x, g.y, 30, { color: [g.def.accent, '#FFFFFF', g.def.color], speed: 640, size: 10, life: 0.8, glow: true, type: 'star' });
      this.P.text(W / 2, g.y - g.r - 60, 'PHASE 2', { color: '#FFE066', size: 54, life: 1.4 });
    }
    // ongoing actions
    if (g.action) {
      g.actT -= dt;
      if (g.action === 'volley' || g.action === 'missiles') {
        g.volleyT = (g.volleyT == null ? 0 : g.volleyT) - dt;
        const maxN = g.action === 'volley' ? 6 : 5;
        if (g.volleyT <= 0 && (g.volleyN || 0) < maxN) {
          g.volleyT = g.action === 'volley' ? 0.28 : 0.26; g.volleyN = (g.volleyN || 0) + 1;
          if (g.action === 'volley') {
            for (const s of [-1, 1]) {
              const sx = g.x + s * g.r * 0.55, sy = g.y + g.r * 0.32; const tx = W / 2 + rand(-110, 110), ty = L.coreTop + 30; const d = Math.hypot(tx - sx, ty - sy);
              this.eShots.push({ x: sx, y: sy, vx: (tx - sx) / d * 470, vy: (ty - sy) / d * 470, kind: 'acid', r: 11, dmg: 4, life: 6, color: '#C59BFF' });
            }
            this.audio.shoot();
          } else {
            const sx = g.x, sy = g.y + g.r * 0.45; const tx = W / 2 + rand(-170, 170), ty = L.coreTop + 30; const d = Math.hypot(tx - sx, ty - sy);
            this.eShots.push({ x: sx, y: sy, vx: (tx - sx) / d * 430, vy: (ty - sy) / d * 430, kind: 'orb', r: 13, dmg: 5, life: 6, color: '#FF6BD0' });
            this.audio.shoot();
          }
        }
      }
      if (g.actT <= 0) { this.finishGeneralAction(g); }
    }
    // queued telegraph resolutions handled in updateTelegraphs
    g.actionT -= dt;
    if (g.actionT <= 0 && !g.action) this.startGeneralAction(g);
  }

  startGeneralAction(g) {
    const L = this.L, sq = this.squad, pl = this.lane(); g.cycle++;
    const p2 = g.phase === 2; const id = g.def.id;
    if (id === 'stag') {
      if (!p2) {
        if (g.cycle % 2 === 1) { // slam on platform lane
          const lane = pl; const cx = laneCenter(lane);
          this.telegraphs.push({ kind: 'slam', x0: cx - LANE_W / 2 + 12, w: LANE_W - 24, y0: g.y + 70, y1: L.defLine, dur: 2.2, t: 2.2, color: '#FF4D4D', label: 'SLAM!' });
          g.action = 'wait'; g.actT = 2.2; g.actionT = 1.2;
        } else { this.stagSummon(g, 4); g.action = 'wait'; g.actT = 0.7; g.actionT = 1.8; }
      } else {
        if (g.cycle % 2 === 1) { // horizontal beam across 2 adjacent lanes from one side
          const leftSide = Math.random() < 0.5; const l0 = leftSide ? 0 : 2; const x0 = laneCenter(l0) - LANE_W / 2 + 10, w = LANE_W * 2 - 20;
          this.telegraphs.push({ kind: 'beam', x0, w, y0: g.y + 60, y1: L.defLine, dur: 1.3, t: 1.3, color: '#FF8A1F', label: 'CLAW BEAM' });
          g.action = 'wait'; g.actT = 1.3; g.actionT = 2.6;
        } else { // summon 2 shield bots
          this.spawnBug('ladybug', pl, { shieldMinion: true, y: g.y - 40 }); this.spawnBug('ladybug', clamp(3 - pl, 0, 3), { shieldMinion: true, y: g.y - 40 });
          this.P.text(g.x, g.y - g.r, 'SHIELD UP (-50%)', { color: '#7FE9FF', size: 32, life: 1.2 }); this.audio.gate('weapon');
          g.action = 'wait'; g.actT = 0.7; g.actionT = 2.4;
        }
      }
    } else if (id === 'hercules') {
      const seq = p2 ? ['volley', 'quake', 'charge', 'volley', 'shield'] : ['volley', 'charge', 'volley', 'shield'];
      const act = seq[(g.cycle - 1) % seq.length];
      if (act === 'volley') { g.action = 'volley'; g.actT = 1.3; g.volleyN = 0; g.actionT = 0.6; this.P.text(g.x, g.y - g.r - 40, 'TWIN CANNON!', { color: '#FF9AD2', size: 34, life: 1.0 }); }
      else if (act === 'charge') {
        const leftSide = sq.x < 540; const x0 = leftSide ? BELT_X0 + 10 : 540 + 10, w = BELT_X1 - BELT_X0 - 20;
        this.telegraphs.push({ kind: 'charge', x0, w, y0: g.y + 60, y1: L.defLine, dur: 1.4, t: 1.4, color: '#B36BFF', label: 'HORN CHARGE!!' });
        g.action = 'wait'; g.actT = 1.4; g.actionT = 2.4;
      } else if (act === 'shield') { g.shieldUp = 5.5; this.P.text(g.x, g.y - g.r - 40, 'REAR SHIELD -70%', { color: '#7FE9FF', size: 32, life: 1.3 }); this.audio.gate('weapon'); g.action = 'wait'; g.actT = 0.7; g.actionT = 2.6; }
      else if (act === 'quake') {
        this.addShake(26); this.audio.bossRoar(); this.shocks.push({ x: g.x, y: g.y, maxR: 900, t: 0.7, dur: 0.7, color: '#B36BFF' });
        for (const l of [0, 2]) this.spawnBug('ram', l, { y: L.beltTop - 30, hpMult: 0.8 });
        this.P.text(W / 2, L.H * 0.36, 'QUAKE!  RHO RHO RAMS!', { color: '#D9B8FF', size: 40, life: 1.4 });
        g.action = 'wait'; g.actT = 0.8; g.actionT = 2.6;
      }
    } else { // queen
      const seq = p2 ? ['stingbeam', 'drones', 'honeybomb', 'missiles', 'hexshield'] : ['drones', 'missiles', 'hexshield', 'drones'];
      const act = seq[(g.cycle - 1) % seq.length];
      if (act === 'drones') { for (let i = 0; i < 4; i++) this.spawnBug('bee', (i + g.cycle) % 4, { y: g.y - 40 }); this.P.text(g.x, g.y - g.r - 40, 'DRONE SWARM!', { color: '#FFE066', size: 34, life: 1.0 }); g.action = 'wait'; g.actT = 0.8; g.actionT = 2.3; }
      else if (act === 'missiles') { g.action = 'missiles'; g.actT = 1.4; g.volleyN = 0; g.actionT = 0.6; this.P.text(g.x, g.y - g.r - 40, 'MISSILE BARRAGE!', { color: '#FF9AD2', size: 34, life: 1.0 }); }
      else if (act === 'hexshield') { g.cells = 3; g.cellHp = g.maxHp * 0.05; this.P.text(g.x, g.y - g.r - 40, 'HONEYCOMB SHIELD ×3', { color: '#FFC53D', size: 32, life: 1.3 }); this.audio.gate('weapon'); g.action = 'wait'; g.actT = 0.7; g.actionT = 2.4; }
      else if (act === 'stingbeam') {
        const l0 = Math.random() < 0.5 ? 0 : 2; const x0 = laneCenter(l0) - LANE_W / 2 + 14, w = LANE_W * 2 - 28;
        this.telegraphs.push({ kind: 'beam', x0, w, y0: g.y + 50, y1: L.defLine, dur: 1.0, t: 1.0, color: '#FF4DD2', label: 'STING LASER' });
        g.action = 'wait'; g.actT = 1.0; g.actionT = 2.6;
      } else if (act === 'honeybomb') {
        const lane = pick([0, 1, 2, 3]); const cx = laneCenter(lane);
        this.telegraphs.push({ kind: 'honey', x0: cx - LANE_W / 2 + 30, w: LANE_W - 60, y0: L.defLine - 190, y1: L.defLine + 40, dur: 0.9, t: 0.9, color: '#FFC53D', label: 'HONEY BOMB' });
        g.action = 'wait'; g.actT = 0.9; g.actionT = 2.4;
      }
    }
  }

  stagSummon(g, n) {
    // (kept for stag general) summon n ants around the boss
    for (let i = 0; i < n; i++) this.spawnBug(pick(['ant', 'ant', 'bee']), i % LANES, { y: g.y - 30 });
    this.P.text(g.x, g.y - g.r - 36, 'SWARM!', { color: '#FFB545', size: 32, life: 1.0 });
    this.audio.gate('weapon');
  }

  finishGeneralAction(g) { g.action = null; }

  resolveTelegraph(tg) {
    const L = this.L, sq = this.squad, g = this.general;
    const cx = tg.x0 + tg.w / 2; const hitSquad = Math.abs(sq.x - cx) < tg.w / 2 + 70;
    if (tg.kind === 'slam') {
      this.addShake(18); this.audio.explosion();
      this.P.burst(cx, L.defLine - 30, 24, { color: ['#FF8A1F', '#FF4D4D', '#FFE066', '#9AA7B3'], speed: 620, size: 10, life: 0.7, glow: true, type: 'circle' });
      this.P.ring(cx, L.defLine - 40, '#FF8A1F', 240, 0.45, 10);
      if (hitSquad) { this.damageCore(10); }
    } else if (tg.kind === 'beam') {
      const lanesHit = []; for (let i = 0; i < LANES; i++) { const c = laneCenter(i); if (c > tg.x0 && c < tg.x0 + tg.w) lanesHit.push(i); }
      this.beams.push({ x0: tg.x0, w: tg.w, y0: L.beltTop, y1: L.defLine, t: 1.35, dur: 1.35, color: tg.color });
      this.audio.laserTick(); this.addShake(14);
      if (lanesHit.includes(laneOfX(sq.x)) || hitSquad) { this.damageCore(8); sq.atkSlowT = 3; sq.atkSlowPct = 0.25; }
    } else if (tg.kind === 'charge') {
      this.addShake(26); this.audio.bossRoar();
      if (hitSquad) { sq.x = clamp(sq.x + (sq.x < 540 ? 240 : -240), 255, 825); sq.targetX = sq.x; this.P.text(sq.x, L.platY - 130, 'KNOCKED BACK!', { color: '#D9B8FF', size: 38, life: 1.0 }); this.audio.hurt(); haptics.buzz('trap'); this.damageCore(8); }
    } else if (tg.kind === 'honey') {
      this.P.burst(cx, L.defLine - 40, 18, { color: ['#FFC53D', '#FFE066', '#B97310'], speed: 380, size: 10, life: 0.8, type: 'circle', add: false, grav: 500 });
      if (hitSquad) { const dd = this.debuffDur(4); sq.speedSlowT = dd; sq.speedSlowPct = 0.4; sq.atkSlowT = dd; sq.atkSlowPct = 0.25; this.P.text(sq.x, L.platY - 130, 'STICKY! SLOWED', { color: '#FFC53D', size: 36, life: 1.1 }); this.audio.gate('trap'); haptics.buzz('trap'); }
    }
  }

  // ------------------------------------------------------------------ overdrive
  triggerOD(dur) {
    const od = this.od; if (od.active) return;
    od.active = true; od.t = dur; od.dur = dur; od.autoT = 0; od.killedGauge = 0; od.cooldown = 0;
    this.gauge = 0; this.combo = 0; this.comboPop = 0;
    this.slowMo = Math.max(this.slowMo, 0.2); this.slowMoScale = 0.3; this.addFlash(0.45, '#FFE9A3'); this.addShake(16);
    this.hitStop = Math.max(this.hitStop, 0.07);
    this.audio.odStart(); this.audio.setMusicMode('fever');
    haptics.buzz('od');
    this.P.ring(this.squad.x, this.L.platY - 30, '#FFE066', 420, 0.65, 14);
    this.P.ring(this.squad.x, this.L.platY - 30, '#FFFFFF', 260, 0.45, 8);
    this.P.burst(this.squad.x, this.L.platY - 50, 26, { color: ['#FFF3A0', '#FFC53D', '#FFFFFF', '#39FF88'], speed: 560, size: 9, life: 0.8, glow: true, type: 'star' });
  }
  endOD() {
    const od = this.od; od.active = false; od.endFlash = 1.5; od.invuln = OD.invuln; od.cooldown = OD.cooldown;
    this.gauge = Math.min(OD.max - 10, Math.floor(od.killedGauge * OD.carry));
    this.audio.odEnd(); this.audio.setMusicMode('normal');
    this.combo = 0;
  }

  // ------------------------------------------------------------------ core damage (= shield / 코어)
  damageCore(amount) {
    if (this.od.invuln > 0 || this.invulnT > 0 || this.robotDead) return;
    const resist = (this.hero.passive && this.hero.passive.frontalResist) || 0;
    if (resist) amount *= (1 - resist);
    this.coreHP -= amount; this.coreFlash = 1; this.addShake(10); this.audio.hurt();
    this.hitStop = Math.max(this.hitStop, 0.02);
    haptics.buzz('coreHit');
    this.P.burst(W / 2, this.L.coreTop + 60, 14, { color: ['#FF4D4D', '#FF8A1F', '#FFE066'], speed: 420, size: 8, life: 0.6, glow: true, type: 'spark' });
    // v4.0: when the core shield runs out the robot itself is destroyed → −1 life (기体)
    if (this.coreHP <= 0) { this.coreHP = 0; this.robotDestroy('shield'); }
  }

  // ------------------------------------------------------------------ main update
  update(rawDt) {
    // slow-mo / hit-stop modifiers
    let dt = rawDt;
    if (this.hitStop > 0) { this.hitStop -= rawDt; dt = rawDt * 0.08; }
    if (this.slowMo > 0) { this.slowMo -= rawDt; dt = Math.min(dt, rawDt * this.slowMoScale); }
    this.time += dt;
    if (this.mode === 'play') this.scroll += 210 * dt * (this.od.active ? 1.5 : 1);
    this.P.update(dt);
    this.flash = Math.max(0, this.flash - rawDt * 2.6);
    this.flashWhite = Math.max(0, this.flashWhite - rawDt * 3.1);
    this.shake = Math.max(0, this.shake - rawDt * 60);
    this.coreFlash = Math.max(0, this.coreFlash - rawDt * 2.5);
    this.comboPop = Math.max(0, this.comboPop - rawDt * 3);
    this.waveBanner = Math.max(0, this.waveBanner - dt);
    for (let i = this.booms.length - 1; i >= 0; i--) { const bm = this.booms[i]; bm.t += rawDt; if (bm.t >= bm.dur) this.booms.splice(i, 1); }

    if (this.mode === 'title') { this.updateAttract(dt); return; }
    if (this.mode !== 'play' || this.paused) return;

    if (this.od.endFlash > 0) this.od.endFlash -= rawDt;
    if (this.od.cooldown > 0) this.od.cooldown -= dt;
    if (this.od.invuln > 0) this.od.invuln -= dt;
    if (this.invulnT > 0) this.invulnT -= dt;

    // robot destroyed → explosion plays out, then the next robot (or GAME OVER when lives hit 0)
    if (this.robotDead) {
      this.robotDead.t -= rawDt;
      if (this.robotDead.t <= 0) {
        this.robotDead = null;
        if (this.lives > 0) this.respawnRobot();
      }
    }

    if (this.countdown > 0) { this.countdown -= rawDt; if (this.countdown <= 0) { if (this.wave < 0) this.startWave(0); } this.updateSquad(dt, true); return; }

    this.updateSquad(dt, false);
    // wave scheduling
    if (this.wave >= 0 && this.wave < WAVES.length) {
      this.waveT += dt;
      for (const e of this.gateEvents) if (!e.done && this.waveT >= e.t) { e.done = true; if (!this.generalKilled) this.spawnGateSet(e.set); }
      if (this.wave === WAVES.length - 1 && this.generalSpawnT != null) { this.generalSpawnT -= dt; if (this.generalSpawnT <= 0) { this.generalSpawnT = null; this.spawnGeneral(); } }
      // wave clear check (formation wiped out)
      const last = this.wave === WAVES.length - 1;
      if (!last && !this.generalKilled) {
        const wiped = this.bugs.length === 0 && ((this.form && this.form.cleared) || (!this.form && this.waveT > 1.2));
        if (wiped && this.waveT >= Math.min(this.waveDur, 5) && this.gates.length === 0) {
          this.addCoins(8); this.score += 50; this.P.text(W / 2, L_H(this) * 0.42, tr('waveClear')(50), { color: '#B6FFD2', size: 44, life: 1.2 });
          this.addJuiceCharge('citrus', JUICE.chargeWaveClear); this.addJuiceCharge('berry', JUICE.chargeWaveClear);
          if (this.wave + 1 < WAVES.length) this.startWave(this.wave + 1); else this.startWave(this.wave);
        } else if (this.waveT >= this.waveDur + 26) {
          // safety valve: long overrun → clear the belt and advance
          for (const b of [...this.bugs]) this.removeBug(b);
          this.addCoins(8); this.addJuiceCharge('citrus', JUICE.chargeWaveClear); this.addJuiceCharge('berry', JUICE.chargeWaveClear);
          if (this.wave + 1 < WAVES.length) this.startWave(this.wave + 1);
        }
      }
    }
    this.updateFormation(dt);
    this.updateBugs(dt);
    this.updateGates(dt);
    this.updateGeneral(dt);
    this.updateTelegraphs(dt);
    this._updateJuice(dt);
    for (let i = this.beams.length - 1; i >= 0; i--) { this.beams[i].t -= dt; if (this.beams[i].t <= 0) this.beams.splice(i, 1); }
    for (let i = this.shocks.length - 1; i >= 0; i--) { this.shocks[i].t -= dt; if (this.shocks[i].t <= 0) this.shocks.splice(i, 1); }
    updateWeapons(this, dt);
    updateProjectiles(this, dt);
    // visuals decay
    for (let i = this.lasers.length - 1; i >= 0; i--) { this.lasers[i].life -= dt; if (this.lasers[i].life <= 0) this.lasers.splice(i, 1); }
    for (let i = this.flames.length - 1; i >= 0; i--) { this.flames[i].life -= dt; if (this.flames[i].life <= 0) this.flames.splice(i, 1); }
    for (let i = this.lights.length - 1; i >= 0; i--) { this.lights[i].life -= dt; if (this.lights[i].life <= 0) this.lights.splice(i, 1); }

    // overdrive timer
    if (this.od.active) { this.od.t -= dt; if (this.od.t <= 0) this.endOD(); }
    else if (this.gauge >= OD.max && this.od.cooldown <= 0 && !this.generalKilled) {
      const evos = this.countEvos();
      const dur = this.odDurFor(OD.baseDur + evos * OD.perEvo + (this.save.upg.od || 0) * UPGRADES.od.per + (this.stageId - 1));
      this.triggerOD(dur);
    }

    // end conditions
    if (this.generalKilled) {
      // during the victory overdrive keep a light trickle of bugs for the auto-sweep
      if (this.od.active) { this.trickleT = (this.trickleT || 0) - dt; if (this.trickleT <= 0) { this.trickleT = 0.55; this.spawnBug(pick(['ant', 'ant', 'bee', 'locust', 'mantis']), Math.floor(Math.random() * LANES)); } }
      else if (this.od.endFlash <= 0.85 && !this._resultSent) { this.endDelay -= rawDt; if (this.endDelay <= -0.3) { this._resultSent = true; this.hooks.onResult && this.hooks.onResult({ win: true }); } }
    } else if (this.endDelay > 0) { this.endDelay -= rawDt; if (this.endDelay <= 0 && !this._resultSent) { this._resultSent = true; this.hooks.onResult && this.hooks.onResult({ win: false, gameOver: !!this._gameOver }); } }
  }

  // v4.0 — next robot from the sortie loadout takes the platform (brief invulnerability)
  respawnRobot() {
    const L = this.L, sq = this.squad; const n = this.loadout.length || 1;
    if (n > 1) { this.slot = (this.slot + 1) % n; sq.members = [this.loadout[this.slot]]; this.rebuildUnits(); }
    const m = sq.members[0]; if (m) m.cd = Math.min(m.cd, 0.15);
    this.invulnT = 1.8; this.coreHP = this.coreMaxHP; this.squad.atkSlowT = 0; this.squad.speedSlowT = 0;
    this.hooks.onLives && this.hooks.onLives(this.lives, this.slot);
    const aff = AFF[weaponAffinity(m ? m.id : '')] || AFF.volt;
    this.P.ring(sq.x, L.platY - 30, aff.color, 260, 0.45, 10);
    this.P.ring(sq.x, L.platY - 30, '#FFFFFF', 160, 0.32, 6);
    this.P.burst(sq.x, L.platY - 40, 22, { color: [aff.color, aff.glow, '#FFFFFF'], speed: 500, size: 8, life: 0.5, glow: true, type: 'star' });
    this.addFlash(0.2, '#9FE8FF'); this.addShake(9);
    this.audio.swap();
  }

  updateSquad(dt, frozen) {
    const sq = this.squad; const L = this.L;
    if (sq.atkSlowT > 0) sq.atkSlowT -= dt; if (sq.speedSlowT > 0) sq.speedSlowT -= dt;
    const od = this.od.active;
    if (od) {
      if (!frozen) {
        this.od.autoT -= dt;
        if (this.od.autoT <= 0) {
          this.od.autoT = OD.autoMove;
          // threat = (1 - dist/belt) * (1 + hp/200) * count per lane
          const th = [0, 0, 0, 0];
          for (const b of this.bugs) { const ln = laneOfX(b.x); const k = (1 - clamp((L.defLine - b.y) / L.beltLen, 0, 1)) * (1 + b.hp / 200); th[ln] += k; }
          if (this.general) th[laneOfX(this.general.x)] += 1.2;
          let best = 1, bv = -1; for (let i = 0; i < LANES; i++) if (th[i] > bv + 0.01) { bv = th[i]; best = i; }
          sq.targetX = laneCenter(best);
        }
      }
    } else {
      const inp = this.hooks.input;
      const spdK = this.hero.stats.speed || 1;
      if (inp && inp.down && inp.hasX) { sq.targetX = clamp(inp.x, 255, 825); }
      else if (inp && inp.keyDir) { sq.targetX = clamp(sq.targetX + inp.keyDir * 1100 * dt * spdK, 255, 825); }
    }
    const prev = sq.x;
    sq.x += (clamp(sq.targetX, 255, 825) - sq.x) * Math.min(1, dt * (od ? 9 : 16) * (this.hero.stats.speed || 1));
    sq.vx = (sq.x - prev) / Math.max(dt, 0.0001);
  }

  updateBugs(dt) {
    const L = this.L, sq = this.squad, f = this.form, od = this.od.active;
    for (let i = this.bugs.length - 1; i >= 0; i--) {
      const b = this.bugs[i]; if (!b.active) { this.bugs.splice(i, 1); continue; }
      const cfg = b.cfg; b.t += dt; b.flash = Math.max(0, b.flash - dt); b.shieldBlockT = Math.max(0, b.shieldBlockT - dt);
      if (b.slowT > 0) b.slowT -= dt; if (b.freezeT > 0) b.freezeT -= dt; if (b.stunT > 0) b.stunT -= dt; if (b.crackT > 0) b.crackT -= dt; if (b.vulnT > 0) b.vulnT -= dt; if (b.acidT > 0) b.acidT -= dt;
      if (b.burnT > 0) {
        b.burnT -= dt; b.hp -= b.burnDps * dt; b.burnFx -= dt;
        if (b.burnFx <= 0) { b.burnFx = 0.12; const ac = b.acidT > 0; this.P.spawn({ x: b.x + rand(-b.r * 0.5, b.r * 0.5), y: b.y - b.r * 0.3, vx: rand(-30, 30), vy: rand(-160, -60), life: 0.5, size: rand(5, 10), color: ac ? pick(['#B6FF3C', '#D8FF7A', '#6EDD2A', '#F2FFD0']) : pick(['#FFE066', '#FF8A1F', '#FF4D1F']), glow: true }); }
        if (b.hp <= 0) { this.killBug(b); continue; }
      }
      const frozen = b.freezeT > 0 || b.stunT > 0;
      const slowK = (b.slowT > 0 ? 1 - b.slowPct : 1);
      b.walk += dt * (frozen ? 0.6 : 2.4);
      // ================= v4.0 movement by state =================
      if (b.state === 'form' && f && b.form) {
        if (!frozen) {
          const tx = f.ox + (b.form.col - (f.cols - 1) / 2) * f.cellX;
          const ty = f.originY + b.form.row * f.cellY;
          if (b.entryT < 1) { b.entryT = Math.min(1, b.entryT + dt * 2.3); const e = 1 - b.entryT; b.x = tx; b.y = ty - e * e * 420; }
          else { b.x += (tx - b.x) * Math.min(1, dt * 10); b.y += (ty - b.y) * Math.min(1, dt * 10); }
          // formation fire: bee stingers · corrupted fruit acid bursts
          if (cfg.shootCd && b.y > L.beltTop + 30) {
            b.shootT -= dt;
            if (b.shootT <= 0) { b.shootT = cfg.shootCd * rand(0.85, 1.25); this.bugShootAt(b, 'sting', 540 * slowK, 0); }
          }
          if (cfg.burstCd && b.y > L.beltTop + 50) {
            if (b.burstT == null) b.burstT = rand(0.9, cfg.burstCd);
            b.burstT -= dt;
            if (b.burstT <= 0) { b.burstT = cfg.burstCd * rand(0.85, 1.25); this.bugBurst(b); }
          }
        }
      } else if (b.state === 'dive') {
        if (!frozen) {
          b.diveT += dt;
          const tx = b.diveTargetX + Math.sin(b.diveT * 6.2 + b.seed) * 56 * Math.max(0.15, 1 - b.diveT * 0.35);
          b.x += (tx - b.x) * Math.min(1, dt * (2.6 + b.diveT * 2.2));
          b.y += b.diveSpeed * slowK * dt;
          b.trailT -= dt;
          if (b.trailT <= 0) { b.trailT = 0.04; const wc = AFF[cfg.weak] ? AFF[cfg.weak].color : '#FFE066'; this.P.spawn({ x: b.x + rand(-b.r * 0.3, b.r * 0.3), y: b.y - b.r * 0.5, vx: rand(-30, 30), vy: rand(-130, -40), life: 0.32, size: rand(5, 10), color: wc, glow: true }); }
          if (b.y > L.defLine + 80) {
            // missed → loop over the top and re-join the formation slot
            if (f && b.form) { b.state = 'return'; b.retT = 0; b.y = L.beltTop - 90; b.x = clamp(f.ox + rand(-140, 140), BELT_X0 + 40, BELT_X1 - 40); }
            else { this.removeBug(b); continue; }
          }
        }
      } else if (b.state === 'return') {
        b.retT += dt; const k = clamp(b.retT / 0.9, 0, 1);
        const tx = f && b.form ? f.ox + (b.form.col - (f.cols - 1) / 2) * f.cellX : W / 2;
        const ty = f && b.form ? f.originY + b.form.row * f.cellY : L.beltTop + 60;
        const e = 1 - (1 - k) * (1 - k);
        b.x += (tx - b.x) * Math.min(1, dt * (4 + e * 9)); b.y += (ty - b.y) * Math.min(1, dt * (4 + e * 9));
        if (k >= 1 || Math.hypot(tx - b.x, ty - b.y) < 24) { b.state = 'form'; b.entryT = 1; }
        continue; // no collision while looping back over the top
      } else if (b.state === 'free') {
        if (!frozen) b.y += b.spd * slowK * dt;
      }
      if (frozen) continue;
      // ================= reached the fruit-robot line =================
      const reached = b.y + b.r * 0.5 >= L.defLine - 30;
      if (reached) {
        if (this.generalKilled) { // victory sweep: no more damage after the General falls
          this.P.burst(b.x, L.defLine - 20, 10, { color: ['#FFE066', '#FFFFFF'], speed: 420, size: 7, life: 0.4, glow: true, type: 'star' });
          this.removeBug(b); continue;
        }
        if (od) { // IDLE OVERDRIVE auto-sweep executes anything at the line
          this.P.burst(b.x, L.defLine - 20, 14, { color: ['#FFE066', '#FFFFFF', '#FFB545'], speed: 520, size: 8, life: 0.5, glow: true, type: 'star' });
          this.P.ring(b.x, L.defLine - 24, '#FFE066', 110, 0.3, 6);
          this.killBug(b); continue;
        }
        if (this.robotDead) continue;
        const overlap = Math.abs(b.x - sq.x) < b.r * 0.72 + 58;
        if (overlap && this.invulnT <= 0) { this.robotCollision(b); continue; }
        if (b.y >= L.defLine + 130) {
          if (f && b.form) { b.state = 'return'; b.retT = 0; b.y = L.beltTop - 90; b.x = clamp(W / 2 + rand(-200, 200), BELT_X0 + 40, BELT_X1 - 40); }
          else { this.removeBug(b); }
        }
      }
    }
  }

  updateGates(dt) {
    const L = this.L;
    const gs = this.gates; if (!gs.length) return;
    const spd = 255 * (L.speedScale || 1);
    for (const gt of gs) {
      gt.y += spd * dt;
      const dist = L.defLine - (gt.y + 66);
      gt.warn = clamp(1 - dist / 190, 0, 1);
      if (!gt.ticked && gt.warn > 0.02) { gt.ticked = true; this.audio.gateTick(); }
    }
    const first = gs[0];
    if (first && first.y + 66 >= L.defLine) {
      const left = gs.find((g) => g.side === 0), right = gs.find((g) => g.side === 1);
      let chosen = null;
      if (this.od.active) { chosen = [left, right].find((g) => g && g.type !== 'trap') || left; }
      else { chosen = (this.squad.x < 540) ? left : right; }
      this.gates.length = 0;
      if (chosen) this.applyGate(chosen.type, chosen.cx);
    } else if (first && first.y > L.defLine + 300) { this.gates.length = 0; }
  }

  updateTelegraphs(dt) {
    for (let i = this.telegraphs.length - 1; i >= 0; i--) {
      const tg = this.telegraphs[i]; tg.t -= dt;
      if (tg.t <= 0) { this.telegraphs.splice(i, 1); this.resolveTelegraph(tg); }
    }
  }

  // ------------------------------------------------------------------ title attract loop
  updateAttract(dt) {
    const L = this.L;
    this.scroll += 210 * dt * 0.9;
    const at = this.attract;
    // squad auto-lane
    at.autoT -= dt;
    if (at.autoT <= 0) { at.autoT = 1.6; const th = [0, 0, 0, 0]; for (const b of this.bugs) th[laneOfX(b.x)]++; let best = 1, bv = -1; for (let i = 0; i < 4; i++) if (th[i] > bv) { bv = th[i]; best = i; } this.squad.targetX = laneCenter(best); }
    this.squad.x += (this.squad.targetX - this.squad.x) * Math.min(1, dt * 5); this.squad.vx = 0;
    // spawn showcase bugs
    at.spawnT -= dt;
    if (at.spawnT <= 0 && this.bugs.length < 9) {
      at.spawnT = 0.62;
      const kinds = ['ant', 'ant', 'ladybug', 'bee', 'mantis', 'spider', 'locust', 'firefly', 'beetle', 'scorpion', 'thorn', 'straw_evil', 'darkslime', 'ladyevil', 'hornworm'];
      const k = pick(kinds); const lane = Math.floor(Math.random() * 4);
      const b = this.spawnBug(k, lane, { hpMult: 4.2 });
      if (b) { b.spd *= 0.72; }
    }
    // showcase gates (title: show a real +ALLY gate too — raw skips the full-squad conversion)
    at.gateT -= dt;
    if (at.gateT <= 0) { at.gateT = 4.2; const sets = ['ally|weapon', 'evolve|ally', 'weapon|evolve', 'ally|trap', 'missile|weapon']; this.spawnGateSet(pick(sets), true); }
    for (const b of this.bugs) {
      b.t += dt; b.flash = Math.max(0, b.flash - dt); b.walk += dt * 4; b.burnT = 0; b.slowT = 0; b.freezeT = 0; b.stunT = 0;
      if (b.type === 'bee') b.x = b.baseX * 0.35 + laneCenter(b.lane) * 0.65 + Math.sin(b.t * 3.4 + b.seed) * 70;
      if (b.type === 'mantis') { b.dashT -= dt; if (b.dashT <= 0) { b.dashT = 4; b.dashK = 0.5; } if (b.dashK > 0) b.dashK -= dt; }
      if (b.type === 'scorpion' && !b.stopped && b.y >= b.stopY) { b.stopped = true; b.y = b.stopY; }
      if (b.type === 'locust') { b.hopT -= dt; if (b.hopT <= 0) { b.hopT = 1.8; b.lane = clamp(b.lane + (Math.random() < 0.5 ? -1 : 1), 0, 3); b.y += 90; } b.x += (laneCenter(b.lane) - b.x) * Math.min(1, dt * 8); }
      b.y += b.spd * dt * (b.stopped ? 0 : (b.type === 'mantis' && b.dashK > 0 ? 2 : 1));
      if (b.y >= L.defLine - 6) {
        this.P.burst(b.x, L.defLine - 20, 12, { color: ['#FFE066', '#FF8A1F', '#FFFFFF'], speed: 420, size: 8, life: 0.5, glow: true, type: 'star' });
        this.P.ring(b.x, L.defLine - 24, '#FFD45E', 120, 0.35, 6);
        this.removeBug(b);
      }
    }
    // gates descend & vanish
    const spd = 255 * (L.speedScale || 1);
    for (const gt of this.gates) { gt.y += spd * dt; const dist = L.defLine - (gt.y + 66); gt.warn = clamp(1 - dist / 190, 0, 1); }
    const first = this.gates[0];
    if (first && first.y + 66 >= L.defLine) {
      const good = this.gates.find((g) => g.type !== 'trap') || first;
      this.P.ring(good.cx, L.defLine - 40, '#FFC53D', 200, 0.45, 8);
      this.P.burst(good.cx, L.defLine - 40, 18, { color: ['#FFE066', '#39FF88', '#35C8FF', '#FFFFFF'], speed: 480, size: 8, life: 0.6, glow: true, type: 'star' });
      const msg = good.type === 'ally' ? '+1 ROBOT!' : good.type === 'power' ? 'POWER UP!' : good.type === 'missile' ? 'MISSILE!' : good.type === 'evolve' ? 'EVOLVED!' : 'NEW WEAPON!';
      this.P.text(good.cx, L.defLine - 120, msg, { color: '#FFE066', size: 40, life: 1.0 });
      this.gates.length = 0;
    }
    this.gauge = 88 + Math.sin(this.time * 2) * 6;
    // weapons fire at bugs
    updateWeapons(this, dt);
    updateProjectiles(this, dt);
    for (let i = this.lasers.length - 1; i >= 0; i--) { this.lasers[i].life -= dt; if (this.lasers[i].life <= 0) this.lasers.splice(i, 1); }
    for (let i = this.flames.length - 1; i >= 0; i--) { this.flames[i].life -= dt; if (this.flames[i].life <= 0) this.flames.splice(i, 1); }
    for (let i = this.lights.length - 1; i >= 0; i--) { this.lights[i].life -= dt; if (this.lights[i].life <= 0) this.lights.splice(i, 1); }
  }
}
function L_H(g) { return g.L.H; }
