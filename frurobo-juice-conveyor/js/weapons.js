// ============================================================================
//  weapons.js — ELITE SQUAD weapons (v2.5)
//   · every squad robot fires its OWN signature weapon from its own muzzle
//   · up to 2 support weapons (WEAPON / MISSILE gates) fire from the leader
//   · kinds: bolt (incl. void AOE) · rapid · laser · flame · chain · missile · saw · jelly
// ============================================================================
import { W, LANES, LANE_W, BELT_X0, BELT_X1, laneCenter, WEAPONS, OD } from './config.js';
import { clamp, rand, pick } from './engine.js';

const laneOfX = (x) => clamp(Math.floor((x - BELT_X0) / LANE_W), 0, LANES - 1);
const LV2_DMG = 1.3;    // Lv2 (not evolved yet): damage ×1.3
const LV2_CD = 0.82;    // Lv2 (not evolved yet): interval ×0.82

export function resetWeapons(G) {
  G.saws.length = 0;
  for (const w of G.allWeapons()) w.cd = 0.25;
}

function muzzle(G, u) {
  const s = (u && u.size) || 120;
  return { x: G.squad.x + ((u && u.dx) || 0) + (((u && u.dx) || 0) >= 0 ? 8 : -8), y: G.L.platY + ((u && u.dy) || 0) - s * 0.42 };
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

function addBolt(G, x, y, vx, vy, dmg, size, color, glow, speed, life = 1.1, aoe = 0) {
  let bolt = null;
  const pool = G.boltPool;
  for (let i = 0; i < pool.length; i++) if (!pool[i].active) { bolt = pool[i]; break; }
  if (!bolt) return null;
  bolt.active = true; bolt.x = x; bolt.y = y; bolt.vx = vx; bolt.vy = vy; bolt.life = life;
  bolt.dmg = dmg; bolt.size = size; bolt.color = color; bolt.glow = glow; bolt.speed = speed; bolt.aoe = aoe || 0;
  return bolt;
}

// ---------------------------------------------------------------------------
//  one weapon slot (a squad member OR a support weapon) firing this frame
// ---------------------------------------------------------------------------
function fireSlot(G, w, dt, u, rateK) {
  const L = G.L, sq = G.squad, py = L.platY; const od = G.od.active; const atk = G.atkMult();
  const wd = WEAPONS[w.id]; if (!wd) return;
  const evo = !!w.evolved; const st = evo ? wd.evo : wd.base;
  const lvK = (!evo && w.level >= 2) ? LV2_DMG : 1;
  const rateLv = (!evo && w.level >= 2) ? LV2_CD : 1;
  const dmgMul = atk * lvK;
  const srcId = `${wd.kind || w.id}:${w.uid}`;
  const m = muzzle(G, u);
  const ux = sq.x + (u.dx || 0);

  switch (wd.kind || w.id) {
    case 'bolt': {
      w.cd -= dt;
      if (w.cd <= 0) {
        const tgt = pickTarget(G);
        if (tgt) {
          w.cd = st.rate * rateLv * rateK;
          const spd = st.speed * (od ? OD.bulletSpeed : 1);
          const dmg = st.dmg * dmgMul;
          const fanN = st.fan || 1;
          const fan = []; for (let k = 0; k < fanN; k++) fan.push(fanN > 1 ? (k - (fanN - 1) / 2) * (fanN >= 5 ? 0.13 : 0.17) : 0);
          const base = Math.atan2(tgt.y - m.y, tgt.x - m.x) + (Math.random() - 0.5) * 0.05;
          const aoe = st.aoe || 0;
          for (const off of fan) {
            const a = base + off;
            addBolt(G, m.x, m.y, Math.cos(a) * spd, Math.sin(a) * spd, dmg, aoe ? 13 : (fanN > 1 || evo ? 9 : 7), od ? '#FFE066' : wd.color, od ? '#FFE066' : wd.glow, spd, 1.1, aoe);
          }
          w.flash = 0.09;
          G.audio.shoot();
        } else w.cd = 0.04;
      }
      break;
    }
    case 'rapid': {
      w.cd -= dt;
      if (w.cd <= 0) {
        const tgt = pickTarget(G);
        if (tgt) {
          w.cd = st.rate * rateLv * rateK;
          const spd = st.speed * (od ? OD.bulletSpeed : 1);
          const n = st.n || 1;
          for (let k = 0; k < n; k++) {
            const jx = m.x + (n > 1 ? (k - (n - 1) / 2) * 16 : 0);
            const a = Math.atan2(tgt.y - m.y, tgt.x - jx) + rand(-1, 1) * (st.spread || 0.05);
            addBolt(G, jx, m.y + rand(-4, 4), Math.cos(a) * spd, Math.sin(a) * spd, st.dmg * dmgMul, 5, od ? '#FFE066' : wd.color, od ? '#FFF6C0' : wd.glow, spd, 0.95);
            // ejected brass casing
            G.P.spawn({ x: jx, y: m.y - 4, vx: rand(-150, 150) - Math.cos(a) * 70, vy: rand(-170, -40), life: 0.55, size: 4, color: '#FFC53D', type: 'casing', add: false, grav: 1500, vr: rand(-18, 18) });
          }
          w.flash = 0.06;
          G.audio.shoot();
        } else w.cd = 0.03;
      }
      break;
    }
    case 'laser': {
      const spread = !!st.spread;
      const width = (spread ? 48 : 30) * (od ? OD.rangeMult : 1);
      w.cd -= dt;
      const tickInt = 0.5;
      const pl = laneOfX(clamp(ux, BELT_X0, BELT_X1 - 1));
      if (w.cd <= 0) {
        w.cd = tickInt * rateK;
        const dps = st.dps * dmgMul; const tickDmg = dps * tickInt;
        let hitAny = false;
        for (let ln = 0; ln < LANES; ln++) {
          const isMain = ln === pl; if (!isMain && !(spread && Math.abs(ln - pl) === 1)) continue;
          const value = tickDmg * (isMain ? 1 : 0.4);
          for (const b of [...G.bugs]) { if (!b.active) continue; if (laneOfX(b.x) !== ln) continue; G.hitBug(b, value, { pierce: true }); hitAny = true; }
          const g = G.general; if (g && !g.dead && (laneOfX(clamp(g.x - g.r * 0.5, BELT_X0, BELT_X1 - 1)) === ln || laneOfX(clamp(g.x + g.r * 0.5, BELT_X0, BELT_X1 - 1)) === ln || laneOfX(g.x) === ln)) { G.hitGeneral(value); hitAny = true; }
        }
        if (hitAny) G.audio.laserTick();
      }
      // visual (insert this slot's beams at the front so they draw cleanly)
      const lanes = [pl]; if (spread) { if (pl > 0) lanes.push(pl - 1); if (pl < LANES - 1) lanes.push(pl + 1); }
      for (let i = G.lasers.length - 1; i >= 0; i--) if (G.lasers[i].src === srcId) G.lasers.splice(i, 1);
      for (const ln of lanes) G.lasers.push({ src: srcId, x: laneCenter(ln), y0: py + (u.dy || 0) - 70 * ((u.size || 120) / 120), y1: L.beltTop + 6, w: ln === pl ? width : width * 0.55, life: 0.05, color: od ? '#FFE066' : wd.color, evo, main: ln === pl });
      break;
    }
    case 'flame': {
      const range = (st.range || 300) * (od ? OD.rangeMult : 1); const halfAng = 0.44; const dps = st.dps * dmgMul;
      const ox = ux, oy = py + (u.dy || 0) - (u.size || 120) * 0.42;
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
      for (let i = G.flames.length - 1; i >= 0; i--) if (G.flames[i].src === srcId) G.flames.splice(i, 1);
      G.flames.push({ src: srcId, x: ox, y0: oy, len: range, halfW: range * 0.46, life: 0.05, evo, tint: wd.tint || (w.id === 'flame' ? 'strawberry' : 'fire') });
      w.snd = (w.snd || 0) - dt; if (w.snd <= 0) { w.snd = 0.24; G.audio.flameTick(); }
      if (Math.random() < 0.5) G.P.spawn({ x: ox + rand(-60, 60), y: oy - rand(20, range * 0.8), vx: rand(-40, 40), vy: rand(-160, -60), life: 0.5, size: rand(4, 8), color: wd.tint === 'dragon' ? pick(['#FF9AD2', '#FF4D6D', '#FFE066']) : pick(['#FFE066', '#FF8A1F', '#FF4D1F']), glow: true });
      break;
    }
    case 'chain': {
      w.cd -= dt;
      if (w.cd <= 0) {
        const first = pickTarget(G);
        if (first) {
          w.cd = st.cd * rateLv * rateK;
          const pts = [{ x: m.x, y: m.y }]; const hitSet = new Set(); let cur = first; const chains = st.chains;
          for (let c = 0; c < chains && cur; c++) {
            pts.push({ x: cur.x, y: cur.y });
            damageTarget(G, cur, st.dmg * dmgMul, { canCrit: true });
            if (!cur.isGeneral) { cur.stunT = Math.max(cur.stunT, st.stun); if (st.vuln) { cur.vulnT = 4; cur.vulnPct = st.vuln; } }
            hitSet.add(cur); cur = nearestEnemy(G, cur.x, cur.y, st.range, hitSet);
          }
          G.lights.push({ pts, color: '#C88BFF', life: 0.28, max: 0.28, seed: Math.random() * 100 });
          w.flash = 0.1;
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
          w.cd = st.cd * rateLv * rateK; const n = st.n * (od ? 2 : 1);
          for (let i = 0; i < n; i++) {
            G.missiles.push({ x: m.x + (i - (n - 1) / 2) * 34, y: m.y, vx: (i - (n - 1) / 2) * 200, vy: -640, target: tgt, dmg: st.dmg * dmgMul, aoe: st.aoe, life: 2.8, size: 21, trailT: 0, spd: 800 });
          }
          w.flash = 0.1;
          G.audio.shoot();
        } else w.cd = 0.08;
      }
      break;
    }
    case 'saw': {
      const want = st.n * (od ? 2 : 1);
      const radius = st.radius * (od ? 1.12 : 1);
      while (G.saws.length < want) { const i = G.saws.length; G.saws.push({ base: i, angle: i * Math.PI, rot: 0, tick: 0, size: evo ? 52 : 44, evolved: evo, uid: w.uid }); }
      while (G.saws.length > want) G.saws.pop();
      for (const s of G.saws) {
        s.angle += dt * 3.1; s.rot += dt * 22;
        s.x = sq.x + Math.cos(s.angle) * radius; s.y = py - 56 + Math.sin(s.angle) * radius * 0.62;
        s.tick -= dt;
        if (s.tick <= 0) {
          s.tick = st.tick * (od ? 0.85 : 1) * rateLv; let hit = false;
          for (const b of [...G.bugs]) { if (!b.active) continue; if (Math.hypot(b.x - s.x, b.y - s.y) < b.r * 0.8 + s.size * 0.72) { G.hitBug(b, st.dmg * dmgMul, { pierce: false, canCrit: true }); hit = true; } }
          const g = G.general; if (g && !g.dead && Math.hypot(g.x - s.x, g.y - s.y) < g.r * 0.75 + s.size * 0.6) { G.hitGeneral(st.dmg * dmgMul, { canCrit: true }); hit = true; }
          if (hit) { G.P.burst(s.x, s.y, 4, { color: ['#FFFFFF', '#FFE066', '#C9D4DE'], speed: 320, size: 5, life: 0.22, glow: true, type: 'spark' }); G.addShake(1.5); }
        }
      }
      break;
    }
    case 'jelly': {
      w.cd -= dt;
      if (w.cd <= 0) {
        const tgt = pickTarget(G);
        if (tgt) {
          w.cd = st.cd * rateLv * rateK; const d = Math.hypot(tgt.x - m.x, tgt.y - m.y) || 1; const spd = 1050;
          G.jellies.push({ x: m.x, y: m.y, tx: tgt.x, ty: tgt.y, vx: (tgt.x - m.x) / d * spd, vy: (tgt.y - m.y) / d * spd, dmg: st.dmg * dmgMul, slow: st.slow, slowDur: st.slowDur, crack: st.crack, freeze: st.freeze || 0, splash: st.splash, size: 24, seed: Math.random() * 10, life: 1.2, evo });
          w.flash = 0.08;
          G.audio.shoot();
        } else w.cd = 0.08;
      }
      break;
    }
  }
}

// ---------------------------------------------------------------------------
//  per-frame weapon logic
// ---------------------------------------------------------------------------
export function updateWeapons(G, dt) {
  if (G.countdown > 0) return;
  const sq = G.squad;
  const slowAtk = (sq.atkSlowT > 0 ? 1 - sq.atkSlowPct : 1) * (sq.speedSlowT > 0 ? 1 - sq.speedSlowPct : 1);
  const rateK = G.cdK() / Math.max(0.3, slowAtk);

  // every squad member fires its OWN signature weapon from its own unit
  const unitOf = new Map(sq.units.map((u) => [u.m, u]));
  for (let i = 0; i < sq.members.length; i++) {
    const m = sq.members[i]; const u = unitOf.get(m) || sq.units[0];
    fireSlot(G, m, dt, u, rateK);
  }
  // support weapons (WEAPON / MISSILE gates) fire from the leader
  const leaderUnit = unitOf.get(sq.members[0]) || sq.units[0];
  for (let i = 0; i < G.support.length; i++) {
    const w = G.support[i]; if (!w) continue;
    fireSlot(G, w, dt, leaderUnit, rateK);
  }
}

// ---------------------------------------------------------------------------
//  projectile simulation
// ---------------------------------------------------------------------------
export function updateProjectiles(G, dt) {
  const L = G.L, sq = G.squad;
  // ---- blaster bolts / rapid bullets / void orbs
  const bolts = G.boltPool;
  for (let i = 0; i < bolts.length; i++) {
    const b = bolts[i]; if (!b.active) continue;
    b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt;
    if (b.life <= 0 || b.y < L.beltTop - 120 || b.x < 90 || b.x > 990) { b.active = false; continue; }
    let hit = false;
    for (const e of G.bugs) {
      if (!e.active || e.dead) continue;
      if (Math.abs(b.x - e.x) < e.r * 0.82 + b.size && Math.abs(b.y - e.y) < e.r * 0.9 + b.size) {
        G.hitBug(e, b.dmg, { pierce: false, canCrit: true }); b.active = false; hit = true;
        G.P.burst(b.x, b.y, b.aoe ? 10 : 3, { color: [b.glow, '#FFFFFF', '#FFE066'], speed: b.aoe ? 420 : 260, size: b.aoe ? 7 : 5, life: 0.25, glow: true, type: 'spark' });
        if (b.aoe) blastAOE(G, b.x, b.y, b.aoe, b.dmg, e);
        break;
      }
    }
    if (hit) continue;
    const g = G.general;
    if (g && !g.dead && Math.hypot(b.x - g.x, (b.y - g.y) * 1.1) < g.r * 0.62 + b.size) {
      G.hitGeneral(b.dmg, { canCrit: true }); b.active = false;
      G.P.burst(b.x, b.y, b.aoe ? 10 : 3, { color: [b.glow, '#FFFFFF'], speed: b.aoe ? 420 : 260, size: b.aoe ? 7 : 5, life: 0.25, glow: true, type: 'spark' });
      if (b.aoe) blastAOE(G, b.x, b.y, b.aoe, b.dmg * 0.5, null);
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
      m.trailT = 0.02;
      G.P.spawn({ x: m.x + rand(-5, 5), y: m.y + rand(-5, 5), vx: rand(-25, 25), vy: rand(10, 60), life: 0.45, size: rand(4, 8), color: 'rgba(225,235,245,0.45)', add: false, grow: 22, drag: 0.94 });
      if (Math.random() < 0.55) G.P.spawn({ x: m.x, y: m.y, vx: rand(-60, 60), vy: rand(20, 120), life: 0.3, size: rand(3, 6), color: '#FFB02E', glow: true });
    }
    let boom = m.life <= 0 || m.y < L.beltTop - 90;
    if (tgt && Math.hypot(tgt.x - m.x, tgt.y - m.y) < (tgt.isGeneral ? tgt.r * 0.6 : tgt.r * 0.8) + 14) boom = true;
    if (boom) {
      const bx = m.x, by = Math.max(m.y, L.beltTop);
      const aoe = m.aoe;
      for (const b of [...G.bugs]) { if (!b.active) continue; const d = Math.hypot(b.x - bx, b.y - by); if (d < aoe + b.r * 0.5) G.hitBug(b, m.dmg * (d < aoe * 0.5 ? 1 : 0.65), { pierce: false, canCrit: true }); }
      const g = G.general; if (g && !g.dead && Math.hypot(g.x - bx, g.y - by) < aoe + g.r * 0.5) G.hitGeneral(m.dmg, { canCrit: true });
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
        G.hitBug(b, j.dmg * (idx === 0 ? 1 : 0.65), { pierce: false, canCrit: true });
        if (!b.active) return;
        b.slowT = Math.max(b.slowT, j.slowDur); b.slowPct = Math.max(b.slowPct, j.slow);
        b.crackT = Math.max(b.crackT, 5);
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

// void orb splash: purple burst, damages everything around the impact
function blastAOE(G, bx, by, aoe, dmg, primary) {
  for (const b of [...G.bugs]) {
    if (!b.active || b === primary) continue;
    if (Math.hypot(b.x - bx, b.y - by) < aoe + b.r * 0.5) G.hitBug(b, dmg * 0.55, { pierce: false });
  }
  const g = G.general; if (g && !g.dead && Math.hypot(g.x - bx, g.y - by) < aoe + g.r * 0.4) G.hitGeneral(dmg * 0.35);
  G.P.burst(bx, by, 12, { color: ['#EBD4FF', '#B36BFF', '#FF7BC2', '#FFFFFF'], speed: 420, size: 8, life: 0.45, glow: true });
  G.P.ring(bx, by, '#B36BFF', aoe * 1.9, 0.28, 6);
  G.audio.pop(0.9); G.addShake(3.5);
}
