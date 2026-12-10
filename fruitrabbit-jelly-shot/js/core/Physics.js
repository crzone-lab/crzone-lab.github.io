// 120Hz Substep Jelly Billiard Physics, Squash & Stretch, 5 Families & 5 Obstacles (Spec 2.4~2.10, 4.1)
import { C } from '../data/constants.js';
import { FAMILIES } from '../data/families.js';

export function stepPhysics(engine, dt) {
  const s = engine.state;
  const speedScale = s.turbo ? 2.5 : 1.0;
  const simDt = Math.min(dt, 0.05) * speedScale;
  s.physAcc += simDt;

  let steps = 0;
  while (s.physAcc >= C.SUBSTEP && steps < 4) {
    substep(engine, C.SUBSTEP);
    s.physAcc -= C.SUBSTEP;
    steps++;
  }
  if (steps === 4) s.physAcc = 0; // Anti-spiral-of-death guard
}

function substep(engine, dt) {
  const s = engine.state;
  const now = s.simTime;
  s.simTime += dt;

  // Update patrolling obstacles (pest) & ice puddles
  for (const o of s.obstacles) {
    if (o.dead) continue;
    if (o.type === 'pest' && o.x2 > o.x1) {
      o.x += o.dir * 40 * dt;
      if (o.x >= o.x2) { o.x = o.x2; o.dir = -1; }
      else if (o.x <= o.x1) { o.x = o.x1; o.dir = 1; }
    }
  }
  for (let i = s.puddles.length - 1; i >= 0; i--) {
    s.puddles[i].life -= dt;
    if (s.puddles[i].life <= 0) s.puddles.splice(i, 1);
  }

  const restWall = engine.getRestWall();
  const pocketR = engine.getPocketRadius();

  // 1. Move balls, apply family forces (B curve, E magnet), deceleration & pockets
  for (const b of s.balls) {
    if (b.dead || b.state === 'pocketed') continue;

    // Squash spring decay
    if (b.squash) {
      b.squash.t += dt;
      if (b.squash.t > 0.25) b.squash = null;
    }

    const sp = Math.hypot(b.vx, b.vy);
    if (sp < C.STOP_V) {
      b.vx = 0; b.vy = 0;
      b.stoppedFor += dt;
      continue;
    }
    b.stoppedFor = 0;

    // Family B (Curve Spin) & Family E (Magnet Pull) while moving
    const fam = FAMILIES[b.family];
    if (fam?.spin && b.spin) {
      const px = -b.vy / sp;
      const py = b.vx / sp;
      b.vx += px * b.spin * 240 * dt;
      b.vy += py * b.spin * 240 * dt;
      b.spin *= Math.exp(-1.1 * dt);
    }
    if (fam?.pull) {
      const magRange = fam.range * (1 + (engine.recipeEffects().magnetR || 0));
      for (const o of s.balls) {
        if (o.uid === b.uid || o.dead || o.state === 'pocketed') continue;
        const dx = b.x - o.x;
        const dy = b.y - o.y;
        const d = Math.hypot(dx, dy);
        if (d > 4 && d < magRange) {
          const a = fam.pull * (1 - d / magRange);
          o.vx += (dx / d) * a * dt;
          o.vy += (dy / d) * a * dt;
        }
      }
    }

    // Ice puddle slip reduces friction!
    let slipMul = 1.0;
    for (const p of s.puddles) {
      if (Math.hypot(b.x - p.x, b.y - p.y) < p.r) { slipMul = 0.35; break; }
    }

    const decel = (C.DECEL * slipMul) + C.DAMP * sp;
    const ns = Math.max(0, sp - decel * dt);
    const k = ns / sp;
    b.vx *= k;
    b.vy *= k;
    b.x += b.vx * dt;
    b.y += b.vy * dt;

    // 2. Pocket capture BEFORE wall bounce! (Spec 2.9)
    const famPocketBonus = fam?.pocketBonus || 0;
    const catchR = pocketR + famPocketBonus - b.r * 0.15;
    let pocketed = false;
    for (const p of C.POCKETS) {
      if (Math.hypot(b.x - p.x, b.y - p.y) < catchR) {
        b.state = 'pocketed';
        b.vx = 0; b.vy = 0;
        engine.onBallPocketed(b, p);
        pocketed = true;
        break;
      }
    }
    if (pocketed) continue;

    // 3. Cushion wall bounce
    const L = C.FELT.x + b.r;
    const R = C.FELT.x + C.FELT.w - b.r;
    const T = C.FELT.y + b.r;
    const B = C.FELT.y + C.FELT.h - b.r;
    let hitWall = false;
    let wallN = null;

    if (b.x < L)      { b.x = L; b.vx = Math.abs(b.vx) * restWall; b.vy *= 0.98; hitWall = true; wallN = { nx: 1, ny: 0, vn: Math.abs(b.vx) }; }
    else if (b.x > R) { b.x = R; b.vx = -Math.abs(b.vx) * restWall; b.vy *= 0.98; hitWall = true; wallN = { nx: -1, ny: 0, vn: Math.abs(b.vx) }; }
    if (b.y < T)      { b.y = T; b.vy = Math.abs(b.vy) * restWall; b.vx *= 0.98; hitWall = true; wallN = { nx: 0, ny: 1, vn: Math.abs(b.vy) }; }
    else if (b.y > B) { b.y = B; b.vy = -Math.abs(b.vy) * restWall; b.vx *= 0.98; hitWall = true; wallN = { nx: 0, ny: -1, vn: Math.abs(b.vy) }; }

    if (hitWall && wallN) {
      b.bounces = (b.bounces || 0) + 1;
      // Family B slight angle bend on cushion bounce
      if (fam?.spin) {
        const ang = (b.spin >= 0 ? 1 : -1) * (3 * Math.PI) / 180;
        const cvx = b.vx * Math.cos(ang) - b.vy * Math.sin(ang);
        const cvy = b.vx * Math.sin(ang) + b.vy * Math.cos(ang);
        b.vx = cvx; b.vy = cvy;
      }
      const dwall = Math.min(0.32, (wallN.vn * b.m) / 5200);
      if (dwall > 0.04) b.squash = { d0: dwall, ang: Math.atan2(wallN.ny, wallN.nx), t: 0 };
      if (wallN.vn > 320) engine.onCushionHit?.(b, wallN.nx, wallN.ny, wallN.vn);
      if (wallN.vn > 90) engine.sfx.cushion(Math.min(1, wallN.vn / 1500));
    }

    // 4. Obstacle collisions
    for (const o of s.obstacles) {
      if (o.dead) continue;
      const dx = b.x - o.x;
      const dy = b.y - o.y;
      const dist = Math.hypot(dx, dy);
      const minD = b.r + o.r;
      if (dist > 0 && dist < minD) {
        const nx = dx / dist;
        const ny = dy / dist;
        b.x = o.x + nx * minD;
        b.y = o.y + ny * minD;

        const vn = b.vx * nx + b.vy * ny;
        if (vn < 0) {
          const rest = o.rest;
          const imp = -(1 + rest) * vn;
          b.vx += imp * nx;
          b.vy += imp * ny;
          if (o.slowMul) { b.vx *= o.slowMul; b.vy *= o.slowMul; }
          const impactSpeed = Math.abs(vn);
          engine.onBallHitObstacle(b, o, impactSpeed);
        }
      }
    }
  }

  // 5. Ball-to-Ball 2D Elastic Collisions + Merge + Juice Spark (2 passes for stability)
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < s.balls.length; i++) {
      const a = s.balls[i];
      if (a.dead || a.state === 'pocketed') continue;
      for (let j = i + 1; j < s.balls.length; j++) {
        const b = s.balls[j];
        if (b.dead || b.state === 'pocketed') continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy);
        const minD = a.r + b.r;
        if (dist === 0 || dist >= minD) continue;

        const nx = dx / dist;
        const ny = dy / dist;
        const rvx = b.vx - a.vx;
        const rvy = b.vy - a.vy;
        const vn = rvx * nx + rvy * ny;

        // Overlap positional correction
        const overlap = minD - dist;
        const invA = 1 / a.m;
        const invB = 1 / b.m;
        const corr = (overlap * 0.8) / (invA + invB);
        a.x -= nx * corr * invA;
        a.y -= ny * corr * invA;
        b.x += nx * corr * invB;
        b.y += ny * corr * invB;

        if (vn >= 0) continue;

        // Check Merge FIRST! (Spec 3.1)
        const e = C.REST_BALL * ((FAMILIES[a.family]?.restMul || 1) + (FAMILIES[b.family]?.restMul || 1)) * 0.5;
        const imp = -(1 + e) * vn / (invA + invB);

        if (a.fruit === b.fruit && a.lv === b.lv && now > a.mergeLock && now > b.mergeLock && Math.abs(imp) >= C.MERGE_J) {
          if (a.lv < 3) {
            engine.onBallsMerged(a, b, nx, ny);
            continue;
          } else {
            // Lv3 + Lv3 One-Shot Blend!
            engine.onOneShotBlend(a, b);
            continue;
          }
        }

        // Elastic velocity impulse
        a.vx -= imp * invA * nx;
        a.vy -= imp * invA * ny;
        b.vx += imp * invB * nx;
        b.vy += imp * invB * ny;

        // Family A Knockback bonus
        const knockBonus = 1 + (engine.recipeEffects().knock || 0);
        if (a.family === 'A') {
          const kA = (FAMILIES.A.knock * knockBonus) / b.m;
          b.vx += nx * kA; b.vy += ny * kA;
        }
        if (b.family === 'A') {
          const kB = (FAMILIES.A.knock * knockBonus) / a.m;
          a.vx -= nx * kB; a.vy -= ny * kB;
        }

        // Squash & Stretch on impact
        const d0 = Math.min(0.40, Math.abs(imp) / (((a.m * b.m) / (a.m + b.m)) * 3800));
        if (d0 > 0.03) {
          a.squash = { d0, ang: Math.atan2(ny, nx), t: 0 };
          b.squash = { d0, ang: Math.atan2(-ny, -nx), t: 0 };
        }

        const relSpeed = Math.abs(vn);
        if (relSpeed > 60) engine.sfx.bump(Math.min(1, relSpeed / 1200));

        // Family C Split Burst
        if (relSpeed >= 700) {
          if (a.family === 'C' && !a.isShard && now > a.splitLock) engine.onSplitBall(a, nx, ny);
          if (b.family === 'C' && !b.isShard && now > b.splitLock) engine.onSplitBall(b, -nx, -ny);
        }

        // Juice Spark (Different fruits at high speed!)
        if (a.fruit !== b.fruit) {
          const threshold = (a.family === 'D' || b.family === 'D') ? 160 : C.SPARK_V;
          if (relSpeed >= threshold) {
            engine.onJuiceSpark(a, b, (a.x + b.x) / 2, (a.y + b.y) / 2, relSpeed);
          }
        }
      }
    }
  }
}
