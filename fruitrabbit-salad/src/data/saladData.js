// FruitRabbit Salad Brawl — Core Spec v1.0 Data
// 34 Real Ingredients · 52 Real Salad Recipes · 5 Efficacy Tags · 3 Calorie Bands · 51 Heroes · 8 Rounds · 10 Chapters

export const TIER = {
  1: { ko: '생', en: 'Fresh', mul: 1.0, badge: 'L1', color: '#6BBF73' },
  2: { ko: '손질', en: 'Prepped', mul: 2.1, badge: 'L2', color: '#3B82F6' },
  3: { ko: '조리', en: 'Cooked', mul: 4.4, badge: 'L3', color: '#EC4899' },
  4: { ko: '시그니처', en: 'Signature', mul: 9.0, badge: 'L4', color: '#F59E0B' },
};

export const EFF = {
  eye:  { id: 'eye',  icon: '👁️', ko: '눈 건강',       en: 'Eye Care',      stat: 'crit',  per: 0.02,  cap: 0.15, color: '#6366F1' },
  skin: { id: 'skin', icon: '✨', ko: '피부·항산화',   en: 'Skin Glow',     stat: 'regen', per: 0.8,   cap: 6.0,  color: '#EC4899' },
  gut:  { id: 'gut',  icon: '🌿', ko: '장 건강·소화',  en: 'Gut Health',    stat: 'aspd',  per: 0.03,  cap: 0.18, color: '#10B981' },
  imm:  { id: 'imm',  icon: '💪', ko: '면역·활력',     en: 'Immunity',      stat: 'atk',   per: 0.025, cap: 0.15, color: '#F59E0B' },
  diet: { id: 'diet', icon: '⚖️', ko: '다이어트·혈당', en: 'Light & Trim',  stat: 'cdr',   per: 0.03,  cap: 0.18, color: '#06B6D4' },
};
export const EFF_KEYS = ['eye', 'skin', 'gut', 'imm', 'diet'];

export const BAND = {
  light:    { id: 'light',    ko: '가벼운 한 그릇', en: 'Light Bowl',    badge: '🌿', max: 300,  atk: 0,    hp: 0,    aspd: 0.12, cdr: 0.10, score: 1.10, titleKo: '다이어트 요정', titleEn: 'Light Fairy',    bonusKo: '공속 +12% · 쿨감 -10% · 점수 ×1.10', bonusEn: 'SPD +12% · CDR -10% · Score ×1.10', color: '#10B981' },
  balanced: { id: 'balanced', ko: '균형 잡힌 한 끼', en: 'Balanced Meal', badge: '🥗', max: 500,  atk: 0.08, hp: 0.08, aspd: 0.08, cdr: 0.08, score: 1.25, titleKo: '영양사 인증',   titleEn: 'Dietitian Pick', bonusKo: '전 스탯 +8% · 점수 ×1.25',          bonusEn: 'All Stats +8% · Score ×1.25',       color: '#F59E0B' },
  heavy:    { id: 'heavy',    ko: '에너지 폭식',    en: 'Power Feast',   badge: '🔥', max: 9999, atk: 0.22, hp: 0.15, aspd: -0.08, cdr: -0.05, score: 1.15, titleKo: '대식가 토끼',  titleEn: 'Feast Rabbit',   bonusKo: '공격 +22% · HP +15% · 점수 ×1.15',  bonusEn: 'ATK +22% · HP +15% · Score ×1.15',  color: '#F43F5E' },
};

export const FIVE_COLOR = { atk: 0.08, hp: 0.08, aspd: 0.08, crit: 0.05 };

export const PRICE_BY_CELLS = { 1: 3, 2: 4, 4: 6 };
export const GMUL = { veg: 1.0, fruit: 0.9, nut: 0.5, dressing: 0.35 };
export const BOWL_STAGES = [
  { w: 3, h: 3, cells: 9 },   // Start (R1~R3)
  { w: 3, h: 4, cells: 12 },  // After R3
  { w: 4, h: 4, cells: 16 },  // After R5
  { w: 4, h: 5, cells: 20 },  // After R7
];

