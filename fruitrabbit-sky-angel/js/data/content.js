// FruitRabbit: Sky Angel — game content data (hybrid idle + action)
export const C = {
  W: 720, H: 1280,
  // playable sky band (kept clear of the HUD on top and the dock at the bottom)
  MIN_X: 70, MAX_X: 650,
  MIN_Y: 360, MAX_Y: 940,
  PLAYER_R: 46,
  CLIMB: 16,               // m per second base
  CLIMB_FEVER: 1.6,
  FEVER_MAX: 100,
  FEVER_BASE: 5.0,         // seconds
  FEVER_ADD: 0.5,          // per permanent upgrade level
  INVULN: 1.6,
  COMBO_WINDOW: 1.7,
  COMBO_MAX: 30,
  IDLE_CAP_H: 12,
  SPACING: 8,              // world scroll px per metre for parallax
  ZONE_CYCLE: 7800,        // metres of one full 26-stage loop (then the same worlds repeat a tier higher)
  ZONE_BONUS: 45,          // milestone gold per stage crossing (x stage x tier)
  REST_SEC: 3,             // cloud-rest auto-revive seconds
  AUTO_RESUME: 1.5,        // seconds after the last touch before Auto-Pilot takes over again
  MAX_WINGMEN: 5,
  EVENT_FIRST: 20,         // first sky event
  EVENT_GAP_MIN: 24,       // then one every 24–34s so the sky never stays the same
  EVENT_GAP_MAX: 34,
  SHOWER_SEC: 4.6,
  STORM_SEC: 5.2,
};

// 26 dedicated Sky Angel stages — a new world every 300m: clouds → nature → ancient cities → heaven → steampunk/cyber → deep space
export const ZONES = [
  { id: 1, from: 0, bg: 'bg_sky_blue', tint: '#BFE9FF', nameKey: 'zone_1' },
  { id: 2, from: 300, bg: 'bg_sunset_clouds', tint: '#FFD3B0', nameKey: 'zone_2' },
  { id: 3, from: 600, bg: 'bg_starlight_night', tint: '#8FA8FF', nameKey: 'zone_3' },
  { id: 4, from: 900, bg: 'bg_rainbow_heaven', tint: '#FFC8F2', nameKey: 'zone_4' },
  { id: 5, from: 1200, bg: 'bg_cherry_dawn', tint: '#FFD8E6', nameKey: 'zone_5' },
  { id: 6, from: 1500, bg: 'bg_cottoncandy', tint: '#FFD9F0', nameKey: 'zone_6' },
  { id: 7, from: 1800, bg: 'bg_autumnmaple', tint: '#FFC79A', nameKey: 'zone_7' },
  { id: 8, from: 2100, bg: 'bg_glacier', tint: '#CBE9FF', nameKey: 'zone_8' },
  { id: 9, from: 2400, bg: 'bg_fairynight', tint: '#A8F0D8', nameKey: 'zone_9' },
  { id: 10, from: 2700, bg: 'bg_aurora', tint: '#9FF5D8', nameKey: 'zone_10' },
  { id: 11, from: 3000, bg: 'bg_acropolis', tint: '#FFE9C4', nameKey: 'zone_11' },
  { id: 12, from: 3300, bg: 'bg_hanginggardens', tint: '#CDEFC0', nameKey: 'zone_12' },
  { id: 13, from: 3600, bg: 'bg_pyramids', tint: '#FFD08A', nameKey: 'zone_13' },
  { id: 14, from: 3900, bg: 'bg_cloudpavilion', tint: '#FFD3C9', nameKey: 'zone_14' },
  { id: 15, from: 4200, bg: 'bg_atlantis', tint: '#BFEFFF', nameKey: 'zone_15' },
  { id: 16, from: 4500, bg: 'bg_mayanruins', tint: '#D8E8A8', nameKey: 'zone_16' },
  { id: 17, from: 4800, bg: 'bg_goldentemple', tint: '#FFE1A8', nameKey: 'zone_17' },
  { id: 18, from: 5100, bg: 'bg_heavengate', tint: '#FFF0C2', nameKey: 'zone_18' },
  { id: 19, from: 5400, bg: 'bg_steampunk', tint: '#FFC98A', nameKey: 'zone_19' },
  { id: 20, from: 5700, bg: 'bg_cyberpunk', tint: '#E8A8FF', nameKey: 'zone_20' },
  { id: 21, from: 6000, bg: 'bg_milkyway', tint: '#C6A8FF', nameKey: 'zone_21' },
  { id: 22, from: 6300, bg: 'bg_cybernebula', tint: '#F0A8FF', nameKey: 'zone_22' },
  { id: 23, from: 6600, bg: 'bg_gasgiant', tint: '#FFC0E0', nameKey: 'zone_23' },
  { id: 24, from: 6900, bg: 'bg_crystalplanet', tint: '#D8B0FF', nameKey: 'zone_24' },
  { id: 25, from: 7200, bg: 'bg_orbit', tint: '#A8D8FF', nameKey: 'zone_25' },
  { id: 26, from: 7500, bg: 'bg_fleet', tint: '#B8D0FF', nameKey: 'zone_26' },
];

