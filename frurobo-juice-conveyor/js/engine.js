// ============================================================================
//  engine.js — save data, WebAudio synth SFX/BGM, input, particles, layout
// ============================================================================
import { W, TEXT, FREE_HERO_IDS, HERO_MAP, SWAPBAR } from './config.js';

// ---------------------------------------------------------------------------
//  Save (localStorage)
// ---------------------------------------------------------------------------
const SAVE_KEY = 'frurobo_juice_conveyor_v1';
export const DEFAULT_SAVE = { coins: 0, upg: { atk: 0, hp: 0, od: 0 }, best: 0, bestStage: 1, cleared: [false, false, false], lang: 'en', langManual: false, sfx: true, music: true, hero: FREE_HERO_IDS[0], vibrate: true, stickerGifts: 1,
  // v4.6 — robot hangar: owned robot ids (5 free starters + coin unlocks) · 5 title slots shown on the title screen
  owned: [...FREE_HERO_IDS], slots: [...FREE_HERO_IDS].slice(0, 5),
  // v4.2 — juice tank hybrid: tank charge / special gauge / brewed bottles + juice dex / last online timestamp (ms)
  juice: { citrus: 0, berry: 0, special: 0, bottles: 0, dex: [] }, lastOnline: 0 };

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const d = JSON.parse(raw);
    const jd = (d && d.juice && typeof d.juice === 'object') ? d.juice : {};
    const juice = {
      ...structuredClone(DEFAULT_SAVE.juice), ...jd,
      dex: Array.isArray(jd.dex) ? jd.dex.filter((x) => typeof x === 'string') : [],
    };
    // v4.6 robot hangar normalization: the 5 free starters are always owned; slots stay 5 valid owned ids
    const owned = Array.isArray(d.owned) ? d.owned.filter((x, i, a) => typeof x === 'string' && HERO_MAP[x] && a.indexOf(x) === i) : [];
    for (const id of FREE_HERO_IDS) if (!owned.includes(id)) owned.push(id);
    let slots = Array.isArray(d.slots) ? d.slots.filter((x, i, a) => typeof x === 'string' && owned.includes(x) && a.indexOf(x) === i) : [];
    for (const id of owned) { if (slots.length >= 5) break; if (!slots.includes(id)) slots.push(id); }
    slots = slots.slice(0, 5);
    const hero = (typeof d.hero === 'string' && owned.includes(d.hero)) ? d.hero : (slots[0] || owned[0] || FREE_HERO_IDS[0]);
    return {
      ...structuredClone(DEFAULT_SAVE), ...d,
      upg: { ...DEFAULT_SAVE.upg, ...(d.upg || {}) },
      cleared: Array.isArray(d.cleared) ? [!!d.cleared[0], !!d.cleared[1], !!d.cleared[2]] : [false, false, false],
      juice, lastOnline: Number(d.lastOnline) || 0,
      owned, slots, hero,
    };
  } catch (e) { return structuredClone(DEFAULT_SAVE); }
}
export function writeSave(save) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* storage unavailable */ }
}

// i18n helper (ko · en · ja · zh-TW · vi)
export const LANGS = ['ko', 'en', 'ja', 'zh-TW', 'vi'];
export const LANG_NAMES = { ko: '한국어', en: 'English', ja: '日本語', 'zh-TW': '繁體中文', vi: 'Tiếng Việt' };
export const LANG_SHORT = { ko: 'KO', en: 'EN', ja: 'JA', 'zh-TW': '繁中', vi: 'VI' };
let _lang = 'ko';
export function setLang(l) { _lang = LANGS.includes(l) ? l : 'en'; }
export function getLang() { return _lang; }
export function t(key) {
  const d = TEXT[_lang] || {};
  if (d[key] !== undefined) return d[key];
  if (TEXT.en && TEXT.en[key] !== undefined) return TEXT.en[key];
  if (TEXT.ko && TEXT.ko[key] !== undefined) return TEXT.ko[key];
  return key;
}
export function loc(obj) { return obj ? (obj[_lang] || obj.en || obj.ko || '') : ''; }
// v4.3 — world-wide auto language (used whenever the player has NOT picked a language in Settings):
//   ko* → ko · ja* → ja · zh-TW / zh-HK / zh-Hant / zh* → zh-TW · vi* → vi · everything else (en*, fr*, de*, es* …) → en
export function detectLang() {
  try {
    const list = (navigator.languages && navigator.languages.length) ? Array.from(navigator.languages) : [navigator.language || 'en'];
    for (const raw of list) {
      const s = String(raw || '').trim().toLowerCase().replace(/_/g, '-');
      if (!s) continue;
      if (s === 'ko' || s.startsWith('ko-')) return 'ko';
      if (s === 'ja' || s.startsWith('ja-')) return 'ja';
      if (s === 'zh' || s.startsWith('zh-')) return 'zh-TW'; // zh-TW · zh-HK · zh-Hant · zh-CN … → 繁體中文 pack
      if (s === 'vi' || s.startsWith('vi-')) return 'vi';
      if (s === 'en' || s.startsWith('en-')) return 'en';
    }
  } catch (e) { /* ignore */ }
  return 'en';
}

