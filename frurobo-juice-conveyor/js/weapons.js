// ============================================================================
//  weapons.js — 7 weapons (base + evolved), targeting, projectiles & impacts
// ============================================================================
import { W, LANES, LANE_W, BELT_X0, BELT_X1, laneCenter, WEAPONS, OD } from './config.js';
import { clamp, rand, pick } from './engine.js';

const laneOfX = (x) => clamp(Math.floor((x - BELT_X0) / LANE_W), 0, LANES - 1);

export function resetWeapons(G) { G.saws.length = 0; for (const w of G.weapons) if (w) w.cd = 0.25; }

function unitsOf(G) { const sq = G.squad; return sq.units.length ? sq.units : [{ dx: 0, dy: 0, size: 110, flash: 0 }]; }
function muzzle(G, u) { return { x: G.squad.x + u.dx + (u.dx >= 0 ? 8 : -8), y: G.L.platY + u.dy - u.size * 0.42 }; }

function enemyList(G) {
  const list = [];
  for (const b of G.bugs) if (b.active && !b.dead) list.push(b);
  if (G.general && !G.general.dead) list.push(G.general);
  return list;
}

// most advanced enemy in the platform lane or adjacent lanes
export function pickTarget(G) {
  const pl = laneOfX(G.squad.x); let best = null, bestS = -1e9;
  for (const b of G.bugs) {
    if (!b.active || b.dead) continue;
    const ln = laneOfX(b.x); const d = Math.abs(ln - pl); if (d > 1) continue;
    let s = b.y + (d === 0 ? 220 : 0);
    if (b.stopped && b.type === 'scorpion') s = b.y - 40;
    if (s > bestS) { bestS = s; best = b; }
  }
  const g = G.general;
  if (g && !g.dead) { const d = Math.abs(laneOfX(g.x) - pl); if (d <= 1) { const s = g.y - 30 + (d === 0 ? 60 : 0); if (s > bestS) { bestS = s; best = g; } } }
  return best;
}

function nearestEnemy(G, x, y, range, exclude) {
  let best = null, bd = range;
  for (const b of G.bugs) { if (!b.active || b.dead || (exclude && exclude.has(b))) continue; const d = Math.hypot(b.x - x, b.y - y); if (d < bd) { bd = d; best = b; } }
  const g = G.general;
  if (g && !g.dead && !(exclude && exclude.has(g))) { const d = Math.hypot(g.x - x, g.y - y) - g.r * 0.5; if (d < bd) { bd = d; best = g; } }
  return best;
}

function damageTarget(G, t, dmg, opts) {
  if (t.isGeneral) G.hitGeneral(dmg, opts); else G.hitBug(t, dmg, opts);
}