export const FRUITS = [
  { id: 'strawberry', src: 'fruit_strawberry', gold: 6, fever: 10, alt: 6, size: 68, w: 34 },
  { id: 'lemon', src: 'fruit_lemon', gold: 8, fever: 10, alt: 6, size: 66, w: 26 },
  { id: 'watermelon', src: 'fruit_watermelon', gold: 15, fever: 15, alt: 11, size: 88, w: 14 },
  { id: 'blueberry', src: 'fruit_blueberry', gold: 5, fever: 8, alt: 5, size: 56, w: 30 },
  { id: 'peach', src: 'fruit_peach', gold: 10, fever: 12, alt: 8, size: 72, w: 20 },
  { id: 'kiwi', src: 'fruit_kiwi', gold: 9, fever: 11, alt: 7, size: 66, w: 22 },
  { id: 'goldapple', src: 'fruit_goldapple', gold: 50, fever: 26, alt: 32, size: 78, w: 4, rare: true },
  // rainbow fruit: unlocked in the high zones (zone 3+) — worth a fortune, never in the low sky
  { id: 'rainbow', src: 'fruit_goldapple', gold: 130, fever: 34, alt: 70, size: 92, w: 0, rare: true, rainbow: true },
];

// ---------- periodic sky events: the run keeps changing so idle watching stays fun ----------
export const SKY_EVENTS = [
  { id: 'shower', nameKey: 'event_shower', subKey: 'event_shower_sub', icon: '🍓' },
  { id: 'storm', nameKey: 'event_storm', subKey: 'event_storm_sub', icon: '⚡' },
];

export const OBSTACLES = [
  { id: 'thundercloud', src: 'obs_thundercloud', w: 152, h: 152, vx: 205, vy: 14, warn: '#8E6BD8' },
  { id: 'cloudthorn', src: 'obs_cloudthorn', w: 116, h: 116, vx: 250, vy: -18, warn: '#7C5BD6' },
  { id: 'windgust', src: 'obs_windgust', w: 104, h: 168, vx: 345, vy: 0, warn: '#6FB7DA' },
  { id: 'stormbird', src: 'obs_stormbird', w: 118, h: 96, vx: 285, vy: 0, warn: '#4C5C92', sine: 46 },
  // futuristic patrol ships that only swarm the deep-space stages (9+)
  { id: 'spaceship', src: 'obs_spaceship', w: 158, h: 118, vx: 320, vy: 0, warn: '#C77BFF', sf: true },
];

export function obstaclePool(zoneId) {
  return (zoneId || 1) >= 23 ? OBSTACLES : OBSTACLES.filter((o) => !o.sf);
}

export const FACILITIES = [
  { id: 'nest', icon: 'st_cloudnest', base: 60, cost: 120, growth: 1.55, max: 30 },
  { id: 'tree', icon: 'st_fruittree', base: 185, cost: 480, growth: 1.58, max: 30 },
  { id: 'fountain', icon: 'st_juicefountain', base: 540, cost: 1900, growth: 1.6, max: 30 },
  { id: 'arch', icon: 'st_rainbowarch', base: 1550, cost: 7200, growth: 1.62, max: 30 },
];