// ---------------------------------------------------------------------------
//  Layout (logical coordinates, width 1080, dynamic height)
// ---------------------------------------------------------------------------
export function computeLayout(H, mode, topInset = 0, bottomInset = 0) {
  const compact = mode === 'title';
  // v4.4 — bottomInset (logical px) = gesture bar / 3-button nav bar + notch safe area; the whole
  // bottom stack (defense line · core · swap bar) slides up above it so nothing hides under the nav bar.
  const bi = compact ? 0 : Math.max(0, Math.round(bottomInset || 0));
  // v4.6.1 — bottom stack is anchored to the enlarged swap bar: slots → juice tank → defense deck.
  //   slotsY = top edge of the 4 robot cards; the tank bottom tucks 28px behind the swap-bar panel
  //   (same relationship as v4.6, which used H-112 / H-140 / H-470 with a 100px bar).
  const slotsY = H - SWAPBAR.h - SWAPBAR.bottom - bi;
  const coreBottomY = compact ? H : slotsY - 28;
  // title: pull the attract defense line up so the squad stays clear of the HERO SELECT cards
  const defLine = compact ? Math.round(H * 0.405) : coreBottomY - 330;
  // v3.3 top-bar order, top → bottom (play mode):
  //   row 1  Orb 4-button toolbar (DOM, #orbTools) pinned to the very top — consumes `topInset` logical px
  //   row 2  score / wave / vibration / pause chips (hudTop .. hudTop+84)
  //   row 2b IDLE OVERDRIVE gauge bar right under them (label baseline odY-12, bar odY .. odY+36)
  //   row 3  JUICE PRESS band (hazard strip at pressTop, 206px tall) then the conveyor belt (beltTop)
  const hudTop = compact ? 36 : Math.round(topInset + 10);
  const odY = compact ? 154 : hudTop + 128;
  const pressTop = compact ? 194 : odY + 64;
  const beltTop = pressTop + 206;
  const beltLen = defLine - beltTop;
  return {
    W, H, mode,
    hatchY: pressTop + 106, beltTop, beltLen,
    beltX0: 150, laneW: 195, beltX1: 930,
    defLine, platTop: defLine, platH: 200,
    // v4.6.1 — the enlarged robot is bottom-anchored: its feet stay on the deck drain line while the
    // body grows upward (sprite 140→175, half-height +17.5 → anchor lifted 16 logical px)
    platY: defLine + (compact ? 112 : 96),
    coreTop: defLine + 212, coreBottom: coreBottomY,
    slotsY,
    swapBarTop: slotsY,
    bottomInset: bi,
    speedScale: Math.max(0.82, Math.min(1.16, beltLen / 1300)),
    hud: { top: hudTop, chipH: 84, odY, bossY: odY + 90, pressTop },
  };
}

