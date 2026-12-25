// FruitRabbit Cafe Defense - Complete Data Tables (Spec v1.0 + 5 Competitive Enhancements)

export const CELL = 120; // 1 tile = 120px in logical 1080x1100 battlefield coordinates
export const FIELD_W = 1080;
export const FIELD_H = 1100;

export const CLASSES = {
  C1: { id: 'C1', ko: '수박형', en: 'Cannon', color: '#FF6B7A', range: 2.4, interval: 1.6, dmg: 34, splash: 1.2, projColor: '#FF5E7E', projSize: 13 },
  C2: { id: 'C2', ko: '딸기형', en: 'Rapid', color: '#FF85A1', range: 2.8, interval: 0.45, dmg: 7, crit: 0.15, critMult: 2.0, sunBonusPerUnit: 0.015, projColor: '#FF4D79', projSize: 7 },
  C3: { id: 'C3', ko: '시트러스형', en: 'Slow', color: '#F5B82E', range: 3.2, interval: 1.1, dmg: 9, slow: 0.30, slowDur: 1.5, projColor: '#FFD166', projSize: 9 },
  C4: { id: 'C4', ko: '베리형', en: 'Poison', color: '#9B72CF', range: 2.8, interval: 0.9, dmg: 6, dot: 4, dotDur: 3.0, dotStack: 3, ignoreArmor: true, projColor: '#A87CE0', projSize: 9 },
  C5: { id: 'C5', ko: '열대형', en: 'Support', color: '#62B57D', range: 2.0, interval: 1.2, dmg: 5, projColor: '#72C98E', projSize: 8 },
};

export const GRADES = {
  common: { key: 'common', ko: '일반', en: 'Common', mult: 1.00, weight: 100, color: '#94A3B8', glow: '#CBD5E1', stars: 1, unlockSeeds: 0 },
  rare: { key: 'rare', ko: '희귀', en: 'Rare', mult: 1.15, weight: 55, color: '#38BDF8', glow: '#7DD3FC', stars: 2, unlockSeeds: 80 },
  epic: { key: 'epic', ko: '영웅', en: 'Epic', mult: 1.35, weight: 30, color: '#A855F7', glow: '#C084FC', stars: 3, unlockSeeds: 220 },
  legend: { key: 'legend', ko: '전설', en: 'Legend', mult: 1.60, weight: 18, color: '#F59E0B', glow: '#FCD34D', stars: 4, unlockSeeds: 500 },
};

// Grade reveal order (for size/glow intensity scaling)
export const GRADE_RANK = { common: 1, rare: 2, epic: 3, legend: 4 };

export const TIERS = {
  1: { tier: 1, dmg: 1.0, rangeBonus: 0, ko: '새싹', en: 'T1' },
  2: { tier: 2, dmg: 2.2, rangeBonus: 0.3, ko: '큐브', en: 'T2' },
  3: { tier: 3, dmg: 4.8, rangeBonus: 0.6, ko: '케이크', en: 'T3' },
  4: { tier: 4, dmg: 10.5, rangeBonus: 0.9, ko: '미스틱', en: 'T4' },
};

export const SUMMON = { base: 10, step: 2, per: 5, cap: 34, luckyCost: 25 };
export const SUN = { start: 50, rate: 3.0, perKill: 1, perWave: 12 };
export const BASE = { freshness: 100, slots: 18, prepSec: 4 };

