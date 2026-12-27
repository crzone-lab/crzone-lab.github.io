// ============================================================================
//  FRUROBO: BUG BUSTERS — data-driven game configuration (v3.1)
//  (hero roster 18, enemies, generals, weapons, waves, upgrades, texts)
// ============================================================================

export const W = 1080;                       // logical width (height is dynamic)
export const LANES = 4;
export const BELT_X0 = 150;
export const LANE_W = 195;
export const BELT_X1 = BELT_X0 + LANE_W * LANES;   // 930
export const laneCenter = (i) => BELT_X0 + LANE_W * (i + 0.5);

export const COLORS = {
  orange: '#FF8A1F', orange2: '#FFB545', lemon: '#FFE066',
  red: '#FF4D6D', red2: '#FF4D4D', green: '#58C93A', green2: '#2E9E4F',
  neon: '#39FF88', cyan: '#35C8FF', gold: '#FFC53D', gold2: '#FFE9A3',
  steel: '#C9D4DE', steel2: '#8A99A8', ink: '#14202E', ink2: '#0B131E',
  purple: '#B36BFF', pink: '#FF7BC2',
};

// ---------------------------------------------------------------------------
//  v4.0 — WEAPON AFFINITY (무기 상성) + ROBOT LIVES
//    volt  ⚡ ENERGY · LASER        (plasma / laser / lightning / sonic / vortex)
//    blaze 🔥 FLAME · BLAST         (flame / missile / cluster / void)
//    frost ❄ FROST · ACID · RAPID   (freeze jelly / acid / rapid bullets / saw)
//  A bug with a weakness badge takes ×2.5 (WEAK!) from its matching type and only
//  ×0.25 (BLOCK) from the other two types. Bugs without a badge are neutral (×1).
// ---------------------------------------------------------------------------
export const AFF = {
  volt:  { key: 'volt',  color: '#FFE44D', glow: '#FFF7B0', deep: '#5A4300', short: 'VOLT',  name: { ko: '에너지·레이저', en: 'ENERGY · LASER' },       shortName: { ko: '에너지', en: 'ENERGY', ja: 'エネルギー', 'zh-TW': '能量', vi: 'NĂNG LƯỢNG' } },
  blaze: { key: 'blaze', color: '#FF8A3D', glow: '#FFD0A0', deep: '#6E2400', short: 'BLAZE', name: { ko: '화염·폭발', en: 'FLAME · BLAST' },            shortName: { ko: '화염', en: 'BLAZE', ja: '火炎', 'zh-TW': '火焰', vi: 'LỬA' } },
  frost: { key: 'frost', color: '#5FE0FF', glow: '#C8F4FF', deep: '#08405A', short: 'FROST', name: { ko: '냉각·산성·연사', en: 'FROST · ACID · RAPID' }, shortName: { ko: '냉각', en: 'FROST', ja: '冷却', 'zh-TW': '冷卻', vi: 'BĂNG' } },
};
export const AFF_KEYS = ['volt', 'blaze', 'frost'];
export const WEAK_MULT = 2.5;
export const RESIST_MULT = 0.25;
export const LIVES_START = 5;      // robot lives (기체) granted at the start of a run
export const LIVES_MAX = 9;        // +1 ROBOT gates can raise the stock up to this