// ---------------------------------------------------------------------------
//  WebAudio synthesized SFX + light BGM
// ---------------------------------------------------------------------------
export class AudioSys {
  constructor() { this.ctx = null; this.master = null; this.sfxGain = null; this.musicGain = null; this.enabled = true; this.music = true; this.mode = 'off'; this._step = 0; this._next = 0; this._timer = null; this._noise = null; this._lastShot = 0; }
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.gain.value = this.enabled ? 0.62 : 0;
      const comp = this.ctx.createDynamicsCompressor();
      comp.threshold.value = -18; comp.knee.value = 18; comp.ratio.value = 6; comp.attack.value = 0.004; comp.release.value = 0.18;
      this.master.connect(comp); comp.connect(this.ctx.destination);
      this.sfxGain = this.ctx.createGain(); this.sfxGain.gain.value = 0.9; this.sfxGain.connect(this.master);
      this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = 0.34; this.musicGain.connect(this.master);
      // noise buffer
      const len = this.ctx.sampleRate * 1.2; const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate); const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this._noise = buf;
      this._timer = setInterval(() => this._scheduler(), 70);
      this._next = this.ctx.currentTime + 0.06;
    } catch (e) { this.ctx = null; }
  }
  setEnabled(on) { this.enabled = on; if (this.master) this.master.gain.setTargetAtTime(on ? 0.62 : 0, this.ctx.currentTime, 0.02); }
  setMusic(on) { this.music = on; if (this.musicGain) this.musicGain.gain.setTargetAtTime(on ? 0.34 : 0, this.ctx.currentTime, 0.05); }
  setMusicMode(m) { this.mode = m; }

  _tone({ f, f2, type = 'sine', dur = 0.12, vol = 0.2, when = 0, attack = 0.004, curve = 'exp' }) {
    if (!this.ctx || !this.enabled) return;
    const c = this.ctx, t0 = c.currentTime + when;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t0);
    if (f2 && f2 !== f) { if (curve === 'exp') o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t0 + dur); else o.frequency.linearRampToValueAtTime(f2, t0 + dur); }
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + attack); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(this.sfxGain); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  _noiseBurst({ dur = 0.2, vol = 0.25, f = 1200, f2 = 200, q = 0.8, type = 'lowpass', when = 0 }) {
    if (!this.ctx || !this.enabled) return;
    const c = this.ctx, t0 = c.currentTime + when;
    const s = c.createBufferSource(); s.buffer = this._noise;
    const flt = c.createBiquadFilter(); flt.type = type; flt.Q.value = q; flt.frequency.setValueAtTime(f, t0); flt.frequency.exponentialRampToValueAtTime(Math.max(40, f2), t0 + dur);
    const g = c.createGain(); g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(flt); flt.connect(g); g.connect(this.sfxGain); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  shoot() { const n = this.ctx ? this.ctx.currentTime : 0; if (n - this._lastShot < 0.045) return; this._lastShot = n; this._tone({ f: 900 + Math.random() * 200, f2: 340, type: 'square', dur: 0.07, vol: 0.035 }); }
  hit() { this._tone({ f: 1600, f2: 900, type: 'triangle', dur: 0.035, vol: 0.04 }); }
  laserTick() { this._tone({ f: 420, f2: 180, type: 'sawtooth', dur: 0.16, vol: 0.05 }); }
  flameTick() { this._noiseBurst({ dur: 0.18, vol: 0.05, f: 900, f2: 300, type: 'bandpass', q: 0.6 }); }
  pop(p = 1) { this._tone({ f: 420 * p, f2: 90 * p, type: 'sine', dur: 0.14, vol: 0.14 }); this._noiseBurst({ dur: 0.12, vol: 0.08, f: 2400, f2: 300 }); }
  explosion() { this._noiseBurst({ dur: 0.5, vol: 0.34, f: 1800, f2: 80 }); this._tone({ f: 130, f2: 38, type: 'sine', dur: 0.45, vol: 0.3 }); }
  // v4.0 — heavy robot-loss explosion: sub-bass thump + roaring blast + crackle
  explosionBig() {
    this._tone({ f: 190, f2: 30, type: 'sine', dur: 0.9, vol: 0.5 });
    this._tone({ f: 68, f2: 24, type: 'triangle', dur: 1.05, vol: 0.42, when: 0.01 });
    this._noiseBurst({ dur: 0.95, vol: 0.5, f: 3200, f2: 60, q: 0.6 });
    this._noiseBurst({ dur: 0.36, vol: 0.3, f: 950, f2: 160, type: 'bandpass', q: 0.9, when: 0.04 });
    this._noiseBurst({ dur: 0.5, vol: 0.22, f: 7000, f2: 1800, type: 'highpass', when: 0.02 });
  }
  swap() { this._tone({ f: 520, f2: 1040, type: 'triangle', dur: 0.09, vol: 0.12 }); this._tone({ f: 780, f2: 1560, type: 'triangle', dur: 0.1, vol: 0.09, when: 0.05 }); }
  // v4.2 — juice tank hybrid SFX
  juiceTsunami(kind) {
    const base = kind === 'citrus' ? 1 : 0.86;
    this._noiseBurst({ dur: 0.85, vol: 0.3, f: 260 * base, f2: 2600 * base, q: 0.7, type: 'bandpass' });
    this._noiseBurst({ dur: 0.5, vol: 0.2, f: 1800, f2: 240, when: 0.36 });
    this._tone({ f: 150 * base, f2: 46, type: 'sine', dur: 0.6, vol: 0.3, when: 0.02 });
    [0, 0.07, 0.14, 0.22].forEach((w, i) => this._tone({ f: (kind === 'citrus' ? 660 : 520) * Math.pow(1.26, i), type: 'triangle', dur: 0.16, vol: 0.1, when: 0.3 + w }));
  }
  juiceBottle() { [880, 1108, 1318, 1760].forEach((f, i) => this._tone({ f, type: 'triangle', dur: 0.14, vol: 0.11, when: i * 0.06 })); this._tone({ f: 2637, type: 'sine', dur: 0.2, vol: 0.06, when: 0.24 }); }
  juiceBuff(kind) { const f = kind === 'citrus' ? 720 : 900; this._tone({ f, f2: f * 1.5, type: 'triangle', dur: 0.16, vol: 0.11 }); this._tone({ f: f * 2, type: 'sine', dur: 0.12, vol: 0.06, when: 0.08 }); }
  juiceReady(kind) { const b = kind === 'citrus' ? 988 : 1175; this._tone({ f: b, type: 'triangle', dur: 0.1, vol: 0.1 }); this._tone({ f: b * 1.33, type: 'triangle', dur: 0.1, vol: 0.09, when: 0.07 }); this._tone({ f: b * 2, type: 'sine', dur: 0.16, vol: 0.07, when: 0.14 }); }
  weakHit() { this._tone({ f: 1300, f2: 2300, type: 'square', dur: 0.06, vol: 0.05 }); }
  blockHit() { this._tone({ f: 260, f2: 130, type: 'square', dur: 0.05, vol: 0.045 }); }
  gate(kind) {
    if (kind === 'x2' || kind === 'ally' || kind === 'power') { [523, 659, 784, 1046].forEach((f, i) => this._tone({ f, type: 'triangle', dur: 0.14, vol: 0.14, when: i * 0.055 })); }
    else if (kind === 'weapon' || kind === 'missile') { [660, 880, 1320].forEach((f, i) => this._tone({ f, type: 'square', dur: 0.1, vol: 0.08, when: i * 0.05 })); }
    else if (kind === 'evolve') { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this._tone({ f, type: 'sawtooth', dur: 0.2, vol: 0.07, when: i * 0.05 })); }
    else if (kind === 'trap') { this._tone({ f: 220, f2: 70, type: 'sawtooth', dur: 0.35, vol: 0.2 }); this._noiseBurst({ dur: 0.3, vol: 0.2, f: 600, f2: 100 }); }
  }
  gateTick() { this._tone({ f: 1200, type: 'sine', dur: 0.04, vol: 0.06 }); }
  odStart() {
    this._tone({ f: 180, f2: 900, type: 'sawtooth', dur: 0.5, vol: 0.15 }); this._tone({ f: 180, f2: 900, type: 'sawtooth', dur: 0.5, vol: 0.15, when: 0.55 });
    this._tone({ f: 90, f2: 60, type: 'square', dur: 0.9, vol: 0.12 }); this._noiseBurst({ dur: 0.8, vol: 0.16, f: 6000, f2: 3000, type: 'highpass' });
    [784, 988, 1175, 1568].forEach((f, i) => this._tone({ f, type: 'triangle', dur: 0.3, vol: 0.1, when: 1.05 + i * 0.07 }));
  }
  odEnd() { this._tone({ f: 600, f2: 180, type: 'triangle', dur: 0.4, vol: 0.12 }); this._noiseBurst({ dur: 0.35, vol: 0.1, f: 3000, f2: 400 }); }
  bossRoar() { this._tone({ f: 88, f2: 44, type: 'sawtooth', dur: 1.1, vol: 0.26, curve: 'lin' }); this._noiseBurst({ dur: 1.0, vol: 0.24, f: 500, f2: 90 }); }
  hurt() { this._tone({ f: 160, f2: 55, type: 'square', dur: 0.22, vol: 0.2 }); this._noiseBurst({ dur: 0.2, vol: 0.16, f: 700, f2: 120 }); }
  coin() { this._tone({ f: 1320, type: 'triangle', dur: 0.07, vol: 0.1 }); this._tone({ f: 1760, type: 'triangle', dur: 0.1, vol: 0.1, when: 0.06 }); }
  ui() { this._tone({ f: 760, f2: 980, type: 'triangle', dur: 0.06, vol: 0.1 }); }
  buy() { [660, 880, 1100, 1320].forEach((f, i) => this._tone({ f, type: 'triangle', dur: 0.12, vol: 0.1, when: i * 0.05 })); }
  fanfare(win) {
    const seq = win ? [523, 659, 784, 1046, 1318, 1568] : [392, 330, 262, 196];
    seq.forEach((f, i) => this._tone({ f, type: 'triangle', dur: 0.3, vol: 0.14, when: i * 0.11 }));
  }

  _scheduler() {
    if (!this.ctx || this.mode === 'off') return;
    const c = this.ctx; const stepDur = this.mode === 'fever' ? 0.125 : 0.15;
    if (this._next < c.currentTime - 0.1) this._next = c.currentTime + 0.05;
    while (this._next < c.currentTime + 0.22) {
      this._playStep(this._step, this._next, stepDur); this._step = (this._step + 1) % 32; this._next += stepDur;
    }
  }
  _playStep(i, t, dur) {
    if (!this.music || !this.musicGain) return;
    const c = this.ctx;
    const fever = this.mode === 'fever';
    const root = fever ? 146.83 : 110; // D3 / A2
    const bassPat = fever ? [0, 0, 7, 0, 5, 0, 7, 10] : [0, 0, 0, 0, 5, 5, 7, 7];
    const arp = fever ? [12, 16, 19, 24, 19, 16, 12, 16, 14, 17, 21, 26, 21, 17, 14, 17] : [12, 7, 12, 16, 12, 7, 12, 19, 12, 7, 12, 16, 14, 9, 14, 17];
    const note = (f, type, d, v, at) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; const freq = root * Math.pow(2, f / 12); o.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0.0001, at); g.gain.linearRampToValueAtTime(v, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
      o.connect(g); g.connect(this.musicGain); o.start(at); o.stop(at + d + 0.02);
    };
    if (i % 4 === 0) note(bassPat[(i >> 2) % 8] - 12, 'triangle', dur * 3.4, 0.2, t);
    if (i % 2 === 0) note(arp[(i >> 1) % 16], fever ? 'square' : 'triangle', dur * 1.5, fever ? 0.045 : 0.055, t);
    if (i % 4 === 2) {
      // hat
      const s = c.createBufferSource(); s.buffer = this._noise; const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
      const g = c.createGain(); g.gain.setValueAtTime(0.04, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      s.connect(f); f.connect(g); g.connect(this.musicGain); s.start(t); s.stop(t + 0.05);
    }
  }
}

