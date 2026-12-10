// Raycast Aiming Line (1 bounce standard, 3 bounces Golden Guide) + Ghost Merge/Spark/Pocket Preview (Spec 2.8)
import { C } from '../data/constants.js';

export function castAim({ ox, oy, dx, dy, r, balls, obstacles, shooterFruit, shooterLv, maxBounces = 1, pocketRadius }) {
  const L = C.FELT.x + r;
  const R = C.FELT.x + C.FELT.w - r;
  const T = C.FELT.y + r;
  const B = C.FELT.y + C.FELT.h - r;
  const STEP = 4;
  const MAX_LEN = 1400;

  let x = ox;
  let y = oy;
  let vx = dx;
  let vy = dy;
  let left = maxBounces;
  const pts = [{ x, y }];

  for (let len = 0; len < MAX_LEN; len += STEP) {
    x += vx * STEP;
    y += vy * STEP;

    // 1. Pocket check first!
    for (const p of C.POCKETS) {
      if (Math.hypot(p.x - x, p.y - y) < pocketRadius) {
        pts.push({ x, y });
        return { pts, hit: 'pocket', pocketId: p.id, ghost: { x, y } };
      }
    }

    // 2. Wall bounce
    let bounced = false;
    if (x < L) { x = L; vx = Math.abs(vx); bounced = true; }
    else if (x > R) { x = R; vx = -Math.abs(vx); bounced = true; }
    if (y < T) { y = T; vy = Math.abs(vy); bounced = true; }
    else if (y > B) { y = B; vy = -Math.abs(vy); bounced = true; }
    if (bounced) {
      pts.push({ x, y });
      if (--left < 0) return { pts, hit: 'wall' };
    }

    // 3. Ball collision preview (with Merge / Spark indicator!)
    for (const b of balls) {
      if (b.state === 'pocketed' || b.dead) continue;
      if (Math.hypot(b.x - x, b.y - y) < r + b.r) {
        pts.push({ x, y });
        const canMerge = b.fruit === shooterFruit && b.lv === shooterLv && b.lv < 3;
        const canSpark = b.fruit !== shooterFruit;
        const nx = (b.x - x) / Math.max(1, Math.hypot(b.x - x, b.y - y));
        const ny = (b.y - y) / Math.max(1, Math.hypot(b.x - x, b.y - y));
        return {
          pts,
          hit: canMerge ? 'merge' : canSpark ? 'spark' : 'ball',
          targetBall: b,
          ghost: { x, y },
          out: { nx, ny },
        };
      }
    }

    // 4. Obstacle collision preview
    for (const o of obstacles) {
      if (o.dead) continue;
      if (Math.hypot(o.x - x, o.y - y) < r + o.r) {
        pts.push({ x, y });
        return { pts, hit: 'obs', ghost: { x, y } };
      }
    }
  }

  pts.push({ x, y });
  return { pts, hit: null };
}
