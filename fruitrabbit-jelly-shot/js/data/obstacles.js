// 5 Board Obstacles & 7 Placement Templates (Spec 3.5 & Appendix A-5)
export const OBSTACLES = {
  seed:   { id: 'seed',   ko: '씨앗돌',   en: 'Seed Rock',    r: 26, hp: 1,        rest: 0.70, breakV: 500, coin: 20, mix: 6, img: 'assets/board/obs_seed.webp' },
  ice:    { id: 'ice',    ko: '얼음큐브', en: 'Ice Cube',     r: 30, hp: 2,        rest: 0.90, breakV: 700, coin: 30, mix: 6, img: 'assets/board/obs_ice.webp', crackImg: 'assets/board/obs_ice_crack.webp', slipSec: 3, slipMul: 0.35 },
  pest:   { id: 'pest',   ko: '해충블록', en: 'Pest Block',   r: 24, hp: 1,        rest: 0.50, breakV: 300, coin: 25, mix: 6, img: 'assets/board/obs_gum.webp', patrolV: 40 },
  gum:    { id: 'gum',    ko: '껌딱지',   en: 'Sticky Gum',   r: 30, hp: Infinity, rest: 0.15, slowMul: 0.5,                img: 'assets/board/obs_gum.webp' },
  bumper: { id: 'bumper', ko: '젤리범퍼', en: 'Jelly Bumper', r: 32, hp: Infinity, rest: 1.35, combo: 1, mix: 2,            img: 'assets/board/obs_bumper.webp' },
};

// Exact coordinates in 720x1280 design space (Spec 3.5)
export const OBS_TEMPLATES = [
  // 0: Empty board
  [],
  // 1: Center Seed
  [{ type: 'seed', x: 360, y: 730 }],
  // 2: Ice Triangle
  [
    { type: 'ice', x: 250, y: 640 },
    { type: 'ice', x: 470, y: 640 },
    { type: 'ice', x: 360, y: 830 },
  ],
  // 3: Pest Outpost
  [
    { type: 'pest', x: 220, y: 600, x1: 220, y1: 600, x2: 520, y2: 600 },
    { type: 'gum',  x: 360, y: 780 },
    { type: 'seed', x: 250, y: 920 },
    { type: 'seed', x: 470, y: 920 },
  ],
  // 4: Bumper Gate
  [
    { type: 'bumper', x: 360, y: 700 },
    { type: 'gum',    x: 240, y: 700 },
    { type: 'gum',    x: 480, y: 700 },
    { type: 'ice',    x: 360, y: 560 },
    { type: 'ice',    x: 360, y: 860 },
  ],
  // 5: Sealed Chamber
  [
    { type: 'seed', x: 200, y: 600 },
    { type: 'seed', x: 520, y: 600 },
    { type: 'seed', x: 360, y: 950 },
    { type: 'ice',  x: 360, y: 760 },
    { type: 'pest', x: 230, y: 880, x1: 230, y1: 880, x2: 490, y2: 880 },
    { type: 'gum',  x: 200, y: 760 },
    { type: 'gum',  x: 520, y: 760 },
  ],
  // 6: Fortress
  [
    { type: 'bumper', x: 300, y: 600 },
    { type: 'bumper', x: 420, y: 600 },
    { type: 'ice',    x: 360, y: 740 },
    { type: 'pest',   x: 200, y: 900, x1: 200, y1: 900, x2: 520, y2: 900 },
    { type: 'seed',   x: 250, y: 1010 },
    { type: 'seed',   x: 470, y: 1010 },
    { type: 'gum',    x: 360, y: 520 },
  ],
];
