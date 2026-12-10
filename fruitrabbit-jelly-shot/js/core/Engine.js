// FruitRabbit Jelly Shot — Complete Core Engine, Meta Progression, 100 Stages & Persistence
import { C, UPGRADES, JUICE_SHOPS } from '../data/constants.js';
import { FRUITS, FRUIT_MAP } from '../data/fruits.js';
import { FAMILIES, sparkColor } from '../data/families.js';
import { OBSTACLES, OBS_TEMPLATES } from '../data/obstacles.js';
import { RECIPES, recipeKey } from '../data/recipes.js';
import { STAGES, STAGE_MAP, BRANCHES, buildDailyBossStage } from '../data/stages.js';
import { detectBrowserLang, getT } from '../data/i18n.js';
import { stepPhysics } from './Physics.js';
import { castAim } from './Aim.js';

const SAVE_KEY = 'fruitrabbit.jellyshot.save.v1';

export class JellyEngine {
  constructor(sfx) {
    this.sfx = sfx;
    this.listeners = new Set();
    this.save = this._defaultSave();
    this._load();
    this.state = null;
    this._resetPlayState(STAGE_MAP['1-1']);
  }

  _defaultSave() {
    const unlocked = FRUITS.filter((f) => f.starter).map((f) => f.file);
    return {
      version: 1,
      lastSeen: Date.now(),
      lastCollect: Date.now(),
      coins: 220,
      totalCoins: 220,
      gems: 15,
      progress: { branch: 1, stage: 1, cleared: [], stars: {} },
      unlocked,
      codex: Object.fromEntries(unlocked.map((f) => [f, { seen: true, lv3: false }])),
      recipeCount: {},
      upg: { rest: 1, power: 1, spark: 1, pocket: 1 },
      shop: { owned: [1], lv: { '1': 1 } },
      attendance: { streak: 0, lastDate: '' },
      featuredDoneDate: '',
      dailyBossDoneDate: '',
      stats: { runs: 0, wins: 0, perfect: 0, bestEndless: 0, pockets: 0, merges: 0 },
      settings: { lang: detectBrowserLang(), langChosen: false, sound: true, haptic: true },
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(evt, payload = null) {
    for (const fn of this.listeners) fn(evt, payload);
  }

  _load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const d = JSON.parse(raw);
      if (d && typeof d === 'object') {
        const def = this._defaultSave();
        this.save = {
          ...def,
          ...d,
          progress: { ...def.progress, ...(d.progress || {}) },
          codex: { ...def.codex, ...(d.codex || {}) },
          recipeCount: { ...(d.recipeCount || {}) },
          upg: { ...def.upg, ...(d.upg || {}) },
          shop: { ...def.shop, ...(d.shop || {}) },
          attendance: { ...def.attendance, ...(d.attendance || {}) },
          stats: { ...def.stats, ...(d.stats || {}) },
          settings: { ...def.settings, ...(d.settings || {}) },
        };
        if (!this.save.settings.langChosen) this.save.settings.lang = detectBrowserLang();
        this.sfx.enabled = this.save.settings.sound !== false;
        this.sfx.hapticsEnabled = this.save.settings.haptic !== false;
      }
    } catch {}
  }

  persist() {
    try {
      this.save.lastSeen = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    } catch {}
  }

  resetAllSave() {
    localStorage.removeItem(SAVE_KEY);
    this.save = this._defaultSave();
    this.persist();
    this.emit('full_refresh');
  }

  t(k) { return getT(this.save.settings.lang || 'ko', k); }
  isKo() { return (this.save.settings.lang || 'ko') === 'ko'; }
  getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  // --- Permanent Upgrades + Recipes + Collection Bonuses ---
  recipeEffects() {
    const eff = { pocketR: 0, sparkR: 0, speed: 0, magnetR: 0, splitExtra: 0, knock: 0, mixGain: 0, spin: 0, coinPct: 0, comboSec: 0, obsDmg: 0, scorePct: 0 };
    for (const r of RECIPES) {
      const cnt = this.save.recipeCount[recipeKey(r.a, r.b)] || 0;
      if (cnt >= r.need) {
        for (const [k, v] of Object.entries(r.effect)) eff[k] = (eff[k] || 0) + v;
      }
    }
    return eff;
  }

  getRestWall() {
    return UPGRADES.rest.base + (this.save.upg.rest - 1) * UPGRADES.rest.per;
  }

  getMaxSpeed() {
    return UPGRADES.power.base + (this.save.upg.power - 1) * UPGRADES.power.per + (this.recipeEffects().speed || 0);
  }