// 34 Real Ingredients (10 Veg, 10 Fruit, 8 Nut/Topping, 6 Dressing)
export const ING_LIST = [
  // Vegetables (10)
  { id: 'romaine',       ko: '로메인 상추',   en: 'Romaine Lettuce', group: 'veg', size: [2, 2], serving: '50g', grams: 50,  kcal: 9,  hp: 180, atk: 4, interval: 1.6, crit: 0,    efficacy: ['gut', 'eye'] },
  { id: 'cabbage',       ko: '양배추',       en: 'Cabbage',         group: 'veg', size: [2, 2], serving: '50g', grams: 50,  kcal: 12, hp: 186, atk: 4, interval: 1.7, crit: 0,    efficacy: ['gut'] },
  { id: 'spinach',       ko: '시금치',       en: 'Spinach',         group: 'veg', size: [1, 2], serving: '50g', grams: 50,  kcal: 12, hp: 106, atk: 5, interval: 1.4, crit: 0,    efficacy: ['eye', 'imm'] },
  { id: 'broccoli',      ko: '브로콜리',     en: 'Broccoli',        group: 'veg', size: [1, 2], serving: '50g', grams: 50,  kcal: 17, hp: 117, atk: 6, interval: 1.5, crit: 0,    efficacy: ['imm', 'skin'] },
  { id: 'cherry_tomato', ko: '방울토마토',   en: 'Cherry Tomato',   group: 'veg', size: [1, 2], serving: '75g', grams: 75,  kcal: 14, hp: 111, atk: 6, interval: 1.2, crit: 0.02, efficacy: ['skin', 'imm'] },
  { id: 'cucumber',      ko: '오이',         en: 'Cucumber',        group: 'veg', size: [1, 1], serving: '50g', grams: 50,  kcal: 7,  hp: 55,  atk: 3, interval: 1.5, crit: 0,    efficacy: ['diet'] },
  { id: 'carrot',        ko: '당근',         en: 'Carrot',          group: 'veg', size: [1, 1], serving: '40g', grams: 40,  kcal: 16, hp: 75,  atk: 4, interval: 1.4, crit: 0,    efficacy: ['eye', 'skin'] },
  { id: 'bell_pepper',   ko: '파프리카',     en: 'Bell Pepper',     group: 'veg', size: [1, 2], serving: '50g', grams: 50,  kcal: 15, hp: 113, atk: 5, interval: 1.3, crit: 0.02, efficacy: ['skin', 'imm'] },
  { id: 'beet',          ko: '비트',         en: 'Beet',            group: 'veg', size: [1, 1], serving: '40g', grams: 40,  kcal: 17, hp: 77,  atk: 4, interval: 1.5, crit: 0,    efficacy: ['imm', 'diet'] },
  { id: 'avocado',       ko: '아보카도',     en: 'Avocado',         group: 'veg', size: [1, 2], serving: '50g', grams: 50,  kcal: 80, hp: 256, atk: 7, interval: 1.8, crit: 0.02, efficacy: ['skin', 'diet'] },

  // Fruits (10)
  { id: 'watermelon', ko: '수박',     en: 'Watermelon', group: 'fruit', size: [2, 2], serving: '150g', grams: 150, kcal: 46, hp: 235, atk: 26, interval: 1.9,  crit: 0,    splash: 1.0, efficacy: ['imm', 'diet'] },
  { id: 'strawberry', ko: '딸기',     en: 'Strawberry', group: 'fruit', size: [1, 2], serving: '100g', grams: 100, kcal: 34, hp: 139, atk: 19, interval: 1.0,  crit: 0.05, efficacy: ['skin', 'imm'] },
  { id: 'lemon',      ko: '레몬',     en: 'Lemon',      group: 'fruit', size: [1, 1], serving: '20g',  grams: 20,  kcal: 6,  hp: 48,  atk: 8,  interval: 1.1,  crit: 0.08, efficacy: ['skin', 'gut'] },
  { id: 'kiwi',       ko: '키위',     en: 'Kiwi',       group: 'fruit', size: [1, 2], serving: '75g',  grams: 75,  kcal: 46, hp: 163, atk: 24, interval: 0.95, crit: 0.05, efficacy: ['gut', 'imm'] },
  { id: 'blueberry',  ko: '블루베리', en: 'Blueberry',  group: 'fruit', size: [1, 1], serving: '50g',  grams: 50,  kcal: 29, hp: 93,  atk: 16, interval: 0.8,  crit: 0.10, efficacy: ['eye', 'skin'] },
  { id: 'orange',     ko: '오렌지',   en: 'Orange',     group: 'fruit', size: [1, 2], serving: '100g', grams: 100, kcal: 47, hp: 165, atk: 25, interval: 1.1,  crit: 0.05, efficacy: ['imm', 'skin'] },
  { id: 'apple',      ko: '사과',     en: 'Apple',      group: 'fruit', size: [1, 2], serving: '100g', grams: 100, kcal: 52, hp: 175, atk: 27, interval: 1.25, crit: 0.04, efficacy: ['gut', 'diet'] },
  { id: 'grape',      ko: '포도',     en: 'Grape',      group: 'fruit', size: [1, 1], serving: '60g',  grams: 60,  kcal: 41, hp: 117, atk: 22, interval: 1.0,  crit: 0.05, efficacy: ['skin', 'imm'] },
  { id: 'peach',      ko: '복숭아',   en: 'Peach',      group: 'fruit', size: [1, 2], serving: '100g', grams: 100, kcal: 39, hp: 149, atk: 20, interval: 0.95, crit: 0.06, efficacy: ['skin', 'gut'] },
  { id: 'pineapple',  ko: '파인애플', en: 'Pineapple',  group: 'fruit', size: [1, 2], serving: '80g',  grams: 80,  kcal: 40, hp: 151, atk: 21, interval: 1.6,  crit: 0.04, splash: 0.6, efficacy: ['gut', 'imm'] },

  // Nuts & Toppings (8)
  { id: 'almond',    ko: '아몬드',     en: 'Almond',         group: 'nut', size: [1, 1], serving: '15g', grams: 15, kcal: 87, hp: 116, atk: 0, interval: 0, crit: 0, efficacy: ['skin', 'diet'], aura: { type: 'atk',  value: 0.06, descKo: '인접 공격 +6%',  descEn: 'Adj ATK +6%' } },
  { id: 'walnut',    ko: '호두',       en: 'Walnut',         group: 'nut', size: [1, 1], serving: '14g', grams: 14, kcal: 92, hp: 121, atk: 0, interval: 0, crit: 0, efficacy: ['eye', 'skin'],  aura: { type: 'atk',  value: 0.06, descKo: '인접 공격 +6%',  descEn: 'Adj ATK +6%' } },
  { id: 'cashew',    ko: '캐슈넛',     en: 'Cashew',         group: 'nut', size: [1, 1], serving: '15g', grams: 15, kcal: 83, hp: 111, atk: 0, interval: 0, crit: 0, efficacy: ['imm', 'skin'],  aura: { type: 'atk',  value: 0.06, descKo: '인접 공격 +6%',  descEn: 'Adj ATK +6%' } },
  { id: 'sunflower', ko: '해바라기씨', en: 'Sunflower Seed', group: 'nut', size: [1, 1], serving: '10g', grams: 10, kcal: 58, hp: 84,  atk: 0, interval: 0, crit: 0, efficacy: ['skin', 'imm'],  aura: { type: 'atk',  value: 0.06, descKo: '인접 공격 +6%',  descEn: 'Adj ATK +6%' } },
  { id: 'feta',      ko: '페타 치즈',   en: 'Feta Cheese',    group: 'nut', size: [1, 1], serving: '20g', grams: 20, kcal: 53, hp: 78,  atk: 0, interval: 0, crit: 0, efficacy: ['imm', 'diet'],  aura: { type: 'hp',   value: 0.08, descKo: '인접 HP +8%',    descEn: 'Adj HP +8%' } },
  { id: 'egg',       ko: '삶은 달걀',   en: 'Boiled Egg',     group: 'nut', size: [1, 1], serving: '50g', grams: 50, kcal: 75, hp: 102, atk: 0, interval: 0, crit: 0, efficacy: ['imm', 'eye'],   aura: { type: 'hp',   value: 0.08, descKo: '인접 HP +8%',    descEn: 'Adj HP +8%' } },
  { id: 'crouton',   ko: '크루통',     en: 'Crouton',        group: 'nut', size: [1, 1], serving: '10g', grams: 10, kcal: 41, hp: 65,  atk: 0, interval: 0, crit: 0, efficacy: [],               aura: { type: 'aspd', value: 0.06, descKo: '인접 공속 +6%',  descEn: 'Adj SPD +6%' } },
  { id: 'quinoa',    ko: '퀴노아',     en: 'Quinoa',         group: 'nut', size: [1, 1], serving: '40g', grams: 40, kcal: 48, hp: 73,  atk: 0, interval: 0, crit: 0, efficacy: ['gut', 'imm'],   aura: { type: 'cdr',  value: 0.05, descKo: '인접 쿨감 -5%',  descEn: 'Adj CDR -5%' } },

  // Dressings (6)
  { id: 'olive_oil',      ko: '올리브오일',   en: 'Olive Oil',      group: 'dressing', size: [1, 1], serving: '13g', grams: 13, kcal: 115, hp: 103, atk: 0, interval: 0, crit: 0, efficacy: ['skin', 'imm'],  aura: { type: 'hp',    value: 0.15, descKo: '오라 HP +15%',   descEn: 'Aura HP +15%' } },
  { id: 'balsamic',       ko: '발사믹 식초',  en: 'Balsamic',       group: 'dressing', size: [1, 1], serving: '15g', grams: 15, kcal: 13,  hp: 24,  atk: 0, interval: 0, crit: 0, efficacy: ['diet', 'gut'],  aura: { type: 'cdr',   value: 0.10, descKo: '오라 쿨감 -10%', descEn: 'Aura CDR -10%' } },
  { id: 'lemon_dressing', ko: '레몬 드레싱',  en: 'Lemon Dressing', group: 'dressing', size: [1, 1], serving: '15g', grams: 15, kcal: 60,  hp: 60,  atk: 0, interval: 0, crit: 0, efficacy: ['skin', 'eye'],  aura: { type: 'crit',  value: 0.08, descKo: '오라 치명 +8%p', descEn: 'Aura Crit +8%' } },
  { id: 'sesame',         ko: '참깨 드레싱',  en: 'Sesame Dressing',group: 'dressing', size: [1, 1], serving: '15g', grams: 15, kcal: 65,  hp: 64,  atk: 0, interval: 0, crit: 0, efficacy: ['skin', 'imm'],  aura: { type: 'vegDef',value: 0.20, descKo: '야채 방어 +20%', descEn: 'Veg DEF +20%' } },
  { id: 'yogurt',         ko: '요거트 드레싱',en: 'Yogurt Dressing',group: 'dressing', size: [1, 1], serving: '20g', grams: 20, kcal: 30,  hp: 37,  atk: 0, interval: 0, crit: 0, efficacy: ['gut', 'imm'],   aura: { type: 'regen', value: 1.5,  descKo: '오라 회복 +1.5/s',descEn: 'Aura +1.5 HP/s' } },
  { id: 'honey_mustard',  ko: '허니머스터드', en: 'Honey Mustard',  group: 'dressing', size: [1, 1], serving: '15g', grams: 15, kcal: 55,  hp: 56,  atk: 0, interval: 0, crit: 0, efficacy: ['gut'],          aura: { type: 'aspd',  value: 0.12, descKo: '오라 공속 +12%', descEn: 'Aura SPD +12%' } },
];

