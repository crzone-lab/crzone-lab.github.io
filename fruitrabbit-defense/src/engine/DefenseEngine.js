// FruitRabbit Cafe Defense - Core 30Hz TD + Merge/Swap + Synergy + Idle Meta Engine
import {
  CELL,
  CLASSES,
  GRADES,
  TIERS,
  SUMMON,
  SUN,
  BASE,
  RABBITS,
  RABBIT_MAP,
  ENEMIES,
  SYNERGIES,
  CARDS,
  PERKS,
  BRANCHES,
  DIFFICULTIES,
  getBranchMap,
  getWaveDef,
} from '../data/defenseData.js?v=20261225gacha';
import { detectBrowserLang } from '../data/i18n.js?v=20261225gacha';

const SAVE_KEY = 'fruitrabbit_defense_save_v1';

export class DefenseEngine {
  constructor(sfx) {
    this.sfx = sfx;
    this.listeners = new Set();
    this.meta = this._createDefaultMeta();
    this.pendingOffline = null;
    this._load();

    // Live Battle Run State
    this.run = null;
    this.resetRun(this.meta.branch || 0, this.meta.mode || 0);
  }

  _createDefaultMeta() {
    const unlockedRabbits = RABBITS.filter((r) => r.starter).map((r) => r.key);
    return {
      version: 1,
      lastSeen: Date.now(),
      lang: detectBrowserLang(),
      langUserChosen: false,
      sound: true,
      bgm: true,
      vibrate: true,
      coins: 300,
      totalCoins: 300,
      seeds: 120,
      stars: 0,
      branch: 0,
      mode: 0, // 0=Normal .. 5=Master
      branches: BRANCHES.map((b, i) => ({
        id: b.id,
        unlocked: i === 0,
        clearedWaves: 0,
        maxMode: 0,
        bestEndless: 0,
      })),
      unlockedRabbits,
      rabbitLv: Object.fromEntries(unlockedRabbits.map((k) => [k, 1])),
      deck: ['watermelon', 'strawberry', 'lemon', 'kiwi', 'grape', 'coconut'],
      perks: { showcase: 0, fridge: 0, espresso: 0, menu: 0, terrace: 0, alba: 0 },
      stats: { runs: 0, wins: 0, bestWave: 0, maxTier: 1 },
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(evt, payload = null) {
    for (const fn of this.listeners) fn(evt, payload);
  }

  // --- Save / Load / Offline Idle ---
  _load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        const def = this._createDefaultMeta();
        this.meta = {
          ...def,
          ...saved,
          perks: { ...def.perks, ...(saved.perks || {}) },
          stats: { ...def.stats, ...(saved.stats || {}) },
          branches: def.branches.map((b, i) => ({
            ...b,
            ...(saved.branches?.[i] || {}),
            maxMode: saved.branches?.[i]?.maxMode ?? ((saved.branches?.[i]?.clearedWaves || 0) >= 30 ? 1 : 0),
          })),
        };
        if (!this.meta.langUserChosen) this.meta.lang = detectBrowserLang();
        this.sfx.enabled = this.meta.sound !== false;
        this.sfx.bgmEnabled = this.meta.bgm !== false;
        this.sfx.hapticsEnabled = this.meta.vibrate !== false;

        // Offline idle earnings (35%, max 8h, clock-tamper safe)
        const now = Date.now();
        if (this.meta.lastSeen && this.meta.lastSeen < now) {
          const sec = Math.min((now - this.meta.lastSeen) / 1000, 8 * 3600);
          const cps = this.getIdleCoinsPerSec();
          if (sec >= 60 && cps > 0) {
            const coins = Math.max(20, Math.floor(cps * sec * 0.35));
            this.pendingOffline = { sec: Math.floor(sec), coins };
          }
        }
      }
    } catch (e) {
      console.warn('Defense load failed', e);
    }
  }

  save() {
    try {
      this.meta.lastSeen = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.meta));
    } catch {}
  }

  resetSave() {
    localStorage.removeItem(SAVE_KEY);
    this.meta = this._createDefaultMeta();
    this.pendingOffline = null;
    this.resetRun(0);
    this.save();
    this.emit('full_refresh');
  }

  getIdleCoinsPerSec() {
    let sum = 0;
    const perkBonus = 1 + (this.meta.perks.showcase || 0) * 0.10;
    const starMult = Math.pow(1.02, this.meta.stars || 0);
    for (const b of this.meta.branches) {
      if (!b.unlocked) continue;
      const cfg = BRANCHES[b.id];
      const prog = Math.max(0.15, (b.clearedWaves || 0) / 30);
      sum += cfg.idlePerSec * prog * perkBonus * starMult;
    }
    return sum;
  }

  claimOffline(doubled = false) {
    if (!this.pendingOffline) return;
    const gain = this.pendingOffline.coins * (doubled ? 2 : 1);
    this.meta.coins += gain;
    this.meta.totalCoins += gain;
    this.pendingOffline = null;
    this.sfx.win();
    this.save();
    this.emit('offline_claimed', { gain });
  }

  // --- Battle Run Lifecycle ---
  getMaxSlots() {
    const fromPerk = this.meta.perks.terrace || 0;
    const fromCards = this.run ? this.run.cardMods.extraSlots : 0;
    return Math.min(22, BASE.slots + fromPerk + fromCards);
  }

  resetRun(branchId = this.meta.branch || 0, modeId = this.meta.mode || 0) {
    this.meta.branch = branchId;
    this.meta.mode = modeId;
    const branch = getBranchMap(branchId, modeId);
    const startFresh = BASE.freshness + (this.meta.perks.fridge || 0) * 10;
    const startSun = SUN.start + (this.meta.perks.menu || 0) * 10;

    // Precompute path segment lengths
    const pathMeta = branch.paths.map((pts) => {
      const segs = [];
      let total = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const dx = pts[i + 1][0] - pts[i][0];
        const dy = pts[i + 1][1] - pts[i][1];
        const len = Math.hypot(dx, dy);
        segs.push({ x1: pts[i][0], y1: pts[i][1], x2: pts[i + 1][0], y2: pts[i + 1][1], len, start: total });
        total += len;
      }
      return { pts, segs, total };
    });

    this.run = {
      branchId,
      modeId: branch.modeId || 0,
      endless: false,
      branch,
      pathMeta,
      paused: true, // starts paused behind login screen or until play
      speed: 1,
      wave: 0,
      maxWaves: 30,
      prepTimer: 1.5,
      waveActive: false,
      spawnQueue: [],
      spawnTimer: 0,
      sun: startSun,
      summonCount: 0,
      freshness: startFresh,
      maxFreshness: startFresh,
      feverGauge: 0,
      feverTimer: 0,
      feverTickAccum: 0,
      coinsEarned: 0,
      seedsEarned: 0,
      score: 0,
      kills: 0,
      merges: 0,
      revivedOnce: false,
      ended: null, // null | 'win' | 'lose'
      pendingCards: null,
      cardMods: {
        atkPct: 0,
        spdPct: 0,
        rangeAdd: 0,
        sunRateAdd: 0,
        enemySlowPct: 0,
        coinPct: 0,
        mergeSun: 0,
        costDelta: 0,
        extraSlots: 0,
      },
      // Field units: array of 22 slots (null | unit)
      field: new Array(22).fill(null),
      enemies: [],
      projectiles: [],
      effects: [], // { type, x, y, life, maxLife, color, text, r }
      activeSynergies: [],
      synergyLinks: [], // { x1, y1, x2, y2, color }
      seenSynergies: new Set(),
      dmgByKey: {},
      selectedSlot: null,
      nextId: 1,
    };

    // Seed 2 identical starter Watermelon T1 rabbits so new players immediately see a mergeable pair!
    this._placeNewUnit(0, 'watermelon', 1);
    this._placeNewUnit(1, 'watermelon', 1);
    this._recomputeSynergies();
    this.emit('run_reset');
  }

  startPlay() {
    if (!this.run) return;
    this.run.paused = false;
    this.emit('play_started');
  }

  toggleSpeed() {
    if (!this.run) return;
    this.run.speed = this.run.speed === 1 ? 2 : 1;
    this.sfx.tap?.();
    this.emit('speed_changed', this.run.speed);
  }

  // --- Summon, Lucky Roll, Merge, Swap, Trash ---
  getSummonCost() {
    const raw = Math.min(SUMMON.cap, SUMMON.base + SUMMON.step * Math.floor(this.run.summonCount / SUMMON.per));
    return Math.max(6, raw + this.run.cardMods.costDelta);
  }

  _pickWeightedDeckRabbit() {
    const deck = this.meta.deck.length ? this.meta.deck : ['watermelon', 'strawberry', 'lemon', 'kiwi', 'grape', 'coconut'];
    let totalW = 0;
    const weights = deck.map((k) => {
      const r = RABBIT_MAP[k] || RABBITS[0];
      const w = GRADES[r.grade]?.weight || 50;
      totalW += w;
      return { key: k, w };
    });
    let roll = Math.random() * totalW;
    for (const item of weights) {
      roll -= item.w;
      if (roll <= 0) return item.key;
    }
    return deck[0];
  }

  _findEmptySlot() {
    const maxS = this.getMaxSlots();
    const empty = [];
    for (let i = 0; i < maxS; i++) if (!this.run.field[i]) empty.push(i);
    if (!empty.length) return -1;
    return empty[Math.floor(Math.random() * empty.length)];
  }

  _placeNewUnit(slotIdx, key, tier = 1) {
    const def = RABBIT_MAP[key] || RABBITS[0];
    this.run.field[slotIdx] = {
      id: this.run.nextId++,
      key: def.key,
      cls: def.cls,
      grade: def.grade,
      sub: def.sub || null,
      tier,
      cd: 0,
      supportCd: 4,
      stunTimer: 0,
      shotCount: 0,
      spawnAnim: 1.0,
      revealTimer: 0,
    };
    if (tier > (this.meta.stats.maxTier || 1)) this.meta.stats.maxTier = tier;
  }

  // Gacha grade reveal: board ring/particle burst + UI popup payload (grade badge, portrait, name, role)
  _revealSummon(slotIdx, key, tier, extra = {}) {
    const def = RABBIT_MAP[key] || RABBITS[0];
    const grade = def.grade || 'common';
    const g = GRADES[grade] || GRADES.common;
    const unit = this.run.field[slotIdx];
    if (unit) unit.revealTimer = grade === 'legend' ? 1.9 : grade === 'epic' ? 1.6 : 1.4;
    const pos = this.run.branch.slots[slotIdx];
    if (pos) {
      const [sx, sy] = pos;
      const ringLife = grade === 'legend' ? 1.5 : grade === 'epic' ? 1.2 : 1.0;
      this.run.effects.push({ type: 'gradeRing', x: sx, y: sy, life: ringLife, maxLife: ringLife, r: grade === 'legend' ? 104 : 84, color: g.color, glow: g.glow, grade });
      this.run.effects.push({ type: 'gradeBurst', x: sx, y: sy, life: 0.85, maxLife: 0.85, r: 66, color: g.color, glow: g.glow, grade });
      const sparkCount = grade === 'legend' ? 20 : grade === 'epic' ? 10 : grade === 'rare' ? 5 : 0;
      for (let i = 0; i < sparkCount; i++) {
        const a = (Math.PI * 2 * i) / sparkCount + Math.random() * 0.5;
        const sp = (grade === 'legend' ? 110 : 85) + Math.random() * 90;
        this.run.effects.push({
          type: 'gradeSpark',
          x: sx,
          y: sy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp - 55,
          life: 0.8 + Math.random() * 0.4,
          maxLife: 1.2,
          color: i % 2 === 0 ? g.color : g.glow,
          size: grade === 'legend' ? 9 + Math.random() * 5 : 6 + Math.random() * 4,
          rot: 0,
          vrot: 0,
        });
      }
    }
    this.emit('summon_result', {
      slot: slotIdx,
      key: def.key,
      cls: def.cls,
      grade,
      tier,
      lucky: !!extra.lucky,
      fromCard: !!extra.fromCard,
      free: !!extra.free,
    });
  }

  summonUnit(free = false) {
    if (!this.run || this.run.ended || this.run.pendingCards) return false;
    const cost = free ? 0 : this.getSummonCost();
    if (!free && this.run.sun < cost) {
      this.emit('toast', 'notEnoughSun');
      return false;
    }
    const slot = this._findEmptySlot();
    if (slot === -1) {
      this.emit('toast', 'boardFull');
      return false;
    }
    if (!free) {
      this.run.sun -= cost;
      this.run.summonCount += 1;
    }
    const key = this._pickWeightedDeckRabbit();
    this._placeNewUnit(slot, key, 1);
    const [sx, sy] = this.run.branch.slots[slot];
    this.run.effects.push({ type: 'sparkle', x: sx, y: sy, life: 0.35, maxLife: 0.35, r: 54 });
    this.sfx.summon();
    this._recomputeSynergies();
    this.emit('field_changed');
    this._revealSummon(slot, key, 1, { free });
    return true;
  }

  // Enhancement #1: Lucky Defense-style Gamble Roll (40% instant T2~T3!)
  luckySummon() {
    if (!this.run || this.run.ended || this.run.pendingCards) return false;
    const cost = SUMMON.luckyCost;
    if (this.run.sun < cost) {
      this.emit('toast', 'notEnoughSun');
      return false;
    }
    const slot = this._findEmptySlot();
    if (slot === -1) {
      this.emit('toast', 'boardFull');
      return false;
    }
    this.run.sun -= cost;
    const roll = Math.random();
    if (roll < 0.40) {
      const tier = roll < 0.12 ? 3 : 2;
      const key = this._pickWeightedDeckRabbit();
      this._placeNewUnit(slot, key, tier);
      const [sx, sy] = this.run.branch.slots[slot];
      this.run.effects.push({ type: 'ring', x: sx, y: sy, life: 0.5, maxLife: 0.5, r: 90 });
      this.sfx.luckyWin();
      this._recomputeSynergies();
      this.emit('field_changed');
      this._revealSummon(slot, key, tier, { lucky: true });
      return true;
    } else {
      this.run.sun += 5;
      this.sfx.luckyFail();
      this.emit('toast', 'luckyFail');
      return false;
    }
  }

  // Core Spec 2.1: One drag = Merge (if identical) OR Swap (if different) OR Move (if empty)
  dropSlot(fromIdx, toIdx) {
    if (!this.run || this.run.ended || fromIdx === toIdx) return;
    const maxS = this.getMaxSlots();
    if (fromIdx < 0 || toIdx < 0 || fromIdx >= maxS || toIdx >= maxS) return;
    const a = this.run.field[fromIdx];
    const b = this.run.field[toIdx];
    if (!a) return;

    if (!b) {
      this.run.field[toIdx] = a;
      this.run.field[fromIdx] = null;
      this.sfx.swap();
    } else if (a.key === b.key && a.tier === b.tier && a.tier < 4) {
      // 2-Match Merge!
      const newTier = a.tier + 1;
      this.run.field[fromIdx] = null;
      this._placeNewUnit(toIdx, a.key, newTier);
      this.run.merges += 1;
      this.run.score += newTier * 150 * (this.run.branch.rewardMult || 1);
      if (this.run.cardMods.mergeSun > 0) this.run.sun += this.run.cardMods.mergeSun;
      const [sx, sy] = this.run.branch.slots[toIdx];
      this.run.effects.push({ type: 'sparkle', x: sx, y: sy, life: 0.4, maxLife: 0.4, r: 80 });
      this.run.effects.push({ type: 'ring', x: sx, y: sy, life: 0.45, maxLife: 0.45, r: 95 });
      this.sfx.merge(newTier);
      if (newTier >= 4 || (newTier === 3 && Math.random() < 0.45)) {
        this._triggerLuckyFanfare('merge', newTier >= 4 ? 5 : 3);
      }
    } else {
      // Free Tactical Swap!
      this.run.field[toIdx] = a;
      this.run.field[fromIdx] = b;
      this.sfx.swap();
    }
    this.run.selectedSlot = null;
    this._recomputeSynergies();
    this.emit('field_changed');
  }

  trashSlot(slotIdx) {
    if (!this.run || !this.run.field[slotIdx]) return;
    const u = this.run.field[slotIdx];
    const refund = Math.floor(this.getSummonCost() * 0.5 * Math.pow(2, u.tier - 1));
    this.run.sun += refund;
    this.run.field[slotIdx] = null;
    this.run.selectedSlot = null;
    this.sfx.trash();
    this._recomputeSynergies();
    this.emit('field_changed');
  }

  // --- 9 Chain Synergies (2-tile adjacency) ---
  _recomputeSynergies() {
    const slots = this.run.branch.slots;
    const units = [];
    for (let i = 0; i < this.getMaxSlots(); i++) {
      if (this.run.field[i]) units.push({ slot: i, u: this.run.field[i], x: slots[i][0], y: slots[i][1] });
    }

    const active = [];
    const links = [];
    const chainDist = 2.4 * CELL; // generous 2-tile visual chain

    const withinChain = (list) => {
      if (list.length < 2) return false;
      for (let i = 0; i < list.length; i++) {
        let linked = false;
        for (let j = 0; j < list.length; j++) {
          if (i === j) continue;
          if (Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y) <= chainDist) {
            linked = true;
            break;
          }
        }
        if (!linked) return false;
      }
      return true;
    };

    for (const syn of SYNERGIES) {
      let matchedNodes = null;
      if (syn.need[0] === '@sameClass3') {
        const byCls = {};
        for (const n of units) (byCls[n.u.cls] ||= []).push(n);
        for (const arr of Object.values(byCls)) {
          if (arr.length >= 3) { matchedNodes = arr.slice(0, 3); break; }
        }
      } else if (syn.need[0] === '@sameUnitT4x2') {
        const byKey = {};
        for (const n of units) if (n.u.tier === 4) (byKey[n.u.key] ||= []).push(n);
        for (const arr of Object.values(byKey)) {
          if (arr.length >= 2) { matchedNodes = arr.slice(0, 2); break; }
        }
      } else {
        const picks = [];
        let ok = true;
        for (const req of syn.need) {
          const found = req === '@T4'
            ? units.find((n) => n.u.tier === 4 && !picks.includes(n))
            : units.find((n) => n.u.key === req && !picks.includes(n));
          if (!found) { ok = false; break; }
          picks.push(found);
        }
        if (ok && withinChain(picks)) matchedNodes = picks;
      }

      if (matchedNodes) {
        active.push(syn);
        for (let i = 0; i < matchedNodes.length - 1; i++) {
          links.push({
            x1: matchedNodes[i].x,
            y1: matchedNodes[i].y,
            x2: matchedNodes[i + 1].x,
            y2: matchedNodes[i + 1].y,
            color: syn.color,
          });
        }
        // Enhancement #2: First-time synergy activation burst!
        if (!this.run.seenSynergies.has(syn.id)) {
          this.run.seenSynergies.add(syn.id);
          this.sfx.synergy();
          this.emit('synergy_activated', syn);
          // Bonus celebration pulse damage to all enemies
          for (const e of this.run.enemies) e.hp -= 60 * Math.max(1, this.run.wave * 0.4);
        }
      }
    }

    this.run.activeSynergies = active;
    this.run.synergyLinks = links;
  }

  // --- Harvest Fever (Spec 2.4) ---
  triggerFever() {
    if (!this.run || this.run.ended || this.run.feverGauge < 100 || this.run.feverTimer > 0) return false;
    this.run.feverGauge = 0;
    this.run.feverTimer = 3.0;
    this.run.feverTickAccum = 0;
    this.sfx.fever();
    this.emit('fever_started');
    return true;
  }

  // --- Wave Spawning & Early Call ---
  callNextWaveEarly() {
    if (!this.run || this.run.waveActive || this.run.ended || this.run.pendingCards) return;
    if (!this.run.endless && this.run.wave >= this.run.maxWaves) return;
    this.run.sun += Math.max(2, Math.floor(SUN.perWave * 0.1 + 3));
    this.run.prepTimer = 0;
    this.sfx.summon();
  }

  continueEndless() {
    if (!this.run || this.run.ended !== 'win') return;
    this.run.endless = true;
    this.run.ended = null;
    this.run.prepTimer = 1.5;
    this.run.waveActive = false;
    this.run.freshness = Math.min(this.run.maxFreshness, this.run.freshness + 15);
    this.sfx.fever();
    this.emit('endless_started');
  }

  _startNextWave() {
    const r = this.run;
    r.wave += 1;
    const def = getWaveDef(r.wave, r.branch.hpMult);
    r.waveActive = true;
    r.spawnQueue = [];
    r.spawnTimer = 0;

    // Alba perk: wave-start auto summon chance
    const albaChance = (this.meta.perks.alba || 0) * 0.20;
    if (albaChance > 0 && Math.random() < albaChance) {
      this.summonUnit(true);
    }

    // Tropical Shield synergy: heal +3 freshness every 3 waves
    if (r.wave % 3 === 0 && r.activeSynergies.some((s) => s.id === 'tropical_shield')) {
      r.freshness = Math.min(r.maxFreshness, r.freshness + 3);
    }

    if (def.boss) {
      this.sfx.boss();
      this.emit('boss_warning', def.boss);
    }

    for (let i = 0; i < def.count; i++) {
      const pathIdx = i % r.pathMeta.length;
      r.spawnQueue.push({
        type: def.boss ? def.boss.id : def.type,
        isBoss: !!def.boss,
        bossDef: def.boss,
        hp: def.hp,
        speed: def.speed,
        armor: def.armor,
        leak: def.leak,
        pathIdx,
      });
    }
    this.emit('wave_started', { wave: r.wave, boss: def.boss });
  }

  _posOnPath(pathIdx, dist) {
    const pm = this.run.pathMeta[pathIdx] || this.run.pathMeta[0];
    if (dist <= 0) return { x: pm.pts[0][0], y: pm.pts[0][1], frac: 0 };
    if (dist >= pm.total) {
      const last = pm.pts[pm.pts.length - 1];
      return { x: last[0], y: last[1], frac: 1 };
    }
    for (const seg of pm.segs) {
      if (dist <= seg.start + seg.len) {
        const t = seg.len > 0 ? (dist - seg.start) / seg.len : 0;
        return {
          x: seg.x1 + (seg.x2 - seg.x1) * t,
          y: seg.y1 + (seg.y2 - seg.y1) * t,
          frac: dist / pm.total,
        };
      }
    }
    const last = pm.pts[pm.pts.length - 1];
    return { x: last[0], y: last[1], frac: 1 };
  }

  // --- Roguelite Card 3-Pick (every 5 waves) ---
  _offerCards() {
    const atk = CARDS.filter((c) => c.type === 'atk');
    const eco = CARDS.filter((c) => c.type === 'eco');
    const def = CARDS.filter((c) => c.type === 'def');
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    this.run.pendingCards = [pick(atk), pick(eco), pick(def)];
    this.emit('cards_offered', this.run.pendingCards);
  }

  chooseCard(cardId) {
    if (!this.run || !this.run.pendingCards) return;
    const c = CARDS.find((x) => x.id === cardId);
    if (!c) return;
    const m = this.run.cardMods;
    let freeGiftKey = null;
    let freeGiftSlot = -1;
    if (c.id === 'atk8') m.atkPct += c.v;
    else if (c.id === 'spd6') m.spdPct += c.v;
    else if (c.id === 'range') m.rangeAdd += c.v;
    else if (c.id === 'sun4') m.sunRateAdd += c.v;
    else if (c.id === 'fresh15') this.run.freshness += c.v;
    else if (c.id === 'slow5') m.enemySlowPct += c.v;
    else if (c.id === 'tip20') m.coinPct += c.v;
    else if (c.id === 'merge6') m.mergeSun += c.v;
    else if (c.id === 'cost1') m.costDelta += c.v;
    else if (c.id === 'slot2') m.extraSlots += c.v;
    else if (c.id === 'fever40') this.run.feverGauge = Math.min(100, this.run.feverGauge + c.v);
    else if (c.id === 'freeT3') {
      const slot = this._findEmptySlot();
      if (slot !== -1) {
        freeGiftKey = this._pickWeightedDeckRabbit();
        freeGiftSlot = slot;
        this._placeNewUnit(slot, freeGiftKey, 3);
      }
    }
    this.run.pendingCards = null;
    this.sfx.cardPick();
    this._recomputeSynergies();
    this.emit('cards_closed');
    if (freeGiftKey !== null) this._revealSummon(freeGiftSlot, freeGiftKey, 3, { fromCard: true });
  }

  // --- Revive on Defeat (Core Monetization Hook) ---
  reviveRun() {
    if (!this.run || this.run.ended !== 'lose' || this.run.revivedOnce) return;
    this.run.revivedOnce = true;
    this.run.ended = null;
    this.run.freshness = Math.max(30, Math.floor(this.run.maxFreshness * 0.35));
    this.run.enemies = [];
    this.run.spawnQueue = [];
    this.run.waveActive = false;
    this.run.wave = Math.max(0, this.run.wave - 1);
    this.run.prepTimer = 2.0;
    this.sfx.fever();
    this.emit('run_revived');
  }

  // --- Unit Combat Stats Calculation ---
  getUnitStats(u, slotIdx) {
    const cls = CLASSES[u.cls];
    const gr = GRADES[u.grade] || GRADES.common;
    const ti = TIERS[u.tier] || TIERS[1];
    const lv = this.meta.rabbitLv[u.key] || 1;
    const syns = this.run.activeSynergies;

    let synDmg = 1;
    let synSpd = 0;
    let splashAdd = 0;
    let critAdd = 0;
    if (syns.some((s) => s.id === 'fruit_punch') && ['watermelon', 'strawberry', 'lemon'].includes(u.key)) {
      synSpd += 0.15;
      if (u.key === 'watermelon') splashAdd += 0.4;
    }
    if (syns.some((s) => s.id === 'berry_latte')) critAdd += 0.10;
    if (syns.some((s) => s.id === 'family_rush')) synDmg *= 1.12;
    if (syns.some((s) => s.id === 'twin_mystic') && u.tier === 4) synSpd += 0.30;

    // C5 Cheer aura from adjacent support rabbits
    const [ux, uy] = this.run.branch.slots[slotIdx];
    let cheerDmg = 1;
    let cheerSpd = 0;
    for (let i = 0; i < this.getMaxSlots(); i++) {
      const other = this.run.field[i];
      if (!other || other.cls !== 'C5' || other.sub !== 'cheer') continue;
      const [ox, oy] = this.run.branch.slots[i];
      if (Math.hypot(ux - ox, uy - oy) <= 1.6 * CELL) {
        const mult = other.tier === 4 ? 2 : 1;
        cheerDmg += 0.08 * mult;
        cheerSpd += 0.06 * mult;
      }
    }

    const dmg =
      cls.dmg *
      gr.mult *
      ti.dmg *
      (1 + (lv - 1) * 0.04) *
      (1 + this.run.cardMods.atkPct) *
      synDmg *
      cheerDmg;

    const feverSpd = this.run.feverTimer > 0 ? 2 : 1;
    const totalSpdMult = (1 + this.run.cardMods.spdPct + synSpd + cheerSpd) * feverSpd;
    const interval = Math.max(0.14, cls.interval / totalSpdMult);
    const rangePx = (cls.range + ti.rangeBonus + this.run.cardMods.rangeAdd) * CELL;
    const splashPx = cls.splash ? (cls.splash + splashAdd + (u.tier === 4 ? 1.2 : 0)) * CELL : 0;

    return {
      dmg,
      interval,
      rangePx,
      splashPx,
      crit: (cls.crit || 0) + critAdd + (u.cls === 'C2' && u.tier === 4 ? 0.10 : 0),
    };
  }

  // --- Main 30Hz Simulation Update ---
  update(rawDt) {
    const r = this.run;
    if (!r || r.paused || r.ended || r.pendingCards) return;
    const dt = Math.min(rawDt, 0.05) * r.speed;

    // 1. Passive Sun Income (+ C2 cafe popularity bonus)
    let c2Count = 0;
    let unitCount = 0;
    for (let i = 0; i < this.getMaxSlots(); i++) {
      const u = r.field[i];
      if (!u) continue;
      unitCount++;
      if (u.cls === 'C2') c2Count++;
      if (u.spawnAnim > 0) u.spawnAnim = Math.max(0, u.spawnAnim - dt * 4);
      if (u.stunTimer > 0) u.stunTimer = Math.max(0, u.stunTimer - dt);
      if (u.revealTimer > 0) u.revealTimer = Math.max(0, u.revealTimer - dt);
      // C5 Harvest Sun generation
      if (u.cls === 'C5' && u.sub === 'harvest') {
        u.supportCd -= dt;
        if (u.supportCd <= 0) {
          u.supportCd = 8.0;
          r.sun += u.tier === 4 ? 10 : 5;
        }
      }
    }
    const sunRate = (SUN.rate + r.cardMods.sunRateAdd) * (1 + c2Count * 0.015);
    r.sun += sunRate * dt;

    // 2. Harvest Fever active effect (Spec 2.4: 55 * unitCount/sec armor-ignoring)
    if (r.feverTimer > 0) {
      r.feverTimer = Math.max(0, r.feverTimer - dt);
      r.feverTickAccum += dt;
      if (r.feverTickAccum >= 0.25) {
        r.feverTickAccum -= 0.25;
        const tickDmg = 55 * Math.max(1, unitCount) * 0.25 * r.branch.hpMult;
        for (const e of r.enemies) {
          e.hp -= tickDmg;
          e.flash = 0.1;
        }
      }
    }

    // 3. Wave Prep & Spawning
    if (!r.waveActive) {
      r.prepTimer -= dt;
      if (r.prepTimer <= 0 && (r.endless || r.wave < r.maxWaves)) {
        this._startNextWave();
      }
    } else if (r.spawnQueue.length > 0) {
      r.spawnTimer -= dt;
      if (r.spawnTimer <= 0) {
        const next = r.spawnQueue.shift();
        const def = next.isBoss ? next.bossDef : ENEMIES[next.type];
        const pos = this._posOnPath(next.pathIdx, 0);
        r.enemies.push({
          id: r.nextId++,
          type: next.type,
          isBoss: next.isBoss,
          img: def.img,
          size: def.size,
          hp: next.hp,
          maxHp: next.hp,
          speed: next.speed,
          armor: next.armor,
          leak: next.leak,
          pathIdx: next.pathIdx,
          dist: 0,
          x: pos.x,
          y: pos.y,
          slowTimer: 0,
          slowAmt: 0,
          stunTimer: 0,
          dotStacks: 0,
          dotTimer: 0,
          dotDmg: 0,
          shieldTimer: 0,
          bossCd: 6.0,
          flash: 0,
          split: def.split || 0,
        });
        r.spawnTimer = next.isBoss ? 1.8 : 0.72;
      }
    }

    // 4. Update Enemies
    const basePxSpeed = 130;
    for (let i = r.enemies.length - 1; i >= 0; i--) {
      const e = r.enemies[i];
      if (e.flash > 0) e.flash = Math.max(0, e.flash - dt);

      // Boss Special Patterns
      if (e.isBoss) {
        e.bossCd -= dt;
        if (e.shieldTimer > 0) e.shieldTimer = Math.max(0, e.shieldTimer - dt);
        if (e.bossCd <= 0) {
          if (e.type === 'lemon_king') {
            e.bossCd = 8.0;
            // Sour pulse: stun units within 2 tiles for 2s
            for (let s = 0; s < this.getMaxSlots(); s++) {
              const u = r.field[s];
              if (!u) continue;
              const [ux, uy] = r.branch.slots[s];
              if (Math.hypot(ux - e.x, uy - e.y) <= 2 * CELL) u.stunTimer = 2.0;
            }
            r.effects.push({ type: 'ring', x: e.x, y: e.y, life: 0.45, maxLife: 0.45, r: 220, color: '#FFD166' });
          } else if (e.type === 'sour_queen') {
            e.bossCd = 11.0;
            e.shieldTimer = 6.0;
          }
        }
      }

      // Poison DoT (armor ignoring!)
      if (e.dotTimer > 0 && e.dotStacks > 0) {
        e.dotTimer -= dt;
        e.hp -= e.dotDmg * e.dotStacks * dt;
        if (e.dotTimer <= 0) e.dotStacks = 0;
      }

      if (e.hp <= 0) {
        this._handleEnemyDeath(e);
        r.enemies.splice(i, 1);
        continue;
      }

      // Movement
      if (e.stunTimer > 0) {
        e.stunTimer -= dt;
      } else {
        let spdMult = e.speed * (1 - r.cardMods.enemySlowPct);
        if (e.slowTimer > 0) {
          e.slowTimer -= dt;
          const slowResist = e.type === 'sour_queen' ? 0.5 : 1.0;
          spdMult *= Math.max(0.35, 1 - e.slowAmt * slowResist);
        }
        // Branch gimmicks (sand -15%, ice +20%)
        const curPos = this._posOnPath(e.pathIdx, e.dist);
        if (r.branch.gimmick === 'sand' && curPos.frac >= 0.3 && curPos.frac <= 0.6) spdMult *= 0.85;
        if (r.branch.gimmick === 'ice' && curPos.frac >= 0.35 && curPos.frac <= 0.6) spdMult *= 1.20;

        e.dist += basePxSpeed * spdMult * dt;
        const pos = this._posOnPath(e.pathIdx, e.dist);
        e.x = pos.x;
        e.y = pos.y;

        if (pos.frac >= 1) {
          r.freshness = Math.max(0, r.freshness - e.leak);
          r.enemies.splice(i, 1);
          this.sfx.baseHit();
          if (r.freshness <= 0) {
            this._finishRun('lose');
            return;
          }
        }
      }
    }

    // 5. Unit Attacks
    for (let s = 0; s < this.getMaxSlots(); s++) {
      const u = r.field[s];
      if (!u || u.stunTimer > 0) continue;
      u.cd -= dt;
      if (u.cd > 0) continue;

      const stats = this.getUnitStats(u, s);
      const [ux, uy] = r.branch.slots[s];

      // Smart target selection: bosses first for T3+, else furthest along path
      let target = null;
      let bestScore = -1;
      for (const e of r.enemies) {
        if (Math.hypot(e.x - ux, e.y - uy) <= stats.rangePx) {
          const score = e.dist + (u.tier >= 3 && e.isBoss ? 5000 : 0);
          if (score > bestScore) { bestScore = score; target = e; }
        }
      }
      if (!target) continue;

      u.cd = stats.interval;
      u.shotCount += 1;
      const cls = CLASSES[u.cls];
      const shots = u.cls === 'C2' && u.tier === 4 ? 3 : 1;
      for (let k = 0; k < shots; k++) {
        r.projectiles.push({
          x: ux,
          y: uy,
          tx: target.x,
          ty: target.y,
          targetId: target.id,
          speed: 780,
          dmg: stats.dmg,
          crit: Math.random() < stats.crit,
          cls: u.cls,
          unitKey: u.key,
          tier: u.tier,
          splashPx: stats.splashPx,
          color: cls.projColor,
          size: cls.projSize + u.tier * 1.5,
          shotCount: u.shotCount,
        });
      }
    }

    // 6. Update Projectiles
    for (let i = r.projectiles.length - 1; i >= 0; i--) {
      const p = r.projectiles[i];
      const target = r.enemies.find((e) => e.id === p.targetId);
      if (target) { p.tx = target.x; p.ty = target.y; }
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.hypot(dx, dy);
      if (dist <= p.speed * dt + 14) {
        this._resolveHit(p, target);
        r.projectiles.splice(i, 1);
      } else {
        p.x += (dx / dist) * p.speed * dt;
        p.y += (dy / dist) * p.speed * dt;
      }
    }

    // 7. Update Visual Effects
    for (let i = r.effects.length - 1; i >= 0; i--) {
      const fx = r.effects[i];
      fx.life -= dt;
      if (fx.type === 'confetti' || fx.type === 'gradeSpark') {
        fx.x += fx.vx * dt;
        fx.y += fx.vy * dt;
        fx.vy += 420 * dt;
        fx.rot += fx.vrot * dt;
      }
      if (fx.life <= 0) r.effects.splice(i, 1);
    }

    // 8. Check Wave Clear
    if (r.waveActive && r.spawnQueue.length === 0 && r.enemies.length === 0) {
      r.waveActive = false;
      const coinBonus = 1 + r.cardMods.coinPct + (r.activeSynergies.some((s) => s.id === 'golden_pine') ? 0.25 : 0);
      const waveCoins = Math.floor((15 + r.wave * 8) * r.branch.hpMult * coinBonus);
      const waveSun = SUN.perWave + (r.activeSynergies.some((s) => s.id === 'golden_pine') ? 4 : 0);
      r.sun += waveSun;
      r.coinsEarned += waveCoins;
      this.meta.coins += waveCoins;
      this.meta.totalCoins += waveCoins;

      const feverMult = 1 + (this.meta.perks.espresso || 0) * 0.10;
      r.feverGauge = Math.min(100, r.feverGauge + 10 * feverMult);

      const rewardMult = r.branch.rewardMult || 1;
      const bonusCoins = Math.floor(waveCoins * (rewardMult - 1));
      if (bonusCoins > 0) {
        r.coinsEarned += bonusCoins;
        this.meta.coins += bonusCoins;
        this.meta.totalCoins += bonusCoins;
      }

      r.score += Math.floor((120 + r.wave * 40) * rewardMult);
      this.meta.stats.bestScore = Math.max(this.meta.stats.bestScore || 0, r.score);
      // High-score Lucky Bonus & Fanfare!
      const perfect = r.freshness >= r.maxFreshness;
      if (r.wave % 5 === 0 || (perfect && Math.random() < 0.28) || Math.random() < 0.16) {
        const mult = r.wave % 10 === 0 ? 5 : (Math.random() < 0.3 ? 4 : 2);
        this._triggerLuckyFanfare('wave', mult);
      }

      // Update branch cleared waves & save
      const bMeta = this.meta.branches[r.branchId];
      if (bMeta) {
        bMeta.clearedWaves = Math.max(bMeta.clearedWaves, Math.min(30, r.wave));
        if (r.endless) bMeta.bestEndless = Math.max(bMeta.bestEndless || 0, r.wave);
      }
      if (r.wave > (this.meta.stats.bestWave || 0)) this.meta.stats.bestWave = r.wave;
      this.save();

      if (!r.endless && r.wave >= r.maxWaves) {
        this._finishRun('win');
      } else {
        r.prepTimer = BASE.prepSec;
        if (r.wave % 5 === 0) this._offerCards();
      }
    }
  }

  _resolveHit(p, target) {
    const r = this.run;
    const cls = CLASSES[p.cls];
    const dmgBase = p.crit ? p.dmg * 2 : p.dmg;

    const hitOne = (e, mult = 1) => {
      const shieldMult = e.shieldTimer > 0 && !cls.ignoreArmor ? 0.5 : 1.0;
      const armorMult = cls.ignoreArmor ? 1.0 : 1 - e.armor;
      const synAmp = e.slowTimer > 0 && r.activeSynergies.some((s) => s.id === 'citrus_sparkle') ? 1.1 : 1.0;
      const dealt = dmgBase * mult * shieldMult * armorMult * synAmp;
      e.hp -= dealt;
      e.flash = 0.08;
      r.dmgByKey[p.unitKey] = (r.dmgByKey[p.unitKey] || 0) + dealt;

      if (e.isBoss) {
        const feverMult = 1 + (this.meta.perks.espresso || 0) * 0.10;
        r.feverGauge = Math.min(100, r.feverGauge + (dealt / 100) * feverMult);
      }
    };

    if (target) {
      hitOne(target, 1);
      // C3 Slow + Stun
      if (p.cls === 'C3') {
        const slowAdd = r.activeSynergies.some((s) => s.id === 'citrus_sparkle') ? 0.5 : 0;
        target.slowAmt = p.tier === 4 ? 0.45 : cls.slow;
        target.slowTimer = cls.slowDur + slowAdd;
        if ((p.tier >= 3 && Math.random() < 0.08) || (p.tier === 4 && p.shotCount % 5 === 0)) {
          target.stunTimer = p.tier === 4 ? 1.2 : 0.6;
        }
      }
      // C4 Poison Stack + T4 Burst
      if (p.cls === 'C4') {
        const maxStack = r.activeSynergies.some((s) => s.id === 'berry_party') ? 5 : cls.dotStack;
        target.dotStacks = Math.min(maxStack, target.dotStacks + 1);
        target.dotDmg = cls.dot * TIERS[p.tier].dmg;
        target.dotTimer = cls.dotDur;
        if (target.dotStacks >= 3 && p.tier === 4) {
          for (const other of r.enemies) {
            if (Math.hypot(other.x - target.x, other.y - target.y) <= 1.5 * CELL) {
              other.hp -= 30 * p.tier;
            }
          }
          r.effects.push({ type: 'juice', x: target.x, y: target.y, life: 0.3, maxLife: 0.3, r: 72 });
        }
      }
    }

    // C1 Splash
    if (p.splashPx > 0) {
      const splashMult = p.tier === 4 ? 1.0 : 0.6;
      for (const e of r.enemies) {
        if (target && e.id === target.id) continue;
        if (Math.hypot(e.x - p.tx, e.y - p.ty) <= p.splashPx) hitOne(e, splashMult);
      }
      r.effects.push({ type: 'juice', x: p.tx, y: p.ty, life: 0.25, maxLife: 0.25, r: 64 });
    }
  }

  _handleEnemyDeath(e) {
    const r = this.run;
    r.kills += 1;
    const sunBonus = r.activeSynergies.some((s) => s.id === 'kiwi_green') ? 1 : 0;
    r.sun += SUN.perKill + sunBonus;
    const feverMult = 1 + (this.meta.perks.espresso || 0) * 0.10;
    r.feverGauge = Math.min(100, r.feverGauge + 2 * feverMult);
    r.effects.push({ type: 'puff', x: e.x, y: e.y, life: 0.28, maxLife: 0.28, r: 54 });
    r.effects.push({ type: 'float', x: e.x, y: e.y - 16, life: 0.65, maxLife: 0.65, text: `+${SUN.perKill + sunBonus}☀️`, color: '#F59E0B' });
    if (e.isBoss) {
      this._triggerLuckyFanfare('boss', 4);
    }
    this.sfx.kill();

    // Split mechanic (Mold Blob / Mold Jelly Boss)
    if (e.split > 0) {
      for (let k = 0; k < e.split; k++) {
        const subDist = Math.max(0, e.dist - k * 24);
        const pos = this._posOnPath(e.pathIdx, subDist);
        r.enemies.push({
          id: r.nextId++,
          type: 'sour_drop',
          isBoss: false,
          img: ENEMIES.sour_drop.img,
          size: 38,
          hp: Math.max(20, e.maxHp * 0.22),
          maxHp: Math.max(20, e.maxHp * 0.22),
          speed: 1.05,
          armor: 0,
          leak: 3,
          pathIdx: e.pathIdx,
          dist: subDist,
          x: pos.x,
          y: pos.y,
          slowTimer: 0,
          slowAmt: 0,
          stunTimer: 0,
          dotStacks: 0,
          dotTimer: 0,
          dotDmg: 0,
          shieldTimer: 0,
          bossCd: 0,
          flash: 0,
          split: 0,
        });
      }
    }
  }

  _triggerLuckyFanfare(reason = 'wave', mult = 3) {
    const r = this.run;
    if (!r) return;
    const rewardMult = r.branch.rewardMult || 1;
    const bonusCoins = Math.floor((25 + Math.max(1, r.wave) * 12) * mult * rewardMult);
    const bonusScore = Math.floor((300 + Math.max(1, r.wave) * 120) * mult * rewardMult);
    r.coinsEarned += bonusCoins;
    r.score += bonusScore;
    r.sun += 8;
    this.meta.coins += bonusCoins;
    this.meta.totalCoins += bonusCoins;
    this.meta.stats.bestScore = Math.max(this.meta.stats.bestScore || 0, r.score);

    const colors = ['#FF5E8A', '#F5B82E', '#38BDF8', '#34D399', '#A855F7', '#FB923C'];
    for (let i = 0; i < 34; i++) {
      r.effects.push({
        type: 'confetti',
        x: 120 + Math.random() * 840,
        y: 80 + Math.random() * 220,
        vx: (Math.random() - 0.5) * 280,
        vy: -140 - Math.random() * 220,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 11,
        color: colors[i % colors.length],
        size: 10 + Math.random() * 10,
        life: 1.6 + Math.random() * 0.7,
        maxLife: 2.3,
      });
    }
    this.sfx.fanfare();
    this.emit('lucky_fanfare', { reason, mult, bonusCoins, bonusScore });
  }

  _finishRun(outcome) {
    const r = this.run;
    r.ended = outcome;
    this.meta.stats.runs = (this.meta.stats.runs || 0) + 1;
    const rewardMult = r.branch.rewardMult || 1;
    const seedReward = outcome === 'win' ? Math.floor((120 + r.branchId * 80) * rewardMult) : Math.floor(r.wave * 2.5 * rewardMult);
    r.seedsEarned += seedReward;
    this.meta.seeds += seedReward;

    if (outcome === 'win') {
      this.meta.stats.wins = (this.meta.stats.wins || 0) + 1;
      const curB = this.meta.branches[r.branchId];
      if (curB) {
        curB.maxMode = Math.min(DIFFICULTIES.length - 1, Math.max(curB.maxMode || 0, (r.modeId || 0) + 1));
      }
      const nextB = this.meta.branches[r.branchId + 1];
      if (nextB && !nextB.unlocked) nextB.unlocked = true;
      this.sfx.win();
    } else {
      this.sfx.lose();
    }
    this.save();
    this.emit('run_ended', { outcome, seedReward });
  }

  // --- Meta Upgrades (Deck, Rabbit Level, Unlock Rabbit, Perks) ---
  getRabbitUpgradeCost(key) {
    const lv = this.meta.rabbitLv[key] || 1;
    return Math.floor(60 * Math.pow(1.25, lv - 1));
  }

  upgradeRabbit(key) {
    const lv = this.meta.rabbitLv[key] || 1;
    if (lv >= 30) return false;
    const cost = this.getRabbitUpgradeCost(key);
    if (this.meta.coins < cost) return false;
    this.meta.coins -= cost;
    this.meta.rabbitLv[key] = lv + 1;
    this.sfx.merge(2);
    this.save();
    this.emit('meta_changed');
    return true;
  }

  unlockRabbit(key) {
    const def = RABBIT_MAP[key];
    if (!def || this.meta.unlockedRabbits.includes(key)) return false;
    const cost = GRADES[def.grade]?.unlockSeeds || 80;
    if (this.meta.seeds < cost) return false;
    this.meta.seeds -= cost;
    this.meta.unlockedRabbits.push(key);
    this.meta.rabbitLv[key] = 1;
    this.sfx.win();
    this.save();
    this.emit('meta_changed');
    return true;
  }

  toggleDeckRabbit(key) {
    if (!this.meta.unlockedRabbits.includes(key)) return false;
    const idx = this.meta.deck.indexOf(key);
    if (idx >= 0) {
      if (this.meta.deck.length <= 1) return false;
      this.meta.deck.splice(idx, 1);
    } else {
      if (this.meta.deck.length >= 6) this.meta.deck.shift();
      this.meta.deck.push(key);
    }
    this.sfx.swap();
    this.save();
    this.emit('meta_changed');
    return true;
  }

  upgradePerk(perkId) {
    const p = PERKS.find((x) => x.id === perkId);
    if (!p) return false;
    const lv = this.meta.perks[perkId] || 0;
    if (lv >= p.max) return false;
    const cost = Math.floor(p.cost * Math.pow(1.45, lv));
    if (this.meta.coins < cost) return false;
    this.meta.coins -= cost;
    this.meta.perks[perkId] = lv + 1;
    this.sfx.cardPick();
    this.save();
    this.emit('meta_changed');
    return true;
  }
}