  getSparkMult() {
    return (UPGRADES.spark.base + (this.save.upg.spark - 1) * UPGRADES.spark.per) * (1 + (this.recipeEffects().sparkR || 0));
  }

  getPocketRadius() {
    const upgMul = UPGRADES.pocket.base + (this.save.upg.pocket - 1) * UPGRADES.pocket.per;
    const recMul = 1 + (this.recipeEffects().pocketR || 0);
    const rushMul = this.state?.rushTimer > 0 ? 1.35 : 1.0;
    return C.POCKET_R * upgMul * recMul * rushMul;
  }

  // --- Stage Setup & State Machine ---
  startStage(stageId) {
    const st = STAGE_MAP[stageId] || STAGES[0];
    this._resetPlayState(st);
    this.emit('stage_started');
  }

  startDailyBoss() {
    const st = buildDailyBossStage(this.getTodayKey());
    this._resetPlayState(st);
    this.emit('stage_started');
  }

  startEndless() {
    const deckPool = this.save.unlocked.length >= 6 ? this.save.unlocked.slice(-6) : this.save.unlocked;
    const st = {
      id: 'endless-1',
      isEndless: true,
      endlessRound: 1,
      branch: 10,
      stage: 1,
      obstacles: 5,
      layout: 4,
      shots: 12,
      orders: [
        { fruit: deckPool[0], lv: 2, qty: 1 },
        { fruit: deckPool[1 % deckPool.length], lv: 1, qty: 2 },
      ],
      deck: Array.from({ length: 12 }, (_, i) => deckPool[i % deckPool.length]),
    };
    this._resetPlayState(st);
    this.emit('stage_started');
  }

  _resetPlayState(st) {
    const tpl = OBS_TEMPLATES[st.layout] || [];
    const obstacles = tpl.slice(0, st.obstacles).map((o, idx) => {
      const def = OBSTACLES[o.type];
      return {
        uid: idx + 1,
        type: o.type,
        x: o.x,
        y: o.y,
        x1: o.x1 || o.x,
        x2: o.x2 || o.x,
        dir: 1,
        r: def.r,
        hp: def.hp,
        maxHp: def.hp,
        rest: def.rest,
        slowMul: def.slowMul || 0,
        dead: false,
      };
    });

    const orders = st.orders.map((o, idx) => ({
      idx,
      fruit: o.fruit,
      lv: o.lv,
      qty: o.qty,
      done: 0,
    }));

    const deck = [...st.deck];
    const tray = deck.splice(0, C.TRAY);

    this.state = {
      stage: st,
      screen: 'play',
      phase: 'IDLE', // 'IDLE' | 'LOADED' | 'PULLING' | 'FLYING' | 'CLEAR' | 'FAIL'
      nextUid: 100,
      balls: [],
      obstacles,
      puddles: [],
      effects: [],
      orders,
      deck,
      tray,
      selectedTrayIdx: null,
      loadedFruit: null,
      loadedFromFridge: false,
      fridge: [], // max 3
      shotsLeft: st.shots,
      rerolledOnce: false,
      mix: 0,
      rushTimer: 0,
      combo: 0,
      lastPocketAt: -99,
      score: 0,
      coinsEarned: 0,
      wrongPockets: 0,
      oneShotUsed: false,
      hitStopTimer: 0,
      simTime: 0,
      physAcc: 0,
      flyTime: 0,
      turbo: false,
      pullVec: null, // { x, y, dx, dy, len, t }
      aimPreview: null,
      pocketSwirl: [0, 0, 0, 0],
      slingSnap: 0,
    };

    // Auto-load first tray card so player can immediately pull & shoot!
    if (this.state.tray.length > 0) this.selectTrayCard(0, true);
  }

  selectTrayCard(idx, silent = false) {
    const s = this.state;
    if (!s || (s.phase !== 'IDLE' && s.phase !== 'LOADED')) return false;
    const fruit = s.tray[idx];
    if (!fruit) return false;
    s.selectedTrayIdx = idx;
    s.loadedFruit = fruit;
    s.loadedFromFridge = false;
    s.phase = 'LOADED';
    if (!silent) this.sfx.card();
    this.emit('hud_dirty');
    return true;
  }

  selectFridgeCard(idx) {
    const s = this.state;
    if (!s || (s.phase !== 'IDLE' && s.phase !== 'LOADED')) return false;
    const fruit = s.fridge[idx];
    if (!fruit) return false;
    s.fridge.splice(idx, 1);
    s.selectedTrayIdx = null;
    s.loadedFruit = fruit;
    s.loadedFromFridge = true;
    s.phase = 'LOADED';
    this.sfx.card();
    this.emit('hud_dirty');
    return true;
  }