export const ING = Object.fromEntries(ING_LIST.map((x) => [x.id, x]));

export function ingPrice(id) {
  const d = ING[id];
  if (!d) return 3;
  return PRICE_BY_CELLS[d.size[0] * d.size[1]] || 3;
}

// 52 Real Special Salad Recipes (exact Spec 5.2 table!)
const RAW_RECIPES = [
  ['caesar', 1, '시저 샐러드', 'Caesar Salad', ['romaine','crouton','feta','egg','olive_oil'], 'team_atk', 0.10, '전 유닛 공격력 +10%', 'All ATK +10%', '로메인의 비타민K와 달걀 단백질이 어우러진 클래식 한 그릇!'],
  ['greek', 1, '그리스 샐러드', 'Greek Salad', ['romaine','cherry_tomato','cucumber','feta','olive_oil'], 'team_def', 0.15, '야채 방어력 +15%', 'Veg DEF +15%', '올리브오일의 불포화지방산과 토마토 리코펜의 지중해 조합!'],
  ['watermelon_feta', 1, '수박 페타 샐러드', 'Watermelon Feta Salad', ['watermelon','feta','lemon','sesame'], 'team_crit', 0.05, '전 유닛 치명타 +5%p', 'All Crit +5%', '수박의 수분·시트룰린과 짭조름한 페타 치즈의 상쾌한 궁합!'],
  ['strawberry_spinach', 1, '딸기 시금치 샐러드', 'Strawberry Spinach Salad', ['strawberry','spinach','almond','balsamic'], 'team_crit', 0.06, '전 유닛 치명타 +6%p', 'All Crit +6%', '딸기 비타민C와 시금치 엽산·루테인을 한 번에 즐겨요!'],
  ['coleslaw', 1, '콜슬로', 'Coleslaw', ['cabbage','carrot','apple','yogurt'], 'gold_round', 4, '라운드 코인 +4', '+4 Coins/Round', '양배추와 사과의 식이섬유가 아삭한 식감을 만들어줘요!'],
  ['garden', 1, '가든 샐러드', 'Garden Salad', ['romaine','cherry_tomato','cucumber','carrot','balsamic'], 'team_aspd', 0.08, '전 유닛 공속 +8%', 'All SPD +8%', '59 kcal 초가벼움! 채소 본연의 신선함이 살아있는 기본 볼!'],
  ['carousel_candy', 2, '회전목마 캔디 샐러드', 'Carousel Candy Salad', ['strawberry','grape','peach','crouton','yogurt'], 'gold_round', 6, '라운드 코인 +6', '+6 Coins/Round', '달콤한 제철 과일 3종과 부드러운 요거트의 디저트 샐러드!'],
  ['kiwi_cucumber', 2, '키위 오이 샐러드', 'Kiwi Cucumber Salad', ['kiwi','cucumber','lemon_dressing','sunflower'], 'team_regen', 2.0, '볼 초당 회복 +2', 'Bowl +2 HP/s', '키위의 액티니딘 효소와 오이의 수분이 상쾌함을 더해줘요!'],
  ['summer_beach', 2, '여름 수박 비치 볼', 'Summer Beach Bowl', ['watermelon','pineapple','cucumber','feta','lemon'], 'team_crit', 0.07, '전 유닛 치명타 +7%p', 'All Crit +7%', '수박과 파인애플로 채운 청량한 여름 해변 샐러드!'],
  ['pineapple_sesame', 2, '파인애플 참깨 샐러드', 'Pineapple Sesame Salad', ['pineapple','cucumber','bell_pepper','sesame'], 'team_def', 0.12, '야채 방어력 +12%', 'Veg DEF +12%', '고소한 참깨 향과 달콤한 파인애플이 입맛을 돋워줘요!'],
  ['tropical_salsa', 2, '트로피컬 살사', 'Tropical Salsa Salad', ['watermelon','pineapple','cherry_tomato','lemon'], 'team_aspd', 0.10, '전 유닛 공속 +10%', 'All SPD +10%', '106 kcal 가벼운 열대 과일 살사 스타일 샐러드!'],
  ['moonlit_onsen', 3, '달빛 온천 샐러드', 'Moonlit Onsen Salad', ['broccoli','egg','quinoa','yogurt','lemon_dressing'], 'team_regen', 3.0, '볼 초당 회복 +3', 'Bowl +3 HP/s', '브로콜리·달걀·퀴노아의 든든한 단백질 조합!'],
  ['snowflake_bingsu', 3, '눈꽃 빙수 샐러드', 'Snowflake Bingsu Salad', ['kiwi','blueberry','yogurt','almond'], 'team_regen', 2.5, '볼 초당 회복 +2.5', 'Bowl +2.5 HP/s', '요거트 눈꽃 위에 키위·블루베리·아몬드를 듬뿍!'],
  ['broccoli_crunch', 3, '브로콜리 크런치', 'Broccoli Crunch Salad', ['broccoli','almond','cabbage','yogurt'], 'team_def', 0.18, '야채 방어력 +18%', 'Veg DEF +18%', '아삭한 양배추와 구운 아몬드의 고소한 식감!'],
  ['beet_orange', 3, '비트 & 오렌지 샐러드', 'Beet & Orange Salad', ['beet','orange','sesame','romaine'], 'team_atk', 0.12, '전 유닛 공격력 +12%', 'All ATK +12%', '붉은 비트와 상큼한 오렌지의 비타민C 시너지!'],
  ['wedge', 3, '웨지 샐러드', 'Wedge Salad', ['cabbage','cherry_tomato','crouton','yogurt'], 'team_hp', 0.10, '전 유닛 최대 HP +10%', 'All HP +10%', '97 kcal로 가볍고 바삭한 스테이크하우스 스타일!'],
  ['saigon_rooftop', 4, '호치민 루프탑 샐러드', 'Saigon Rooftop Salad', ['pineapple','orange','cashew','bell_pepper','sesame'], 'team_atk', 0.14, '전 유닛 공격력 +14%', 'All ATK +14%', '열대 과일과 고소한 캐슈넛이 어우러진 동남아 감성 볼!'],
  ['peach_feta', 4, '복숭아 페타 샐러드', 'Peach & Feta Salad', ['peach','feta','olive_oil','romaine'], 'team_hp', 0.12, '전 유닛 최대 HP +12%', 'All HP +12%', '향긋한 복숭아와 짭짤한 페타 치즈의 부드러운 밸런스!'],
  ['waldorf', 4, '왈도프 샐러드', 'Waldorf Salad', ['apple','grape','walnut','yogurt'], 'team_crit', 0.08, '전 유닛 치명타 +8%p', 'All Crit +8%', '사과·포도·호두 오메가3로 완성하는 뉴욕 명물 과일 샐러드!'],
  ['apple_cheese', 4, '애플 치즈 샐러드', 'Apple & Cheese Salad', ['apple','feta','walnut','balsamic'], 'team_hp', 0.14, '전 유닛 최대 HP +14%', 'All HP +14%', '발사믹의 산미가 사과의 단맛을 깔끔하게 잡아줘요!'],
  ['caprese', 4, '카프레제 샐러드', 'Caprese Salad', ['cherry_tomato','feta','olive_oil','spinach'], 'team_crit', 0.06, '전 유닛 치명타 +6%p', 'All Crit +6%', '이탈리아 감성의 토마토·치즈·올리브오일 심플 샐러드!'],
  ['farmers_market', 5, '파머스 마켓 샐러드', "Farmer's Market Salad", ['romaine','carrot','cherry_tomato','apple','walnut','olive_oil','lemon_dressing'], 'team_atk', 0.16, '전 유닛 공격력 +16%', 'All ATK +16%', '제철 채소·과일·견과를 균형 있게 담은 358 kcal 한 끼!'],
  ['autumn_leaf', 5, '가을 단풍 샐러드', 'Autumn Leaf Salad', ['beet','apple','walnut','balsamic','sunflower'], 'gold_round', 8, '라운드 코인 +8', '+8 Coins/Round', '붉은 비트와 사과, 고소한 호두가 가을 색감을 완성해요!'],
  ['panzanella', 5, '파네 샐러드', 'Panzanella', ['crouton','cherry_tomato','cucumber','olive_oil','balsamic'], 'team_aspd', 0.12, '전 유닛 공속 +12%', 'All SPD +12%', '토스카나식 바삭한 빵 크루통과 토마토의 조화!'],
  ['grape_slaw', 5, '포도 슬로', 'Grape Slaw', ['grape','cabbage','walnut','yogurt'], 'gold_round', 7, '라운드 코인 +7', '+7 Coins/Round', '포도의 안토시아닌과 양배추의 산뜻한 만남!'],
  ['egg_slaw', 5, '에그 슬로', 'Egg Slaw', ['egg','cabbage','cucumber','honey_mustard'], 'team_hp', 0.12, '전 유닛 최대 HP +12%', 'All HP +12%', '삶은 달걀과 허니머스터드로 고소하고 부드럽게!'],
  ['nut_energy', 6, '견과 에너지 볼', 'Nut Energy Bowl', ['almond','walnut','cashew','sunflower','crouton','olive_oil','egg'], 'team_atk', 0.20, '전 유닛 공격력 +20%', 'All ATK +20%', '견과 4종과 올리브오일의 고열량(551 kcal) 파워 에너지 볼!'],
  ['moonlight_feast', 6, '달빛 야시장 만찬', 'Moonlight Feast Bowl', ['walnut','cashew','almond','olive_oil','crouton','feta','egg'], 'team_atk', 0.24, '전 유닛 공격력 +24%', 'All ATK +24%', '풍성한 견과와 치즈·달걀로 화력을 극대화하는 만찬 볼!'],
  ['cobb', 6, '코블 샐러드', 'Cobb Salad', ['romaine','cherry_tomato','avocado','egg','feta','olive_oil'], 'team_atk', 0.18, '전 유닛 공격력 +18%', 'All ATK +18%', '아보카도·달걀·치즈가 한 줄씩 어우러진 346 kcal 균형식!'],
  ['avocado_egg_boat', 6, '아보카도 에그 보트', 'Avocado Egg Boat', ['avocado','egg','lemon','sesame','walnut'], 'team_crit', 0.09, '전 유닛 치명타 +9%p', 'All Crit +9%', '아보카도의 부드러운 지방과 달걀 단백질의 완벽한 조화!'],
  ['night_market', 6, '등불 야시장 샐러드', 'Night Market Salad', ['bell_pepper','egg','cashew','crouton','sesame'], 'team_aspd', 0.14, '전 유닛 공속 +14%', 'All SPD +14%', '고소한 참깨 드레싱과 캐슈넛의 야시장 별미!'],
  ['cheese_nut_platter', 7, '치즈 견과 플래터', 'Cheese & Nut Platter', ['feta','almond','walnut','crouton','romaine','olive_oil','avocado','egg'], 'team_hp', 0.18, '전 유닛 최대 HP +18%', 'All HP +18%', '8종 재료가 꽉 찬 552 kcal 호화 플래터!'],
  ['chef_signature', 7, '셰프 시그니처 볼', "Chef's Signature Bowl", ['avocado','quinoa','egg','feta','almond','walnut','olive_oil'], 'team_atk', 0.18, '전 유닛 공격력 +18%', 'All ATK +18%', '성인 한 끼 열량 550 kcal, 단백질과 좋은 지방이 가득!'],
  ['egg_caesar', 7, '에그 시저 샐러드', 'Egg Caesar Salad', ['romaine','egg','crouton','feta','yogurt','olive_oil'], 'team_aspd', 0.13, '전 유닛 공속 +13%', 'All SPD +13%', '요거트와 올리브오일을 섞은 부드러운 323 kcal 시저 볼!'],
  ['broccoli_cheese', 7, '브로콜리 치즈 샐러드', 'Broccoli Cheese Salad', ['feta','crouton','broccoli','olive_oil','walnut'], 'team_def', 0.22, '야채 방어력 +22%', 'Veg DEF +22%', '브로콜리와 고소한 치즈·호두가 단단한 방어선을 만들어요!'],
  ['quinoa_power', 7, '퀴노아 파워 볼', 'Quinoa Power Bowl', ['quinoa','avocado','cherry_tomato','spinach','almond','lemon_dressing'], 'team_hp', 0.15, '전 유닛 최대 HP +15%', 'All HP +15%', '완전 단백질 퀴노아와 아보카도의 301 kcal 건강 균형 볼!'],
  ['starlight_castle', 8, '별빛 성 샐러드', 'Starlight Castle Salad', ['blueberry','grape','feta','almond','olive_oil'], 'score_pct', 0.10, '라운드 점수 +10%', 'Score +10%', '보랏빛 블루베리·포도의 폴리페놀이 반짝이는 325 kcal 볼!'],
  ['nicoise', 8, '니수아즈 샐러드', 'Niçoise Salad', ['egg','quinoa','cucumber','cherry_tomato','olive_oil','feta'], 'team_atk', 0.16, '전 유닛 공격력 +16%', 'All ATK +16%', '프랑스 니스 지방의 대표 균형 샐러드(312 kcal)!'],
  ['five_color_super', 8, '오색 슈퍼푸드 볼', 'Five-Color Superfood Bowl', ['beet','blueberry','broccoli','avocado','quinoa','carrot','apple'], 'team_regen', 3.5, '볼 회복 +3.5/s · 5색 균형', 'Bowl +3.5/s · 5-Color', '5대 효능을 모두 2개 이상 채우는 궁극의 무지개 슈퍼푸드 볼!'],
  ['eye_care', 8, '눈 건강 볼', 'Eye-Care Bowl', ['carrot','spinach','blueberry','walnut','lemon_dressing'], 'team_crit', 0.10, '전 유닛 치명타 +10%p', 'All Crit +10%', '당근 베타카로틴·시금치 루테인·블루베리 안토시아닌 조합!'],
  ['tabbouleh', 8, '타불레', 'Tabbouleh', ['quinoa','cucumber','cherry_tomato','lemon','olive_oil'], 'hero_cdr', 0.15, '히어로 쿨다운 -15%', 'Hero CDR -15%', '레몬향 가득한 중동식 퀴노아 허브 샐러드!'],
  ['avocado_energy', 9, '아보카도 에너지 볼', 'Avocado Energy Bowl', ['avocado','olive_oil','egg','feta','quinoa','walnut','cashew'], 'team_hp', 0.20, '전 유닛 최대 HP +20%', 'All HP +20%', '546 kcal 에너지 폭식 빌드의 든든한 탱킹 볼!'],
  ['golden_harvest', 9, '골든 하베스트 볼', 'Golden Harvest Bowl', ['pineapple','orange','cashew','quinoa','olive_oil'], 'gold_round', 10, '라운드 코인 +10', '+10 Coins/Round', '황금빛 열대 과일과 퀴노아로 코인 수익을 극대화해요!'],
  ['sesame_crunch', 9, '참깨 크런치 볼', 'Sesame Crunch Bowl', ['cabbage','carrot','sunflower','sesame','crouton','quinoa','almond'], 'team_def', 0.20, '야채 방어력 +20%', 'Veg DEF +20%', '해바라기씨·아몬드·크루통의 3단 바삭 식감!'],
  ['jungle_waterfall', 9, '열대 폭포 샐러드', 'Jungle Waterfall Salad', ['pineapple','kiwi','cucumber','avocado','sesame'], 'team_aspd', 0.15, '전 유닛 공속 +15%', 'All SPD +15%', '열대 과일 3종과 아보카도의 청량한 정글 볼!'],
  ['jungle_party', 9, '정글 가든 파티', 'Jungle Garden Party', ['bell_pepper','carrot','grape','peach','almond','yogurt'], 'team_crit', 0.08, '전 유닛 치명타 +8%p', 'All Crit +8%', '알록달록 파프리카와 달콤한 포도·복숭아 파티 볼!'],
  ['royal_caesar', 10, '로열 시저 볼', 'Royal Caesar Bowl', ['crouton','feta','egg','olive_oil','almond','walnut','avocado'], 'team_atk', 0.22, '전 유닛 공격력 +22%', 'All ATK +22%', '543 kcal 궁극의 프리미엄 로열 시저 샐러드!'],
  ['golden_cheese', 10, '골든 치즈 볼', 'Golden Cheese Bowl', ['feta','olive_oil','walnut','cashew','almond','pineapple','orange'], 'gold_round', 12, '라운드 코인 +12', '+12 Coins/Round', '황금 과일과 프리미엄 치즈·견과 3종의 517 kcal 럭셔리 볼!'],
  ['starlight_royal', 10, '별빛 로열 볼', 'Starlight Royal Bowl', ['watermelon','strawberry','kiwi','blueberry','orange','yogurt'], 'score_pct', 0.15, '라운드 점수 +15%', 'Score +15%', '과일 5종과 요거트가 어우러진 과일토끼 카페 시그니처!'],
  ['carrot_rape', 10, '당근 라페', 'Carrot Râpé', ['carrot','lemon','olive_oil','sunflower'], 'team_crit', 0.07, '전 유닛 치명타 +7%p', 'All Crit +7%', '프랑스 가정식 당근 라페 — 올리브오일이 베타카로틴 흡수를 도와요!'],
  ['gut_fermented', 10, '장 건강 발효 볼', 'Gut-Friendly Fermented Bowl', ['cabbage','apple','yogurt','quinoa','balsamic'], 'team_regen', 4.0, '볼 초당 회복 +4', 'Bowl +4 HP/s', '요거트 유산균과 양배추·사과·퀴노아 식이섬유의 완벽 조화!'],
  ['cucumber_light', 10, '오이 라이트 볼', 'Cucumber Light Bowl', ['cucumber','cabbage','lemon','balsamic'], 'team_aspd', 0.09, '전 유닛 공속 +9%', 'All SPD +9%', '단 38 kcal! 52종 중 가장 가벼운 초고속 리프레시 볼!'],
];