// 51 Fruit Rabbit Units (100% Original PNGs from assets/fruit/{key}.png)
export const RABBITS = [
  // C1 Cannon (9)
  { key: 'watermelon', ko: '수박토끼', en: 'Watermelon', cls: 'C1', grade: 'legend', starter: true },
  { key: 'melon', ko: '멜론토끼', en: 'Melon', cls: 'C1', grade: 'epic' },
  { key: 'apple', ko: '사과토끼', en: 'Apple', cls: 'C1', grade: 'common', starter: true },
  { key: 'pear', ko: '배토끼', en: 'Pear', cls: 'C1', grade: 'common' },
  { key: 'persimmon', ko: '감토끼', en: 'Persimmon', cls: 'C1', grade: 'common' },
  { key: 'sugar apple', ko: '슈가애플토끼', en: 'Sugar Apple', cls: 'C1', grade: 'rare' },
  { key: 'wax apple', ko: '왁스애플토끼', en: 'Wax Apple', cls: 'C1', grade: 'common' },
  { key: 'avocado', ko: '아보카도토끼', en: 'Avocado', cls: 'C1', grade: 'rare' },
  { key: 'abocado', ko: '아보카도B토끼', en: 'Avocado B', cls: 'C1', grade: 'common' },
  // C2 Rapid / Crit (11)
  { key: 'strawberry', ko: '딸기토끼', en: 'Strawberry', cls: 'C2', grade: 'legend', starter: true },
  { key: 'kiwi', ko: '키위토끼', en: 'Kiwi', cls: 'C2', grade: 'epic', starter: true },
  { key: 'gold kiwi', ko: '골드키위토끼', en: 'Gold Kiwi', cls: 'C2', grade: 'legend' },
  { key: 'cherry', ko: '체리토끼', en: 'Cherry', cls: 'C2', grade: 'common', starter: true },
  { key: 'berry', ko: '베리토끼', en: 'Berry', cls: 'C2', grade: 'common' },
  { key: 'blueberry', ko: '블루베리토끼', en: 'Blueberry', cls: 'C2', grade: 'rare' },
  { key: 'blueberries', ko: '블루베리B토끼', en: 'Blueberry B', cls: 'C2', grade: 'common' },
  { key: 'pomegranate', ko: '석류토끼', en: 'Pomegranate', cls: 'C2', grade: 'rare' },
  { key: 'fig', ko: '무화과토끼', en: 'Fig', cls: 'C2', grade: 'rare' },
  { key: 'jujube', ko: '대추토끼', en: 'Jujube', cls: 'C2', grade: 'common' },
  { key: 'loquat', ko: '비파토끼', en: 'Loquat', cls: 'C2', grade: 'common' },
  // C3 Citrus / Slow (10)
  { key: 'lemon', ko: '레몬토끼', en: 'Lemon', cls: 'C3', grade: 'legend', starter: true },
  { key: 'lime', ko: '라임토끼', en: 'Lime', cls: 'C3', grade: 'epic' },
  { key: 'orange', ko: '오렌지토끼', en: 'Orange', cls: 'C3', grade: 'common', starter: true },
  { key: 'yuzu', ko: '유자토끼', en: 'Yuzu', cls: 'C3', grade: 'rare' },
  { key: 'hallabong', ko: '한라봉토끼', en: 'Hallabong', cls: 'C3', grade: 'rare' },
  { key: 'grapefruit', ko: '자몽토끼', en: 'Grapefruit', cls: 'C3', grade: 'epic' },
  { key: 'sweetie', ko: '스위티토끼', en: 'Sweetie', cls: 'C3', grade: 'common' },
  { key: 'pomero', ko: '포메로토끼', en: 'Pomelo', cls: 'C3', grade: 'common' },
  { key: 'schisandra', ko: '오미자토끼', en: 'Schisandra', cls: 'C3', grade: 'rare' },
  { key: 'olive', ko: '올리브토끼', en: 'Olive', cls: 'C3', grade: 'common' },
  // C4 Berry / Poison (10)
  { key: 'grape', ko: '포도토끼', en: 'Grape', cls: 'C4', grade: 'epic', starter: true },
  { key: 'durian', ko: '두리안토끼', en: 'Durian', cls: 'C4', grade: 'epic' },
  { key: 'papaya', ko: '파파야토끼', en: 'Papaya', cls: 'C4', grade: 'rare' },
  { key: 'passion fruit', ko: '패션프루트토끼', en: 'Passion Fruit', cls: 'C4', grade: 'rare' },
  { key: 'snake fruit', ko: '살락토끼', en: 'Snake Fruit', cls: 'C4', grade: 'rare' },
  { key: 'odi', ko: '오디토끼', en: 'Mulberry', cls: 'C4', grade: 'rare' },
  { key: 'darae', ko: '다래토끼', en: 'Darae', cls: 'C4', grade: 'common' },
  { key: 'lychee', ko: '리치토끼', en: 'Lychee', cls: 'C4', grade: 'common' },
  { key: 'tomoto', ko: '토마토토끼', en: 'Tomato', cls: 'C4', grade: 'common' },
  { key: 'banana', ko: '바나나토끼', en: 'Banana', cls: 'C4', grade: 'common' },
  // C5 Tropical / Support (11)
  { key: 'pineapple', ko: '파인애플토끼', en: 'Pineapple', cls: 'C5', grade: 'legend', sub: 'harvest' },
  { key: 'peach', ko: '복숭아토끼', en: 'Peach', cls: 'C5', grade: 'epic', sub: 'cheer' },
  { key: 'mango', ko: '망고토끼', en: 'Mango', cls: 'C5', grade: 'epic', sub: 'cheer' },
  { key: 'coconut', ko: '코코넛토끼', en: 'Coconut', cls: 'C5', grade: 'rare', sub: 'harvest', starter: true },
  { key: 'dragon fruit', ko: '용과토끼', en: 'Dragon Fruit', cls: 'C5', grade: 'legend', sub: 'collect' },
  { key: 'mangosteen', ko: '망고스틴토끼', en: 'Mangosteen', cls: 'C5', grade: 'rare', sub: 'collect' },
  { key: 'longan', ko: '롱안토끼', en: 'Longan', cls: 'C5', grade: 'common', sub: 'harvest' },
  { key: 'sapodilla', ko: '사포딜라토끼', en: 'Sapodilla', cls: 'C5', grade: 'common', sub: 'cheer' },
  { key: 'rambutan', ko: '람부탄토끼', en: 'Rambutan', cls: 'C5', grade: 'common', sub: 'harvest' },
  { key: 'guava', ko: '구아바토끼', en: 'Guava', cls: 'C5', grade: 'common', sub: 'cheer' },
  { key: 'jackfruit', ko: '잭프루트토끼', en: 'Jackfruit', cls: 'C5', grade: 'rare', sub: 'harvest' },
];

export const RABBIT_MAP = Object.fromEntries(RABBITS.map((r) => [r.key, r]));

export function rabbitImgUrl(key) {
  return `assets/fruit/${encodeURIComponent(key)}.png`;
}

// 4 Enemies + 3 Bosses (using user's 10 uploaded Defense PNGs!)
export const ENEMIES = {
  sour_drop: { id: 'sour_drop', ko: '시큼이 방울', en: 'Sour Drop', img: 'assets/enemies/enemy_sour_drop.png', hpMult: 1.0, speed: 1.00, armor: 0, leak: 4, size: 54 },
  stink_bubble: { id: 'stink_bubble', ko: '쉰내 방울', en: 'Stink Bubble', img: 'assets/enemies/enemy_stink_bubble.png', hpMult: 0.7, speed: 1.28, armor: 0, leak: 4, size: 50 },
  sticky_jelly: { id: 'sticky_jelly', ko: '끈적 젤리', en: 'Sticky Jelly', img: 'assets/enemies/enemy_sticky_jelly.png', hpMult: 2.5, speed: 0.72, armor: 0.15, leak: 8, size: 66 },
  mold_blob: { id: 'mold_blob', ko: '곰팡이 덩어리', en: 'Mold Blob', img: 'assets/enemies/enemy_mold_blob.png', hpMult: 1.0, speed: 0.95, armor: 0.30, leak: 6, size: 60, split: 2 },
};