  rerollTray() {
    const s = this.state;
    if (!s || (s.phase !== 'IDLE' && s.phase !== 'LOADED') || s.rerolledOnce || s.deck.length === 0) return false;
    s.rerolledOnce = true;
    // Put current tray cards back into deck, shuffle, deal 3
    s.deck.push(...s.tray);
    for (let i = s.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [s.deck[i], s.deck[j]] = [s.deck[j], s.deck[i]];
    }
    s.tray = s.deck.splice(0, C.TRAY);
    if (s.tray.length > 0) this.selectTrayCard(0, false);
    this.emit('hud_dirty');
    return true;
  }

  clearOldestLv1() {
    const s = this.state;
    const idx = s.balls.findIndex((b) => !b.dead && b.lv === 1);
    const targetIdx = idx !== -1 ? idx : s.balls.findIndex((b) => !b.dead);
    if (targetIdx === -1) return false;
    const [removed] = s.balls.splice(targetIdx, 1);
    this.save.coins += 15;
    this.save.totalCoins += 15;
    s.effects.push({ type: 'pop', x: removed.x, y: removed.y, color: '#F59E0B', life: 0.35, maxLife: 0.35 });
    this.sfx.breakObs();
    this.persist();
    this.emit('hud_dirty');
    return true;
  }

  // --- Aiming & Launching ---
  updatePull(pointerX, pointerY) {
    const s = this.state;
    if (!s || (s.phase !== 'LOADED' && s.phase !== 'PULLING') || !s.loadedFruit) return;

    const dx = C.LAUNCH.x - pointerX;
    const dy = C.LAUNCH.y - pointerY;
    const rawLen = Math.hypot(dx, dy);
    if (rawLen < 8) {
      s.phase = 'LOADED';
      s.pullVec = null;
      s.aimPreview = null;
      return;
    }

    s.phase = 'PULLING';
    const len = Math.min(C.MAX_PULL, rawLen);
    const ux = dx / rawLen;
    const uy = dy / rawLen;
    const t = len / C.MAX_PULL;
    s.pullVec = { x: C.LAUNCH.x - ux * len, y: C.LAUNCH.y - uy * len, dx: ux, dy: uy, len, t };
    this.sfx.stretch(t);

    const maxSp = this.getMaxSpeed();
    const speed = C.SPEED_MIN + (maxSp - C.SPEED_MIN) * Math.pow(t, 1.15);
    s.aimPreview = castAim({
      ox: C.LAUNCH.x,
      oy: C.LAUNCH.y,
      dx: ux,
      dy: uy,
      r: C.RADIUS[1],
      balls: s.balls,
      obstacles: s.obstacles,
      shooterFruit: s.loadedFruit,
      shooterLv: 1,
      maxBounces: 1,
      pocketRadius: this.getPocketRadius(),
    });
    s.pullVec.speed = speed;
  }

  releasePull() {
    const s = this.state;
    if (!s || s.phase !== 'PULLING' || !s.pullVec || !s.loadedFruit) {
      if (s && s.phase === 'PULLING') {
        s.phase = 'LOADED';
        s.pullVec = null;
        s.aimPreview = null;
      }
      return false;
    }

    if (s.balls.filter((b) => !b.dead).length >= C.CAPACITY) {
      this.emit('toast', 'toast_full');
      s.phase = 'LOADED';
      s.pullVec = null;
      s.aimPreview = null;
      return false;
    }

    const fruit = s.loadedFruit;
    const fDef = FRUIT_MAP[fruit] || FRUITS[0];
    const fam = FAMILIES[fDef.family];
    const pv = s.pullVec;
    const speed = pv.speed * (fam?.speedMul || 1);

    // Consume tray card (fridge shots do NOT cost a deck shot!)
    if (!s.loadedFromFridge) {
      if (s.selectedTrayIdx !== null) s.tray.splice(s.selectedTrayIdx, 1);
      if (s.deck.length > 0 && s.tray.length < C.TRAY) s.tray.push(s.deck.shift());
      s.shotsLeft = Math.max(0, s.shotsLeft - 1);
    }

    const ball = this.spawnBall({
      fruit,
      lv: 1,
      x: C.LAUNCH.x,
      y: C.LAUNCH.y,
      vx: pv.dx * speed,
      vy: pv.dy * speed,
      spin: fam?.spin ? (pv.dx >= 0 ? 1 : -1) * (1 + (this.recipeEffects().spin || 0)) : 0,
    });
    ball.squash = { d0: 0.28, ang: Math.atan2(pv.dy, pv.dx), t: 0 };

    s.loadedFruit = null;
    s.selectedTrayIdx = null;
    s.pullVec = null;
    s.aimPreview = null;
    s.phase = 'FLYING';
    s.flyTime = 0;
    s.turbo = false;
    s.slingSnap = 1.0;

    // Mark fruit as seen in Codex
    if (!this.save.codex[fruit]) this.save.codex[fruit] = { seen: true, lv3: false };
    else this.save.codex[fruit].seen = true;

    this.sfx.sling(pv.t);
    this.emit('hud_dirty');
    return true;
  }

