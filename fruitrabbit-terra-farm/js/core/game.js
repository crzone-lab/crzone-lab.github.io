// FruitRabbit: Terra Farm — 게임 상태 · 저장 · 스테이지 런타임
import { LEVELS } from '../data/levels.js?v=1.0.6';
import { CONTENT } from '../data/content.js?v=1.0.6';
import { Burrow, W, H, LOCK_Y, CELL, KIND } from './burrow.js?v=1.0.6';

export const SAVE_KEY = 'fruitrabbit.terra.v1';
export const SAVE_V = 1;
const DT = 1 / 30;

export { LEVELS };
export const LEVEL_BY_ID = {};
for (const l of LEVELS) LEVEL_BY_ID[l.id] = l;

const FRUIT_BY_FILE = {};
for (const f of CONTENT.fruits) FRUIT_BY_FILE[f.file] = f;
export { FRUIT_BY_FILE };

export function fruitName(file, lang) {
  const f = FRUIT_BY_FILE[file];
  if (!f) return file;
  return f[lang] || f.en || f.ko;
}

export function fruitOf(file) { return FRUIT_BY_FILE[file]; }

export class Game {
  constructor(sfx) {
    this.sfx = sfx;
    this.save = this.loadSave();
    this.lang = this.save.settings.lang;
    this.stage = null;
    this.view = null;
    this.onEvent = null;
    this.auto = null;
  }

  loadSave() {
    const base = {
      v: SAVE_V, coins: 0, gems: 0, cleared: [], stars: {}, species: [], juice: 0,
      upgrades: { sunroof: 0, sprinkler: 0, fertilizer: 0, shovel: 0 },
      seenTutorial: false, lastSeen: Date.now(), totalCoins: 0,
      settings: { sfx: true, haptics: true, lang: '' },
    };
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return base;
      const s = JSON.parse(raw);
      const out = Object.assign(base, s);
      out.upgrades = Object.assign({ sunroof: 0, sprinkler: 0, fertilizer: 0, shovel: 0 }, s.upgrades || {});
      out.settings = Object.assign({ sfx: true, haptics: true, lang: '' }, s.settings || {});
      out.stars = out.stars || {};
      out.cleared = out.cleared || [];
      out.species = out.species || [];
      if (!Number.isFinite(out.coins)) out.coins = 0;
      if (!Number.isFinite(out.gems)) out.gems = 0;
      return out;
    } catch (e) {
      return base;
    }
  }

  persist() {
    try {
      this.save.lastSeen = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    } catch (e) { /* 저장 실패는 조용히 넘어간다 */ }
  }

  resetSave() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
    this.save = this.loadSave();
    this.save.settings.lang = this.lang;
    this.persist();
  }

  // ── 진행
  starsOf(id) { return this.save.stars[id] || 0; }
  clearedCount() { return Object.keys(this.save.stars).filter((k) => this.save.stars[k] > 0).length; }
  totalStars() { return Object.values(this.save.stars).reduce((a, b) => a + (b || 0), 0); }
  speciesCount() { return this.save.species.length; }

  stageUnlocked(id) {
    const lv = LEVEL_BY_ID[id];
    if (!lv) return false;
    if (lv.d === 1) return true;
    const prev = LEVELS[lv.d - 2];
    return prev ? this.starsOf(prev.id) > 0 : false;
  }

  nextStageId() {
    for (const l of LEVELS) if (!(this.starsOf(l.id) > 0) && this.stageUnlocked(l.id)) return l.id;
    return LEVELS[LEVELS.length - 1].id;
  }

  // ── 온실
  slots() { return 6 + Math.floor(this.clearedCount() / 10) * 2; }
  residentRabbits() { return Math.min(this.save.species.length, this.slots()); }
  sunroofLv() { return this.save.upgrades.sunroof || 0; }

  juicePerHour() {
    const r = this.residentRabbits();
    const sun = this.sunroofLv();
    const base = 24 + r * 2.2 + sun * 12;
    const mul = 1 + 0.06 * sun;
    return base * mul;
  }

  idlePending() {
    const capH = 8;
    const elapsed = Math.max(0, (Date.now() - (this.save.lastSeen || Date.now())) / 3600000);
    const hrs = Math.min(capH, elapsed);
    const fert = 1 + 0.10 * (this.save.upgrades.fertilizer || 0);
    return this.juicePerHour() * hrs * fert;
  }

  collectIdle() {
    const pending = this.idlePending();
    if (pending < 1) return 0;
    this.save.juice += pending;
    const coins = Math.floor(pending * 0.4);
    this.save.coins += coins;
    this.save.totalCoins = (this.save.totalCoins || 0) + coins;
    this.save.lastSeen = Date.now();
    this.persist();
    return coins;
  }

  // ── 업그레이드
  upgradeCost(key) {
    const u = CONTENT.upgrades.find((x) => x.key === key);
    if (!u) return null;
    const lv = this.save.upgrades[key] || 0;
    if (lv >= u.maxLv) return null;
    return u.costs[lv];
  }

  buyUpgrade(key) {
    const cost = this.upgradeCost(key);
    if (cost == null) return 'max';
    if (this.save.coins < cost) return 'coins';
    this.save.coins -= cost;
    this.save.upgrades[key] = (this.save.upgrades[key] || 0) + 1;
    this.persist();
    return 'ok';
  }

  // ── 스테이지
  startStage(id) {
    const level = LEVEL_BY_ID[id];
    if (!level) return null;
    this.stage = new Stage(level, this);
    return this.stage;
  }

  completeStage(stage, stars) {
    const id = stage.level.id;
    const first = !(this.save.stars[id] > 0);
    this.save.stars[id] = Math.max(this.save.stars[id] || 0, stars);
    const lv = stage.level;
    const coins = lv.coin + (stars >= 3 ? Math.round(lv.coin * 0.5) : 0);
    this.save.coins += coins;
    this.save.totalCoins = (this.save.totalCoins || 0) + coins;
    let gems = 0;
    if (first) { gems = lv.gem; this.save.gems += gems; }
    if (!this.save.cleared.includes(id)) this.save.cleared.push(id);
    const fresh = [];
    for (const sp of stage.wokeSpecies) {
      if (!this.save.species.includes(sp)) { this.save.species.push(sp); fresh.push(sp); }
    }
    stage.rewardCoins = coins;
    stage.rewardGems = gems;
    stage.firstClear = first;
    stage.newSpecies = fresh;
    this.persist();
    return { coins, gems, first };
  }

  setLang(lang) {
    this.lang = lang;
    this.save.settings.lang = lang;
    this.persist();
  }
}