// ---------------------------------------------------------------------------
//  per-frame weapon logic
// ---------------------------------------------------------------------------
export function updateWeapons(G, dt) {
  if (G.countdown > 0) return;
  const L = G.L, sq = G.squad, px = sq.x, py = L.platY; const od = G.od.active; const atk = G.atkMult();
  const slowAtk = (sq.atkSlowT > 0 ? 1 - sq.atkSlowPct : 1) * (sq.speedSlowT > 0 ? 1 - sq.speedSlowPct : 1);
  const rateK = G.cdMult() / Math.max(0.3, slowAtk);

  // ---------------- every equipped weapon (slot 0 = hero's starting weapon)
  for (let wi = 0; wi < G.weapons.length; wi++) {
    const w = G.weapons[wi]; if (!w) continue;
    const wd = WEAPONS[w.id]; if (!wd) continue;
    const evo = w.evolved; const st = evo ? wd.evo : wd.base;
    switch (wd.kind || w.id) {
      case 'bolt': {
        w.cd -= dt;
        if (w.cd <= 0) {
          const tgt = pickTarget(G);
          if (tgt) {
            w.cd = st.rate * rateK;
            const spd = st.speed * (od ? OD.bulletSpeed : 1);
            const units = unitsOf(G); const dmg = st.dmg * atk;
            const fanN = st.fan || 1;
            const fan = []; for (let k = 0; k < fanN; k++) fan.push(fanN > 1 ? (k - (fanN - 1) / 2) * (fanN >= 5 ? 0.13 : 0.17) : 0);
            for (let i = 0; i < units.length; i++) {
              const u = units[i]; const m = muzzle(G, u);
              const base = Math.atan2(tgt.y - m.y, tgt.x - m.x) + (Math.random() - 0.5) * 0.05;
              for (const off of fan) {
                const bolt = G.boltPool.find((b) => !b.active); if (!bolt) break;
                const a = base + off;
                bolt.active = true; bolt.x = m.x; bolt.y = m.y; bolt.vx = Math.cos(a) * spd; bolt.vy = Math.sin(a) * spd; bolt.life = 1.1;
                bolt.dmg = dmg; bolt.size = fanN > 1 || evo ? 9 : 7; bolt.color = od ? '#FFE066' : wd.color; bolt.glow = od ? '#FFE066' : wd.glow; bolt.speed = spd; bolt.pierce = false;
              }
              u.flash = 0.09;
            }
            G.audio.shoot();
          } else w.cd = 0.04;
        }
        break;
      }
      case 'laser': {
        const spread = !!st.spread;
        const width = (spread ? 48 : 30) * (od ? OD.rangeMult : 1);
        // tick damage
        w.cd -= dt;
        const tickInt = 0.5;
        if (w.cd <= 0) {
          w.cd = tickInt;
          const pl = laneOfX(px); const dps = st.dps * atk; const tickDmg = dps * tickInt;
          let hitAny = false;
          for (let ln = 0; ln < LANES; ln++) {
            const isMain = ln === pl; if (!isMain && !(spread && Math.abs(ln - pl) === 1)) continue;
            const value = tickDmg * (isMain ? 1 : 0.4);
            if (isMain || spread) {
              for (const b of [...G.bugs]) { if (!b.active) continue; if (laneOfX(b.x) !== ln) continue; G.hitBug(b, value, { pierce: true }); hitAny = true; }
              const g = G.general; if (g && !g.dead && (laneOfX(clamp(g.x - g.r * 0.5, BELT_X0, BELT_X1 - 1)) === ln || laneOfX(clamp(g.x + g.r * 0.5, BELT_X0, BELT_X1 - 1)) === ln || laneOfX(g.x) === ln)) { G.hitGeneral(value); hitAny = true; }
            }
          }
          if (hitAny) G.audio.laserTick();
        }
        // visual (replace the whole laser set every frame so glow layers never stack)
        const pl = laneOfX(px); const lanes = [pl]; if (spread) { if (pl > 0) lanes.push(pl - 1); if (pl < LANES - 1) lanes.push(pl + 1); }
        for (let i = G.lasers.length - 1; i >= 0; i--) if (G.lasers[i].src === 'laser') G.lasers.splice(i, 1);
        for (const ln of lanes) G.lasers.push({ src: 'laser', x: laneCenter(ln), y0: py - 70, y1: L.beltTop + 6, w: ln === pl ? width : width * 0.55, life: 0.05, color: od ? '#FFE066' : wd.color, evo, main: ln === pl });
        break;
      }
      case 'flame': {
        const range = (evo ? 390 : 300) * (od ? OD.rangeMult : 1); const halfAng = 0.44; const dps = st.dps * atk;
        const ox = px, oy = py - 60;
        for (const b of [...G.bugs]) {
          if (!b.active) continue;
          const dx = b.x - ox, dy = b.y - oy; const d = Math.hypot(dx, dy); if (dy > 20 || d > range + b.r * 0.5) continue;
          const ang = Math.abs(Math.atan2(dx, -dy)); if (ang > halfAng + b.r * 0.25 / Math.max(60, d)) continue;
          G.hitBug(b, dps * dt, { pierce: false });
          b.burnT = Math.max(b.burnT, st.burnDur); b.burnDps = Math.max(b.burnDps, st.burn * atk);
          if (evo) for (const o of G.bugs) { if (o === b || !o.active) continue; if (Math.hypot(o.x - b.x, o.y - b.y) < 150) { o.burnT = Math.max(o.burnT, st.burnDur); o.burnDps = Math.max(o.burnDps, st.burn * atk); } }
        }
        const g = G.general;
        if (g && !g.dead) { const dx = g.x - ox, dy = g.y - oy; const d = Math.hypot(dx, dy); if (dy < 40 && d < range + g.r * 0.6 && Math.abs(Math.atan2(dx, -dy)) < halfAng + 0.2) G.hitGeneral(dps * dt * 0.8); }
        for (let i = G.flames.length - 1; i >= 0; i--) if (G.flames[i].src === 'flame') G.flames.splice(i, 1);
        G.flames.push({ src: 'flame', x: ox, y0: oy, len: range, halfW: range * 0.46, life: 0.05, evo });
        w.snd = (w.snd || 0) - dt; if (w.snd <= 0) { w.snd = 0.24; G.audio.flameTick(); }
        // ember particles
        if (Math.random() < 0.5) G.P.spawn({ x: ox + rand(-60, 60), y: oy - rand(20, range * 0.8), vx: rand(-40, 40), vy: rand(-160, -60), life: 0.5, size: rand(4, 8), color: pick(['#FFE066', '#FF8A1F', '#FF4D1F']), glow: true });
        break;
      }
      case 'chain': {
        w.cd -= dt;
        if (w.cd <= 0) {
          const first = pickTarget(G);
          if (first) {
            w.cd = st.cd * rateK;
            const pts = [{ x: px, y: py - 70 }]; const hitSet = new Set(); let cur = first; const chains = st.chains;
            for (let c = 0; c < chains && cur; c++) {
              pts.push({ x: cur.x, y: cur.y });
              damageTarget(G, cur, st.dmg * atk, { pierce: false });
              if (cur.isGeneral) G.hitGeneral(0); else { cur.stunT = Math.max(cur.stunT, st.stun); if (st.vuln) { cur.vulnT = 4; cur.vulnPct = st.vuln; } }
              hitSet.add(cur); cur = nearestEnemy(G, cur.x, cur.y, st.range, hitSet);
            }
            G.lights.push({ pts, color: '#C88BFF', life: 0.28, max: 0.28, seed: Math.random() * 100 });
            G.audio.laserTick();
          } else w.cd = 0.08;
        }
        break;
      }
      case 'missile': {
        w.cd -= dt;
        if (w.cd <= 0) {
          const tgt = pickTarget(G);
          if (tgt) {
            w.cd = st.cd * rateK; const n = st.n * (od ? 2 : 1);
            for (let i = 0; i < n; i++) {
              G.missiles.push({ x: px + (i - (n - 1) / 2) * 34, y: py - 70, vx: (i - (n - 1) / 2) * 200, vy: -640, target: tgt, dmg: st.dmg * atk, aoe: st.aoe, life: 2.8, size: 21, trailT: 0, spd: 800 });
            }
            G.audio.shoot();
          } else w.cd = 0.08;
        }
        break;
      }
      case 'saw': {
        const want = st.n * (od ? 2 : 1);
        const radius = st.radius * (od ? 1.12 : 1);
        while (G.saws.length < want) { const i = G.saws.length; G.saws.push({ base: i, angle: i * Math.PI, rot: 0, tick: 0, size: evo ? 52 : 44, evolved: evo }); }
        while (G.saws.length > want) G.saws.pop();
        for (const s of G.saws) {
          s.angle += dt * 3.1; s.rot += dt * 22;
          s.x = px + Math.cos(s.angle) * radius; s.y = py - 56 + Math.sin(s.angle) * radius * 0.62;
          s.tick -= dt;
          if (s.tick <= 0) {
            s.tick = st.tick * (od ? 0.85 : 1); let hit = false;
            for (const b of [...G.bugs]) { if (!b.active) continue; if (Math.hypot(b.x - s.x, b.y - s.y) < b.r * 0.8 + s.size * 0.72) { G.hitBug(b, st.dmg * atk, { pierce: false }); hit = true; } }
            const g = G.general; if (g && !g.dead && Math.hypot(g.x - s.x, g.y - s.y) < g.r * 0.75 + s.size * 0.6) { G.hitGeneral(st.dmg * atk); hit = true; }
            if (hit) { G.P.burst(s.x, s.y, 4, { color: ['#FFFFFF', '#FFE066', '#C9D4DE'], speed: 320, size: 5, life: 0.22, glow: true, type: 'spark' }); }
          }
        }
        break;
      }
      case 'jelly': {
        w.cd -= dt;
        if (w.cd <= 0) {
          const tgt = pickTarget(G);
          if (tgt) {
            w.cd = st.cd * rateK; const d = Math.hypot(tgt.x - px, tgt.y - (py - 70)) || 1; const spd = 1050;
            G.jellies.push({ x: px, y: py - 70, tx: tgt.x, ty: tgt.y, vx: (tgt.x - px) / d * spd, vy: (tgt.y - (py - 70)) / d * spd, dmg: st.dmg * atk, slow: st.slow, slowDur: st.slowDur, crack: st.crack, freeze: st.freeze || 0, splash: st.splash, size: 24, seed: Math.random() * 10, life: 1.2, evo });
            G.audio.shoot();
          } else w.cd = 0.08;
        }
        break;
      }
    }
  }
}

