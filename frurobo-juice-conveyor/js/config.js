// ============================================================================
//  FRUROBO: JUICE CONVEYOR — data-driven game configuration
//  (enemies, generals, weapons, waves, squad roster, upgrades, texts)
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
//  SQUAD ROSTER  (data-driven — to add a new FruRobo:
//   1) drop its transparent PNG into assets/heroes/<id>.png
//   2) add ONE entry below (stats · startWeapon · passive · texts).
//      It automatically appears as a HERO SELECT card on the title, its own
//      core HP / speed / attack / coin / OD stats, starting weapon, squad
//      (×2 gate multiplier) and in-game passive badge all come from here.
// ---------------------------------------------------------------------------
export const HEROES = [
  {
    id: 'watermelon', name: { ko: '수박', en: 'Watermelon' }, role: { ko: '브레이커 · 탱커', en: 'BREAKER · TANKER' }, tag: 'TANKER',
    img: 'assets/heroes/watermelon.png', color: '#58C93A', accent: '#FF4D5E', enabled: true,
    stats: { coreHP: 130, speed: 1.0, atk: 1.0, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 0, debuffRes: 0 },
    startWeapon: 'plasma', weaponLabel: { ko: '플라즈마 캐논 (3갈래)', en: 'Plasma Cannon (3-way)' },
    passive: { x2Bonus: 1, frontalResist: 0.15 },
    summary: { ko: '코어 HP 130 · 정면 피해 -15%', en: 'Core HP 130 · Frontal damage -15%' },
    perk: { ko: '×2 게이트 통과 시 1기 추가 증식 · 정면 피해 -15%', en: '×2 gate adds +1 bonus unit · Frontal damage -15%' },
    badge: { ko: '×2 +1기 · 정면 -15%', en: '×2 +1 unit · Frontal -15%' },
    desc: { ko: '단단한 코어로 버티며 3갈래 플라즈마를 퍼붓는 브레이커', en: 'A sturdy breaker spraying 3-way plasma bolts' },
  },
  {
    id: 'strawberry', name: { ko: '딸기', en: 'Strawberry' }, role: { ko: '스피드 · 화력', en: 'SPEED · POWER' }, tag: 'RUSHER',
    img: 'assets/heroes/strawberry.png', color: '#FF3D57', accent: '#FFB0BD', enabled: true,
    stats: { coreHP: 100, speed: 1.25, atk: 1.2, coins: 1.0, odCharge: 1.25, odDur: 0, waveHeal: 0, debuffRes: 0 },
    startWeapon: 'flame', weaponLabel: { ko: '화염 방사기', en: 'Flamethrower' },
    passive: { odCharge: 0.25 },
    summary: { ko: '이동 +25% · 공격 +20% · OD 충전 +25%', en: 'Speed +25% · ATK +20% · OD charge +25%' },
    perk: { ko: '오버드라이브 게이지 충전 +25%', en: 'Overdrive gauge charge +25%' },
    badge: { ko: 'OD 충전 +25%', en: 'OD charge +25%' },
    desc: { ko: '빠르게 움직이며 화염으로 몰아붙이는 스피드 화력형', en: 'Fast-moving flame rusher with boosted firepower' },
  },
  {
    id: 'avocado', name: { ko: '아보카도', en: 'Avocado' }, role: { ko: '서포트 · 레이저', en: 'SUPPORT · LASER' }, tag: 'SUPPORT',
    img: 'assets/heroes/avocado.png', color: '#8CC63F', accent: '#5B3A1E', enabled: true,
    stats: { coreHP: 115, speed: 1.0, atk: 1.0, coins: 1.0, odCharge: 1.0, odDur: 0, waveHeal: 8, debuffRes: 0.4 },
    startWeapon: 'prism', weaponLabel: { ko: '프리즘 레이저 (관통)', en: 'Prism Laser (pierce)' },
    passive: { waveHeal: 8, debuffRes: 0.4 },
    summary: { ko: '코어 HP 115 · 매 웨이브 +8 회복', en: 'Core HP 115 · +8 HP each wave' },
    perk: { ko: '벌레 디버프 지속시간 -40% · 매 웨이브 코어 +8', en: 'Bug debuff duration -40% · +8 core HP each wave' },
    badge: { ko: '디버프 -40% · 웨이브 +8', en: 'Debuff -40% · Wave +8 HP' },
    desc: { ko: '관통 레이저와 코어 회복으로 꾸준히 버티는 서포트형', en: 'Sustained support with a piercing laser' },
  },
  {
    id: 'pineapple', name: { ko: '파인애플', en: 'Pineapple' }, role: { ko: '광역 · 파밍', en: 'AOE · FARMING' }, tag: 'FARMER',
    img: 'assets/heroes/pineapple.png', color: '#FFC53D', accent: '#2E9E4F', enabled: true,
    stats: { coreHP: 100, speed: 1.0, atk: 1.0, coins: 1.35, odCharge: 1.0, odDur: 3, waveHeal: 0, debuffRes: 0 },
    startWeapon: 'thunder', weaponLabel: { ko: '썬더볼트 (체인 라이트닝)', en: 'Thunderbolt (chain lightning)' },
    passive: { odDur: 3 },
    summary: { ko: '코인 획득 +35% · 오버드라이브 지속 +3초', en: 'Coins +35% · Overdrive duration +3s' },
    perk: { ko: '오버드라이브 지속시간 +3초 · 코인 +35%', en: 'Overdrive duration +3s · Coins +35%' },
    badge: { ko: 'OD +3초 · 코인 +35%', en: 'OD +3s · Coins +35%' },
    desc: { ko: '체인 라이트닝으로 쓸어 담고 코인을 부풀리는 파밍형', en: 'Chain-lightning sweeper that farms extra coins' },
  },
  // ↓ add more fruit robots here (one object each) ↓
];
export const HERO_MAP = Object.fromEntries(HEROES.map((h) => [h.id, h]));
export const SQUAD_ROSTER = HEROES.filter((h) => h.enabled !== false);
export const heroById = (id) => SQUAD_ROSTER.find((h) => h.id === id) || SQUAD_ROSTER[0];
export const DEFAULT_HERO = SQUAD_ROSTER[0].id;