// ─────────────────────────────────────────────────────────────── Stage
export class Stage {
  constructor(level, game) {
    this.level = level;
    this.game = game;
    this.burrow = new Burrow();
    this.burrow.load(level, { digBudget: level.budget });
    this.seeds = this.burrow.seeds;
    this.state = 'dig';
    this.t = 0;
    this.acc = 0;
    this.wokeSpecies = [];
    this.charges = 1;
    this.abilityFam = this.pickAbility();
    this.abilityActive = 0;
    this.refilled = false;
    this.fx = [];
    this.digUsed = 0;
    this.waterStart = level.water;
    this.startTotal = this.currentTotal();
    this.bloomDelay = 0;
    this.quietT = 0;
    this.lastMass = 0;
    this.failReason = '';
    this.hintT = 0;
    this.events = [];
    this.startedAt = performance.now();
    this.stars = 0;
  }

  pickAbility() {
    const f = fruitOf(this.level.seeds[0]?.[2]);
    return f ? f.fam : 'A';
  }

  get remainingSeeds() { return this.seeds.filter((s) => s.alive && s.state < 4).length; }
  get bloomed() { return this.seeds.filter((s) => s.state >= 4).length; }
  /** 물은 수원에 남은 양 + 땅속에 아직 있는 양을 모두 '남은 물'로 센다. */
  currentTotal() {
    const src = this.burrow.sources.reduce((a, s) => a + s.left, 0);
    return (src + this.burrow.massTotal()) / 2;
  }
  get waterLeft() { return this.currentTotal(); }
  get waterUsed() { return Math.max(0, this.startTotal - this.currentTotal()); }

  update(dt) {
    if (this.state === 'clear' || this.state === 'fail') return;
    this.t += dt;
    this.acc += dt;
    let guard = 0;
    while (this.acc >= DT && guard++ < 6) {
      this.acc -= DT;
      this.burrow.step(DT);
      this.burrow.updateSeeds(DT);
      this.drainEvents();
    }
    // 능력 지속시간
    if (this.abilityActive > 0) {
      this.abilityActive -= dt;
      if (this.abilityActive <= 0) this.burrow.cleaning = false;
    }
    // 상태 판정
    if (this.state !== 'clear') {
      const dead = this.seeds.every((s) => !s.alive || s.state >= 4);
      if (dead && this.seeds.some((s) => s.state >= 4)) {
        this.bloomDelay += dt;
        if (this.bloomDelay > 1.1) this.finish(true);
      } else if (this.seeds.every((s) => !s.alive)) {
        this.finish(false, 'lava');
      }
    }
    // 물이 다 떨어지고 아무 일도 없으면 실패
    if (this.state === 'dig' || this.state === 'flow') {
      const mass = this.burrow.totalMassLiters();
      const moved = Math.abs(mass - this.lastMass) > 0.02;
      this.lastMass = mass;
      if (!moved) this.quietT += dt; else this.quietT = 0;
      const srcEmpty = this.burrow.sources.every((s) => s.left <= 0.01);
      if (srcEmpty && this.quietT > 2.6 && this.remainingSeeds > 0 && mass < 0.6) {
        this.finish(false, 'water');
      }
      // finish() 가 상태를 바꿨다면 덮어쓰지 않는다(결과 패널이 매 프레임 다시 그려지는 버그 방지)
      if (this.state === 'dig' || this.state === 'flow') {
        this.state = this.burrow.totalIn > 0 ? 'flow' : 'dig';
      }
    }
  }

