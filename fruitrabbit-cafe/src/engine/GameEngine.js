// FruitRabbit Cafe Tycoon - Core Idle + Merge Game Engine
import {
  FAMILIES,
  TIER_VALUES,
  RECIPE_TIER_BONUS_PCT,
  STATIONS,
  BRANCHES,
  MANAGERS,
  ALBA_TIERS,
  MISSIONS,
} from '../data/gameData.js';
import { REWARDED_DAILY_CAPS } from './NativeBridge.js?v=20261221-iap-guard';
import { detectBrowserLang } from '../data/i18n.js?v=20261221-iap-guard';
import { ORB_RECIPES } from '../data/orbRecipes.js';
import { INTERIOR_MILESTONES, COSTUMES, EVENT_THEMES, EVENT_MILESTONES } from '../data/v11Data.js';
import { getUnlockedStickerCount } from '../ui/PhotoZone.js?v=20261222pz';

const SAVE_KEY = 'fruitrabbit_cafe_tycoon_v1';

export class GameEngine {
  constructor(sfx, bridge = null) {
    this.sfx = sfx;
    this.bridge = bridge;
    this.listeners = new Set();
    this.state = this._createInitialState();
    this.selectedTile = null;
    this.lastActionTime = Date.now();
    this.hintPair = null;
    this.pendingOffline = null;
    this.lastHarvestTime = 0;
    this.autoDropAccum = 0;
    this.albaAccum = 0;
    this.popularTimer = 0;
    this.ftueOfflineTriggered = false;
    this.sessionStartTime = Date.now();

    this._load();
    this._lastUnlockedStickers = getUnlockedStickerCount(this.state.totalCoinsEarned || 0);
    this._ensureInitialBoard();
    this._ensurePopularMenu();
  }

