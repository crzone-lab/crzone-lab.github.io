// FruitRabbit: Terra Farm — 90×120 격자 · 셀 유체(물·꿀·탄산수·독액·용암) + 파기
// tools/burrow_fluid.py (검증 시뮬레이터)와 같은 상수를 쓴다. 상수를 바꾸면 100스테이지 검증도 다시 돌려야 한다.
export const W = 90;
export const H = 120;
export const LOCK_Y = 108;
export const CELL = 8;
export const CELL_ML = 2.0;       // 물 1L = 2셀
export const KIND = { NONE: 0, WATER: 1, HONEY: 2, SODA: 3, ACID: 4, LAVA: 5 };
const N = W * H;
const ACCEPT = [0, 1.0, 2.0, 1.15, 0, 0];   // water / honey / soda / acid / lava

export const FLAVOR_COLOR = ['', '#E4545C', '#F5C542', '#7AC74F', '#8C67C9', '#F58FB4'];

function rleDecode(str) {
  const rows = str.split(';');
  const out = new Uint8Array(N);
  let prev = null;
  let y = 0;
  for (const part of rows) {
    if (y >= H) break;
    if (part === '=') {
      if (prev) out.set(prev, y * W);
    } else {
      let x = 0;
      let i = 0;
      while (i < part.length) {
        const ch = part[i];
        i++;
        let num = 0;
        while (i < part.length && part[i] >= '0' && part[i] <= '9') { num = num * 10 + (part.charCodeAt(i) - 48); i++; }
        const v = ch === 's' ? 1 : 0;
        for (let k = 0; k < num && x < W; k++) out[y * W + x++] = v;
      }
      prev = out.subarray(y * W, (y + 1) * W);
    }
    y++;
  }
  return out;
}

export function routeCells(routeStr) {
  const list = [];
  if (!routeStr) return list;
  for (const seg of routeStr.split(';')) {
    if (!seg) continue;
    const [ys, rest] = seg.split(':');
    const y = parseInt(ys, 10);
    for (const r of rest.split(',')) {
      const [a, b] = r.split('-').map(Number);
      for (let x = a; x < b; x++) list.push(y * W + x);
    }
  }
  return list;
}

export class Burrow {
  constructor() {
    this.solid = new Uint8Array(N);
    this.hp = new Uint8Array(N);
    this.cost = new Uint8Array(N);
    this.rock = new Uint8Array(N);
    this.mass = new Float32Array(N);
    this.kind = new Uint8Array(N);
    this.flav = new Uint8Array(N);
    this.tmpA = new Float32Array(N);
    this.tmpB = new Float32Array(N);
    this.dirL = new Int16Array(W);   // 이 행에서 왼쪽으로 몇 칸 가면 물이 떨어질 칸이 있는가(0=없음)
    this.dirR = new Int16Array(W);   // 오른쪽 방향 같은 값
    this.pourOn = false;  // 물꼭지가 열려 있는가(하단 물 버튼을 누르고 있는 동안)
    this.burstMass = 0;   // 한 번 탭으로 방류하기로 예약된 물(질량 단위)
    this.dirty = true;
    this.terrain = 0;     // 흙/구멍 모양이 바뀔 때마다 +1 (뷰가 흙 레이어를 다시 굽는 신호)
    this.flowAmt = 0;     // 이번 스텝에 실제로 움직인 유체의 총량(L) — '유체가 멈췄는지' 판정용
    this.reset();
  }

  reset() {
    this.mass.fill(0);
    this.kind.fill(0);
    this.flav.fill(0);
    this.seeds = [];
    this.sources = [];
    this.moles = [];
    this.mites = [];
    this.pools = [];
    this.wheel = null;
    this.totalIn = 0;
    this.spilled = 0;
    this.parity = 0;
    this.events = [];
    this.budget = 0;
    this.dugCells = 0;
    this.everWater = false;
    this.pourOn = false;
    this.burstMass = 0;
    this.terrain++;
    this.flowAmt = 0;
  }

