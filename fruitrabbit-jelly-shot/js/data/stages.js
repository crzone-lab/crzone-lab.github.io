// 10 Branches x 10 Stages = 100 Verified Stages + Daily Boss & Endless Mode (Spec 5.1 ~ 5.6)
export const BRANCHES = [
  { n: 1,  ko: '과일주스 바',     en: 'Fruit Juice Bar',     bg: 'assets/bg/bg_branch1.webp',  pool: ['watermelon','kiwi','orange','grape','apple','pear','lemon','strawberry'] },
  { n: 2,  ko: '딸기 디저트 카페',en: 'Strawberry Dessert',  bg: 'assets/bg/bg_branch2.webp',  pool: ['strawberry','cherry','berry','blueberry','blueberries','pomegranate','fig','grape'] },
  { n: 3,  ko: '시트러스 선착장', en: 'Citrus Pier',         bg: 'assets/bg/bg_branch3.webp',  pool: ['orange','lemon','lime','yuzu','hallabong','grapefruit','sweetie','pomero'] },
  { n: 4,  ko: '키위 농장',       en: 'Kiwi Farm',           bg: 'assets/bg/bg_branch4.webp',  pool: ['kiwi','gold kiwi','guava','avocado','apple','pear','olive','tomoto'] },
  { n: 5,  ko: '복숭아 과수원',   en: 'Peach Orchard',       bg: 'assets/bg/bg_branch5.webp',  pool: ['peach','fig','persimmon','apple','pear','grape','loquat','jujube'] },
  { n: 6,  ko: '열대 주스 바',    en: 'Tropical Juice Bar',  bg: 'assets/bg/bg_branch6.webp',  pool: ['dragon fruit','jackfruit','banana','pineapple','coconut','mango','papaya','passion fruit'] },
  { n: 7,  ko: '베리 야시장',     en: 'Berry Night Market',  bg: 'assets/bg/bg_branch7.webp',  pool: ['grape','odi','cherry','blueberries','blueberry','pomegranate','berry','darae'] },
  { n: 8,  ko: '멜론 온실',       en: 'Melon Greenhouse',    bg: 'assets/bg/bg_branch8.webp',  pool: ['melon','sapodilla','guava','snake fruit','wax apple','sugar apple','pear','longan'] },
  { n: 9,  ko: '수박 해변',       en: 'Watermelon Beach',    bg: 'assets/bg/bg_branch9.webp',  pool: ['watermelon','pineapple','guava','mango','coconut','jackfruit','dragon fruit','durian'] },
  { n: 10, ko: '전설의 블렌더',   en: 'Legend Blender',      bg: 'assets/bg/bg_branch10.webp', pool: ['watermelon','strawberry','lemon','gold kiwi','pineapple','dragon fruit','mango','durian'] },
];