export const UPGRADES = [
  { id: 'wing', icon: '🪽', base: 300, growth: 1.52, max: 20 },
  { id: 'magnet', icon: '🧲', base: 260, growth: 1.5, max: 20 },
  { id: 'hearts', icon: '💗', base: 520, growth: 1.56, max: 20 },
  { id: 'fever', icon: '✨', base: 420, growth: 1.54, max: 20 },
  { id: 'gold', icon: '🪙', base: 640, growth: 1.58, max: 20 },
];

// ---------- live in-flight upgrade dock (bought with earned gold while flying) ----------
export const LIVE_UPGRADES = [
  { id: 'wing', icon: '🪽', base: 80, growth: 1.42, max: 30, nameKey: 'live_wing', descKey: 'live_wing_d' },
  { id: 'magnet', icon: '🧲', base: 90, growth: 1.42, max: 30, nameKey: 'live_magnet', descKey: 'live_magnet_d' },
  { id: 'value', icon: '🍓', base: 110, growth: 1.46, max: 30, nameKey: 'live_value', descKey: 'live_value_d' },
  { id: 'wingman', icon: '👼', base: 260, growth: 1.9, max: 5, nameKey: 'live_wingman', descKey: 'live_wingman_d' },
];

export function liveCost(u, lvl) {
  return Math.round((u.base * Math.pow(u.growth, Math.max(0, lvl))) / 5) * 5;
}

// cloud-garden helpers: all 51 original rabbit sprites
export const RABBITS = [
  'abocado', 'apple', 'avocado', 'banana', 'berry', 'blueberries', 'blueberry', 'cherry', 'coconut',
  'darae', 'dragon fruit', 'durian', 'fig', 'gold kiwi', 'grape', 'grapefruit', 'guava', 'hallabong',
  'jackfruit', 'jujube', 'kiwi', 'lemon', 'lime', 'longan', 'loquat', 'lychee', 'mango', 'mangosteen',
  'melon', 'odi', 'olive', 'orange', 'papaya', 'passion fruit', 'peach', 'pear', 'persimmon',
  'pineapple', 'pomegranate', 'pomero', 'rambutan', 'sapodilla', 'schisandra', 'snake fruit',
  'strawberry', 'sugar apple', 'sweetie', 'tomoto', 'watermelon', 'wax apple', 'yuzu',
];

export const HELPERS = RABBITS.map((file, i) => ({
  id: file,
  file,
  name: file.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
  cost: Math.round((200 * Math.pow(1.16, i)) / 10) * 10,
  bonus: +(5 + i * 0.85).toFixed(2),
}));

export function facilityCost(f, lvl) {
  return Math.round((f.cost * Math.pow(f.growth, Math.max(0, lvl - 1))) / 5) * 5;
}
export function upgradeCost(u, lvl) {
  return Math.round((u.base * Math.pow(u.growth, lvl)) / 5) * 5;
}

// the sky loops: 0m→1800m climbs through the 4 zones, then the same 4 zones repeat one tier higher
export function zoneInfo(alt) {
  const a = Math.max(0, Number(alt) || 0);
  const tier = Math.floor(a / C.ZONE_CYCLE) + 1;
  const local = a - (tier - 1) * C.ZONE_CYCLE;
  let z = ZONES[0];
  for (const x of ZONES) if (local >= x.from) z = x;
  return { zone: z, tier, local };
}
export function zoneAt(alt) { return zoneInfo(alt).zone; }
export function tierAt(alt) { return zoneInfo(alt).tier; }
export function tierMult(tier) { return 1 + 0.35 * (Math.max(1, tier) - 1); }