export const BOSSES = {
  lemon_king: { id: 'lemon_king', ko: '신 레몬 킹', en: 'Sour Lemon King', img: 'assets/bosses/boss_lemon_king.png', count: 3, hpMult: 5, speed: 0.55, leak: 25, size: 102, wave: 10 },
  mold_jelly: { id: 'mold_jelly', ko: '곰팡이 젤리', en: 'Giant Mold Jelly', img: 'assets/bosses/boss_mold_jelly.png', count: 4, hpMult: 6.5, speed: 0.60, leak: 25, size: 108, wave: 20, split: 4 },
  sour_queen: { id: 'sour_queen', ko: '시큼 여왕', en: 'Sour Queen', img: 'assets/bosses/boss_sour_queen.png', count: 1, hpMult: 24, speed: 0.50, leak: 100, size: 132, wave: 30, shield: true },
};

// 9 Cafe Menu Chain Synergies (2-tile chain)
export const SYNERGIES = [
  { id: 'fruit_punch', ko: '후르츠 펀치', en: 'Fruit Punch', need: ['watermelon', 'strawberry', 'lemon'], atkSpeed: 0.15, splashAdd: 0.4, color: '#FF7E9D' },
  { id: 'tropical_shield', ko: '트로피컬 실드', en: 'Tropical Shield', need: ['mango', 'coconut'], healPer3Wave: 3, color: '#62B57D' },
  { id: 'citrus_sparkle', ko: '시트러스 스파클', en: 'Citrus Sparkle', need: ['lemon', 'lime', 'yuzu'], slowAdd: 0.5, dmgTakenAdd: 0.10, color: '#F5B82E' },
  { id: 'berry_party', ko: '베리 파티', en: 'Berry Party', need: ['grape', 'odi', 'darae'], maxDotStack: 5, dotBurst: true, color: '#9B72CF' },
  { id: 'berry_latte', ko: '스트로베리 라떼', en: 'Strawberry Latte', need: ['strawberry', 'peach'], allCrit: 0.10, color: '#FF5D8F' },
  { id: 'golden_pine', ko: '골든 파인', en: 'Golden Pine', need: ['pineapple', '@T4'], coinBonus: 0.25, waveSun: 4, color: '#F59E0B' },
  { id: 'kiwi_green', ko: '키위 그린', en: 'Kiwi Green', need: ['kiwi', 'lime'], sunPerKill: 1, color: '#4CAF50' },
  { id: 'family_rush', ko: '패밀리 러시', en: 'Family Rush', need: ['@sameClass3'], classDmg: 0.12, color: '#38BDF8' },
  { id: 'twin_mystic', ko: '쌍둥이 미스틱', en: 'Twin Mystic', need: ['@sameUnitT4x2'], atkSpeed: 0.30, color: '#EAB308' },
];

// 12 Roguelite Cards (3-pick every 5 waves)
export const CARDS = [
  { id: 'atk8', ko: '과즙 압착', en: 'Juice Press', descKo: '전 유닛 공격력 +8%', descEn: 'All Unit DMG +8%', type: 'atk', v: 0.08, icon: '🍉' },
  { id: 'spd6', ko: '설탕 시럽', en: 'Sugar Syrup', descKo: '전 유닛 공격속도 +6%', descEn: 'All Atk Speed +6%', type: 'atk', v: 0.06, icon: '⚡' },
  { id: 'range', ko: '넓은 카운터', en: 'Wide Counter', descKo: '전 유닛 사거리 +0.2칸', descEn: 'All Range +0.2', type: 'atk', v: 0.2, icon: '🎯' },
  { id: 'freeT3', ko: '특별 메뉴', en: 'Chef Special', descKo: '무작위 T3 유닛 1마리 즉시 지급', descEn: 'Instant Random T3 Unit!', type: 'atk', v: 3, icon: '🎂' },
  { id: 'sun4', ko: '단골 손님', en: 'Regular Guests', descKo: '초당 햇살 +0.4', descEn: '+0.4 Sun/sec', type: 'eco', v: 0.4, icon: '☀️' },
  { id: 'tip20', ko: '손님의 팁', en: 'Tip Jar', descKo: '웨이브 클리어 코인 +20%', descEn: 'Wave Coins +20%', type: 'eco', v: 0.20, icon: '🪙' },
  { id: 'merge6', ko: '머지 숙련', en: 'Merge Mastery', descKo: '머지할 때마다 햇살 +6 환급', descEn: '+6 Sun on Merge', type: 'eco', v: 6, icon: '✨' },
  { id: 'cost1', ko: '시식 코너', en: 'Free Tasting', descKo: '소환 비용 -1 (최소 6)', descEn: 'Summon Cost -1', type: 'eco', v: -1, icon: '🏷️' },
  { id: 'fresh15', ko: '신선 냉장고', en: 'Fresh Fridge', descKo: '신선도 +15 회복', descEn: 'Restore +15 Freshness', type: 'def', v: 15, icon: '❄️' },
  { id: 'slow5', ko: '시큼이 퇴치', en: 'Sour Repellent', descKo: '적 이동속도 -5%', descEn: 'Enemy Speed -5%', type: 'def', v: 0.05, icon: '🍋' },
  { id: 'slot2', ko: '과일 바구니', en: 'Fruit Basket', descKo: '필드 슬롯 +2 (최대 22)', descEn: '+2 Field Slots', type: 'def', v: 2, icon: '🧺' },
  { id: 'fever40', ko: '사장님의 손길', en: 'Owner Touch', descKo: '피버 게이지 즉시 +40', descEn: '+40 Fever Gauge Now', type: 'def', v: 40, icon: '🔥' },
];