// ---------------------------------------------------------------------------
//  FRUIT ROBOT ROSTER (18) — fully data driven.
//
//  ★ ADD A NEW FRUIT ROBOT IN 2 STEPS ★
//    1) Drop its transparent PNG at  assets/heroes/<id>.png  (256px, tight crop)
//    2) Add ONE object to HEROES below:
//
//    {
//      id: 'mango',                         // unique key (= png file name)
//      name: { ko: '망고', en: 'Mango' },
//      role: { ko: '광역 · 화력', en: 'AOE · POWER' },
//      tag: 'BLASTER',
//      sprite: 'assets/heroes/mango.png',   // transparent PNG (alias: img)
//      color: '#FFB02E', accent: '#7ED957', // card / badge / ring colours
//      enabled: true,                       // false = keep in data but hide from selection
//      weapon: 'void',                      // weapon id from WEAPONS (its OWN gun, alias: startWeapon)
//      weaponLabel: { ko: '보이드 캐논', en: 'Void Cannon' },
//      stats: { coreHP: 100, speed: 1.0, atk: 1.1, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0, crit: 0 },
//      passive: { atk: 0.1 },               // hooks: frontalResist · waveHeal · debuffRes · odCharge · odDur · crit
//      summary: { ko: '공격 +10%', en: 'ATK +10%' },
//      perk:  { ko: '모든 무기 공격 +10%', en: 'All weapon damage +10%' },
//      badge: { ko: 'ATK +10%', en: 'ATK +10%' },
//      desc:  { ko: '…', en: '…' },
//    }
//
//  It is AUTOMATICALLY picked up by: the title HERO SELECT grid (leader choice),
//  the +ALLY gate pool (different ally joins with its own weapon), the squad
//  formation, the bottom weapon bar, stats / passive badges and the attract demo.
//  To make its gun unique, add a weapon to WEAPONS (reuse a `kind`:
//  bolt · rapid · laser · flame · chain · missile · saw · jelly ·
//  heart · burst · sonic · acid · acidbeam · cluster · shotgun · vortex).
// ---------------------------------------------------------------------------
export const HEROES = [
  {
    id: 'watermelon', name: { ko: '수박', en: 'Watermelon' }, role: { ko: '브레이커 · 탱커', en: 'BREAKER · TANKER' }, tag: 'TANKER',
    sprite: 'assets/heroes/watermelon.png', color: '#58C93A', accent: '#FF4D5E', enabled: true,
    weapon: 'plasma', weaponLabel: { ko: '플라즈마 캐논 (3갈래)', en: 'Plasma Cannon (3-way)' },
    stats: { coreHP: 130, speed: 1.0, atk: 1.0, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0 },
    passive: { frontalResist: 0.15 },
    summary: { ko: '코어 HP 130 · 정면 피해 -15%', en: 'Core HP 130 · Frontal damage -15%' },
    perk: { ko: '단단한 코어 HP 130 · 정면 피해 -15%', en: 'Sturdy 130 core HP · Frontal damage -15%' },
    badge: { ko: '코어 130 · 정면 -15%', en: 'Core 130 · Frontal -15%' },
    desc: { ko: '단단한 코어로 버티며 3갈래 플라즈마를 퍼붓는 브레이커', en: 'A sturdy breaker spraying 3-way plasma bolts' },
  },
  {
    id: 'strawberry', name: { ko: '딸기', en: 'Strawberry' }, role: { ko: '스피드 · 화력', en: 'SPEED · POWER' }, tag: 'RUSHER',
    sprite: 'assets/heroes/strawberry.png', color: '#FF3D57', accent: '#FFB0BD', enabled: true,
    weapon: 'flame', weaponLabel: { ko: '화염 방사기', en: 'Flamethrower' },
    stats: { coreHP: 100, speed: 1.25, atk: 1.2, coins: 1.0, odCharge: 1.25, odDur: 0, waveHeal: 0, debuffRes: 0 },
    passive: { odCharge: 0.25 },
    summary: { ko: '이동 +25% · 공격 +20% · OD 충전 +25%', en: 'Speed +25% · ATK +20% · OD charge +25%' },
    perk: { ko: '오버드라이브 게이지 충전 +25% · 이동 +25% · 공격 +20%', en: 'Overdrive gauge charge +25% · Speed +25% · ATK +20%' },
    badge: { ko: 'OD 충전 +25%', en: 'OD charge +25%' },
    desc: { ko: '빠르게 움직이며 화염으로 몰아붙이는 스피드 화력형', en: 'Fast-moving flame rusher with boosted firepower' },
  },
  {
    id: 'avocado', name: { ko: '아보카도', en: 'Avocado' }, role: { ko: '서포트 · 레이저', en: 'SUPPORT · LASER' }, tag: 'SUPPORT',
    sprite: 'assets/heroes/avocado.png', color: '#8CC63F', accent: '#5B3A1E', enabled: true,
    weapon: 'prism', weaponLabel: { ko: '프리즘 레이저 (관통)', en: 'Prism Laser (pierce)' },
    stats: { coreHP: 115, speed: 1.0, atk: 1.0, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 8, debuffRes: 0.4 },
    passive: { waveHeal: 8, debuffRes: 0.4 },
    summary: { ko: '코어 HP 115 · 매 웨이브 +8 회복', en: 'Core HP 115 · +8 HP each wave' },
    perk: { ko: '벌레 디버프 지속시간 -40% · 매 웨이브 코어 +8', en: 'Bug debuff duration -40% · +8 core HP each wave' },
    badge: { ko: '디버프 -40% · 웨이브 +8', en: 'Debuff -40% · Wave +8 HP' },
    desc: { ko: '관통 레이저와 코어 회복으로 꾸준히 버티는 서포트형', en: 'Sustained support with a piercing laser' },
  },
  {
    id: 'pineapple', name: { ko: '파인애플', en: 'Pineapple' }, role: { ko: '광역 · 파밍', en: 'AOE · FARMING' }, tag: 'FARMER',
    sprite: 'assets/heroes/pineapple.png', color: '#FFC53D', accent: '#2E9E4F', enabled: true,
    weapon: 'thunder', weaponLabel: { ko: '썬더볼트 (체인 라이트닝)', en: 'Thunderbolt (chain lightning)' },
    stats: { coreHP: 100, speed: 1.0, atk: 1.0, coins: 1.35, odCharge: 1.0, odDur: 3, waveHeal: 0, debuffRes: 0 },
    passive: { odDur: 3 },
    summary: { ko: '코인 획득 +35% · 오버드라이브 지속 +3초', en: 'Coins +35% · Overdrive duration +3s' },
    perk: { ko: '오버드라이브 지속시간 +3초 · 코인 +35%', en: 'Overdrive duration +3s · Coins +35%' },
    badge: { ko: 'OD +3초 · 코인 +35%', en: 'OD +3s · Coins +35%' },
    desc: { ko: '체인 라이트닝으로 쓸어 담고 코인을 부풀리는 파밍형', en: 'Chain-lightning sweeper that farms extra coins' },
  },
  {
    id: 'kiwi', name: { ko: '키위', en: 'Kiwi' }, role: { ko: '스피드 · 연사', en: 'SPEED · RAPID' }, tag: 'GUNNER',
    sprite: 'assets/heroes/kiwi.png', color: '#7CB53A', accent: '#C8F07A', enabled: true,
    weapon: 'rapid', weaponLabel: { ko: '래피드 머신건 (고속 연사)', en: 'Rapid Machine Gun' },
    stats: { coreHP: 95, speed: 1.15, atk: 1.05, coins: 1.0, odCharge: 1.05, odDur: 0, waveHeal: 0, debuffRes: 0 },
    passive: { odCharge: 0.05 },
    summary: { ko: '이동 +15% · 공격 +5% · OD 충전 +5%', en: 'Speed +15% · ATK +5% · OD charge +5%' },
    perk: { ko: '고속 연사 총알 세례 · 이동 +15%', en: 'Rapid bullet stream · Speed +15%' },
    badge: { ko: '이동 +15% · 연사', en: 'Speed +15% · Rapid' },
    desc: { ko: '총알을 쉴 새 없이 쏟아붓는 경쾌한 머신건 러너', en: 'A zippy runner pouring out a stream of bullets' },
  },
  {
    id: 'orange', name: { ko: '오렌지', en: 'Orange' }, role: { ko: '폭격 · 유도', en: 'BOMBER · HOMING' }, tag: 'BOMBER',
    sprite: 'assets/heroes/orange.png', color: '#FF8A1F', accent: '#FFE066', enabled: true,
    weapon: 'missile', weaponLabel: { ko: '호밍 미사일 (유도 폭격)', en: 'Homing Missile' },
    stats: { coreHP: 110, speed: 1.0, atk: 1.0, coins: 1.15, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0 },
    passive: { coins: 0.15 },
    summary: { ko: '코어 HP 110 · 코인 +15%', en: 'Core HP 110 · Coins +15%' },
    perk: { ko: '곡선 유도 미사일 폭격 · 코인 +15%', en: 'Curving homing missile strikes · Coins +15%' },
    badge: { ko: '코인 +15% · 미사일', en: 'Coins +15% · Missile' },
    desc: { ko: '곡선으로 꺾여 날아가 광역 폭발하는 미사일 포드', en: 'Missile pod firing curving rockets with splash blasts' },
  },
  {
    id: 'melon', name: { ko: '멜론', en: 'Melon' }, role: { ko: '서포트 · 빙결', en: 'SUPPORT · FREEZE' }, tag: 'SUPPORT',
    sprite: 'assets/heroes/melon.png', color: '#8FC94A', accent: '#EAF7C8', enabled: true,
    weapon: 'jelly', weaponLabel: { ko: '프리즈 젤리 (빙결·둔화)', en: 'Freeze Jelly' },
    stats: { coreHP: 135, speed: 0.95, atk: 1.0, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 6, debuffRes: 0.3 },
    passive: { waveHeal: 6, debuffRes: 0.3 },
    summary: { ko: '코어 HP 135 · 매 웨이브 +6 회복', en: 'Core HP 135 · +6 HP each wave' },
    perk: { ko: '젤리 빙결·둔화 · 디버프 -30% · 매 웨이브 +6', en: 'Jelly freeze/slow · Debuff -30% · +6 HP each wave' },
    badge: { ko: '빙결 · 디버프 -30%', en: 'Freeze · Debuff -30%' },
    desc: { ko: '탄탄한 코어와 젤리 빙결탄으로 발을 묶는 서포트형', en: 'Tanky support that freezes and slows the swarm' },
  },
  {
    id: 'starfruit', name: { ko: '스타프루트', en: 'Starfruit' }, role: { ko: '근접 · 관통', en: 'CLOSE · PIERCE' }, tag: 'SLICER',
    sprite: 'assets/heroes/starfruit.png', color: '#FFD23D', accent: '#B6E36B', enabled: true,
    weapon: 'saw', weaponLabel: { ko: '트윈 톱날 (회전 관통)', en: 'Twin Sawblade' },
    stats: { coreHP: 105, speed: 1.1, atk: 1.05, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0 },
    passive: { speed: 0.1 },
    summary: { ko: '이동 +10% · 공격 +5%', en: 'Speed +10% · ATK +5%' },
    perk: { ko: '플랫폼 주위를 선회하며 관통하는 회전 톱날', en: 'Orbiting sawblades that slice through everything' },
    badge: { ko: '이동 +10% · 톱날', en: 'Speed +10% · Sawblade' },
    desc: { ko: '별 모양 톱날을 휘둘러 적을 갈아 버리는 근접 슬라이서', en: 'Close-range slicer grinding foes with star sawblades' },
  },
  {
    id: 'mangosteen', name: { ko: '망고스틴', en: 'Mangosteen' }, role: { ko: '광역 · 폭발', en: 'AOE · BLAST' }, tag: 'BLASTER',
    sprite: 'assets/heroes/mangosteen.png', color: '#8A4A6E', accent: '#FF7BC2', enabled: true,
    weapon: 'void', weaponLabel: { ko: '보이드 캐논 (광역 폭발)', en: 'Void Cannon (AOE blast)' },
    stats: { coreHP: 110, speed: 0.95, atk: 1.1, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0 },
    passive: { atk: 0.1 },
    summary: { ko: '공격 +10% · 코어 HP 110', en: 'ATK +10% · Core HP 110' },
    perk: { ko: '퍼플 보이드 구체를 터뜨려 주변까지 광역 폭발', en: 'Purple void orbs explode across nearby enemies' },
    badge: { ko: '공격 +10% · 광역', en: 'ATK +10% · AOE' },
    desc: { ko: '보이드 캐논으로 뭉친 적을 한 번에 날려 버리는 광역형', en: 'AOE blaster popping clustered enemies with void orbs' },
  },
  {
    id: 'dragonfruit', name: { ko: '용과', en: 'Dragonfruit' }, role: { ko: '화력 · 화염', en: 'POWER · INFERNO' }, tag: 'INFERNO',
    sprite: 'assets/heroes/dragonfruit.png', color: '#FF4D6D', accent: '#B6E36B', enabled: true,
    weapon: 'dragonfire', weaponLabel: { ko: '드래곤 브레스 (더블 화염)', en: 'Dragon Breath' },
    stats: { coreHP: 100, speed: 1.0, atk: 1.1, coins: 1.0, odCharge: 1.15, odDur: 0, waveHeal: 0, debuffRes: 0 },
    passive: { odCharge: 0.15 },
    summary: { ko: '공격 +10% · OD 충전 +15%', en: 'ATK +10% · OD charge +15%' },
    perk: { ko: '강력한 더블 드래곤 브레스 · OD 충전 +15%', en: 'Blazing double dragon breath · OD charge +15%' },
    badge: { ko: '공격 +10% · OD +15%', en: 'ATK +10% · OD +15%' },
    desc: { ko: '핑크빛 드래곤 브레스로 앞길을 태워 버리는 화력형', en: 'A power type scorching the lane with pink dragon breath' },
  },
  // ---- v3.0: 8 new fruit robots (turnaround sheets, original art cut-outs) ----
  {
    id: 'peach', name: { ko: '복숭아', en: 'Peach' }, role: { ko: '힐러 · 서포트', en: 'HEALER · SUPPORT' }, tag: 'HEALER',
    sprite: 'assets/heroes/peach.png', color: '#FF9AA8', accent: '#FFE066', enabled: true,
    weapon: 'heart', weaponLabel: { ko: '버블 하트탄 (회복+관통)', en: 'Bubble Heart (heal + pierce)' },
    stats: { coreHP: 105, speed: 1.0, atk: 1.0, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 10, debuffRes: 0.2 },
    passive: { waveHeal: 10, debuffRes: 0.2 },
    summary: { ko: '코어 HP 105 · 매 웨이브 +10 회복', en: 'Core HP 105 · +10 HP each wave' },
    perk: { ko: '버블 하트탄이 관통하며 명중 시 코어 +1 회복 · 매 웨이브 +10 회복', en: 'Bubble hearts pierce and mend +1 core on hit · +10 core each wave' },
    badge: { ko: '웨이브 +10 · 회복탄', en: 'Wave +10 · Heart heal' },
    desc: { ko: '버블 하트탄으로 적을 꿰뚫고 코어를 회복시키는 힐러형', en: 'Healer who pierces foes with bubble hearts and mends the core' },
  },
  {
    id: 'apple', name: { ko: '사과', en: 'Apple' }, role: { ko: '밸런스 · 브루저', en: 'BALANCED · BRUISER' }, tag: 'BRUISER',
    sprite: 'assets/heroes/apple.png', color: '#E8392F', accent: '#FFE066', enabled: true,
    weapon: 'coreburst', weaponLabel: { ko: '코어 버스트 (정밀 2점사)', en: 'Core Burst (precision 2-shot)' },
    stats: { coreHP: 120, speed: 1.05, atk: 1.08, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0, crit: 0.15 },
    passive: { crit: 0.15 },
    summary: { ko: '코어 HP 120 · 치명타 +15%', en: 'Core HP 120 · Crit +15%' },
    perk: { ko: '정밀 2점사 · 치명타 확률 +15%', en: 'Precision 2-round burst · Crit chance +15%' },
    badge: { ko: '치명타 +15% · 2점사', en: 'Crit +15% · 2-shot' },
    desc: { ko: '단단한 코어와 정밀 2점사로 치명타를 터뜨리는 밸런스 브루저', en: 'Balanced bruiser with a sturdy core and critting precision bursts' },
  },
  {
    id: 'pear', name: { ko: '배', en: 'Pear' }, role: { ko: '넉백 · 가드', en: 'KNOCKBACK · GUARD' }, tag: 'GUARD',
    sprite: 'assets/heroes/pear.png', color: '#C9D24A', accent: '#9BFF5E', enabled: true,
    weapon: 'sonic', weaponLabel: { ko: '소닉 웨이브 (충격파 넉백)', en: 'Sonic Wave (shockwave knockback)' },
    stats: { coreHP: 115, speed: 0.95, atk: 1.0, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0.1 },
    passive: { coreHP: 15 },
    summary: { ko: '코어 HP 115 (+15) · 충격파 넉백', en: 'Core HP 115 (+15) · Shockwave knockback' },
    perk: { ko: '소닉 웨이브가 적을 밀어내고 잠시 멈춤 · 코어 HP +15', en: 'Sonic waves shove enemies back and stagger them · Core HP +15' },
    badge: { ko: '코어 +15 · 넉백', en: 'Core +15 · Knockback' },
    desc: { ko: '충격파로 적을 밀어내며 코어를 지키는 가드형', en: 'Guard type pushing the swarm back with shockwaves' },
  },
  {
    id: 'grapefruit', name: { ko: '자몽', en: 'Grapefruit' }, role: { ko: '스플래시 · 디버프', en: 'SPLASH · DEBUFF' }, tag: 'CORRODER',
    sprite: 'assets/heroes/grapefruit.png', color: '#FF6B3D', accent: '#FF9AA8', enabled: true,
    weapon: 'acidspray', weaponLabel: { ko: '시트러스 스프레이 (부식 산성)', en: 'Citrus Spray (corrode acid)' },
    stats: { coreHP: 100, speed: 1.0, atk: 1.0, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0.25 },
    passive: { debuffRes: 0.25 },
    summary: { ko: '산성 부식 도트(방어 무시) · 디버프 -25%', en: 'Acid corrode DoT (ignores armor) · Debuff -25%' },
    perk: { ko: '시트러스 스프레이가 방패를 무시하고 부식 도트를 남김 · 디버프 -25%', en: 'Citrus spray ignores shields and leaves corroding acid · Debuff -25%' },
    badge: { ko: '부식 도트 · 디버프 -25%', en: 'Corrode DoT · Debuff -25%' },
    desc: { ko: '산성 스프레이로 적의 방어를 녹여 버리는 디버프형', en: 'Debuffer melting enemy armor with a corroding acid spray' },
  },
  {
    id: 'pomegranate', name: { ko: '석류', en: 'Pomegranate' }, role: { ko: '클러스터 폭격', en: 'CLUSTER BOMBER' }, tag: 'CLUSTER',
    sprite: 'assets/heroes/pomegranate.png', color: '#D81B3C', accent: '#FFE066', enabled: true,
    weapon: 'ruby', weaponLabel: { ko: '루비 클러스터 (5알 분열 폭발)', en: 'Ruby Cluster (5-seed split blast)' },
    stats: { coreHP: 105, speed: 1.0, atk: 1.08, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0 },
    passive: { atk: 0.08 },
    summary: { ko: '공격 +8% · 클러스터 분열 폭발', en: 'ATK +8% · Cluster split blast' },
    perk: { ko: '루비탄이 폭발한 뒤 5알 씨앗이 산탄처럼 갈라져 재폭발', en: 'Ruby shells burst and split into 5 exploding seeds' },
    badge: { ko: '공격 +8% · 클러스터', en: 'ATK +8% · Cluster' },
    desc: { ko: '루비탄이 터지면 씨앗 5알이 흩어져 연쇄 폭발하는 클러스터 폭격형', en: 'Cluster bomber whose ruby shells scatter into 5 bursting seeds' },
  },
  {
    id: 'papaya', name: { ko: '파파야', en: 'Papaya' }, role: { ko: '산탄 · 근중거리', en: 'SHOTGUN · MID-RANGE' }, tag: 'SHOTGUN',
    sprite: 'assets/heroes/papaya.png', color: '#FFA53D', accent: '#7ED957', enabled: true,
    weapon: 'seedgun', weaponLabel: { ko: '시드 샷건 (5발 부채꼴)', en: 'Seed Shotgun (5-way fan)' },
    stats: { coreHP: 105, speed: 1.1, atk: 1.05, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0 },
    passive: { speed: 0.1 },
    summary: { ko: '이동 +10% · 공격 +5% · 5발 산탄', en: 'Speed +10% · ATK +5% · 5-seed fan' },
    perk: { ko: '5발 부채꼴 씨앗 폭우로 근중거리를 쓸어 버림 · 이동 +10%', en: 'Sweeps close-mid range with a 5-seed fan · Speed +10%' },
    badge: { ko: '이동 +10% · 산탄', en: 'Speed +10% · Shotgun' },
    desc: { ko: '씨앗 5발을 부채꼴로 퍼붓는 근중거리 산탄형', en: 'Close-mid shotgunner raining a fan of five seeds' },
  },
  {
    id: 'fig', name: { ko: '무화과', en: 'Fig' }, role: { ko: '컨트롤 · 흡수', en: 'CONTROL · DISRUPT' }, tag: 'CONTROL',
    sprite: 'assets/heroes/fig.png', color: '#6B3F7A', accent: '#FF7BC2', enabled: true,
    weapon: 'vortex', weaponLabel: { ko: '퍼플 보텍스 (적 흡입·감속)', en: 'Purple Vortex (pull + slow)' },
    stats: { coreHP: 110, speed: 0.95, atk: 1.0, coins: 1.0, odCharge: 1.05, odDur: 0, waveHeal: 0, debuffRes: 0.2 },
    passive: { odCharge: 0.05, debuffRes: 0.2 },
    summary: { ko: '적 감속·집중 흡입 · 디버프 -20%', en: 'Slow & pull-in vortex · Debuff -20%' },
    perk: { ko: '퍼플 보텍스가 적을 블랙홀처럼 끌어당겨 묶어 두고 감속', en: 'Purple vortex drags enemies together, holds and slows them' },
    badge: { ko: '흡입 · 감속 · 디버프 -20%', en: 'Pull · Slow · Debuff -20%' },
    desc: { ko: '보텍스로 적을 한데 빨아들여 감속시키는 컨트롤형', en: 'Controller sucking enemies into a slowing black-hole vortex' },
  },
  {
    id: 'lemon', name: { ko: '레몬', en: 'Lemon' }, role: { ko: '속도 · 부식', en: 'SPEED · CORRODE' }, tag: 'ACID',
    sprite: 'assets/heroes/lemon.png', color: '#FFD21F', accent: '#B6FF3C', enabled: true,
    weapon: 'acidbeam', weaponLabel: { ko: '애시드 빔 (관통 산성 레이저)', en: 'Acid Beam (piercing acid laser)' },
    stats: { coreHP: 95, speed: 1.2, atk: 1.05, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0 },
    passive: { speed: 0.2 },
    summary: { ko: '이동 +20% · 공격 +5% · 방어력 무시 빔', en: 'Speed +20% · ATK +5% · Armor-piercing beam' },
    perk: { ko: '고속 관통 산성 레이저가 방패를 무시하고 부식 · 이동 +20%', en: 'Fast piercing acid laser ignores shields and corrodes · Speed +20%' },
    badge: { ko: '이동 +20% · 애시드 빔', en: 'Speed +20% · Acid Beam' },
    desc: { ko: '민첩하게 움직이며 관통 산성 레이저로 방어를 녹이는 속도형', en: 'Zippy acid-beam striker melting defenses from afar' },
  },
];

