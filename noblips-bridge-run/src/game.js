import { ECO_WEAPONS } from './data.js?v=20261229v7';
import { sound } from './audio.js?v=20270102v9';

// 60fps 2.5D Perspective Reverse Bridge Defense + Hybrid AUTO Idle Engine
// Noblips runs TOWARD the camera (front face 100% visible!), kicks barrels BACKWARD into a dense pursuing horde of non-recyclable trash, and throws eco-weapons backward!
export class BridgeEcoGame {
  constructor({ canvas, getState, onReward, onStageClear, onGameOver, onArsenalHud, onToast, t }) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.getState = getState;
    this.onReward = onReward;
    this.onStageClear = onStageClear;
    this.onGameOver = onGameOver;
    this.onArsenalHud = onArsenalHud || (() => {});
    this.onToast = onToast;
    this.t = t;

    // Upper-Right 3-Weapon Special Arsenal (Barrel, Bubble Bomb, Bamboo Wind — refills as score rises!)
    this.arsenal = {
      barrel: { count: 3, max: 9, pts: 0, baseNeed: 60 },
      bubble: { count: 2, max: 9, pts: 0, baseNeed: 90 },
      bamboo: { count: 2, max: 9, pts: 0, baseNeed: 120 }
    };
    this.autoSpecialCd = 0;
    this.autoSpecialIdx = 0;
    this._milestonePts = 0;

    this.w = 400;
    this.h = 640;
    this.running = false;
    this.paused = true;
    this.raf = null;
    this.lastTs = 0;

    // Player (front-facing Noblips at bottom of bridge)
    this.playerX = 0.5; // normalized 0..1 across bridge width
    this.targetX = 0.5;
    this.isPointerDown = false;
    this.runAnim = 0;
    this.kickAnim = 0;
    this.mood = 'run'; // 'run' | 'kick' | 'shock' | 'cheer'
    this.moodTimer = 0;

    // Temporary in-stage gate buffs
    this.bonusShots = 0;
    this.fireRateMult = 1;

    // Entities
    this.enemies = [];      // Dense pursuing non-recyclable trash horde!
    this.dyingEnemies = []; // Knocked-back spinning fly-away trash ragdolls!
    this.shatterShards = []; // 360-degree exploding 3D demon fragments!
    this.shockwaves = [];   // Crisp impact shockwave rings!
    this.energyOrbs = [];   // Glowing eco/electric orbs arcing into Left & Right 3D machines!
    this.laserBeams = [];   // Twin 3D optical scanner laser beams!
    this.machineFX = [];    // Big physical rewards arcing out of Left & Right 3D machines!
    this.sidePops = [];     // Brief compact callouts tucked into left/right machine side spaces!
    this.projectiles = [];  // Eco-weapons thrown backward
    this.barrels = [];      // Kickable barrels on bridge (idle or rolling backward!)
    this.gates = [];        // Blue multiplier gates
    this.particles = [];    // Juicy pop particles & floating damage/coin texts

    // Hybrid Side 3D Factory Machines (Left = Auto Weapon Assembler, Right = Coin Jackpot & 15s Turbo Generator!)
    this.leftMachine = { prog: 0, max: 22, flash: 0, craftIdx: 0 };
    this.rightMachine = { prog: 0, max: 900, flash: 0 };
    this.autoCooldown = 0;
    this.scannerTimer = 1.6;

    // Stage wave tracking
    this.stage = 1;
    this.spawned = 0;
    this.targetCount = 65;
    this.killed = 0;
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.spawnTimer = 0;
    this.fireTimer = 0;
    this.noblopyTimer = 0;
    this.noblopyAppear = 0; // 0 = hidden during normal play, 1 = deployed during Boss or 15s AUTO!
    this.barrelTimer = 0;
    this.gateTimer = 3.2;
    this.roadScroll = 0;
    this.shake = 0;

    // Preload official sprites
    this.sprites = {};
    const loadSp = (k, src) => {
      const img = new Image();
      img.src = src;
      this.sprites[k] = img;
    };
    loadSp('run', './assets/chars/nb_25d_run.png?v=20261229v8');
    loadSp('kick', './assets/chars/nb_25d_kick.png?v=20261229v8');
    loadSp('shock', './assets/chars/nb_25d_shock.png?v=20261229v8');
    loadSp('cheer', './assets/chars/nb_25d_cheer.png?v=20261229v8');
    loadSp('head_run', './assets/chars/nb_head_run.png?v=20261229v8');
    loadSp('head_open_base', './assets/chars/nb_head_open_base.png?v=20270102v17');
    loadSp('head_kick', './assets/chars/nb_head_kick.png?v=20261229v8');
    loadSp('head_cheer', './assets/chars/nb_head_cheer.png?v=20261229v9');
    loadSp('np_gray', './assets/chars/np_25d_gray.png?v=20261229v8');
    loadSp('np_pink', './assets/chars/np_25d_pink.png?v=20261229v8');
    loadSp('bg', './assets/ui/eco_conveyor_bg.jpg?v=20270102v17');

    // 8 Diverse Non-Recyclable Trash Monsters + 3D Rendered Black Demon Boss & Minions + Steel Barrel + 4 Eco Weapons + Gate Icons
    loadSp('trash_cup', './assets/chars/trash_25d_cup.png');
    loadSp('trash_bag', './assets/chars/trash_3d_boss.png?v=20270102v9');
    loadSp('trash_ramen', './assets/props/trash_25d_ramen.svg');
    loadSp('trash_bottle', './assets/props/trash_25d_bottle.svg');
    loadSp('trash_can', './assets/props/trash_25d_can.svg');
    loadSp('trash_battery', './assets/props/trash_25d_battery.svg');
    loadSp('trash_diaper', './assets/props/trash_25d_diaper.svg');
    loadSp('trash_mask', './assets/props/trash_25d_mask.svg');
    loadSp('trash_boss', './assets/chars/trash_3d_boss.png?v=20270102v9');
    loadSp('barrel', './assets/props/prop_25d_barrel.svg');
    loadSp('wp_tumbler', './assets/props/wp_tumbler.svg');
    loadSp('wp_ecobag', './assets/props/wp_ecobag.svg');
    loadSp('wp_bubble', './assets/props/wp_bubble.svg');
    loadSp('wp_bamboo', './assets/props/wp_bamboo.svg');
    loadSp('wp_water', './assets/props/wp_water.svg');
    loadSp('gate_shot', './assets/props/gate_shot.svg');
    loadSp('gate_rate', './assets/props/gate_rate.svg');

    this.playerVelX = 0;
    this.stepPhase = 0;
    this.idlePhase = 0;
    this.mouthOpen = 0;
    this.mouthPuff = 0;
    this.blowWindAnim = 0;
    this.blowWindColor = '#6EE7B7';
    this.barrelCharge = 0;