// 6 Permanent Cafe Perks
export const PERKS = [
  { id: 'showcase', ko: '진열장', en: 'Showcase', descKo: '오프라인 수익 +10%/단', descEn: 'Offline Income +10%/Lv', eff: 'idleBonus', per: 0.10, max: 5, cost: 1200, prop: 'assets/prop/prop_showcase_cake.png' },
  { id: 'fridge', ko: '냉장고', en: 'Fridge', descKo: '신선도 최대치 +10/단', descEn: 'Max Freshness +10/Lv', eff: 'freshMax', per: 10, max: 5, cost: 1500, prop: 'assets/prop/prop_cup_stack.png' },
  { id: 'espresso', ko: '에스프레소 머신', en: 'Espresso', descKo: '피버 충전 속도 +10%/단', descEn: 'Fever Charge +10%/Lv', eff: 'feverRate', per: 0.10, max: 5, cost: 2000, prop: 'assets/prop/prop_cash_register.png' },
  { id: 'menu', ko: '메뉴판', en: 'Menu Board', descKo: '시작 햇살 +10/단', descEn: 'Start Sun +10/Lv', eff: 'startSun', per: 10, max: 5, cost: 2500, prop: 'assets/prop/prop_menu_board.png' },
  { id: 'terrace', ko: '테라스', en: 'Terrace', descKo: '필드 슬롯 +1/단 (최대 22)', descEn: 'Field Slots +1/Lv', eff: 'fieldSlot', per: 1, max: 4, cost: 4000, prop: 'assets/prop/prop_table_round.png' },
  { id: 'alba', ko: '알바 토끼', en: 'Helper Rabbit', descKo: '웨이브 시작 시 자동 소환 확률 +20%', descEn: 'Wave Auto-Summon +20%', eff: 'autoSummon', per: 0.20, max: 5, cost: 3000, prop: 'assets/prop/prop_a_board.png' },
];

// 6 Difficulty/Theme Modes × 4 Branches = 24 Distinct Visual Maps!
export const DIFFICULTIES = [
  { id: 0, key: 'normal',  ko: '노멀',     en: 'Normal',  badge: '🌿', hpMult: 1,   rewardMult: 1,  veil: 'rgba(255, 250, 240, 0.06)', roadDecor: 'dashed' },
  { id: 1, key: 'hard',    ko: '하드',     en: 'Hard',    badge: '🔥', hpMult: 4,   rewardMult: 3,  veil: 'rgba(255, 224, 210, 0.14)', roadDecor: 'cobble' },
  { id: 2, key: 'night',   ko: '나이트',   en: 'Night',   badge: '🌙', hpMult: 14,  rewardMult: 7,  veil: 'rgba(26, 18, 52, 0.28)',    roadDecor: 'neon' },
  { id: 3, key: 'hell',    ko: '헬',       en: 'Hell',    badge: '👑', hpMult: 45,  rewardMult: 16, veil: 'rgba(68, 16, 28, 0.24)',    roadDecor: 'royal' },
  { id: 4, key: 'rainbow', ko: '레인보우', en: 'Rainbow', badge: '🌈', hpMult: 140, rewardMult: 35, veil: 'rgba(255, 232, 248, 0.14)', roadDecor: 'rainbow' },
  { id: 5, key: 'master',  ko: '마스터',   en: 'Master',  badge: '💎', hpMult: 420, rewardMult: 80, veil: 'rgba(14, 28, 58, 0.28)',    roadDecor: 'prism' },
];

// Helper: distance from point (px, py) to segment (x1, y1)-(x2, y2)
function _distToSeg(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 <= 0.0001) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

