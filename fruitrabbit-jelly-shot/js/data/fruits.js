// All 51 Fruit Rabbit Jelly Characters (Exact Spec 4.2 Distribution: A11 + B11 + C10 + D10 + E9 = 51)
export const GRADES = {
  common: { ko: '일반', en: 'Common', mul: 1.00, unlockCost: 400,  color: '#64748B' },
  rare:   { ko: '희귀', en: 'Rare',   mul: 1.15, unlockCost: 900,  color: '#38BDF8' },
  epic:   { ko: '영웅', en: 'Epic',   mul: 1.35, unlockCost: 2000, color: '#A855F7' },
  legend: { ko: '전설', en: 'Legend', mul: 1.60, unlockCost: 4500, color: '#F59E0B' },
};

const RAW_FRUITS = [
  ['watermelon',    '수박토끼',         'Watermelon',    'legend', 'A', true],
  ['melon',         '멜론토끼',         'Melon',         'epic',   'A', false],
  ['apple',         '사과토끼',         'Apple',         'common', 'E', true],
  ['pear',          '배토끼',           'Pear',          'common', 'A', true],
  ['persimmon',     '감토끼',           'Persimmon',     'common', 'A', false],
  ['sugar apple',   '슈가애플토끼',     'Sugar Apple',   'rare',   'A', false],
  ['wax apple',     '왁스애플토끼',     'Wax Apple',     'common', 'A', false],
  ['avocado',       '아보카도토끼',     'Avocado',       'rare',   'E', false],
  ['abocado',       '아보카도(변형)토끼','Avocado B',    'common', 'E', false],
  ['strawberry',    '딸기토끼',         'Strawberry',    'legend', 'D', true],
  ['cherry',        '체리토끼',         'Cherry',        'common', 'C', true],
  ['berry',         '베리토끼',         'Berry',         'common', 'C', false],
  ['blueberry',     '블루베리토끼',     'Blueberry',     'rare',   'C', false],
  ['blueberries',   '블루베리(변형)토끼','Blueberry B',  'common', 'C', false],
  ['pomegranate',   '석류토끼',         'Pomegranate',   'rare',   'C', false],
  ['fig',           '무화과토끼',       'Fig',           'rare',   'B', false],
  ['jujube',        '대추토끼',         'Jujube',        'common', 'B', false],
  ['loquat',        '비파토끼',         'Loquat',        'common', 'B', false],
  ['odi',           '오디토끼',         'Mulberry',      'rare',   'C', false],
  ['darae',         '다래토끼',         'Hardy Kiwi',    'common', 'C', false],
  ['lychee',        '리치토끼',         'Lychee',        'common', 'B', false],
  ['lemon',         '레몬토끼',         'Lemon',         'legend', 'D', true],
  ['lime',          '라임토끼',         'Lime',          'epic',   'D', false],
  ['orange',        '오렌지토끼',       'Orange',        'common', 'E', true],
  ['yuzu',          '유자토끼',         'Yuzu',          'rare',   'D', false],
  ['hallabong',     '한라봉토끼',       'Hallabong',     'rare',   'D', false],
  ['grapefruit',    '자몽토끼',         'Grapefruit',    'epic',   'D', false],
  ['sweetie',       '스위티토끼',       'Sweetie',       'common', 'E', false],
  ['pomero',        '포메로토끼',       'Pomelo',        'common', 'E', false],
  ['schisandra',    '오미자토끼',       'Schisandra',    'rare',   'D', false],
  ['olive',         '올리브토끼',       'Olive',         'common', 'B', false],
  ['kiwi',          '키위토끼',         'Kiwi',          'epic',   'D', true],
  ['gold kiwi',     '골드키위토끼',     'Gold Kiwi',     'legend', 'D', false],
  ['papaya',        '파파야토끼',       'Papaya',        'rare',   'E', false],
  ['snake fruit',   '살락토끼',         'Snake Fruit',   'rare',   'B', false],
  ['banana',        '바나나토끼',       'Banana',        'common', 'B', false],
  ['mango',         '망고토끼',         'Mango',         'epic',   'E', false],
  ['mangosteen',    '망고스틴토끼',     'Mangosteen',    'rare',   'B', false],
  ['longan',        '롱안토끼',         'Longan',        'common', 'B', false],
  ['sapodilla',     '사포딜라토끼',     'Sapodilla',     'common', 'A', false],
  ['rambutan',      '람부탄토끼',       'Rambutan',      'common', 'B', false],
  ['peach',         '복숭아토끼',       'Peach',         'epic',   'E', false],
  ['pineapple',     '파인애플토끼',     'Pineapple',     'legend', 'A', false],
  ['coconut',       '코코넛토끼',       'Coconut',       'rare',   'A', false],
  ['dragon fruit',  '용과토끼',         'Dragon Fruit',  'legend', 'B', false],
  ['jackfruit',     '잭프루트토끼',     'Jackfruit',     'rare',   'A', false],
  ['guava',         '구아바토끼',       'Guava',         'common', 'D', false],
  ['grape',         '포도토끼',         'Grape',         'epic',   'C', true],
  ['durian',        '두리안토끼',       'Durian',        'epic',   'A', false],
  ['passion fruit', '패션프루트토끼',   'Passion Fruit', 'rare',   'C', false],
  ['tomoto',        '토마토토끼',       'Tomato',        'common', 'C', false],
];

export const FRUITS = RAW_FRUITS.map(([file, ko, en, grade, family, starter], idx) => ({
  no: idx + 1,
  file,
  ko,
  en,
  grade,
  family,
  coinMul: GRADES[grade].mul,
  starter,
}));

export const FRUIT_MAP = Object.fromEntries(FRUITS.map((f) => [f.file, f]));

export function rabbitImgUrl(file) {
  return `assets/rabbits/${encodeURIComponent(file)}.webp`;
}