// ---------------------------------------------------------------------------
//  Input (pointer drag + keyboard, logical X)
// ---------------------------------------------------------------------------
export class Input {
  constructor(canvas, getLayout) {
    this.canvas = canvas; this.getLayout = getLayout;
    this.down = false; this.x = 0; this.hasX = false; this.keyDir = 0; this.onGesture = null;
    const toX = (clientX) => { const r = canvas.getBoundingClientRect(); return ((clientX - r.left) / Math.max(1, r.width)) * W; };
    canvas.addEventListener('pointerdown', (e) => {
      this.down = true; this.x = toX(e.clientX); this.hasX = true; if (this.onGesture) this.onGesture();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
      e.preventDefault();
    }, { passive: false });
    canvas.addEventListener('pointermove', (e) => { if (!this.down) return; this.x = toX(e.clientX); e.preventDefault(); }, { passive: false });
    const up = (e) => { this.down = false; };
    canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('pointerleave', up);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') this.keyDir = -1;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') this.keyDir = 1;
      if (this.onGesture) this.onGesture();
    });
    window.addEventListener('keyup', (e) => {
      if ((e.key === 'ArrowLeft' && this.keyDir < 0) || (e.key === 'ArrowRight' && this.keyDir > 0)) this.keyDir = 0;
      if (['a', 'A', 'd', 'D'].includes(e.key)) this.keyDir = 0;
    });
  }
}