export const RECIPES = RAW_RECIPES.map(([id, chapter, ko, en, need, buffType, buffVal, descKo, descEn, tip], idx) => {
  const kcal = need.reduce((s, k) => s + (ING[k]?.kcal || 0), 0);
  const band = kcal < 300 ? 'light' : kcal < 500 ? 'balanced' : 'heavy';
  const effCount = { eye: 0, skin: 0, gut: 0, imm: 0, diet: 0 };
  for (const k of need) for (const e of (ING[k]?.efficacy || [])) effCount[e]++;
  return {
    no: idx + 1,
    id, chapter, ko, en, need, t2: [], kcal, band, effCount,
    buff: { type: buffType, value: buffVal, descKo, descEn },
    tip,
  };
});

export const RECIPE_MAP = Object.fromEntries(RECIPES.map((r) => [r.id, r]));

// 5 Hero Classes & 51 Original Fruit Rabbit Heroes (Spec 6.1 & 6.2)
export const HERO_CLASSES = {
  tanker:  { id: 'tanker',  icon: '🛡️', ko: '탱커',   en: 'Tanker',  rep: 'watermelon', color: '#10B981', passiveKo: '볼 최대 HP +25% · 야채 방어 +10%', passiveEn: 'Bowl HP +25%, Veg DEF +10%', ultKo: '씨앗 방패 (2.5초 무적)', ultEn: 'Seed Shield (2.5s Invuln)' },
  striker: { id: 'striker', icon: '⚔️', ko: '딜러',   en: 'Striker', rep: 'strawberry', color: '#F43F5E', passiveKo: '과일 공격력 +18%',                  passiveEn: 'Fruit ATK +18%',             ultKo: '딸기 러시 (4초 과일 공속 ×2)', ultEn: 'Berry Rush (4s Fruit SPD ×2)' },
  support: { id: 'support', icon: '✨', ko: '서포터', en: 'Support', rep: 'lemon',      color: '#F59E0B', passiveKo: '드레싱 오라 +50% · 상점 슬롯 +1',   passiveEn: 'Dressing Aura +50%, Shop +1', ultKo: '시트러스 스프레이 (적 감속 40%)', ultEn: 'Citrus Spray (Slow 40% 3s)' },
  healer:  { id: 'healer',  icon: '💚', ko: '힐러',   en: 'Healer',  rep: 'kiwi',       color: '#22C55E', passiveKo: '볼 회복 +2/s · 5초마다 재료 회복',  passiveEn: 'Bowl +2 HP/s, Periodic Heal', ultKo: '그린 리커버리 (전 재료 30% 회복)', ultEn: 'Green Recovery (Heal 30%)' },
  speed:   { id: 'speed',   icon: '⚡', ko: '스피드', en: 'Speed',   rep: 'peach',      color: '#EC4899', passiveKo: '쿨다운 -20% · 빠른 궁극기 충전',    passiveEn: 'CDR -20%, Fast Ult Charge',   ultKo: '피치 대시 (저체력 적 3마리 처치)', ultEn: 'Peach Dash (Execute 3 Enemies)' },
};

