// FruitRabbit Jelly Shot — Core Physics, Rules & Economy Constants (Spec v1.0)
export const C = {
  DESIGN: { w: 720, h: 1280 },
  FELT_IMG: { x: 48, y: 324, w: 624, h: 812 },
  FELT:     { x: 88, y: 368, w: 544, h: 724 },
  POCKETS: [
    { id: 0, x: 94,  y: 370 },
    { id: 1, x: 626, y: 370 },
    { id: 2, x: 94,  y: 1090 },
    { id: 3, x: 626, y: 1090 },
  ],
  POCKET_R: 46,
  LAUNCH: { x: 360, y: 1104 },
  RADIUS: { 1: 44, 2: 56, 3: 68 },
  MASS:   { 1: 1.00, 2: 1.70, 3: 2.78 },
  MAX_PULL: 160,
  SPEED_MIN: 180,
  SPEED_MAX: 1500,
  DECEL: 300,
  DAMP: 0.15,
  STOP_V: 12,
  REST_WALL: 0.86,
  REST_BALL: 0.93,
  REST_BUMPER: 1.35,
  REST_GUM: 0.15,
  MERGE_J: 120,
  MERGE_POP: 90,
  SPARK_V: 260,
  SPARK_R0: 70,
  SPARK_RK: 0.22,
  SPARK_RMAX: 250,
  CAPACITY: 14,
  SUBSTEP: 1 / 120,
  FRIDGE: 3,
  COMBO_WINDOW: 1.5,
  COMBO_MAX: 3.0,
  RUSH_SEC: 6,
  TRAY: 3,
};

export const UPGRADES = {
  rest:   { id: 'rest',   ko: '탄성 (반발력)',     en: 'Bounce Elasticity', base: 0.86, per: 0.006, baseCost: 120, mul: 1.55 },
  power:  { id: 'power',  ko: '발사 파워',         en: 'Launch Power',      base: 1500, per: 45,    baseCost: 140, mul: 1.55 },
  spark:  { id: 'spark',  ko: '과즙 폭발 범위',    en: 'Juice Spark Range', base: 1.00, per: 0.05,  baseCost: 160, mul: 1.50 },
  pocket: { id: 'pocket', ko: '포켓 자력 (반경)',  en: 'Pocket Magnet',     base: 1.00, per: 0.015, baseCost: 200, mul: 1.60 },
};

export const JUICE_SHOPS = [
  { branch: 1,  ko: '작은 주스 코너',   en: 'Tiny Juice Corner',   base: 8,   unlockBranch: 0, upgBase: 500 },
  { branch: 2,  ko: '길거리 주스차',    en: 'Street Juice Cart',   base: 22,  unlockBranch: 1, upgBase: 1231 },
  { branch: 3,  ko: '과일주스 바',      en: 'Fruit Juice Bar',     base: 39,  unlockBranch: 2, upgBase: 2086 },
  { branch: 4,  ko: '베리 스무디 숍',   en: 'Berry Smoothie Shop', base: 60,  unlockBranch: 3, upgBase: 3031 },
  { branch: 5,  ko: '시트러스 스탠드',  en: 'Citrus Stand',        base: 83,  unlockBranch: 4, upgBase: 4052 },
  { branch: 6,  ko: '트로피컬 바',      en: 'Tropical Bar',        base: 108, unlockBranch: 5, upgBase: 5135 },
  { branch: 7,  ko: '야시장 주스집',    en: 'Night Market Juice',  base: 134, unlockBranch: 6, upgBase: 6275 },
  { branch: 8,  ko: '온실 카페',        en: 'Glasshouse Cafe',     base: 163, unlockBranch: 7, upgBase: 7464 },
  { branch: 9,  ko: '해변 주스 하우스', en: 'Beach Juice House',   base: 194, unlockBranch: 8, upgBase: 8699 },
  { branch: 10, ko: '전설의 블렌더',    en: 'Legend Blender',      base: 225, unlockBranch: 9, upgBase: 9976 },
];

export function formatNum(n) {
  if (!isFinite(n) || n < 0) return '0';
  if (n < 1000) return Math.floor(n).toString();
  const u = ['', 'K', 'M', 'B'];
  const t = Math.min(Math.floor(Math.log10(n) / 3), u.length - 1);
  return (n / Math.pow(10, t * 3)).toFixed(1).replace(/\.0$/, '') + u[t];
}
