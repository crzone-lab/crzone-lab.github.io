// 5 Physical Jelly Families (Spec 4.1)
export const FAMILIES = {
  A: {
    id: 'A',
    ko: '묵직 넉백형',
    en: 'Heavy Knock',
    descKo: '무겁게 밀어낸다! 맞은 공에 추가 임펄스 +35',
    descEn: 'Heavy hitter! Adds +35 knockback impulse on hit',
    massMul: 1.35,
    restMul: 0.88,
    speedMul: 0.92,
    knock: 35,
    color: '#F26D6D',
  },
  B: {
    id: 'B',
    ko: '커브 반사형',
    en: 'Curve Spin',
    descKo: '휘어져 들어간다! 발사 후 좌우 커브 + 벽 반사각 변형',
    descEn: 'Curved sniper! Swerves in flight & bends off cushions',
    massMul: 0.95,
    restMul: 0.97,
    speedMul: 1.00,
    spin: 240,
    color: '#8B6BD9',
  },
  C: {
    id: 'C',
    ko: '분열 다탄두형',
    en: 'Split Burst',
    descKo: '고속 충돌 시 젤리 조각 2개로 분열!',
    descEn: 'Splits into 2 mini jelly shards on high-speed impact!',
    massMul: 0.90,
    restMul: 0.94,
    speedMul: 1.02,
    splitV: 700,
    color: '#9CCB3B',
  },
  D: {
    id: 'D',
    ko: '산성 충격파형',
    en: 'Acid Shock',
    descKo: '과즙 스파크 문턱 160 · 폭발 반경 ×1.25 · 장애물 피해 ×2!',
    descEn: 'Easy Spark (160) · ×1.25 range · ×2 obstacle damage!',
    massMul: 1.00,
    restMul: 0.93,
    speedMul: 1.00,
    sparkV: 160,
    sparkR: 1.25,
    dmg: 2,
    color: '#F7D046',
  },
  E: {
    id: 'E',
    ko: '자석 흡인형',
    en: 'Magnet Pull',
    descKo: '주변 공을 끌어당기고 포켓 판정 반경 +8!',
    descEn: 'Pulls nearby jellies inward & +8 pocket catch radius!',
    massMul: 1.00,
    restMul: 0.93,
    speedMul: 0.98,
    pull: 70,
    range: 220,
    pocketBonus: 8,
    color: '#5AA9D6',
  },
};

export function mixHex(hexA, hexB, t = 0.5) {
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(((a >> 16) & 255) * (1 - t) + ((b >> 16) & 255) * t);
  const g = Math.round(((a >> 8) & 255) * (1 - t) + ((b >> 8) & 255) * t);
  const bl = Math.round((a & 255) * (1 - t) + (b & 255) * t);
  return `rgb(${r},${g},${bl})`;
}

export function sparkColor(famA, famB) {
  return mixHex(FAMILIES[famA]?.color || '#FFF', FAMILIES[famB]?.color || '#FFF', 0.5);
}