// normalise aliases so both {weapon, sprite} and legacy {startWeapon, img} work
for (const h of HEROES) {
  h.weapon = h.weapon || h.startWeapon;
  h.sprite = h.sprite || h.img;
  h.img = h.sprite; h.startWeapon = h.weapon;
}

export const HERO_MAP = Object.fromEntries(HEROES.map((h) => [h.id, h]));
export const SQUAD_ROSTER = HEROES.filter((h) => h.enabled !== false);
export const heroById = (id) => SQUAD_ROSTER.find((h) => h.id === id) || SQUAD_ROSTER[0];
export const DEFAULT_HERO = SQUAD_ROSTER[0].id;

// ---------------------------------------------------------------------------
//  BUG BOTS — 10 small mechanical bugs + 9 corrupted fruit/shadow monsters
//    v4.0: hp = durability (basic 1–2 shots · armored 4–12 shots, stage multiplies)
//          weak = affinity badge (⚡ volt · 🔥 blaze · ❄ frost) — null = neutral
//          armored = slim HP bar is always shown + debris on every hit
// ---------------------------------------------------------------------------
export const BUGS = {
  ant:      { name: { ko: '개미 톱니봇', en: 'Ant Cog' },         hp: 30,  spd: 150, dmg: 4,  score: 10, gauge: 4,  r: 48, color: '#D2603A', glow: '#FF8A4D', weak: null },
  ladybug:  { name: { ko: '무당벌레 실드봇', en: 'Ladybug Shield' }, hp: 150, spd: 70,  dmg: 8,  score: 35, gauge: 10, r: 58, color: '#E33B2E', glow: '#FF7A5C', shield: true, weak: 'volt', armored: true },
  bee:      { name: { ko: '벌 드론', en: 'Bee Drone' },           hp: 36,  spd: 120, dmg: 5,  score: 15, gauge: 5,  r: 46, color: '#FFC53D', glow: '#FFE066', shootCd: 2.8, zigzag: 70, weak: 'volt' },
  beetle:   { name: { ko: '풍뎅이 불도저', en: 'Beetle Bulldozer' }, hp: 380, spd: 45,  dmg: 18, score: 70, gauge: 14, r: 74, color: '#8A9A3B', glow: '#D4E05A', weak: 'frost', armored: true },
  mantis:   { name: { ko: '사마귀 커터', en: 'Mantis Cutter' },   hp: 70,  spd: 115, dmg: 10, score: 30, gauge: 8,  r: 56, color: '#6BD44A', glow: '#B6FF7A', dashCd: 4, weak: 'volt' },
  spider:   { name: { ko: '거미 트랩봇', en: 'Spider Trapbot' },  hp: 66,  spd: 80,  dmg: 6,  score: 25, gauge: 8,  r: 62, color: '#9B5DE5', glow: '#D9A8FF', weak: 'blaze' },
  firefly:  { name: { ko: '반딧불 폭탄봇', en: 'Firefly Bomber' }, hp: 34,  spd: 140, dmg: 15, score: 20, gauge: 6,  r: 46, color: '#FFB02E', glow: '#FFE066', bomber: true, weak: 'frost' },
  locust:   { name: { ko: '메뚜기 점퍼', en: 'Locust Jumper' },   hp: 44,  spd: 130, dmg: 8,  score: 25, gauge: 8,  r: 54, color: '#7ED957', glow: '#D2FF8A', weak: 'blaze' },
  ram:      { name: { ko: '장수풍뎅이 램봇', en: 'Rhino Beetle Ram' }, hp: 460, spd: 90, dmg: 14, score: 85, gauge: 12, r: 80, color: '#9AA7B3', glow: '#FFE066', elite: true, knock: true, weak: 'blaze', armored: true },
  scorpion: { name: { ko: '전갈 스나이퍼봇', en: 'Scorpion Sniper' }, hp: 60, spd: 55, dmg: 6, score: 35, gauge: 10, r: 60, color: '#8E5AD9', glow: '#6EF0FF', snipeCd: 3.2, stopFrac: 0.30, weak: 'frost' },
  // ---- corrupted fruit & shadow monsters (3×3 evil sheet, original art) ----
  ladyevil:    { name: { ko: '악당 무당벌레', en: 'Evil Ladybug' },      hp: 360, spd: 72,  dmg: 10, score: 70,  gauge: 14, r: 64, color: '#E33B2E', glow: '#FF7A5C', shield: true, elite: true, weak: 'blaze', armored: true },
  thorn:       { name: { ko: '섀도우 가시 몬스터', en: 'Shadow Thorn' }, hp: 300, spd: 110, dmg: 12, score: 85,  gauge: 16, r: 66, color: '#2E2A33', glow: '#FFD45E', elite: true, weak: 'volt', armored: true },
  pineevil:    { name: { ko: '악당 파인애플', en: 'Evil Pineapple' },    hp: 520, spd: 52,  dmg: 16, score: 110, gauge: 20, r: 78, color: '#E0A21E', glow: '#FFE066', elite: true, burstCd: 2.6, burstN: 3, burstDmg: 5, weak: 'blaze', armored: true },
  hornworm:    { name: { ko: '뿔 애벌레', en: 'Horned Grub' },           hp: 420, spd: 70,  dmg: 14, score: 95,  gauge: 18, r: 72, color: '#E8842C', glow: '#FFB545', elite: true, knock: true, weak: 'frost', armored: true },
  straw_evil:  { name: { ko: '악당 딸기', en: 'Evil Strawberry' },       hp: 260, spd: 96,  dmg: 10, score: 80,  gauge: 15, r: 62, color: '#D6283C', glow: '#FF8A9A', burstCd: 2.9, burstN: 2, burstDmg: 4, weak: 'frost', armored: true },
  avocado_evil: { name: { ko: '악당 아보카도', en: 'Evil Avocado' },     hp: 560, spd: 46,  dmg: 18, score: 115, gauge: 22, r: 80, color: '#6E8B2E', glow: '#B6FF7A', shield: true, elite: true, weak: 'frost', armored: true },
  durian_evil: { name: { ko: '악당 두리안', en: 'Evil Durian' },         hp: 720, spd: 40,  dmg: 22, score: 150, gauge: 26, r: 86, color: '#6E7A2C', glow: '#D4E05A', shield: true, knock: true, elite: true, weak: 'blaze', armored: true },
  blotfruit:   { name: { ko: '얼룩 과일 몬스터', en: 'Blot Fruit' },     hp: 340, spd: 84,  dmg: 12, score: 95,  gauge: 18, r: 68, color: '#C9A227', glow: '#FFE066', elite: true, burstCd: 2.7, burstN: 3, burstDmg: 5, weak: 'volt', armored: true },
  darkslime:   { name: { ko: '다크 슬라임', en: 'Dark Slime' },          hp: 200, spd: 120, dmg: 9,  score: 75,  gauge: 14, r: 64, color: '#3A3A3A', glow: '#FF6A3D', weak: 'frost', armored: true },
};

