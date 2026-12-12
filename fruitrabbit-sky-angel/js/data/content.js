// FruitRabbit: Sky Angel — game content data
export const C = {
  W: 720, H: 1280,
  RUN_TIME: 90,            // seconds per sky run
  PLAYER_Y: 880,
  PLAYER_R: 46,
  CLIMB: 16,               // m per second base
  CLIMB_FEVER: 2.0,
  FEVER_MAX: 100,
  FEVER_BASE: 5.0,         // seconds
  FEVER_ADD: 0.5,          // per upgrade level
  INVULN: 1.6,
  COMBO_WINDOW: 1.7,
  COMBO_MAX: 30,
  IDLE_CAP_H: 12,
  SPACING: 8,              // world scroll px per metre for parallax
};

export const ZONES = [
  { id: 1, from: 0, bg: 'bg_sky_blue', tint: '#BFE9FF', nameKey: 'zone_1' },
  { id: 2, from: 450, bg: 'bg_sunset_clouds', tint: '#FFD3B0', nameKey: 'zone_2' },
  { id: 3, from: 1100, bg: 'bg_starlight_night', tint: '#8FA8FF', nameKey: 'zone_3' },
  { id: 4, from: 1800, bg: 'bg_rainbow_heaven', tint: '#FFC8F2', nameKey: 'zone_4' },
];

export const FRUITS = [
  { id: 'strawberry', src: 'fruit_strawberry', gold: 6, fever: 10, alt: 6, size: 68, w: 34 },
  { id: 'lemon', src: 'fruit_lemon', gold: 8, fever: 10, alt: 6, size: 66, w: 26 },
  { id: 'watermelon', src: 'fruit_watermelon', gold: 15, fever: 15, alt: 11, size: 88, w: 14 },
  { id: 'blueberry', src: 'fruit_blueberry', gold: 5, fever: 8, alt: 5, size: 56, w: 30 },
  { id: 'peach', src: 'fruit_peach', gold: 10, fever: 12, alt: 8, size: 72, w: 20 },
  { id: 'kiwi', src: 'fruit_kiwi', gold: 9, fever: 11, alt: 7, size: 66, w: 22 },
  { id: 'goldapple', src: 'fruit_goldapple', gold: 50, fever: 26, alt: 32, size: 78, w: 4, rare: true },
];

export const OBSTACLES = [
  { id: 'thundercloud', src: 'obs_thundercloud', w: 152, h: 152, vx: 205, vy: 14, warn: '#8E6BD8' },
  { id: 'cloudthorn', src: 'obs_cloudthorn', w: 116, h: 116, vx: 250, vy: -18, warn: '#7C5BD6' },
  { id: 'windgust', src: 'obs_windgust', w: 104, h: 168, vx: 345, vy: 0, warn: '#6FB7DA' },
  { id: 'stormbird', src: 'obs_stormbird', w: 118, h: 96, vx: 285, vy: 0, warn: '#4C5C92', sine: 46 },
];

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
export function zoneAt(alt) {
  let z = ZONES[0];
  for (const x of ZONES) if (alt >= x.from) z = x;
  return z;
}
export function pickFruit() {
  const total = FRUITS.reduce((a, f) => a + f.w, 0);
  let r = Math.random() * total;
  for (const f of FRUITS) { r -= f.w; if (r <= 0) return f; }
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