  drainEvents() {
    const evs = this.burrow.events;
    if (!evs.length) return;
    for (const e of evs) {
      this.events.push(e);
      if (e.type === 'bloom') {
        this.charges++;
        const sp = e.seed.species;
        if (!this.wokeSpecies.includes(sp)) this.wokeSpecies.push(sp);
        this.fx.push({ kind: 'rabbit', x: e.seed.cx * 8, y: 320 + e.seed.cy * 8, species: sp, t: 0 });
      }
    }
    evs.length = 0;
  }

  finish(ok, reason = '') {
    if (this.state === 'clear' || this.state === 'fail') return;
    this.state = ok ? 'clear' : 'fail';
    this.failReason = reason;
    let stars = 0;
    if (ok) {
      stars = 1;
      const savedWater = this.waterUsed <= this.level.s2;
      const neatDig = this.burrow.dugCells <= this.level.s3;
      if (savedWater) stars = 2;
      if (savedWater && neatDig) stars = 3;
      this.stars = stars;
      this.game.completeStage(this, stars);
    }
    if (this.game.onEvent) this.game.onEvent({ type: ok ? 'clear' : 'fail', stage: this });
  }

  // ── 입력
  digAt(gx, gy) {
    if (this.state === 'clear' || this.state === 'fail') return 0;
    if (gy < 320 || gy > 320 + LOCK_Y * CELL) return 0;
    const cx = gx / CELL;
    const cy = (gy - 320) / CELL;
    if (this.state === 'dig') this.state = 'flow';
    return this.burrow.brush(cx, cy);
  }

  digLine(gx0, gy0, gx1, gy1) {
    if (this.state === 'clear' || this.state === 'fail') return 0;
    const cy0 = (gy0 - 320) / CELL, cy1 = (gy1 - 320) / CELL;
    if (gy1 < 320 || gy0 > 320 + LOCK_Y * CELL) return 0;
    this.state = 'flow';
    return this.burrow.digLine(gx0 / CELL, Math.max(0, cy0), gx1 / CELL, Math.min(LOCK_Y - 0.1, cy1));
  }

  useAbility(gx, gy) {
    if (this.charges <= 0 || this.state === 'clear' || this.state === 'fail') return false;
    const cx = gx / CELL;
    const cy = (gy - 320) / CELL;
    const fam = this.abilityFam;
    const f = fruitOf(this.level.seeds[0]?.[2]);
    const grade = f ? { '일반': 1, '희귀': 1.15, '영웅': 1.3, '전설': 1.5 }[f.grade] || 1 : 1;
    if (fam === 'A') {
      const r = (f && f.radius ? f.radius : 4) * grade;
      this.burrow.abilityA(cx, cy, Math.max(4, r));
    } else if (fam === 'B') {
      const r = Math.max(6, (f && f.radius ? f.radius : 6) * grade);
      this.burrow.abilityB(cx, cy, r);
    } else if (fam === 'C') {
      this.abilityActive = 3.0;
      const s = this.burrow.sources[0];
      if (s) s.rate = s.rate * 2.4;
      setTimeout(() => { if (s) s.rate = 8; }, 3000);
    } else if (fam === 'D') {
      for (const g of this.burrow.moles.concat(this.burrow.mites)) {
        if (Math.hypot(g.x - cx, g.y - cy) <= Math.max(8, (f && f.radius ? f.radius : 8))) g.stun = 5;
      }
    } else if (fam === 'E') {
      const r = Math.max(10, (f && f.radius ? f.radius : 10));
      this.burrow.abilityE(cx, cy, r);
      this.abilityActive = 3.0;
      const iv = setInterval(() => {
        if (this.state === 'clear' || this.state === 'fail') { clearInterval(iv); return; }
        this.burrow.abilityE(cx, cy, r);
      }, 250);
      setTimeout(() => clearInterval(iv), 3000);
    }
    this.charges--;
    return true;
  }

  refillWater() {
    if (this.refilled) return false;
    this.refilled = true;
    this.burrow.addWater(8);
    return true;
  }
}