// ---------------------------------------------------------------------------
//  GENERAL BUG BOTS (3 bosses)
// ---------------------------------------------------------------------------
export const GENERALS = {
  stag: {
    id: 'stag', name: { ko: '스태그 제너럴', en: 'STAGBLADE GENERAL' }, title: { ko: '사슴벌레 장군', en: 'Mecha Stag Commander' },
    hp: 3200, r: 150, holdFrac: 0.47, od: 15, score: 600, coins: 150, color: '#E0552A', accent: '#FFC53D', phase2: 0.5,
  },
  hercules: {
    id: 'hercules', name: { ko: '헤라클레스 커맨더', en: 'HERCULES COMMANDER' }, title: { ko: '장수풍뎅이 총사령관', en: 'Mecha Hercules General' },
    hp: 5200, r: 160, holdFrac: 0.44, od: 18, score: 900, coins: 220, color: '#7B4BD6', accent: '#FFD45E', phase2: 0.4,
  },
  queen: {
    id: 'queen', name: { ko: '퀸 비 아드미럴', en: 'QUEEN BEE ADMIRAL' }, title: { ko: '여왕벌 제독', en: 'Mecha Queen Bee Admiral' },
    hp: 4600, r: 148, holdFrac: 0.40, od: 20, score: 1200, coins: 300, color: '#FFC53D', accent: '#FF7A2E', phase2: 0.5, flying: true,
  },
};