    this.bindInput();
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.w = Math.max(300, Math.round(rect.width));
    this.h = Math.max(400, Math.round(rect.height));
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  bindInput() {
    const updateFromClientX = (clientX) => {
      const rect = this.canvas.getBoundingClientRect();
      const rel = (clientX - rect.left) / Math.max(1, rect.width);
      // Map screen x to bridge normalized lane [0.08, 0.92]
      this.targetX = Math.max(0.08, Math.min(0.92, (rel - 0.12) / 0.76));
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      this.isPointerDown = true;
      updateFromClientX(e.clientX);
    });
    window.addEventListener('pointermove', (e) => {
      if (!this.isPointerDown) return;
      updateFromClientX(e.clientX);
    });
    window.addEventListener('pointerup', () => {
      this.isPointerDown = false;
    });
  }

  // Perspective projection aligned cleanly to the 3D Eco-Sorting Conveyor Belt!
  project(nx, ny) {
    const topY = this.h * 0.24;
    const botY = this.h * 0.96;
    const clamped = Math.max(-0.08, Math.min(1.18, ny));
    const depth = clamped < 0 ? clamped : Math.pow(clamped, 1.12);
    const sy = topY + depth * (botY - topY);
    const halfW = this.w * (0.165 + Math.max(0, depth) * 0.235);
    const sx = this.w * 0.5 + (nx - 0.5) * (halfW * 2);
    const scale = 0.58 + Math.max(0, depth) * 0.56;
    return { x: sx, y: sy, scale, halfW };
  }

  startStage(stageNum) {
    this.stage = stageNum;
    this.enemies = [];
    this.dyingEnemies = [];
    this.shatterShards = [];
    this.shockwaves = [];
    this.energyOrbs = [];
    this.laserBeams = [];
    this.machineFX = [];
    this.sidePops = [];
    this.scannerTimer = 1.6;
    this.throwAnim = 0;
    this.mouthOpen = 0;
    this.mouthPuff = 0;
    this.blowWindAnim = 0;
    this.barrelCharge = 0;
    this.playerVelX = 0;
    this.stepPhase = 0;
    this.projectiles = [];
    this.barrels = [];
    this.gates = [];
    this.particles = [];
    this.bonusShots = 0;
    this.fireRateMult = 1;
    this.playerX = 0.5;
    this.targetX = 0.5;
    this.spawned = 0;
    this.killed = 0;
    this.targetCount = 60 + stageNum * 22; // DENSE HORDE!
    this.bossSpawned = false;
    this.bossDefeated = false;
    this.spawnTimer = 0;
    this.fireTimer = 0;
    this.noblopyTimer = 0;
    this.noblopyAppear = 0;
    this.barrelTimer = 0;
    this.autoSpecialCd = 1.2;
    this.feverTimer = 0;
    this.autoCooldown = 12.0;
    this.feverBarrelCd = 0;
    this.gateTimer = 3.2;
    this.arsenal.barrel.count = Math.max(3, this.arsenal.barrel.count);
    this.arsenal.bubble.count = Math.max(2, this.arsenal.bubble.count);
    this.arsenal.bamboo.count = Math.max(2, this.arsenal.bamboo.count);
    this.syncArsenalHud();
    this.paused = false;

    // Pre-seed a dense wave charging UP from the bottom!
    this.spawnDenseCluster(14);

    if (!this.running) {
      this.running = true;
      this.lastTs = performance.now();
      this.loop(this.lastTs);
    }
  }

  getSpecialRefillTarget(kind) {
    const lv = this.getState().barrelLv || 1;
    const base = this.arsenal[kind]?.baseNeed || 60;
    return Math.max(30, base - (lv - 1) * 5);
  }

  syncArsenalHud() {
    const payload = {};
    for (const key of ['barrel', 'bubble', 'bamboo']) {
      const a = this.arsenal[key];
      payload[key] = {
        count: a.count,
        max: a.max,
        frac: a.pts / this.getSpecialRefillTarget(key)
      };
    }
    this.onArsenalHud(payload);
  }

  addSpecialStock(kind, amount, showPop = true) {
    const a = this.arsenal[kind];
    if (!a) return;
    const before = a.count;
    a.count = Math.min(a.max, a.count + amount);
    this.syncArsenalHud();
    if (a.count > before && showPop) {
      const p = this.project(this.playerX, 0.14);
      const ico = kind === 'barrel' ? '🛢️' : kind === 'bubble' ? '🫧' : '🍃';
      const col = kind === 'barrel' ? '#F59E0B' : kind === 'bubble' ? '#38BDF8' : '#10B981';
      sound.playMerge();
      this.burstParticles(p.x + 26, p.y - 24, col, 8, `+${a.count - before} ${ico}`);
    }
  }

  triggerSpecialWeapon(kind = 'barrel') {
    if (this.paused || !this.running) return false;
    const a = this.arsenal[kind];
    if (!a || a.count <= 0) {
      sound.playOops();
      return false;
    }
    a.count--;
    this.syncArsenalHud();
    if (kind === 'barrel') this.fireMouthBarrel(0);
    else if (kind === 'bubble') this.fireMouthBubbleBomb();
    else if (kind === 'bamboo') this.fireMouthBambooGust();
    return true;
  }

  fireMouthBarrel(spreadVx = 0) {
    const st = this.getState();
    this.mouthOpen = 1.0;
    this.mouthPuff = 1.0;
    this.blowWindAnim = 1.0;
    this.blowWindColor = '#FBBF24';
    this.kickAnim = 1.0;
    this.mood = 'kick';
    this.moodTimer = 0.42;
    sound.playMouthBarrel();

    this.barrels.push({
      nx: this.playerX,
      ny: 0.142,
      vx: spreadVx,
      emergeT: 0,
      kicked: true,
      rot: 0,
      hitsLeft: 20 + st.barrelLv * 7
    });

    const p = this.project(this.playerX, 0.155);
    this.shockwaves.push({ x: p.x, y: p.y - 12, r: 8, maxR: 58, color: '#F59E0B', life: 0.28, maxLife: 0.28 });
    this.burstParticles(p.x, p.y - 6, '#F59E0B', 10, this.t('kickPop'));
  }

  // Giant Soap Bubble Bomb blown from Noblips' mouth -> HUGE wide-area splash blast!
  fireMouthBubbleBomb() {
    const st = this.getState();
    this.mouthOpen = 1.0;
    this.mouthPuff = 1.0;
    this.blowWindAnim = 1.0;
    this.blowWindColor = '#38BDF8';
    this.mood = 'kick';
    this.moodTimer = 0.38;
    sound.playMouthBarrel();

    const dmg = 65 + (st.weaponLv + st.barrelLv) * 24;
    this.projectiles.push({
      nx: this.playerX,
      ny: 0.145,
      vx: 0,
      vy: 0.88,
      emergeT: 0,
      bigScale: 1.75,
      dmg,
      pierce: 4,
      splash: 120,
      knock: 26,
      icon: '🫧',
      spriteKey: 'wp_bubble',
      color: '#38BDF8',
      rot: 0
    });

    const p = this.project(this.playerX, 0.155);
    this.shockwaves.push({ x: p.x, y: p.y - 12, r: 8, maxR: 64, color: '#38BDF8', life: 0.28, maxLife: 0.28 });
    this.burstParticles(p.x, p.y - 6, '#38BDF8', 10, '🫧 POP!');
  }

  // 5-Way Piercing Bamboo Wind Gust blown from Noblips' mouth sweeping ALL 3 bridge lanes!
  fireMouthBambooGust() {
    const st = this.getState();
    this.mouthOpen = 1.0;
    this.mouthPuff = 1.0;
    this.blowWindAnim = 1.0;
    this.blowWindColor = '#10B981';
    this.mood = 'kick';
    this.moodTimer = 0.38;
    sound.playMouthBarrel();

    const dmg = 55 + (st.weaponLv + st.barrelLv) * 20;
    for (const spread of [-0.36, -0.18, 0, 0.18, 0.36]) {
      this.projectiles.push({
        nx: this.playerX + spread * 0.2,
        ny: 0.145,
        vx: spread * 0.95,
        vy: 1.12,
        emergeT: 0,
        bigScale: 1.45,
        dmg,
        pierce: 10,
        splash: 50,
        knock: 34,
        icon: '🍃',
        spriteKey: 'wp_bamboo',
        color: '#10B981',
        rot: 0
      });
    }

    const p = this.project(this.playerX, 0.155);
    this.shockwaves.push({ x: p.x, y: p.y - 12, r: 8, maxR: 64, color: '#10B981', life: 0.28, maxLife: 0.28 });
    this.burstParticles(p.x, p.y - 6, '#10B981', 12, '🍃 GUST!');
  }

  pause() { this.paused = true; }
  resume() {
    this.paused = false;
    this.lastTs = performance.now();
  }

  spawnDenseCluster(count) {
    // 8 Real-World Non-Recyclable Trash Monsters charging UP from the bottom of the bridge!
    const roster = [
      { type: 'cup',     hp: 1.0, spd: 1.04, sz: 42 },
      { type: 'bag',     hp: 1.35, spd: 1.12, sz: 52 },
      { type: 'ramen',   hp: 1.7, spd: 0.85, sz: 46 },
      { type: 'bottle',  hp: 1.1, spd: 1.08, sz: 42 },
      { type: 'can',     hp: 1.4, spd: 0.96, sz: 42 },
      { type: 'battery', hp: 1.6, spd: 0.92, sz: 42 },
      { type: 'diaper',  hp: 1.8, spd: 0.82, sz: 46 },
      { type: 'mask',    hp: 0.85, spd: 1.24, sz: 40 }
    ];
    const baseHp = 12 + (this.stage - 1) * 7;
    for (let i = 0; i < count; i++) {
      if (this.spawned >= this.targetCount) break;
      const pick = roster[Math.floor(Math.random() * roster.length)];
      this.enemies.push({
        type: pick.type,
        szBase: pick.sz,
        nx: 0.08 + Math.random() * 0.84,
        ny: 0.90 + Math.random() * 0.08, // Immediately visible at bottom of bridge!
        hp: Math.round(baseHp * pick.hp),
        maxHp: Math.round(baseHp * pick.hp),
        speed: (0.072 + Math.min(0.05, this.stage * 0.005)) * pick.spd * (0.88 + Math.random() * 0.24),
        wobble: Math.random() * Math.PI * 2,
        isBoss: false,
        hitFlash: 0
      });
      this.spawned++;
    }
  }

  spawnBoss() {
    this.bossSpawned = true;
    const bossHp = Math.round((190 + this.stage * 135) * (1 + this.stage * 0.10));
    this.enemies.push({
      type: 'boss',
      szBase: 124,
      nx: 0.5,
      ny: 0.96, // Giant Boss enters visibly from the bottom!
      hp: bossHp,
      maxHp: bossHp,
      speed: 0.050,
      wobble: 0,
      isBoss: true,
      hitFlash: 0
    });
    sound.playFever();
    this.onToast(this.t('bossWarn'));
  }

  spawnGate() {
    const baseKinds = [
      { kind: 'shot', label: this.t('gateShot'), color: '#2563EB' },
      { kind: 'rate', label: this.t('gateRate'), color: '#0EA5E9' },
      { kind: 'barrel', label: this.t('gateBarrel'), color: '#10B981' }
    ];
    const pick = (this.feverTimer <= 0 && this.autoCooldown <= 0 && Math.random() < 0.05)
      ? { kind: 'auto_fever', label: '⚡ AUTO 15s!', color: '#F59E0B' }
      : baseKinds[Math.floor(Math.random() * baseKinds.length)];
    const side = Math.random() < 0.5 ? 0.28 : 0.72;
    this.gates.push({
      ...pick,
      nx: side,
      ny: 0.88, // Glides UP toward Noblips' defense line!
      used: false
    });
  }

  fireEcoWeapon() {
    const st = this.getState();
    const tierIdx = Math.min(ECO_WEAPONS.length - 1, Math.floor((st.weaponLv - 1) / 2));
    const wDef = ECO_WEAPONS[tierIdx];
    const shots = Math.min(6, 1 + Math.floor((st.weaponLv - 1) / 3) + this.bonusShots);
    const dmg = Math.round(wDef.dmg * (1 + (st.weaponLv - 1) * 0.28));

    // Open Noblips' big mouth & blow eco weapons straight out with SFX & haptics!
    this.mouthOpen = Math.max(this.mouthOpen, 0.56);
    this.mouthPuff = Math.max(this.mouthPuff, 0.48);
    this.blowWindAnim = Math.max(this.blowWindAnim, 0.68);
    if (this.kickAnim <= 0.1) this.blowWindColor = wDef.color || '#6EE7B7';
    sound.playMouthBlow();

    for (let i = 0; i < shots; i++) {
      const spread = shots === 1 ? 0 : (i / (shots - 1) - 0.5) * 0.22;
      this.projectiles.push({
        nx: this.playerX + spread * 0.22,
        ny: 0.145, // Emerges straight from inside Noblips' open mouth!
        vx: spread * 0.68,
        vy: 1.06,
        emergeT: 0,
        dmg,
        pierce: wDef.pierce,
        splash: wDef.splash || 0,
        knock: wDef.knock,
        icon: wDef.icon,
        spriteKey: wDef.spriteKey,
        color: wDef.color,
        rot: 0
      });
    }
  }

  fireNoblopySupport() {
    const st = this.getState();
    if (st.noblopyLv < 1 || this.enemies.length === 0) return;
    const dmg = 14 + st.noblopyLv * 12;
    // Left Gray Noblopy & Right Pink Noblopy at top railings fire water-cannon orbs DOWNWARD!
    [0.04, 0.96].forEach((sideX) => {
      const target = this.enemies[Math.floor(Math.random() * Math.min(10, this.enemies.length))];
      if (!target) return;
      const dx = target.nx - sideX;
      const dy = target.ny - 0.19;
      const len = Math.max(0.01, Math.hypot(dx, dy));
      this.projectiles.push({
        nx: sideX,
        ny: 0.19,
        vx: (dx / len) * 1.15,
        vy: (dy / len) * 1.15,
        emergeT: 1,
        dmg,
        pierce: 2,
        splash: 24,
        knock: 10,
        icon: '💦',
        spriteKey: 'wp_water',
        color: '#38BDF8',
        rot: 0
      });
    });
  }

  burstParticles(x, y, color, count = 6, label = '') {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 40 + Math.random() * 110;
      this.particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 30,
        r: 3 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.25,
        maxLife: 0.7,
        label: ''
      });
    }
    if (label) {
      this.particles.push({
        x, y: y - 10, vx: 0, vy: -55, r: 0, color, life: 0.75, maxLife: 0.75, label
      });
    }
  }

  loop(ts) {
    if (!this.running) return;
    const dt = Math.min(0.05, (ts - this.lastTs) / 1000);
    this.lastTs = ts;

    if (!this.paused) {
      this.update(dt);
    }
    this.draw();
    this.raf = requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    const st = this.getState();
    this.idlePhase += dt * 4.5;
    this.runAnim += dt * 10;
    this.roadScroll = (this.roadScroll + dt * 0.32) % 1;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);
    if (this.kickAnim > 0) this.kickAnim = Math.max(0, this.kickAnim - dt * 3.0);
    if (this.mouthOpen > 0) this.mouthOpen = Math.max(0, this.mouthOpen - dt * 3.6);
    if (this.mouthPuff > 0) this.mouthPuff = Math.max(0, this.mouthPuff - dt * 5.2);
    if (this.blowWindAnim > 0) this.blowWindAnim = Math.max(0, this.blowWindAnim - dt * 4.2);
    if (this.autoSpecialCd > 0) this.autoSpecialCd = Math.max(0, this.autoSpecialCd - dt);
    if (this.feverTimer > 0) {
      this.feverTimer = Math.max(0, this.feverTimer - dt);
      if (this.feverTimer === 0) this.autoCooldown = 28.0;
    } else if (this.autoCooldown > 0) {
      this.autoCooldown = Math.max(0, this.autoCooldown - dt);
    }
    if (this.feverBarrelCd > 0) this.feverBarrelCd = Math.max(0, this.feverBarrelCd - dt);
    if (this.moodTimer > 0) {
      this.moodTimer -= dt;
      if (this.moodTimer <= 0) this.mood = 'run';
    }

    const isAutoFever = this.feverTimer > 0;

    // HYBRID AUTO IDLE STEERING (when AUTO ON or 15s AUTO-FEVER Power-Up is active & user is not manually dragging!)
    if ((st.autoMode || isAutoFever) && !this.isPointerDown) {
      const nearGate = this.gates.find((g) => !g.used && g.ny > 0.10 && g.ny < 0.44);
      if (nearGate) {
        this.targetX = nearGate.nx;
      } else if (this.enemies.length > 0) {
        let closest = this.enemies[0];
        for (const e of this.enemies) if (e.ny < closest.ny) closest = e;
        this.targetX = closest.nx;
      }
    }

    // Rotate & blow special weapons (Barrel, Bubble Bomb, Bamboo Wind) automatically during fever or periodically when stocked!
    const hasBoss = this.enemies.some((e) => e.isBoss);
    if (isAutoFever && this.feverBarrelCd <= 0 && this.enemies.length > 0) {
      const order = ['barrel', 'bubble', 'bamboo'];
      const pick = order[this.autoSpecialIdx++ % order.length];
      if (pick === 'barrel') this.fireMouthBarrel(0);
      else if (pick === 'bubble') this.fireMouthBubbleBomb();
      else this.fireMouthBambooGust();
      this.feverBarrelCd = 0.95;
    } else if (this.autoSpecialCd <= 0 && (this.enemies.length >= 3 || hasBoss)) {
      const order = ['barrel', 'bubble', 'bamboo'];
      for (let k = 0; k < 3; k++) {
        const pick = order[(this.autoSpecialIdx + k) % 3];
        if (this.arsenal[pick].count > 0) {
          this.autoSpecialIdx = (this.autoSpecialIdx + k + 1) % 3;
          this.triggerSpecialWeapon(pick);
          this.autoSpecialCd = st.autoMode ? 1.85 : 2.6;
          break;
        }
      }
    }

    // Smooth lateral movement + tiny chibi waddle phase
    const prevX = this.playerX;
    this.playerX += (this.targetX - this.playerX) * Math.min(1, dt * (isAutoFever ? 16 : 11));
    const instantVel = (this.playerX - prevX) / Math.max(0.001, dt);
    this.playerVelX += (instantVel - this.playerVelX) * Math.min(1, dt * 14);
    const moveSpd = Math.abs(this.playerVelX);
    this.stepPhase += dt * (moveSpd > 0.04 ? (10 + Math.min(14, moveSpd * 10)) : 2.6);

    // 1. DENSE HORDE SPAWNING
    if (this.enemies.length < 10 && this.spawned < this.targetCount && this.spawnTimer > 0.24) {
      this.spawnTimer = 0.24;
    }
    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      if (this.spawned < this.targetCount) {
        const batch = Math.min(10, 6 + Math.floor(this.stage / 2));
        this.spawnDenseCluster(batch);
        this.spawnTimer = Math.max(0.50, 0.95 - this.stage * 0.04);
      } else if (!this.bossSpawned && this.enemies.length < 16) {
        this.spawnBoss();
      }
    }

    // 2. Holographic Multiplier Gates gliding up!
    this.gateTimer -= dt;
    if (this.gateTimer <= 0) {
      this.spawnGate();
      this.gateTimer = 4.6;
    }

    // 3. Auto-blow eco weapons from Noblips' big mouth when enemies are visible!
    this.fireTimer -= dt;
    const baseInterval = Math.max(0.10, 0.24 - st.weaponLv * 0.018);
    const hasVisibleEnemy = this.enemies.some((e) => e.hp > 0 && e.ny <= 0.97);
    if (this.fireTimer <= 0 && hasVisibleEnemy) {
      this.fireEcoWeapon();
      this.fireTimer = baseInterval / (this.fireRateMult * (isAutoFever ? 2.1 : 1));
    }

    // Noblopy side support water cannons: deploy ONLY during Boss battles or 15s AUTO turbo!
    const noblopyActive = isAutoFever || (this.bossSpawned && !this.bossDefeated);
    const targetAppear = noblopyActive ? 1 : 0;
    this.noblopyAppear += (targetAppear - this.noblopyAppear) * Math.min(1, dt * 6.5);
    if (!noblopyActive && this.noblopyAppear < 0.01) this.noblopyAppear = 0;

    this.noblopyTimer -= dt;
    if (noblopyActive && this.noblopyAppear > 0.65 && this.noblopyTimer <= 0 && hasVisibleEnemy) {
      this.fireNoblopySupport();
      this.noblopyTimer = Math.max(0.24, 0.68 - st.noblopyLv * 0.06);
    }

    // Top Twin 3D Optical Scanner Laser Support (locks onto toughest enemy: Boss / Black Demon / high-HP trash!)
    this.scannerTimer -= dt;
    if (this.scannerTimer <= 0 && hasVisibleEnemy) {
      this.fireScannerLasers();
      this.scannerTimer = Math.max(1.25, 2.5 - st.noblopyLv * 0.14);
    }

    if (this.leftMachine.flash > 0) this.leftMachine.flash = Math.max(0, this.leftMachine.flash - dt * 2.4);
    if (this.rightMachine.flash > 0) this.rightMachine.flash = Math.max(0, this.rightMachine.flash - dt * 2.4);

    // 4. Update holographic gates
    for (const g of this.gates) {
      g.ny -= dt * 0.23;
      if (!g.used && g.ny >= 0.06 && g.ny <= 0.26 && Math.abs(g.nx - this.playerX) < 0.22) {
        g.used = true;
        sound.playMerge();
        const p = this.project(g.nx, g.ny);
        this.burstParticles(p.x, p.y, g.color, 14, g.label);
        if (g.kind === 'shot') this.bonusShots = Math.min(4, this.bonusShots + 1);
        else if (g.kind === 'rate') this.fireRateMult = Math.min(2.6, this.fireRateMult + 0.35);
        else if (g.kind === 'barrel') {
          this.addSpecialStock('barrel', 1, false);
          this.addSpecialStock('bubble', 1, false);
          this.addSpecialStock('bamboo', 1, false);
          this.fireMouthBarrel(0);
        } else if (g.kind === 'auto_fever') {
          this.feverTimer = 15.0;
          this.feverBarrelCd = 0.05;
          sound.playFever();
        }
      }
    }
    this.gates = this.gates.filter((g) => !g.used && g.ny > -0.05);

    // 5. Update giant mouth-blown steel barrels rolling straight down the bridge!
    for (const b of this.barrels) {
      b.emergeT = Math.min(1, (b.emergeT ?? 1) + dt * 8.5);
      b.nx = Math.max(0.06, Math.min(0.94, b.nx + (b.vx || 0) * dt));
      b.ny += dt * 0.96;
      b.rot += dt * 18;
      const barrelDmg = 48 + st.barrelLv * 30;
      for (const e of this.enemies) {
        if (e.hp <= 0 || e.ny > 0.96) continue;
        if (Math.abs(e.ny - b.ny) < 0.085 && Math.abs(e.nx - b.nx) < (e.isBoss ? 0.23 : 0.18)) {
          e.hp -= barrelDmg;
          e.ny = Math.min(0.95, e.ny + (e.isBoss ? 0.035 : 0.12));
          e.hitFlash = 0.16;
          e.hitSquash = 1.0;
          b.hitsLeft--;
          const dirX = (e.nx >= b.nx ? 1 : -1) * (0.6 + Math.random() * 0.8);
          if (e.hp <= 0) this.handleEnemyKill(e, dirX, true);
          if (b.hitsLeft <= 0) break;
        }
      }
    }
    this.barrels = this.barrels.filter((b) => b.ny > -0.05 && b.ny < 1.00 && b.hitsLeft > 0);

    // 6. Update eco projectiles emerging from Noblips' mouth & flying downward
    for (const pr of this.projectiles) {
      pr.emergeT = Math.min(1, (pr.emergeT ?? 1) + dt * 12);
      pr.nx += pr.vx * dt;
      pr.ny += pr.vy * dt;
      pr.rot += dt * 12;
      for (const e of this.enemies) {
        if (e.hp <= 0 || pr.pierce <= 0 || e.ny > 0.96) continue;
        const hitR = e.isBoss ? 0.19 : 0.105;
        if (Math.abs(e.ny - pr.ny) < 0.06 && Math.abs(e.nx - pr.nx) < hitR) {
          e.hp -= pr.dmg;
          e.hitFlash = 0.13;
          e.hitSquash = 1.0;
          e.ny = Math.min(0.95, e.ny + (pr.knock * 0.0014) * (e.isBoss ? 0.22 : 1));
          pr.pierce--;
          const hp = this.project(e.nx, e.ny);
          this.shockwaves.push({ x: hp.x, y: hp.y - 14, r: 6, maxR: 26 * hp.scale, color: pr.color || '#38BDF8', life: 0.18, maxLife: 0.18 });
          const dirX = (e.nx - pr.nx) * 6 + (Math.random() - 0.5) * 1.1;
          if (pr.splash > 0) {
            for (const o of this.enemies) {
              if (o !== e && o.hp > 0 && o.ny <= 0.96 && Math.hypot(o.nx - e.nx, o.ny - e.ny) < 0.14) {
                o.hp -= Math.round(pr.dmg * 0.55);
                o.hitFlash = 0.1;
                o.hitSquash = 0.85;
                if (o.hp <= 0) this.handleEnemyKill(o, (o.nx - e.nx) * 7, false);
              }
            }
          }
          if (e.hp <= 0) this.handleEnemyKill(e, dirX, false);
        }
      }
    }
    this.projectiles = this.projectiles.filter((p) => p.pierce > 0 && p.ny > -0.08 && p.ny < 0.98 && p.nx > -0.1 && p.nx < 1.1);

    // 7. Update enemies (dense swarm riding UP conveyor — scanner-slowed enemies move at 0.48x!)
    for (const e of this.enemies) {
      if (e.hp <= 0) continue;
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      const slowMult = e.slowTimer > 0 ? 0.48 : 1;
      e.ny -= e.speed * slowMult * dt;
      e.wobble += dt * 8;
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.hitSquash > 0) e.hitSquash = Math.max(0, e.hitSquash - dt * 6.5);
      if (e.type === 'bag') {
        e.nx = Math.max(0.08, Math.min(0.92, e.nx + Math.sin(e.wobble) * 0.08 * dt));
      }
      if (e.ny <= -0.02) {
        const pen = e.isBoss ? -15 : -2;
        e.hp = 0;
        this.killed++;
        this.onReward(0, pen);
        const pp = this.project(e.nx, 0.04);
        this.particles.push({
          x: pp.x,
          y: pp.y - 10,
          vx: 0,
          vy: -36,
          r: 0,
          color: '#FB7185',
          life: 0.65,
          maxLife: 0.65,
          label: `${pen}`
        });
      }
    }
    if (this.throwAnim > 0) this.throwAnim = Math.max(0, this.throwAnim - dt * 4.6);

    this.enemies = this.enemies.filter((e) => e.hp > 0);

    // 7b. Update flying knocked-back dying trash ragdolls & 360° exploding 3D demon shards!
    for (const d of this.dyingEnemies) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += d.grav * dt;
      d.rot += d.rotSpd * dt;
      d.life -= dt;
    }
    this.dyingEnemies = this.dyingEnemies.filter((d) => d.life > 0);

    for (const sh of this.shatterShards) {
      sh.x += sh.vx * dt;
      sh.y += sh.vy * dt;
      sh.vy += sh.grav * dt;
      sh.rot += sh.rotSpd * dt;
      sh.life -= dt;
    }
    this.shatterShards = this.shatterShards.filter((sh) => sh.life > 0);

    // 7b2. Update Energy Orbs arcing into Left & Right 3D Hybrid Machines!
    for (const orb of this.energyOrbs) {
      orb.t += dt / orb.dur;
      if (orb.t >= 1) {
        if (orb.side === 'left') this.feedLeftMachine(orb.val);
        else this.feedRightMachine(orb.val);
      }
    }
    this.energyOrbs = this.energyOrbs.filter((o) => o.t < 1);

    // 7b3. Update Twin Top 3D Optical Scanner Laser Beams & Big Side-Machine Payoff FX!
    for (const lb of this.laserBeams) lb.life -= dt;
    this.laserBeams = this.laserBeams.filter((lb) => lb.life > 0);

    for (const fx of this.machineFX) {
      fx.t += dt / fx.dur;
      fx.rot = (fx.rot || 0) + dt * 8;
    }
    this.machineFX = this.machineFX.filter((fx) => fx.t < 1);

    for (const sp of this.sidePops) sp.life -= dt;
    this.sidePops = this.sidePops.filter((sp) => sp.life > 0);

    // 7c. Update expanding impact shockwaves
    for (const sw of this.shockwaves) {
      sw.life -= dt;
      const prog = 1 - Math.max(0, sw.life / sw.maxLife);
      sw.r = 6 + (sw.maxR - 6) * prog;
    }
    this.shockwaves = this.shockwaves.filter((sw) => sw.life > 0);

    // 8. Particles
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);

    // 9. Stage Clear Check
    if (this.bossSpawned && this.enemies.length === 0 && !this.bossDefeated) {
      this.bossDefeated = true;
      this.paused = true;
      this.mood = 'cheer';
      sound.playFever();
      this.onStageClear(this.stage);
    }
  }

  // Top Twin 3D Optical Scanners fire cyan laser beams at the toughest enemy (Boss / Demon / high-HP)!
  fireScannerLasers() {
    const st = this.getState();
    const visible = this.enemies.filter((e) => e.hp > 0 && e.ny > 0.14 && e.ny <= 0.94);
    if (visible.length === 0) return;
    visible.sort((a, b) => {
      const pa = (a.isBoss ? 1000 : a.type === 'bag' ? 500 : 0) + a.hp;
      const pb = (b.isBoss ? 1000 : b.type === 'bag' ? 500 : 0) + b.hp;
      return pb - pa;
    });
    const target = visible[0];
    const tp = this.project(target.nx, target.ny);
    const dmg = 26 + st.noblopyLv * 15;
    target.hp -= dmg;
    target.hitFlash = 0.22;
    target.slowTimer = 2.0;

    const lSrc = { x: this.w * 0.26, y: this.h * 0.165 };
    const rSrc = { x: this.w * 0.74, y: this.h * 0.165 };
    this.laserBeams.push(
      { x1: lSrc.x, y1: lSrc.y, x2: tp.x, y2: tp.y - 16, life: 0.36, maxLife: 0.36, hasReticle: true },
      { x1: rSrc.x, y1: rSrc.y, x2: tp.x, y2: tp.y - 16, life: 0.36, maxLife: 0.36, hasReticle: false }
    );
    this.shockwaves.push({ x: tp.x, y: tp.y - 16, r: 8, maxR: 48 * tp.scale, color: '#38BDF8', life: 0.28, maxLife: 0.28 });
    sound.playSplash();
    if (target.hp <= 0) this.handleEnemyKill(target, 0, false);
  }

  // Left 3D Machine (Eco Weapon Assembler): every 10 cleared trash -> crafts +1 Special Weapon & launches a huge visible weapon arc!
  feedLeftMachine(val = 1) {
    const m = this.leftMachine;
    m.prog += val;
    if (m.prog >= m.max) {
      m.prog -= m.max;
      m.flash = 1.0;
      const order = ['barrel', 'bubble', 'bamboo'];
      const kind = order[m.craftIdx++ % order.length];
      this.addSpecialStock(kind, 1, false);
      const lx = this.w * 0.115;
      const ly = this.h * 0.44;
      const spKey = kind === 'barrel' ? 'barrel' : kind === 'bubble' ? 'wp_bubble' : 'wp_bamboo';
      const ico = kind === 'barrel' ? '🛢️' : kind === 'bubble' ? '🫧' : '🍃';
      const targetY = kind === 'barrel' ? this.h * 0.11 : kind === 'bubble' ? this.h * 0.19 : this.h * 0.27;

      // Big 44px physical weapon shoots out of the Left 3D Machine and arcs all the way to the upper-right arsenal!
      this.machineFX.push({
        kind: 'weapon',
        spKey,
        fx: lx, fy: ly,
        tx: this.w - 34, ty: targetY,
        t: 0, dur: 0.68, rot: 0
      });
      this.shockwaves.push({ x: lx, y: ly, r: 10, maxR: 62, color: '#10B981', life: 0.38, maxLife: 0.38 });
      this.sidePops = this.sidePops.filter((sp) => sp.side !== 'left');
      this.sidePops.push({ side: 'left', text: `♻️ ${ico} +1`, color: '#10B981', life: 0.85, maxLife: 0.85 });
      sound.playMerge();
      this.burstParticles(lx, ly, '#10B981', 14);
    }
  }

  // Right 3D Machine (Eco Generator): charges during normal play -> BIG Golden Coin Fountain + 15s AUTO Turbo!
  feedRightMachine(val = 5) {
    if (this.feverTimer > 0 || this.autoCooldown > 0) return;
    const m = this.rightMachine;
    m.prog += val;
    if (m.prog >= m.max) {
      m.prog = 0;
      m.flash = 1.0;
      const jackpot = 60 + this.stage * 20;
      this.onReward(jackpot, 30);
      this.feverTimer = 15.0;
      this.feverBarrelCd = 0.05;
      const rx = this.w * 0.885;
      const ry = this.h * 0.44;

      // Erupt a 10-coin golden fountain arcing from the Right 3D Machine to the top-left Coin HUD!
      for (let i = 0; i < 10; i++) {
        this.machineFX.push({
          kind: 'coin',
          fx: rx + (Math.random() - 0.5) * 20,
          fy: ry + (Math.random() - 0.5) * 14,
          tx: 52 + (Math.random() - 0.5) * 24,
          ty: 18,
          t: -i * 0.05, dur: 0.65, rot: 0
        });
      }
      this.shockwaves.push({ x: rx, y: ry, r: 12, maxR: 72, color: '#F59E0B', life: 0.42, maxLife: 0.42 });
      this.sidePops = this.sidePops.filter((sp) => sp.side !== 'right');
      this.sidePops.push({ side: 'right', text: `⚡ +🪙${jackpot}`, color: '#F59E0B', life: 1.0, maxLife: 1.0 });
      sound.playFever();
      this.burstParticles(rx, ry, '#F59E0B', 18);
    }
  }

  handleEnemyKill(e, dirX = 0, isBarrel = false) {
    this.killed++;
    const p = this.project(e.nx, e.ny);
    const sz = (e.szBase || (e.isBoss ? 124 : 42)) * p.scale;
    const coinVal = e.isBoss ? 120 + this.stage * 45 : 3 + Math.floor(this.stage * 0.8);
    const scoreVal = e.isBoss ? 120 : 8;
    this.onReward(coinVal, scoreVal);

    // Send glowing Eco Orb into Left 3D Machine (Auto Weapon Assembler), and Electric Orb into Right Machine when not in AUTO or cooldown!
    const canChargeRight = this.feverTimer <= 0 && this.autoCooldown <= 0;
    const rVal = e.isBoss ? 120 : e.type === 'bag' ? 12 : e.type === 'battery' ? 10 : 3;
    if (this.energyOrbs.length < 28) {
      this.energyOrbs.push({
        side: 'left',
        fx: p.x, fy: p.y - sz * 0.35,
        tx: this.w * 0.115, ty: this.h * 0.44,
        t: 0, dur: 0.42,
        color: '#34D399',
        val: e.isBoss ? 6 : 1
      });
      if (canChargeRight) {
        this.energyOrbs.push({
          side: 'right',
          fx: p.x, fy: p.y - sz * 0.35,
          tx: this.w * 0.885, ty: this.h * 0.44,
          t: 0, dur: 0.46,
          color: '#FBBF24',
          val: rVal
        });
      }
    } else {
      this.feedLeftMachine(e.isBoss ? 6 : 1);
      if (canChargeRight) this.feedRightMachine(rVal);
    }

    // Refill all 3 Special Weapons (Barrel, Bubble Bomb, Bamboo Wind) as trash-clearing score rises!
    for (const key of ['barrel', 'bubble', 'bamboo']) {
      const a = this.arsenal[key];
      const need = this.getSpecialRefillTarget(key);
      if (a.count < a.max) {
        a.pts += scoreVal;
        let gained = 0;
        while (a.pts >= need && a.count + gained < a.max) {
          a.pts -= need;
          gained++;
        }
        if (gained > 0) this.addSpecialStock(key, gained, true);
      }
    }
    this.syncArsenalHud();

    // Shake bridge ONLY on big score milestones (every 250 pts) or Giant Boss defeat -> zero dizziness!
    this._milestonePts = (this._milestonePts || 0) + scoreVal;
    if (this._milestonePts >= 250) {
      this._milestonePts -= 250;
      this.shake = Math.max(this.shake, 10);
    }

    const isDemon = e.isBoss || e.type === 'bag';
    if (isDemon) {
      // 3D DEMON "펑!!" EXPLOSION: shatters into spinning 3D pieces flying in ALL 360° directions!
      const grid = e.isBoss ? 4 : 3;
      const cx = p.x;
      const cy = p.y - sz * 0.46;
      const cellSz = sz / grid;
      for (let gy = 0; gy < grid; gy++) {
        for (let gx = 0; gx < grid; gx++) {
          const ox = (gx - (grid - 1) * 0.5) * cellSz;
          const oy = (gy - (grid - 1) * 0.5) * cellSz;
          const ang = Math.atan2(oy, ox) + (Math.random() - 0.5) * 0.55;
          const spd = (e.isBoss ? 220 : 165) + Math.random() * (e.isBoss ? 180 : 115);
          this.shatterShards.push({
            spKey: 'trash_boss',
            gx, gy, grid,
            x: cx + ox,
            y: cy + oy,
            sz: cellSz * (0.95 + Math.random() * 0.35),
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - (e.isBoss ? 130 : 85),
            grav: 620,
            rot: Math.random() * Math.PI * 2,
            rotSpd: (Math.random() < 0.5 ? -1 : 1) * (10 + Math.random() * 14),
            life: e.isBoss ? 1.05 : 0.72,
            maxLife: e.isBoss ? 1.05 : 0.72
          });
        }
      }

      // Double fiery crimson-gold explosion shockwave rings!
      this.shockwaves.push({
        x: cx, y: cy, r: 10,
        maxR: (e.isBoss ? 145 : 68) * p.scale,
        color: '#EF4444',
        life: e.isBoss ? 0.48 : 0.30,
        maxLife: e.isBoss ? 0.48 : 0.30
      });
      this.shockwaves.push({
        x: cx, y: cy, r: 6,
        maxR: (e.isBoss ? 105 : 48) * p.scale,
        color: '#FBBF24',
        life: e.isBoss ? 0.36 : 0.22,
        maxLife: e.isBoss ? 0.36 : 0.22
      });

      this.burstParticles(cx, cy, '#EF4444', e.isBoss ? 26 : 12, e.isBoss ? `💥 +🪙${coinVal}` : '💥 펑!');
      this.burstParticles(cx, cy, '#F97316', e.isBoss ? 18 : 8, '');
      if (e.isBoss) this.shake = Math.max(this.shake, 18);
      sound.playDemonExplode(e.isBoss);
      return;
    }

    // Launch regular knocked-back trash flying AWAY spinning end-over-end!
    const side = dirX !== 0 ? dirX : (Math.random() < 0.5 ? -1 : 1) * (0.55 + Math.random() * 0.9);
    const power = isBarrel ? 1.55 : 1.0;
    this.dyingEnemies.push({
      spKey: `trash_${e.type}`,
      x: p.x,
      y: p.y - sz * 0.44,
      sz,
      vx: side * (145 + Math.random() * 95) * power,
      vy: -(115 + Math.random() * 75) * power,
      grav: 680,
      rot: 0,
      rotSpd: (side >= 0 ? 1 : -1) * (11 + Math.random() * 8) * power,
      life: 0.58,
      maxLife: 0.58
    });

    this.shockwaves.push({
      x: p.x,
      y: p.y - sz * 0.36,
      r: 8,
      maxR: (isBarrel ? 54 : 36) * p.scale,
      color: isBarrel ? '#FB923C' : '#34D399',
      life: 0.24,
      maxLife: 0.24
    });

    this.burstParticles(p.x, p.y - sz * 0.35, isBarrel ? '#FB923C' : '#34D399', 7, '');
    sound.playTrashClear(false, isBarrel);
  }

  drawBridgeBackdrop(ctx) {
    const w = this.w;
    const h = this.h;

    // 1. Full High-Craft 3D Rendered Eco-Sorting Conveyor Factory Backdrop (object-fit: cover)
    const bg = this.sprites.bg;
    if (bg && bg.complete && bg.naturalWidth > 0) {
      const imgRatio = bg.naturalWidth / bg.naturalHeight;
      const canvasRatio = w / h;
      let sx = 0, sy = 0, sw = bg.naturalWidth, sh = bg.naturalHeight;
      if (canvasRatio > imgRatio) {
        sh = bg.naturalWidth / canvasRatio;
        sy = (bg.naturalHeight - sh) * 0.36;
      } else {
        sw = bg.naturalHeight * canvasRatio;
        sx = (bg.naturalWidth - sw) * 0.5;
      }
      ctx.drawImage(bg, sx, sy, sw, sh, 0, 0, w, h);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#E2E8F0');
      grad.addColorStop(1, '#334155');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Live 60fps Animated Conveyor Motion Overlay (moving rubber slat highlights & upward cyan LED chevrons!)
    // Moves UPWARD (1 -> 0) matching the exact direction the conveyor carries non-recyclable trash!
    const beltT = this.roadScroll;
    ctx.save();
    for (let i = 0; i < 11; i++) {
      const ny = (1 - (((i / 11) + beltT * 0.36) % 1));
      if (ny < 0.04 || ny > 0.99) continue;
      const pL = this.project(0.06, ny);
      const pR = this.project(0.94, ny);
      const pC = this.project(0.5, ny);

      // Subtle moving metallic slat sheen across the 3D belt
      ctx.strokeStyle = `rgba(255, 255, 255, ${(0.08 + ny * 0.10).toFixed(2)})`;
      ctx.lineWidth = 1.4 + ny * 1.8;
      ctx.beginPath();
      ctx.moveTo(pL.x, pL.y);
      ctx.lineTo(pR.x, pR.y);
      ctx.stroke();

      // Glowing mint-cyan upward direction chevron ("▲") in the center of every 2nd belt segment
      if (i % 2 === 0) {
        const cw = 10 + ny * 18;
        const ch = 4 + ny * 7;
        ctx.strokeStyle = `rgba(56, 189, 248, ${(0.18 + ny * 0.24).toFixed(2)})`;
        ctx.lineWidth = 2 + ny * 1.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(pC.x - cw, pC.y + ch);
        ctx.lineTo(pC.x, pC.y - ch * 0.5);
        ctx.lineTo(pC.x + cw, pC.y + ch);
        ctx.stroke();
      }
    }

    // 3. Soft Pulsing Cyan-Mint LED Guide Strips along left & right 3D conveyor rails
    const ledGlow = 0.35 + 0.22 * Math.sin(this.idlePhase * 1.6);
    ctx.strokeStyle = `rgba(56, 189, 248, ${ledGlow.toFixed(2)})`;
    ctx.lineWidth = 2.6;
    for (const edge of [0.02, 0.98]) {
      const p0 = this.project(edge, 0.02);
      const p1 = this.project(edge, 1.02);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }

    // 4. Sculpted 3D Metallic "NOBLIPS ECO FACTORY" Overhead Gantry Crest Plaque (above Noblips!)
    const archMidX = w * 0.5;
    const plaqueW = Math.min(w * 0.58, 224);
    const plaqueH = 26;
    const plaqueY = Math.max(30, h * 0.068);

    // Sculpted Noblips Medallion Crown centered atop the metallic plaque
    const crestY = plaqueY - 10;
    const crestGrad = ctx.createRadialGradient(archMidX - 4, crestY - 4, 2, archMidX, crestY, 18);
    crestGrad.addColorStop(0, '#FFFDF9');
    crestGrad.addColorStop(0.65, '#F8D6DE');
    crestGrad.addColorStop(1, '#D88B9D');
    ctx.fillStyle = crestGrad;
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(archMidX, crestY, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    const crestSp = this.sprites.head_run;
    if (crestSp && crestSp.complete && crestSp.naturalWidth > 0) {
      ctx.drawImage(crestSp, archMidX - 13, crestY - 12.5, 26, 25);
    }

    // Brushed Dark-Steel & Glowing Mint-Bordered Industrial Nameplate
    ctx.shadowColor = 'rgba(15, 23, 42, 0.36)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    const signGrad = ctx.createLinearGradient(archMidX, plaqueY, archMidX, plaqueY + plaqueH);
    signGrad.addColorStop(0, '#475569');
    signGrad.addColorStop(0.5, '#334155');
    signGrad.addColorStop(1, '#0F172A');
    ctx.fillStyle = signGrad;
    ctx.strokeStyle = '#7DD3FC';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(archMidX - plaqueW * 0.5, plaqueY, plaqueW, plaqueH, 999);
    ctx.fill();
    ctx.stroke();

    // Rivet LED indicator dots on left & right of plaque
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.fillStyle = '#34D399';
    ctx.beginPath();
    ctx.arc(archMidX - plaqueW * 0.5 + 11, plaqueY + plaqueH * 0.5, 3, 0, Math.PI * 2);
    ctx.arc(archMidX + plaqueW * 0.5 - 11, plaqueY + plaqueH * 0.5, 3, 0, Math.PI * 2);
    ctx.fill();

    // Embossed English Typography: "NOBLIPS ECO FACTORY"
    ctx.fillStyle = '#F8FAFC';
    const fontSize = Math.max(10.5, Math.min(13.5, plaqueW * 0.068));
    ctx.font = `900 ${fontSize.toFixed(1)}px Nunito, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('NOBLIPS ECO FACTORY', archMidX, plaqueY + plaqueH * 0.52);

    // 5. Live Interactive Gauges Mounted Directly on Left & Right 3D Factory Machines!
    const drawMachineGauge = (cx, cy, frac, color, glowCol, icon, flash, labelText = '') => {
      const r = 21;
      const scale = 1 + flash * 0.22;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scale, scale);

      // Soft glowing aura when charging or triggering
      if (flash > 0.05 || frac > 0.7) {
        const aura = ctx.createRadialGradient(0, 0, 6, 0, 0, r + 14);
        aura.addColorStop(0, glowCol);
        aura.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, 0, r + 14, 0, Math.PI * 2);
        ctx.fill();
      }

      // Dark 3D brushed-glass gauge bezel
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Circular progress arc
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
      ctx.stroke();

      if (frac > 0.01) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 4.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, r - 4, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, frac));
        ctx.stroke();
      }

      // Center icon
      ctx.font = '16px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(icon, 0, -2);

      // Crisp live readout label directly under the machine gauge ("7/10" or "68%")
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.beginPath();
      ctx.roundRect(-24, r + 3, 48, 16, 999);
      ctx.fill();
      ctx.fillStyle = color;
      ctx.font = '900 10px Nunito, sans-serif';
      ctx.fillText(labelText, 0, r + 11.5);
      ctx.restore();
    };

    // Left 3D Machine: ♻️ Auto Special Weapon Assembler ("7/10")
    drawMachineGauge(
      w * 0.115, h * 0.44,
      this.leftMachine.prog / this.leftMachine.max,
      '#34D399', 'rgba(52, 211, 153, 0.55)', '♻️', this.leftMachine.flash,
      `${Math.min(this.leftMachine.max, Math.floor(this.leftMachine.prog))}/${this.leftMachine.max}`
    );
    // Right 3D Machine: ⚡ Coin Jackpot & 15s AUTO Turbo Generator ("68%" or "AUTO")
    const rightPct = this.feverTimer > 0 ? 'AUTO' : `${Math.min(99, Math.floor((this.rightMachine.prog / this.rightMachine.max) * 100))}%`;
    drawMachineGauge(
      w * 0.885, h * 0.44,
      this.feverTimer > 0 ? (this.feverTimer / 15.0) : (this.rightMachine.prog / this.rightMachine.max),
      '#FBBF24', 'rgba(251, 191, 36, 0.58)', '⚡', this.rightMachine.flash,
      rightPct
    );

    ctx.restore();
  }

  draw() {
    const ctx = this.ctx;
    ctx.save();
    if (this.shake > 0) {
      ctx.translate((Math.random() - 0.5) * this.shake, (Math.random() - 0.5) * this.shake);
    }

    // 1 & 2. Rich Scenic City-River Backdrop + 3D Suspension Bridge Deck
    this.drawBridgeBackdrop(ctx);

    // 3. 3D Holographic Multiplier Gates with Detailed 2.5D Icons (NO font text!)
    for (const g of this.gates) {
      const p = this.project(g.nx, g.ny);
      const gw = p.halfW * 0.86;
      const gh = 48 * p.scale;
      const leftX = p.x - gw / 2;
      const rightX = p.x + gw / 2;
      const topY = p.y - gh;

      // Translucent holographic energy field
      const gateGrad = ctx.createLinearGradient(0, topY, 0, p.y);
      gateGrad.addColorStop(0, g.color + 'CC');
      gateGrad.addColorStop(0.5, g.color + '77');
      gateGrad.addColorStop(1, g.color + '28');
      ctx.fillStyle = gateGrad;
      ctx.beginPath();
      ctx.roundRect(leftX, topY, gw, gh, 8);
      ctx.fill();

      // Top energy header bar
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(leftX, topY, gw, Math.max(3, 4 * p.scale));

      // 3D metallic gate pillars (left & right)
      const pw = Math.max(4, 6 * p.scale);
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(leftX - pw * 0.5, topY - 2, pw, gh + 4);
      ctx.fillRect(rightX - pw * 0.5, topY - 2, pw, gh + 4);
      ctx.fillStyle = g.color;
      ctx.beginPath();
      ctx.arc(leftX, topY, pw * 0.65, 0, Math.PI * 2);
      ctx.arc(rightX, topY, pw * 0.65, 0, Math.PI * 2);
      ctx.fill();

      // Detailed 2.5D illustrated power-up icon centered inside gate!
      if (g.kind === 'auto_fever') {
        const cx = p.x;
        const cy = topY + gh * 0.5;
        const r = gh * 0.36;
        ctx.save();
        ctx.fillStyle = '#FEF08A';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Crisp lightning bolt emblem
        ctx.fillStyle = '#EA580C';
        ctx.beginPath();
        ctx.moveTo(cx + 2, cy - r * 0.65);
        ctx.lineTo(cx - r * 0.42, cy + r * 0.08);
        ctx.lineTo(cx + 0.5, cy + r * 0.08);
        ctx.lineTo(cx - 2, cy + r * 0.68);
        ctx.lineTo(cx + r * 0.44, cy - r * 0.08);
        ctx.lineTo(cx - 0.5, cy - r * 0.08);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        const iconKey = g.kind === 'shot' ? 'gate_shot' : g.kind === 'rate' ? 'gate_rate' : 'barrel';
        const gSp = this.sprites[iconKey];
        const icoSz = gh * 0.86;
        if (gSp && gSp.complete && gSp.naturalWidth > 0) {
          ctx.drawImage(gSp, p.x - icoSz / 2, topY + (gh - icoSz) / 2, icoSz, icoSz);
        }
      }
    }

    // 4. Sort & Draw Dense 8-Type Non-Recyclable 2.5D Trash Horde (back-to-front painter's order!)
    const sortedEnemies = [...this.enemies].sort((a, b) => a.ny - b.ny);
    for (const e of sortedEnemies) {
      const p = this.project(e.nx, e.ny);
      const sz = (e.szBase || (e.isBoss ? 108 : 42)) * p.scale;
      const hop = Math.abs(Math.sin(e.wobble)) * (e.isBoss ? 6 : 4.5) * p.scale;
      const waddle = Math.sin(e.wobble) * (e.isBoss ? 0.06 : 0.11);
      const sq = e.hitSquash || 0;

      // Soft road contact shadow
      ctx.fillStyle = 'rgba(15,23,42,0.28)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, sz * 0.34, sz * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();

      // 2.5D Matte Trash Monster Sprite with snappy squash-and-stretch hit recoil!
      const spKey = e.isBoss ? 'trash_boss' : `trash_${e.type}`;
      const eSp = this.sprites[spKey] || this.sprites.trash_cup;
      ctx.save();
      ctx.translate(p.x, p.y - sz * 0.44 - hop);
      ctx.rotate(waddle + sq * 0.14);
      ctx.scale(1 + sq * 0.24, 1 - sq * 0.18);
      if (e.hitFlash > 0) ctx.filter = 'brightness(1.85)';
      if (eSp && eSp.complete && eSp.naturalWidth > 0) {
        ctx.drawImage(eSp, -sz * 0.5, -sz * 0.5, sz, sz);
      }
      ctx.restore();

      // Sleek HP bar for boss & damaged bulky enemies
      if (e.isBoss || e.hp < e.maxHp) {
        const bw = e.isBoss ? 92 : 28 * p.scale;
        const bh = e.isBoss ? 8 : 4;
        ctx.fillStyle = 'rgba(15,23,42,0.55)';
        ctx.beginPath();
        ctx.roundRect(p.x - bw / 2, p.y - sz * 0.96 - 6, bw, bh, 999);
        ctx.fill();
        ctx.fillStyle = e.isBoss ? '#EF4444' : '#4ADE80';
        ctx.beginPath();
        ctx.roundRect(p.x - bw / 2, p.y - sz * 0.96 - 6, bw * Math.max(0, e.hp / e.maxHp), bh, 999);
        ctx.fill();
      }
    }

    // 4b. Knocked-Back Spinning Parabolic Fly-Away Trash Ragdolls!
    for (const d of this.dyingEnemies) {
      const ratio = Math.max(0, d.life / d.maxLife);
      const dSp = this.sprites[d.spKey] || this.sprites.trash_cup;
      const curSz = d.sz * (0.45 + 0.55 * ratio);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.6);
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      if (dSp && dSp.complete && dSp.naturalWidth > 0) {
        ctx.drawImage(dSp, -curSz * 0.5, -curSz * 0.5, curSz, curSz);
      }
      ctx.restore();
    }

    // 4b2. 360° Exploding 3D Demon Shatter Shards!
    for (const sh of this.shatterShards) {
      const ratio = Math.max(0, sh.life / sh.maxLife);
      const sSp = this.sprites[sh.spKey];
      if (!sSp || !sSp.complete || !sSp.naturalWidth) continue;
      const sw = sSp.naturalWidth / sh.grid;
      const shH = sSp.naturalHeight / sh.grid;
      const curSz = sh.sz * (0.55 + 0.45 * ratio);
      ctx.save();
      ctx.globalAlpha = Math.min(1, ratio * 1.8);
      ctx.translate(sh.x, sh.y);
      ctx.rotate(sh.rot);
      ctx.drawImage(sSp, sh.gx * sw, sh.gy * shH, sw, shH, -curSz * 0.5, -curSz * 0.5, curSz, curSz);
      ctx.restore();
    }

    // 4c. Expanding Impact Shockwave Rings
    for (const sw of this.shockwaves) {
      const alpha = Math.max(0, sw.life / sw.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = sw.color;
      ctx.lineWidth = 2.5 + alpha * 3;
      ctx.beginPath();
      ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Top Bridge Railings: 2.5D Matte Noblopy Support Duo (deploys ONLY during Boss or 15s AUTO!)
    if (this.noblopyAppear > 0.01) {
      const a = this.noblopyAppear;
      const slide = (1 - a) * 68;
      const npL = this.project(-0.04, 0.19);
      const npR = this.project(1.04, 0.19);
      const npBob = Math.sin(this.idlePhase * 1.6) * 2.5;
      ctx.save();
      ctx.globalAlpha = Math.min(1, a * 1.25);
      if (this.sprites.np_gray?.complete) {
        ctx.fillStyle = 'rgba(15,23,42,0.26)';
        ctx.beginPath();
        ctx.ellipse(npL.x - slide, npL.y + 2, 19, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(this.sprites.np_gray, npL.x - slide - 27, npL.y - 46 + npBob, 54, 54);
      }
      if (this.sprites.np_pink?.complete) {
        ctx.fillStyle = 'rgba(15,23,42,0.26)';
        ctx.beginPath();
        ctx.ellipse(npR.x + slide, npR.y + 2, 19, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(this.sprites.np_pink, npR.x + slide - 27, npR.y - 46 - npBob, 54, 54);
      }
      ctx.restore();
    }

    // 6. TOP DEFENSE LINE: TINY CHIBI BODY + HUGE BIG-MOUTH NOBLIPS CANNON!
    const pp = this.project(this.playerX, 0.14);
    this.drawBigMouthNoblips(ctx, pp);

    // 7. Giant Steel Barrels Blown Straight Out of Noblips' Huge Open Mouth!
    const barrelSp = this.sprites.barrel;
    for (const b of this.barrels) {
      const p = this.project(b.nx, b.ny);
      const em = b.emergeT !== undefined ? b.emergeT : 1;
      const popScale = 0.42 + 0.58 * Math.min(1, em);
      const sz = 60 * p.scale * popScale;
      // Starts right inside the center open mouth (~34px above base) and arcs smoothly onto the bridge!
      const lift = (1 - Math.min(1, em)) * 34;

      if (em > 0.35) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 1, sz * 0.38, sz * 0.12, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bright golden motion aura behind barrel so it's unmistakably visible!
      ctx.save();
      ctx.translate(p.x, p.y - sz * 0.42 - lift);
      ctx.fillStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.beginPath();
      ctx.arc(0, 0, sz * 0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.rotate(b.rot);
      ctx.filter = 'brightness(1.15)';
      if (barrelSp && barrelSp.complete && barrelSp.naturalWidth > 0) {
        ctx.drawImage(barrelSp, -sz * 0.5, -sz * 0.5, sz, sz);
      }
      ctx.restore();
    }

    // 8. Eco Weapon Projectiles Blown Straight Out of Noblips' Center Mouth!
    for (const pr of this.projectiles) {
      const p = this.project(pr.nx, pr.ny);
      const wpSp = pr.spriteKey ? this.sprites[pr.spriteKey] : null;
      const em = pr.emergeT !== undefined ? pr.emergeT : 1;
      const popScale = (0.42 + 0.58 * Math.min(1, em)) * (pr.bigScale || 1);
      const sz = 32 * p.scale * popScale;
      const lift = (1 - Math.min(1, em)) * 30;
      ctx.save();
      ctx.translate(p.x, p.y - 16 - lift);
      ctx.rotate(pr.rot);
      if (wpSp && wpSp.complete && wpSp.naturalWidth > 0) {
        ctx.drawImage(wpSp, -sz * 0.5, -sz * 0.5, sz, sz);
      } else {
        ctx.font = `${Math.round(23 * p.scale * popScale)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(pr.icon, 0, 0);
      }
      ctx.restore();
    }

    // 8b. Twin Top 3D Optical Scanner Cyan Laser Beams + Lock-On Reticle!
    for (const lb of this.laserBeams) {
      const alpha = Math.max(0, lb.life / lb.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.88;
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 7.5 * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(lb.x1, lb.y1);
      ctx.lineTo(lb.x2, lb.y2);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.6 * alpha;
      ctx.beginPath();
      ctx.moveTo(lb.x1, lb.y1);
      ctx.lineTo(lb.x2, lb.y2);
      ctx.stroke();

      if (lb.hasReticle) {
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(lb.x2, lb.y2, 22 * (1.25 - alpha * 0.25), 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 8c. Glowing Eco & Electric Energy Orbs Arcing into Left & Right 3D Machines!
    for (const orb of this.energyOrbs) {
      const t = Math.min(1, orb.t);
      const mt = 1 - t;
      const cx = (orb.fx + orb.tx) * 0.5;
      const cy = Math.min(orb.fy, orb.ty) - 42;
      const x = mt * mt * orb.fx + 2 * mt * t * cx + t * t * orb.tx;
      const y = mt * mt * orb.fy + 2 * mt * t * cy + t * t * orb.ty;
      ctx.save();
      ctx.fillStyle = orb.color;
      ctx.shadowColor = orb.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(x, y, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 8d. Big Physical Side-Machine Rewards (44px Weapons arcing from Left Machine, Golden Coins from Right Machine!)
    for (const fx of this.machineFX) {
      if (fx.t < 0) continue;
      const t = Math.min(1, fx.t);
      const mt = 1 - t;
      const cx = (fx.fx + fx.tx) * 0.5;
      const cy = Math.min(fx.fy, fx.ty) - 70;
      const x = mt * mt * fx.fx + 2 * mt * t * cx + t * t * fx.tx;
      const y = mt * mt * fx.fy + 2 * mt * t * cy + t * t * fx.ty;
      ctx.save();
      ctx.translate(x, y);
      if (fx.kind === 'weapon') {
        const sp = this.sprites[fx.spKey];
        const sz = 44 * (0.85 + Math.sin(t * Math.PI) * 0.45);
        ctx.fillStyle = 'rgba(52, 211, 153, 0.35)';
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.rotate(fx.rot);
        if (sp && sp.complete && sp.naturalWidth > 0) {
          ctx.drawImage(sp, -sz * 0.5, -sz * 0.5, sz, sz);
        }
      } else {
        // Spinning 3D Golden Coin from Right Generator Jackpot!
        ctx.fillStyle = '#F59E0B';
        ctx.beginPath();
        ctx.arc(0, 1.5, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FDE047';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // 8e. Brief Compact Side-Space Callouts above Left/Right 3D Machines (never blocks center conveyor!)
    for (const sp of this.sidePops) {
      const prog = 1 - Math.max(0, sp.life / sp.maxLife);
      // Quick pop-in (first 15%) and crisp fade-out (last 40%)
      const alpha = prog < 0.15 ? prog / 0.15 : prog > 0.6 ? Math.max(0, (1 - prog) / 0.4) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 11px Nunito, sans-serif';
      const tw = ctx.measureText(sp.text).width;
      const bw = Math.max(66, tw + 16);
      const bh = 22;
      const cx = sp.side === 'left'
        ? Math.max(bw * 0.5 + 6, this.w * 0.115)
        : Math.min(this.w - bw * 0.5 - 6, this.w * 0.885);
      const cy = this.h * 0.365 - prog * 14;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = sp.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - bw * 0.5, cy - bh * 0.5, bw, bh, 999);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sp.text, cx, cy + 0.5);
      ctx.restore();
    }

    // 9. Particles & Pop Text
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      if (pt.label) {
        ctx.fillStyle = pt.color;
        ctx.font = '900 15px sans-serif';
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

    // 10. Top Progress Bar (Wave Progress)
    const prog = Math.min(1, this.killed / Math.max(1, this.targetCount + 1));
    ctx.fillStyle = 'rgba(15,23,42,0.45)';
    ctx.beginPath();
    ctx.roundRect(this.w * 0.2, 8, this.w * 0.6, 10, 999);
    ctx.fill();
    ctx.fillStyle = '#F2A2AE';
    ctx.beginPath();
    ctx.roundRect(this.w * 0.2, 8, this.w * 0.6 * prog, 10, 999);
    ctx.fill();

    // 10b. Prominent Left-Side Floating "AUTO" Countdown Popup Card (during 7s Auto-Clear Fever!)
    if (this.feverTimer > 0) {
      const cardW = 94;
      const cardH = 66;
      const cardX = 10;
      const cardY = this.h * 0.14;
      const pulse = 1 + Math.sin(this.idlePhase * 3.5) * 0.035;
      const frac = Math.max(0, Math.min(1, this.feverTimer / 15.0));

      ctx.save();
      ctx.translate(cardX + cardW * 0.5, cardY + cardH * 0.5);
      ctx.scale(pulse, pulse);
      ctx.translate(-cardW * 0.5, -cardH * 0.5);

      ctx.shadowColor = 'rgba(245, 158, 11, 0.55)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 4;

      const bgGrad = ctx.createLinearGradient(0, 0, 0, cardH);
      bgGrad.addColorStop(0, '#F59E0B');
      bgGrad.addColorStop(1, '#EA580C');
      ctx.fillStyle = bgGrad;
      ctx.strokeStyle = '#FFFBEB';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(0, 0, cardW, cardH, 16);
      ctx.fill();
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      // Top "⚡ AUTO" header
      ctx.fillStyle = '#FEF08A';
      ctx.font = '900 12px Nunito, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('⚡ AUTO', cardW * 0.5, 17);

      // Large live second countdown ("7.0s")
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 22px Nunito, sans-serif';
      ctx.fillText(`${this.feverTimer.toFixed(1)}s`, cardW * 0.5, 39);

      // Live countdown progress bar inside card
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.roundRect(10, 54, cardW - 20, 6, 999);
      ctx.fill();
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.roundRect(10, 54, (cardW - 20) * frac, 6, 999);
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();
  }

  // Super-Chibi Tiny Body + HUGE Intact Noblips Head with Seamless Center Open Mouth Cannon!
  drawBigMouthNoblips(ctx, pp) {
    const idle = this.idlePhase || 0;
    const step = this.stepPhase || 0;
    const velX = Math.max(-1.4, Math.min(1.4, this.playerVelX || 0));
    const moveAmt = Math.min(1, Math.abs(velX) * 1.6);
    const open = Math.max(0, Math.min(1, this.mouthOpen || 0));
    const puff = Math.max(0, Math.min(1, this.mouthPuff || 0));
    const wind = Math.max(0, Math.min(1, this.blowWindAnim || 0));
    const isCheer = this.mood === 'cheer';

    const hop = Math.abs(Math.sin(step)) * 4.5 * moveAmt + (isCheer ? Math.abs(Math.sin(idle * 2.2)) * 13 : 0);
    const idleBob = Math.sin(idle) * 1.8 * (1 - moveAmt * 0.5);
    const recoilY = -puff * 4.5;
    const tilt = velX * 0.10;

    const baseX = pp.x;
    const baseY = pp.y + 4;

    ctx.save();

    // 0. Glowing Golden-Mint Ring during 7s Auto-Clear Fever!
    if (this.feverTimer > 0) {
      const pulse = 1 + Math.sin(idle * 3.2) * 0.08;
      ctx.save();
      ctx.strokeStyle = '#FBBF24';
      ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.ellipse(baseX, baseY + 2, 42 * pulse, 16 * pulse, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // 1. Soft Grounded Contact Shadow
    const shScale = Math.max(0.75, 1 - hop * 0.015);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
    ctx.beginPath();
    ctx.ellipse(baseX, baseY + 3, 28 * shScale, 9 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Tiny Adorable Curly Monkey Tail wagging behind tiny body
    const bodyY = baseY - 12 - hop - idleBob;
    const tailWag = Math.sin(idle * 1.5 + step * 0.35) * 0.24 - velX * 0.18;
    ctx.save();
    ctx.translate(baseX + 8, bodyY + 1);
    ctx.rotate(tailWag);
    ctx.strokeStyle = '#53565C';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(13, 3, 21, -10, 15, -17);
    ctx.bezierCurveTo(11, -21, 6, -15, 10, -11);
    ctx.stroke();
    ctx.restore();

    // 3. Super-Tiny Chibi Body + Cute Stubby Pink Feet & Nub Hands (head is the 85% star!)
    ctx.save();
    ctx.translate(baseX, bodyY);
    ctx.rotate(tilt);

    const lFootLift = Math.max(0, Math.sin(step)) * 4.5 * moveAmt;
    const rFootLift = Math.max(0, -Math.sin(step)) * 4.5 * moveAmt;
    const drawNub = (x, y, rx, ry, c1, c2) => {
      const g = ctx.createRadialGradient(x - rx * 0.25, y - ry * 0.25, 1, x, y, Math.max(rx, ry));
      g.addColorStop(0, c1);
      g.addColorStop(1, c2);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    };
    drawNub(-7, 10 - lFootLift, 6.2, 4.4, '#FCE4EC', '#E09AA8');
    drawNub(7, 10 - rFootLift, 6.2, 4.4, '#FCE4EC', '#E09AA8');

    const tGrad = ctx.createRadialGradient(-3, -2, 2, 0, 2, 16);
    tGrad.addColorStop(0, '#7E8187');
    tGrad.addColorStop(0.55, '#595C62');
    tGrad.addColorStop(1, '#3B3E43');
    ctx.fillStyle = tGrad;
    ctx.beginPath();
    ctx.ellipse(0, 2, 13.5, 10.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const handOut = puff * 3.5;
    drawNub(-14 - handOut, 1 - (isCheer ? 7 : 0), 4.6, 3.8, '#FCE4EC', '#E09AA8');
    drawNub(14 + handOut, 1 - (isCheer ? 7 : 0), 4.6, 3.8, '#FCE4EC', '#E09AA8');

    // 4. HUGE Intact 2.5D Noblips Head (uses smile-line-free base when oval mouth opens -> ZERO stray smile line!)
    const useOpenBase = !isCheer && open > 0.04 && this.sprites.head_open_base?.complete && this.sprites.head_open_base.naturalWidth > 0;
    const headSp = isCheer
      ? this.sprites.head_cheer
      : useOpenBase
        ? this.sprites.head_open_base
        : this.sprites.head_run;
    const headW = 96;
    const headH = 92;
    const headCenterY = -36 + recoilY;
    const sx = 1 + puff * 0.10 - open * 0.03;
    const sy = 1 - puff * 0.05 + open * 0.07;

    if (headSp && headSp.complete && headSp.naturalWidth > 0) {
      ctx.save();
      ctx.translate(0, headCenterY);
      ctx.rotate(-tilt * 0.35);
      ctx.scale(sx, sy);

      // 4a. Draw the FULL, 100% UNBROKEN Noblips head (smooth pink lips without black line while open!)
      ctx.drawImage(headSp, -headW * 0.5, -headH * 0.5, headW, headH);

      // 4b. Open ONLY the center mouth in a vertically elongated "후---" blowing oval!
      if (open > 0.04) {
        const mouthCX = 0;
        const mouthCY = headH * 0.175;  // Centered on the big pink lips!
        const rx = 7.5 + open * 8.5;    // Narrower pursed width (up to 16px radius) -> "후---" blowing shape!
        const ry = 9.0 + open * 15.5;   // Vertically tall oval (up to 24.5px radius) -> super expressive blow!

        // Soft 2.5D sculpted coral-pink pursed outer lip cushion blending seamlessly into the pink mouth
        ctx.save();
        const lipGrad = ctx.createRadialGradient(mouthCX, mouthCY - ry * 0.3, rx * 0.25, mouthCX, mouthCY, ry + 6);
        lipGrad.addColorStop(0, '#F7B4C2');
        lipGrad.addColorStop(0.7, '#EA95A7');
        lipGrad.addColorStop(1, '#D37A8D');
        ctx.fillStyle = lipGrad;
        ctx.beginPath();
        ctx.ellipse(mouthCX, mouthCY + 1, rx + 5, ry + 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Deep 2.5D dark berry-crimson vertically tall blowing mouth interior
        ctx.beginPath();
        ctx.ellipse(mouthCX, mouthCY, rx, ry, 0, 0, Math.PI * 2);
        const cavGrad = ctx.createRadialGradient(mouthCX, mouthCY - ry * 0.15, 2, mouthCX, mouthCY, ry);
        cavGrad.addColorStop(0, '#1D040C');
        cavGrad.addColorStop(0.65, '#4C0E22');
        cavGrad.addColorStop(1, '#751A36');
        ctx.fillStyle = cavGrad;
        ctx.fill();

        // Cute rounded 2.5D pink tongue tucked inside the bottom of the tall blowing mouth
        ctx.clip();
        const tongueGrad = ctx.createRadialGradient(mouthCX, mouthCY + ry * 0.45, 2, mouthCX, mouthCY + ry * 0.65, rx * 0.95);
        tongueGrad.addColorStop(0, '#FDA4AF');
        tongueGrad.addColorStop(0.7, '#FB7185');
        tongueGrad.addColorStop(1, '#E11D48');
        ctx.fillStyle = tongueGrad;
        ctx.beginPath();
        ctx.ellipse(mouthCX, mouthCY + ry * 0.80, rx * 0.78, Math.max(6, ry * 0.46), 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Subtle inner rim highlight on lower pursed lip
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 232, 238, 0.58)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(mouthCX, mouthCY + 1, rx + 3.2, ry + 3, 0, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();
        ctx.restore();
      }

      // 4c. Blowing Wind Puff Cone & Air Rings shooting straight out of the center open mouth!
      if (wind > 0.06) {
        const mouthY = headH * 0.18;
        ctx.save();
        ctx.globalAlpha = wind * 0.75;
        ctx.strokeStyle = this.blowWindColor || '#6EE7B7';
        ctx.lineWidth = 3.2 * wind;
        ctx.lineCap = 'round';
        const ringR = 11 + (1 - wind) * 26;
        ctx.beginPath();
        ctx.ellipse(0, mouthY + 8 + (1 - wind) * 20, ringR, ringR * 0.44, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.lineWidth = 2.2;
        for (const ox of [-9, 0, 9]) {
          ctx.beginPath();
          ctx.moveTo(ox * 0.45, mouthY + 4);
          ctx.lineTo(ox * 1.35, mouthY + 18 + (1 - wind) * 18);
          ctx.stroke();
        }
        ctx.restore();
      }

      ctx.restore();
    }

    ctx.restore();
    ctx.restore();
  }
}