function _minDistToPaths(px, py, paths) {
  let best = 1e9;
  for (const pts of paths) {
    for (let i = 0; i < pts.length - 1; i++) {
      const d = _distToSeg(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      if (d < best) best = d;
    }
  }
  return best;
}

// Deterministic road-safe 22-slot generator so NO pad overlaps the road on any of the 12 maps!
function generateSafeSlotsForPaths(paths) {
  const candidates = [];
  for (let y = 115; y <= 925; y += 52) {
    for (let x = 95; x <= 985; x += 56) {
      const roadDist = _minDistToPaths(x, y, paths);
      if (roadDist >= 86 && roadDist <= 280) {
        // Prefer slots snug along the road (~105..145px) for great tower coverage
        const score = Math.abs(roadDist - 118);
        candidates.push({ x, y, score });
      }
    }
  }
  candidates.sort((a, b) => a.score - b.score);

  const chosen = [];
  for (const minGap of [112, 96, 82]) {
    for (const c of candidates) {
      if (chosen.length >= 22) break;
      if (chosen.every(([ox, oy]) => Math.hypot(c.x - ox, c.y - oy) >= minGap)) {
        chosen.push([c.x, c.y]);
      }
    }
    if (chosen.length >= 22) break;
  }
  return chosen;
}

// 4 Cafe Branches (Normal base + Hard & Hell unique road layouts & themes = 12 distinct maps!)
const SLOTS_18_BASE = [
  [170, 120], [340, 120], [540, 140], [560, 350], [290, 350], [85, 390],
  [85, 610], [270, 620], [420, 620], [560, 620], [680, 620], [835, 620],
  [650, 300], [835, 290], [850, 500], [850, 860], [690, 890], [490, 890],
  // 4 extra expansion slots (19..22)
  [290, 890], [110, 890], [740, 140], [960, 220],
];

const MODE_VARIANT_ROADS = [
  // Branch 1: Spring Berry Terrace (modes 1..5)
  {
    1: { // Hard: Spiral Courtyard
      pathColor: '#FFEBF0', pathBorder: '#D97896', dashColor: 'rgba(217, 120, 150, 0.52)',
      paths: [[[80, 70], [950, 70], [950, 890], [110, 890], [110, 290], [740, 290], [740, 680], [340, 680], [340, 510], [540, 510]]],
    },
    2: { // Night: Dual-Entry Night Terrace
      pathColor: '#FFE0E8', pathBorder: '#B82952', dashColor: 'rgba(255, 220, 140, 0.78)',
      paths: [
        [[80, 50], [80, 340], [440, 340], [440, 680], [180, 680], [180, 960], [540, 960]],
        [[1000, 50], [1000, 340], [640, 340], [640, 680], [900, 680], [900, 960], [540, 960]],
      ],
    },
    3: { // Hell: Crimson Crown Zig-Zag
      pathColor: '#FFE2D8', pathBorder: '#C9382B', dashColor: 'rgba(255, 214, 102, 0.85)',
      paths: [[[540, 40], [960, 180], [120, 360], [960, 560], [120, 760], [540, 990]]],
    },
    4: { // Rainbow: Double-Arc Candy Loop
      pathColor: '#FFF5FC', pathBorder: '#E85CB5', dashColor: 'rgba(92, 198, 255, 0.85)',
      paths: [[[140, 40], [140, 240], [940, 240], [940, 460], [540, 460], [140, 680], [940, 680], [940, 940], [540, 990]]],
    },
    5: { // Master: Diamond Twin-Cross
      pathColor: '#E8F7FF', pathBorder: '#3B82F6', dashColor: 'rgba(250, 204, 21, 0.9)',
      paths: [
        [[80, 50], [960, 300], [120, 640], [540, 990]],
        [[1000, 50], [120, 300], [960, 640], [540, 990]],
      ],
    },
  },
  // Branch 2: Summer Melon Beach (modes 1..5)
  {
    1: { // Hard: Twin-Wave Boardwalk
      pathColor: '#E8FAFF', pathBorder: '#4BA3C7', dashColor: 'rgba(75, 163, 199, 0.55)',
      paths: [[[540, 40], [130, 180], [130, 400], [930, 400], [930, 650], [150, 650], [150, 880], [540, 990]]],
    },
    2: { // Night: Dual Sunset Pier
      pathColor: '#FFECD9', pathBorder: '#D96831', dashColor: 'rgba(255, 232, 160, 0.8)',
      paths: [
        [[140, 40], [460, 260], [120, 520], [460, 760], [540, 990]],
        [[940, 40], [620, 260], [960, 520], [620, 760], [540, 990]],
      ],
    },
    3: { // Hell: Volcano Cove Switchback
      pathColor: '#FFE8D6', pathBorder: '#B94A22', dashColor: 'rgba(255, 224, 120, 0.85)',
      paths: [[[950, 50], [120, 160], [950, 340], [120, 540], [950, 740], [120, 920], [540, 990]]],
    },
    4: { // Rainbow: Tropical Surf Spiral
      pathColor: '#F0FFF8', pathBorder: '#10B981', dashColor: 'rgba(244, 114, 182, 0.85)',
      paths: [[[960, 70], [100, 70], [100, 900], [940, 900], [940, 310], [310, 310], [310, 670], [690, 670], [540, 500]]],
    },
    5: { // Master: Dual Coral Prism
      pathColor: '#E6F9FF', pathBorder: '#0284C7', dashColor: 'rgba(253, 224, 71, 0.9)',
      paths: [
        [[100, 40], [100, 460], [540, 460], [140, 780], [540, 990]],
        [[980, 40], [980, 460], [540, 460], [940, 780], [540, 990]],
      ],
    },
  },
  // Branch 3: Snowflake Bingsu (modes 1..5)
  {
    1: { // Hard: Diamond Glacier
      pathColor: '#EDE9FF', pathBorder: '#7C73D6', dashColor: 'rgba(124, 115, 214, 0.58)',
      paths: [[[540, 40], [950, 270], [130, 500], [950, 730], [540, 990]]],
    },
    2: { // Night: Dual Blizzard Peak
      pathColor: '#F2EAFF', pathBorder: '#6F4BC4', dashColor: 'rgba(185, 235, 255, 0.85)',
      paths: [
        [[100, 40], [100, 520], [460, 520], [460, 220], [260, 220], [260, 860], [540, 990]],
        [[980, 40], [980, 520], [620, 520], [620, 220], [820, 220], [820, 860], [540, 990]],
      ],
    },
    3: { // Hell: Frostbite Canyon
      pathColor: '#E4F0FF', pathBorder: '#3730A3', dashColor: 'rgba(125, 211, 252, 0.88)',
      paths: [[[120, 50], [960, 50], [540, 320], [120, 560], [960, 560], [540, 800], [540, 990]]],
    },
    4: { // Rainbow: Aurora Ribbon
      pathColor: '#F5F0FF', pathBorder: '#A855F7', dashColor: 'rgba(56, 189, 248, 0.88)',
      paths: [[[540, 40], [130, 210], [950, 380], [130, 580], [950, 780], [540, 990]]],
    },
    5: { // Master: Twin Crystal Spire
      pathColor: '#ECFEFF', pathBorder: '#0891B2', dashColor: 'rgba(244, 114, 182, 0.9)',
      paths: [
        [[120, 40], [450, 300], [120, 560], [450, 820], [540, 990]],
        [[960, 40], [630, 300], [960, 560], [630, 820], [540, 990]],
      ],
    },
  },
  // Branch 4: Ho Chi Minh Flagship (modes 1..5)
  {
    1: { // Hard: Figure-8 Grand Plaza
      pathColor: '#FFF0CC', pathBorder: '#D49B2A', dashColor: 'rgba(212, 155, 42, 0.58)',
      paths: [[[540, 40], [950, 140], [950, 420], [130, 420], [130, 160], [540, 280], [950, 620], [950, 880], [130, 880], [130, 640], [540, 990]]],
    },
    2: { // Night: Royal Cross Dual Plaza
      pathColor: '#E8FFF2', pathBorder: '#2E8B57', dashColor: 'rgba(255, 224, 120, 0.85)',
      paths: [
        [[80, 50], [960, 320], [120, 640], [540, 990]],
        [[1000, 50], [120, 320], [960, 640], [540, 990]],
      ],
    },
    3: { // Hell: Golden Dragon Twin-Lane
      pathColor: '#FFF3D6', pathBorder: '#B45309', dashColor: 'rgba(253, 224, 71, 0.9)',
      paths: [
        [[100, 40], [440, 200], [100, 440], [440, 680], [180, 900], [540, 990]],
        [[980, 40], [640, 200], [980, 440], [640, 680], [900, 900], [540, 990]],
      ],
    },
    4: { // Rainbow: Carnival Grand Loop
      pathColor: '#FFF0F7', pathBorder: '#EC4899', dashColor: 'rgba(250, 204, 21, 0.9)',
      paths: [
        [[120, 40], [940, 220], [120, 440], [540, 990]],
        [[960, 40], [140, 220], [960, 440], [540, 990]],
      ],
    },
    5: { // Master: Grandmaster Nexus
      pathColor: '#EEF2FF', pathBorder: '#4F46E5', dashColor: 'rgba(52, 211, 153, 0.92)',
      paths: [
        [[80, 50], [80, 440], [540, 260], [980, 440], [540, 990]],
        [[1000, 50], [1000, 440], [540, 620], [100, 780], [540, 990]],
      ],
    },
  },
];

export const BRANCHES = [
  {
    id: 0,
    ko: '1호점 봄 딸기 테라스',
    en: 'Branch 1: Spring Berry Terrace',
    bg: 'assets/bg/bg_branch1.webp',
    hpMult: 1,
    idlePerSec: 1,
    gimmick: null,
    pathColor: '#FDF3DE',
    pathBorder: '#E5C89E',
    dashColor: 'rgba(200, 164, 106, 0.38)',
    paths: [[
      [60, 40], [60, 230], [440, 230], [440, 490], [170, 490],
      [170, 760], [740, 760], [740, 420], [970, 420], [970, 990],
    ]],
    slots: SLOTS_18_BASE,
  },
  {
    id: 1,
    ko: '2호점 여름 수박 비치',
    en: 'Branch 2: Summer Melon Beach',
    bg: 'assets/bg/bg_branch2.webp',
    hpMult: 6,
    idlePerSec: 8,
    gimmick: 'sand', // 30% zone slows enemies -15%
    pathColor: '#FFF4D6',
    pathBorder: '#D9B77F',
    dashColor: 'rgba(200, 164, 106, 0.42)',
    paths: [[
      [80, 40], [920, 180], [140, 420], [920, 640], [180, 840], [920, 990],
    ]],
    slots: null,
  },
  {
    id: 2,
    ko: '3호점 눈꽃 빙수 라운지',
    en: 'Branch 3: Snowflake Bingsu',
    bg: 'assets/bg/bg_branch3.webp',
    hpMult: 30,
    idlePerSec: 64,
    gimmick: 'ice', // 25% zone speeds enemies +20%
    pathColor: '#EBF6FF',
    pathBorder: '#9EC5E8',
    dashColor: 'rgba(130, 175, 220, 0.48)',
    paths: [[
      [960, 40], [960, 240], [120, 240], [120, 520], [940, 520], [940, 780], [160, 780], [160, 990],
    ]],
    slots: null,
  },
  {
    id: 3,
    ko: '4호점 호치민 플래그십 (오픈 예정)',
    en: 'Branch 4: Ho Chi Minh Flagship (Soon)',
    bg: 'assets/bg/bg_branch4.webp',
    hpMult: 150,
    idlePerSec: 640,
    gimmick: 'dual', // Two-lane split path!
    pathColor: '#F5E8D0',
    pathBorder: '#C8A46A',
    dashColor: 'rgba(200, 164, 106, 0.45)',
    paths: [
      [[100, 40], [100, 480], [420, 480], [420, 820], [540, 990]],
      [[980, 40], [980, 480], [660, 480], [660, 820], [540, 990]],
    ],
    slots: null,
  },
  {
    id: 4,
    ko: '5호점 가을 단풍 피크닉 정원',
    en: 'Branch 5: Autumn Maple Garden',
    bg: 'assets/bg/bg_branch5.webp',
    hpMult: 480,
    idlePerSec: 2400,
    gimmick: 'sand',
    pathColor: '#FFF0D4',
    pathBorder: '#D47A3C',
    dashColor: 'rgba(212, 122, 60, 0.48)',
    paths: [[
      [120, 40], [940, 140], [940, 380], [140, 380], [140, 660], [920, 660], [540, 990],
    ]],
    slots: null,
  },
  {
    id: 5,
    ko: '6호점 야시장 등불 거리',
    en: 'Branch 6: Lantern Night Market',
    bg: 'assets/bg/bg_branch6.webp',
    hpMult: 1500,
    idlePerSec: 8500,
    gimmick: 'dual',
    pathColor: '#FFEAD2',
    pathBorder: '#C84B31',
    dashColor: 'rgba(255, 214, 102, 0.72)',
    paths: [
      [[140, 40], [140, 320], [460, 480], [160, 740], [540, 990]],
      [[940, 40], [940, 320], [620, 480], [920, 740], [540, 990]],
    ],
    slots: null,
  },
  {
    id: 6,
    ko: '7호점 레인보우 과일 놀이공원',
    en: 'Branch 7: Rainbow Fruit Park',
    bg: 'assets/bg/bg_branch7.webp',
    hpMult: 4500,
    idlePerSec: 28000,
    gimmick: 'ice',
    pathColor: '#FFF4FA',
    pathBorder: '#E574B3',
    dashColor: 'rgba(120, 195, 255, 0.72)',
    paths: [[
      [540, 40], [120, 160], [120, 420], [960, 420], [960, 700], [140, 700], [540, 990],
    ]],
    slots: null,
  },
  {
    id: 7,
    ko: '8호점 달빛 벚꽃 온천 테라스',
    en: 'Branch 8: Moonlight Blossom Onsen',
    bg: 'assets/bg/bg_branch8.webp',
    hpMult: 14000,
    idlePerSec: 90000,
    gimmick: 'sand',
    pathColor: '#FFEBF2',
    pathBorder: '#C46D90',
    dashColor: 'rgba(255, 224, 150, 0.72)',
    paths: [[
      [940, 50], [140, 50], [140, 860], [920, 860], [920, 300], [340, 300], [340, 620], [680, 620], [540, 990],
    ]],
    slots: null,
  },
  {
    id: 8,
    ko: '9호점 열대 정글 폭포 카페',
    en: 'Branch 9: Jungle Waterfall Cafe',
    bg: 'assets/bg/bg_branch9.webp',
    hpMult: 42000,
    idlePerSec: 280000,
    gimmick: 'dual',
    pathColor: '#EEFAE8',
    pathBorder: '#3B9A68',
    dashColor: 'rgba(92, 196, 130, 0.6)',
    paths: [
      [[80, 40], [450, 220], [120, 500], [460, 760], [540, 990]],
      [[1000, 40], [630, 220], [960, 500], [620, 760], [540, 990]],
    ],
    slots: null,
  },
  {
    id: 9,
    ko: '10호점 별빛 하늘 구름 성',
    en: 'Branch 10: Starlight Cloud Castle',
    bg: 'assets/bg/bg_branch10.webp',
    hpMult: 130000,
    idlePerSec: 900000,
    gimmick: 'dual',
    pathColor: '#F5F0FF',
    pathBorder: '#9B72E8',
    dashColor: 'rgba(250, 204, 21, 0.85)',
    paths: [
      [[540, 40], [120, 240], [460, 520], [140, 780], [540, 990]],
      [[540, 40], [960, 240], [620, 520], [940, 780], [540, 990]],
    ],
    slots: null,
  },
];

// Helper: Smooth Quadratic/Catmull-Rom polyline sampler for silky curved roads!
function _sampleSmoothPath(ctrlPts, stepsPerSeg = 10) {
  if (ctrlPts.length < 3) return ctrlPts;
  const out = [];
  for (let i = 0; i < ctrlPts.length - 1; i++) {
    const p0 = ctrlPts[Math.max(0, i - 1)];
    const p1 = ctrlPts[i];
    const p2 = ctrlPts[i + 1];
    const p3 = ctrlPts[Math.min(ctrlPts.length - 1, i + 2)];
    for (let s = 0; s < stepsPerSeg; s++) {
      const t = s / stepsPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      const x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push([Math.max(95, Math.min(985, Math.round(x))), Math.max(45, Math.min(985, Math.round(y)))]);
    }
  }
  out.push(ctrlPts[ctrlPts.length - 1]);
  return out;
}

function _mirrorPathX(pts) {
  return pts.map(([x, y]) => [1080 - x, y]);
}

let _lastRoadArchetype = -1;

// Procedural Random Road Generator: Straight, Smooth Curve, Mixed Straight+Curve, Spiral, Arch, Diagonal Wave & Dual-Lane!
export function generateRandomRoadPaths(preferDual = false) {
  const rand = (min, max) => Math.round(min + Math.random() * (max - min));
  const flip = Math.random() < 0.5;
  const totalTypes = preferDual ? 7 : 6;
  let pick = Math.floor(Math.random() * totalTypes);
  if (pick === _lastRoadArchetype) pick = (pick + 1 + Math.floor(Math.random() * (totalTypes - 1))) % totalTypes;
  if (preferDual && Math.random() < 0.45) pick = 6;
  _lastRoadArchetype = pick;

  let paths;
  if (pick === 0) {
    // 1. Crisp Straight Right-Angle S-Path (직선 S자)
    const y1 = rand(195, 255);
    const y2 = rand(445, 515);
    const y3 = rand(705, 775);
    const mx1 = rand(380, 520);
    const mx2 = rand(660, 800);
    paths = [[[110, 50], [110, y1], [mx1, y1], [mx1, y2], [170, y2], [170, y3], [mx2, y3], [mx2, y2 - 50], [950, y2 - 50], [950, 960]]];
  } else if (pick === 1) {
    // 2. Silky Smooth S-Curve River (부드러운 S자 곡선)
    const amp = rand(320, 395);
    const freq = Math.random() < 0.5 ? 2.5 : 3.0;
    const pts = [];
    for (let i = 0; i <= 36; i++) {
      const f = i / 36;
      const y = Math.round(50 + f * 915);
      const x = Math.round(540 + Math.sin(f * Math.PI * freq + 0.35) * amp * (0.85 + 0.15 * Math.sin(f * Math.PI)));
      pts.push([Math.max(110, Math.min(970, x)), y]);
    }
    paths = [pts];
  } else if (pick === 2) {
    // 3. Mixed Straight + Sweeping Curve (직선 + 곡선 혼합)
    const yMid = rand(310, 380);
    const straightTop = [[130, 50], [130, yMid], [460, yMid]];
    const curvedMid = _sampleSmoothPath([
      [460, yMid], [880, yMid + 40], [920, 610], [520, 660], [180, 720], [220, 880],
    ], 8).slice(1);
    const straightEnd = [[580, 880], [920, 880], [920, 965]];
    paths = [[...straightTop, ...curvedMid, ...straightEnd]];
  } else if (pick === 3) {
    // 4. Sweeping Rounded Spiral Courtyard (곡선 소용돌이)
    const ctrl = [
      [130, 65], [540, 75], [930, 140], [940, 520], [900, 850],
      [520, 890], [150, 830], [150, 460], [340, 300], [690, 320],
      [730, 580], [490, 630], [540, 965],
    ];
    paths = [_sampleSmoothPath(ctrl, 7)];
  } else if (pick === 4) {
    // 5. Diagonal Switchback with Curved Corners (대각선 + 곡선 코너)
    const ctrl = [
      [130, 55], [910, 210], [160, 430], [910, 650], [190, 830], [880, 965],
    ];
    paths = [_sampleSmoothPath(ctrl, 9)];
  } else if (pick === 5) {
    // 6. Grand Garden Arch & Double Bend (아치 곡선 + 직선)
    const arch = _sampleSmoothPath([
      [540, 50], [140, 170], [150, 410], [540, 480], [930, 550], [920, 780],
    ], 8);
    paths = [[...arch, [540, 830], [540, 965]]];
  } else {
    // 7. Twin Curved Dual-Lane Merge (2갈래 곡선 듀얼)
    const left = _sampleSmoothPath([
      [120, 50], [130, 280], [420, 430], [160, 680], [470, 860], [540, 965],
    ], 8);
    const right = _mirrorPathX(left);
    paths = [left, right];
  }

  if (flip && paths.length === 1) {
    paths = [_mirrorPathX(paths[0])];
  }
  return paths;
}

export function getBranchMap(branchId = 0, modeId = 0, randomize = true) {
  const base = BRANCHES[branchId] || BRANCHES[0];
  const diff = DIFFICULTIES[modeId] || DIFFICULTIES[0];
  const variant = modeId > 0 ? MODE_VARIANT_ROADS[base.id % MODE_VARIANT_ROADS.length]?.[modeId] : null;
  const preferDual = base.gimmick === 'dual' || modeId >= 2;
  const paths = randomize ? generateRandomRoadPaths(preferDual) : (variant ? variant.paths : base.paths);
  const slots = generateSafeSlotsForPaths(paths);

  return {
    ...base,
    modeId: diff.id,
    mode: diff,
    hpMult: base.hpMult * diff.hpMult,
    rewardMult: diff.rewardMult,
    paths,
    pathColor: variant ? variant.pathColor : base.pathColor,
    pathBorder: variant ? variant.pathBorder : base.pathBorder,
    dashColor: variant ? variant.dashColor : base.dashColor,
    roadDecor: diff.roadDecor,
    veil: diff.veil,
    slots,
  };
}

export function getWaveDef(n, branchHpMult = 1) {
  const growth = n <= 30 ? 1.118 : 1.145;
  let hp = 55 * Math.pow(growth, n - 1) * branchHpMult;
  let count = Math.min(42, 6 + Math.floor(n * 0.8));
  let speed = n > 30 ? Math.min(1.45, 1.0 + (n - 30) * 0.012) : 1.0;
  let armor = 0;
  let leak = 4;
  let boss = null;
  let type = 'sour_drop';

  if (n >= 8) armor = 0.10;
  if (n >= 16) armor = 0.20;
  if (n >= 24) armor = 0.30;
  if (n >= 35) armor = 0.38;
  if (n >= 50) armor = 0.45;

  if (n % 4 === 0) { type = 'sticky_jelly'; speed *= 0.72; leak = 8; }
  if (n % 6 === 0) { type = 'stink_bubble'; speed *= 1.28; leak = 4; }
  if (n >= 12 && n % 4 !== 0 && n % 6 !== 0 && n % 2 === 0) { type = 'mold_blob'; }

  if (n % 10 === 0) {
    const bossOrder = [BOSSES.lemon_king, BOSSES.mold_jelly, BOSSES.sour_queen];
    boss = bossOrder[((n / 10) - 1) % bossOrder.length];
    count = boss.count;
    hp *= boss.hpMult;
    speed = boss.speed * (n > 30 ? 1.1 : 1);
    leak = boss.leak;
  }

  return { wave: n, hp: Math.round(hp), count, speed, armor, leak, type, boss };
}

export function formatNum(n) {
  if (!isFinite(n) || n < 0) return '0';
  if (n < 1000) return Math.floor(n).toString();
  const u = ['', 'K', 'M', 'B', 'T'];
  const t = Math.min(Math.floor(Math.log10(n) / 3), u.length - 1);
  const v = n / Math.pow(10, t * 3);
  return (v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2)) + u[t];
}