// ---------------------------------------------------------------------------
//  WEAPONS
//    heroOnly: true  → signature gun of a fruit robot (never offered by WEAPON gates)
//    heroOnly: false → support weapon pool (WEAPON / MISSILE gates)
//    kind: bolt · rapid · laser · flame · chain · missile · saw · jelly
// ---------------------------------------------------------------------------
export const WEAPONS = {
  blaster: {
    id: 'blaster', kind: 'bolt', order: 0, color: '#FFB545', glow: '#7FE9FF',
    name: { ko: '프루토 플라즈마 블래스터', en: 'Fruit Plasma Blaster' },
    evoName: { ko: '메가 플라즈마 노바', en: 'Mega Plasma Nova' },
    base: { dmg: 13, rate: 0.5, speed: 1900 }, evo: { dmg: 24, rate: 0.32, speed: 2200, fan: 3 },
    desc: { ko: '지원 사격 기본 연사. 진화 시 3갈래 부채꼴', en: 'Support rapid fire. Evolves to a 3-way fan' },
  },
  rapid: {
    id: 'rapid', kind: 'rapid', order: 1.5, color: '#FFE066', glow: '#FFF6C0',
    name: { ko: '래피드 머신건', en: 'Rapid Machine Gun' },
    evoName: { ko: '하이퍼 발칸', en: 'Hyper Vulcan' },
    base: { dmg: 9, rate: 0.15, speed: 2400, spread: 0.055, n: 1 },
    evo: { dmg: 16, rate: 0.10, speed: 2700, spread: 0.075, n: 2 },
    desc: { ko: '총알을 쉴 새 없이 쏟아붓는 고속 연사 (탄피 배출)', en: 'High-speed bullet stream with ejected casings' },
  },
  laser: {
    id: 'laser', kind: 'laser', order: 1, color: '#35C8FF', glow: '#B8F2FF',
    name: { ko: '관통 레이저 빔', en: 'Piercing Laser Beam' },
    evoName: { ko: '프리즘 레이저', en: 'Prism Laser' },
    base: { dps: 48, tick: 0.5 }, evo: { dps: 86, tick: 0.5, spread: 0.4 },
    desc: { ko: '한 레인을 꿰뚫는 레이저, 방패 무시', en: 'Pierces a whole lane, ignores shields' },
  },
  missile: {
    id: 'missile', kind: 'missile', order: 4, color: '#FF3D57', glow: '#FFB0BD',
    name: { ko: '호밍 미사일 포드', en: 'Homing Missile Pod' },
    evoName: { ko: '스트로베리 배럴', en: 'Strawberry Barrage' },
    base: { dmg: 42, cd: 1.05, n: 2, aoe: 95 }, evo: { dmg: 68, cd: 1.0, n: 4, aoe: 125 },
    desc: { ko: '곡선 유도 미사일 + 연기 궤적 + 광역 폭발', en: 'Curving homing missiles + smoke trail + splash blast' },
  },
  saw: {
    id: 'saw', kind: 'saw', order: 5, color: '#C9D4DE', glow: '#FFE066',
    name: { ko: '트윈 톱날', en: 'Twin Sawblade' },
    evoName: { ko: '트윈 사이클론 블레이드', en: 'Twin Cyclone Blade' },
    base: { dmg: 19, tick: 0.25, radius: 180, n: 1 }, evo: { dmg: 32, tick: 0.22, radius: 240, n: 2 },
    desc: { ko: '플랫폼 주변을 선회하며 관통하는 회전 톱날', en: 'Spinning saw blades orbiting the platform, slicing through' },
  },
  jelly: {
    id: 'jelly', kind: 'jelly', order: 6, color: '#FF7BC2', glow: '#9BE8FF',
    name: { ko: '냉동 슬로우 젤리 캐논', en: 'Freeze Slow Jelly Cannon' },
    evoName: { ko: '앱솔루트 제로 젤리', en: 'Absolute Zero Jelly' },
    base: { dmg: 21, cd: 1.0, slow: 0.45, slowDur: 2.5, crack: 0.2, splash: 75 }, evo: { dmg: 36, cd: 0.9, slow: 0.65, slowDur: 2.8, crack: 0.2, freeze: 0.15, splash: 125 },
    desc: { ko: '이동 둔화 + 균열(받는 피해 +20%)', en: 'Slows + cracks target (+20% dmg)' },
  },
  // ---- fruit-robot signature weapons (heroOnly) ----
  plasma: {
    id: 'plasma', kind: 'bolt', heroOnly: true, order: 7, color: '#FFB545', glow: '#7FE9FF',
    name: { ko: '플라즈마 캐논', en: 'Plasma Cannon' },
    evoName: { ko: '메가 플라즈마 노바', en: 'Mega Plasma Nova' },
    base: { dmg: 12, rate: 0.6, speed: 1900, fan: 3 }, evo: { dmg: 22, rate: 0.38, speed: 2200, fan: 5 },
    desc: { ko: '굵은 3갈래 플라즈마탄을 부채꼴로 발사', en: 'Fires a thick 3-way plasma fan' },
  },
  flame: {
    id: 'flame', kind: 'flame', heroOnly: true, order: 2, color: '#FF7A1F', glow: '#FFE066',
    name: { ko: '화염 방사기', en: 'Flamethrower' },
    evoName: { ko: '블러드 오렌지 인페르노', en: 'Blood Orange Inferno' },
    base: { dps: 34, burn: 9, burnDur: 2, range: 310 }, evo: { dps: 60, burn: 13, burnDur: 2, range: 400, spread: true },
    desc: { ko: '근·중거리 원뿔 화염 + 화상', en: 'Close-mid cone flame + burn' },
  },
  prism: {
    id: 'prism', kind: 'laser', heroOnly: true, order: 8, color: '#35C8FF', glow: '#B8F2FF',
    name: { ko: '프리즘 레이저', en: 'Prism Laser' },
    evoName: { ko: '트리플 프리즘 레이저', en: 'Triple Prism Laser' },
    base: { dps: 54, tick: 0.5, spread: false }, evo: { dps: 92, tick: 0.5, spread: true },
    desc: { ko: '한 레인을 꿰뚫는 직선 관통 레이저, 방패 무시', en: 'Straight piercing laser, ignores shields' },
  },
  thunder: {
    id: 'thunder', kind: 'chain', heroOnly: true, order: 9, color: '#B36BFF', glow: '#EBD4FF',
    name: { ko: '썬더볼트', en: 'Thunderbolt' },
    evoName: { ko: '썬더 볼트 체인', en: 'Thunder Bolt Chain' },
    base: { dmg: 58, cd: 0.8, chains: 3, stun: 0.4, range: 300 }, evo: { dmg: 95, cd: 0.8, chains: 6, stun: 0.8, range: 360, vuln: 0.15 },
    desc: { ko: '연쇄 번개 + 스턴', en: 'Chain lightning + stun' },
  },
  chain: {
    id: 'chain', kind: 'chain', heroOnly: true, order: 3, color: '#B36BFF', glow: '#EBD4FF',
    name: { ko: '일렉트릭 체인 라이트닝', en: 'Electric Chain Lightning' },
    evoName: { ko: '썬더 볼트 체인', en: 'Thunder Bolt Chain' },
    base: { dmg: 55, cd: 0.8, chains: 3, stun: 0.4, range: 300 }, evo: { dmg: 90, cd: 0.8, chains: 6, stun: 0.8, range: 360, vuln: 0.15 },
    desc: { ko: '3연쇄 번개 + 스턴', en: '3-chain lightning + stun' },
  },
  void: {
    id: 'void', kind: 'bolt', heroOnly: true, order: 10, color: '#B36BFF', glow: '#EBD4FF',
    name: { ko: '보이드 캐논', en: 'Void Cannon' },
    evoName: { ko: '어비스 보이드 노바', en: 'Abyss Void Nova' },
    base: { dmg: 26, rate: 0.8, speed: 1450, fan: 1, aoe: 100 },
    evo: { dmg: 44, rate: 0.58, speed: 1650, fan: 1, aoe: 135 },
    desc: { ko: '퍼플 보이드 구체가 닿으면 광역 폭발', en: 'Purple void orbs burst in an area on impact' },
  },
  dragonfire: {
    id: 'dragonfire', kind: 'flame', heroOnly: true, order: 11, color: '#FF4D6D', glow: '#FFB0D0', tint: 'dragon',
    name: { ko: '드래곤 브레스', en: 'Dragon Breath' },
    evoName: { ko: '인페르날 드래곤 브레스', en: 'Infernal Dragon Breath' },
    base: { dps: 44, burn: 11, burnDur: 2, range: 330 }, evo: { dps: 78, burn: 15, burnDur: 2, range: 420, spread: true },
    desc: { ko: '핑크빛 더블 화염 브레스 + 화상', en: 'Pink twin flame breath + burn' },
  },
  // ---- v3.0 signature weapons (heroOnly) ----
  heart: {
    id: 'heart', kind: 'heart', heroOnly: true, order: 12, color: '#FF7FA5', glow: '#FFE3EE',
    name: { ko: '버블 하트탄', en: 'Bubble Heart' },
    evoName: { ko: '러브 버블 하트', en: 'Love Bubble Heart' },
    base: { dmg: 13, rate: 0.62, speed: 1250, pierce: 2, heal: 1 },
    evo: { dmg: 22, rate: 0.48, speed: 1420, pierce: 4, heal: 2 },
    desc: { ko: '관통하는 하트 버블 · 명중 시 코어 회복', en: 'Piercing heart bubbles · heal the core on hit' },
  },
  coreburst: {
    id: 'coreburst', kind: 'burst', heroOnly: true, order: 13, color: '#FF5A4A', glow: '#FFE9A3',
    name: { ko: '코어 버스트', en: 'Core Burst' },
    evoName: { ko: '크림슨 코어 배럿', en: 'Crimson Core Barrett' },
    base: { dmg: 11, rate: 0.72, speed: 2150, n: 2, gap: 0.075 },
    evo: { dmg: 18, rate: 0.54, speed: 2400, n: 3, gap: 0.065 },
    desc: { ko: '정밀 2점사 · 치명타 확률 +15%', en: 'Precision 2-round burst · Crit chance +15%' },
  },
  sonic: {
    id: 'sonic', kind: 'sonic', heroOnly: true, order: 14, color: '#D8F26A', glow: '#F6FFD0',
    name: { ko: '소닉 웨이브', en: 'Sonic Wave' },
    evoName: { ko: '하이퍼 소닉 노바', en: 'Hyper Sonic Nova' },
    base: { dmg: 22, cd: 0.95, speed: 800, range: 560, knock: 110, stun: 0.4 },
    evo: { dmg: 36, cd: 0.8, speed: 900, range: 680, knock: 160, stun: 0.55 },
    desc: { ko: '충격파로 적을 밀어내고 잠시 멈춤', en: 'Shockwave shoves enemies back and staggers' },
  },
  acidspray: {
    id: 'acidspray', kind: 'acid', heroOnly: true, order: 15, color: '#B6FF3C', glow: '#EFFFCF',
    name: { ko: '시트러스 스프레이', en: 'Citrus Spray' },
    evoName: { ko: '코로시브 시트러스 스톰', en: 'Corrosive Citrus Storm' },
    base: { dps: 26, corrode: 9, corrodeDur: 2.4, range: 290 },
    evo: { dps: 44, corrode: 15, corrodeDur: 3, range: 390, spread: true },
    desc: { ko: '부식 산성 분사 · 방패 무시 도트', en: 'Corroding acid cone · shield-ignoring DoT' },
  },
  ruby: {
    id: 'ruby', kind: 'cluster', heroOnly: true, order: 16, color: '#E0244A', glow: '#FF9AB0',
    name: { ko: '루비 클러스터', en: 'Ruby Cluster' },
    evoName: { ko: '가넷 클러스터 노바', en: 'Garnet Cluster Nova' },
    base: { dmg: 20, rate: 0.95, speed: 1500, aoe: 88, seeds: 5, seedDmg: 13, seedAoe: 56 },
    evo: { dmg: 32, rate: 0.78, speed: 1680, aoe: 112, seeds: 7, seedDmg: 20, seedAoe: 70 },
    desc: { ko: '폭발 후 5알 씨앗이 산탄처럼 갈라져 재폭발', en: 'Bursts, then splits into 5 re-exploding seeds' },
  },
  seedgun: {
    id: 'seedgun', kind: 'shotgun', heroOnly: true, order: 17, color: '#FFB347', glow: '#FFE9C0',
    name: { ko: '시드 샷건', en: 'Seed Shotgun' },
    evoName: { ko: '파파야 시드 스톰', en: 'Papaya Seed Storm' },
    base: { dmg: 7.5, n: 5, spread: 0.44, rate: 0.86, speed: 1350, life: 0.5 },
    evo: { dmg: 11.5, n: 7, spread: 0.52, rate: 0.7, speed: 1520, life: 0.58 },
    desc: { ko: '5발 부채꼴 씨앗 폭우', en: '5-seed fan deluge' },
  },
  vortex: {
    id: 'vortex', kind: 'vortex', heroOnly: true, order: 18, color: '#B36BFF', glow: '#FF9AE0',
    name: { ko: '퍼플 보텍스', en: 'Purple Vortex' },
    evoName: { ko: '싱귤러리티 보텍스', en: 'Singularity Vortex' },
    base: { dmg: 9, rate: 1.12, speed: 640, fieldDur: 1.1, radius: 150, pull: 300, slow: 0.55, tickDmg: 18 },
    evo: { dmg: 14, rate: 0.94, speed: 720, fieldDur: 1.45, radius: 190, pull: 380, slow: 0.65, tickDmg: 28 },
    desc: { ko: '적을 블랙홀처럼 끌어당겨 감속·집중 공격', en: 'Black-hole orb pulls enemies in, slows and grinds them' },
  },
  acidbeam: {
    id: 'acidbeam', kind: 'acidbeam', heroOnly: true, order: 19, color: '#C8FF3C', glow: '#F2FFC0',
    name: { ko: '애시드 빔', en: 'Acid Beam' },
    evoName: { ko: '코로시브 레이저 노바', en: 'Corrosive Laser Nova' },
    base: { dps: 40, tick: 0.5, corrode: 6, corrodeDur: 2 },
    evo: { dps: 68, tick: 0.5, corrode: 10, corrodeDur: 2.5, spread: true },
    desc: { ko: '고속 관통 산성 레이저 + 방어력 무시 부식', en: 'Fast piercing acid laser + armor-ignoring corrode' },
  },
};
export const WEAPON_LIST = Object.values(WEAPONS).sort((a, b) => a.order - b.order);
export const WEAPON_POOL = WEAPON_LIST.filter((w) => !w.heroOnly);

