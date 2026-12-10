// FruitRabbit Jelly Shot — 9 Distinct Jelly/Billiard/Slingshot SFX + Haptics (Spec 7.4)
export class SoundFX {
  constructor() {
    this.enabled = true;
    this.hapticsEnabled = true;
    this.ctx = null;
    this.master = null;
    this._activeCount = 0;
    this._lastBump = 0;
    this._lastStretch = 0;

    if (typeof window !== 'undefined') {
      const unlock = () => this._ensureCtx();
      window.addEventListener('pointerdown', unlock, { once: true, passive: true });
      window.addEventListener('touchstart', unlock, { once: true, passive: true });
    }
  }

  _ensureCtx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
        const comp = this.ctx.createDynamicsCompressor();
        comp.threshold.value = -12;
        comp.ratio.value = 5;
        comp.connect(this.ctx.destination);
        this.master = comp;
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  vibrate(pattern) {
    if (!this.hapticsEnabled) return;
    try {
      if (typeof window !== 'undefined' && window.HapticEngine) {
        if (Array.isArray(pattern) && typeof window.HapticEngine.heavy === 'function') window.HapticEngine.heavy();
        else if (typeof window.HapticEngine.light === 'function') window.HapticEngine.light();
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {}
  }

  _tone(freq, dur = 0.08, type = 'sine', gain = 0.2, delay = 0, slide = null) {
    if (!this.enabled || this._activeCount >= 6) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this._activeCount++;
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
    osc.onended = () => { this._activeCount = Math.max(0, this._activeCount - 1); };
  }

  _noise(dur = 0.06, gain = 0.14, delay = 0, freq = 1400) {
    if (!this.enabled || this._activeCount >= 6) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    this._activeCount++;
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
    src.onended = () => { this._activeCount = Math.max(0, this._activeCount - 1); };
  }

  card() { this._tone(680, 0.04, 'sine', 0.15, 0, 920); this.vibrate(8); }
  stretch(ratio = 0.5) {
    const now = performance.now();
    if (now - this._lastStretch < 90) return;
    this._lastStretch = now;
    this._tone(160 + ratio * 180, 0.045, 'triangle', 0.08);
  }
  sling(t = 0.5) {
    this._tone(240 + t * 180, 0.11, 'triangle', 0.24, 0, 720 + t * 320);
    this._noise(0.04, 0.1, 0, 1600);
    this.vibrate(14);
  }
  cushion(vol = 0.5) {
    this._tone(150 + vol * 90, 0.06, 'sine', Math.min(0.28, 0.1 + vol * 0.2), 0, 85);
    this.vibrate(10);
  }
  bump(vol = 0.5) {
    const now = performance.now();
    if (now - this._lastBump < 45) return;
    this._lastBump = now;
    this._tone(340 + vol * 220, 0.055, 'sine', Math.min(0.26, 0.1 + vol * 0.18), 0, 520);
    this.vibrate(12);
  }
  merge1() {
    this._tone(523.3, 0.1, 'triangle', 0.24, 0, 680);
    this._tone(784.0, 0.15, 'sine', 0.22, 0.06);
    this.vibrate([18, 14, 28]);
  }
  merge2() {
    [523.3, 659.3, 1046.5].forEach((f, i) => this._tone(f, 0.16, 'triangle', 0.25, i * 0.055));
    this.vibrate([25, 18, 45]);
  }
  spark() {
    this._noise(0.11, 0.24, 0, 2200);
    this._tone(720, 0.12, 'triangle', 0.24, 0, 1320);
    this.vibrate([20, 14, 30]);
  }
  breakObs() {
    this._noise(0.09, 0.22, 0, 1600);
    this._tone(440, 0.09, 'square', 0.12, 0, 220);
    this.vibrate(22);
  }
  pocket() {
    this._tone(440, 0.09, 'sine', 0.24, 0, 880);
    this._tone(880, 0.14, 'triangle', 0.22, 0.06, 1174);
    this.vibrate([15, 12, 24]);
  }
  orderDone() {
    [587.3, 784.0, 1174.7].forEach((f, i) => this._tone(f, 0.18, 'triangle', 0.25, i * 0.06));
    this.vibrate([24, 16, 48]);
  }
  rush() {
    [440, 554.4, 659.3, 880, 1108.7].forEach((f, i) => this._tone(f, 0.2, 'sawtooth', 0.12, i * 0.045));
    this.vibrate([25, 15, 30, 15, 55]);
  }
  clear() {
    [523.3, 659.3, 784.0, 1046.5, 1318.5].forEach((f, i) => this._tone(f, 0.24, 'triangle', 0.26, i * 0.07));
    this.vibrate([28, 18, 28, 18, 60]);
  }
  fail() {
    [392, 349, 311, 261].forEach((f, i) => this._tone(f, 0.22, 'sine', 0.2, i * 0.1));
    this.vibrate([35, 25, 55]);
  }
}