export const GRADES = {
  common: { ko: '일반', en: 'Common', mul: 1.00, color: '#8C735B', unlockCh: 1 },
  rare:   { ko: '희귀', en: 'Rare',   mul: 1.15, color: '#3B82F6', unlockCh: 2 },
  epic:   { ko: '영웅', en: 'Epic',   mul: 1.35, color: '#A855F7', unlockCh: 4 },
  legend: { ko: '전설', en: 'Legend', mul: 1.60, color: '#F59E0B', unlockCh: 6 },
};

const RAW_HEROES = [
  // H1 Tanker (9)
  ['watermelon','수박토끼','Watermelon','tanker','legend',true], ['melon','멜론토끼','Melon','tanker','epic',false],
  ['apple','사과토끼','Apple','tanker','common',true], ['pear','배토끼','Pear','tanker','common',false],
  ['persimmon','감토끼','Persimmon','tanker','common',false], ['sugar apple','슈가애플토끼','Sugar Apple','tanker','rare',false],
  ['wax apple','왁스애플토끼','Wax Apple','tanker','common',false], ['avocado','아보카도토끼','Avocado','tanker','rare',false],
  ['abocado','아보카도B토끼','Avocado B','tanker','common',false],
  // H2 Striker (12)
  ['strawberry','딸기토끼','Strawberry','striker','legend',true], ['cherry','체리토끼','Cherry','striker','common',true],
  ['berry','베리토끼','Berry','striker','common',false], ['blueberry','블루베리토끼','Blueberry','striker','rare',false],
  ['blueberries','블루베리B토끼','Blueberries','striker','common',false], ['pomegranate','석류토끼','Pomegranate','striker','rare',false],
  ['fig','무화과토끼','Fig','striker','rare',false], ['jujube','대추토끼','Jujube','striker','common',false],
  ['loquat','비파토끼','Loquat','striker','common',false], ['odi','오디토끼','Mulberry','striker','rare',false],
  ['darae','다래토끼','Hardy Kiwi','striker','common',false], ['lychee','리치토끼','Lychee','striker','common',false],
  // H3 Support (10)
  ['lemon','레몬토끼','Lemon','support','legend',true], ['lime','라임토끼','Lime','support','epic',false],
  ['orange','오렌지토끼','Orange','support','common',true], ['yuzu','유자토끼','Yuzu','support','rare',false],
  ['hallabong','한라봉토끼','Hallabong','support','rare',false], ['grapefruit','자몽토끼','Grapefruit','support','epic',false],
  ['sweetie','스위티토끼','Sweetie','support','common',false], ['pomero','포메로토끼','Pomelo','support','common',false],
  ['schisandra','오미자토끼','Schisandra','support','rare',false], ['olive','올리브토끼','Olive','support','common',false],
  // H4 Healer (10)
  ['kiwi','키위토끼','Kiwi','healer','epic',true], ['gold kiwi','골드키위토끼','Gold Kiwi','healer','legend',false],
  ['papaya','파파야토끼','Papaya','healer','rare',false], ['snake fruit','살락토끼','Snake Fruit','healer','rare',false],
  ['banana','바나나토끼','Banana','healer','common',true], ['mango','망고토끼','Mango','healer','epic',false],
  ['mangosteen','망고스틴토끼','Mangosteen','healer','rare',false], ['longan','롱안토끼','Longan','healer','common',false],
  ['sapodilla','사포딜라토끼','Sapodilla','healer','common',false], ['rambutan','람부탄토끼','Rambutan','healer','common',false],
  // H5 Speed (10)
  ['peach','복숭아토끼','Peach','speed','epic',true], ['pineapple','파인애플토끼','Pineapple','speed','legend',false],
  ['coconut','코코넛토끼','Coconut','speed','rare',false], ['dragon fruit','용과토끼','Dragon Fruit','speed','legend',false],
  ['jackfruit','잭프루트토끼','Jackfruit','speed','rare',false], ['guava','구아바토끼','Guava','speed','common',true],
  ['grape','포도토끼','Grape','speed','epic',false], ['durian','두리안토끼','Durian','speed','epic',false],
  ['passion fruit','패션프루트토끼','Passion Fruit','speed','rare',false], ['tomoto','토마토토끼','Tomato','speed','common',false],
];

