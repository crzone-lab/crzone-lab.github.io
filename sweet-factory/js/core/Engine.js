// FruitRabbit: Sweet Factory — game engine (always-on idle factory × jelly sorting & merging)
import {
  C, STAGES, FRUITS, FRUIT_IDS, factoryInfo, stageFruits, themeStage, fruitInfo, jellySrc, TIERS,
  DOCK, dockCost, stageValueMult, formatNum, RABBITS, crewMember, crewCount, mascotRabbits,
  JELLY_CODEX, EXTRA_CODEX, STICKERS, stickerUnlockedCount,
  STORE_THEME_COUNT, EVENTS, EVENT_IDS, eventInfo, pickThemeOffset, pickSessionFruits, pickRabbits,
  shuffleList, loadRemix, saveRemix,
} from '../data/content.js?v=20261218f';

const SAVE_KEY = 'fruitrabbit_jelly_factory_v1';

function defaultSave() {
  return {
    v: 1,
    gold: 0, totalGold: 0,
    lv: 1,
    upg: { belt: 0, staff: 0, value: 0 },
    bins: null,
    totalJelly: 0, totalTaps: 0, totalIdle: 0,
    merges: 0, jackpots: 0, bestCombo: 0,
    discovered: {}, crewSeen: {},
    stickerUnlocked: 1, stickerV: 3,
    settings: { sfx: true, haptics: true, lang: null },
    session: null,
    lastSeen: Date.now(),
  };
}

export class Engine {
  constructor(sfx) {
    this.sfx = sfx;
    this.listeners = {};
    this.paused = false;
    this.t = 0;
    this.save = this._load();
    this._normalize();
    this.session = this.save.session;

    // runtime state
    this.jellies = [];
    this.particles = [];
    this.floats = [];
    this.coinFly = [];
    this.crewFx = [0, 0, 0, 0];
    this.binFx = [0, 1, 2, 3].map(() => ({ pulse: 0, tierUp: 0 }));
    this.spawnT = 0.4;
    this.crewT = [0.6, 1.2, 1.8, 2.2];
    this.combo = 0;
    this.comboT = 0;
    this.feverGauge = 0;
    this.feverT = 0;
    this.shake = 0;
    this.flash = 0;
    this.bgFade = 0;        // 1 → 0 after an expansion (View crossfades the old backdrop)
    this.prevBg = null;
    // Sweet Challenge mini-event runtime (rolled fresh every session)
    this.playing = false;   // true while the play HUD is on screen (events only tick during play)
    this.event = null;      // { type, t, dur }
    this.eventDeck = [];
    this.eventNext = 9;
    this.eventGap = 22;
    this.lastEventType = null;
    this.eventCount = 0;
    this.input = { active: false, jelly: null, sx: 0, sy: 0, moved: false };
    this._nextId = 1;
    this.dirty = false;
    this.hiddenAt = 0;
    this.offline = null;

    this._syncCrewSeen();
    // welcome bonus so the very first upgrade is reachable quickly? no — keep pure idle start.
    this.offline = this._computeOffline();
    if (this.offline && this.offline.amount > 0) {
      // defer the popup until UI has subscribed
      setTimeout(() => { if (this.offline) this.emit('offline', this.offline); }, 350);
    }
  }

