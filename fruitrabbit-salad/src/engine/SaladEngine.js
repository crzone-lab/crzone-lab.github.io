// FruitRabbit Salad Brawl — Complete Bowl, Merge, Rotation, Adjacency, Calorie, 52-Recipe & 8-Round Auto-Battle Engine
import {
  ING,
  ING_LIST,
  RECIPES,
  HERO_CLASSES,
  HEROES,
  HERO_MAP,
  GRADES,
  TIER,
  EFF,
  EFF_KEYS,
  BAND,
  FIVE_COLOR,
  BOWL_STAGES,
  ENEMIES,
  BOSSES,
  ROUNDS,
  CHAPTERS,
  GMUL,
  ingPrice,
  chapterHpMult,
} from '../data/saladData.js';
import { detectBrowserLang, getT } from '../data/i18n.js';

const SAVE_KEY = 'fruitrabbit_salad_brawl_save_v1';

// Daily challenge pool (deterministic per calendar date, full 5 languages!)
const DAILY_POOL = [
  {
    id: 'light_clear',
    ko: '300 kcal 미만(가벼운 한 그릇)으로 1라운드 이상 승리',
    en: 'Win a round under 300 kcal (Light Bowl)',
    ja: '300 kcal未満（低カロリー）で1ラウンド以上勝利',
    zh: '以300 kcal以下（轻食碗）赢得至少1回合',
    vi: 'Thắng 1 vòng với tô dưới 300 kcal (Nhẹ)',
    rewardSeeds: 30,
  },
  {
    id: 'balanced_clear',
    ko: '균형 잡힌 한 끼(300~499 kcal)로 전투 승리',
    en: 'Win a round with a Balanced Bowl (300–499 kcal)',
    ja: 'バランス食（300~499 kcal）でバトル勝利',
    zh: '以均衡碗（300~499 kcal）赢得战斗',
    vi: 'Thắng 1 vòng với tô Cân bằng (300–499 kcal)',
    rewardSeeds: 35,
  },
  {
    id: 'recipe_fire',
    ko: '스페셜 레시피 1종 이상 발동',
    en: 'Trigger at least 1 Special Salad Recipe',
    ja: 'スペシャルレシピを1種以上発動',
    zh: '触发至少1道特制沙拉食谱',
    vi: 'Kích hoạt ít nhất 1 công thức salad đặc biệt',
    rewardSeeds: 35,
  },
  {
    id: 'merge_t2',
    ko: '재료 머지(L2 이상) 2회 이상 달성',
    en: 'Merge ingredients 2+ times in one run',
    ja: '1プレイ中に食材を2回以上合体（L2以上）',
    zh: '单局内合成食材2次以上（L2以上）',
    vi: 'Ghép nguyên liệu từ 2 lần trở lên (L2+)',
    rewardSeeds: 30,
  },
];

export class SaladEngine {
  constructor(sfx) {
    this.sfx = sfx;
    this.listeners = new Set();
    this.meta = this._defaultMeta();
    this._load();
    this.run = null;
    this.resetRun(this.meta.chapter || 1);
  }