export const HEROES = RAW_HEROES.map(([file, ko, en, cls, grade, starter]) => ({
  id: file, file, ko, en, cls, grade, starter,
}));
export const HERO_MAP = Object.fromEntries(HEROES.map((h) => [h.id, h]));

export function heroImgUrl(file) {
  return `assets/fruit/${encodeURIComponent(file)}.png`;
}

// Enemies (4) & Bosses (3)
export const ENEMIES = {
  sour_drop:    { id: 'sour_drop',    ko: '시큼이 방울',  en: 'Sour Drop',    img: 'assets/enemies/enemy_sour_drop.png',    hp: 1.0, speed: 1.00, leak: 1.0, size: 38, armor: 0 },
  stink_bubble: { id: 'stink_bubble', ko: '쉰내 방울',    en: 'Stink Bubble', img: 'assets/enemies/enemy_stink_bubble.png', hp: 0.7, speed: 1.28, leak: 1.0, size: 34, armor: 0 },
  sticky_jelly: { id: 'sticky_jelly', ko: '끈적 젤리',    en: 'Sticky Jelly', img: 'assets/enemies/enemy_sticky_jelly.png', hp: 2.5, speed: 0.72, leak: 1.3, size: 48, armor: 0.15 },
  mold_blob:    { id: 'mold_blob',    ko: '곰팡이 덩어리',en: 'Mold Blob',    img: 'assets/enemies/enemy_mold_blob.png',    hp: 1.0, speed: 0.95, leak: 1.2, size: 44, armor: 0, split: 2 },
};

