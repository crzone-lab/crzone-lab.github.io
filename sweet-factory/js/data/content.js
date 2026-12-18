// FruitRabbit: Sweet Factory — content data (idle factory × jelly sorting & merging)
export const C = {
  W: 720, H: 1280,
  // ---- industrial scene geometry (canvas coords) ----
  BELT_START_X: -70, BELT_END_X: 756,
  BELT_Y: 606,            // centre line where belt jellies ride
  BELT_TOP: 564, BELT_BOT: 660,
  JELLY_SIZE: 92,
  HIT_R: 60,
  TRAY_TOP: 700,
  BIN_TOP: 706, BIN_H: 170,
  BIN_LEFT: 19, BIN_GAP: 8, BIN_W: 164,
  CREW_FEET_Y: 506,
  CREW_X: [104, 272, 440, 608],
  COIN_UI_X: 128, COIN_UI_Y: 54,
  // ---- gameplay ----
  BELT_SPEED: 140,        // px/s at speed multiplier 1
  SPAWN_BASE: 1.15,       // seconds between jellies at speed multiplier 1
  JELLY_VALUE: 10,
  FEVER_MAX: 100,
  FEVER_TIME: 7.0,
  FEVER_TAP: 4,
  FEVER_MERGE: 10,
  FEVER_JACKPOT: 22,
  FEVER_GOLD: 14,
  FEVER_RAINBOW: 32,
  COMBO_WINDOW: 2.1,
  COMBO_STEP: 0.03,
  COMBO_CAP: 40,
  COMBO_MILESTONE: 10,
  CREW_INT: 2.6,          // seconds per auto-packed jelly at staff Lv 0
  IDLE_CAP_H: 12,
  OFFLINE_MIN_SEC: 60,
  MAX_BELT: 50, MAX_STAFF: 30, MAX_VALUE: 50,
  EXPAND_BASE: 160, EXPAND_GROWTH: 1.62,
  BELT_COST: 45, BELT_GROWTH: 1.26,
  STAFF_COST: 70, STAFF_GROWTH: 1.30,
  VALUE_COST: 60, VALUE_GROWTH: 1.28,
  MAX_CREW: 4,
  GOLD_ODDS: 0.045,
  RAINBOW_ODDS: 0.014,
};

// ---- 24 dedicated Sweet Factory stages (new factory world every expansion) ----
export const STAGES = [
  // stages 1–12: bright fruit-shop × fancy sweet shop worlds (fs_*)
  { id: 1,  bg: 'fs_strawberry', nameKey: 'stage_1' },
  { id: 2,  bg: 'fs_lemon', nameKey: 'stage_2' },
  { id: 3,  bg: 'fs_blueberry', nameKey: 'stage_3' },
  { id: 4,  bg: 'fs_watermelon', nameKey: 'stage_4' },
  { id: 5,  bg: 'fs_peach', nameKey: 'stage_5' },
  { id: 6,  bg: 'fs_pineapple', nameKey: 'stage_6' },
  { id: 7,  bg: 'fs_cherry', nameKey: 'stage_7' },
  { id: 8,  bg: 'fs_kiwi', nameKey: 'stage_8' },
  { id: 9,  bg: 'fs_orange', nameKey: 'stage_9' },
  { id: 10, bg: 'fs_grape', nameKey: 'stage_10' },
  { id: 11, bg: 'fs_apple', nameKey: 'stage_11' },
  { id: 12, bg: 'fs_mango', nameKey: 'stage_12' },
  { id: 13, bg: 'jf_grapefruit', nameKey: 'stage_13' },
  { id: 14, bg: 'jf_melon', nameKey: 'stage_14' },
  { id: 15, bg: 'jf_lime', nameKey: 'stage_15' },
  { id: 16, bg: 'jf_berrycyber', nameKey: 'stage_16' },
  { id: 17, bg: 'jf_snowcherry', nameKey: 'stage_17' },
  { id: 18, bg: 'jf_caramel', nameKey: 'stage_18' },
  { id: 19, bg: 'jf_soda', nameKey: 'stage_19' },
  { id: 20, bg: 'jf_cotton', nameKey: 'stage_20' },
  { id: 21, bg: 'jf_rainbow', nameKey: 'stage_21' },
  { id: 22, bg: 'jf_starlight', nameKey: 'stage_22' },
  { id: 23, bg: 'jf_dusk', nameKey: 'stage_23' },
  { id: 24, bg: 'jf_crystal', nameKey: 'stage_24' },
];