// rare fruit odds grow with the zone and the endless tier
function fruitWeight(f, zoneId, tier) {
  if (f.id === 'rainbow') return zoneId >= 12 ? 2 + 2 * (tier - 1) : 0;
  if (f.rare) return 3 + zoneId * 1.6 + (tier - 1) * 3;
  return f.w;
}
export function pickFruit(zoneId, tier) {
  const z = zoneId || 1;
  const t = tier || 1;
  let total = 0;
  for (const f of FRUITS) total += fruitWeight(f, z, t);
  let r = Math.random() * total;
  for (const f of FRUITS) {
    r -= fruitWeight(f, z, t);
    if (r <= 0 && fruitWeight(f, z, t) > 0) return f;
  }
  return FRUITS[0];
}
export function formatNum(n) {
  n = Math.floor(n);
  if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
  if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
  if (n >= 1e4) return (n / 1e3).toFixed(1) + 'K';
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
export function rabbitSrc(file) { return `assets/rabbits/${encodeURIComponent(file)}.webp`; }
export function zoneBg(bg) { return `assets/bg/${bg}.webp`; }

// ---------- playable angel skins (the studio's three original angel-wing plush designs) ----------
export const ANGELS = [
  { id: 'strawberry', nameKey: 'skin_strawberry', src: 'assets/ui/angel_rabbit.webp' },
  { id: 'kiwi', nameKey: 'skin_kiwi', src: 'assets/ui/angel_kiwi.webp' },
  { id: 'lemon', nameKey: 'skin_lemon', src: 'assets/ui/angel_lemon.webp' },
];
export const DEFAULT_ANGEL = 'strawberry';
export function angelSrc(id) { return (ANGELS.find((a) => a.id === id) || ANGELS[0]).src; }

// wingman formation slots (dx, dy) around the player — the angels that fly in formation and catch fruit
export const WING_FORMATION = [
  [-152, -34], [152, -34], [-212, 86], [212, 86], [0, -172],
];
export function wingmanAngel(i) { return ANGELS[(i + 1) % ANGELS.length].id; }

// ---------- photo-zone sticker gifts: one more sticker for every flight milestone ----------
// dist = cumulative metres flown (all flights). The first sticker is free, then one every ~500m+.
export const STICKERS = [
  { id: 1,  file: 'sticker1.png',     nameKey: 'stk_peach',          dist: 0 },
  { id: 2,  file: 'sticker2.png',     nameKey: 'stk_bubble',         dist: 500 },
  { id: 3,  file: 'sticker20.png',    nameKey: 'stk_hug',            dist: 1100 },
  { id: 4,  file: 'sticker21.png',    nameKey: 'stk_heart',          dist: 1800 },
  { id: 5,  file: 'sticker22.png',    nameKey: 'stk_watermelon',     dist: 2600 },
  { id: 6,  file: 'sticker23.png',    nameKey: 'stk_beach',          dist: 3500 },
  { id: 7,  file: 'sticker24.png',    nameKey: 'stk_grumpy',         dist: 4500 },
  { id: 8,  file: 'sticker25.png',    nameKey: 'stk_curious',        dist: 5600 },
  { id: 9,  file: 'sticker14.png',    nameKey: 'stk_pout',           dist: 6800 },
  { id: 10, file: 'sticker15.png',    nameKey: 'stk_tummy',          dist: 8100 },
  { id: 11, file: 'sticker16.png',    nameKey: 'stk_banana',         dist: 9500 },
  { id: 12, file: 'sticker17.png',    nameKey: 'stk_orange',         dist: 11000 },
  { id: 13, file: 'sticker18.png',    nameKey: 'stk_party',          dist: 12600 },
  { id: 14, file: 'sticker19.png',    nameKey: 'stk_strawberry_nap', dist: 14300 },
  { id: 15, file: 'sticker5.png',     nameKey: 'stk_camp',           dist: 16100 },
  { id: 16, file: 'sticker6.png',     nameKey: 'stk_run',            dist: 18000 },
  { id: 17, file: 'sticker7.png',     nameKey: 'stk_slip',           dist: 20000 },
  { id: 18, file: 'sticker8.png',     nameKey: 'stk_pancake',        dist: 22100 },
  { id: 19, file: 'sticker12.png',    nameKey: 'stk_lemon',          dist: 24300 },
  { id: 20, file: 'butterfly01.png',  nameKey: 'stk_butterfly_red',  dist: 26600 },
  { id: 21, file: 'butterfly02.png',  nameKey: 'stk_butterfly_spot', dist: 29000 },
].map((s) => ({ ...s, src: `assets/stickers/${s.file}` }));

export function stickerUnlockedCount(save) {
  const n = Math.floor(Number(save && save.stickerUnlocked));
  if (!Number.isFinite(n)) return 1;
  return Math.max(1, Math.min(STICKERS.length, n));
}

// the next locked sticker's milestone (0 when everything is unlocked)
export function nextStickerMilestone(save) {
  const i = stickerUnlockedCount(save);
  return i >= STICKERS.length ? 0 : STICKERS[i].dist;
}
