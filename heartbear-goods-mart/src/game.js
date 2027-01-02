import { GOODS } from './data.js';
import { sound } from './audio.js';

// 60fps 2.5D Top-Down Arcade Idle Tycoon Engine — Heartbear's Goods Mart!
// Zero-stress one-finger joystick: pick up 2.5D stationery goods, stock shelves, check out shoppers, magnet-collect heart coins, unlock floor pads & Bluebear staff!
export class HeartbearGoodsMartGame {
  constructor({ canvas, getState, onCoinsChange, onScoreAdd, onFeverUpdate, onBranchClear, onSave, onToast, t }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.getState = getState;
    this.onCoinsChange = onCoinsChange;
    this.onScoreAdd = onScoreAdd;
    this.onFeverUpdate = onFeverUpdate;
    this.onBranchClear = onBranchClear;
    this.onSave = onSave;
    this.onToast = onToast;
    this.t = t;

    this.w = 400;
    this.h = 640;
    this.running = false;
    this.paused = true;
    this.raf = null;
    this.lastTs = 0;
    this.time = 0;

    // Virtual floating joystick + keyboard input
    this.joy = { active: false, id: null, ox: 0, oy: 0, cx: 0, cy: 0, dx: 0, dy: 0 };
    this.keys = new Set();

    // Player (Heartbear!)
    this.player = {
      x: 0.50,
      y: 0.52,
      vx: 0,
      vy: 0,
      facing: 1,
      walkPhase: 0,
      stack: [], // Array of good ids carried high above Heartbear's head!
      actionCd: 0
    };

    // World entities
    this.stations = [];     // 4 stationery maker + display shelf pairs
    this.pads = [];         // Glowing circular floor unlock pads
    this.customers = [];    // Cute 2.5D Bunny & Kitten shoppers
    this.coinPile = 0;      // Gleaming coin stack beside the register
    this.coinVisuals = [];  // Physical coins stacked neatly on floor
    this.flyingItems = [];  // Parabolic flying goods & coins
    this.particles = [];    // Pastel hearts, confetti & floating +coin pops
    this.checkoutTimer = 0;
    this.customerSpawnTimer = 0.8;

    // Bluebear Staff Helpers
    this.cashier = { unlocked: false, x: 0.50, y: 0.215, phase: 0 };
    this.stocker = { unlocked: false, x: 0.50, y: 0.44, vx: 0, vy: 0, phase: 0, stack: [], targetStation: null, state: 'idle' };

    // Love Fever
    this.feverGauge = 0;
    this.feverTimer = 0;
    this.branchCleared = false;

    // Preload high-craft 2.5D matte sprites
    this.sprites = {};
    const loadSp = (k, src) => {
      const img = new Image();
      img.src = src;
      this.sprites[k] = img;
    };
    loadSp('bg', './assets/ui/mart_bg.jpg?v=20270102v2');
    loadSp('hb', './assets/props/hb_25d.png');
    loadSp('bb', './assets/props/bb_25d.png');
    loadSp('cust_bunny', './assets/props/cust_bunny.png');
    loadSp('cust_cat', './assets/props/cust_cat.png');
    GOODS.forEach((g) => loadSp(`item_${g.id}`, g.img));

    this.bindInput();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = Math.max(300, Math.round(rect.width));
    this.h = Math.max(420, Math.round(rect.height));
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Convert normalized boutique coords (0..1, 0..1) -> pixel coords
  toPx(nx, ny) {
    return { x: nx * this.w, y: ny * this.h };
  }

  bindInput() {
    this.canvas.addEventListener('pointerdown', (e) => {
      if (this.paused) return;
      const rect = this.canvas.getBoundingClientRect();
      this.joy.active = true;
      this.joy.id = e.pointerId;
      this.joy.ox = e.clientX - rect.left;
      this.joy.oy = e.clientY - rect.top;
      this.joy.cx = this.joy.ox;
      this.joy.cy = this.joy.oy;
      this.joy.dx = 0;
      this.joy.dy = 0;
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.joy.active || e.pointerId !== this.joy.id) return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const maxR = 46;
      const dx = x - this.joy.ox;
      const dy = y - this.joy.oy;
      const dist = Math.hypot(dx, dy);
      if (dist > 4) {
        const clamped = Math.min(maxR, dist);
        this.joy.cx = this.joy.ox + (dx / dist) * clamped;
        this.joy.cy = this.joy.oy + (dy / dist) * clamped;
        this.joy.dx = (dx / dist) * (clamped / maxR);
        this.joy.dy = (dy / dist) * (clamped / maxR);
      } else {
        this.joy.dx = 0;
        this.joy.dy = 0;
      }
    });
    const endJoy = (e) => {
      if (this.joy.active && e.pointerId === this.joy.id) {
        this.joy.active = false;
        this.joy.dx = 0;
        this.joy.dy = 0;
      }
    };
    window.addEventListener('pointerup', endJoy);
    window.addEventListener('pointercancel', endJoy);

    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        this.keys.add(e.code);
      }
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
  }

  initBranch(branchNum) {
    const st = this.getState();
    const scaleCost = Math.pow(1.45, Math.max(0, branchNum - 1));
    this.branchCleared = false;
    this.customers = [];
    this.flyingItems = [];
    this.particles = [];
    this.coinPile = 0;
    this.coinVisuals = [];
    this.player.x = 0.50;
    this.player.y = 0.52;
    this.player.stack = [];
    this.stocker.stack = [];
    this.stocker.state = 'idle';
    this.stocker.x = 0.50;
    this.stocker.y = 0.46;

    const u = st.unlocks || {};
    this.cashier.unlocked = !!u.cashier;
    this.stocker.unlocked = !!u.stocker;

    // 4 Spacious Boutique Stationery Zones (Maker Table + Display Shelf)
    const layouts = [
      { id: 'sticker', mx: 0.16, my: 0.34, sx: 0.22, sy: 0.50 },
      { id: 'diary',   mx: 0.84, my: 0.34, sx: 0.78, sy: 0.50 },
      { id: 'keyring', mx: 0.16, my: 0.73, sx: 0.31, sy: 0.68 },
      { id: 'giftbox', mx: 0.84, my: 0.73, sx: 0.69, sy: 0.68 }
    ];

    this.stations = GOODS.map((g, idx) => {
      const lay = layouts[idx];
      const unlocked = idx === 0 || !!u[g.id];
      return {
        ...g,
        idx,
        mx: lay.mx,
        my: lay.my,
        sx: lay.sx,
        sy: lay.sy,
        unlocked,
        makerItems: unlocked ? 3 : 0,
        shelfItems: unlocked ? (idx === 0 ? 3 : 0) : 0,
        prodTimer: 0
      };
    });

    // Glowing Circular Floor Unlock Pads (Zero-text visual icon + coin counter!)
    const padDefs = [
      { key: 'diary',   x: 0.78, y: 0.44, cost: Math.round(55 * scaleCost),  icon: 'item_diary',   color: '#FB7185' },
      { key: 'cashier', x: 0.66, y: 0.24, cost: Math.round(80 * scaleCost),  icon: 'bb',           color: '#60A5FA' },
      { key: 'stocker', x: 0.50, y: 0.45, cost: Math.round(120 * scaleCost), icon: 'bb',           color: '#38BDF8' },
      { key: 'keyring', x: 0.26, y: 0.68, cost: Math.round(140 * scaleCost), icon: 'item_keyring', color: '#A78BFA' },
      { key: 'giftbox', x: 0.74, y: 0.68, cost: Math.round(260 * scaleCost), icon: 'item_giftbox', color: '#F59E0B' }
    ];

    this.pads = padDefs.map((p) => {
      const already = p.key === 'cashier' ? this.cashier.unlocked
        : p.key === 'stocker' ? this.stocker.unlocked
        : !!u[p.key];
      const paid = st.padPaid?.[p.key] || 0;
      return { ...p, unlocked: already, paid: already ? p.cost : Math.min(p.cost, paid), payCd: 0 };
    });

    this.paused = false;
    this.spawnCustomer();

    if (!this.running) {
      this.running = true;
      this.lastTs = performance.now();
      this.loop(this.lastTs);
    }
  }

  pause() { this.paused = true; }
  resume() {
    this.paused = false;
    this.lastTs = performance.now();
  }

  getCarryCap() {
    return 4 + (this.getState().speedLv - 1) * 2;
  }

  getMoveSpeed() {
    const feverMult = this.feverTimer > 0 ? 1.45 : 1.0;
    return (0.34 + (this.getState().speedLv - 1) * 0.032) * feverMult;
  }

  getPrice(goodId) {
    const st = this.getState();
    const g = GOODS.find((x) => x.id === goodId) || GOODS[0];
    const branchMult = 1 + (st.branch - 1) * 0.45;
    const lvMult = 1 + (st.valueLv - 1) * 0.35;
    const feverMult = this.feverTimer > 0 ? 2 : 1;
    return Math.round(g.basePrice * branchMult * lvMult * feverMult);
  }

  spawnCustomer() {
    if (this.customers.length >= 6) return;
    const unlockedStations = this.stations.filter((s) => s.unlocked);
    if (!unlockedStations.length) return;
    const wantStation = unlockedStations[Math.floor(Math.random() * unlockedStations.length)];
    const wantCount = 1 + (Math.random() < 0.38 ? 1 : 0);
    const skin = Math.random() < 0.5 ? 'cust_bunny' : 'cust_cat';
    this.customers.push({
      skin,
      x: 0.50 + (Math.random() - 0.5) * 0.08,
      y: 0.94,
      targetX: wantStation.sx + (Math.random() - 0.5) * 0.07,
      targetY: wantStation.sy + 0.09,
      wantId: wantStation.id,
      wantCount,
      carrying: [],
      state: 'toShelf', // 'toShelf' | 'picking' | 'toQueue' | 'leaving'
      waitTimer: 0,
      phase: Math.random() * Math.PI * 2
    });
  }

  addFlyingItem(imgKey, fromX, fromY, toX, toY, onDone = null) {
    this.flyingItems.push({
      imgKey,
      fx: fromX, fy: fromY,
      tx: toX, ty: toY,
      t: 0,
      dur: 0.24,
      onDone
    });
  }

  burst(x, y, color, count = 8, label = '') {
    const p = this.toPx(x, y);
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 35 + Math.random() * 85;
      this.particles.push({
        x: p.x, y: p.y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 30,
        r: 3 + Math.random() * 3.5,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        label: ''
      });
    }
    if (label) {
      this.particles.push({
        x: p.x, y: p.y - 16,
        vx: 0, vy: -46,
        r: 0,
        color,
        life: 0.85,
        maxLife: 0.85,
        label
      });
    }
  }

  loop(ts) {
    if (!this.running) return;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;
    if (!this.paused) this.update(dt);
    this.draw();
    this.raf = requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    this.time += dt;
    const st = this.getState();

    // 1. Love Fever countdown
    if (this.feverTimer > 0) {
      this.feverTimer = Math.max(0, this.feverTimer - dt);
      if (Math.random() < 0.22) {
        this.particles.push({
          x: Math.random() * this.w,
          y: this.h * 0.14,
          vx: (Math.random() - 0.5) * 30,
          vy: 50 + Math.random() * 40,
          r: 4,
          color: Math.random() < 0.5 ? '#F472B6' : '#FBBF24',
          life: 1.0,
          maxLife: 1.0,
          label: '💗'
        });
      }
    }
    this.onFeverUpdate(this.feverGauge, this.feverTimer);

    // 2. Player movement (Floating Joystick + Keyboard)
    let ix = this.joy.dx;
    let iy = this.joy.dy;
    if (this.keys.has('ArrowLeft') || this.keys.has('KeyA')) ix -= 1;
    if (this.keys.has('ArrowRight') || this.keys.has('KeyD')) ix += 1;
    if (this.keys.has('ArrowUp') || this.keys.has('KeyW')) iy -= 1;
    if (this.keys.has('ArrowDown') || this.keys.has('KeyS')) iy += 1;
    const mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; }

    const spd = this.getMoveSpeed();
    this.player.vx = ix * spd;
    this.player.vy = iy * spd * 0.72; // Adjust for 9:16 vertical aspect
    this.player.x = Math.max(0.11, Math.min(0.89, this.player.x + this.player.vx * dt));
    this.player.y = Math.max(0.21, Math.min(0.87, this.player.y + this.player.vy * dt));
    if (Math.abs(ix) > 0.08) this.player.facing = ix > 0 ? 1 : -1;
    if (mag > 0.08) this.player.walkPhase += dt * (11 + mag * 4);

    // 3. Stationery Maker Production & Player Pickup / Shelf Stocking
    this.player.actionCd = Math.max(0, this.player.actionCd - dt);
    const cap = this.getCarryCap();

    for (const s of this.stations) {
      if (!s.unlocked) continue;
      // Produce goods on maker table (max 6)
      if (s.makerItems < 6) {
        const prodMult = 1 + (st.staffLv - 1) * 0.12;
        s.prodTimer += dt * prodMult;
        if (s.prodTimer >= s.prodTime) {
          s.prodTimer = 0;
          s.makerItems++;
        }
      }

      // Player near Maker Table -> pick up goods! (generous forgiving radius)
      if (this.player.actionCd <= 0 && s.makerItems > 0 && this.player.stack.length < cap) {
        if (Math.hypot(this.player.x - s.mx, (this.player.y - s.my) * 1.35) < 0.175) {
          s.makerItems--;
          this.player.stack.push(s.id);
          this.player.actionCd = 0.10;
          sound.playPickup();
          this.addFlyingItem(`item_${s.id}`, s.mx, s.my, this.player.x, this.player.y - 0.06);
        }
      }

      // Player near Display Shelf -> stock matching goods!
      if (this.player.actionCd <= 0 && s.shelfItems < 6) {
        const idx = this.player.stack.lastIndexOf(s.id);
        if (idx !== -1 && Math.hypot(this.player.x - s.sx, (this.player.y - s.sy) * 1.35) < 0.175) {
          this.player.stack.splice(idx, 1);
          s.shelfItems++;
          this.player.actionCd = 0.09;
          sound.playPop();
          this.addFlyingItem(`item_${s.id}`, this.player.x, this.player.y - 0.06, s.sx, s.sy);
        }
      }
    }

    // 4. Bluebear Stocker Helper (Auto-carries goods from Makers to Shelves!)
    if (this.stocker.unlocked) {
      this.updateBluebearStocker(dt);
    }

    // 5. Customers AI (Enter -> Shelf -> Checkout Queue -> Pay -> Leave!)
    this.customerSpawnTimer -= dt;
    if (this.customerSpawnTimer <= 0) {
      this.spawnCustomer();
      const unlockedCnt = this.stations.filter((s) => s.unlocked).length;
      this.customerSpawnTimer = Math.max(1.4, 3.0 - unlockedCnt * 0.35);
    }

    const queue = this.customers.filter((c) => c.state === 'toQueue');
    for (const c of this.customers) {
      c.phase += dt * 7;
      if (c.state === 'toShelf') {
        const d = this.moveToward(c, c.targetX, c.targetY, 0.22 * dt);
        if (d < 0.025) c.state = 'picking';
      } else if (c.state === 'picking') {
        const s = this.stations.find((x) => x.id === c.wantId);
        if (s && s.shelfItems > 0 && c.carrying.length < c.wantCount) {
          c.waitTimer += dt;
          if (c.waitTimer >= 0.32) {
            c.waitTimer = 0;
            s.shelfItems--;
            c.carrying.push(s.id);
            this.addFlyingItem(`item_${s.id}`, s.sx, s.sy, c.x, c.y - 0.05);
            if (c.carrying.length >= c.wantCount) {
              c.state = 'toQueue';
            }
          }
        }
      } else if (c.state === 'toQueue') {
        const qIdx = queue.indexOf(c);
        const qx = 0.50;
        const qy = 0.355 + qIdx * 0.075;
        this.moveToward(c, qx, qy, 0.22 * dt);
      } else if (c.state === 'leaving') {
        this.moveToward(c, 0.50, 0.98, 0.26 * dt);
      }
    }
    this.customers = this.customers.filter((c) => !(c.state === 'leaving' && c.y >= 0.95));

    // 6. Checkout Register Processing (Heartbear anywhere near counter OR Bluebear Cashier!)
    const firstInQueue = queue[0];
    const playerAtDesk = Math.hypot(this.player.x - 0.50, (this.player.y - 0.26) * 1.35) < 0.20;
    const canCheckout = this.cashier.unlocked || playerAtDesk;
    if (this.cashier.unlocked) this.cashier.phase += dt * 5;

    if (firstInQueue && canCheckout && Math.hypot(firstInQueue.x - 0.50, firstInQueue.y - 0.355) < 0.045) {
      const rate = 1 + (st.staffLv - 1) * 0.22;
      this.checkoutTimer += dt * rate;
      if (this.checkoutTimer >= 0.48) {
        this.checkoutTimer = 0;
        let total = 0;
        for (const gid of firstInQueue.carrying) total += this.getPrice(gid);
        this.coinPile += total;
        const stacksToAdd = Math.min(4, Math.max(1, Math.ceil(total / 12)));
        for (let k = 0; k < stacksToAdd; k++) {
          if (this.coinVisuals.length < 36) {
            this.coinVisuals.push({
              ox: (Math.random() - 0.5) * 26,
              oy: (Math.random() - 0.5) * 14 - Math.floor(this.coinVisuals.length / 6) * 3
            });
          }
        }
        sound.playRegister();
        this.burst(0.50, 0.28, '#F472B6', 8, `💗 +${total}`);
        this.onScoreAdd(12);

        // Fill Love Fever gauge!
        if (this.feverTimer <= 0) {
          this.feverGauge = Math.min(100, this.feverGauge + 14);
          if (this.feverGauge >= 100) {
            this.feverGauge = 0;
            this.feverTimer = 15;
            sound.playFever();
            this.onToast(this.t('feverReady'));
          }
        }

        firstInQueue.state = 'leaving';
      }
    } else {
      this.checkoutTimer = Math.max(0, this.checkoutTimer - dt);
    }

    // 7. Coin Magnet Pickup (generous magnet range around the 2.5D coin tray!)
    if (this.coinPile > 0 && Math.hypot(this.player.x - 0.31, (this.player.y - 0.285) * 1.35) < 0.22) {
      const amt = this.coinPile;
      this.coinPile = 0;
      this.coinVisuals = [];
      this.onCoinsChange(amt);
      sound.playCoin();
      this.burst(this.player.x, this.player.y - 0.04, '#F59E0B', 10, `🪙 +${amt}`);
    }

    // 8. Progressive Floor Unlock Pad (only the NEXT 1 locked pad is active & visible at a time -> super clean!)
    const activePad = this.pads.find((p) => !p.unlocked);
    const allUnlocked = !activePad;
    if (activePad) {
      activePad.payCd = Math.max(0, activePad.payCd - dt);
      const dist = Math.hypot(this.player.x - activePad.x, (this.player.y - activePad.y) * 1.35);
      if (dist < 0.135 && activePad.payCd <= 0 && st.coins > 0) {
        const remain = activePad.cost - activePad.paid;
        const stepPay = Math.min(remain, st.coins, Math.max(2, Math.ceil(activePad.cost / 22)));
        if (stepPay > 0) {
          activePad.paid += stepPay;
          activePad.payCd = 0.05;
          this.onCoinsChange(-stepPay);
          if (!st.padPaid) st.padPaid = {};
          st.padPaid[activePad.key] = activePad.paid;
          sound.playCoin();
          this.addFlyingItem('coin', this.player.x, this.player.y - 0.03, activePad.x, activePad.y);

          if (activePad.paid >= activePad.cost) {
            activePad.unlocked = true;
            this.unlockFeature(activePad.key);
          }
        }
      }
    }

    if (allUnlocked && !this.branchCleared) {
      this.branchCleared = true;
      this.paused = true;
      sound.playFever();
      this.onBranchClear(st.branch);
    }

    // 9. Update Flying Items & Particles
    for (const f of this.flyingItems) {
      f.t += dt / f.dur;
      if (f.t >= 1 && f.onDone) {
        f.onDone();
        f.onDone = null;
      }
    }
    this.flyingItems = this.flyingItems.filter((f) => f.t < 1);

    for (const pt of this.particles) {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
    }
    this.particles = this.particles.filter((pt) => pt.life > 0);
  }

  unlockFeature(key) {
    const st = this.getState();
    if (!st.unlocks) st.unlocks = {};
    st.unlocks[key] = true;
    sound.playUnlock();

    if (key === 'cashier') {
      this.cashier.unlocked = true;
      this.burst(0.50, 0.22, '#60A5FA', 18, '💙 ' + this.t('unlockCashier'));
    } else if (key === 'stocker') {
      this.stocker.unlocked = true;
      this.burst(0.50, 0.45, '#38BDF8', 18, '💙 ' + this.t('unlockStocker'));
    } else {
      const s = this.stations.find((x) => x.id === key);
      if (s) {
        s.unlocked = true;
        s.makerItems = 3;
        s.shelfItems = 2;
        this.burst(s.sx, s.sy, s.color, 18, '✨ OPEN!');
      }
    }
    this.onScoreAdd(35);
    this.onSave();
  }

  updateBluebearStocker(dt) {
    const b = this.stocker;
    const spd = (0.24 + (this.getState().staffLv - 1) * 0.035) * (this.feverTimer > 0 ? 1.35 : 1);
    const cap = 3 + Math.floor((this.getState().staffLv - 1) / 2);

    if (b.state === 'idle') {
      // Find unlocked station with lowest shelfItems that has makerItems available
      const cand = this.stations
        .filter((s) => s.unlocked && s.shelfItems < 6 && s.makerItems > 0)
        .sort((a, z) => a.shelfItems - z.shelfItems)[0];
      if (cand) {
        b.targetStation = cand;
        b.state = 'toMaker';
      }
    } else if (b.state === 'toMaker' && b.targetStation) {
      const s = b.targetStation;
      const d = this.moveToward(b, s.mx, s.my + 0.05, spd * dt);
      b.phase += dt * 9;
      if (d < 0.03) {
        while (s.makerItems > 0 && b.stack.length < cap) {
          s.makerItems--;
          b.stack.push(s.id);
        }
        b.state = b.stack.length > 0 ? 'toShelf' : 'idle';
      }
    } else if (b.state === 'toShelf' && b.targetStation) {
      const s = b.targetStation;
      const d = this.moveToward(b, s.sx, s.sy - 0.04, spd * dt);
      b.phase += dt * 9;
      if (d < 0.03) {
        while (b.stack.length > 0 && s.shelfItems < 6) {
          b.stack.pop();
          s.shelfItems++;
          this.addFlyingItem(`item_${s.id}`, b.x, b.y - 0.05, s.sx, s.sy);
        }
        b.state = 'idle';
      }
    }
  }

  moveToward(ent, tx, ty, step) {
    const dx = tx - ent.x;
    const dy = ty - ent.y;
    const d = Math.hypot(dx, dy);
    if (d <= step || d < 0.001) {
      ent.x = tx;
      ent.y = ty;
      return 0;
    }
    ent.x += (dx / d) * step;
    ent.y += (dy / d) * step;
    return d - step;
  }

  // ==================== HIGH-CRAFT 2.5D RENDERER ====================
  draw() {
    const ctx = this.ctx;
    ctx.save();

    // 1. Luxury Sunlit Pastel Boutique Backdrop (object-fit: cover)
    const bg = this.sprites.bg;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const imgR = bg.naturalWidth / bg.naturalHeight;
      const canR = this.w / this.h;
      let sx = 0, sy = 0, sw = bg.naturalWidth, sh = bg.naturalHeight;
      if (canR > imgR) {
        sh = bg.naturalWidth / canR;
        sy = (bg.naturalHeight - sh) * 0.25;
      } else {
        sw = bg.naturalHeight * canR;
        sx = (bg.naturalWidth - sw) * 0.5;
      }
      ctx.drawImage(bg, sx, sy, sw, sh, 0, 0, this.w, this.h);
    } else {
      ctx.fillStyle = '#F7E7D5';
      ctx.fillRect(0, 0, this.w, this.h);
    }

    // Subtle warm rose-gold aura during LOVE FEVER
    if (this.feverTimer > 0) {
      ctx.fillStyle = `rgba(244, 114, 182, ${(0.08 + 0.05 * Math.sin(this.time * 6)).toFixed(3)})`;
      ctx.fillRect(0, 0, this.w, this.h);
    }

    // 2. Progressive Floor Unlock Pad (show ONLY the NEXT 1 locked pad for a clean, uncluttered floor!)
    const activePad = this.pads.find((p) => !p.unlocked);
    if (activePad) {
      this.drawUnlockPad(ctx, activePad);
    }

    // 3. Collect all depth-sorted 2.5D entities (Y-sorted back-to-front for authentic 2.5D overlap!)
    const drawList = [];

    // Checkout Counter & Coin Pile
    drawList.push({ y: 0.28, fn: () => this.drawCheckoutCounter(ctx) });
    if (this.cashier.unlocked) {
      drawList.push({ y: 0.215, fn: () => this.drawCharacter(ctx, 'bb', this.cashier.x, this.cashier.y, Math.sin(this.cashier.phase) * 2.5, 0, [], 64) });
    }

    // Unlocked Stationery Makers & Display Shelves
    for (const s of this.stations) {
      if (!s.unlocked) continue;
      drawList.push({ y: s.my, fn: () => this.drawMakerTable(ctx, s) });
      drawList.push({ y: s.sy, fn: () => this.drawDisplayShelf(ctx, s) });
    }

    // Bluebear Stocker
    if (this.stocker.unlocked) {
      drawList.push({
        y: this.stocker.y,
        fn: () => this.drawCharacter(ctx, 'bb', this.stocker.x, this.stocker.y, Math.abs(Math.sin(this.stocker.phase)) * 4.5, Math.sin(this.stocker.phase) * 0.06, this.stocker.stack, 64)
      });
    }

    // Cute Customers
    for (const c of this.customers) {
      drawList.push({ y: c.y, fn: () => this.drawCustomer(ctx, c) });
    }

    // Hero Heartbear Player!
    const walkBob = Math.hypot(this.player.vx, this.player.vy) > 0.02 ? Math.abs(Math.sin(this.player.walkPhase)) * 6 : Math.sin(this.time * 3.5) * 2;
    const walkTilt = Math.hypot(this.player.vx, this.player.vy) > 0.02 ? Math.sin(this.player.walkPhase) * 0.09 : 0;
    drawList.push({
      y: this.player.y,
      fn: () => this.drawCharacter(ctx, 'hb', this.player.x, this.player.y, walkBob, walkTilt, this.player.stack, 74)
    });

    // Sort by Y (back to front) & draw!
    drawList.sort((a, b) => a.y - b.y);
    for (const item of drawList) item.fn();

    // 3.5 Smart Visual Guide (soft dotted path + bouncing arrow to the exact next action!)
    this.drawGuideArrow(ctx);

    // 4. Flying Parabolic Items & Coins
    for (const f of this.flyingItems) {
      const p0 = this.toPx(f.fx, f.fy);
      const p1 = this.toPx(f.tx, f.ty);
      const t = Math.min(1, f.t);
      const x = p0.x + (p1.x - p0.x) * t;
      const y = p0.y + (p1.y - p0.y) * t - Math.sin(t * Math.PI) * 34;
      if (f.imgKey === 'coin') {
        this.drawHeartCoin(ctx, x, y, 8);
      } else {
        const sp = this.sprites[f.imgKey];
        if (sp && sp.complete) ctx.drawImage(sp, x - 16, y - 16, 32, 32);
      }
    }

    // 5. Particles & Pop Labels
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      if (pt.label) {
        ctx.fillStyle = pt.color;
        ctx.font = '900 14px Nunito, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(pt.label, pt.x, pt.y);
      } else {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 6. Floating Rose-Pink Virtual Joystick Ring (appears only while dragging!)
    if (this.joy.active) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.strokeStyle = 'rgba(244, 114, 182, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.joy.ox, this.joy.oy, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(244, 114, 182, 0.85)';
      ctx.beginPath();
      ctx.arc(this.joy.cx, this.joy.cy, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  }

  getNextGuideTarget() {
    const st = this.getState();

    // 1. Coins waiting on the 2.5D coin tray -> go sweep them up!
    if (this.coinPile > 0) {
      return { x: 0.31, y: 0.285, color: '#F59E0B', offsetY: -34 };
    }

    // 2. Customer waiting at checkout & no Bluebear Cashier yet -> go ring them up!
    const waitingAtDesk = this.customers.some(
      (c) => c.state === 'toQueue' && Math.hypot(c.x - 0.50, c.y - 0.355) < 0.08
    );
    if (waitingAtDesk && !this.cashier.unlocked) {
      return { x: 0.50, y: 0.25, color: '#EC4899', offsetY: -38 };
    }

    // 3. Next floor unlock pad is affordable -> go step on it!
    const activePad = this.pads.find((p) => !p.unlocked);
    if (activePad && st.coins >= Math.max(1, activePad.cost - activePad.paid)) {
      return { x: activePad.x, y: activePad.y, color: '#10B981', offsetY: -38 };
    }

    // 4. Carrying goods in hands -> bring them to the matching display shelf!
    if (this.player.stack.length > 0) {
      const carryId = this.player.stack[this.player.stack.length - 1];
      const match = this.stations.find((s) => s.id === carryId && s.unlocked);
      if (match) {
        return { x: match.sx, y: match.sy, color: match.color || '#F472B6', offsetY: -40 };
      }
    }

    // 5. Unlocked maker table has ready goods for a shelf that needs stock -> go pick up!
    const needStock = this.stations
      .filter((s) => s.unlocked && s.shelfItems < 6 && s.makerItems > 0)
      .sort((a, b) => a.shelfItems - b.shelfItems)[0];
    if (needStock) {
      return { x: needStock.mx, y: needStock.my, color: needStock.color || '#F472B6', offsetY: -38 };
    }

    return null;
  }

  drawGuideArrow(ctx) {
    const target = this.getNextGuideTarget();
    if (!target) return;

    const tp = this.toPx(target.x, target.y);
    const pp = this.toPx(this.player.x, this.player.y);
    const distNorm = Math.hypot(this.player.x - target.x, (this.player.y - target.y) * 1.35);

    ctx.save();

    // Soft animated dotted guide path from Heartbear's feet to target (when not already right on top of it)
    if (distNorm > 0.11) {
      ctx.save();
      ctx.strokeStyle = target.color;
      ctx.globalAlpha = 0.42;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.setLineDash([6, 10]);
      ctx.lineDashOffset = -this.time * 36;
      ctx.beginPath();
      ctx.moveTo(pp.x, pp.y + 8);
      ctx.lineTo(tp.x, tp.y + 4);
      ctx.stroke();
      ctx.restore();
    }

    // Pulsing floor target ring
    const ringPulse = 1 + Math.sin(this.time * 5.5) * 0.12;
    ctx.save();
    ctx.strokeStyle = target.color;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(tp.x, tp.y + 8, 28 * ringPulse, 16 * ringPulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Crisp bouncing 2.5D pointer arrow hovering above the target
    const bounce = Math.sin(this.time * 6.5) * 6;
    const ax = tp.x;
    const ay = tp.y + (target.offsetY || -36) + bounce;

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;

    // White outer border + colored heart-pink/gold chevron arrow
    ctx.fillStyle = target.color;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(ax, ay + 14);
    ctx.lineTo(ax - 12, ay - 2);
    ctx.lineTo(ax - 5, ay - 2);
    ctx.lineTo(ax - 5, ay - 14);
    ctx.lineTo(ax + 5, ay - 14);
    ctx.lineTo(ax + 5, ay - 2);
    ctx.lineTo(ax + 12, ay - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  drawHeartCoin(ctx, x, y, r = 7) {
    ctx.save();
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, r, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.arc(x, y, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawUnlockPad(ctx, pad) {
    const p = this.toPx(pad.x, pad.y);
    const pulse = 1 + Math.sin(this.time * 4) * 0.04;
    const r = 30 * pulse;
    const remain = Math.max(0, pad.cost - pad.paid);
    const prog = pad.paid / Math.max(1, pad.cost);

    ctx.save();
    // Soft white-pink glass pad base
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, r * 1.12, r * 0.84, 0, 0, Math.PI * 2);
    ctx.fill();

    // Dashed pastel border
    ctx.strokeStyle = pad.color;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Progress arc
    if (prog > 0) {
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, r * 1.12, r * 0.84, 0, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
      ctx.stroke();
    }

    // 2.5D preview icon of what unlocks
    const sp = this.sprites[pad.icon];
    if (sp && sp.complete) {
      ctx.drawImage(sp, p.x - 16, p.y - 23, 32, 32);
    }

    // Crisp remaining coin pill
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(p.x - 24, p.y + 8, 48, 17, 999);
    ctx.fill();
    ctx.fillStyle = '#FDE047';
    ctx.font = '900 10.5px Nunito, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🪙${remain}`, p.x, p.y + 16.5);
    ctx.restore();
  }

  drawCheckoutCounter(ctx) {
    const p = this.toPx(0.50, 0.28);
    const cw = 96;
    const ch = 40;

    ctx.save();
    // Soft grounded shadow
    ctx.fillStyle = 'rgba(120, 72, 56, 0.22)';
    ctx.beginPath();
    ctx.roundRect(p.x - cw / 2 + 2, p.y - ch / 2 + 10, cw, ch, 14);
    ctx.fill();

    // 2.5D Boutique Counter front face (pastel blush pink + rose-gold trim)
    const frontGrad = ctx.createLinearGradient(0, p.y, 0, p.y + ch / 2 + 8);
    frontGrad.addColorStop(0, '#FBCFE8');
    frontGrad.addColorStop(1, '#F472B6');
    ctx.fillStyle = frontGrad;
    ctx.beginPath();
    ctx.roundRect(p.x - cw / 2, p.y - ch / 2 + 6, cw, ch, 12);
    ctx.fill();

    // Marble cream countertop
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.roundRect(p.x - cw / 2 - 2, p.y - ch / 2 - 4, cw + 4, ch * 0.72, 11);
    ctx.fill();
    ctx.strokeStyle = '#F9A8D4';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Cute pastel cash register on counter
    ctx.fillStyle = '#F472B6';
    ctx.beginPath();
    ctx.roundRect(p.x - 16, p.y - 24, 32, 20, 6);
    ctx.fill();
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(p.x - 11, p.y - 20, 22, 9);

    // Checkout progress ring when ringing up a customer
    if (this.checkoutTimer > 0) {
      const prog = Math.min(1, this.checkoutTimer / 0.55);
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 30, 9, -Math.PI / 2, -Math.PI / 2 + prog * Math.PI * 2);
      ctx.stroke();
    }

    // Luxury 2.5D Boutique Coin Tray placed cleanly to the left of the register (zero overlap!)
    const cp = this.toPx(0.31, 0.285);
    const tw = 44, th = 28;
    // Soft shadow
    ctx.fillStyle = 'rgba(120, 72, 56, 0.18)';
    ctx.beginPath();
    ctx.roundRect(cp.x - tw / 2 + 1, cp.y - th / 2 + 6, tw, th, 10);
    ctx.fill();
    // 2.5D gold tray rim
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.roundRect(cp.x - tw / 2, cp.y - th / 2 + 2, tw, th, 10);
    ctx.fill();
    // Cream velvet tray bed
    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.roundRect(cp.x - tw / 2 + 2, cp.y - th / 2 - 1, tw - 4, th - 3, 8);
    ctx.fill();
    ctx.strokeStyle = '#FCD34D';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    if (this.coinVisuals.length === 0) {
      // Subtle coin emblem when empty so purpose is 100% intuitive
      ctx.globalAlpha = 0.35;
      this.drawHeartCoin(ctx, cp.x, cp.y + 1, 7.5);
      ctx.globalAlpha = 1;
    } else {
      for (const cv of this.coinVisuals) {
        this.drawHeartCoin(ctx, cp.x + cv.ox * 0.6, cp.y + 1 + cv.oy * 0.6, 6.2);
      }
    }
    if (this.coinPile > 0) {
      ctx.fillStyle = '#B45309';
      ctx.font = '900 11px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`🪙${this.coinPile}`, cp.x, cp.y - 18);
    }

    ctx.restore();
  }

  drawMakerTable(ctx, s) {
    const p = this.toPx(s.mx, s.my);
    const w = 64, h = 44;

    ctx.save();
    // Contact shadow
    ctx.fillStyle = 'rgba(120, 72, 56, 0.20)';
    ctx.beginPath();
    ctx.roundRect(p.x - w / 2 + 2, p.y - h / 2 + 10, w, h, 14);
    ctx.fill();

    // 2.5D Pastel Craft Machine base
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.roundRect(p.x - w / 2, p.y - h / 2 + 5, w, h, 13);
    ctx.fill();

    // Cream top surface
    ctx.fillStyle = s.tint;
    ctx.beginPath();
    ctx.roundRect(p.x - w / 2, p.y - h / 2 - 4, w, h * 0.78, 12);
    ctx.fill();
    ctx.strokeStyle = '#FFF';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Production progress bar on front edge
    const prog = Math.min(1, s.prodTimer / s.prodTime);
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    ctx.fillRect(p.x - 20, p.y + 14, 40, 4);
    ctx.fillStyle = '#FFF';
    ctx.fillRect(p.x - 20, p.y + 14, 40 * prog, 4);

    // Stacked 2.5D stationery goods sitting on craft table!
    const sp = this.sprites[`item_${s.id}`];
    if (sp && sp.complete) {
      for (let i = 0; i < s.makerItems; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const ix = p.x - 16 + col * 16;
        const iy = p.y - 10 - row * 10;
        ctx.drawImage(sp, ix - 13, iy - 13, 26, 26);
      }
    }
    ctx.restore();
  }

  drawDisplayShelf(ctx, s) {
    const p = this.toPx(s.sx, s.sy);
    const w = 74, h = 44;

    ctx.save();
    // Contact shadow
    ctx.fillStyle = 'rgba(120, 72, 56, 0.22)';
    ctx.beginPath();
    ctx.roundRect(p.x - w / 2 + 2, p.y - h / 2 + 10, w, h, 14);
    ctx.fill();

    // 2.5D Warm Oak & Cream Boutique Display Stand
    ctx.fillStyle = '#E7B98A';
    ctx.beginPath();
    ctx.roundRect(p.x - w / 2, p.y - h / 2 + 5, w, h, 12);
    ctx.fill();
    ctx.fillStyle = '#FFFDF9';
    ctx.beginPath();
    ctx.roundRect(p.x - w / 2, p.y - h / 2 - 4, w, h * 0.78, 12);
    ctx.fill();
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Ghost icon when shelf is empty (zero-text intuitive hint!)
    const sp = this.sprites[`item_${s.id}`];
    if (sp && sp.complete) {
      if (s.shelfItems === 0) {
        ctx.globalAlpha = 0.28;
        ctx.drawImage(sp, p.x - 15, p.y - 19, 30, 30);
        ctx.globalAlpha = 1;
      } else {
        for (let i = 0; i < s.shelfItems; i++) {
          const col = i % 3;
          const row = Math.floor(i / 3);
          const ix = p.x - 19 + col * 19;
          const iy = p.y - 9 - row * 10;
          ctx.drawImage(sp, ix - 13, iy - 13, 26, 26);
        }
      }
    }
    ctx.restore();
  }

  drawCustomer(ctx, c) {
    const p = this.toPx(c.x, c.y);
    const bob = Math.abs(Math.sin(c.phase)) * 4;
    const tilt = Math.sin(c.phase) * 0.06;
    const sp = this.sprites[c.skin];

    ctx.save();
    // Contact shadow
    ctx.fillStyle = 'rgba(120, 72, 56, 0.24)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4, 21, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2.5D Flocked Customer Sprite
    if (sp && sp.complete) {
      ctx.save();
      ctx.translate(p.x, p.y - 24 - bob);
      ctx.rotate(tilt);
      ctx.drawImage(sp, -29, -29, 58, 58);
      ctx.restore();
    }

    // Crisp visual speech bubble showing wanted item (NO text!)
    if (c.state === 'toShelf' || c.state === 'picking') {
      const bx = p.x + 22;
      const by = p.y - 54 - bob;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.strokeStyle = '#F9A8D4';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx - 16, by - 16, 32, 32, 10);
      ctx.fill();
      ctx.stroke();
      const wantSp = this.sprites[`item_${c.wantId}`];
      if (wantSp && wantSp.complete) {
        ctx.drawImage(wantSp, bx - 12, by - 12, 24, 24);
      }
    } else if (c.state === 'leaving') {
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💖', p.x, p.y - 56 - bob);
    }

    ctx.restore();
  }

  drawCharacter(ctx, spKey, nx, ny, bob, tilt, stack, size = 72) {
    const p = this.toPx(nx, ny);
    const sp = this.sprites[spKey];

    ctx.save();
    // Soft grounded shadow
    ctx.fillStyle = 'rgba(120, 72, 56, 0.28)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 5, size * 0.34, size * 0.12, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2.5D Flocked Heartbear / Bluebear Sprite
    if (sp && sp.complete) {
      ctx.save();
      ctx.translate(p.x, p.y - size * 0.42 - bob);
      ctx.rotate(tilt);
      ctx.drawImage(sp, -size / 2, -size / 2, size, size);
      ctx.restore();
    }

    // Swaying 2.5D Stacked Stationery Tower carried high above head!
    if (stack && stack.length > 0) {
      for (let i = 0; i < stack.length; i++) {
        const gid = stack[i];
        const gSp = this.sprites[`item_${gid}`];
        if (!gSp || !gSp.complete) continue;
        const sway = Math.sin(this.time * 7 + i * 0.5) * (i * 0.9) - (this.player.vx * i * 5);
        const ix = p.x + sway;
        const iy = p.y - size * 0.88 - bob - i * 11;
        ctx.drawImage(gSp, ix - 15, iy - 15, 30, 30);
      }
    }
    ctx.restore();
  }
}