// v4.0 weapon → affinity (상성) table.  ⚡ volt · 🔥 blaze · ❄ frost
export const WEAPON_AFFINITY = {
  // ⚡ energy · laser · lightning · sonic · vortex
  plasma: 'volt', blaster: 'volt', prism: 'volt', laser: 'volt', thunder: 'volt', chain: 'volt', sonic: 'volt', vortex: 'volt',
  // 🔥 flame · blast (missiles, cluster, void)
  flame: 'blaze', dragonfire: 'blaze', missile: 'blaze', ruby: 'blaze', void: 'blaze',
  // ❄ frost · acid · rapid kinetic
  jelly: 'frost', rapid: 'frost', saw: 'frost', heart: 'frost', coreburst: 'frost', acidspray: 'frost', acidbeam: 'frost', seedgun: 'frost',
};
for (const id in WEAPONS) WEAPONS[id].affinity = WEAPON_AFFINITY[id] || 'frost';
export const weaponAffinity = (wid) => (WEAPONS[wid] && WEAPONS[wid].affinity) || 'frost';

// 4-robot sortie loadout for the bottom SWAP bar: the leader + picks covering all 3 affinities
export const LOADOUT_PREF = {
  volt:  ['avocado', 'pineapple', 'pear', 'fig'],
  blaze: ['strawberry', 'orange', 'pomegranate', 'dragonfruit'],
  frost: ['melon', 'kiwi', 'lemon', 'grapefruit'],
};
export function buildLoadout(leaderId) {
  const leader = heroById(leaderId);
  const out = [leader];
  const covered = () => new Set(out.map((h) => weaponAffinity(h.weapon)));
  for (const aff of AFF_KEYS) {
    if (covered().has(aff)) continue;
    const c = LOADOUT_PREF[aff].find((id) => !out.some((h) => h.id === id));
    if (c) out.push(heroById(c));
  }
  const leadAff = weaponAffinity(leader.weapon);
  const order = [...AFF_KEYS.filter((a) => a !== leadAff), leadAff];
  for (let r = 1; out.length < 4 && r < 4; r++) {
    for (const aff of order) {
      if (out.length >= 4) break;
      const c = LOADOUT_PREF[aff][r];
      if (c && !out.some((h) => h.id === c)) out.push(heroById(c));
    }
  }
  return out.slice(0, 4);
}