// ---------------------------------------------------------------------------
//  BUG BOTS (10)  — hp/spd/dmg are Stage-1 values (stage multiplies hp)
// ---------------------------------------------------------------------------
export const BUGS = {
  ant:      { name: { ko: '개미 톱니봇', en: 'Ant Cog' },         hp: 18,  spd: 150, dmg: 4,  score: 10, gauge: 4,  r: 48, color: '#D2603A', glow: '#FF8A4D' },
  ladybug:  { name: { ko: '무당벌레 실드봇', en: 'Ladybug Shield' }, hp: 70,  spd: 70,  dmg: 8,  score: 25, gauge: 8,  r: 58, color: '#E33B2E', glow: '#FF7A5C', shield: true },
  bee:      { name: { ko: '벌 드론', en: 'Bee Drone' },           hp: 28,  spd: 120, dmg: 5,  score: 15, gauge: 5,  r: 46, color: '#FFC53D', glow: '#FFE066', shootCd: 2.5, zigzag: 70 },
  beetle:   { name: { ko: '풍뎅이 불도저', en: 'Beetle Bulldozer' }, hp: 220, spd: 45,  dmg: 18, score: 60, gauge: 14, r: 74, color: '#8A9A3B', glow: '#D4E05A' },
  mantis:   { name: { ko: '사마귀 커터', en: 'Mantis Cutter' },   hp: 60,  spd: 115, dmg: 10, score: 30, gauge: 8,  r: 56, color: '#6BD44A', glow: '#B6FF7A', dashCd: 4 },
  spider:   { name: { ko: '거미 트랩봇', en: 'Spider Trapbot' },  hp: 55,  spd: 80,  dmg: 6,  score: 25, gauge: 8,  r: 62, color: '#9B5DE5', glow: '#D9A8FF', webCd: 4 },
  firefly:  { name: { ko: '반딧불 폭탄봇', en: 'Firefly Bomber' }, hp: 24,  spd: 140, dmg: 15, score: 20, gauge: 6,  r: 46, color: '#FFB02E', glow: '#FFE066', bomber: true },
  locust:   { name: { ko: '메뚜기 점퍼', en: 'Locust Jumper' },   hp: 40,  spd: 130, dmg: 8,  score: 25, gauge: 8,  r: 54, color: '#7ED957', glow: '#D2FF8A', hopCd: 1.8, hopY: 200 },
  ram:      { name: { ko: '장수풍뎅이 램봇', en: 'Rhino Beetle Ram' }, hp: 160, spd: 90, dmg: 14, score: 50, gauge: 12, r: 80, color: '#9AA7B3', glow: '#FFE066', elite: true, knock: true },
  scorpion: { name: { ko: '전갈 스나이퍼봇', en: 'Scorpion Sniper' }, hp: 48, spd: 55, dmg: 6, score: 35, gauge: 10, r: 60, color: '#8E5AD9', glow: '#6EF0FF', snipeCd: 3, stopFrac: 0.30 },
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
//  WEAPONS (7) — slot 1 is always blaster; slots 2·3 from weapon boxes
// ---------------------------------------------------------------------------
export const WEAPONS = {
  blaster: {
    id: 'blaster', kind: 'bolt', order: 0, color: '#FFB545', glow: '#7FE9FF',
    name: { ko: '프루토 플라즈마 블래스터', en: 'Fruit Plasma Blaster' },
    evoName: { ko: '메가 플라즈마 노바', en: 'Mega Plasma Nova' },
    base: { dmg: 12, rate: 0.55, speed: 1900 }, evo: { dmg: 22, rate: 0.34, speed: 2200, fan: 3 },
    desc: { ko: '분대 전원이 쏘는 기본 연사. 진화 시 3갈래 부채꼴', en: 'Squad-wide rapid fire. Evolves to a 3-way fan' },
  },
  laser: {
    id: 'laser', kind: 'laser', order: 1, color: '#35C8FF', glow: '#B8F2FF',
    name: { ko: '관통 레이저 빔', en: 'Piercing Laser Beam' },
    evoName: { ko: '프리즘 레이저', en: 'Prism Laser' },
    base: { dps: 45, tick: 0.5 }, evo: { dps: 80, tick: 0.5, spread: 0.4 },
    desc: { ko: '한 레인을 꿰뚫는 레이저, 방패 무시', en: 'Pierces a whole lane, ignores shields' },
  },
  flame: {
    id: 'flame', kind: 'flame', order: 2, color: '#FF7A1F', glow: '#FFE066',
    name: { ko: '시트러스 화염 방사기', en: 'Citrus Flamethrower' },
    evoName: { ko: '블러드 오렌지 인페르노', en: 'Blood Orange Inferno' },
    base: { dps: 30, burn: 8, burnDur: 2, range: 300 }, evo: { dps: 55, burn: 12, burnDur: 2, range: 390, spread: true },
    desc: { ko: '근거리 원뿔 화염 + 화상', en: 'Short cone flame + burn' },
  },
  chain: {
    id: 'chain', kind: 'chain', order: 3, color: '#B36BFF', glow: '#EBD4FF',
    name: { ko: '일렉트릭 체인 라이트닝', en: 'Electric Chain Lightning' },
    evoName: { ko: '썬더 볼트 체인', en: 'Thunder Bolt Chain' },
    base: { dmg: 55, cd: 0.8, chains: 3, stun: 0.4, range: 300 }, evo: { dmg: 90, cd: 0.8, chains: 6, stun: 0.8, range: 360, vuln: 0.15 },
    desc: { ko: '3연쇄 번개 + 스턴', en: '3-chain lightning + stun' },
  },
  missile: {
    id: 'missile', kind: 'missile', order: 4, color: '#FF3D57', glow: '#FFB0BD',
    name: { ko: '딸기 유도 미사일 포드', en: 'Strawberry Homing Missile' },
    evoName: { ko: '스트로베리 배럴', en: 'Strawberry Barrage' },
    base: { dmg: 40, cd: 1.1, n: 2, aoe: 90 }, evo: { dmg: 65, cd: 1.1, n: 4, aoe: 120 },
    desc: { ko: '유도 미사일 + 광역 폭발', en: 'Homing missiles + splash blast' },
  },
  saw: {
    id: 'saw', kind: 'saw', order: 5, color: '#C9D4DE', glow: '#FFE066',
    name: { ko: '회전 슬라이스 톱날 드론', en: 'Spin Slice Saw Drone' },
    evoName: { ko: '트윈 사이클론 블레이드', en: 'Twin Cyclone Blade' },
    base: { dmg: 18, tick: 0.25, radius: 180, n: 1 }, evo: { dmg: 30, tick: 0.22, radius: 240, n: 2 },
    desc: { ko: '플랫폼 주위를 선회하는 톱날', en: 'Saw blades orbiting the platform' },
  },
  jelly: {
    id: 'jelly', kind: 'jelly', order: 6, color: '#FF7BC2', glow: '#9BE8FF',
    name: { ko: '냉동 슬로우 젤리 캐논', en: 'Freeze Slow Jelly Cannon' },
    evoName: { ko: '앱솔루트 제로 젤리', en: 'Absolute Zero Jelly' },
    base: { dmg: 20, cd: 1.0, slow: 0.45, slowDur: 2.5, crack: 0.2, splash: 70 }, evo: { dmg: 35, cd: 0.9, slow: 0.65, slowDur: 2.8, crack: 0.2, freeze: 0.15, splash: 120 },
    desc: { ko: '이동 둔화 + 균열(받는 피해 +20%)', en: 'Slows + cracks target (+20% dmg)' },
  },
  // ---- hero-exclusive starting weapons (not offered by WEAPON boxes) ----
  plasma: {
    id: 'plasma', kind: 'bolt', heroOnly: true, order: 7, color: '#FFB545', glow: '#7FE9FF',
    name: { ko: '플라즈마 캐논', en: 'Plasma Cannon' },
    evoName: { ko: '메가 플라즈마 노바', en: 'Mega Plasma Nova' },
    base: { dmg: 11, rate: 0.62, speed: 1900, fan: 3 }, evo: { dmg: 20, rate: 0.4, speed: 2200, fan: 5 },
    desc: { ko: '처음부터 3갈래 플라즈마탄을 부채꼴로 발사', en: 'Fires a 3-way plasma fan from the start' },
  },
  prism: {
    id: 'prism', kind: 'laser', heroOnly: true, order: 8, color: '#35C8FF', glow: '#B8F2FF',
    name: { ko: '프리즘 레이저', en: 'Prism Laser' },
    evoName: { ko: '트리플 프리즘 레이저', en: 'Triple Prism Laser' },
    base: { dps: 52, tick: 0.5, spread: false }, evo: { dps: 88, tick: 0.5, spread: true },
    desc: { ko: '한 레인을 꿰뚫는 관통 레이저, 방패 무시', en: 'Pierces a whole lane, ignores shields' },
  },
  thunder: {
    id: 'thunder', kind: 'chain', heroOnly: true, order: 9, color: '#B36BFF', glow: '#EBD4FF',
    name: { ko: '썬더볼트', en: 'Thunderbolt' },
    evoName: { ko: '썬더 볼트 체인', en: 'Thunder Bolt Chain' },
    base: { dmg: 55, cd: 0.8, chains: 3, stun: 0.4, range: 300 }, evo: { dmg: 90, cd: 0.8, chains: 6, stun: 0.8, range: 360, vuln: 0.15 },
    desc: { ko: '3연쇄 체인 라이트닝 + 스턴', en: '3-chain lightning + stun' },
  },
};
export const WEAPON_LIST = Object.values(WEAPONS).sort((a, b) => a.order - b.order);
export const WEAPON_POOL = WEAPON_LIST.filter((w) => !w.heroOnly);

// ---------------------------------------------------------------------------
//  WAVES — 10 waves per stage (same layout, stage scales enemy HP / boss)
// ---------------------------------------------------------------------------
const waveDef = (dur, groups, gates) => ({ dur, groups, gates: gates || [] });
export const WAVES = [
  waveDef(14, [{ k: 'ant', n: 10, gap: 0.8, t: .5 }, { k: 'ladybug', n: 2, gap: 3, t: 4 }], []),
  waveDef(16, [{ k: 'ant', n: 8, gap: .8, t: 0 }, { k: 'bee', n: 4, gap: 1.6, t: 2.5 }], [{ t: 1.2, set: 'x2|weapon' }]),
  waveDef(17, [{ k: 'ladybug', n: 4, gap: 1.6, t: 0 }, { k: 'beetle', n: 1, gap: 1, t: 5 }, { k: 'mantis', n: 3, gap: 2.4, t: 2 }], [{ t: 1.0, set: 'weapon|evolve' }]),
  waveDef(17, [{ k: 'ant', n: 12, gap: .65, t: 0 }, { k: 'spider', n: 3, gap: 2.5, t: 3 }, { k: 'bee', n: 4, gap: 1.6, t: 5 }], [{ t: 1.0, set: 'evolve|x2' }]),
  waveDef(20, [{ k: 'firefly', n: 6, gap: 1.4, t: 0 }, { k: 'locust', n: 5, gap: 1.5, t: 2 }, { k: 'mantis', n: 4, gap: 2, t: 4 }], [{ t: 1.0, set: 'x2|trap' }, { t: 9.5, set: 'weapon|evolve' }]),
  waveDef(18, [{ k: 'scorpion', n: 3, gap: 2.4, t: 0 }, { k: 'beetle', n: 2, gap: 4, t: 4 }, { k: 'ladybug', n: 4, gap: 1.8, t: 1 }], [{ t: 1.0, set: 'weapon|evolve' }]),
  waveDef(17, [{ k: 'ant', n: 16, gap: .5, t: 0 }, { k: 'bee', n: 6, gap: 1.3, t: 3 }, { k: 'spider', n: 2, gap: 3, t: 2 }], [{ t: 1.0, set: 'x2|weapon' }, { t: 8.5, set: 'evolve|weapon' }]),
  waveDef(17, [{ k: 'ram', n: 1, gap: 1, t: 3 }, { k: 'mantis', n: 4, gap: 1.8, t: 0 }, { k: 'locust', n: 4, gap: 2, t: 2 }], [{ t: 1.0, set: 'evolve|trap' }]),
  waveDef(16, [{ k: 'scorpion', n: 4, gap: 2, t: 0 }, { k: 'firefly', n: 6, gap: 1.2, t: 2 }, { k: 'beetle', n: 2, gap: 4, t: 5 }], [{ t: 1.0, set: 'weapon|x2' }]),
  waveDef(999, [{ k: 'ant', n: 4, gap: 1.0, t: 2 }, { k: 'ladybug', n: 2, gap: 2, t: 3 }], [{ t: 1.0, set: 'evolve|weapon' }, { t: 14, set: 'x2|weapon' }]),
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
export const SQUAD_MAX = 12;

// ---------------------------------------------------------------------------
//  i18n
// ---------------------------------------------------------------------------
export const TEXT = {
  ko: {
    logoKo: '프루로보 : 주스 컨베이어', tagline: '벨트를 타고 오는 벌레 로봇 군단을 과일 무기로 갈아 버려라!',
    squad: 'SQUAD', selectStage: 'STAGE SELECT', upgrade: 'UPGRADE', best: 'BEST', clearedStages: 'CLEARED',
    upgradeTitle: '영구 업그레이드', upgradeNote: '주스 코인으로 업그레이드하면 모든 스테이지에 영구 적용됩니다.', close: 'CLOSE',
    paused: '일시정지', resume: 'RESUME', restart: 'RESTART', toTitle: 'TITLE',
    score: 'SCORE', waveReached: 'WAVE', coinsEarned: 'COINS', playAgain: 'PLAY AGAIN',
    victory: 'VICTORY', defeat: 'DEFEATED', stageClear: 'STAGE CLEAR', stageFail: 'CORE BROKEN', max: 'MAX', buy: 'BUY',
    wave: 'WAVE', stage: 'STAGE', boss: 'BOSS', locked: 'LOCKED',
    heroSelect: 'HERO SELECT', heroPick: '출격 로봇 선택', startWeapon: '시작 무기', passive: '패시브', hp: '코어 HP',
  },
  en: {
    logoKo: 'FRUROBO : JUICE CONVEYOR', tagline: 'Grind down the crawling bug-bot legion with fruit weapons!',
    squad: 'SQUAD', selectStage: 'STAGE SELECT', upgrade: 'UPGRADE', best: 'BEST', clearedStages: 'CLEARED',
    upgradeTitle: 'PERMANENT UPGRADES', upgradeNote: 'Upgrades bought with juice coins apply to every stage forever.', close: 'CLOSE',
    paused: 'PAUSED', resume: 'RESUME', restart: 'RESTART', toTitle: 'TITLE',
    score: 'SCORE', waveReached: 'WAVE', coinsEarned: 'COINS', playAgain: 'PLAY AGAIN',
    victory: 'VICTORY', defeat: 'DEFEATED', stageClear: 'STAGE CLEAR', stageFail: 'CORE BROKEN', max: 'MAX', buy: 'BUY',
    wave: 'WAVE', stage: 'STAGE', boss: 'BOSS', locked: 'LOCKED',
    heroSelect: 'HERO SELECT', heroPick: 'CHOOSE YOUR ROBOT', startWeapon: 'START WEAPON', passive: 'PASSIVE', hp: 'CORE HP',
  },
};