// Deterministic PRNG (Mulberry32) so all 100 stages are 100% consistent across devices
function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildStage(branchIdx, stageIdx) {
  const b = BRANCHES[branchIdx];
  const id = `${b.n}-${stageIdx}`;
  const rng = makeRng(20261210 + b.n * 100 + stageIdx);

  // Hand-tuned FTUE 1-1 ~ 1-4 (Spec 1.5 & 5.4)
  if (id === '1-1') {
    return {
      id, branch: b.n, stage: stageIdx, obstacles: 0, layout: 0,
      orders: [{ fruit: 'watermelon', lv: 1, qty: 1 }, { fruit: 'kiwi', lv: 1, qty: 1 }],
      shots: 8,
      deck: ['watermelon', 'kiwi', 'watermelon', 'kiwi', 'apple', 'orange', 'pear', 'grape'],
    };
  }
  if (id === '1-2') {
    return {
      id, branch: b.n, stage: stageIdx, obstacles: 0, layout: 1,
      orders: [{ fruit: 'orange', lv: 1, qty: 1 }, { fruit: 'grape', lv: 1, qty: 1 }],
      shots: 8,
      deck: ['orange', 'grape', 'orange', 'grape', 'apple', 'pear', 'lemon', 'strawberry'],
    };
  }
  if (id === '1-3') {
    return {
      id, branch: b.n, stage: stageIdx, obstacles: 1, layout: 1,
      orders: [{ fruit: 'orange', lv: 1, qty: 1 }, { fruit: 'strawberry', lv: 1, qty: 1 }],
      shots: 8,
      deck: ['orange', 'strawberry', 'orange', 'strawberry', 'watermelon', 'kiwi', 'apple', 'pear'],
    };
  }
  if (id === '1-4') {
    return {
      id, branch: b.n, stage: stageIdx, obstacles: 1, layout: 1,
      orders: [{ fruit: 'lemon', lv: 1, qty: 1 }, { fruit: 'grape', lv: 1, qty: 1 }],
      shots: 8,
      deck: ['lemon', 'grape', 'lemon', 'grape', 'watermelon', 'kiwi', 'orange', 'apple'],
    };
  }

  // Procedural balanced stages (1-5 .. 10-10) satisfying Deck >= Needed Cards!
  const orderRows = stageIdx === 10 || (b.n >= 4 && stageIdx % 3 === 0) ? 4 : b.n === 1 && stageIdx <= 6 ? 2 : 3;
  const maxLv = b.n >= 5 ? 3 : b.n >= 2 ? 2 : 1;
  const obsCount = Math.min(7, Math.floor((b.n - 1) * 0.65) + (stageIdx >= 6 ? 2 : stageIdx >= 3 ? 1 : 0));
  const layout = obsCount === 0 ? 0 : Math.min(6, Math.max(1, Math.ceil(obsCount)));

  const pool = [...b.pool];
  // Shuffle pool deterministically
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const orders = [];
  let needCards = 0;
  for (let r = 0; r < orderRows; r++) {
    const fruit = pool[r % pool.length];
    let lv = 1;
    if (r === 0 && maxLv >= 2) lv = maxLv === 3 && (stageIdx >= 4 || b.n >= 6) ? 3 : 2;
    else if (r === 1 && b.n >= 5 && stageIdx >= 5) lv = 2;
    const qty = lv === 1 && rng() < 0.45 ? 2 : 1;
    orders.push({ fruit, lv, qty });
    needCards += qty * Math.pow(2, lv - 1);
  }

  // Guarantee sufficient shot budget & deck cards (Spec 3.6 & Appendix B)
  const extraSpare = Math.min(6, 2 + Math.floor(obsCount / 2) + (stageIdx === 10 ? 2 : 0));
  const shots = Math.min(20, Math.max(8, needCards + extraSpare));

  const deck = [];
  for (const ord of orders) {
    const cardsNeeded = ord.qty * Math.pow(2, ord.lv - 1);
    const safety = ord.lv >= 2 ? 1 : 0;
    for (let k = 0; k < cardsNeeded + safety; k++) deck.push(ord.fruit);
  }
  while (deck.length < shots) {
    deck.push(pool[Math.floor(rng() * pool.length)]);
  }
  // Shuffle deck deterministically so first 3 tray cards stay varied
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return { id, branch: b.n, stage: stageIdx, obstacles: obsCount, layout, orders, shots, deck: deck.slice(0, shots) };
}

export const STAGES = [];
for (let b = 0; b < 10; b++) {
  for (let s = 1; s <= 10; s++) {
    STAGES.push(buildStage(b, s));
  }
}
export const STAGE_MAP = Object.fromEntries(STAGES.map((st) => [st.id, st]));

export function buildDailyBossStage(dateKey) {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) hash = (hash * 31 + dateKey.charCodeAt(i)) | 0;
  const famKeys = ['A', 'B', 'C', 'D', 'E'];
  const fam = famKeys[Math.abs(hash) % famKeys.length];
  const pool = BRANCHES[Math.abs(hash) % BRANCHES.length].pool;
  return {
    id: `boss-${dateKey}`,
    isDailyBoss: true,
    family: fam,
    branch: 10,
    stage: 1,
    obstacles: 6,
    layout: 6,
    shots: 14,
    orders: [
      { fruit: pool[0], lv: 3, qty: 1 },
      { fruit: pool[1], lv: 2, qty: 1 },
      { fruit: pool[2], lv: 1, qty: 2 },
    ],
    deck: [
      pool[0], pool[0], pool[0], pool[0], pool[0],
      pool[1], pool[1], pool[1],
      pool[2], pool[2], pool[2],
      pool[3], pool[4], pool[5],
    ],
  };
}