// ---------------------------------------------------------------------------
//  WAVES — v4.0 GALAGA-STYLE FORMATIONS (10 waves per stage, stage scales HP / boss)
//    Every wave is a packed multi-type formation (5–6 cols × 3–4 rows = 15–24 bugs)
//    that swoops in from the top, sways left/right and creeps down the belt while
//    individual bugs peel off to dive at your robot.
//    gate set "a|b" → left gate = a, right gate = b; the side the robot stands on triggers
//    gate types: ally(+1 ROBOT life) · power · weapon · evolve · missile · trap
// ---------------------------------------------------------------------------
const BUG_LETTER = {
  a: 'ant', b: 'bee', f: 'firefly', l: 'locust', m: 'mantis', s: 'spider', c: 'scorpion', d: 'ladybug', e: 'beetle',
  r: 'ram', h: 'hornworm', k: 'darkslime', v: 'ladyevil', t: 'thorn', p: 'pineevil', o: 'straw_evil', g: 'avocado_evil', u: 'durian_evil', w: 'blotfruit',
};
const grid = (rows) => rows.map((r) => r.trim().split(/\s+/).map((ch) => BUG_LETTER[ch]));
const waveDef = (dur, formation, gates) => ({ dur, formation: { ...formation, grid: grid(formation.grid) }, gates: gates || [] });
const F6 = { cellX: 122, cellY: 110, scale: 0.64 };
const F5 = { cellX: 138, cellY: 114, scale: 0.76 };
export const WAVES = [
  // 1 — 5×3 = 15 · teach the three badges (⚡ ladybug/bee/mantis · 🔥 locust · ❄ firefly)
  waveDef(26, { ...F5, sway: 56, swaySpeed: 0.9, descend: 12, diveEvery: 3.2, grid: [
    'd a b a f',
    'a l a a m',
    'a b a a a',
  ] }, [{ t: 4.4, set: 'ally|weapon' }]),
  // 2 — 6×3 = 18
  waveDef(30, { ...F6, sway: 42, swaySpeed: 1.0, descend: 13, diveEvery: 2.8, grid: [
    'b a s a s a',
    'a d a b a d',
    'l a l a f l',
  ] }, [{ t: 4.2, set: 'weapon|evolve' }]),
  // 3 — 6×3 = 18 · first armored tanks (beetle ❄ · ladybug ⚡)
  waveDef(32, { ...F6, sway: 42, swaySpeed: 1.0, descend: 14, diveEvery: 2.6, grid: [
    'a e a e a a',
    's d m d s b',
    'a c a a c l',
  ] }, [{ t: 4.0, set: 'evolve|weapon' }]),
  // 4 — 6×4 = 24
  waveDef(32, { ...F6, sway: 42, swaySpeed: 1.1, descend: 13, diveEvery: 2.4, diveBurst: 1, grid: [
    'a b a f a b',
    'm a s a m a',
    'd a l a d a',
    'a a c a a l',
  ] }, [{ t: 4.0, set: 'weapon|ally' }, { t: 14, set: 'evolve|weapon' }]),
  // 5 — 6×4 = 24 · ram 🔥 + hornworm ❄ tanks + darkslime ❄
  waveDef(34, { ...F6, sway: 42, swaySpeed: 1.0, descend: 14, diveEvery: 2.3, grid: [
    'r a h a r a',
    'a k a k a a',
    'm a s a m a',
    'b l b l c c',
  ] }, [{ t: 4.0, set: 'ally|power' }, { t: 14, set: 'weapon|evolve' }]),
  // 6 — 6×4 = 24 · corrupted monsters join (ladyevil 🔥 · thorn ⚡ · straw_evil ❄ · blotfruit ⚡)
  waveDef(34, { ...F6, sway: 42, swaySpeed: 1.1, descend: 14, diveEvery: 2.2, grid: [
    'v a t a v a',
    'o a w a o a',
    's c s c d d',
    'a l a l b b',
  ] }, [{ t: 4.0, set: 'evolve|weapon' }]),
  // 7 — 6×4 = 24 · pineevil 🔥 + avocado_evil ❄ tanks
  waveDef(34, { ...F6, sway: 42, swaySpeed: 1.1, descend: 15, diveEvery: 2.2, grid: [
    'p a g a p a',
    'e h e h a a',
    'm s m s l l',
    'a b a b f f',
  ] }, [{ t: 4.0, set: 'ally|weapon' }, { t: 12, set: 'evolve|power' }]),
  // 8 — 6×4 = 24 · durian_evil 🔥 + ladyevil 🔥 + thorn/blotfruit ⚡
  waveDef(36, { ...F6, sway: 42, swaySpeed: 1.1, descend: 16, diveEvery: 2.0, grid: [
    'u a v a u a',
    't w t w a a',
    'o k o k s s',
    'c d c d a l',
  ] }, [{ t: 4.0, set: 'weapon|evolve' }]),
  // 9 — 6×4 = 24 · everything at once
  waveDef(36, { ...F6, sway: 42, swaySpeed: 1.2, descend: 17, diveEvery: 1.9, diveBurst: 2, grid: [
    'p g u a p a',
    'w o t a w a',
    'e h e r a a',
    'v k v a m l',
  ] }, [{ t: 4.0, set: 'ally|evolve' }, { t: 14, set: 'weapon|power' }]),
  // 10 — BOSS WAVE: 5×2 escort formation + the Stage General
  waveDef(999, { ...F5, sway: 56, swaySpeed: 0.9, descend: 10, diveEvery: 3.2, grid: [
    'a d a d a',
    'a v a v a',
  ] }, [{ t: 4.0, set: 'evolve|weapon' }, { t: 16, set: 'ally|weapon' }]),
];

export const STAGES = [
  { id: 1, mult: 1.0, general: 'stag',     name: { ko: '스테이지 1 · 라인 7', en: 'STAGE 1 · LINE 7' }, boss: { ko: '스태그 제너럴', en: 'STAGBLADE GENERAL' }, reward: 100 },
  { id: 2, mult: 1.8, general: 'hercules', name: { ko: '스테이지 2 · 병입실', en: 'STAGE 2 · BOTTLING BAY' }, boss: { ko: '헤라클레스 커맨더', en: 'HERCULES COMMANDER' }, reward: 160 },
  { id: 3, mult: 2.8, general: 'queen',    name: { ko: '스테이지 3 · 여왕의 벌집', en: 'STAGE 3 · QUEEN’S HIVE' }, boss: { ko: '퀸 비 아드미럴', en: 'QUEEN BEE ADMIRAL' }, reward: 240 },
];
export const TOTAL_WAVES = WAVES.length;

// ---------------------------------------------------------------------------
//  PERMANENT UPGRADES (localStorage) + OVERDRIVE constants
// ---------------------------------------------------------------------------
export const UPGRADES = {
  atk: { icon: '⚔', max: 8, per: 0.08, cost: [150, 300, 500, 800, 1200, 1700, 2400, 3200],
    name: { ko: '공격력 강화', en: 'ATTACK POWER' }, desc: { ko: '모든 무기 피해 +8% / Lv', en: 'All weapon damage +8% / Lv' } },
  hp: { icon: '♥', max: 8, per: 10, cost: [120, 250, 420, 650, 950, 1300, 1800, 2500],
    name: { ko: '주스 코어 HP', en: 'JUICE CORE HP' }, desc: { ko: '코어 최대 체력 +10 / Lv', en: 'Core max HP +10 / Lv' } },
  od: { icon: '★', max: 6, per: 0.5, cost: [200, 400, 700, 1100, 1600, 2200],
    name: { ko: '오버드라이브 시간', en: 'OVERDRIVE TIME' }, desc: { ko: '자동 소탕 지속 +0.5초 / Lv', en: 'Idle Overdrive +0.5s / Lv' } },
};

export const OD = {
  max: 100, dmgMult: 1.8, cdMult: 0.67, bulletSpeed: 1.3, rangeMult: 1.5,
  carry: 0.25, cooldown: 8, autoMove: 0.7, invuln: 1.0, baseDur: 15, perEvo: 1, maxDur: 24,
  gateGauge: 12, generalSpawnGauge: 25, comboMax: 99,
};

export const BASE_CORE_HP = 100;
export const SQUAD_MAX = 4;         // leader + up to 3 different fruit-robot allies
export const FIRE_STACK_MAX = 5;    // POWER UP gates: +20% fire rate each (max +100%)
export const CRIT_CHANCE = 0.12;    // discrete hits only (never flame / laser DoT)