  // ---------- events ----------
  on(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
  emit(ev, d) { const l = this.listeners[ev]; if (l) for (const fn of l) { try { fn(d); } catch (e) { /* ignore listener errors */ } } }

  // ---------- save ----------
  _load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultSave();
      const obj = JSON.parse(raw);
      const base = defaultSave();
      return Object.assign(base, obj || {}, {
        upg: Object.assign(base.upg, (obj && obj.upg) || {}),
        settings: Object.assign(base.settings, (obj && obj.settings) || {}),
      });
    } catch (e) { return defaultSave(); }
  }

  _normalize() {
    const s = this.save;
    s.v = 1;
    s.gold = Math.max(0, Number(s.gold) || 0);
    s.totalGold = Math.max(0, Number(s.totalGold) || 0);
    s.lv = Math.max(1, Math.floor(Number(s.lv) || 1));
    s.upg.belt = Math.max(0, Math.min(C.MAX_BELT, Math.floor(Number(s.upg.belt) || 0)));
    s.upg.staff = Math.max(0, Math.min(C.MAX_STAFF, Math.floor(Number(s.upg.staff) || 0)));
    s.upg.value = Math.max(0, Math.min(C.MAX_VALUE, Math.floor(Number(s.upg.value) || 0)));
    s.totalJelly = Math.max(0, Number(s.totalJelly) || 0);
    s.totalTaps = Math.max(0, Number(s.totalTaps) || 0);
    s.totalIdle = Math.max(0, Number(s.totalIdle) || 0);
    s.merges = Math.max(0, Number(s.merges) || 0);
    s.jackpots = Math.max(0, Number(s.jackpots) || 0);
    s.bestCombo = Math.max(0, Number(s.bestCombo) || 0);
    if (!s.discovered || typeof s.discovered !== 'object') s.discovered = {};
    if (!s.crewSeen || typeof s.crewSeen !== 'object') s.crewSeen = {};
    if (Number(s.stickerV) !== 3) { s.stickerUnlocked = 1; s.stickerV = 3; }
    s.stickerUnlocked = Math.max(1, Math.min(STICKERS.length, Math.floor(Number(s.stickerUnlocked) || 1)));
    // session (remix roll): theme offset, 4-fruit line, crew (4 slots) & 5 mascot rabbits
    this._normalizeSession();
  }

  _normalizeSession() {
    const s = this.save;
    const n = STORE_THEME_COUNT;
    const isFruitArr = (a) => Array.isArray(a) && a.length === 4 && new Set(a).size === 4 && a.every((f) => FRUIT_IDS.includes(f));
    const isRabArr = (a, len) => Array.isArray(a) && a.length === len && new Set(a).size === len && a.every((f) => RABBITS.includes(f));
    let ss = s.session && typeof s.session === 'object' ? s.session : null;
    if (!ss || !isFruitArr(ss.fruits) || !isRabArr(ss.crew, 4) || !isRabArr(ss.mascots, 5)) {
      // v1.1.0 save migration (or a broken session): keep the old deterministic line-up until the next start rolls a new one
      const legacyIdx = factoryInfo(s.lv).idx;
      const rawOff = ss && Number.isFinite(Number(ss.themeOffset)) ? Math.floor(Number(ss.themeOffset)) : 0;
      const off = ((rawOff % n) + n) % n;
      ss = {
        v: 2,
        themeOffset: off,
        fruits: isFruitArr(ss && ss.fruits) ? ss.fruits.slice() : stageFruits(legacyIdx),
        crew: isRabArr(ss && ss.crew, 4) ? ss.crew.slice() : [0, 1, 2, 3].map((i) => crewMember(s.lv, i)),
        mascots: isRabArr(ss && ss.mascots, 5) ? ss.mascots.slice() : mascotRabbits(s.lv).slice(0, 5),
        startedAt: Date.now(),
        run: (ss && Number(ss.run)) || 1,
      };
      s.session = ss;
    }
    // repair / migrate bins to the session's 4 fruits, carrying over any jar progress for fruits that stayed
    const fruits = ss.fruits;
    const ok = Array.isArray(s.bins) && s.bins.length === 4 && s.bins.every((b, i) => b && b.fruit === fruits[i] && b.tier >= 1 && b.tier <= 3 && b.count >= 0 && b.count <= 2);
    if (!ok) {
      const oldByFruit = {};
      if (Array.isArray(s.bins)) for (const b of s.bins) if (b && b.fruit) oldByFruit[b.fruit] = b;
      s.bins = fruits.map((f) => {
        const old = oldByFruit[f];
        if (!old) return { fruit: f, tier: 1, count: 0 };
        return { fruit: f, tier: Math.max(1, Math.min(3, Math.floor(Number(old.tier) || 1))), count: Math.max(0, Math.min(2, Math.floor(Number(old.count) || 0))) };
      });
    }
    this.session = ss;
  }

  persist() {
    try {
      this.save.lastSeen = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      this.dirty = false;
    } catch (e) { /* ignore quota errors */ }
  }

  resetSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
    this.save = defaultSave();
    this._normalize();
    this.session = this.save.session;
    this.jellies = []; this.particles = []; this.floats = []; this.coinFly = [];
    this.combo = 0; this.comboT = 0; this.feverGauge = 0; this.feverT = 0;
    this.offline = null;
    this.event = null; this.eventDeck = []; this.eventNext = 9; this.eventGap = 22; this.lastEventType = null; this.eventCount = 0; this.playing = false;
    this.binFx = [0, 1, 2, 3].map(() => ({ pulse: 0, tierUp: 0 }));
    this.bgFade = 0; this.prevBg = null;
    this._syncCrewSeen();
    this.persist();
  }

  // ---------- remix session (new theme / fruit line / rabbit crew per start, progress untouched) ----------
  startSession() {
    const s = this.save;
    const remix = loadRemix();
    const prev = this.session || {};
    const prevOffRaw = prev.themeOffset != null ? prev.themeOffset : remix.themeOffset;
    const prevFruits = prev.fruits || remix.fruits || null;
    const prevRabs = [].concat(prev.crew || [], prev.mascots || [], remix.crew || [], remix.mascots || []);
    const oldBg = this.info().stage.bg;

    // roll: theme offset (different from last session's), 4-of-6 fruit line (different set), 4 crew + 5 mascot rabbits (no overlap)
    const themeOffset = pickThemeOffset(prevOffRaw != null ? Number(prevOffRaw) : null);
    const fruits = pickSessionFruits(prevFruits);
    const rabs = pickRabbits(9, prevRabs);
    const crew = rabs.slice(0, 4);
    const mascots = rabs.slice(4, 9);

    // carry jar tiers/counts for fruits that remain in the new line-up (new fruits start at Lv1)
    const oldByFruit = {};
    for (const b of (s.bins || [])) if (b && b.fruit) oldByFruit[b.fruit] = b;
    s.bins = fruits.map((f) => {
      const old = oldByFruit[f];
      if (!old) return { fruit: f, tier: 1, count: 0 };
      return { fruit: f, tier: Math.max(1, Math.min(3, Math.floor(Number(old.tier) || 1))), count: Math.max(0, Math.min(2, Math.floor(Number(old.count) || 0))) };
    });

    const run = ((Number(prev.run) || 0) + 1);
    s.session = { v: 2, themeOffset, fruits, crew, mascots, startedAt: Date.now(), run };
    this.session = s.session;
    s.bins = s.bins.map((b) => ({ fruit: b.fruit, tier: b.tier, count: b.count }));

    // transient play state reset (the save's gold / lv / upgrades / codex / stickers are untouched)
    this.prevBg = oldBg;
    this.bgFade = 1;
    this.jellies = [];
    this.combo = 0; this.comboT = 0; this.feverGauge = 0; this.feverT = 0;
    this.binFx = [0, 1, 2, 3].map(() => ({ pulse: 0, tierUp: 0 }));
    this.event = null; this.eventDeck = []; this.lastEventType = null; this.eventCount = 0;
    // per-session rhythm: a different first-event delay and gap every run
    this.eventGap = 17 + Math.random() * 15;
    this.eventNext = 6 + Math.random() * 7;

    this._syncCrewSeen();
    saveRemix({ themeOffset, fruits: fruits.slice(), crew: crew.slice(), mascots: mascots.slice() });
    this.dirty = true;
    this.persist();
    const info = this.info();
    this.emit('session-start', { run, lv: s.lv, stage: info.stage, stageIdx: info.idx, themeOffset, fruits: fruits.slice(), crew: this.crewFiles(), mascots: mascots.slice() });
    return this.session;
  }

  // ---------- derived values ----------
  info() { return themeStage(this.save.lv, this.session ? this.session.themeOffset : 0); }
  sessionFruits() { return this.session ? this.session.fruits.slice() : stageFruits(0); }
  speedMult() { return 1 + 0.06 * (this.save.upg.belt || 0); }
  beltSpeedPx() { return C.BELT_SPEED * this.speedMult(); }
  spawnInterval() { return C.SPAWN_BASE / this.speedMult(); }
  tapValue() { return C.JELLY_VALUE * (1 + 0.12 * (this.save.upg.value || 0)) * stageValueMult(this.save.lv); }
  feverMult() { return this.feverT > 0 ? 2 : 1; }
  comboMult() { return 1 + Math.min(C.COMBO_CAP, this.combo) * C.COMBO_STEP; }
  crewInterval() { return C.CREW_INT / (1 + 0.10 * (this.save.upg.staff || 0)); }
  idleCoin() { return this.tapValue() * 0.75 * (1 + 0.08 * (this.save.upg.staff || 0)); }
  crewCount() { return crewCount(this.save.upg.staff || 0); }
  idlePerSec() { return this.crewCount() * this.idleCoin() * this.eventIdleMult() / this.crewInterval(); }
  idlePerHour() { return this.idlePerSec() * 3600; }
  crewFiles() {
    const c = (this.session && this.session.crew) || [];
    const out = [];
    for (let i = 0; i < this.crewCount(); i++) out.push(c[i % (c.length || 1)] || 'strawberry');
    return out;
  }
  mascotFiles() { return (this.session && this.session.mascots ? this.session.mascots : mascotRabbits(this.save.lv)).slice(0, 5); }

  // ---------- Sweet Challenge mini events ----------
  eventInfo() { return this.event ? eventInfo(this.event.type) : null; }
  eventIdleMult() { return this.event && this.event.type === 'cheerParty' ? 2 : 1; }
  eventSortMult() { return this.event && this.event.type === 'expressOrder' ? 2 : 1; }
  goldRushActive() { return !!(this.event && this.event.type === 'goldRush'); }
  _pickEventType() {
    if (!this.eventDeck || !this.eventDeck.length) {
      const deck = shuffleList(EVENT_IDS);
      if (deck[0] === this.lastEventType) {
        const k = 1 + Math.floor(Math.random() * (deck.length - 1));
        const t = deck[0]; deck[0] = deck[k]; deck[k] = t;
      }
      this.eventDeck = deck;
    }
    return this.eventDeck.shift();
  }
  startEvent(type) {
    if (this.event) return null;
    if (!type || !eventInfo(type)) type = this._pickEventType();
    const def = eventInfo(type);
    if (!def) return null;
    this.lastEventType = type;
    this.event = { type, t: def.dur, dur: def.dur };
    this.eventCount = (this.eventCount || 0) + 1;
    this.shake = Math.max(this.shake, 0.35);
    this.flash = Math.max(this.flash, 0.24);
    const cols = type === 'goldRush' ? ['#FFE066', '#FFC93C', '#FFFFFF']
      : type === 'cheerParty' ? ['#FF5FA2', '#FF9ED0', '#FFD23F'] : ['#37E6FF', '#7FF3FF', '#FFFFFF'];
    this.spawnConfetti(360, 360, 28);
    this.spawnSparkles(360, 560, 34, cols, 320);
    this.spawnHearts(360, 470, 12, 1.15);
    try {
      this.sfx.play(type === 'goldRush' ? 'sfx_gold' : type === 'cheerParty' ? 'sfx_fever' : 'sfx_rainbow');
      this.sfx.vibrate('medium');
    } catch (e) { /* ignore audio errors */ }
    this.emit('event-start', { type, def, dur: def.dur });
    return this.event;
  }

  _syncCrewSeen() {
    const files = this.crewFiles().concat(this.mascotFiles());
    for (const f of files) if (!this.save.crewSeen[f]) { this.save.crewSeen[f] = true; this.dirty = true; }
  }

  // ---------- settings ----------
  setSetting(key, val) { this.save.settings[key] = val; this.dirty = true; this.emit('settings', { key, val }); }
  setLang(lang) { this.save.settings.lang = lang; this.dirty = true; }

  // ---------- offline income ----------
  _computeOffline() {
    const now = Date.now();
    const last = Number(this.save.lastSeen) || now;
    const elapsed = Math.max(0, (now - last) / 1000);
    if (elapsed < C.OFFLINE_MIN_SEC) return null;
    const sec = Math.min(elapsed, C.IDLE_CAP_H * 3600);
    const amount = Math.floor(this.idlePerSec() * sec);
    if (amount <= 0) return null;
    return { elapsed, sec, amount };
  }
  collectOffline() {
    if (!this.offline) return 0;
    const amt = this.offline.amount;
    this.offline = null;
    this.save.gold += amt;
    this.save.totalGold += amt;
    this.save.lastSeen = Date.now();
    this.dirty = true;
    this.emit('offline-collected', { amount: amt });
    return amt;
  }
  onHidden() {
    this.persist();
    this.hiddenAt = Date.now();
  }
  onVisible() {
    if (!this.hiddenAt) return;
    const elapsed = (Date.now() - this.hiddenAt) / 1000;
    this.hiddenAt = 0;
    if (elapsed >= C.OFFLINE_MIN_SEC) {
      const sec = Math.min(elapsed, C.IDLE_CAP_H * 3600);
      const amount = Math.floor(this.idlePerSec() * sec);
      if (amount > 0) {
        this.offline = { elapsed, sec, amount };
        this.emit('offline', this.offline);
      }
    }
  }

  // ---------- fx helpers ----------
  addGold(v, x, y, opt) {
    v = Math.round(v);
    if (v <= 0) return;
    this.save.gold += v;
    this.save.totalGold += v;
    this.dirty = true;
    if (!opt || !opt.noFloat) {
      this.floats.push({ x: x + (Math.random() * 16 - 8), y, text: `+${formatNum(v)}`, color: opt && opt.color ? opt.color : '#FFE066', size: opt && opt.size ? opt.size : 26, life: 0.9, max: 0.9, vy: -62 });
    }
    const n = opt && opt.coins != null ? opt.coins : Math.max(1, Math.min(5, 1 + Math.floor(Math.log10(v + 1))));
    for (let i = 0; i < n; i++) {
      this.coinFly.push({
        x0: x + (Math.random() * 30 - 15), y0: y + (Math.random() * 16 - 8),
        t: -i * 0.045, dur: 0.55 + Math.random() * 0.12,
        cx: x + (Math.random() * 160 - 80), cy: Math.min(y, 300) - 60 - Math.random() * 60,
        spin: Math.random() * 6.28,
      });
    }
  }

  spawnSplash(x, y, color, count, power) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (40 + Math.random() * 150) * (power || 1);
      this.particles.push({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, g: 520,
        life: 0.45 + Math.random() * 0.35, max: 0.8, size: 5 + Math.random() * 9,
        color, shape: 'blob',
      });
    }
  }

  spawnSparkles(x, y, count, colors, spread) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = Math.random() * (spread || 120);
      this.particles.push({
        x: x + Math.random() * 20 - 10, y: y + Math.random() * 20 - 10,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, g: 150,
        life: 0.5 + Math.random() * 0.55, max: 1.05, size: 4 + Math.random() * 7,
        color: colors[(Math.random() * colors.length) | 0], shape: 'spark',
      });
    }
  }

  // floating hearts & stars around the rabbits (merge / fever / crew cheer)
  spawnHearts(x, y, count, power) {
    const colors = ['#FF5FA2', '#FF8FCB', '#FFD23F', '#FF6E9C', '#FFB3D9', '#FFE066'];
    const pw = power || 1;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = Math.random() * 55 * pw;
      this.particles.push({
        x: x + Math.random() * 34 - 17, y: y + Math.random() * 18 - 9,
        vx: Math.cos(a) * sp, vy: -34 - Math.random() * 92 * pw, g: -18,
        life: 0.75 + Math.random() * 0.5, max: 1.25, size: 7 + Math.random() * 6,
        color: colors[(Math.random() * colors.length) | 0], shape: 'heart', rot: (Math.random() - 0.5) * 0.5, vr: (Math.random() - 0.5) * 1.4,
      });
    }
  }

  spawnConfetti(x, y, count) {
    const colors = ['#FF3EA5', '#37E6FF', '#FFD23F', '#9A6BFF', '#4BE08F', '#FFFFFF'];
    for (let i = 0; i < count; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.6;
      const sp = 160 + Math.random() * 320;
      this.particles.push({
        x: x + (Math.random() * 80 - 40), y: y + (Math.random() * 30 - 15),
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: 420,
        life: 0.9 + Math.random() * 0.7, max: 1.6, size: 6 + Math.random() * 8,
        color: colors[(Math.random() * colors.length) | 0], shape: 'confetti', rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 12,
      });
    }
  }

  // ---------- spawning & belt ----------
  spawnJelly() {
    if (this.jellies.length > 16) return;
    const s = this.save;
    const inf = this.info();
    const fruits = this.sessionFruits();
    let special = null;
    const r = Math.random();
    // Golden Jelly Rush floods the belt with golden (and a few rainbow) jellies
    const rush = this.goldRushActive();
    const rainbowOdds = rush ? 0.06 : (inf.lv >= 3 ? C.RAINBOW_ODDS : 0);
    const goldOdds = rush ? 0.42 : C.GOLD_ODDS;
    if (r < rainbowOdds) special = 'rainbow';
    else if (r < rainbowOdds + goldOdds) special = 'gold';
    const fruit = special ? 'gold' : fruits[(Math.random() * fruits.length) | 0];
    this.jellies.push({
      id: this._nextId++, fruit, special,
      x: C.BELT_START_X, y: C.BELT_Y + (Math.random() * 10 - 5),
      state: 'belt', wob: Math.random() * 6.28, t: 0, dur: 0.26, bin: -1,
      x0: 0, y0: 0, tx: 0, ty: 0, sx: 0, sy: 0,
    });
  }

  binCenterX(i) { return C.BIN_LEFT + i * (C.BIN_W + C.BIN_GAP) + C.BIN_W / 2; }

  // ---------- pointer / sorting ----------
  pointerDown(x, y) {
    if (this.paused) return false;
    let best = null, bd = 1e9;
    for (const j of this.jellies) {
      if (j.state !== 'belt') continue;
      const d = Math.hypot(j.x - x, j.y - y);
      if (d < C.HIT_R && d < bd) { bd = d; best = j; }
    }
    if (!best) { this.input = { active: false, jelly: null, sx: 0, sy: 0, moved: false }; return false; }
    this.input = { active: true, jelly: best, sx: x, sy: y, moved: false };
    return true;
  }
  pointerDrag(x, y) {
    const inp = this.input;
    if (!inp.active || !inp.jelly) return;
    const j = inp.jelly;
    if (j.state === 'belt' && Math.hypot(x - inp.sx, y - inp.sy) > 22) { inp.moved = true; j.state = 'drag'; }
    if (j.state === 'drag') {
      j.x = Math.max(26, Math.min(C.W - 26, x));
      j.y = Math.max(150, Math.min(C.H - 150, y));
    }
  }
  pointerUp(x, y) {
    const inp = this.input;
    if (!inp.active || !inp.jelly) { this.input = { active: false, jelly: null, sx: 0, sy: 0, moved: false }; return; }
    const j = inp.jelly;
    const wasDrag = inp.moved;
    this.input = { active: false, jelly: null, sx: 0, sy: 0, moved: false };
    if (j.state === 'belt' || j.state === 'drag') {
      if (!wasDrag) this._sendJelly(j);
      else if (y >= C.TRAY_TOP - 14) this._sendJelly(j);
      else if (j.state === 'drag') { j.state = 'belt'; j.y = C.BELT_Y; } // dropped on the floor → back to belt
    }
  }

  _sendJelly(j) {
    if (j.special === 'gold' || j.special === 'rainbow') {
      // special jelly: instant reward, flies up to the coin counter
      const mult = j.special === 'rainbow' ? 50 : 18;
      this.combo = Math.min(C.COMBO_CAP + 5, this.combo + 2);
      this.comboT = C.COMBO_WINDOW;
      if (this.combo > this.save.bestCombo) this.save.bestCombo = this.combo;
      const gain = this.tapValue() * mult * this.comboMult() * this.feverMult() * this.eventSortMult();
      this.addGold(gain, j.x, j.y - 40, { color: j.special === 'rainbow' ? '#9FF5FF' : '#FFE066', size: 34 });
      this.feverAdd(j.special === 'rainbow' ? C.FEVER_RAINBOW : C.FEVER_GOLD);
      this.save.totalJelly += 1; this.save.totalTaps += 1;
      this.save.discovered[j.special === 'gold' ? 'gold_jelly' : 'rainbow_jelly'] = true;
      this.spawnSparkles(j.x, j.y, j.special === 'rainbow' ? 34 : 22, j.special === 'rainbow' ? ['#FF5FA2', '#FFD23F', '#37E6FF', '#B388FF', '#4BE08F'] : ['#FFE066', '#FFF3B0', '#FFC93C'], 220);
      this.spawnSplash(j.x, j.y, j.special === 'rainbow' ? '#B388FF' : '#FFC93C', 10, 0.9);
      if (j.special === 'rainbow') this.spawnConfetti(j.x, j.y, 16);
      this.sfx.play(j.special === 'rainbow' ? 'sfx_rainbow' : 'sfx_gold');
      this.sfx.vibrate(j.special === 'rainbow' ? 'medium' : 'light');
      // fly animation → coin counter
      j.state = 'flyCoin'; j.t = 0; j.dur = 0.5; j.x0 = j.x; j.y0 = j.y;
      this.checkStickerGifts();
      return;
    }
    const idx = this.save.bins.findIndex((b) => b.fruit === j.fruit);
    if (idx < 0) { // should not happen; just vanish safely
      j.state = 'gone';
      return;
    }
    j.bin = idx;
    j.state = 'fly'; j.t = 0; j.dur = 0.25; j.x0 = j.x; j.y0 = j.y;
    j.tx = this.binCenterX(idx); j.ty = C.BIN_TOP + 78;
  }

  _landJelly(j) {
    const s = this.save;
    const bin = s.bins[j.bin];
    if (!bin) { j.state = 'gone'; return; }
    const info = fruitInfo(bin.fruit);
    bin.count += 1;
    s.discovered[`${bin.fruit}_${bin.tier}`] = true;
    s.totalJelly += 1; s.totalTaps += 1;

    this.combo += 1;
    this.comboT = C.COMBO_WINDOW;
    if (this.combo > s.bestCombo) s.bestCombo = this.combo;
    const fm = this.feverMult();
    const cm = this.comboMult();
    const esm = this.eventSortMult();
    const bx = this.binCenterX(j.bin);
    const by = C.BIN_TOP + 70;

    const gain = this.tapValue() * cm * fm * esm;
    this.addGold(gain, bx, by - 30);
    this.feverAdd(C.FEVER_TAP);
    this.binFx[j.bin].pulse = 1;
    this.spawnSplash(bx, by + 40, info.color, 7, 0.8);
    this.sfx.play('sfx_sort', { step: this.combo, pitch: 1 });

    // combo milestone bonus
    if (this.combo % C.COMBO_MILESTONE === 0) {
      const bonus = this.tapValue() * cm * fm * esm * 4;
      this.addGold(bonus, bx, by - 84, { color: '#7FF3FF', size: 30 });
      this.emit('combo-milestone', { combo: this.combo, bonus });
      this.spawnSparkles(bx, by - 40, 16, ['#37E6FF', '#FF3EA5', '#FFD23F'], 180);
      this.sfx.play('sfx_gold');
      // combos also charge the next Sweet Challenge event (time + combo trigger it)
      if (this.playing && !this.event) this.eventNext = Math.max(0, this.eventNext - 2.5);
    }

    if (bin.count >= 3) {
      bin.count = 0;
      if (bin.tier < 3) {
        bin.tier += 1;
        s.merges += 1;
        s.discovered[`${bin.fruit}_${bin.tier}`] = true;
        const reward = this.tapValue() * TIERS[bin.tier - 1].mult * cm * fm * esm;
        this.addGold(reward, bx, by - 70, { color: info.color2, size: 32 });
        this.feverAdd(C.FEVER_MERGE);
        // Express Order Bonus: every merge during the event also drops an extra order bonus
        if (this.event && this.event.type === 'expressOrder') {
          const extra = this.tapValue() * 6 * cm * fm;
          this.addGold(extra, bx, by - 108, { color: '#7FF3FF', size: 26 });
        }
        this.binFx[j.bin].tierUp = 1;
        this.binFx[j.bin].pulse = 1;
        this.spawnSparkles(bx, by, 22, [info.color, info.color2, '#FFFFFF'], 190);
        this.spawnHearts(bx, by - 12, bin.tier >= 3 ? 8 : 4, 1);
        this.spawnSplash(bx, by + 30, info.color, 10, 1.1);
        this.sfx.play('sfx_merge');
        this.sfx.vibrate('light');
        this.emit('merge', { bin: j.bin, tier: bin.tier, x: bx, y: by, reward });
      } else {
        // crown parfait complete → jackpot!
        s.jackpots += 1;
        s.discovered['gift_box'] = true;
        const reward = this.tapValue() * TIERS[2].mult * 2.2 * cm * fm * esm;
        this.addGold(reward, bx, by - 70, { color: '#FFE066', size: 36, coins: 8 });
        this.feverAdd(C.FEVER_JACKPOT);
        this.binFx[j.bin].tierUp = 1;
        this.binFx[j.bin].pulse = 1;
        bin.tier = 1;
        this.shake = Math.max(this.shake, 0.55);
        this.flash = Math.max(this.flash, 0.32);
        this.spawnConfetti(bx, by - 20, 36);
        this.spawnSparkles(bx, by, 30, [info.color, '#FFE066', '#37E6FF', '#FFFFFF'], 260);
        this.spawnHearts(bx, by - 30, 12, 1.3);
        this.sfx.play('sfx_jackpot');
        this.sfx.vibrate('medium');
        this.emit('jackpot', { bin: j.bin, x: bx, y: by, reward });
      }
    }
    this.checkStickerGifts();
  }

  // ---------- fever ----------
  feverAdd(n) {
    if (this.feverT > 0) return;
    this.feverGauge = Math.min(C.FEVER_MAX, this.feverGauge + n);
    if (this.feverGauge >= C.FEVER_MAX) this._startFever();
  }
  _startFever() {
    this.feverT = C.FEVER_TIME;
    this.feverGauge = C.FEVER_MAX;
    this.shake = Math.max(this.shake, 0.4);
    this.flash = Math.max(this.flash, 0.3);
    const cols = ['#FF5FA2', '#FFD23F', '#37E6FF', '#B388FF', '#4BE08F'];
    for (let i = 0; i < 4; i++) this.spawnConfetti(160 + i * 130, 300, 16);
    this.spawnSparkles(360, 560, 40, cols, 320);
    this.spawnHearts(360, 470, 16, 1.35);
    this.spawnHearts(150, 250, 6, 1); this.spawnHearts(570, 250, 6, 1);
    this.sfx.play('sfx_fever');
    this.sfx.vibrate('medium');
    this.emit('fever');
  }

  // ---------- crew (idle auto-pack) ----------
  _crewPack(i) {
    const fruits = this.sessionFruits();
    const fruit = fruits[i % fruits.length];
    const reward = this.idleCoin() * this.feverMult() * this.eventIdleMult();
    const x = C.CREW_X[i];
    const y = C.CREW_FEET_Y - 84;
    this.addGold(reward, x, y, { noFloat: true, coins: 1 });
    this.save.totalJelly += 1; this.save.totalIdle += 1;
    this.crewFx[i] = 1;
    this.spawnSparkles(x + 50, C.CREW_FEET_Y - 20, 4, ['#FFE066', '#FFFFFF'], 90);
    if (Math.random() < 0.55) this.spawnHearts(x, C.CREW_FEET_Y - 150, 1, 0.7);
    this.sfx.play('sfx_idle', { pitch: 0.86 + i * 0.09 });
    this.checkStickerGifts();
  }

  // ---------- sticker gifts ----------
  checkStickerGifts() {
    const s = this.save;
    let n = stickerUnlockedCount(s);
    let changed = false;
    while (n < STICKERS.length && s.totalJelly >= STICKERS[n].need) {
      s.stickerUnlocked = n + 1;
      const st = STICKERS[n];
      this.emit('sticker-gift', { src: st.src, nameKey: st.nameKey, need: st.need });
      n += 1;
      changed = true;
    }
    if (changed) this.dirty = true;
  }

  // ---------- upgrades & expansion ----------
  buy(id) {
    const s = this.save;
    if (id === 'expand') return this.expand();
    const def = DOCK.find((d) => d.id === id);
    if (!def) return false;
    const lvl = s.upg[id] || 0;
    if (lvl >= def.max) { this.emit('toast', { key: 'toast_max' }); this.sfx.play('sfx_deny'); return false; }
    const cost = dockCost(id, lvl);
    if (s.gold < cost) { this.emit('toast', { key: 'not_enough' }); this.sfx.play('sfx_deny'); return false; }
    s.gold -= cost;
    s.upg[id] = lvl + 1;
    this.dirty = true;
    if (id === 'staff') {
      const before = crewCount(lvl);
      const after = crewCount(lvl + 1);
      this._syncCrewSeen();
      if (after > before) {
        this._syncCrewSeen();
        const cf = this.session ? this.session.crew : [];
        this.emit('crew-new', { station: after - 1, file: cf[(after - 1) % (cf.length || 1)] });
      }
    }
    this.sfx.play('sfx_upgrade');
    this.emit('upgraded', { id, lvl: s.upg[id] });
    return true;
  }

  expand() {
    const s = this.save;
    const cost = dockCost('expand', s.lv);
    if (s.gold < cost) { this.emit('toast', { key: 'not_enough' }); this.sfx.play('sfx_deny'); return false; }
    s.gold -= cost;
    const prevInfo = this.info();
    this.prevBg = prevInfo.stage.bg;
    s.lv += 1;
    const inf = this.info(); // next theme in the 12 bright fruit-shop worlds (session offset + new level)
    // the new shop gets a fresh 4-fruit line and new rabbit faces too (never the same faces as before)
    const prev = this.session || {};
    const fruits = pickSessionFruits(prev.fruits || null);
    const rabs = pickRabbits(9, [].concat(prev.crew || [], prev.mascots || []));
    this.session = Object.assign({}, prev, { v: 2, fruits, crew: rabs.slice(0, 4), mascots: rabs.slice(4, 9) });
    s.session = this.session;
    s.bins = fruits.map((f) => ({ fruit: f, tier: 1, count: 0 }));
    this.binFx = [0, 1, 2, 3].map(() => ({ pulse: 0, tierUp: 0 }));
    this._syncCrewSeen();
    const bonus = Math.round(this.tapValue() * 12);
    this.addGold(bonus, 360, 470, { color: '#7FF3FF', size: 34 });
    this.bgFade = 1;
    this.shake = Math.max(this.shake, 0.5);
    this.flash = Math.max(this.flash, 0.45);
    this.spawnConfetti(360, 320, 46);
    this.spawnSparkles(360, 500, 30, ['#37E6FF', '#FF3EA5', '#FFD23F', '#FFFFFF'], 320);
    saveRemix({ themeOffset: this.session.themeOffset, fruits: fruits.slice(), crew: this.session.crew.slice(), mascots: this.session.mascots.slice() });
    this.dirty = true;
    this.persist();
    this.sfx.play('sfx_expand');
    this.sfx.vibrate('medium');
    this.emit('expanded', { lv: s.lv, tier: inf.tier, stage: inf.stage, bonus, fruits: fruits.slice(), stageIdx: inf.idx });
    return true;
  }

  // ---------- main update ----------
  update(dt) {
    if (this.paused) return;
    dt = Math.min(dt, 0.08);
    this.t += dt;

    // timers / fx
    if (this.comboT > 0) { this.comboT -= dt; if (this.comboT <= 0) { this.comboT = 0; this.combo = 0; } }
    if (this.feverT > 0) {
      this.feverT -= dt;
      if (this.feverT <= 0) { this.feverT = 0; this.feverGauge = 0; this.emit('fever-end'); }
    }
    // Sweet Challenge mini-events (tick only while the play screen is live)
    if (this.playing) {
      if (this.event) {
        this.event.t -= dt;
        if (this.event.t <= 0) {
          const ended = this.event.type;
          this.event = null;
          this.eventNext = this.eventGap * (0.6 + Math.random() * 0.8);
          this.emit('event-end', { type: ended });
        }
      } else {
        this.eventNext -= dt;
        if (this.eventNext <= 0) this.startEvent();
      }
    }
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 1.6);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.8);
    if (this.bgFade > 0) this.bgFade = Math.max(0, this.bgFade - dt / 1.0);
    for (let i = 0; i < 4; i++) {
      if (this.crewFx[i] > 0) this.crewFx[i] = Math.max(0, this.crewFx[i] - dt / 0.45);
      const f = this.binFx[i];
      if (f.pulse > 0) f.pulse = Math.max(0, f.pulse - dt / 0.28);
      if (f.tierUp > 0) f.tierUp = Math.max(0, f.tierUp - dt / 0.55);
    }

    // spawning
    this.spawnT -= dt;
    if (this.spawnT <= 0) {
      this.spawnJelly();
      this.spawnT = this.spawnInterval();
    }

    // jellies
    const spd = this.beltSpeedPx();
    for (let i = this.jellies.length - 1; i >= 0; i--) {
      const j = this.jellies[i];
      if (j.state === 'belt') {
        j.x += spd * dt;
        if (j.x > C.BELT_END_X) {
          // passed the end of the line — slips away with a tiny splash (no penalty in an idle game)
          this.spawnSplash(C.BELT_END_X - 20, j.y + 20, '#BFC8FF', 4, 0.4);
          this.jellies.splice(i, 1);
        }
      } else if (j.state === 'fly') {
        j.t += dt / j.dur;
        if (j.t >= 1) { this._landJelly(j); this.jellies.splice(i, 1); }
      } else if (j.state === 'flyCoin') {
        j.t += dt / j.dur;
        if (j.t >= 1) this.jellies.splice(i, 1);
      } else if (j.state === 'gone') {
        this.jellies.splice(i, 1);
      }
    }

    // crew auto-pack timers
    const cc = this.crewCount();
    const ci = this.crewInterval();
    for (let i = 0; i < cc; i++) {
      this.crewT[i] -= dt;
      if (this.crewT[i] <= 0) {
        this.crewT[i] += ci;
        if (this.crewT[i] <= 0) this.crewT[i] = ci;
        this._crewPack(i);
      }
    }

    // particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) { this.particles.splice(i, 1); continue; }
      p.vy += (p.g || 0) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.vr) p.rot += p.vr * dt;
    }
    // floating texts
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.life -= dt;
      if (f.life <= 0) { this.floats.splice(i, 1); continue; }
      f.y += (f.vy || -60) * dt;
    }
    // coin sprites flying to the counter
    for (let i = this.coinFly.length - 1; i >= 0; i--) {
      const c = this.coinFly[i];
      c.t += dt / c.dur;
      if (c.t >= 1) { this.coinFly.splice(i, 1); continue; }
    }
  }
}
