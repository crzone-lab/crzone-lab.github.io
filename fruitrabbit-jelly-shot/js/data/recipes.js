// 12 Permanent Mix Recipes (Spec 6.4)
export const RECIPES = [
  { id: 'love_blend',    a: 'watermelon',  b: 'strawberry',   ko: '러브 블렌드',     en: 'Love Blend',      need: 5, effKo: '포켓 판정 반경 +3%',   effEn: 'Pocket Catch +3%',     effect: { pocketR: 0.03 } },
  { id: 'green_sour',    a: 'lemon',       b: 'kiwi',         ko: '그린 사워',       en: 'Green Sour',      need: 5, effKo: '과즙 스파크 반경 +8%', effEn: 'Spark Radius +8%',     effect: { sparkR: 0.08 } },
  { id: 'peach_soda',    a: 'peach',       b: 'lime',         ko: '피치 소다',       en: 'Peach Soda',      need: 6, effKo: '최대 발사 속도 +40',   effEn: 'Max Launch +40',       effect: { speed: 40 } },
  { id: 'tropical_sun',  a: 'mango',       b: 'papaya',       ko: '트로피컬 선',     en: 'Tropical Sun',    need: 6, effKo: '자석 흡인 범위 +12%',  effEn: 'Magnet Range +12%',    effect: { magnetR: 0.12 } },
  { id: 'berry_mix',     a: 'grape',       b: 'blueberry',    ko: '베리 믹스',       en: 'Berry Mix',       need: 6, effKo: '분열 조각 +1개',       effEn: '+1 Split Shard',       effect: { splitExtra: 1 } },
  { id: 'melon_punch',   a: 'melon',       b: 'pineapple',    ko: '멜론 펀치',       en: 'Melon Punch',     need: 7, effKo: '넉백 임펄스 +20%',     effEn: 'Knockback +20%',       effect: { knock: 0.20 } },
  { id: 'citrus_splash', a: 'orange',      b: 'grapefruit',   ko: '시트러스 스플래시',en: 'Citrus Splash',   need: 7, effKo: '믹스 게이지 획득 +10%',effEn: 'Mix Gauge +10%',       effect: { mixGain: 0.10 } },
  { id: 'coco_rush',     a: 'banana',      b: 'coconut',      ko: '코코 러시',       en: 'Coco Rush',       need: 7, effKo: '커브 스핀 +15%',       effEn: 'Curve Spin +15%',      effect: { spin: 0.15 } },
  { id: 'classic_juice', a: 'apple',       b: 'pear',         ko: '클래식 주스',     en: 'Classic Juice',   need: 8, effKo: '코인 획득 +5%',        effEn: 'Coin Gain +5%',        effect: { coinPct: 0.05 } },
  { id: 'ruby_tea',      a: 'pomegranate', b: 'cherry',       ko: '루비 티',         en: 'Ruby Tea',        need: 8, effKo: '콤보 유지 시간 +0.5초',effEn: 'Combo Window +0.5s',   effect: { comboSec: 0.5 } },
  { id: 'dragon_sting',  a: 'dragon fruit',b: 'durian',       ko: '드래곤 스팅',     en: 'Dragon Sting',    need: 8, effKo: '장애물 피해 +1',       effEn: '+1 Obstacle DMG',      effect: { obsDmg: 1 } },
  { id: 'wm_lemonade',   a: 'watermelon',  b: 'lemon',        ko: '수박 레모네이드', en: 'Melon Lemonade',  need: 9, effKo: '주문 점수 +10%',       effEn: 'Order Score +10%',     effect: { scorePct: 0.10 } },
];

export function recipeKey(a, b) {
  return [a, b].sort().join('|');
}