  _defaultMeta() {
    const unlockedHeroes = HEROES.filter((h) => h.starter).map((h) => h.id);
    return {
      version: 1,
      lastSeen: Date.now(),
      lang: detectBrowserLang(),
      langUserChosen: false,
      sound: true,
      bgm: true,
      vibrate: true,
      autoUlt: true,
      coins: 120,
      totalCoins: 120,
      seeds: 80,
      equipped: 'watermelon',
      heroLv: Object.fromEntries(unlockedHeroes.map((k) => [k, 1])),
      unlockedHeroes,
      bowlStart: 0, // 0=3x3, 1=3x4, 2=4x4, 3=4x5
      chapter: 1,
      chaptersCleared: [],
      codex: {}, // recipeId -> times fired
      dailyDoneDate: '',
      featuredDoneDate: '',
      attendance: { streak: 0, lastDate: '' },
      stats: { runs: 0, wins: 0, bestRound: 0, bestEndlessRound: 0, maxKcal: 0, bestScore: 0 },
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
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        const def = this._defaultMeta();
        this.meta = {
          ...def,
          ...saved,
          heroLv: { ...def.heroLv, ...(saved.heroLv || {}) },
          codex: { ...(saved.codex || {}) },
          attendance: { ...def.attendance, ...(saved.attendance || {}) },
          stats: { ...def.stats, ...(saved.stats || {}) },
        };
        if (!this.meta.langUserChosen) this.meta.lang = detectBrowserLang();
        this.sfx.enabled = this.meta.sound !== false;
        this.sfx.bgmEnabled = this.meta.bgm !== false;
        this.sfx.hapticsEnabled = this.meta.vibrate !== false;
      }
    } catch {}
  }

  save() {
    try {
      this.meta.lastSeen = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.meta));
    } catch {}
  }

  resetSave() {
    localStorage.removeItem(SAVE_KEY);
    this.meta = this._defaultMeta();
    this.resetRun(1);
    this.emit('full_refresh');
  }

  getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  }

  getTodayChallenge() {
    const d = new Date();
    const key = this.getTodayKey();
    const idx = (d.getFullYear() + d.getMonth() * 31 + d.getDate()) % DAILY_POOL.length;
    return { ...DAILY_POOL[idx], dateKey: key, done: this.meta.dailyDoneDate === key };
  }

  // Feature #2: Today's Featured Signature Recipe (deterministic from 52 recipes)
  getTodayFeaturedRecipe() {
    const d = new Date();
    const key = this.getTodayKey();
    const idx = (d.getFullYear() * 7 + (d.getMonth() + 1) * 19 + d.getDate() * 3) % RECIPES.length;
    return { recipe: RECIPES[idx], dateKey: key, done: this.meta.featuredDoneDate === key };
  }

  // Feature #1: 7-Day Daily Check-In Bonus
  getAttendanceStatus() {
    const rewards = [
      { day: 1, coins: 80, seeds: 0, label: '🪙80' },
      { day: 2, coins: 0, seeds: 25, label: '🌱25' },
      { day: 3, coins: 150, seeds: 0, label: '🪙150' },
      { day: 4, coins: 0, seeds: 40, label: '🌱40' },
      { day: 5, coins: 250, seeds: 0, label: '🪙250' },
      { day: 6, coins: 0, seeds: 60, label: '🌱60' },
      { day: 7, coins: 0, seeds: 120, heroGift: true, label: '🐰+🌱120' },
    ];
    const att = this.meta.attendance || { streak: 0, lastDate: '' };
    const today = this.getTodayKey();
    const claimedToday = att.lastDate === today;
    const nextDay = claimedToday ? ((att.streak - 1) % 7) + 1 : (att.streak % 7) + 1;
    return { rewards, streak: att.streak, claimedToday, nextDay };
  }

  claimAttendance() {
    const st = this.getAttendanceStatus();
    if (st.claimedToday) return false;
    const rew = st.rewards[st.nextDay - 1];
    this.meta.attendance = { streak: (st.streak || 0) + 1, lastDate: this.getTodayKey() };
    if (rew.coins) {
      this.meta.coins += rew.coins;
      this.meta.totalCoins += rew.coins;
    }
    if (rew.seeds) this.meta.seeds += rew.seeds;
    let extraMsg = '';
    if (rew.heroGift) {
      const locked = HEROES.filter((h) => !this.meta.unlockedHeroes.includes(h.id));
      if (locked.length > 0) {
        const pick = locked[Math.floor(Math.random() * locked.length)];
        this.meta.unlockedHeroes.push(pick.id);
        this.meta.heroLv[pick.id] = 1;
        extraMsg = ` + 🐰${this.meta.lang === 'ko' ? pick.ko : pick.en}`;
      } else {
        this.meta.seeds += 60;
      }
    }
    this.sfx.recipe();
    this.save();
    this.emit('toast_raw', `📅 Day ${rew.day} ${rew.label}${extraMsg}!`);
    this.emit('meta_changed');
    return true;
  }

  _completeDailyIfMatched(check) {
    const ch = this.getTodayChallenge();
    if (ch.done || ch.id !== check) return;
    this.meta.dailyDoneDate = ch.dateKey;
    this.meta.seeds += ch.rewardSeeds;
    this.save();
    this.sfx.recipe();
    this.emit('toast_raw', `🍽️ ${getT(this.meta.lang, 'dailyClearToast')} +${ch.rewardSeeds}🌱`);
  }

  // --- Run & Bowl Initialization ---
  resetRun(chapterNum = this.meta.chapter || 1) {
    this.meta.chapter = chapterNum;
    const ch = CHAPTERS[chapterNum - 1] || CHAPTERS[0];
    const heroDef = HERO_MAP[this.meta.equipped] || HEROES[0];
    const cls = HERO_CLASSES[heroDef.cls];
    const stageIdx = Math.min(3, this.meta.bowlStart || 0);
    const dim = BOWL_STAGES[stageIdx];

    this.run = {
      chapter: ch,
      hero: heroDef,
      heroCls: cls,
      round: 1,
      maxRounds: 8,
      endless: false,
      phase: 'prep', // 'prep' | 'card' | 'battle' | 'ended'
      bowlStage: stageIdx,
      w: dim.w,
      h: dim.h,
      items: [], // { uid, id, tier, col, row, rot(0|1), curHp, maxHp, cd }
      nextUid: 1,
      selectedUid: null,
      gold: 16, // Starting run coins for R1 shop
      freshness: 100,
      maxFreshness: 100,
      score: 0,
      speed: 1,
      ultGauge: 0,
      ultActiveTimer: 0,
      shieldTimer: 0,
      slowAllTimer: 0,
      shop: [], // { idx, id, price, locked, bought }
      mergesInRun: 0,
      revivedOnce: false,
      ended: null, // null | 'win' | 'lose'
      cardData: null,
      firedRecipes: [],
      // Live battle entities
      enemies: [],
      projectiles: [],
      effects: [],
      spawnQueue: [],
      spawnTimer: 0,
      battleTime: 0,
      healerTick: 0,
      roundCoinsEarned: 0,
    };

    // Starter items so player immediately sees Veg + Fruit synergy & can place/merge right away!
    this.placeItem('romaine', 0, 0, 1, 0, true);
    this.placeItem('strawberry', 2, 0, 1, 0, true);
    if (ch.gimmick?.freeStart) {
      this.run.gold += 8;
    }

    this._rollShop(true);
    this.emit('run_changed');
  }

  // --- Grid Occupancy & Rotation ---
  getItemSize(id, rot = 0) {
    const d = ING[id];
    if (!d) return [1, 1];
    const [w, h] = d.size;
    return rot && w !== h ? [h, w] : [w, h];
  }

  _cellsOf(col, row, w, h) {
    const out = [];
    for (let dy = 0; dy < h; dy++) {
      for (let dx = 0; dx < w; dx++) {
        out.push([col + dx, row + dy]);
      }
    }
    return out;
  }

  atCell(col, row, ignoreUid = null) {
    for (const it of this.run.items) {
      if (it.uid === ignoreUid) continue;
      const [iw, ih] = this.getItemSize(it.id, it.rot);
      if (col >= it.col && col < it.col + iw && row >= it.row && row < it.row + ih) {
        return it;
      }
    }
    return null;
  }

  canPlaceAt(id, col, row, rot = 0, ignoreUid = null) {
    const [iw, ih] = this.getItemSize(id, rot);
    if (col < 0 || row < 0 || col + iw > this.run.w || row + ih > this.run.h) return false;
    for (const [cx, cy] of this._cellsOf(col, row, iw, ih)) {
      if (this.atCell(cx, cy, ignoreUid)) return false;
    }
    return true;
  }

  findAutoSpot(id, preferredRot = 0) {
    for (const rot of [preferredRot, preferredRot ? 0 : 1]) {
      for (let r = 0; r < this.run.h; r++) {
        for (let c = 0; c < this.run.w; c++) {
          if (this.canPlaceAt(id, c, r, rot)) return { col: c, row: r, rot };
        }
      }
    }
    return null;
  }

  placeItem(id, col, row, tier = 1, rot = 0, silent = false) {
    if (!this.canPlaceAt(id, col, row, rot)) return null;
    const item = { uid: this.run.nextUid++, id, tier, col, row, rot, curHp: 100, maxHp: 100, cd: 0 };
    this.run.items.push(item);
    if (!silent) {
      if (ING[id]?.group === 'dressing') this.sfx.dressing();
      else this.sfx.place();
      this.emit('board_changed');
    }
    return item;
  }

  // Rotate a placed 1x2 <-> 2x1 item in place (or nearest free neighbor)
  rotateSelected() {
    if (!this.run || this.run.phase !== 'prep' || !this.run.selectedUid) return false;
    const it = this.run.items.find((x) => x.uid === this.run.selectedUid);
    if (!it) return false;
    const d = ING[it.id];
    if (!d || d.size[0] === d.size[1]) return false;
    const nextRot = it.rot ? 0 : 1;
    // Try same anchor, then nudge by -1 on col/row if against border
    const offsets = [[0, 0], [-1, 0], [0, -1], [1, 0], [0, 1]];
    for (const [dc, dr] of offsets) {
      if (this.canPlaceAt(it.id, it.col + dc, it.row + dr, nextRot, it.uid)) {
        it.col += dc;
        it.row += dr;
        it.rot = nextRot;
        this.sfx.rotate();
        this.emit('board_changed');
        return true;
      }
    }
    this.emit('toast', 'bowlFull');
    return false;
  }

  // Unified Drop: Merge if identical id & tier, Move if empty, Swap if same footprint
  moveOrMergeItem(uid, targetCol, targetRow) {
    if (!this.run || this.run.phase !== 'prep') return false;
    const src = this.run.items.find((x) => x.uid === uid);
    if (!src) return false;

    const target = this.atCell(targetCol, targetRow, uid);
    // 1. Merge!
    if (target && target.id === src.id && target.tier === src.tier && target.tier < 4) {
      target.tier += 1;
      this.run.items = this.run.items.filter((x) => x.uid !== src.uid);
      this.run.selectedUid = target.uid;
      this.run.mergesInRun += 1;
      this.sfx.merge(target.tier);
      if (this.run.mergesInRun >= 2) this._completeDailyIfMatched('merge_t2');
      this.emit('board_changed', { mergedUid: target.uid });
      return true;
    }

    // 2. Move to empty spot
    if (this.canPlaceAt(src.id, targetCol, targetRow, src.rot, src.uid)) {
      src.col = targetCol;
      src.row = targetRow;
      this.run.selectedUid = src.uid;
      this.sfx.place();
      this.emit('board_changed');
      return true;
    }

    // 3. Swap with another item if both fit in swapped positions
    if (target) {
      const oldCol = src.col;
      const oldRow = src.row;
      const tCol = target.col;
      const tRow = target.row;
      // Temporarily remove both to test swap
      const backup = this.run.items;
      this.run.items = backup.filter((x) => x.uid !== src.uid && x.uid !== target.uid);
      const okA = this.canPlaceAt(src.id, tCol, tRow, src.rot);
      const okB = this.canPlaceAt(target.id, oldCol, oldRow, target.rot);
      this.run.items = backup;
      if (okA && okB) {
        src.col = tCol; src.row = tRow;
        target.col = oldCol; target.row = oldRow;
        this.run.selectedUid = src.uid;
        this.sfx.swap();
        this.emit('board_changed');
        return true;
      }
    }
    return false;
  }

  sellItem(uid) {
    if (!this.run || this.run.phase !== 'prep') return false;
    const idx = this.run.items.findIndex((x) => x.uid === uid);
    if (idx === -1) return false;
    const it = this.run.items[idx];
    const refund = Math.max(1, Math.floor(ingPrice(it.id) * 0.5 * it.tier));
    this.run.items.splice(idx, 1);
    this.run.gold += refund;
    if (this.run.selectedUid === uid) this.run.selectedUid = null;
    this.sfx.trash();
    this.emit('board_changed');
    return true;
  }

  // --- Shop (3 or 4 slots + Lock + Smart Recipe Hint) ---
  getRerollCost() {
    return this.run?.chapter?.gimmick?.rerollCost || 2;
  }

  _pickShopIngId() {
    // Weighted by round so early rounds give veggies/fruits/caesar starters, later rounds mix all 34!
    if (this.run.round <= 2 && Math.random() < 0.55) {
      const early = ['romaine', 'cabbage', 'strawberry', 'cherry_tomato', 'watermelon', 'crouton', 'feta', 'egg', 'olive_oil', 'almond', 'cucumber', 'carrot', 'balsamic'];
      return early[Math.floor(Math.random() * early.length)];
    }
    return ING_LIST[Math.floor(Math.random() * ING_LIST.length)].id;
  }

  _rollShop(forceAll = false) {
    const slotCount = this.run.hero.cls === 'support' ? 4 : 3;
    const prev = this.run.shop || [];
    const next = [];
    for (let i = 0; i < slotCount; i++) {
      if (!forceAll && prev[i] && prev[i].locked && !prev[i].bought) {
        next.push({ ...prev[i], idx: i });
      } else {
        const id = this._pickShopIngId();
        next.push({ idx: i, id, price: ingPrice(id), locked: false, bought: false });
      }
    }
    this.run.shop = next;
  }

  rerollShop() {
    if (!this.run || this.run.phase !== 'prep') return false;
    const cost = this.getRerollCost();
    if (this.run.gold < cost) {
      this.emit('toast', 'notEnoughCoins');
      return false;
    }
    this.run.gold -= cost;
    this._rollShop(false);
    this.sfx.tap();
    this.emit('shop_changed');
    return true;
  }

  toggleShopLock(idx) {
    const slot = this.run?.shop?.[idx];
    if (!slot || slot.bought) return;
    slot.locked = !slot.locked;
    this.sfx.tap();
    this.emit('shop_changed');
  }

  // Smart Competitive Enhancement #3: Check if buying `ingId` completes or advances a 52-recipe combo!
  getShopRecipeHint(ingId) {
    const owned = new Set(this.run.items.map((x) => x.id));
    if (owned.has(ingId)) return null;
    const withNew = new Set([...owned, ingId]);
    let best = null;
    for (const r of RECIPES) {
      if (!r.need.includes(ingId)) continue;
      const haveBefore = r.need.filter((k) => owned.has(k)).length;
      const haveAfter = r.need.filter((k) => withNew.has(k)).length;
      if (haveAfter === r.need.length) {
        return { type: 'complete', recipe: r, have: haveAfter, total: r.need.length };
      }
      if (haveBefore >= 1 && r.need.length - haveAfter <= 2) {
        if (!best || haveAfter / r.need.length > best.have / best.total) {
          best = { type: 'near', recipe: r, have: haveAfter, total: r.need.length };
        }
      }
    }
    return best;
  }

  buyShopSlot(idx, targetCol = null, targetRow = null) {
    if (!this.run || this.run.phase !== 'prep') return false;
    const slot = this.run.shop[idx];
    if (!slot || slot.bought) return false;
    if (this.run.gold < slot.price) {
      this.emit('toast', 'notEnoughCoins');
      return false;
    }

    // Check if dropping directly onto an identical L1 item to auto-merge!
    if (targetCol !== null && targetRow !== null) {
      const existing = this.atCell(targetCol, targetRow);
      if (existing && existing.id === slot.id && existing.tier === 1) {
        this.run.gold -= slot.price;
        slot.bought = true;
        slot.locked = false;
        existing.tier = 2;
        this.run.selectedUid = existing.uid;
        this.run.mergesInRun += 1;
        this.sfx.merge(2);
        if (this.run.mergesInRun >= 2) this._completeDailyIfMatched('merge_t2');
        this.emit('board_changed', { mergedUid: existing.uid });
        return true;
      }
      if (this.canPlaceAt(slot.id, targetCol, targetRow, 0)) {
        this.run.gold -= slot.price;
        slot.bought = true;
        slot.locked = false;
        const placed = this.placeItem(slot.id, targetCol, targetRow, 1, 0);
        this.run.selectedUid = placed?.uid || null;
        return true;
      }
    }

    // Auto-place in first free spot (or merge into existing L1 if board is full!)
    const spot = this.findAutoSpot(slot.id, 0);
    if (spot) {
      this.run.gold -= slot.price;
      slot.bought = true;
      slot.locked = false;
      const placed = this.placeItem(slot.id, spot.col, spot.row, 1, spot.rot);
      this.run.selectedUid = placed?.uid || null;
      return true;
    }
    // If full, allow direct merge with any L1 copy on board!
    const l1Match = this.run.items.find((x) => x.id === slot.id && x.tier === 1);
    if (l1Match) {
      this.run.gold -= slot.price;
      slot.bought = true;
      slot.locked = false;
      l1Match.tier = 2;
      this.run.selectedUid = l1Match.uid;
      this.run.mergesInRun += 1;
      this.sfx.merge(2);
      this.emit('board_changed', { mergedUid: l1Match.uid });
      return true;
    }

    this.emit('toast', 'bowlFull');
    return false;
  }

  // --- Calorie, Efficacy, 7 Adjacency Synergies & 52-Recipe Evaluation ---
  _areAdjacent(a, b) {
    if (a.uid === b.uid) return false;
    const [aw, ah] = this.getItemSize(a.id, a.rot);
    const [bw, bh] = this.getItemSize(b.id, b.rot);
    for (const [ax, ay] of this._cellsOf(a.col, a.row, aw, ah)) {
      for (const [bx, by] of this._cellsOf(b.col, b.row, bw, bh)) {
        if (Math.abs(ax - bx) + Math.abs(ay - by) === 1) return true;
      }
    }
    return false;
  }

  evaluateBowl() {
    const items = this.run.items;
    let totalKcal = 0;
    let totalGrams = 0;
    const counts = { eye: 0, skin: 0, gut: 0, imm: 0, diet: 0 };

    for (const it of items) {
      const d = ING[it.id];
      if (!d) continue;
      totalKcal += d.kcal;
      totalGrams += d.grams || 50;
      for (const e of d.efficacy) counts[e]++;
    }

    const density = totalGrams > 0 ? Math.round((totalKcal / totalGrams) * 100) : 0;
    const band = totalKcal < 300 ? BAND.light : totalKcal < 500 ? BAND.balanced : BAND.heavy;
    const fiveColor = EFF_KEYS.every((k) => counts[k] >= 2);

    const effBonus = { atk: 0, hp: 0, aspd: 0, crit: 0, regen: 0, cdr: 0 };
    for (const k of EFF_KEYS) {
      const def = EFF[k];
      effBonus[def.stat] += Math.min(def.cap, def.per * counts[k]);
    }
    if (fiveColor) {
      effBonus.atk += FIVE_COLOR.atk;
      effBonus.hp += FIVE_COLOR.hp;
      effBonus.aspd += FIVE_COLOR.aspd;
      effBonus.crit += FIVE_COLOR.crit;
    }

    // Check 52 Special Recipes!
    const ownedIds = new Set(items.map((x) => x.id));
    const fired = RECIPES.filter((r) => r.need.every((k) => ownedIds.has(k)));
    const recBonus = { atk: 0, hp: 0, aspd: 0, crit: 0, regen: 0, vegDef: 0, cdr: 0, gold: 0, score: 0 };
    for (const r of fired) {
      const b = r.buff;
      if (b.type === 'team_atk') recBonus.atk += b.value;
      else if (b.type === 'team_hp') recBonus.hp += b.value;
      else if (b.type === 'team_aspd') recBonus.aspd += b.value;
      else if (b.type === 'team_crit') recBonus.crit += b.value;
      else if (b.type === 'team_regen') recBonus.regen += b.value;
      else if (b.type === 'team_def') recBonus.vegDef += b.value;
      else if (b.type === 'hero_cdr') recBonus.cdr += b.value;
      else if (b.type === 'gold_round') recBonus.gold += b.value;
      else if (b.type === 'score_pct') recBonus.score += b.value;
    }

    // Per-item 7 Adjacency Rules
    const dressingMul = this.run.hero.cls === 'support' ? 1.5 : 1.0;
    const nutCount = items.filter((x) => ING[x.id]?.group === 'nut').length;
    const vegCount = items.filter((x) => ING[x.id]?.group === 'veg').length;
    const fruitCount = items.filter((x) => ING[x.id]?.group === 'fruit').length;

    const perItemBuffs = new Map();
    for (const it of items) {
      const d = ING[it.id];
      const b = { atk: 0, hp: 0, aspd: 0, crit: 0, regen: 0, vegDef: 0, cdr: 0, auraCount: 0 };
      let dressingHits = 0;
      for (const other of items) {
        if (!this._areAdjacent(it, other)) continue;
        const od = ING[other.id];
        // Rule 1: Fresh Combo (Veg touching Fruit)
        if ((d.group === 'veg' && od.group === 'fruit') || (d.group === 'fruit' && od.group === 'veg')) {
          b.atk += 0.08;
          b.hp += 0.08;
          b.auraCount++;
        }
        // Rule 2 & 3: Nut & Dressing Auras
        if (od.aura) {
          const tierBoost = other.tier >= 2 ? 1.25 : 1.0;
          const nutCluster = od.group === 'nut' && nutCount >= 3 ? 1.5 : 1.0;
          const mult = (od.group === 'dressing' ? dressingMul : nutCluster) * tierBoost;
          b[od.aura.type] = (b[od.aura.type] || 0) + od.aura.value * mult;
          b.auraCount++;
          if (od.group === 'dressing') dressingHits++;
        }
      }
      // Rule 4 & 5: Veg 3-cluster / Fruit 3-cluster
      if (d.group === 'veg' && vegCount >= 3) b.vegDef += 0.15;
      if (d.group === 'fruit' && fruitCount >= 3) b.atk += 0.12;
      // Rule 7: Double dressing overlap ×1.5
      if (dressingHits >= 2) {
        b.atk *= 1.5; b.hp *= 1.5; b.aspd *= 1.5; b.crit *= 1.5;
      }
      perItemBuffs.set(it.uid, b);
    }

    return { kcal: totalKcal, grams: totalGrams, density, band, counts, fiveColor, effBonus, fired, recBonus, perItemBuffs };
  }

  // --- Assembly Card Phase ---
  openAssemblyCard() {
    if (!this.run || this.run.phase !== 'prep') return;
    if (this.run.items.length === 0) {
      this.emit('toast', 'needOneItem');
      return;
    }
    const card = this.evaluateBowl();
    this.run.cardData = card;
    this.run.firedRecipes = card.fired;

    // Unlock newly discovered recipes in Codex (+5 coin bonus each!)
    let newDiscoveries = 0;
    for (const r of card.fired) {
      if (!this.meta.codex[r.id]) {
        this.meta.codex[r.id] = 1;
        this.run.gold += 5;
        newDiscoveries++;
      } else {
        this.meta.codex[r.id] += 1;
      }
    }
    if (card.kcal > (this.meta.stats.maxKcal || 0)) this.meta.stats.maxKcal = card.kcal;
    if (card.fired.length > 0) this._completeDailyIfMatched('recipe_fire');

    // Check Today's Featured Signature Recipe (×2 Bonus!)
    const feat = this.getTodayFeaturedRecipe();
    if (!feat.done && card.fired.some((r) => r.id === feat.recipe.id)) {
      this.meta.featuredDoneDate = feat.dateKey;
      this.meta.seeds += 35;
      this.run.gold += 10;
      this.sfx.recipe();
      this.emit('toast', 'featuredToast');
    } else if (newDiscoveries > 0) {
      this.sfx.recipe();
      this.emit('toast', 'newRecipeToast');
    } else {
      this.sfx.place();
    }
    this.save();
    this.run.phase = 'card';
    this.emit('card_opened', card);
  }

  // --- Start Round Auto-Battle (4-Lane Canvas Combat) ---
  startRoundBattle() {
    if (!this.run || (this.run.phase !== 'card' && this.run.phase !== 'prep')) return;
    const card = this.run.cardData || this.evaluateBowl();
    this.run.cardData = card;
    this.run.phase = 'battle';
    this.run.enemies = [];
    this.run.projectiles = [];
    this.run.effects = [];
    this.run.battleTime = 0;
    this.run.healerTick = 0;

    // Compute final unit combat stats
    const hLv = this.meta.heroLv[this.run.hero.id] || 1;
    const hGrade = GRADES[this.run.hero.grade]?.mul || 1.0;
    const heroScale = hGrade * (1 + (hLv - 1) * 0.05);
    const codexBonus = Object.keys(this.meta.codex).length >= 52 ? 0.05 : 0;

    for (const it of this.run.items) {
      const d = ING[it.id];
      const t = TIER[it.tier]?.mul || 1.0;
      const adj = card.perItemBuffs.get(it.uid) || { atk: 0, hp: 0, aspd: 0, crit: 0 };
      const heroAtkMult = this.run.hero.cls === 'striker' && d.group === 'fruit' ? 1.18 : 1.0;
      const heroHpMult = this.run.hero.cls === 'tanker' ? 1.25 : 1.0;
      const chCrit = this.run.chapter.gimmick?.crit || 0;

      const cells = d.size[0] * d.size[1];
      const baseHp = Math.round((cells * 40 + d.kcal * 2.2) * (GMUL[d.group] || 1));
      it.maxHp = Math.round(baseHp * t * (1 + card.effBonus.hp + adj.hp + card.band.hp + card.recBonus.hp + codexBonus) * heroHpMult);
      it.curHp = it.maxHp;
      it.atk = d.atk > 0
        ? Math.round(d.atk * t * heroScale * heroAtkMult * (1 + card.effBonus.atk + adj.atk + card.band.atk + card.recBonus.atk + codexBonus))
        : 0;
      const aspdMul = Math.max(0.5, 1 + card.effBonus.aspd + adj.aspd + card.band.aspd + card.recBonus.aspd);
      it.interval = d.interval > 0 ? Math.max(0.28, d.interval / aspdMul) : 99;
      it.crit = Math.min(0.65, d.crit + card.effBonus.crit + adj.crit + card.recBonus.crit + chCrit);
      it.splash = d.splash || 0;
      it.vegDef = (d.group === 'veg' ? (adj.vegDef || 0) + (card.recBonus.vegDef || 0) + (this.run.hero.cls === 'tanker' ? 0.10 : 0) + (this.run.chapter.gimmick?.vegDef || 0) : 0);
      it.cd = Math.random() * 0.35;
    }

    // Build enemy spawn queue for current round (supports Endless Mode R9+!)
    const isEndlessRound = this.run.round > 8;
    const baseDef = ROUNDS[Math.min(7, this.run.round - 1)] || ROUNDS[0];
    const endlessScale = isEndlessRound ? Math.pow(1.22, this.run.round - 8) : 1.0;
    const rDef = isEndlessRound
      ? {
          n: this.run.round,
          count: Math.min(28, baseDef.count + (this.run.round - 8) * 2),
          hp: Math.round(baseDef.hp * endlessScale),
          speed: Math.min(1.45, baseDef.speed + (this.run.round - 8) * 0.03),
          leak: baseDef.leak + 1,
          coin: baseDef.coin + 2,
          spawnSec: baseDef.spawnSec,
          boss: this.run.round % 4 === 0 ? (this.run.round % 8 === 0 ? 'sour_queen' : 'lemon_king') : null,
        }
      : baseDef;
    const chMult = chapterHpMult(this.run.chapter.n);
    const queue = [];

    if (rDef.boss) {
      const bossKey = (rDef.n === 4 && this.run.chapter.n % 3 === 2) ? 'mold_jelly' : rDef.boss;
      const bDef = BOSSES[bossKey];
      queue.push({
        isBoss: true,
        type: bossKey,
        hp: Math.round(rDef.hp * bDef.hpMult * chMult),
        speed: bDef.speed,
        leak: bDef.leak,
        size: bDef.size,
        armor: bDef.shield ? 0.25 : 0.1,
        lane: Math.floor(this.run.w / 2),
        split: bDef.split || 0,
      });
    }

    for (let i = 0; i < rDef.count; i++) {
      let type = 'sour_drop';
      if (rDef.n === 4 && i % 3 === 0) type = 'sticky_jelly';
      else if (rDef.n >= 6 && i % 5 === 0) type = 'stink_bubble';
      else if (rDef.n >= 7 && i % 6 === 1) type = 'mold_blob';
      const eDef = ENEMIES[type];
      queue.push({
        isBoss: false,
        type,
        hp: Math.round(rDef.hp * eDef.hp * chMult),
        speed: rDef.speed * eDef.speed,
        leak: Math.round(rDef.leak * eDef.leak),
        size: eDef.size,
        armor: eDef.armor || 0,
        lane: i % this.run.w,
        split: eDef.split || 0,
      });
    }

    this.run.spawnQueue = queue;
    this.run.spawnTimer = 0.25;
    this.sfx.place();
    this.emit('battle_started');
  }

  castUltimate() {
    const r = this.run;
    if (!r || r.phase !== 'battle' || r.ultGauge < 100) return false;
    r.ultGauge = 0;
    const cls = r.hero.cls;
    this.sfx.ult();

    if (cls === 'tanker') {
      r.shieldTimer = 2.5;
    } else if (cls === 'striker') {
      r.ultActiveTimer = 4.0;
    } else if (cls === 'support') {
      r.slowAllTimer = 3.5;
    } else if (cls === 'healer') {
      r.freshness = Math.min(r.maxFreshness, r.freshness + 12);
      for (const it of r.items) it.curHp = Math.min(it.maxHp, it.curHp + it.maxHp * 0.3);
    } else if (cls === 'speed') {
      // Execute up to 3 lowest-HP enemies!
      const sorted = [...r.enemies].sort((a, b) => a.hp - b.hp).slice(0, 3);
      for (const e of sorted) e.hp = 0;
    }
    r.effects.push({ type: 'ult', x: 540, y: 380, life: 0.7, maxLife: 0.7 });
    this.emit('ult_cast', cls);
    return true;
  }

  toggleSpeed() {
    if (!this.run) return;
    this.run.speed = this.run.speed === 1 ? 2 : 1;
    this.sfx.tap();
    this.emit('hud_dirty');
  }

  // Feature #3: Endless Chef Mode (R9+) after clearing Round 8!
  startEndless() {
    const r = this.run;
    if (!r || r.ended !== 'win') return;
    r.endless = true;
    r.ended = null;
    r.round = 9;
    r.freshness = Math.min(r.maxFreshness, r.freshness + 20);
    r.gold += 12;
    r.bowlStage = 3;
    const dim = BOWL_STAGES[3];
    r.w = dim.w;
    r.h = dim.h;
    r.enemies = [];
    r.projectiles = [];
    r.spawnQueue = [];
    r.phase = 'prep';
    this._rollShop(false);
    this.sfx.recipe();
    this.emit('run_changed');
  }

  reviveRun() {
    const r = this.run;
    if (!r || r.ended !== 'lose' || r.revivedOnce) return;
    r.revivedOnce = true;
    r.ended = null;
    r.freshness = 35;
    r.enemies = [];
    r.spawnQueue = [];
    r.phase = 'prep';
    this._rollShop(false);
    this.sfx.recipe();
    this.emit('run_changed');
  }

  // --- 30Hz Battle Simulation ---
  update(rawDt) {
    const r = this.run;
    if (!r || r.phase !== 'battle' || r.ended) return;
    const dt = rawDt * r.speed;
    r.battleTime += dt;

    if (r.ultActiveTimer > 0) r.ultActiveTimer = Math.max(0, r.ultActiveTimer - dt);
    if (r.shieldTimer > 0) r.shieldTimer = Math.max(0, r.shieldTimer - dt);
    if (r.slowAllTimer > 0) r.slowAllTimer = Math.max(0, r.slowAllTimer - dt);

    // Passive bowl regeneration (Skin efficacy + Recipe + Healer + Ch.8 Steam)
    const regenRate = (r.cardData?.effBonus?.regen || 0) + (r.cardData?.recBonus?.regen || 0)
      + (r.hero.cls === 'healer' ? 2.0 : 0) + (r.chapter.gimmick?.regen || 0);
    if (regenRate > 0 && r.freshness < r.maxFreshness) {
      r.freshness = Math.min(r.maxFreshness, r.freshness + regenRate * 0.25 * dt);
    }

    // Auto-cast ultimate if enabled
    if (this.meta.autoUlt && r.ultGauge >= 100 && r.enemies.length > 0) {
      this.castUltimate();
    }

    // 1. Spawn enemies
    if (r.spawnQueue.length > 0) {
      r.spawnTimer -= dt;
      if (r.spawnTimer <= 0) {
        const next = r.spawnQueue.shift();
        r.enemies.push({
          id: r.nextUid++,
          ...next,
          maxHp: next.hp,
          y: 0.02, // 0 = top spawn, 1 = reaches bowl!
          flash: 0,
          slowTimer: 0,
        });
        const rDef = ROUNDS[r.round - 1] || ROUNDS[0];
        r.spawnTimer = Math.max(0.45, (rDef.spawnSec / Math.max(1, rDef.count)) * 0.85);
      }
    }

    // 2. Units fire at enemies
    const speedBoost = r.ultActiveTimer > 0 && r.hero.cls === 'striker' ? 2.0 : 1.0;
    for (const it of r.items) {
      if (it.atk <= 0 || it.curHp <= 0) continue;
      it.cd -= dt * (ING[it.id]?.group === 'fruit' ? speedBoost : 1.0);
      if (it.cd > 0) continue;
      if (r.enemies.length === 0) continue;

      // Target lowest-y (closest to bowl) enemy, preferring same/adjacent lane
      const [iw] = this.getItemSize(it.id, it.rot);
      const myLane = it.col + (iw - 1) * 0.5;
      let target = null;
      let bestScore = -1e9;
      for (const e of r.enemies) {
        if (e.hp <= 0) continue;
        const lanePenalty = Math.abs(e.lane - myLane) <= 1.2 ? 0 : 0.35;
        const sc = e.y - lanePenalty;
        if (sc > bestScore) { bestScore = sc; target = e; }
      }
      if (!target) continue;

      it.cd = it.interval;
      const isCrit = Math.random() < it.crit;
      const dmg = Math.round(it.atk * (isCrit ? 2.0 : 1.0));
      r.projectiles.push({
        x: (myLane + 0.5) / r.w,
        y: 0.92,
        tx: (target.lane + 0.5) / r.w,
        ty: target.y,
        targetId: target.id,
        dmg,
        isCrit,
        splash: it.splash,
        color: ING[it.id]?.group === 'veg' ? '#6BBF59' : '#F43F5E',
        life: 0.22,
        maxLife: 0.22,
      });
    }

    // 3. Projectiles fly & resolve hits
    for (let i = r.projectiles.length - 1; i >= 0; i--) {
      const p = r.projectiles[i];
      p.life -= dt;
      if (p.life <= 0) {
        const target = r.enemies.find((e) => e.id === p.targetId);
        if (target && target.hp > 0) {
          this._damageEnemy(target, p.dmg, p.isCrit);
          if (p.splash > 0) {
            for (const other of r.enemies) {
              if (other.id !== target.id && Math.abs(other.lane - target.lane) <= 1 && Math.abs(other.y - target.y) < 0.22) {
                this._damageEnemy(other, Math.round(p.dmg * 0.6), false);
              }
            }
          }
        }
        r.projectiles.splice(i, 1);
      }
    }

    // 4. Move enemies & check leak
    const chSpd = 1 + (r.chapter.gimmick?.enemySpeed || 0);
    for (let i = r.enemies.length - 1; i >= 0; i--) {
      const e = r.enemies[i];
      if (e.flash > 0) e.flash -= dt;
      if (e.slowTimer > 0) e.slowTimer -= dt;
      if (e.hp <= 0) {
        this._onEnemyKilled(e);
        r.enemies.splice(i, 1);
        continue;
      }
      const slowMul = (r.slowAllTimer > 0 ? 0.6 : 1.0) * (e.slowTimer > 0 ? 0.72 : 1.0);
      e.y += (e.speed * chSpd * slowMul * dt) / 8.5;
      if (e.y >= 0.96) {
        if (r.shieldTimer <= 0) {
          r.freshness = Math.max(0, r.freshness - e.leak);
          this.sfx.leak();
        }
        r.enemies.splice(i, 1);
        if (r.freshness <= 0) {
          this._finishRun('lose');
          return;
        }
      }
    }

    // 5. Update FX
    for (let i = r.effects.length - 1; i >= 0; i--) {
      r.effects[i].life -= dt;
      if (r.effects[i].life <= 0) r.effects.splice(i, 1);
    }

    // 6. Check Round Clear!
    if (r.spawnQueue.length === 0 && r.enemies.length === 0) {
      this._onRoundCleared();
    }
  }

  _damageEnemy(e, rawDmg, isCrit) {
    const r = this.run;
    const dmg = Math.max(1, Math.round(rawDmg * (1 - (e.armor || 0))));
    e.hp -= dmg;
    e.flash = 0.1;
    this.sfx.hit(isCrit);
    if (r.chapter.gimmick?.slowChance && Math.random() < r.chapter.gimmick.slowChance) {
      e.slowTimer = 1.5;
    }
    if (e.isBoss) {
      r.ultGauge = Math.min(100, r.ultGauge + (dmg / 100) * (r.hero.cls === 'speed' ? 1.25 : 1));
    }
    r.effects.push({
      type: 'dmg',
      x: ((e.lane + 0.5) / r.w) * 1080,
      y: e.y * 520,
      text: isCrit ? `💥${dmg}` : `${dmg}`,
      color: isCrit ? '#F59E0B' : '#FFFFFF',
      life: 0.45,
      maxLife: 0.45,
    });
  }

  _onEnemyKilled(e) {
    const r = this.run;
    this.sfx.crunch(!!e.isBoss);
    const ultGain = 6 * (r.hero.cls === 'speed' ? 1.25 : 1.0);
    r.ultGauge = Math.min(100, r.ultGauge + ultGain);
    r.score += Math.round((e.isBoss ? 500 : 40) * (r.cardData?.band?.score || 1));
    if (r.chapter.gimmick?.killCoin) r.gold += r.chapter.gimmick.killCoin;

    r.effects.push({
      type: 'burst',
      x: ((e.lane + 0.5) / r.w) * 1080,
      y: e.y * 520,
      life: 0.28,
      maxLife: 0.28,
    });

    if (e.split > 0) {
      for (let k = 0; k < e.split; k++) {
        r.enemies.push({
          id: r.nextUid++,
          isBoss: false,
          type: 'sour_drop',
          hp: Math.max(20, Math.round(e.maxHp * 0.2)),
          maxHp: Math.max(20, Math.round(e.maxHp * 0.2)),
          speed: 1.05,
          leak: 4,
          size: 32,
          armor: 0,
          lane: Math.max(0, Math.min(r.w - 1, e.lane + (k % 2 === 0 ? -1 : 1))),
          y: Math.max(0.05, e.y - 0.04),
          flash: 0,
          slowTimer: 0,
          split: 0,
        });
      }
    }
  }

  _onRoundCleared() {
    const r = this.run;
    const rDef = ROUNDS[r.round - 1] || ROUNDS[0];
    const bonusGold = r.cardData?.recBonus?.gold || 0;
    const gainGold = rDef.coin + bonusGold;
    r.gold += gainGold;
    r.ultGauge = Math.min(100, r.ultGauge + 10);

    const metaCoins = Math.round(gainGold * 4 * (r.chapter.n));
    this.meta.coins += metaCoins;
    this.meta.totalCoins += metaCoins;
    r.roundCoinsEarned += metaCoins;

    if (r.cardData?.band?.id === 'light') this._completeDailyIfMatched('light_clear');
    if (r.cardData?.band?.id === 'balanced') this._completeDailyIfMatched('balanced_clear');
    if (r.round > (this.meta.stats.bestRound || 0)) this.meta.stats.bestRound = r.round;
    if (r.endless && r.round > (this.meta.stats.bestEndlessRound || 0)) {
      this.meta.stats.bestEndlessRound = r.round;
    }

    if (!r.endless && r.round >= r.maxRounds) {
      this._finishRun('win');
      return;
    }

    // Advance to next round & auto-expand bowl after R3, R5, R7!
    const finishedRound = r.round;
    r.round += 1;
    let expanded = false;
    const targetStage = finishedRound >= 7 ? 3 : finishedRound >= 5 ? 2 : finishedRound >= 3 ? 1 : 0;
    if (targetStage > r.bowlStage) {
      r.bowlStage = targetStage;
      const dim = BOWL_STAGES[r.bowlStage];
      r.w = dim.w;
      r.h = dim.h;
      expanded = true;
    }

    r.phase = 'prep';
    this._rollShop(false);
    this.save();
    if (expanded) {
      this.sfx.recipe();
      this.emit('toast', 'bowlExpanded');
    } else {
      this.sfx.place();
    }
    this.emit('round_cleared', { round: finishedRound, gainGold, expanded });
  }

  _finishRun(outcome) {
    const r = this.run;
    r.ended = outcome;
    r.phase = 'ended';
    this.meta.stats.runs = (this.meta.stats.runs || 0) + 1;
    if (r.score > (this.meta.stats.bestScore || 0)) this.meta.stats.bestScore = r.score;

    const seedGain = outcome === 'win' ? 45 + r.chapter.n * 15 : Math.max(5, r.round * 4);
    this.meta.seeds += seedGain;

    if (outcome === 'win') {
      this.meta.stats.wins = (this.meta.stats.wins || 0) + 1;
      if (!this.meta.chaptersCleared.includes(r.chapter.n)) {
        this.meta.chaptersCleared.push(r.chapter.n);
      }
      this.sfx.win();
    } else {
      this.sfx.lose();
    }
    this.save();
    this.emit('run_ended', { outcome, seedGain });
  }

  // --- Meta Upgrades (Heroes, Permanent Starting Bowl, Chapters) ---
  selectHero(heroId) {
    if (!this.meta.unlockedHeroes.includes(heroId)) return false;
    this.meta.equipped = heroId;
    const h = HERO_MAP[heroId];
    if (this.run && h) {
      this.run.hero = h;
      this.run.heroCls = HERO_CLASSES[h.cls];
    }
    this.sfx.tap();
    this.save();
    this.emit('meta_changed');
    return true;
  }

  unlockOrUpgradeHero(heroId) {
    const h = HERO_MAP[heroId];
    if (!h) return false;
    if (!this.meta.unlockedHeroes.includes(heroId)) {
      const cost = h.grade === 'legend' ? 120 : h.grade === 'epic' ? 80 : h.grade === 'rare' ? 50 : 30;
      if (this.meta.seeds < cost) return false;
      this.meta.seeds -= cost;
      this.meta.unlockedHeroes.push(heroId);
      this.meta.heroLv[heroId] = 1;
      this.sfx.recipe();
      this.save();
      this.emit('meta_changed');
      return true;
    }
    const lv = this.meta.heroLv[heroId] || 1;
    if (lv >= 20) return false;
    const cost = 15 + lv * 10;
    if (this.meta.seeds < cost) return false;
    this.meta.seeds -= cost;
    this.meta.heroLv[heroId] = lv + 1;
    this.sfx.merge(2);
    this.save();
    this.emit('meta_changed');
    return true;
  }

  upgradeStartingBowl() {
    const costs = [1500, 6000, 20000];
    const cur = this.meta.bowlStart || 0;
    if (cur >= 3) return false;
    const cost = costs[cur];
    if (this.meta.coins < cost) return false;
    this.meta.coins -= cost;
    this.meta.bowlStart = cur + 1;
    this.sfx.recipe();
    this.save();
    this.emit('meta_changed');
    return true;
  }

  isChapterUnlocked(n) {
    if (n === 1) return true;
    if (this.meta.chaptersCleared.includes(n - 1)) return true;
    const codexCount = Object.keys(this.meta.codex).length;
    if (n === 3 && codexCount >= 6) return true;
    if (n === 5 && codexCount >= 12) return true;
    if (n === 7 && codexCount >= 20) return true;
    if (n === 9 && codexCount >= 32) return true;
    return false;
  }
}
