// FruitRabbit Salad Brawl — Kitchen Crunch & Cozy Acoustic Synth SFX + Haptics
// Distinct from Merge Cafe & Defense: wooden cutting-board pops, sizzling merge chimes, crunch KO, kcal ticks!

export class SoundFX {
  constructor() {
    this.enabled = true;
    this.bgmEnabled = true;
    this.hapticsEnabled = true;
    this.ctx = null;
    this._bgmTimer = null;
    this._step = 0;
    this._lastHit = 0;
  }

  _ensureCtx() {
    if (!this.enabled && !this.bgmEnabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  vibrate(pattern) {
    if (!this.hapticsEnabled) return;
    try {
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
      g.gain.linearRampToValueAtTime(0.016, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
      osc.connect(g);
      g.connect(this.ctx.destination);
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

  _tone(freq, dur = 0.08, type = 'sine', gain = 0.1, delay = 0, slide = null) {
    if (!this.enabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), now + dur);
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _noise(dur = 0.05, gain = 0.07, delay = 0, freq = 1400) {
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
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  tap() { this._tone(760, 0.035, 'sine', 0.07, 0, 960); this.vibrate(5); }
  place() { this._tone(420, 0.06, 'triangle', 0.12, 0, 620); this._noise(0.025, 0.04, 0, 1200); this.vibrate(8); }
  swap() { this._tone(340, 0.055, 'sine', 0.08, 0, 540); this.vibrate(6); }
  rotate() { this._tone(580, 0.045, 'triangle', 0.08, 0, 760); this.vibrate(6); }
  dressing() { this._tone(620, 0.09, 'sine', 0.1, 0, 940); this._tone(940, 0.07, 'sine', 0.08, 0.05, 1180); this.vibrate(10); }
  merge(tier = 2) {
    const f = 480 + tier * 110;
    this._tone(f, 0.11, 'triangle', 0.13, 0, f * 1.25);
    this._tone(f * 1.5, 0.16, 'sine', 0.12, 0.055);
    this._noise(0.08, 0.045, 0.04, 2400);
    this.vibrate(tier >= 3 ? [18, 18, 30] : 15);
  }
  kcalTick() { this._tone(980, 0.025, 'sine', 0.045); }
  recipe() {
    [523.3, 659.3, 784.0, 1046.5, 1318.5].forEach((n, i) => this._tone(n, 0.18, 'triangle', 0.12, i * 0.055));
    this.vibrate([20, 18, 25, 18, 40]);
  }
  crunch() {
    const now = performance.now();
    if (now - this._lastHit < 45) return;
    this._lastHit = now;
    this._noise(0.05, 0.07, 0, 1900);
    this._tone(540, 0.045, 'triangle', 0.06, 0, 820);
  }
  ult() {
    [440, 587.3, 784.0, 1174.7].forEach((n, i) => this._tone(n, 0.2, 'square', 0.08, i * 0.045));
    this.vibrate([22, 16, 28, 16, 45]);
  }
  leak() { this._tone(170, 0.12, 'sawtooth', 0.1, 0, 85); this.vibrate([24, 18, 24]); }
  trash() { this._tone(310, 0.07, 'sine', 0.08, 0, 180); this.vibrate(8); }
  win() {
    [523.3, 659.3, 784.0, 1046.5, 1318.5].forEach((n, i) => this._tone(n, 0.24, 'triangle', 0.13, i * 0.075));
    this.vibrate([24, 20, 24, 20, 55]);
  }
  lose() {
    [392, 349, 311, 261].forEach((n, i) => this._tone(n, 0.22, 'sine', 0.1, i * 0.1));
    this.vibrate([35, 25, 55]);
  }
}