  spawnBall({ fruit, lv = 1, x, y, vx = 0, vy = 0, spin = 0, isShard = false }) {
    const fDef = FRUIT_MAP[fruit] || FRUITS[0];
    const fam = FAMILIES[fDef.family];
    const r = isShard ? 14 : C.RADIUS[lv];
    const m = (isShard ? 0.35 : C.MASS[lv]) * (fam?.massMul || 1);
    const ball = {
      uid: this.state.nextUid++,
      fruit,
      lv,
      family: fDef.family,
      x, y, vx, vy, r, m,
      spin,
      isShard,
      squash: null,
      stoppedFor: 0,
      mergeLock: 0,
      splitLock: 0,
      lastSparkAt: -99,
      dead: false,
      state: 'moving',
      bounces: 0,
    };
    this.state.balls.push(ball);
    return ball;
  }

  // --- Collision & Scoring Callbacks ---
  onBallsMerged(a, b, nx, ny) {
    const s = this.state;
    const x = (a.x * a.m + b.x * b.m) / (a.m + b.m);
    const y = (a.y * a.m + b.y * b.m) / (a.m + b.m);
    const newLv = a.lv + 1;
    const vx = (a.vx * a.m + b.vx * b.m) / (a.m + b.m) + nx * C.MERGE_POP;
    const vy = (a.vy * a.m + b.vy * b.m) / (a.m + b.m) + ny * C.MERGE_POP;

    a.dead = true;
    b.dead = true;
    const out = this.spawnBall({ fruit: a.fruit, lv: newLv, x, y, vx, vy });
    out.mergeLock = s.simTime + 0.06;
    out.squash = { d0: 0.40, ang: Math.atan2(ny, nx), t: 0 };

    const coinMul = FRUIT_MAP[a.fruit]?.coinMul || 1;
    const gain = Math.round((newLv === 2 ? 12 : 36) * coinMul);
    this._addCoins(gain);
    s.score += newLv === 2 ? 60 : 270;
    this._addMix(newLv === 2 ? 6 : 10);
    s.hitStopTimer = newLv === 2 ? 0.12 : 0.18;
    this.save.stats.merges = (this.save.stats.merges || 0) + 1;

    if (newLv === 3 && this.save.codex[a.fruit]) {
      this.save.codex[a.fruit].lv3 = true;
    }

    s.effects.push({ type: 'merge', lv: newLv, x, y, life: 0.48, maxLife: 0.48 });
    this.emit('toast_raw', `✨ ${this.t('toast_merge')}${newLv}! +${gain}🪙`);
    if (newLv === 2) this.sfx.merge1(); else this.sfx.merge2();
  }

  onOneShotBlend(a, b) {
    const s = this.state;
    if (s.oneShotUsed) return;
    s.oneShotUsed = true;
    a.dead = true;
    b.dead = true;
    const ord = s.orders.find((o) => o.fruit === a.fruit && o.done < o.qty) || s.orders.find((o) => o.done < o.qty);
    if (ord) {
      ord.done = ord.qty;
      s.score += 500;
      this._addCoins(60);
    }
    s.hitStopTimer = 0.2;
    s.effects.push({ type: 'oneshot', x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, life: 0.65, maxLife: 0.65 });
    this.sfx.orderDone();
    this.emit('toast', 'toast_oneshot');
    this._checkStageComplete();
  }

  onSplitBall(b, nx, ny) {
    const s = this.state;
    b.splitLock = s.simTime + 0.35;
    const count = 2 + (this.recipeEffects().splitExtra || 0);
    for (let k = 0; k < count; k++) {
      const ang = Math.atan2(ny, nx) + (k - (count - 1) / 2) * 0.65;
      const sh = this.spawnBall({
        fruit: b.fruit,
        lv: b.lv,
        x: b.x + Math.cos(ang) * 18,
        y: b.y + Math.sin(ang) * 18,
        vx: Math.cos(ang) * 420,
        vy: Math.sin(ang) * 420,
        isShard: true,
      });
      sh.mergeLock = 99999;
    }
  }