// ---------------------------------------------------------------------------
//  v4.2 — 4-in-1 JUICE TANK HYBRID
//    left tank  (citrus) ← ⚡ volt / 🔥 blaze bugs      → ≥50%: ATK +25%
//    right tank (berry)  ← ❄ frost / neutral bugs      → ≥50%: fire rate +25% + core shield slow heal
//    100% tank → tap the tank itself → JUICE TSUNAMI (left: AOE + bonus coins · right: AOE + 3s sticky slow)
//    kills also brew the SPECIAL JUICE gauge → 12 bottled recipes auto-sold for coins (juice dex)
// ---------------------------------------------------------------------------
export const JUICE = {
  max: 100, buffAt: 50,
  atkBond: 0.25, rateBond: 0.25, healPerSec: 1.4,
  chargeKillBase: 3.2, chargeKillScore: 0.045, chargeKillCap: 9,
  chargeWaveClear: 6, chargeBoss: 24,
  specialKillBase: 0.8, specialKillScore: 0.03, specialKillCap: 4, specialFlowPerSec: 1.0, specialMax: 100,
  bottleBaseCoins: 80, bottleWaveCoins: 15, bottleStageCoins: 20,
  tsunami: { dur: 1.25, citrusBase: 190, citrusPerWave: 26, berryBase: 140, berryPerWave: 20, slowDur: 3, slowPct: 0.55, citrusCoins: 30, citrusCoinsPerWave: 5, generalMul: 0.85 },
  offline: { capHours: 8, minSec: 60, coinsPerMin: 1.5, chargePerMin: 0.9 },
};

// 12 special juice bottles — brewed by mixing the left (citrus) + right (berry) tanks
export const JUICE_BOTTLES = [
  { id: 'strawberry_orange_ade', c1: '#FF4D6D', c2: '#FF9A2E', name: { ko: '딸기 오렌지 에이드', en: 'Strawberry Orange Ade', ja: 'いちごオレンジエード', 'zh-TW': '草莓香橙氣泡飲', vi: 'Nước ép dâu cam' } },
  { id: 'watermelon_lemon_smoothie', c1: '#FF5C7A', c2: '#FFE04A', name: { ko: '수박 레몬 스무디', en: 'Watermelon Lemon Smoothie', ja: 'すいかレモンスムージー', 'zh-TW': '西瓜檸檬冰沙', vi: 'Sinh tố dưa hấu chanh' } },
  { id: 'grapefruit_peach_punch', c1: '#FF6B3D', c2: '#FFB0C0', name: { ko: '자몽 복숭아 펀치', en: 'Grapefruit Peach Punch', ja: 'グレープフルーツ桃パンチ', 'zh-TW': '葡萄柚蜜桃潘趣', vi: 'Punch bưởi đào' } },
  { id: 'kiwi_pineapple_cooler', c1: '#7CB53A', c2: '#FFD24A', name: { ko: '키위 파인애플 쿨러', en: 'Kiwi Pineapple Cooler', ja: 'キウイパイナップルクーラー', 'zh-TW': '奇異果鳳梨凍飲', vi: 'Nước mát kiwi dứa' } },
  { id: 'mangosteen_apple_tea', c1: '#8A4A6E', c2: '#E8392F', name: { ko: '망고스틴 애플 티', en: 'Mangosteen Apple Tea', ja: 'マンゴスチンアップルティー', 'zh-TW': '山竹蘋果茶', vi: 'Trà táo măng cụt' } },
  { id: 'dragonfruit_berry_soda', c1: '#FF2E6E', c2: '#FF8AA0', name: { ko: '드래곤프루트 베리 소다', en: 'Dragonfruit Berry Soda', ja: 'ドラゴンフルーツベリーソーダ', 'zh-TW': '火龍果莓果蘇打', vi: 'Soda thanh long dâu' } },
  { id: 'papaya_pear_nectar', c1: '#FFA53D', c2: '#C9D24A', name: { ko: '파파야 배 넥타', en: 'Papaya Pear Nectar', ja: 'パパイヤ洋梨ネクター', 'zh-TW': '木瓜洋梨蜜露', vi: 'Nước cốt đu đủ lê' } },
  { id: 'pomegranate_starfruit_sparkle', c1: '#D81B3C', c2: '#FFD23D', name: { ko: '석류 스타프루트 스파클', en: 'Pomegranate Starfruit Sparkle', ja: 'ザクロスターフルーツスパークリング', 'zh-TW': '石榴楊桃氣泡飲', vi: 'Nước sủi bọt lựu khế' } },
  { id: 'avocado_melon_smoothie', c1: '#8CC63F', c2: '#C8F07A', name: { ko: '아보카도 멜론 스무디', en: 'Avocado Melon Smoothie', ja: 'アボカドメロンスムージー', 'zh-TW': '酪梨哈密瓜冰沙', vi: 'Sinh tố bơ dưa gang' } },
  { id: 'fig_peach_yogurt', c1: '#6B3F7A', c2: '#FF9AA8', name: { ko: '무화과 복숭아 요거트', en: 'Fig Peach Yogurt', ja: 'いちじく桃ヨーグルト', 'zh-TW': '無花果蜜桃優格', vi: 'Sữa chua vả đào' } },
  { id: 'lemon_dragonfruit_tea', c1: '#FFD21F', c2: '#FF4D6D', name: { ko: '레몬 드래곤프루트 티', en: 'Lemon Dragonfruit Tea', ja: 'レモンドラゴンフルーツティー', 'zh-TW': '檸檬火龍果茶', vi: 'Trà chanh thanh long' } },
  { id: 'apple_peach_juice', c1: '#E8392F', c2: '#FFC0B0', name: { ko: '사과 복숭아 주스', en: 'Apple Peach Juice', ja: 'りんご桃ジュース', 'zh-TW': '蘋果蜜桃果汁', vi: 'Nước ép táo đào' } },
];

// ---------------------------------------------------------------------------
//  i18n
// ---------------------------------------------------------------------------
export const TEXT = {
  ko: {
    logoKo: '프루로보: 버그 버스터즈', tagline: '벨트를 타고 오는 벌레 로봇 군단을 과일 무기로 갈아 버려라!',
    squad: 'SQUAD', selectStage: 'STAGE SELECT', upgrade: 'UPGRADE', best: 'BEST', clearedStages: 'CLEARED',
    upgradeTitle: '영구 업그레이드', upgradeNote: '주스 코인으로 업그레이드하면 모든 스테이지에 영구 적용됩니다.', close: 'CLOSE',
    paused: '일시정지', resume: 'RESUME', restart: 'RESTART', toTitle: 'TITLE',
    score: 'SCORE', waveReached: 'WAVE', coinsEarned: 'COINS', playAgain: 'PLAY AGAIN',
    victory: 'VICTORY', defeat: 'DEFEATED', stageClear: 'STAGE CLEAR', stageFail: 'CORE BROKEN', max: 'MAX', buy: 'BUY',
    wave: 'WAVE', stage: 'STAGE', boss: 'BOSS', locked: 'LOCKED',
    heroSelect: 'HERO SELECT', heroPick: '출격 리더 로봇 선택', startWeapon: '시작 무기', passive: '패시브', hp: '코어 HP',
    join: '합류', allyHint: '동료는 +ALLY 게이트로 최대 3기까지 합류', vibOn: '진동 ON', vibOff: '진동 OFF',
    kills: '처치', livesLeft: '남은 기체', gameOver: 'GAME OVER', gameOverSub: '로봇을 모두 잃었어요', retry: '다시 하기', activeSlot: '사용 중',
  },
  en: {
    logoKo: 'FRUROBO: BUG BUSTERS', tagline: 'Grind down the crawling bug-bot legion with fruit weapons!',
    squad: 'SQUAD', selectStage: 'STAGE SELECT', upgrade: 'UPGRADE', best: 'BEST', clearedStages: 'CLEARED',
    upgradeTitle: 'PERMANENT UPGRADES', upgradeNote: 'Upgrades bought with juice coins apply to every stage forever.', close: 'CLOSE',
    paused: 'PAUSED', resume: 'RESUME', restart: 'RESTART', toTitle: 'TITLE',
    score: 'SCORE', waveReached: 'WAVE', coinsEarned: 'COINS', playAgain: 'PLAY AGAIN',
    victory: 'VICTORY', defeat: 'DEFEATED', stageClear: 'STAGE CLEAR', stageFail: 'CORE BROKEN', max: 'MAX', buy: 'BUY',
    wave: 'WAVE', stage: 'STAGE', boss: 'BOSS', locked: 'LOCKED',
    heroSelect: 'HERO SELECT', heroPick: 'CHOOSE YOUR LEADER', startWeapon: 'START WEAPON', passive: 'PASSIVE', hp: 'CORE HP',
    join: 'JOIN', allyHint: 'Up to 3 allies join via +ALLY gates', vibOn: 'VIB ON', vibOff: 'VIB OFF',
    kills: 'KILLS', livesLeft: 'LIVES', gameOver: 'GAME OVER', gameOverSub: 'ALL ROBOTS LOST', retry: 'RETRY', activeSlot: 'ACTIVE',
  },
};