export const BOSSES = {
  lemon_king: { id: 'lemon_king', ko: '신 레몬 킹',   en: 'Sour Lemon King', img: 'assets/bosses/boss_lemon_king.png', hpMult: 5.5,  speed: 0.75, leak: 22, size: 78 },
  mold_jelly: { id: 'mold_jelly', ko: '곰팡이 젤리',  en: 'Mold Jelly Boss', img: 'assets/bosses/boss_mold_jelly.png', hpMult: 5.5,  speed: 0.68, leak: 22, size: 80, split: 4 },
  sour_queen: { id: 'sour_queen', ko: '시큼 여왕',    en: 'Sour Queen',      img: 'assets/bosses/boss_sour_queen.png', hpMult: 13.0, speed: 0.38, leak: 38, size: 88, shield: true },
};

// 8 Rounds (Spec A-3 exact values!)
export const ROUNDS = [
  { n: 1, count: 8,  hp: 45,  speed: 1.00, spawnSec: 9,  coin: 12, leak: 7,  boss: null },
  { n: 2, count: 10, hp: 55,  speed: 1.00, spawnSec: 10, coin: 14, leak: 7,  boss: null },
  { n: 3, count: 12, hp: 75,  speed: 1.05, spawnSec: 11, coin: 16, leak: 8,  boss: null },
  { n: 4, count: 8,  hp: 90,  speed: 0.85, spawnSec: 11, coin: 22, leak: 10, boss: 'lemon_king' },
  { n: 5, count: 12, hp: 115, speed: 1.10, spawnSec: 12, coin: 20, leak: 9,  boss: null },
  { n: 6, count: 15, hp: 145, speed: 1.10, spawnSec: 13, coin: 24, leak: 10, boss: null },
  { n: 7, count: 18, hp: 210, speed: 1.15, spawnSec: 14, coin: 28, leak: 11, boss: null },
  { n: 8, count: 6,  hp: 330, speed: 0.38, spawnSec: 14, coin: 40, leak: 13, boss: 'sour_queen' },
];