  onJuiceSpark(a, b, x, y, vRel) {
    const s = this.state;
    if (s.simTime - a.lastSparkAt < 0.18 && s.simTime - b.lastSparkAt < 0.18) return;
    a.lastSparkAt = s.simTime;
    b.lastSparkAt = s.simTime;

    const famMul = (a.family === 'D' || b.family === 'D') ? 1.25 : 1.0;
    const R = Math.min(C.SPARK_RMAX, (C.SPARK_R0 + C.SPARK_RK * vRel) * famMul * this.getSparkMult());
    const dmg = 1 + ((a.family === 'D' || b.family === 'D') ? 1 : 0) + (this.recipeEffects().obsDmg || 0);

    // Damage nearby obstacles & push nearby balls
    for (const o of s.obstacles) {
      if (o.dead) continue;
      if (Math.hypot(o.x - x, o.y - y) <= R + o.r) this._damageObstacle(o, dmg);
    }
    for (const other of s.balls) {
      if (other.dead || other.uid === a.uid || other.uid === b.uid) continue;
      const dx = other.x - x;
      const dy = other.y - y;
      const d = Math.hypot(dx, dy);
      if (d > 1 && d < R) {
        const push = 180 * (1 - d / R);
        other.vx += (dx / d) * push;
        other.vy += (dy / d) * push;
      }
    }

    // Track 12 Mix Recipes!
    const rk = recipeKey(a.fruit, b.fruit);
    this.save.recipeCount[rk] = (this.save.recipeCount[rk] || 0) + 1;

    this._addCoins(3);
    this._addMix(4 + Math.min(8, Math.round(vRel / 120)));
    s.effects.push({ type: 'spark', x, y, r: R, color: sparkColor(a.family, b.family), life: 0.4, maxLife: 0.4 });
    this.sfx.spark();
  }

  onBallHitObstacle(b, o, impactSpeed) {
    const s = this.state;
    const def = OBSTACLES[o.type];
    if (o.type === 'bumper') {
      s.combo = Math.min(C.COMBO_MAX, Math.max(1, s.combo) + 0.5);
      this._addMix(2);
      s.effects.push({ type: 'pop', x: o.x, y: o.y, color: '#EC4899', life: 0.25, maxLife: 0.25 });
      this.sfx.bump(0.8);
      return;
    }
    if (def.breakV && impactSpeed >= def.breakV) {
      const dmg = (b.family === 'D' ? 2 : 1) + (this.recipeEffects().obsDmg || 0);
      this._damageObstacle(o, dmg);
    }
  }

  _damageObstacle(o, dmg) {
    if (o.dead || !isFinite(o.hp)) return;
    o.hp -= dmg;
    if (o.hp <= 0) {
      o.dead = true;
      const def = OBSTACLES[o.type];
      this._addCoins(def.coin || 20);
      this._addMix(def.mix || 6);
      if (o.type === 'ice') {
        this.state.puddles.push({ x: o.x, y: o.y, r: 70, life: 3.0, maxLife: 3.0 });
      }
      this.state.effects.push({ type: 'break', x: o.x, y: o.y, life: 0.35, maxLife: 0.35 });
      this.sfx.breakObs();
    } else {
      this.sfx.cushion(0.6);
    }
  }

  // Cushion impact dust (assets/fx/fx_squash_dust.webp)
  onCushionHit(b, nx, ny, vn) {
    const s = this.state;
    if (!s) return;
    if (s.simTime - (b.lastDustAt || -99) < 0.12) return;
    b.lastDustAt = s.simTime;
    s.effects.push({
      type: 'dust',
      x: b.x - nx * b.r * 0.85,
      y: b.y - ny * b.r * 0.85,
      nx, ny,
      life: 0.34,
      maxLife: 0.34,
    });
  }