  _createInitialState() {
    return {
      lang: detectBrowserLang(),
      langUserChosen: false,
      soundOn: true,
      bgmOn: true,
      hapticsOn: true,
      coins: 20,
      totalCoinsEarned: 20,
      gems: 50,
      prestigeStars: 0,
      noAds: false,
      currentBranch: 0,
      unlockedBranches: [0],
      // Per-branch station levels (index 0 starts at Lv.1, others 0 = locked)
      branchStations: [
        [1, 0, 0, 0, 0, 0, 0, 0],
        [1, 0, 0, 0, 0, 0, 0, 0],
        [1, 0, 0, 0, 0, 0, 0, 0],
        [1, 0, 0, 0, 0, 0, 0, 0],
      ],
      boardCols: 5,
      boardRows: 6,
      // Array of null | { family, tier, isLuckyGift?: boolean }
      board: new Array(30).fill(null),
      // Discovered recipes: { "watermelon_1": true, ... }
      discovered: { watermelon_1: true },
      // Orb 52 Health Juice Recipes unlocked (+1% global cafe income each!)
      unlockedHealthRecipes: [1, 2],
      // v1.1 Growth Systems: Costumes & 48H Rotating Event
      ownedCostumes: [],
      equippedCostume: null,
      eventState: {
        cycleId: Math.floor(Date.now() / (48 * 3600 * 1000)),
        points: 0,
        claimedSteps: [],
      },
      // Managers: { mgr_watermelon: { level: 0, shards: 10 }, ... }
      managers: Object.fromEntries(
        MANAGERS.map((m, idx) => [m.id, { level: 0, shards: idx === 0 ? 15 : 5 }])
      ),
      albaLevel: 0,
      // Mission tracking
      missionIndex: 0,
      stats: {
        merges: 0,
        deliveries: 0,
        popularDeliveries: 0,
        fevers: 0,
        managerUpgrades: 0,
        maxTier: 1,
      },
      // Combo & Fever & Boosts
      comboCount: 0,
      comboExpiresAt: 0,
      feverEndsAt: 0,
      incomeBoostEndsAt: 0,
      // Popular Menu (Enhancement #1)
      popularMenu: null,
      // Daily Ad Limits (resets each calendar day)
      dailyAds: { date: new Date().toISOString().slice(0, 10), offline_2x: 0, fever: 0, income: 0, gems: 0, shards: 0, interstitial: 0 },
      // O2O Coupon Wallet & Daily Store Visit Code
      coupons: [],
      lastStoreCodeDate: null,
      // Save timestamp
      lastSavedAt: Date.now(),
      firstLaunchAt: Date.now(),
      welcomeOfflineDone: false,
    };
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  emit(event, payload = null) {
    for (const fn of this.listeners) {
      fn(event, payload, this.state);
    }
  }

  // --- Save / Load / Offline Rewards ---
  _load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        this.state = {
          ...this._createInitialState(),
          ...saved,
          stats: { ...this._createInitialState().stats, ...(saved.stats || {}) },
          managers: { ...this._createInitialState().managers, ...(saved.managers || {}) },
        };
        const expectedLen = this.state.boardCols * this.state.boardRows;
        if (!Array.isArray(this.state.board) || this.state.board.length !== expectedLen) {
          this.state.board = new Array(expectedLen).fill(null);
        }
        this.sfx.enabled = this.state.soundOn !== false;
        this.sfx.bgmEnabled = this.state.bgmOn !== false;
        this.sfx.hapticsEnabled = this.state.hapticsOn !== false;
        if (!this.state.langUserChosen) {
          this.state.lang = detectBrowserLang();
        }
        this._ensureDailyAdsReset();

        // Calculate offline reward if away >= 60s
        const elapsedSec = Math.floor((Date.now() - (this.state.lastSavedAt || Date.now())) / 1000);
        if (elapsedSec >= 60) {
          const cappedSec = Math.min(elapsedSec, 8 * 3600); // Max 8h
          const cps = this.getTotalIncomePerSec(true);
          const mgrOfflinePct = this.getManagerBonus('offlinePct');
          const eff = 0.35 * (1 + mgrOfflinePct / 100);
          const earned = Math.max(10, Math.floor(cps * cappedSec * eff));
          this.pendingOffline = { seconds: cappedSec, coins: earned, isWelcomeDemo: false };
        }
      }
    } catch (e) {
      console.warn('Load failed, using fresh state', e);
    }
  }

  save() {
    try {
      this.state.lastSavedAt = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch (e) {
      console.warn('Save failed', e);
    }
  }

  resetSave() {
    localStorage.removeItem(SAVE_KEY);
    this.state = this._createInitialState();
    this.selectedTile = null;
    this.pendingOffline = null;
    this._ensureInitialBoard();
    this._ensurePopularMenu();
    this.save();
    this.emit('full_refresh');
  }

  _ensureInitialBoard() {
    const hasAny = this.state.board.some((x) => x !== null);
    if (!hasAny) {
      // Seed 4 watermelon L1 so the player can immediately experience 2 juicy merges on launch!
      this.state.board[6] = { family: 'watermelon', tier: 1 };
      this.state.board[7] = { family: 'watermelon', tier: 1 };
      this.state.board[11] = { family: 'watermelon', tier: 1 };
      this.state.board[12] = { family: 'watermelon', tier: 1 };
    }
  }

  // --- Economy Calculations ---
  getManagerBonus(statKey) {
    let sum = 0;
    for (const m of MANAGERS) {
      if (m.statKey === statKey) {
        const lv = this.state.managers[m.id]?.level || 0;
        sum += lv * m.perLevel;
      }
    }
    return sum;
  }

  getRecipeIncomeMultiplier(familyId) {
    let familyPct = 0;
    let globalPct = 0;
    for (const f of FAMILIES) {
      for (let t = 1; t <= 8; t++) {
        if (this.state.discovered[`${f.id}_${t}`]) {
          if (t === 8) globalPct += RECIPE_TIER_BONUS_PCT[7];
          else if (f.id === familyId) familyPct += RECIPE_TIER_BONUS_PCT[t - 1];
        }
      }
    }
    return (1 + familyPct / 100) * (1 + globalPct / 100);
  }

  getBranchMultiplier(branchIdx = this.state.currentBranch) {
    return BRANCHES[branchIdx]?.multiplier || 1;
  }

  getPrestigeMultiplier() {
    return 1 + this.state.prestigeStars * 0.02;
  }

  getHealthRecipeMultiplier() {
    const count = (this.state.unlockedHealthRecipes || []).length;
    return 1 + count * 0.01;
  }

  // --- v1.1 #1: Interior Visual Milestones ---
  getTotalStationLevel() {
    return this.getStationLevels().reduce((acc, lv) => acc + (lv || 0), 0);
  }

  getInteriorMilestone() {
    const totalLv = this.getTotalStationLevel();
    let current = INTERIOR_MILESTONES[0];
    for (const m of INTERIOR_MILESTONES) {
      if (totalLv >= m.reqTotalLv) current = m;
    }
    return current;
  }

  getInteriorMultiplier() {
    return 1 + (this.getInteriorMilestone().bonusPct || 0) / 100;
  }

  // --- v1.1 #2: Fruit Rabbit Costumes ---
  getCostumeMultiplier() {
    const owned = this.state.ownedCostumes || [];
    let pct = 0;
    for (const id of owned) {
      const c = COSTUMES.find((x) => x.id === id);
      if (c) pct += c.bonusPct;
    }
    return 1 + pct / 100;
  }

  buyOrEquipCostume(costumeId) {
    const c = COSTUMES.find((x) => x.id === costumeId);
    if (!c) return false;
    if (!Array.isArray(this.state.ownedCostumes)) this.state.ownedCostumes = [];
    const owned = this.state.ownedCostumes.includes(costumeId);
    if (owned) {
      this.state.equippedCostume = this.state.equippedCostume === costumeId ? null : costumeId;
      this.sfx.tap();
      this.emit('costume_updated');
      this.save();
      return true;
    }
    if (c.eventExclusive || this.state.gems < c.costGems) return false;
    this.state.gems -= c.costGems;
    this.state.ownedCostumes.push(costumeId);
    this.state.equippedCostume = costumeId;
    this.sfx.unlock();
    this.emit('costume_updated');
    this.save();
    return true;
  }

  // --- v1.1 #3: 48-Hour Rotating Mini Event Cafe ---
  getActiveEvent() {
    const cycleMs = 48 * 3600 * 1000;
    const now = Date.now();
    const cycleId = Math.floor(now / cycleMs);
    if (!this.state.eventState || this.state.eventState.cycleId !== cycleId) {
      this.state.eventState = { cycleId, points: 0, claimedSteps: [] };
    }
    const theme = EVENT_THEMES[cycleId % EVENT_THEMES.length];
    const endsAt = (cycleId + 1) * cycleMs;
    return {
      theme,
      points: this.state.eventState.points || 0,
      claimedSteps: this.state.eventState.claimedSteps || [],
      remainingSec: Math.max(0, Math.floor((endsAt - now) / 1000)),
    };
  }

  addEventPoints(pts) {
    this.getActiveEvent();
    this.state.eventState.points = (this.state.eventState.points || 0) + pts;
  }

  claimEventMilestone(step) {
    const ev = this.getActiveEvent();
    const ms = EVENT_MILESTONES.find((m) => m.step === step);
    if (!ms || ev.points < ms.reqPoints || ev.claimedSteps.includes(step)) return false;
    this.state.eventState.claimedSteps.push(step);
    this.state.gems += ms.rewardGems;
    const rndMgr = MANAGERS[step % MANAGERS.length];
    this.state.managers[rndMgr.id].shards += ms.rewardShards;
    if (ms.rewardCostume && !this.state.ownedCostumes.includes(ms.rewardCostume)) {
      this.state.ownedCostumes.push(ms.rewardCostume);
      this.state.equippedCostume = ms.rewardCostume;
    }
    this.sfx.fever();
    this.emit('event_claimed', ms);
    this.save();
    return true;
  }

  unlockNextHealthRecipe() {
    if (!Array.isArray(this.state.unlockedHealthRecipes)) {
      this.state.unlockedHealthRecipes = [1, 2];
    }
    const unlocked = this.state.unlockedHealthRecipes;
    const next = ORB_RECIPES.find((r) => !unlocked.includes(r.id));
    if (!next) return null;
    unlocked.push(next.id);
    this.state.gems += 5;
    this.emit('health_recipe_unlocked', next);
    return next;
  }

  isFeverActive() {
    return Date.now() < this.state.feverEndsAt;
  }

  isIncomeBoostActive() {
    return Date.now() < this.state.incomeBoostEndsAt;
  }

  getActiveIncomeMultiplier() {
    let mult = 1;
    if (this.isFeverActive()) mult *= 2;
    if (this.isIncomeBoostActive()) {
      const adBonus = 1 + this.getManagerBonus('adBonusPct') / 100;
      mult *= 2 * adBonus;
    }
    return mult;
  }

  getStationLevels(branchIdx = this.state.currentBranch) {
    return this.state.branchStations[branchIdx];
  }

  getStationIncomePerSec(stationIdx, ignoreActiveBoosts = false) {
    const levels = this.getStationLevels();
    const lv = levels[stationIdx] || 0;
    if (lv <= 0) return 0;
    const st = STATIONS[stationIdx];
    const base = st.baseIncome * lv * Math.pow(1.06, Math.max(0, lv - 1));
    const recipeMult = this.getRecipeIncomeMultiplier(st.family);
    const mgrMult = 1 + this.getManagerBonus('incomePct') / 100;
    const branchMult = this.getBranchMultiplier();
    const prestigeMult = this.getPrestigeMultiplier();
    const healthMult = this.getHealthRecipeMultiplier();
    const interiorMult = this.getInteriorMultiplier();
    const costumeMult = this.getCostumeMultiplier();
    const activeMult = ignoreActiveBoosts ? 1 : this.getActiveIncomeMultiplier();
    return base * recipeMult * mgrMult * branchMult * prestigeMult * healthMult * interiorMult * costumeMult * activeMult;
  }

  getTotalIncomePerSec(ignoreActiveBoosts = false) {
    let sum = 0;
    for (let i = 0; i < STATIONS.length; i++) {
      sum += this.getStationIncomePerSec(i, ignoreActiveBoosts);
    }
    return sum;
  }

  getStationCost(stationIdx) {
    const levels = this.getStationLevels();
    const lv = levels[stationIdx] || 0;
    const st = STATIONS[stationIdx];
    const discount = 1 - this.getManagerBonus('costDiscountPct') / 100;
    const branchScale = this.getBranchMultiplier();
    if (lv === 0) {
      return Math.floor(st.unlockCost * branchScale * discount);
    }
    return Math.floor(st.baseUpgradeCost * Math.pow(1.15, lv - 1) * branchScale * discount);
  }

  upgradeStation(stationIdx) {
    const levels = this.getStationLevels();
    const cost = this.getStationCost(stationIdx);
    if (this.state.coins < cost) return false;
    const wasLocked = levels[stationIdx] === 0;
    this.state.coins -= cost;
    levels[stationIdx] += 1;
    this.lastActionTime = Date.now();
    this.sfx[wasLocked ? 'unlock' : 'coin']();

    // Unlock new fruit family discovery if applicable
    const unlockedFam = FAMILIES.find((f) => f.unlockStationIndex === stationIdx);
    if (wasLocked && unlockedFam) {
      this.state.discovered[`${unlockedFam.id}_1`] = true;
    }
    if (wasLocked) {
      this.unlockNextHealthRecipe();
    }

    this.emit('station_upgraded', { stationIdx, wasLocked, level: levels[stationIdx] });
    this.save();
    return true;
  }

  // --- Merge Board ---
  getUnlockedFamilies() {
    const levels = this.getStationLevels();
    return FAMILIES.filter((f) => (levels[f.unlockStationIndex] || 0) > 0);
  }

  getDropIntervalSec() {
    const speedBonus = 1 + this.getManagerBonus('dropSpeedPct') / 100;
    const feverBonus = this.isFeverActive() ? 2 : 1;
    return Math.max(0.6, 3.0 / (speedBonus * feverBonus));
  }

  spawnItem(isManual = false) {
    if (isManual) {
      const now = Date.now();
      if (now - this.lastHarvestTime < 1200) return false;
      this.lastHarvestTime = now;
    }

    const emptyIndices = [];
    for (let i = 0; i < this.state.board.length; i++) {
      if (!this.state.board[i]) emptyIndices.push(i);
    }
    if (emptyIndices.length === 0) {
      if (isManual) this.emit('toast', 'boardFull');
      return false;
    }

    const idx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    const fams = this.getUnlockedFamilies();
    const fam = fams[Math.floor(Math.random() * fams.length)] || FAMILIES[0];

    // Enhancement #2: Lucky Drop (7% chance for L2 or shimmering Gift Bubble!)
    const roll = Math.random();
    let item;
    if (roll < 0.035 && this.state.stats.merges >= 3) {
      item = { family: fam.id, tier: 1, isLuckyGift: true };
    } else if (roll < 0.08 && this.state.stats.merges >= 2) {
      item = { family: fam.id, tier: 2 };
      this._discover(fam.id, 2);
    } else {
      item = { family: fam.id, tier: 1 };
      this._discover(fam.id, 1);
    }

    this.state.board[idx] = item;
    if (isManual) this.sfx.tap();
    this.emit('board_spawn', { idx, item, isManual });
    return true;
  }

  openLuckyGift(idx) {
    const item = this.state.board[idx];
    if (!item || !item.isLuckyGift) return false;
    this.sfx.lucky();
    const bonusCoins = Math.max(40, Math.floor(this.getTotalIncomePerSec() * 15));
    const bonusGems = 5;
    this.addCoins(bonusCoins);
    this.state.gems += bonusGems;
    // Transform tile into a nice L2 or L3 fruit!
    const newTier = Math.random() < 0.35 ? 3 : 2;
    this.state.board[idx] = { family: item.family, tier: newTier };
    this._discover(item.family, newTier);
    this.emit('lucky_opened', { idx, bonusCoins, bonusGems, item: this.state.board[idx] });
    this.save();
    return true;
  }

  _discover(familyId, tier) {
    const key = `${familyId}_${tier}`;
    if (!this.state.discovered[key]) {
      this.state.discovered[key] = true;
      if (tier > this.state.stats.maxTier) {
        this.state.stats.maxTier = tier;
      }
      if (tier >= 2) this.unlockNextHealthRecipe();
      this.emit('recipe_discovered', { familyId, tier });
    }
  }

  tapTile(idx) {
    const item = this.state.board[idx];
    this.lastActionTime = Date.now();
    this.hintPair = null;

    if (item && item.isLuckyGift) {
      this.openLuckyGift(idx);
      return;
    }

    // If nothing selected yet
    if (this.selectedTile === null) {
      if (!item) return;
      this.selectedTile = idx;
      this.sfx.tap();
      this.emit('tile_selected', { idx });
      return;
    }

    // Tapping same tile again: if L2+, deliver! Otherwise deselect.
    if (this.selectedTile === idx) {
      if (item && item.tier >= 2) {
        this.deliverTile(idx);
      } else {
        this.selectedTile = null;
        this.emit('tile_selected', { idx: null });
      }
      return;
    }

    // Try merge or swap/move
    const srcIdx = this.selectedTile;
    const src = this.state.board[srcIdx];
    this.selectedTile = null;

    if (!src) {
      this.emit('tile_selected', { idx: null });
      return;
    }

    if (item && !item.isLuckyGift && item.family === src.family && item.tier === src.tier && src.tier < 8) {
      this._performMerge(srcIdx, idx);
    } else if (!item) {
      // Move to empty slot
      this.state.board[idx] = src;
      this.state.board[srcIdx] = null;
      this.sfx.tap();
      this.emit('board_changed');
    } else {
      // Select the newly tapped item instead
      this.selectedTile = idx;
      this.sfx.tap();
      this.emit('tile_selected', { idx });
    }
  }

  dragDropTile(fromIdx, toIdx) {
    if (fromIdx === toIdx) return;
    const src = this.state.board[fromIdx];
    const dst = this.state.board[toIdx];
    if (!src || src.isLuckyGift) return;
    this.selectedTile = null;
    this.lastActionTime = Date.now();
    this.hintPair = null;

    if (dst && !dst.isLuckyGift && dst.family === src.family && dst.tier === src.tier && src.tier < 8) {
      this._performMerge(fromIdx, toIdx);
    } else {
      // Swap
      this.state.board[toIdx] = src;
      this.state.board[fromIdx] = dst || null;
      this.sfx.tap();
      this.emit('board_changed');
    }
  }

  _performMerge(fromIdx, toIdx, isAuto = false) {
    const src = this.state.board[fromIdx];
    const newTier = src.tier + 1;
    const newItem = { family: src.family, tier: newTier };
    this.state.board[fromIdx] = null;
    this.state.board[toIdx] = newItem;
    this.state.stats.merges += 1;
    this.addEventPoints(2);
    this._discover(src.family, newTier);

    // Enhancement #2: Combo & Fever Gauge
    const now = Date.now();
    if (!isAuto) {
      if (now < this.state.comboExpiresAt) {
        this.state.comboCount += 1;
      } else {
        this.state.comboCount = 1;
      }
      this.state.comboExpiresAt = now + 3600;

      if (this.state.comboCount >= 5 && !this.isFeverActive()) {
        this.state.feverEndsAt = now + 10000; // 10s FEVER!
        this.state.comboCount = 0;
        this.state.stats.fevers += 1;
        this.sfx.fever();
        this.emit('fever_started');
      } else {
        this.sfx.merge(newTier, this.state.comboCount);
      }
    }

    // Small immediate merge coin spark
    const mergeSpark = Math.max(2, Math.floor(TIER_VALUES[newTier - 1] * this.getBranchMultiplier() * 0.5));
    this.addCoins(mergeSpark);

    this.emit('merge_done', {
      fromIdx,
      toIdx,
      item: newItem,
      combo: this.state.comboCount,
      sparkCoins: mergeSpark,
    });
    this.save();
  }

  // --- Delivery to Store (Enhancement #1: Visual flight + Popular Menu ×3) ---
  getDeliveryValue(item) {
    if (!item || item.tier < 2) return 0;
    const baseV = TIER_VALUES[item.tier - 1] || 1;
    const baseDelivery = baseV * 2 * Math.max(3, this.getTotalIncomePerSec(true) * 0.65);
    const mgrDelivery = 1 + this.getManagerBonus('deliveryPct') / 100;
    const isPopular =
      this.state.popularMenu &&
      this.state.popularMenu.family === item.family &&
      this.state.popularMenu.tier === item.tier;
    const popMult = isPopular ? 3 : 1;
    const feverMult = this.isFeverActive() ? 2 : 1;
    return Math.floor(baseDelivery * mgrDelivery * popMult * feverMult);
  }

  deliverTile(idx) {
    const item = this.state.board[idx];
    if (!item || item.isLuckyGift || item.tier < 2) return false;
    const isPopular =
      this.state.popularMenu &&
      this.state.popularMenu.family === item.family &&
      this.state.popularMenu.tier === item.tier;

    const reward = this.getDeliveryValue(item);
    this.state.board[idx] = null;
    if (this.selectedTile === idx) this.selectedTile = null;

    this.addCoins(reward);
    this.state.stats.deliveries += 1;
    this.addEventPoints(5);
    if (isPopular) {
      this.state.stats.popularDeliveries += 1;
      this.state.gems += 3; // Extra gem delight for matching Popular Menu!
      this._rollPopularMenu();
    }

    this.sfx.deliver(isPopular);
    this.emit('item_delivered', { idx, item, reward, isPopular });
    this.save();
    return true;
  }

  _ensurePopularMenu() {
    if (!this.state.popularMenu) this._rollPopularMenu();
  }

  _rollPopularMenu() {
    const fams = this.getUnlockedFamilies();
    const fam = fams[Math.floor(Math.random() * fams.length)] || FAMILIES[0];
    // Pick a reachable fun tier (2 to min(5, maxTier + 1))
    const maxTarget = Math.min(5, Math.max(2, this.state.stats.maxTier));
    const tier = 2 + Math.floor(Math.random() * (maxTarget - 1));
    this.state.popularMenu = { family: fam.id, tier, mult: 3 };
    this.popularTimer = 0;
    this.emit('popular_changed', this.state.popularMenu);
  }

  // --- Managers & Alba ---
  upgradeManager(managerId) {
    const m = MANAGERS.find((x) => x.id === managerId);
    const st = this.state.managers[managerId];
    if (!m || !st || st.level >= m.maxLevel) return false;
    const need = 20;
    if (st.shards < need) return false;
    st.shards -= need;
    st.level += 1;
    this.state.stats.managerUpgrades += 1;
    this.sfx.unlock();
    this.emit('manager_upgraded', { managerId, level: st.level });
    this.save();
    return true;
  }

  buyAlba(tierLevel) {
    const tier = ALBA_TIERS.find((a) => a.level === tierLevel);
    if (!tier || this.state.albaLevel >= tierLevel) return false;
    if (this.state.gems < tier.costGems) return false;
    this.state.gems -= tier.costGems;
    this.state.albaLevel = tierLevel;
    this.sfx.unlock();
    this.emit('alba_hired', { level: tierLevel });
    this.save();
    return true;
  }

  expandBoard() {
    if (this.state.boardRows >= 7) return false;
    if (this.state.gems < 500) return false;
    this.state.gems -= 500;
    this.state.boardRows = 7;
    while (this.state.board.length < this.state.boardCols * this.state.boardRows) {
      this.state.board.push(null);
    }
    this.sfx.unlock();
    this.emit('board_expanded');
    this.save();
    return true;
  }

  // --- Missions (Enhancement #4) ---
  getCurrentMission() {
    if (this.state.missionIndex >= MISSIONS.length) return null;
    const m = MISSIONS[this.state.missionIndex];
    const progress = this._getMissionProgress(m);
    return {
      ...m,
      progress: Math.min(progress, m.target),
      completed: progress >= m.target,
    };
  }

  _getMissionProgress(m) {
    const levels = this.getStationLevels();
    switch (m.type) {
      case 'station_level':
        return levels[m.stationIndex] || 0;
      case 'unlock_station':
        return (levels[m.stationIndex] || 0) > 0 ? 1 : 0;
      case 'merges':
        return this.state.stats.merges;
      case 'deliveries':
        return this.state.stats.deliveries;
      case 'popular_deliveries':
        return this.state.stats.popularDeliveries;
      case 'fevers':
        return this.state.stats.fevers;
      case 'recipes':
        return Object.keys(this.state.discovered).length;
      case 'manager_upgrade':
        return this.state.stats.managerUpgrades;
      case 'max_tier':
        return this.state.stats.maxTier;
      default:
        return 0;
    }
  }

  claimMission() {
    const cur = this.getCurrentMission();
    if (!cur || !cur.completed) return false;
    this.state.gems += cur.rewardGems;
    this.addCoins(cur.rewardCoins);
    // Give 5 bonus random manager shards on mission clear!
    const rndMgr = MANAGERS[this.state.missionIndex % MANAGERS.length];
    this.state.managers[rndMgr.id].shards += 5;
    this.state.missionIndex += 1;
    this.sfx.unlock();
    this.emit('mission_claimed', cur);
    this.save();
    return true;
  }

  // --- Branches & Prestige ---
  getDiscoveredSignatureCount() {
    let count = 0;
    for (const f of FAMILIES) {
      if (this.state.discovered[`${f.id}_7`]) count++;
      if (this.state.discovered[`${f.id}_8`]) count++;
    }
    return count;
  }

  getActiveManagerCount() {
    return Object.values(this.state.managers).filter((m) => m.level > 0).length;
  }

  canUnlockBranch(branchId) {
    if (this.state.unlockedBranches.includes(branchId)) return true;
    const b = BRANCHES[branchId];
    if (!b) return false;
    return (
      this.state.coins >= b.reqCoins &&
      this.getDiscoveredSignatureCount() >= b.reqSignatures &&
      this.getActiveManagerCount() >= b.reqManagers
    );
  }

  selectOrUnlockBranch(branchId) {
    if (this.state.unlockedBranches.includes(branchId)) {
      this.state.currentBranch = branchId;
      this.sfx.tap();
      this.emit('branch_changed', branchId);
      this.save();
      return true;
    }
    if (!this.canUnlockBranch(branchId)) return false;
    const b = BRANCHES[branchId];
    this.state.coins -= b.reqCoins;
    this.state.unlockedBranches.push(branchId);
    this.state.currentBranch = branchId;
    this.sfx.unlock();
    const tierChar = ['C', 'B', 'A', 'S'][branchId] || 'C';
    this.issueO2OCoupon(tierChar);
    if (this.bridge) this.bridge.maybeShowInterstitial('branch_unlock', this.state);
    this.emit('branch_unlocked', branchId);
    this.save();
    return true;
  }

  getPendingPrestigeStars() {
    if (!this.state.unlockedBranches.includes(2)) return 0;
    const totalPossible = Math.floor(Math.sqrt(this.state.totalCoinsEarned / 1e8));
    return Math.max(0, totalPossible - this.state.prestigeStars);
  }

  claimPrestige() {
    const gain = this.getPendingPrestigeStars();
    if (gain <= 0) return false;
    this.state.prestigeStars += gain;
    this.sfx.fever();
    if (this.bridge) this.bridge.maybeShowInterstitial('prestige_claim', this.state);
    this.emit('prestige_claimed', { gain });
    this.save();
    return true;
  }

  // --- Daily Ad Cap & Native Bridge Helpers ---
  _ensureDailyAdsReset() {
    const today = new Date().toISOString().slice(0, 10);
    if (!this.state.dailyAds || this.state.dailyAds.date !== today) {
      this.state.dailyAds = {
        date: today,
        offline_2x: 0,
        fever: 0,
        income: 0,
        gems: 0,
        shards: 0,
        interstitial: 0,
      };
    }
  }

  getRemainingRewardedAds(placement) {
    this._ensureDailyAdsReset();
    const cap = REWARDED_DAILY_CAPS[placement] ?? 5;
    const used = this.state.dailyAds[placement] || 0;
    return Math.max(0, cap - used);
  }

  // --- Rewarded Boosts & Offline Claim ---
  claimOffline(doubled = false) {
    if (!this.pendingOffline) return false;
    if (doubled) {
      if (this.getRemainingRewardedAds('offline_2x') <= 0) return false;
      const grant = (ok) => {
        if (!ok || !this.pendingOffline) return;
        this.state.dailyAds.offline_2x += 1;
        const coins = this.pendingOffline.coins * 2;
        this.addCoins(coins);
        this.pendingOffline = null;
        this.sfx.unlock();
        this.emit('offline_claimed', { coins, doubled: true });
        this.save();
      };
      if (this.bridge) this.bridge.showRewardedAd('offline_2x', grant);
      else grant(true);
      return true;
    }
    const coins = this.pendingOffline.coins;
    this.addCoins(coins);
    this.pendingOffline = null;
    this.sfx.unlock();
    this.emit('offline_claimed', { coins, doubled: false });
    this.save();
    return true;
  }

  activateRewardedBoost(kind) {
    if (this.getRemainingRewardedAds(kind) <= 0) return false;
    const grant = (ok) => {
      if (!ok) return;
      this._ensureDailyAdsReset();
      this.state.dailyAds[kind] = (this.state.dailyAds[kind] || 0) + 1;
      const now = Date.now();
      if (kind === 'fever') {
        this.state.feverEndsAt = Math.max(now, this.state.feverEndsAt) + 30000;
        this.sfx.fever();
        this.emit('fever_started');
      } else if (kind === 'income') {
        this.state.incomeBoostEndsAt = Math.max(now, this.state.incomeBoostEndsAt) + 30000;
        this.sfx.unlock();
      } else if (kind === 'gems') {
        this.state.gems += 20;
        this.sfx.lucky();
      } else if (kind === 'shards') {
        const m = MANAGERS[Math.floor(Math.random() * MANAGERS.length)];
        this.state.managers[m.id].shards += 10;
        this.sfx.lucky();
      }
      this.emit('boost_activated', { kind });
      this.save();
    };
    if (this.bridge) this.bridge.showRewardedAd(kind, grant);
    else grant(true);
    return true;
  }

  purchaseIAP(skuId, onResult) {
    const apply = (ok, _skuId, reason) => {
      // Only a confirmed native purchase grants items — never grant on failure/unavailable.
      if (ok) {
        if (skuId === 'cafe_starter') {
          this.state.gems += 150;
          MANAGERS.forEach((m) => (this.state.managers[m.id].shards += 5));
        } else if (skuId === 'cafe_no_ads') {
          this.state.noAds = true;
          this.state.gems += 100;
        } else if (skuId === 'cafe_gems_100') {
          this.state.gems += 100;
        } else if (skuId === 'cafe_gems_350') {
          this.state.gems += 350;
        } else if (skuId === 'cafe_gems_1200') {
          this.state.gems += 1200;
        }
        this.sfx.fever();
        this.emit('iap_purchased', { skuId });
        this.save();
      }
      if (typeof onResult === 'function') {
        onResult({ success: !!ok, skuId, unavailable: reason === 'unavailable' });
      }
    };
    if (this.bridge && typeof this.bridge.purchaseIAP === 'function') {
      this.bridge.purchaseIAP(skuId, apply);
    } else {
      // No bridge at all: report unavailable instead of granting paid items for free.
      apply(false, skuId, 'unavailable');
    }
  }

  // --- O2O Checksum Coupon Wallet & Daily Store Code (Dev Spec Section 13) ---
  generateO2OCoupon(tierChar = 'C') {
    const branchCode = BRANCHES[this.state.currentBranch]?.code || 'B1';
    const serial = String(Math.floor(1000 + ((Date.now() + this.state.totalCoinsEarned) % 9000)));
    const payload = `${branchCode}${tierChar}${serial}`;
    let sum = 0;
    for (let i = 0; i < payload.length; i++) sum += payload.charCodeAt(i) * (i + 3);
    const chk = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[sum % 32];
    return `FRC-${branchCode}${tierChar}-${serial}-${chk}`;
  }

  issueO2OCoupon(tierChar = 'C') {
    if (!Array.isArray(this.state.coupons)) this.state.coupons = [];
    const code = this.generateO2OCoupon(tierChar);
    const now = Date.now();
    const coupon = {
      code,
      tier: tierChar,
      issuedAt: now,
      expiresAt: now + 30 * 24 * 3600 * 1000,
    };
    this.state.coupons.unshift(coupon);
    if (this.state.coupons.length > 20) this.state.coupons.pop();
    this.save();
    return coupon;
  }

  getTodayStoreCode(branchCode = 'HCM1') {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const dayOfYear = String(Math.floor((now - start) / 86400000)).padStart(3, '0');
    const payload = `${branchCode}${dayOfYear}`;
    let sum = 0;
    for (let i = 0; i < payload.length; i++) sum += payload.charCodeAt(i) * (i + 7);
    const chk = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[sum % 32];
    return `${branchCode}-${dayOfYear}-${chk}`;
  }

  redeemStoreCode(rawInput) {
    const clean = (rawInput || '').trim().toUpperCase();
    const today = new Date().toISOString().slice(0, 10);
    if (this.state.lastStoreCodeDate === today) {
      return { ok: false, reason: 'already_claimed' };
    }
    const validCodes = BRANCHES.map((b) => this.getTodayStoreCode(b.code));
    if (!validCodes.includes(clean)) {
      return { ok: false, reason: 'invalid' };
    }
    this.state.lastStoreCodeDate = today;
    this.state.gems += 50;
    MANAGERS.forEach((m) => (this.state.managers[m.id].shards += 3));
    this.sfx.fever();
    this.emit('store_code_redeemed', { code: clean });
    this.save();
    return { ok: true, gems: 50 };
  }

  addCoins(amount) {
    if (amount <= 0) return;
    this.state.coins += amount;
    this.state.totalCoinsEarned += amount;
    const nowStickers = getUnlockedStickerCount(this.state.totalCoinsEarned);
    if (this._lastUnlockedStickers && nowStickers > this._lastUnlockedStickers) {
      this._lastUnlockedStickers = nowStickers;
      this.sfx.lucky();
      this.emit('sticker_unlocked', { count: nowStickers });
    }
  }

  // --- Main Fixed Tick (called every 100ms) ---
  tick(dtSec) {
    // 1. Idle Cafe Income
    const cps = this.getTotalIncomePerSec();
    this.addCoins(cps * dtSec);

    // 2. Auto-drop on Merge Board
    this.autoDropAccum += dtSec;
    const dropInterval = this.getDropIntervalSec();
    if (this.autoDropAccum >= dropInterval) {
      this.autoDropAccum -= dropInterval;
      this.spawnItem(false);
    }

    // 3. Alba Auto-Merge
    if (this.state.albaLevel > 0) {
      this.albaAccum += dtSec;
      if (this.albaAccum >= 3.5) {
        this.albaAccum = 0;
        const maxTier = ALBA_TIERS[this.state.albaLevel - 1]?.maxMergeTier || 3;
        const pair = this.findValidMergePair(maxTier - 1);
        if (pair) this._performMerge(pair[0], pair[1], true);
      }
    }

    // 4. Combo Expiration
    const now = Date.now();
    if (this.state.comboCount > 0 && now > this.state.comboExpiresAt) {
      this.state.comboCount = 0;
    }

    // 5. Hint Wiggle after 3s idle (Enhancement #2)
    if (now - this.lastActionTime >= 3000 && !this.hintPair) {
      this.hintPair = this.findValidMergePair(7);
      if (this.hintPair) this.emit('hint_updated', this.hintPair);
    }

    // 6. Rotate Popular Menu every 90s
    this.popularTimer += dtSec;
    if (this.popularTimer >= 90) {
      this._rollPopularMenu();
    }

    // 7. FTUE 60s Welcome Offline Experience (Dev Spec Section 11)
    if (!this.state.welcomeOfflineDone && !this.ftueOfflineTriggered && now - this.sessionStartTime >= 60000) {
      this.ftueOfflineTriggered = true;
      this.state.welcomeOfflineDone = true;
      const demoCoins = Math.max(700, Math.floor(this.getTotalIncomePerSec(true) * 45));
      this.pendingOffline = { seconds: 600, coins: demoCoins, isWelcomeDemo: true };
      this.emit('offline_ready', this.pendingOffline);
    }

    this.emit('tick');
  }

  findValidMergePair(maxSourceTier = 7) {
    const map = new Map();
    for (let i = 0; i < this.state.board.length; i++) {
      const it = this.state.board[i];
      if (!it || it.isLuckyGift || it.tier > maxSourceTier) continue;
      const key = `${it.family}_${it.tier}`;
      if (map.has(key)) {
        return [map.get(key), i];
      }
      map.set(key, i);
    }
    return null;
  }
}