// 10 Cafe Chapters (Original 16:9 Salad Bistro Branch Backgrounds!)
export const CHAPTERS = [
  { n: 1,  ko: '1호점 봄 벚꽃 정원',     en: 'Ch.1 Spring Blossom Garden', bg: 'assets/bg/bg_branch1.webp?v=2',  gimmickKo: '기본 튜토리얼',         gimmickEn: 'Classic Garden',      gimmick: {} },
  { n: 2,  ko: '2호점 여름 수박 해변',   en: 'Ch.2 Summer Melon Beach',    bg: 'assets/bg/bg_branch2.webp?v=2',  gimmickKo: '모래길: 적 이동 -10%',  gimmickEn: 'Sand: Enemy SPD -10%',gimmick: { enemySpeed: -0.10 } },
  { n: 3,  ko: '3호점 눈꽃 글라스 온실', en: 'Ch.3 Winter Glasshouse',     bg: 'assets/bg/bg_branch3.webp?v=2',  gimmickKo: '얼음: 적 +15%, 방어 +5%',gimmickEn: 'Ice: Enemy +15%, DEF +5%', gimmick: { enemySpeed: 0.15, vegDef: 0.05 } },
  { n: 4,  ko: '4호점 열대 마켓 테라스', en: 'Ch.4 Tropical Market',       bg: 'assets/bg/bg_branch4.webp?v=2',  gimmickKo: '야간: 치명타 +5%p',     gimmickEn: 'Night: Crit +5%p',    gimmick: { crit: 0.05 } },
  { n: 5,  ko: '5호점 가을 단풍 마켓',   en: 'Ch.5 Autumn Maple Market',   bg: 'assets/bg/bg_branch5.webp?v=2',  gimmickKo: '낙엽: 적 처치 코인 +1', gimmickEn: 'Maple: +1 Coin/Kill', gimmick: { killCoin: 1 } },
  { n: 6,  ko: '6호점 등불 야시장',      en: 'Ch.6 Lantern Night Market',  bg: 'assets/bg/bg_branch6.webp?v=2',  gimmickKo: '야시장: 리롤 1코인',    gimmickEn: 'Market: 1-Coin Reroll',gimmick: { rerollCost: 1 } },
  { n: 7,  ko: '7호점 초록 피크닉 공원', en: 'Ch.7 Botanical Picnic Park', bg: 'assets/bg/bg_branch7.webp?v=2',  gimmickKo: '축제: R1 무료 재료 2개',gimmickEn: 'Fest: 2 Free R1 Items',gimmick: { freeStart: 2 } },
  { n: 8,  ko: '8호점 달빛 온천 찻집',   en: 'Ch.8 Moonlight Herb Tea',    bg: 'assets/bg/bg_branch8.webp?v=2',  gimmickKo: '증기: 볼 회복 +1/s',    gimmickEn: 'Steam: Bowl +1 HP/s', gimmick: { regen: 1.0 } },
  { n: 9,  ko: '9호점 열대 정글 키친',   en: 'Ch.9 Jungle Treehouse',      bg: 'assets/bg/bg_branch9.webp?v=2',  gimmickKo: '물보라: 적 10% 감속',   gimmickEn: 'Mist: 10% Enemy Slow',gimmick: { slowChance: 0.10 } },
  { n: 10, ko: '10호점 별빛 로열 성',    en: 'Ch.10 Starlight Royal Hall', bg: 'assets/bg/bg_branch10.webp?v=2', gimmickKo: '별가루: 점수 ×1.2',     gimmickEn: 'Star: Score ×1.2',    gimmick: { score: 1.2 } },
];

export function chapterHpMult(ch) {
  return 1 + 0.9 * (Math.max(1, ch) - 1);
}

export function formatNum(n) {
  if (!isFinite(n) || n < 0) return '0';
  if (n < 1000) return Math.floor(n).toString();
  const u = ['', 'K', 'M', 'B'];
  const t = Math.min(Math.floor(Math.log10(n) / 3), u.length - 1);
  return (n / Math.pow(10, t * 3)).toFixed(1).replace(/\.0$/, '') + u[t];
}