// ---------------------------------------------------------------------------
//  projectile simulation
// ---------------------------------------------------------------------------
export function updateProjectiles(G, dt) {
  const L = G.L, sq = G.squad;
  // ---- blaster bolts
  const bolts = G.boltPool;
  for (let i = 0; i < bolts.length; i++) {
    const b = bolts[i]; if (!b.active) continue;
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.life <= 0 || b.y < L.beltTop - 120 || b.x < 90 || b.x > 990) { b.active = false; continue; }
    let hit = false;
    for (const e of G.bugs) {
      if (!e.active || e.dead) continue;
      if (Math.abs(b.x - e.x) < e.r * 0.82 + b.size && Math.abs(b.y - e.y) < e.r * 0.9 + b.size) {
        G.hitBug(e, b.dmg, { pierce: false }); b.active = false; hit = true;
        G.P.burst(b.x, b.y, 3, { color: [b.glow, '#FFFFFF', '#FFE066'], speed: 260, size: 5, life: 0.2, glow: true, type: 'spark' });
        break;
      }
    }
    if (hit) continue;
    const g = G.general;
    if (g && !g.dead && Math.hypot(b.x - g.x, (b.y - g.y) * 1.1) < g.r * 0.62 + b.size) {
      G.hitGeneral(b.dmg, {}); b.active = false;
      G.P.burst(b.x, b.y, 3, { color: [b.glow, '#FFFFFF'], speed: 260, size: 5, life: 0.2, glow: true, type: 'spark' });
    }
  }
  // ---- enemy shots
  for (let i = G.eShots.length - 1; i >= 0; i--) {
    const e = G.eShots[i]; e.x += e.vx * dt; e.y += e.vy * dt; e.life -= dt;
    let dead = e.life <= 0 || e.x < 60 || e.x > W - 60;
    if (e.kind === 'sting') {
      if (e.y >= L.platY - 54 && Math.abs(e.x - sq.x) < 170) {
        sq.atkSlowT = Math.max(sq.atkSlowT, G.debuffDur(3)); sq.atkSlowPct = Math.max(sq.atkSlowPct, 0.10); dead = true;
        G.P.text(sq.x, L.platY - 136, 'STUNG! ATK -10%', { color: '#FFE066', size: 32, life: 0.9 });
        G.P.burst(e.x, e.y, 6, { color: ['#FFE066', '#FFB02E'], speed: 240, size: 5, life: 0.3, glow: true });
        G.audio.hit();
      } else if (e.y >= L.platY + 70) dead = true;
    } else if (e.kind === 'acid') {
      if (e.y >= L.coreTop + 26) {
        dead = true; G.P.burst(e.x, L.coreTop + 30, 12, { color: ['#B6FF5E', '#6BFF3D', '#FFFFFF'], speed: 360, size: 7, life: 0.5, glow: true });
        G.P.ring(e.x, L.coreTop + 30, '#B6FF5E', 100, 0.3, 5);
        G.damageCore(e.dmg);
      }
    } else if (e.kind === 'orb') {
      if (e.y >= L.coreTop + 26) { dead = true; G.P.burst(e.x, L.coreTop + 30, 14, { color: [e.color || '#FF6BD0', '#FFFFFF'], speed: 380, size: 8, life: 0.5, glow: true }); G.P.ring(e.x, L.coreTop + 30, e.color || '#FF6BD0', 130, 0.35, 6); G.damageCore(e.dmg); }
    }
    if (dead) G.eShots.splice(i, 1);
  }
  // ---- homing missiles
  for (let i = G.missiles.length - 1; i >= 0; i--) {
    const m = G.missiles[i]; m.life -= dt;
    let tgt = m.target;
    if (!tgt || tgt.dead || (!tgt.isGeneral && !tgt.active)) { tgt = m.target = nearestEnemy(G, m.x, m.y, 2400, null); }
    const curA = Math.atan2(m.vy, m.vx);
    if (tgt) {
      const des = Math.atan2(tgt.y - m.y, tgt.x - m.x); let da = des - curA; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
      const na = curA + clamp(da, -7 * dt, 7 * dt);
      m.vx = Math.cos(na) * m.spd; m.vy = Math.sin(na) * m.spd;
    }
    m.x += m.vx * dt; m.y += m.vy * dt;
    // smoke + ember trail
    m.trailT -= dt;
    if (m.trailT <= 0) {
      m.trailT = 0.022;
      G.P.spawn({ x: m.x + rand(-5, 5), y: m.y + rand(-5, 5), vx: rand(-25, 25), vy: rand(10, 60), life: 0.42, size: rand(4, 8), color: 'rgba(225,235,245,0.42)', add: false, grow: 22, drag: 0.94 });
      if (Math.random() < 0.5) G.P.spawn({ x: m.x, y: m.y, vx: rand(-60, 60), vy: rand(20, 120), life: 0.3, size: rand(3, 6), color: '#FFB02E', glow: true });
    }
    let boom = m.life <= 0 || m.y < L.beltTop - 90;
    if (tgt && Math.hypot(tgt.x - m.x, tgt.y - m.y) < (tgt.isGeneral ? tgt.r * 0.6 : tgt.r * 0.8) + 14) boom = true;
    if (boom) {
      const bx = m.x, by = Math.max(m.y, L.beltTop);
      const aoe = m.aoe;
      for (const b of [...G.bugs]) { if (!b.active) continue; const d = Math.hypot(b.x - bx, b.y - by); if (d < aoe + b.r * 0.5) G.hitBug(b, m.dmg * (d < aoe * 0.5 ? 1 : 0.65), { pierce: false }); }
      const g = G.general; if (g && !g.dead && Math.hypot(g.x - bx, g.y - by) < aoe + g.r * 0.5) G.hitGeneral(m.dmg);
      G.P.burst(bx, by, 16, { color: ['#FFE066', '#FF8A1F', '#FF3D57', '#FFFFFF'], speed: 460, size: 8, life: 0.5, glow: true });
      G.P.burst(bx, by, 6, { color: 'rgba(200,210,220,0.6)', speed: 160, size: 14, life: 0.6, add: false, grow: 40 });
      G.P.ring(bx, by, '#FFB545', aoe * 2, 0.3, 7);
      G.audio.pop(0.85); G.addShake(5);
      G.missiles.splice(i, 1);
    }
  }
  // ---- jelly blobs
  for (let i = G.jellies.length - 1; i >= 0; i--) {
    const j = G.jellies[i]; j.x += j.vx * dt; j.y += j.vy * dt; j.life -= dt;
    if (Math.random() < 0.4) G.P.spawn({ x: j.x, y: j.y, vx: rand(-30, 30), vy: rand(-20, 40), life: 0.3, size: rand(4, 8), color: pick(['#9BE8FF', '#FF9AD2', '#FFFFFF']), glow: true });
    if (Math.hypot(j.tx - j.x, j.ty - j.y) < 40 || j.life <= 0 || j.y < L.beltTop - 60) {
      const bx = j.x, by = j.y;
      const victims = [...G.bugs].filter((b) => b.active && Math.hypot(b.x - bx, b.y - by) < j.splash + b.r * 0.5);
      victims.sort((a, b) => Math.hypot(a.x - bx, a.y - by) - Math.hypot(b.x - bx, b.y - by));
      victims.forEach((b, idx) => {
        G.hitBug(b, j.dmg * (idx === 0 ? 1 : 0.65), { pierce: false });
        if (!b.active) return;
        b.slowT = Math.max(b.slowT, j.slowDur); b.slowPct = Math.max(b.slowPct, j.slow); b.crackT = 5;
        if (j.freeze && Math.random() < j.freeze) { b.freezeT = Math.max(b.freezeT, 1.5); G.P.text(b.x, b.y - b.r, 'FROZEN!', { color: '#BFF3FF', size: 26, life: 0.7 }); }
      });
      const g = G.general; if (g && !g.dead && Math.hypot(g.x - bx, g.y - by) < j.splash + g.r * 0.5) { G.hitGeneral(j.dmg); g.slowT = Math.max(g.slowT, j.slowDur); g.slowPct = Math.max(g.slowPct, j.slow * 0.5); g.crackT = 5; }
      G.P.burst(bx, by, 16, { color: ['#9BE8FF', '#FF9AD2', '#FFFFFF', '#6ED6FF'], speed: 380, size: 8, life: 0.55, glow: true });
      G.P.ring(bx, by, '#9BE8FF', j.splash * 2, 0.3, 6);
      G.audio.pop(1.25);
      G.jellies.splice(i, 1);
    }
  }
}