export function factoryInfo(lv) {
  const L = Math.max(1, Math.floor(lv || 1));
  const n = STAGES.length;
  const tier = Math.floor((L - 1) / n) + 1;
  const idx = (L - 1) % n;
  return { lv: L, tier, idx, stage: STAGES[idx] };
}

// ---- remix system: every new session gets a fresh bright fruit-shop theme, fruit line and rabbit crew ----
// The 12 pastel fruit-shop × fancy sweet-shop worlds (stages 1–12, fs_*) are the store themes.
export const STORE_THEME_COUNT = 12;
// Title screen backdrops (all bright fruit-shop / fancy shop scenes) — one is drawn at random on every title visit.
export const TITLE_BGS = [
  'fs_title', 'fs_strawberry', 'fs_lemon', 'fs_blueberry', 'fs_watermelon', 'fs_peach',
  'fs_pineapple', 'fs_cherry', 'fs_kiwi', 'fs_orange', 'fs_grape', 'fs_mango',
];

// stage shown for a factory level under the session's theme offset (1–12 bright shop worlds, cycling)
export function themeStage(lv, themeOffset) {
  const n = STORE_THEME_COUNT;
  const L = Math.max(1, Math.floor(lv || 1));
  const raw = Math.floor(Number(themeOffset) || 0);
  const off = ((raw % n) + n) % n;
  const idx = ((L - 1) + off) % n;
  const tier = Math.floor((L - 1) / n) + 1;
  return { lv: L, tier, idx, stage: STAGES[idx], themeOffset: off };
}
// a new theme offset (0–11) that differs from the previous session's offset
export function pickThemeOffset(prev) {
  const n = STORE_THEME_COUNT;
  const hasPrev = prev !== null && prev !== undefined && Number.isFinite(Number(prev));
  const p = hasPrev ? (((Math.floor(Number(prev)) % n) + n) % n) : -1;
  const pool = [];
  for (let i = 0; i < n; i++) if (i !== p) pool.push(i);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function shuffleList(list) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
export function sameFruitSet(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  return a.slice().sort().join('|') === b.slice().sort().join('|');
}
// random 4-of-6 fruit line for a session (positions shuffled too) — never the same set as the previous session
export function pickSessionFruits(prev) {
  let pick = shuffleList(FRUIT_IDS).slice(0, 4);
  for (let i = 0; i < 24 && sameFruitSet(pick, prev); i++) pick = shuffleList(FRUIT_IDS).slice(0, 4);
  if (sameFruitSet(pick, prev)) {
    // deterministic escape: swap one fruit out so the set is guaranteed different
    const same = new Set(prev);
    const out = FRUIT_IDS.find((f) => !same.has(f));
    if (out) pick[0] = out;
  }
  return pick;
}
// random rabbits (staff / mascots / title ring) that avoid every face in `avoid`
export function pickRabbits(count, avoid) {
  const avoidSet = new Set(Array.isArray(avoid) ? avoid : []);
  let pool = RABBITS.filter((r) => !avoidSet.has(r));
  if (pool.length < count) pool = RABBITS.slice();
  return shuffleList(pool).slice(0, count);
}

// small localStorage record of the previous session/title picks (kept apart from the save so progress is never touched)
const REMIX_KEY = 'fruitrabbit_sweet_factory_remix_v1';
export function loadRemix() {
  try {
    if (typeof localStorage === 'undefined') return {};
    const o = JSON.parse(localStorage.getItem(REMIX_KEY) || 'null');
    return o && typeof o === 'object' ? o : {};
  } catch (e) { return {}; }
}
export function saveRemix(patch) {
  try {
    if (typeof localStorage === 'undefined') return;
    const cur = loadRemix();
    localStorage.setItem(REMIX_KEY, JSON.stringify(Object.assign(cur, patch || {})));
  } catch (e) { /* ignore quota errors */ }
}
export function pickTitleBg(prev) {
  const pool = TITLE_BGS.filter((b) => b !== prev);
  const list = pool.length ? pool : TITLE_BGS;
  return list[Math.floor(Math.random() * list.length)];
}
export const TITLE_RABBIT_COUNT = 8;
export function pickTitleRabbits(prev) {
  return pickRabbits(TITLE_RABBIT_COUNT, Array.isArray(prev) ? prev : []);
}

// ---- Sweet Challenge: random mini events that alternate during play ----
export const EVENTS = [
  { id: 'goldRush',     nameKey: 'event_gold_rush',     descKey: 'event_gold_rush_d',     dur: 9,  icon: '🪙' },
  { id: 'cheerParty',   nameKey: 'event_cheer_party',   descKey: 'event_cheer_party_d',   dur: 10, icon: '🐰' },
  { id: 'expressOrder', nameKey: 'event_express_order', descKey: 'event_express_order_d', dur: 9,  icon: '⚡' },
];
export const EVENT_IDS = EVENTS.map((e) => e.id);
export function eventInfo(id) { return EVENTS.find((e) => e.id === id) || null; }

export function bgSrc(bg) { return `assets/bg/${bg}.webp`; }
export function bgThumb(bg) { return `assets/bg/thumbs/${bg}.webp`; }

// ---- fruit families (jelly colours) ----
export const FRUITS = [
  { id: 'strawberry', color: '#FF5FA2', color2: '#FFC0DA', glow: 'rgba(255,95,162,' },
  { id: 'lemon',      color: '#FFD23F', color2: '#FFF2B0', glow: 'rgba(255,210,63,' },
  { id: 'blueberry',  color: '#6E7BFF', color2: '#C6CBFF', glow: 'rgba(110,123,255,' },
  { id: 'watermelon', color: '#3FD694', color2: '#B9F7DA', glow: 'rgba(63,214,148,' },
  { id: 'peach',      color: '#FF9A7A', color2: '#FFD5C4', glow: 'rgba(255,154,122,' },
  { id: 'pineapple',  color: '#F7B500', color2: '#FFE79A', glow: 'rgba(247,181,0,' },
];
export const FRUIT_IDS = FRUITS.map((f) => f.id);
export function fruitInfo(id) { return FRUITS.find((f) => f.id === id) || FRUITS[0]; }
export function fruitNameKey(id) { return 'fruit_' + id; }

// four fruit bins per factory stage — rotates through all six fruit families
export function stageFruits(stageIdx) {
  const i = ((stageIdx % 6) + 6) % 6;
  return [0, 1, 2, 3].map((k) => FRUIT_IDS[(i + k) % 6]);
}

export function jellySrc(fruitId, tier) { return `assets/jelly/${fruitId}_${tier || 1}.webp`; }

// ---- merging tiers ----
export const TIERS = [
  { tier: 1, nameKey: 'tier_1', mult: 1 },
  { tier: 2, nameKey: 'tier_2', mult: 5 },
  { tier: 3, nameKey: 'tier_3', mult: 26 },
];

// ---- upgrades (bottom one-tap dock) ----
export const DOCK = [
  { id: 'belt',  nameKey: 'dock_belt',  descKey: 'dock_belt_d',  icon: 'assets/plant/icon_belt.webp',  base: C.BELT_COST,  growth: C.BELT_GROWTH,  max: C.MAX_BELT },
  { id: 'staff', nameKey: 'dock_staff', descKey: 'dock_staff_d', icon: 'assets/plant/icon_staff.webp', base: C.STAFF_COST, growth: C.STAFF_GROWTH, max: C.MAX_STAFF },
  { id: 'value', nameKey: 'dock_value', descKey: 'dock_value_d', icon: 'assets/plant/icon_value.webp', base: C.VALUE_COST, growth: C.VALUE_GROWTH, max: C.MAX_VALUE },
  { id: 'expand', nameKey: 'dock_expand', descKey: 'dock_expand_d', icon: 'assets/plant/icon_expand.webp' },
];

export function roundCost(v) { return Math.round(v / 5) * 5; }
export function dockCost(id, lv) {
  if (id === 'belt') return roundCost(C.BELT_COST * Math.pow(C.BELT_GROWTH, lv));
  if (id === 'staff') return roundCost(C.STAFF_COST * Math.pow(C.STAFF_GROWTH, lv));
  if (id === 'value') return roundCost(C.VALUE_COST * Math.pow(C.VALUE_GROWTH, lv));
  return roundCost(C.EXPAND_BASE * Math.pow(C.EXPAND_GROWTH, Math.max(0, (lv || 1) - 1)));
}

// value multiplier from the factory expansion level
export function stageValueMult(lv) { return Math.pow(1.42, Math.max(0, (lv || 1) - 1)); }

export function formatNum(n) {
  n = Math.floor(Number(n) || 0);
  if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T';
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e4) return (n / 1e3).toFixed(1) + 'K';
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// ---- 51 original FruitRabbit PNGs (assets/rabbits) ----
export const RABBITS = [
  'abocado', 'apple', 'avocado', 'banana', 'berry', 'blueberries', 'blueberry', 'cherry', 'coconut',
  'darae', 'dragon fruit', 'durian', 'fig', 'gold kiwi', 'grape', 'grapefruit', 'guava', 'hallabong',
  'jackfruit', 'jujube', 'kiwi', 'lemon', 'lime', 'longan', 'loquat', 'lychee', 'mango', 'mangosteen',
  'melon', 'odi', 'olive', 'orange', 'papaya', 'passion fruit', 'peach', 'pear', 'persimmon',
  'pineapple', 'pomegranate', 'pomero', 'rambutan', 'sapodilla', 'schisandra', 'snake fruit',
  'strawberry', 'sugar apple', 'sweetie', 'tomoto', 'watermelon', 'wax apple', 'yuzu',
];
export function rabbitSrc(file) { return `assets/rabbits/${encodeURIComponent(file)}.webp?v=2`; }
export function rabbitLabel(file) {
  return file.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}
// the crew on duty for a factory level & station (deterministic — new faces each factory)
export function crewMember(factoryLv, station) {
  const i = ((factoryLv - 1) * 4 + station * 11 + 3) % RABBITS.length;
  return RABBITS[i];
}

export function crewCount(staffLv) {
  return Math.min(C.MAX_CREW, 1 + Math.floor(Math.max(0, staffLv) / 3));
}

// ---- title screen: the official lemon-rabbit logo is ringed by 8 original rabbits chosen fresh each visit (pickTitleRabbits above) ----

// ---- 5 fruit-shop mascot rabbits (stand on the shelves & corners cheering) — the set changes with every factory level ----
const MASCOT_SETS = [
  ['strawberry', 'lemon', 'watermelon', 'peach', 'cherry'],
  ['pineapple', 'mango', 'orange', 'kiwi', 'apple'],
  ['blueberry', 'grape', 'fig', 'lychee', 'pomegranate'],
  ['watermelon', 'dragon fruit', 'papaya', 'coconut', 'tomoto'],
  ['peach', 'apple', 'banana', 'hallabong', 'strawberry'],
  ['gold kiwi', 'lime', 'yuzu', 'melon', 'cherry'],
];
export function mascotRabbits(factoryLv) {
  const i = ((Math.max(1, Math.floor(factoryLv || 1)) - 1) % MASCOT_SETS.length + MASCOT_SETS.length) % MASCOT_SETS.length;
  return MASCOT_SETS[i].slice(0, 5);
}

// (legacy v1.1 helpers kept for save migration only)
// each fruit jar carries its own fruit-rabbit mini mascot badge (original artwork)
const FRUIT_RABBIT = { strawberry: 'strawberry', lemon: 'lemon', blueberry: 'blueberry', watermelon: 'watermelon', peach: 'peach', pineapple: 'pineapple' };
export function fruitRabbit(fruitId) { return FRUIT_RABBIT[fruitId] || 'strawberry'; }

// ---- jelly codex (18 items = 6 fruits × 3 tiers) ----
export const JELLY_CODEX = [];
for (const f of FRUITS) {
  for (const t of TIERS) {
    JELLY_CODEX.push({ id: `${f.id}_${t.tier}`, fruit: f.id, tier: t.tier, src: jellySrc(f.id, t.tier), nameKey: `tier_${t.tier}`, fruitKey: fruitNameKey(f.id) });
  }
}
export const EXTRA_CODEX = [
  { id: 'gold_jelly', nameKey: 'special_gold', src: 'assets/jelly/gold_jelly.webp' },
  { id: 'rainbow_jelly', nameKey: 'special_rainbow', src: 'assets/jelly/rainbow_jelly.webp' },
  { id: 'gift_box', nameKey: 'special_gift', src: 'assets/jelly/gift_box.webp' },
];

// ---- photo-zone sticker gifts: 1 free, the rest unlock with cumulative factory production ----
export const STICKERS = [
  { id: 1,  file: 'sticker1.png',     nameKey: 'stk_peach',          need: 0 },
  { id: 2,  file: 'sticker2.png',     nameKey: 'stk_bubble',         need: 25 },
  { id: 3,  file: 'sticker20.png',    nameKey: 'stk_hug',            need: 60 },
  { id: 4,  file: 'sticker21.png',    nameKey: 'stk_heart',          need: 110 },
  { id: 5,  file: 'sticker22.png',    nameKey: 'stk_watermelon',     need: 180 },
  { id: 6,  file: 'sticker23.png',    nameKey: 'stk_beach',          need: 270 },
  { id: 7,  file: 'sticker24.png',    nameKey: 'stk_grumpy',         need: 380 },
  { id: 8,  file: 'sticker25.png',    nameKey: 'stk_curious',        need: 520 },
  { id: 9,  file: 'sticker14.png',    nameKey: 'stk_pout',           need: 700 },
  { id: 10, file: 'sticker15.png',    nameKey: 'stk_tummy',          need: 920 },
  { id: 11, file: 'sticker16.png',    nameKey: 'stk_banana',         need: 1200 },
  { id: 12, file: 'sticker17.png',    nameKey: 'stk_orange',         need: 1550 },
  { id: 13, file: 'sticker18.png',    nameKey: 'stk_party',          need: 2000 },
  { id: 14, file: 'sticker19.png',    nameKey: 'stk_strawberry_nap', need: 2600 },
  { id: 15, file: 'sticker5.png',     nameKey: 'stk_camp',           need: 3300 },
  { id: 16, file: 'sticker6.png',     nameKey: 'stk_run',            need: 4200 },
  { id: 17, file: 'sticker7.png',     nameKey: 'stk_slip',           need: 5300 },
  { id: 18, file: 'sticker8.png',     nameKey: 'stk_pancake',        need: 6600 },
  { id: 19, file: 'sticker12.png',    nameKey: 'stk_lemon',          need: 8200 },
  { id: 20, file: 'butterfly01.png',  nameKey: 'stk_butterfly_red',  need: 10000 },
  { id: 21, file: 'butterfly02.png',  nameKey: 'stk_butterfly_spot', need: 12500 },
].map((s) => ({ ...s, src: `assets/stickers/${s.file}` }));

export function stickerUnlockedCount(save) {
  const n = Math.floor(Number(save && save.stickerUnlocked));
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(STICKERS.length, n));
}
export function nextStickerMilestone(save) {
  const i = stickerUnlockedCount(save);
  return i >= STICKERS.length ? 0 : STICKERS[i].need;
}