  onBallPocketed(b, pocket) {
    const s = this.state;
    b.dead = true;
    s.pocketSwirl[pocket.id] = 0.45;
    this.save.stats.pockets = (this.save.stats.pockets || 0) + 1;

    // Match order (same fruit + same lv, not yet complete)
    const ord = s.orders.find((o) => o.fruit === b.fruit && o.lv === b.lv && o.done < o.qty);
    if (ord) {
      ord.done += 1;
      const winSec = C.COMBO_WINDOW + (this.recipeEffects().comboSec || 0);
      s.combo = (s.simTime - s.lastPocketAt <= winSec) ? Math.min(C.COMBO_MAX, s.combo + 0.5) : 1.0;
      s.lastPocketAt = s.simTime;

      const coinMul = FRUIT_MAP[b.fruit]?.coinMul || 1;
      const shardMul = b.isShard ? 0.3 : 1.0;
      const rushMul = s.rushTimer > 0 ? 2.0 : 1.0;
      const bankMul = b.bounces >= 3 ? 2.0 : b.bounces === 2 ? 1.5 : b.bounces === 1 ? 1.25 : 1.0;
      const scoreGain = Math.round(100 * b.lv * b.lv * (1 + (this.recipeEffects().scorePct || 0)) * s.combo * bankMul);
      const coinGain = Math.max(1, Math.round(12 * b.lv * b.lv * coinMul * s.combo * shardMul * rushMul * bankMul));

      s.score += scoreGain;
      this._addCoins(coinGain);
      this._addMix(10);
      s.effects.push({ type: 'pocket', x: pocket.x, y: pocket.y, text: `+${scoreGain}pts +${coinGain}🪙`, life: 0.75, maxLife: 0.75 });
      s.effects.push({ type: 'fanfare', x: pocket.x, y: pocket.y, life: 0.85, maxLife: 0.85 });

      const orderJustDone = ord.done >= ord.qty;
      if (orderJustDone) this.sfx.orderDone();
      else this.sfx.pocket();

      this.emit('pocket_fanfare', {
        scoreGain,
        coinGain,
        combo: s.combo,
        bounces: b.bounces || 0,
        bankMul,
        orderDone: orderJustDone,
        fruit: b.fruit,
        lv: b.lv,
      });

      // Blender Rush deals 1 damage to all board obstacles on every pocket!
      if (s.rushTimer > 0) {
        for (const o of s.obstacles) if (!o.dead && isFinite(o.hp)) this._damageObstacle(o, 1);
      }
      this._checkStageComplete();
    } else {
      // Wrong juice -> Fridge (no penalty!)
      s.wrongPockets += 1;
      this._addMix(8);
      if (s.fridge.length < C.FRIDGE) {
        s.fridge.push(b.fruit);
        this.emit('toast', 'toast_wrong_juice');
      } else {
        this._addCoins(10);
        this.emit('toast', 'toast_fridge_full');
      }
      this.sfx.pocket();
    }
    this.emit('hud_dirty');
  }

  _addMix(val) {
    const s = this.state;
    if (s.rushTimer > 0) return;
    s.mix = Math.min(100, s.mix + val * (1 + (this.recipeEffects().mixGain || 0)));
  }

  activateRush() {
    const s = this.state;
    if (!s || s.mix < 100 || s.rushTimer > 0) return false;
    s.mix = 0;
    s.rushTimer = C.RUSH_SEC;
    this.sfx.rush();
    this.emit('hud_dirty');
    return true;
  }

  triggerTurbo() {
    const s = this.state;
    if (s && s.phase === 'FLYING' && s.flyTime > 1.2) {
      s.turbo = true;
    }
  }

  _addCoins(raw) {
    const gain = Math.round(raw * (1 + (this.recipeEffects().coinPct || 0)));
    this.state.coinsEarned += gain;
    this.save.coins += gain;
    this.save.totalCoins += gain;
  }

  _checkStageComplete() {
    const s = this.state;
    if (!s || s.phase === 'CLEAR') return;
    if (s.orders.every((o) => o.done >= o.qty)) {
      if (s.stage.isEndless) {
        // Advance Endless Round!
        s.stage.endlessRound += 1;
        if (s.stage.endlessRound > (this.save.stats.bestEndless || 0)) {
          this.save.stats.bestEndless = s.stage.endlessRound;
        }
        this._addCoins(120);
        this.save.gems += 1;
        s.shotsLeft += 4;
        const pool = this.save.unlocked.length >= 4 ? this.save.unlocked : ['watermelon', 'strawberry', 'lemon', 'kiwi'];
        for (let k = 0; k < 4; k++) s.deck.push(pool[Math.floor(Math.random() * pool.length)]);
        s.orders = [
          { idx: 0, fruit: pool[0], lv: Math.min(3, 1 + Math.floor(s.stage.endlessRound / 3)), qty: 1, done: 0 },
          { idx: 1, fruit: pool[1 % pool.length], lv: 2, qty: 1, done: 0 },
        ];
        this.sfx.clear();
        this.persist();
        this.emit('toast_raw', `♾️ Round ${s.stage.endlessRound}! +120🪙 +1💎`);
        return;
      }

      s.phase = 'CLEAR';
      const pctLeft = s.shotsLeft / Math.max(1, s.stage.shots);
      const stars = pctLeft >= 0.25 ? 3 : pctLeft >= 0.10 ? 2 : 1;
      const first3Star = stars === 3 && (this.save.progress.stars[s.stage.id] || 0) < 3;
      const bonusCoin = 80 + 20 * s.stage.branch + 10 * s.stage.stage + (stars === 3 ? 100 : stars === 2 ? 40 : 0) + (s.wrongPockets === 0 ? 50 : 0);
      this._addCoins(bonusCoin);
      if (first3Star) this.save.gems += 1;
      if (s.wrongPockets === 0) this.save.stats.perfect = (this.save.stats.perfect || 0) + 1;
      this.save.stats.wins = (this.save.stats.wins || 0) + 1;

      if (s.stage.isDailyBoss) {
        this.save.dailyBossDoneDate = this.getTodayKey();
        this._addCoins(800);
        this.save.gems += 5;
      } else {
        if (!this.save.progress.cleared.includes(s.stage.id)) this.save.progress.cleared.push(s.stage.id);
        this.save.progress.stars[s.stage.id] = Math.max(this.save.progress.stars[s.stage.id] || 0, stars);
        this._advanceProgress(s.stage.branch, s.stage.stage);
      }

      // Check Today's Featured Juice (×2 Bonus!)
      const feat = this.getTodayFeaturedFruit();
      if (!feat.done && s.orders.some((o) => o.fruit === feat.fruit.file)) {
        this.save.featuredDoneDate = feat.dateKey;
        this._addCoins(250);
        this.save.gems += 3;
        this.emit('toast_raw', `🎱 ${this.t('featured_title')} +250🪙 +3💎!`);
      }

      this.sfx.clear();
      this.persist();
      this.emit('stage_ended', { outcome: 'clear', stars, bonusCoin, perfect: s.wrongPockets === 0 });
    }
  }