// ---------------------------------------------------------------------------
//  Object pool helper
// ---------------------------------------------------------------------------
export function makePool(n, factory) {
  const arr = new Array(n);
  for (let i = 0; i < n; i++) arr[i] = factory(i);
  return {
    arr,
    spawn() { for (let i = 0; i < n; i++) if (!arr[i].active) return arr[i]; return null; }, // ring: reuse oldest
    spawnForced() { const p = this.spawn(); return p; },
  };
}

// ---------------------------------------------------------------------------
//  Particles + floating text
// ---------------------------------------------------------------------------
const P_MAX = 560;
export class Particles {
  constructor() {
    this.p = new Array(P_MAX);
    for (let i = 0; i < P_MAX; i++) this.p[i] = { active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, size: 4, color: '#fff', type: 'circle', grav: 0, drag: 0.98, rot: 0, vr: 0, fade: 1 };
    this.cursor = 0;
    this.texts = []; this.tcursor = 0;
    this.rings = []; // shockwave rings
  }
  spawn(o) {
    let q = null;
    for (let k = 0; k < 40; k++) { const c = this.p[this.cursor]; this.cursor = (this.cursor + 1) % P_MAX; if (!c.active) { q = c; break; } }
    if (!q) { q = this.p[this.cursor]; this.cursor = (this.cursor + 1) % P_MAX; }
    q.active = true; q.x = o.x; q.y = o.y; q.vx = o.vx || 0; q.vy = o.vy || 0; q.life = q.max = o.life || 0.5;
    q.size = o.size || 5; q.color = o.color || '#fff'; q.type = o.type || 'circle'; q.grav = o.grav || 0; q.drag = o.drag == null ? 0.985 : o.drag;
    q.rot = o.rot || Math.random() * 6.28; q.vr = o.vr || 0; q.glow = !!o.glow; q.grow = o.grow || 0; q.add = o.add !== false;
    return q;
  }
  burst(x, y, n, opt) {
    for (let i = 0; i < n; i++) {
      const a = (opt.angle != null ? opt.angle : 0) + (Math.random() - 0.5) * (opt.spread == null ? Math.PI * 2 : opt.spread);
      const sp = (opt.speed || 300) * (0.35 + Math.random() * 0.85);
      this.spawn({ x: x + (Math.random() - 0.5) * (opt.jitter || 10), y: y + (Math.random() - 0.5) * (opt.jitter || 10), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: (opt.life || 0.5) * (0.6 + Math.random() * 0.8), size: (opt.size || 6) * (0.6 + Math.random() * 0.8), color: Array.isArray(opt.color) ? opt.color[(Math.random() * opt.color.length) | 0] : (opt.color || '#fff'), type: opt.type || 'circle', grav: opt.grav || 0, drag: opt.drag, vr: opt.vr != null ? opt.vr : (Math.random() - 0.5) * 12, glow: opt.glow, grow: opt.grow, add: opt.add });
    }
  }
  ring(x, y, color, size = 60, life = 0.35, width = 6) { this.rings.push({ x, y, color, size0: size * 0.25, size1: size, life, max: life, w: width }); }
  // v4.0 — wipe every particle / ring / floating text (RESET button → clean initial state)
  clear() { for (let i = 0; i < P_MAX; i++) this.p[i].active = false; this.rings.length = 0; for (let i = 0; i < this.texts.length; i++) this.texts[i].life = 0; this.cursor = 0; }
  text(x, y, str, opt = {}) {
    let f = null;
    for (let i = 0; i < this.texts.length; i++) if (this.texts[i].life <= 0) { f = this.texts[i]; break; }
    if (!f) { f = { x: 0, y: 0, str: '', color: '#fff', size: 30, life: 0, max: 1, vy: -80, scale: 1 }; if (this.texts.length < 40) this.texts.push(f); else f = this.texts[this.tcursor++ % this.texts.length]; }
    f.x = x; f.y = y; f.str = str; f.color = opt.color || '#fff'; f.size = opt.size || 30; f.life = f.max = opt.life || 0.8; f.vy = opt.vy == null ? -90 : opt.vy; f.outline = opt.outline || '#1A0A00';
  }
  update(dt) {
    const p = this.p;
    for (let i = 0; i < P_MAX; i++) {
      const q = p[i]; if (!q.active) continue;
      q.life -= dt; if (q.life <= 0) { q.active = false; continue; }
      q.vx *= Math.pow(q.drag, dt * 60); q.vy *= Math.pow(q.drag, dt * 60); q.vy += q.grav * dt;
      q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; if (q.grow) q.size = Math.max(0, q.size + q.grow * dt);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) { this.rings[i].life -= dt; if (this.rings[i].life <= 0) this.rings.splice(i, 1); }
    for (let i = 0; i < this.texts.length; i++) { const f = this.texts[i]; if (f.life > 0) { f.life -= dt; f.y += f.vy * dt; f.vy *= Math.pow(0.94, dt * 60); } }
  }
  draw(ctx) {
    const p = this.p;
    // normal blend pass (smoke, drops, ejected casings)
    for (let i = 0; i < P_MAX; i++) {
      const q = p[i]; if (!q.active || q.add) continue;
      const a = Math.min(1, q.life / q.max * 1.4);
      ctx.globalAlpha = a;
      if (q.type === 'casing') {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillStyle = q.color || '#FFC53D';
        ctx.fillRect(-q.size * 1.3, -q.size * 0.55, q.size * 2.6, q.size * 1.1);
        ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(-q.size * 1.3, -q.size * 0.55, q.size * 2.6, q.size * 0.36);
        ctx.restore();
      } else {
        const rn = q.size * (0.5 + a * 0.5); if (rn > 0.05) { ctx.fillStyle = q.color; ctx.beginPath(); ctx.arc(q.x, q.y, rn, 0, 6.2832); ctx.fill(); }
      }
    }
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < P_MAX; i++) {
      const q = p[i]; if (!q.active || !q.add) continue;
      const k = q.life / q.max; const a = k > 0.7 ? 1 : k / 0.7;
      ctx.globalAlpha = a * 0.95; ctx.fillStyle = q.color;
      if (q.type === 'spark') {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(Math.atan2(q.vy, q.vx)); ctx.fillRect(-q.size * 1.6, -q.size * 0.35, q.size * 3.2, q.size * 0.7); ctx.restore();
      } else if (q.type === 'star') {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.beginPath();
        for (let j = 0; j < 8; j++) { const rr = j % 2 ? q.size * 0.42 : q.size; const aa = j / 8 * 6.2832; ctx.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); }
        ctx.closePath(); ctx.fill(); ctx.restore();
      } else if (q.type === 'shard') {
        ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillRect(-q.size, -q.size * 0.5, q.size * 2, q.size); ctx.restore();
      } else {
        { const rn = q.size * (0.4 + k * 0.6); if (rn > 0.05) { ctx.beginPath(); ctx.arc(q.x, q.y, rn, 0, 6.2832); ctx.fill(); } }
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i]; const k = 1 - r.life / r.max; const rr = r.size0 + (r.size1 - r.size0) * (1 - Math.pow(1 - k, 2));
      ctx.globalAlpha = (1 - k) * 0.9; ctx.strokeStyle = r.color; ctx.lineWidth = r.w * (1 - k * 0.6);
      ctx.beginPath(); ctx.arc(r.x, r.y, rr, 0, 6.2832); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  drawTexts(ctx) {
    for (let i = 0; i < this.texts.length; i++) {
      const f = this.texts[i]; if (f.life <= 0) continue;
      const k = f.life / f.max; const a = k > 0.75 ? 1 : k / 0.75; const pop = k > 0.85 ? 1 + (k - 0.85) * 2.2 : 1;
      ctx.save(); ctx.globalAlpha = a; ctx.font = `900 ${Math.round(f.size * pop)}px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = Math.max(4, f.size * 0.2); ctx.strokeStyle = f.outline; ctx.strokeText(f.str, f.x, f.y);
      ctx.fillStyle = f.color; ctx.fillText(f.str, f.x, f.y); ctx.restore();
    }
  }
}

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const rand = (a, b) => a + Math.random() * (b - a);
export const pick = (arr) => arr[(Math.random() * arr.length) | 0];
export function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
