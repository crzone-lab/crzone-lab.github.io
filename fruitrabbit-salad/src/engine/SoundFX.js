// FruitRabbit Salad Brawl — Punchy Kitchen Crunch & Cozy Acoustic Synth SFX + Strong Haptics
// Distinct from Merge Cafe & Defense: crisp cutting-board pops, juicy impact hits, sizzling merge chimes, crunch KO, kcal ticks!

export class SoundFX {
  constructor() {
    this.enabled = true;
    this.bgmEnabled = true;
    this.hapticsEnabled = true;
    this.ctx = null;
    this.master = null;
    this._bgmTimer = null;
    this._step = 0;
    this._lastHit = 0;
    this._lastPop = 0;
    this._lastVib = 0;

    // Auto-unlock AudioContext on the very first user touch/click anywhere
    if (typeof window !== 'undefined') {
      const unlockOnce = () => {
        this._ensureCtx();
        if (this.bgmEnabled) this.startBgmOnGesture();
      };
      window.addEventListener('pointerdown', unlockOnce, { once: true, passive: true });
      window.addEventListener('touchstart', unlockOnce, { once: true, passive: true });
    }
  }

  _ensureCtx() {
    if (!this.enabled && !this.bgmEnabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        // DynamicsCompressor prevents clipping while keeping SFX loud & crisp on mobile speakers
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.ratio.value = 6;
        comp.connect(this.ctx.destination);
        this.master = comp;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  vibrate(pattern, throttleMs = 0) {
    if (!this.hapticsEnabled) return;
    if (throttleMs > 0) {
      const now = performance.now();
      if (now - this._lastVib < throttleMs) return;
      this._lastVib = now;
    }
    try {
      // Support native/portal HapticEngine if available
      if (typeof window !== 'undefined' && window.HapticEngine) {
        if (Array.isArray(pattern) && typeof window.HapticEngine.heavy === 'function') window.HapticEngine.heavy();
        else if (typeof window.HapticEngine.light === 'function') window.HapticEngine.light();
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {}
  }

  // Cheerful cozy kitchen pizzicato waltz/groove (distinct from Defense & Cafe!)
  startBgmOnGesture() {
    if (!this.bgmEnabled || this._bgmTimer) return;
    this._ensureCtx();
    const notes = [392.0, 493.9, 587.3, 493.9, 523.3, 659.3, 587.3, 493.9, 440.0, 523.3, 659.3, 523.3, 392.0, 440.0, 493.9, 587.3];
    this._bgmTimer = setInterval(() => {
      if (!this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const f = notes[this._step % notes.length];
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.036, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(g);
      g.connect(this.master || this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
      this._step++;
    }, 310);
  }

  setBgm(flag) {
    this.bgmEnabled = !!flag;
    if (!this.bgmEnabled && this._bgmTimer) {
      clearInterval(this._bgmTimer);
      this._bgmTimer = null;
    } else if (this.bgmEnabled) {
      this.startBgmOnGesture();
    }
  }

  _tone(freq, dur = 0.08, type = 'sine', gain = 0.2, delay = 0, slide = null) {
    if (!this.enabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), now + dur);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g);
    g.connect(this.master || ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _noise(dur = 0.06, gain = 0.16, delay = 0, freq = 1400) {
    if (!this.enabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(freq, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(this.master || ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  tap() {
    this._tone(780, 0.04, 'sine', 0.16, 0, 1020);
    this.vibrate(12);
  }
  place() {
    this._tone(420, 0.075, 'triangle', 0.25, 0, 680);
    this._noise(0.035, 0.12, 0, 1300);
    this.vibrate(18);
  }
  swap() {
    this._tone(360, 0.065, 'sine', 0.18, 0, 580);
    this.vibrate(14);
  }
  rotate() {
    this._tone(600, 0.055, 'triangle', 0.18, 0, 840);
    this.vibrate(14);
  }
  dressing() {
    this._tone(620, 0.1, 'sine', 0.22, 0, 960);
    this._tone(960, 0.08, 'sine', 0.18, 0.05, 1260);
    this.vibrate([14, 14, 20]);
  }
  merge(tier = 2) {
    const f = 480 + tier * 115;
    this._tone(f, 0.12, 'triangle', 0.26, 0, f * 1.28);
    this._tone(f * 1.5, 0.18, 'sine', 0.24, 0.055);
    this._noise(0.09, 0.12, 0.04, 2400);
    this.vibrate(tier >= 3 ? [25, 20, 42] : [20, 16, 28]);
  }
  kcalTick(val = 0) {
    const pitch = Math.min(1400, 760 + val * 0.7);
    this._tone(pitch, 0.03, 'sine', 0.12);
  }
  recipe() {
    [523.3, 659.3, 784.0, 1046.5, 1318.5].forEach((n, i) => this._tone(n, 0.2, 'triangle', 0.24, i * 0.055));
    this.vibrate([25, 18, 30, 18, 50]);
  }
  // Crisp impact sound on every projectile hit (throttled cleanly)
  hit(isCrit = false) {
    const now = performance.now();
    if (now - this._lastHit < 55) return;
    this._lastHit = now;
    if (isCrit) {
      this._tone(740, 0.07, 'triangle', 0.24, 0, 1220);
      this._noise(0.05, 0.16, 0, 2200);
      this.vibrate(18, 80);
    } else {
      this._tone(480, 0.045, 'sine', 0.14, 0, 680);
      this.vibrate(10, 110);
    }
  }
  // Juicy crunch POP when an enemy bursts!
  crunch(isBoss = false) {
    const now = performance.now();
    if (!isBoss && now - this._lastPop < 50) return;
    this._lastPop = now;
    this._noise(isBoss ? 0.16 : 0.08, isBoss ? 0.28 : 0.2, 0, isBoss ? 900 : 1850);
    this._tone(isBoss ? 320 : 560, isBoss ? 0.18 : 0.07, 'triangle', isBoss ? 0.28 : 0.2, 0, isBoss ? 980 : 920);
    this.vibrate(isBoss ? [35, 20, 55] : 18, isBoss ? 0 : 75);
  }
  ult() {
    [440, 587.3, 784.0, 1174.7].forEach((n, i) => this._tone(n, 0.22, 'square', 0.18, i * 0.045));
    this.vibrate([30, 18, 36, 18, 60]);
  }
  leak() {
    this._tone(180, 0.16, 'sawtooth', 0.22, 0, 80);
    this.vibrate([32, 20, 36]);
  }
  trash() {
    this._tone(320, 0.08, 'sine', 0.18, 0, 170);
    this.vibrate(16);
  }
  win() {
    [523.3, 659.3, 784.0, 1046.5, 1318.5].forEach((n, i) => this._tone(n, 0.26, 'triangle', 0.26, i * 0.075));
    this.vibrate([30, 20, 30, 20, 65]);
  }
  lose() {
    [392, 349, 311, 261].forEach((n, i) => this._tone(n, 0.24, 'sine', 0.22, i * 0.1));
    this.vibrate([40, 25, 65]);
  }
}