  _advanceProgress(b, st) {
    let nb = b, ns = st + 1;
    if (ns > 10) {
      if (nb < 10) { nb += 1; ns = 1; } else { ns = 10; }
    }
    if (nb > this.save.progress.branch || (nb === this.save.progress.branch && ns > this.save.progress.stage)) {
      this.save.progress.branch = nb;
      this.save.progress.stage = ns;
    }
    // Unlock next Juice Shop branch on clearing stage 10 of a branch!
    if (st === 10 && b < 10 && !this.save.shop.owned.includes(b + 1)) {
      this.save.shop.owned.push(b + 1);
      this.save.shop.lv[String(b + 1)] = 1;
    }
  }

  // --- Frame Tick ---
  update(dt) {
    const s = this.state;
    if (!s) return;

    if (s.slingSnap > 0) s.slingSnap = Math.max(0, s.slingSnap - dt * 5);
    for (let i = 0; i < 4; i++) if (s.pocketSwirl[i] > 0) s.pocketSwirl[i] = Math.max(0, s.pocketSwirl[i] - dt);
    if (s.rushTimer > 0) s.rushTimer = Math.max(0, s.rushTimer - dt);

    for (let i = s.effects.length - 1; i >= 0; i--) {
      s.effects[i].life -= dt;
      if (s.effects[i].life <= 0) s.effects.splice(i, 1);
    }

    if (s.hitStopTimer > 0) {
      s.hitStopTimer = Math.max(0, s.hitStopTimer - dt);
      return;
    }

    if (s.phase === 'FLYING') {
      s.flyTime += dt;
      stepPhysics(this, dt);

      // Remove dead balls
      s.balls = s.balls.filter((b) => !b.dead);

      // Check if ALL balls have stopped for >= 0.35s
      const anyMoving = s.balls.some((b) => Math.hypot(b.vx, b.vy) >= C.STOP_V || b.stoppedFor < 0.35);
      if (!anyMoving && s.phase === 'FLYING') {
        s.turbo = false;
        if (s.orders.every((o) => o.done >= o.qty)) {
          this._checkStageComplete();
        } else if (s.shotsLeft <= 0 && s.fridge.length === 0) {
          s.phase = 'FAIL';
          this.sfx.fail();
          this.emit('stage_ended', { outcome: 'fail' });
        } else {
          s.phase = 'IDLE';
          if (s.tray.length > 0) this.selectTrayCard(0, true);
          else if (s.fridge.length > 0) this.selectFridgeCard(0);
          this.emit('hud_dirty');
        }
      }
    }
  }

  // --- Meta Actions (Upgrades, Codex Unlock, Juice Shop, Attendance, Featured Juice) ---
  getUpgradeCost(id) {
    const def = UPGRADES[id];
    const lv = this.save.upg[id] || 1;
    if (lv >= 10) return Infinity;
    return Math.round(def.baseCost * Math.pow(def.mul, lv - 1));
  }