  load(level, meta) {
    this.reset();
    const init = rleDecode(level.solid);
    this.solid.set(init);
    for (let y = LOCK_Y; y < H; y++) for (let x = 0; x < W; x++) this.solid[y * W + x] = 1;
    this.hp.fill(1);
    this.cost.fill(1);
    this.rock.fill(0);
    for (const [rx, ry, rw, rh, kind] of level.rocks) {
      const hard = kind === 'shale' ? 6 : 3;
      for (let y = ry; y < Math.min(LOCK_Y, ry + rh); y++) {
        for (let x = rx; x < Math.min(W, rx + rw); x++) {
          const i = y * W + x;
          if (!this.solid[i]) continue;
          this.hp[i] = hard;
          this.cost[i] = 3;
          this.rock[i] = kind === 'shale' ? 2 : 1;
        }
      }
    }
    // 씨앗 웅덩이는 미리 뚫려 있으므로 그 안은 부드러운 흙으로 되돌린다
    for (const s of level.seeds) {
      const [cx, cy, species, need, thaw] = s;
      this.seeds.push({
        cx, cy, species, need, thaw,
        got: 0, thawGot: 0, alive: true, state: 0, flavGot: {},
        x: cx, y: cy,
      });
    }
    for (const [x, y, vol, kind, flavor, rate] of level.src) {
      this.sources.push({ x, y, vol, kind, flavor, rate, left: vol * CELL_ML, total: vol * CELL_ML });
    }
    for (const [x, y, vol, kind, flavor] of level.pools) {
      const x0 = Math.max(0, x - 2), x1 = Math.min(W, x + 2);
      const y0 = Math.max(0, y - 2), y1 = Math.min(LOCK_Y, y + 2);
      const per = Math.min(1, (vol * CELL_ML) / Math.max(1, (x1 - x0) * (y1 - y0)));
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const i = yy * W + xx;
          this.mass[i] = per;
          this.kind[i] = kind;
          this.flav[i] = flavor;
        }
      }
      this.pools.push({ x, y, vol, kind, flavor });
    }
    if (level.wheel) {
      this.wheel = { ...level.wheel, flow: 0, open: false };
      // 물레방아 칸은 뚫려 있어야 한다(검증기와 동일)
      for (let y = level.wheel.y - 1; y <= level.wheel.y + 1; y++) {
        for (let x = level.wheel.x - 1; x <= level.wheel.x + 1; x++) {
          const i = y * W + x;
          if (i >= 0 && i < LOCK_Y * W) { this.solid[i] = 0; this.hp[i] = 1; }
        }
      }
    }
    this.terrain++;
    this.mirror = level.mirror || null;
    for (const [x, y, r, eat] of level.moles) this.moles.push({ x, y, r, eat, eaten: 0, stun: 0, t: Math.random() * 6 });
    for (const [x, y, r, eat] of level.mites) this.mites.push({ x, y, r, eat, eaten: 0, stun: 0, t: Math.random() * 6 });
    this.budget = meta.digBudget;
    this.dugCells = 0;
    this.dirty = true;
  }

  /** 설계 경로를 미리 파 둔다(자동 검증·힌트용). 예산은 쓰지 않는다. */
  openRoute(routeStr) {
    for (const i of routeCells(routeStr)) {
      if (i < LOCK_Y * W) { this.solid[i] = 0; this.hp[i] = 1; }
    }
    this.dirty = true;
    this.terrain++;
  }

  isOpen(x, y) {
    if (x < 0 || x >= W || y < 0 || y >= H) return false;
    return this.solid[y * W + x] === 0;
  }

  // ────────────────────────────────────────────── 파기
  brush(cx, cy, radius = 3.2) {
    const r = radius, r2 = r * r;
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(LOCK_Y - 1, Math.ceil(cy + r));
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(W - 1, Math.ceil(cx + r));
    let removed = 0;
    let brokeRock = 0;
    for (let y = y0; y <= y1; y++) {
      const dy = y + 0.5 - cy;
      for (let x = x0; x <= x1; x++) {
        const dx = x + 0.5 - cx;
        if (dx * dx + dy * dy > r2) continue;
        const i = y * W + x;
        if (!this.solid[i]) continue;
        if (this.budget <= 0) continue;
        this.hp[i] -= 1;
        if (this.hp[i] <= 0) {
          const c = Math.min(this.cost[i], this.budget);
          this.budget -= c;
          this.solid[i] = 0;
          this.dugCells++;
          removed++;
          if (this.rock[i]) brokeRock++;
        }
      }
    }
    if (removed) {
      this.dirty = true;
      this.terrain++;
      this.events.push({ type: 'dig', n: removed, rock: brokeRock, x: cx, y: cy });
    }
    return removed;
  }

  digLine(ax, ay, bx, by, radius = 3.2) {
    const dx = bx - ax, dy = by - ay;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / 1.2));
    let total = 0;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      total += this.brush(ax + dx * t, ay + dy * t, radius);
    }
    return total;
  }

  // ────────────────────────────────────────────── 유체
  step(dt) {
    this.flowAmt = 0;
    this.pour(dt);
    this.gravity();
    this.slide();
    this.runoff();
    this.equalize();
    this.propagate();
    this.sodaRise();
    this.creatures(dt);
    this.wheelStep();
    this.lavaStep();
    this.spillStep();
    if (this.wheel && !this.wheel.open) {
      const pit = this.wheel.pit;
      let sum = 0, cnt = 0;
      for (let y = pit[2]; y < pit[3]; y++) for (let x = pit[0]; x < pit[1]; x++) { sum += this.mass[y * W + x]; cnt++; }
      this.wheel.flow = Math.max(this.wheel.flow, (sum / Math.max(1, cnt)) * 100);
    }
    this.dirty = true;
  }

  pour(dt) {
    if (!this.pourOn && this.burstMass <= 0) return;
    for (const s of this.sources) {
      if (s.left <= 0) continue;
      // 탭 한 번 = 예약된 양을 굵게 토해 낸다(초당 2.5배). 누르고 있으면 기본 유량.
      const want = this.burstMass > 0
        ? Math.min(s.left, this.burstMass, Math.max(0.4, s.rate * 2.5 * dt * CELL_ML))
        : Math.min(s.left, s.rate * dt * CELL_ML);
      if (want <= 0) continue;
      let budget = want;
      for (const dx of [0, -1, 1]) {
        if (budget <= 0) break;
        const xx = Math.min(W - 1, Math.max(0, s.x + dx));
        const i = s.y * W + xx;
        if (this.solid[i]) continue;
        const cur = this.mass[i];
        const add = Math.min(budget / 3, Math.max(0, 1 - cur));
        if (add > 0) {
          this.mass[i] += add;
          if (cur < 0.3) { this.kind[i] = s.kind; this.flav[i] = s.flavor; }
          budget -= add;
          s.left -= add;
          if (this.burstMass > 0) this.burstMass = this.burstMass > 1e-6 ? this.burstMass - add : 0;
          this.totalIn += add;
          this.everWater = true;
        }
      }
    }
  }

  gravity() {
    const { mass, solid, tmpA } = this;
    tmpA.fill(0);
    let flow = 0;
    for (let y = 0; y < H - 1; y++) {
      const base = y * W;
      for (let x = 0; x < W; x++) {
        const i = base + x;
        const m = mass[i];
        if (m <= 0.0015) continue;
        if (solid[i]) continue;
        const b = i + W;
        if (solid[b]) continue;
        const room = 1 - mass[b];
        if (room <= 0) continue;
        tmpA[i] = m < room ? m : room;
        flow += tmpA[i];
      }
    }
    this.flowAmt += flow;
    for (let i = 0; i < N - W; i++) mass[i] -= tmpA[i];
    for (let i = 0; i < N - W; i++) mass[i + W] += tmpA[i];
  }

  slide() {
    const { mass, solid, tmpA, tmpB } = this;
    tmpA.fill(0); tmpB.fill(0);
    for (let y = 1; y < H - 1; y++) {
      const base = y * W;
      for (let x = 1; x < W - 1; x++) {
        const i = base + x;
        const m = mass[i];
        if (m <= 0.004) continue;
        if (solid[i]) continue;
        if (!solid[i - W]) continue;      // 아래가 열려 있으면 미끄러짐 없음
        const dl = i + W - 1, dr = i + W + 1;
        const okl = !solid[dl] && mass[dl] < 1, okr = !solid[dr] && mass[dr] < 1;
        if (!okl && !okr) continue;
        let al = okl ? Math.min(m * 0.30, Math.max(0, 1 - mass[dl])) : 0;
        let ar = okr ? Math.min(m * 0.30, Math.max(0, 1 - mass[dr])) : 0;
        if (al > 0 && ar > 0) { al *= 0.5; ar *= 0.5; }
        tmpA[i] = al; tmpB[i] = ar;
      }
    }
    let flow = 0;
    for (let i = 0; i < N; i++) {
      const al = tmpA[i], ar = tmpB[i];
      if (al) { mass[i] -= al; mass[i + W - 1] += al; flow += al; }
      if (ar) { mass[i] -= ar; mass[i + W + 1] += ar; flow += ar; }
    }
    this.flowAmt += flow;
  }

  /* 평평한 바닥에 깔린 물이 '열린 낙차' 쪽으로 흘러넘친다.
     이 단계가 없으면 가로로 긴 굴의 바닥에 물이 얇게 깔린 채 걸려서
     낙차가 있는 끝까지 수십 초에 걸쳐 조금씩만 흘러간다(실사용 신고 증상).
     같은 행에서 '물이 실제로 떨어져 내려갈 수 있는' 칸(아래 두 칸이 모두 열림)을 찾아 그쪽으로 민다.
     한 칸짜리 턱을 낙차로 보면 물이 내려온 경사를 거슬러 올라가 제자리에서 맴돌기 때문에
     두 칸 이상 열린 진짜 구멍만 목표로 삼는다. */
  runoff() {
    const { mass, solid, dirL, dirR } = this;
    for (let y = 0; y < H - 2; y++) {
      const base = y * W;
      // 왼쪽에서 가장 가까운 낙차 칸까지의 거리
      let near = -1;
      for (let x = 0; x < W; x++) {
        const i = base + x;
        if (!solid[i] && !solid[i + W] && !solid[i + 2 * W] && mass[i + W] < 0.98) near = x;
        dirL[x] = (near >= 0 && near < x) ? x - near : 0;
      }
      // 오른쪽에서 가장 가까운 낙차 칸까지의 거리
      near = -1;
      for (let x = W - 1; x >= 0; x--) {
        const i = base + x;
        if (!solid[i] && !solid[i + W] && !solid[i + 2 * W] && mass[i + W] < 0.98) near = x;
        dirR[x] = (near >= 0 && near > x) ? near - x : 0;
      }
      // 낙차에 가까운 칸부터 처리해야 물이 밀려 흐른다(오른쪽 먼저, 그다음 왼쪽)
      for (let x = W - 1; x >= 0; x--) {
        const dl = dirL[x], dr = dirR[x];
        if (!dr || (dl && dl <= dr)) continue;
        this.sheetFlow(base + x, base + x + 1);
      }
      for (let x = 0; x < W; x++) {
        const dl = dirL[x], dr = dirR[x];
        if (!dl || (dr && dr < dl)) continue;
        this.sheetFlow(base + x, base + x - 1);
      }
    }
  }

  sheetFlow(i, j) {
    const { mass, solid } = this;
    const m = mass[i];
    if (m <= 0.0015 || solid[i] || !solid[i + W] || solid[j]) return;
    const room = 1 - mass[j];
    if (room <= 0.001) return;
    let take = m < 0.02 ? m : m * 0.55;   // 마지막 물방울은 통째로 넘긴다
    if (take > room) take = room;
    mass[i] = m - take;
    mass[j] += take;
    this.flowAmt += take;
  }

  equalize() {
    const { mass, solid } = this;
    const even = this.parity === 0;
    this.parity ^= 1;
    if (even) {
      for (let y = 0; y < H; y++) {
        const base = y * W;
        for (let x = 1; x < W; x++) {
          const i = base + x, l = i - 1;
          if (solid[l]) continue;
          const diff = mass[i] - mass[l];
          if (diff <= 0.002) continue;
          let flow = Math.min(diff * 0.5, 0.5);
          if (flow > mass[i]) flow = mass[i];
          mass[i] -= flow;
          mass[l] += flow;
          this.flowAmt += flow;
          if (this.kind[i] && mass[l] > 0.02 && !this.kind[l]) { this.kind[l] = this.kind[i]; this.flav[l] = this.flav[i]; }
        }
      }
    } else {
      for (let y = 0; y < H; y++) {
        const base = y * W;
        for (let x = W - 2; x >= 0; x--) {
          const i = base + x, r = i + 1;
          if (solid[r]) continue;
          const diff = mass[i] - mass[r];
          if (diff <= 0.002) continue;
          let flow = Math.min(diff * 0.5, 0.5);
          if (flow > mass[i]) flow = mass[i];
          mass[i] -= flow;
          mass[r] += flow;
          this.flowAmt += flow;
          if (this.kind[i] && mass[r] > 0.02 && !this.kind[r]) { this.kind[r] = this.kind[i]; this.flav[r] = this.flav[i]; }
        }
      }
    }
  }

  propagate() {
    const { mass, kind, flav, solid } = this;
    for (let y = 0; y < H; y++) {
      const base = y * W;
      for (let x = 0; x < W; x++) {
        const i = base + x;
        if (mass[i] <= 0.02) continue;
        if (kind[i] !== 0) {
          if (flav[i] === 0) {
            for (const n of [i - W, i - 1, i + 1]) {
              if (n < 0 || n >= N) continue;
              if (flav[n] > 0 && mass[n] > 0.02) { flav[i] = flav[n]; break; }
            }
          }
          continue;
        }
        for (const n of [i - W, i - 1, i + 1]) {
          if (n < 0 || n >= N) continue;
          if (kind[n] > 0) { kind[i] = kind[n]; flav[i] = flav[n]; break; }
        }
      }
    }
  }

  sodaRise() {
    const { mass, kind, solid, tmpA } = this;
    tmpA.fill(0);
    for (let y = 1; y < H; y++) {
      const base = y * W;
      for (let x = 0; x < W; x++) {
        const i = base + x;
        if (kind[i] !== KIND.SODA || mass[i] <= 0.05) continue;
        const up = i - W;
        if (solid[up]) continue;
        if (mass[up] >= 1) continue;
        tmpA[i] = Math.min(mass[i] * 0.10, 0.10);
      }
    }
    for (let i = W; i < N; i++) {
      const a = tmpA[i];
      if (!a) continue;
      mass[i] -= a;
      mass[i - W] += a;
      if (!this.kind[i - W]) { this.kind[i - W] = KIND.SODA; this.flav[i - W] = this.flav[i]; }
    }
  }

  creatures(dt) {
    for (const g of this.moles.concat(this.mites)) {
      if (g.stun > 0) { g.stun -= dt; g.t += dt; continue; }
      const r = g.r;
      const y0 = Math.max(0, g.y - r), y1 = Math.min(H, g.y + r + 1);
      const x0 = Math.max(0, g.x - r), x1 = Math.min(W, g.x + r + 1);
      const per = g.eat / ((2 * r + 1) * (2 * r + 1));
      let eaten = 0;
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = y * W + x;
          const m = this.mass[i];
          if (m <= 0) continue;
          const e = m < per ? m : per;
          this.mass[i] = m - e;
          eaten += e;
        }
      }
      g.eaten += eaten;
      g.t += dt;
      if (eaten > 0.004) this.events.push({ type: 'drink', x: g.x, y: g.y });
    }
  }

  wheelStep() {
    const w = this.wheel;
    if (!w || w.open) return;
    const pit = w.pit;
    const gy = Math.min(LOCK_Y - 1, pit[3] + 1);
    let below = 0;
    for (let dx = -1; dx <= 1; dx++) below = Math.max(below, this.mass[gy * W + Math.min(W - 1, Math.max(0, w.x + dx))]);
    if (below > 0.02) { w.open = true; this.events.push({ type: 'wheel' }); }
  }

  lavaStep() {
    const { mass, kind, solid } = this;
    for (let y = 0; y < LOCK_Y; y++) {
      const base = y * W;
      for (let x = 1; x < W - 1; x++) {
        const i = base + x;
        if (kind[i] !== KIND.LAVA || mass[i] <= 0.2) continue;
        let near = false;
        for (const n of [i - W, i + W, i - 1, i + 1]) {
          if (n >= 0 && n < N && kind[n] === KIND.WATER && mass[n] > 0.2) { near = true; break; }
        }
        if (near) {
          solid[i] = 1;
          mass[i] = 0;
          kind[i] = 0;
          this.terrain++;
          this.events.push({ type: 'lava', x, y });
        }
      }
    }
  }

  spillStep() {
    const base = (H - 1) * W;
    let sp = 0;
    for (let x = 0; x < W; x++) sp += this.mass[base + x] * 0.02;
    if (sp > 0) {
      for (let x = 0; x < W; x++) this.mass[base + x] *= 0.98;
      this.spilled += sp;
    }
  }

  // ────────────────────────────────────────────── 씨앗
  updateSeeds(dt) {
    const { mass, kind, flav } = this;
    for (const s of this.seeds) {
      if (!s.alive || s.state >= 4) continue;
      const y0 = Math.max(0, s.cy - 3), y1 = Math.min(H, s.cy + 4);
      const x0 = Math.max(0, s.cx - 3), x1 = Math.min(W, s.cx + 4);
      let avail = 0;
      let hot = 0;
      let lava = false;
      let acid = false;
      const flPresent = new Set();
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const i = y * W + x;
          const m = mass[i];
          if (m <= 0.001) continue;
          const k = kind[i];
          if (k === KIND.LAVA) { lava = true; continue; }
          const mul = ACCEPT[k] || 0;
          avail += m * mul;
          if (k === KIND.HONEY || k === KIND.SODA) hot += m;
          if (k === KIND.ACID) acid = true;
          if (flav[i]) flPresent.add(flav[i]);
        }
      }
      if (lava) {
        s.alive = false; s.state = 5;
        this.events.push({ type: 'lavaSeed', seed: s });
        continue;
      }
      if (acid && !s.contam) { s.contam = true; this.events.push({ type: 'contam', seed: s }); }
      s.availNow = avail;   // 씨앗 주변에 닿아 있는 물의 양(게임의 '멈춤' 판정에 쓰인다)
      if (avail <= 1e-6) continue;
      const needMul = s.contam ? 1.5 : 1.0;
      let take = 0;
      if (s.thaw > s.thawGot + 1e-6) {
        take = Math.min(hot * 0.5, (s.thaw - s.thawGot) * CELL_ML);
        s.thawGot += take / CELL_ML;
        s.state = s.state < 1 ? 1 : s.state;
      } else if (s.thaw > 0 && !s.thawed) {
        s.thawed = true;
        this.events.push({ type: 'thaw', seed: s });
      }
      if (take <= 0) {
        const rem = s.need * needMul * CELL_ML - s.got;
        if (rem > 0) {
          const blend = flPresent.size >= 2 ? 1.3 : 1.0;
          if (flPresent.size >= 2 && !s.blend) { s.blend = true; this.events.push({ type: 'blend', seed: s }); }
          take = Math.min(avail * 0.38 * blend, rem);
          s.got += take;
          const prev = s.state;
          const pct = s.got / (s.need * needMul * CELL_ML);
          if (pct >= 1) { s.state = 4; this.events.push({ type: 'bloom', seed: s }); }
          else if (pct >= 0.5) s.state = Math.max(s.state, 3);
          else s.state = Math.max(s.state, 2);
          if (prev < s.state && s.state < 4) this.events.push({ type: s.state === 3 ? 'bud' : 'sprout', seed: s });
        }
      }
      if (take > 0) {
        for (let y = y0; y < y1; y++) {
          for (let x = x0; x < x1; x++) {
            const i = y * W + x;
            const k = kind[i];
            if (k === KIND.WATER || k === KIND.HONEY || k === KIND.SODA || k === KIND.ACID) mass[i] *= 0.62;
          }
        }
      }
    }
  }

  // ────────────────────────────────────────────── 능력
  abilityA(cx, cy, radius) {
    let n = 0;
    for (let y = Math.max(0, Math.floor(cy - radius)); y < Math.min(LOCK_Y, cy + radius); y++) {
      for (let x = Math.max(0, Math.floor(cx - radius)); x < Math.min(W, cx + radius); x++) {
        if (Math.hypot(x - cx, y - cy) > radius) continue;
        const i = y * W + x;
        if (this.solid[i]) {
          this.solid[i] = 0; this.hp[i] = 1; this.rock[i] = 0; n++;
        } else {
          this.mass[i] = Math.max(this.mass[i], 0.5);
          if (!this.kind[i]) { this.kind[i] = KIND.WATER; this.flav[i] = 1; }
        }
      }
    }
    this.dirty = true;
    if (n) this.terrain++;
    return n;
  }

  abilityB(cx, cy, radius) {
    let n = 0;
    for (let y = Math.max(0, Math.floor(cy - radius)); y < Math.min(H, cy + radius); y++) {
      for (let x = Math.max(0, Math.floor(cx - radius)); x < Math.min(W, cx + radius); x++) {
        if (Math.hypot(x - cx, y - cy) > radius) continue;
        const i = y * W + x;
        if (this.kind[i] === KIND.ACID) { this.kind[i] = KIND.WATER; n++; }
      }
    }
    for (const s of this.seeds) {
      if (s.contam && Math.hypot(s.cx - cx, s.cy - cy) <= radius + 3) s.contam = false;
    }
    return n;
  }

  abilityE(cx, cy, radius) {
    const { mass, solid } = this;
    let moved = 0;
    const targets = this.seeds.filter((s) => s.alive && s.state < 4);
    if (!targets.length) return 0;
    for (let y = Math.max(0, Math.floor(cy - radius)); y < Math.min(H, cy + radius); y++) {
      for (let x = Math.max(0, Math.floor(cx - radius)); x < Math.min(W, cx + radius); x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > radius) continue;
        const i = y * W + x;
        const m = mass[i];
        if (m < 0.02 || solid[i]) continue;
        let best = null, bd = 1e9;
        for (const t of targets) {
          const dd = Math.hypot(t.cx - x, t.cy - y);
          if (dd < bd) { bd = dd; best = t; }
        }
        if (!best) continue;
        const step = Math.min(m * 0.3, 0.28);
        let tx = x + Math.sign(best.cx - x), ty = y + Math.sign(best.cy - y);
        let ti = ty * W + tx;
        if (solid[ti]) { tx = x; ti = y * W + x; ty = y + 1; ti = ty * W + tx; }
        if (ti < 0 || ti >= N || solid[ti] || mass[ti] >= 1) continue;
        mass[i] -= step;
        mass[ti] += step;
        moved += step;
      }
    }
    return moved;
  }

  addWater(liters) {
    const s = this.sources[0];
    if (!s) return;
    s.left += liters * CELL_ML;
    s.total += liters * CELL_ML;
  }

  massTotal() { let s = 0; for (let i = 0; i < N; i++) s += this.mass[i]; return s; }

  totalMassLiters() {
    let sum = 0;
    for (let i = 0; i < N; i++) sum += this.mass[i];
    return sum / CELL_ML;
  }
}
