// FruitRabbit: Orbit Survivor — character / family / card data helpers
import { DATA } from './data.js?v=1018';

// spec defaults (data/orbit_data.json wins where it defines a value)
const C_DEFAULTS = {
  design: { w: 720, h: 1280 },
  center: { x: 360, y: 640 },
  rings: [136, 208, 280],
  coreR: 78,
  satScale: 1.2,
  coreHp: 100,
  squeeze: { min: 0.64, max: 1.14, return: 1.8 },
  satR: [26, 34, 44, 56],
  dmg: [12, 26, 56, 120],
  lvlMass: [1, 1.71, 2.86, 4.64],
  lvlSpin: [1, 0.76, 0.59, 0.46],
  omegaIdle: 1.5,
  omegaMin: -3,
  omegaMax: 7,
  spinPerDrag: 0.0045,
  omegaDecay: 0.9,
  atkCd: 0.22,
  hitCd: 0.35,
  mergeLock: 0.25,
  hitstop: [0.09, 0.14, 0.2],
  capacity: 9,
  waveGap: 2.2,
  waveHeal: 6,
  spawnR: 430,
  enemyMax: 70,
  stopMargin: 14,
  kbDecay: 5,
  kbMax: 150,
  bladeGrace: 16,
  enemyAtkInterval: 1.6,
  bossAtkInterval: 1.2,
  coreDmgDiv: 8,
  vortex: { cd: 30, radius: 320, pull: 120, dmg: 200 },
};

export const C = { ...C_DEFAULTS, ...DATA.constants };
export const FAMILIES = DATA.families;
export const GRADES = DATA.grades;
export const FRUITS = DATA.fruits;
export const CARDS = DATA.cards;
export const UPGRADES = DATA.upgrades;
export const IDLE = DATA.idle;
export const STAGES = DATA.stages;
export const CHAPTERS = DATA.chapters;
export const ENEMY_DEFS = {
  ...DATA.enemies.normal,
  ...DATA.enemies.spawn,
  ...DATA.enemies.boss,
};
export const BOSS_IDS = ['queen', 'crown', 'eater'];

export const FRUIT_BY_FILE = {};
for (const f of FRUITS) FRUIT_BY_FILE[f.file] = f;

export const GRADE_COST = { '일반': 400, '희귀': 900, '영웅': 2000, '전설': 4500 };
export const GRADE_COLOR = { '일반': '#7C8B99', '희귀': '#38A3D1', '영웅': '#A86BD8', '전설': '#E0982C' };
export const GRADE_KO = { '일반': '일반', '희귀': '희귀', '영웅': '영웅', '전설': '전설' };

// starter pool — common fruits that appear in early stages
export const STARTERS = ['watermelon', 'apple', 'orange', 'cherry', 'pineapple', 'pear', 'berry', 'lemon'];

export const CARD_BY_ID = {};
for (const c of CARDS) CARD_BY_ID[c.id] = c;

export const RARITY_W = { '일반': 55, '희귀': 30, '영웅': 13, '전설': 2 };
export const RARITY_COLOR = { '일반': '#8FA3B0', '희귀': '#4FA8D8', '영웅': '#B07BDE', '전설': '#E5A93A' };

export function fruitName(f, lang) {
  if (!f) return '';
  if (lang === 'ko') return f.ko;
  return f.en;
}

export function statsOf(fruit, lv) {
  const s = fruit.levels[Math.max(0, Math.min(3, lv - 1))];
  return s;
}

export function starsFor(corePct) {
  if (corePct >= 0.85) return 3;
  if (corePct >= 0.6) return 2;
  return 1;
}

export function formatNum(n) {
  n = Math.floor(n || 0);
  if (n < 1000) return String(n);
  const u = ['', 'K', 'M', 'B'];
  const t = Math.min(Math.floor(Math.log10(n) / 3), u.length - 1);
  return (n / Math.pow(10, t * 3)).toFixed(1).replace(/\.0$/, '') + u[t];
}