  buyUpgrade(id) {
    const lv = this.save.upg[id] || 1;
    if (lv >= 10) return false;
    const cost = this.getUpgradeCost(id);
    if (this.save.coins < cost) return false;
    this.save.coins -= cost;
    this.save.upg[id] = lv + 1;
    this.sfx.merge1();
    this.persist();
    this.emit('meta_changed');
    return true;
  }

  unlockFruit(file) {
    if (this.save.unlocked.includes(file)) return false;
    const f = FRUIT_MAP[file];
    if (!f) return false;
    const cost = { common: 400, rare: 900, epic: 2000, legend: 4500 }[f.grade] || 400;
    if (this.save.coins < cost) return false;
    this.save.coins -= cost;
    this.save.unlocked.push(file);
    this.save.codex[file] = { seen: true, lv3: false };
    this.sfx.merge2();
    this.persist();
    this.emit('meta_changed');
    return true;
  }

  getPendingShopCoins() {
    const now = Date.now();
    const last = Math.min(now, this.save.lastCollect || now);
    const dtH = Math.min(8, Math.max(0, (now - last) / 3600000));
    let rate = 0;
    for (const br of this.save.shop.owned) {
      const def = JUICE_SHOPS[br - 1];
      const lv = this.save.shop.lv[String(br)] || 1;
      if (def) rate += def.base * Math.pow(1.35, lv - 1);
    }
    return { ratePerHour: Math.round(rate), pending: Math.floor(rate * dtH) };
  }

  collectShopCoins() {
    const { pending } = this.getPendingShopCoins();
    this.save.lastCollect = Date.now();
    if (pending <= 0) return 0;
    this.save.coins += pending;
    this.save.totalCoins += pending;
    this.sfx.orderDone();
    this.persist();
    this.emit('meta_changed');
    return pending;
  }

  upgradeShop(branch) {
    if (!this.save.shop.owned.includes(branch)) return false;
    const lv = this.save.shop.lv[String(branch)] || 1;
    if (lv >= 5) return false;
    const def = JUICE_SHOPS[branch - 1];
    const cost = Math.round(def.upgBase * Math.pow(1.9, lv - 1));
    if (this.save.coins < cost) return false;
    this.save.coins -= cost;
    this.save.shop.lv[String(branch)] = lv + 1;
    this.sfx.merge1();
    this.persist();
    this.emit('meta_changed');
    return true;
  }

  getTodayFeaturedFruit() {
    const key = this.getTodayKey();
    const d = new Date();
    const idx = (d.getFullYear() * 5 + (d.getMonth() + 1) * 13 + d.getDate() * 7) % FRUITS.length;
    return { fruit: FRUITS[idx], dateKey: key, done: this.save.featuredDoneDate === key };
  }

  getAttendanceStatus() {
    const rewards = [
      { day: 1, coins: 120, gems: 0, label: '🪙120' },
      { day: 2, coins: 0, gems: 2, label: '💎2' },
      { day: 3, coins: 250, gems: 0, label: '🪙250' },
      { day: 4, coins: 0, gems: 4, label: '💎4' },
      { day: 5, coins: 400, gems: 0, label: '🪙400' },
      { day: 6, coins: 0, gems: 6, label: '💎6' },
      { day: 7, coins: 500, gems: 10, label: '🐰+💎10', gift: true },
    ];
    const att = this.save.attendance || { streak: 0, lastDate: '' };
    const today = this.getTodayKey();
    const claimedToday = att.lastDate === today;
    const nextDay = claimedToday ? ((att.streak - 1) % 7) + 1 : (att.streak % 7) + 1;
    return { rewards, streak: att.streak, claimedToday, nextDay };
  }

  claimAttendance() {
    const st = this.getAttendanceStatus();
    if (st.claimedToday) return false;
    const rw = st.rewards[st.nextDay - 1];
    this.save.attendance = { streak: (st.streak || 0) + 1, lastDate: this.getTodayKey() };
    if (rw.coins) { this.save.coins += rw.coins; this.save.totalCoins += rw.coins; }
    if (rw.gems) this.save.gems += rw.gems;
    let extra = '';
    if (rw.gift) {
      const locked = FRUITS.filter((f) => !this.save.unlocked.includes(f.file));
      if (locked.length > 0) {
        const pick = locked[Math.floor(Math.random() * locked.length)];
        this.save.unlocked.push(pick.file);
        this.save.codex[pick.file] = { seen: true, lv3: false };
        extra = ` + 🐰${this.isKo() ? pick.ko : pick.en}`;
      }
    }
    this.sfx.clear();
    this.persist();
    this.emit('toast_raw', `📅 Day ${rw.day} ${rw.label}${extra}!`);
    this.emit('meta_changed');
    return true;
  }
}
