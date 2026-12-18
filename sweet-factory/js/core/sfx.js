// FruitRabbit: Sweet Factory — procedural WebAudio SFX (no audio files needed) + haptics
export class SoundFX {
  constructor() {
    this.enabled = true;
    this.hapticsEnabled = true;
    this.ctx = null;
    this.master = null;
    this._n = 0;
    if (typeof window !== 'undefined') {
      const unlock = () => this._ctx();
      window.addEventListener('pointerdown', unlock, { once: true, passive: true });
      window.addEventListener('touchstart', unlock, { once: true, passive: true });
    }
  }

  _ctx() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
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

  _tone(freq, dur, type, gain, delay, slide) {
    if (!this.enabled || this._n >= 10) return;
    const ctx = this._ctx();
    if (!ctx) return;
    this._n++;
    const t0 = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(gain || 0.16, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.master || ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
    osc.onended = () => { this._n = Math.max(0, this._n - 1); };
  }

  _noise(dur, gain, delay, hz, q) {
    if (!this.enabled || this._n >= 10) return;
    const ctx = this._ctx();
    if (!ctx) return;
    this._n++;
    const t0 = ctx.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const f = ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = hz || 1600;
    f.Q.value = q || 0.9;
    const g = ctx.createGain();
    g.gain.value = gain || 0.12;
    src.connect(f); f.connect(g); g.connect(this.master || ctx.destination);
    src.start(t0);
    src.onended = () => { this._n = Math.max(0, this._n - 1); };
  }

  vibrate(kind) {
    if (!this.hapticsEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        if (Array.isArray(kind)) navigator.vibrate(kind);
        else navigator.vibrate(kind === 'heavy' ? 28 : kind === 'medium' ? 14 : 10);
      }
    } catch (e) { /* ignore */ }
  }

  card() { this._tone(720, 0.05, 'triangle', 0.08); this._noise(0.04, 0.03, 0, 2600); }
  cushion(vol = 0.5) { this._tone(150 + vol * 90, 0.06, 'sine', Math.min(0.26, 0.1 + vol * 0.2), 0, 85); }
  clear() { this.play('sfx_jackpot'); }

  play(name, opts) {
    if (!this.enabled) return;
    const p = (opts && opts.pitch) || 1;
    const combo = (opts && opts.step) || 0;
    const shift = Math.pow(1.06, Math.min(24, combo));
    switch (name) {
      case 'sfx_sort': // jelly plop into its jar
        this._tone(620 * shift * p, 0.07, 'sine', 0.10, 0, 940 * shift * p);
        this._noise(0.05, 0.035, 0, 2200);
        break;
      case 'sfx_merge': // Lv up chime
        this._tone(660 * p, 0.09, 'triangle', 0.13);
        this._tone(880 * p, 0.10, 'triangle', 0.12, 0.07);
        this._tone(1320 * p, 0.16, 'sine', 0.10, 0.14);
        break;
      case 'sfx_jackpot': // crown parfait fanfare
        this._tone(523, 0.09, 'triangle', 0.14);
        this._tone(659, 0.09, 'triangle', 0.13, 0.07);
        this._tone(784, 0.10, 'triangle', 0.13, 0.14);
        this._tone(1046, 0.12, 'triangle', 0.12, 0.21);
        this._tone(1568, 0.34, 'sine', 0.12, 0.30);
        this._noise(0.28, 0.06, 0.1, 3400);
        break;
      case 'sfx_gold':
        this._tone(1046, 0.07, 'triangle', 0.13);
        this._tone(1568, 0.09, 'triangle', 0.12, 0.06);
        this._tone(2093, 0.20, 'sine', 0.10, 0.13);
        break;
      case 'sfx_rainbow':
        this._tone(784, 0.08, 'sine', 0.12);
        this._tone(988, 0.08, 'sine', 0.12, 0.06);
        this._tone(1318, 0.1, 'sine', 0.12, 0.12);
        this._tone(1976, 0.24, 'sine', 0.11, 0.19);
        this._noise(0.22, 0.05, 0.1, 4200);
        break;
      case 'sfx_fever':
        this._tone(523, 0.1, 'sawtooth', 0.09);
        this._tone(659, 0.1, 'sawtooth', 0.09, 0.08);
        this._tone(784, 0.12, 'triangle', 0.13, 0.16);
        this._tone(1568, 0.4, 'sine', 0.12, 0.26);
        this._noise(0.3, 0.06, 0.08, 3200);
        break;
      case 'sfx_coin':
        this._tone(1175, 0.05, 'square', 0.045);
        this._tone(1760, 0.07, 'square', 0.04, 0.04);
        break;
      case 'sfx_idle':
        this._tone(880 * p, 0.05, 'sine', 0.06);
        this._tone(1320 * p, 0.07, 'sine', 0.05, 0.04);
        break;
      case 'sfx_upgrade':
        this._tone(660, 0.08, 'triangle', 0.12);
        this._tone(990, 0.12, 'triangle', 0.10, 0.07);
        this._tone(1320, 0.16, 'sine', 0.09, 0.15);
        this.vibrate('medium');
        break;
      case 'sfx_expand':
        this._tone(392, 0.12, 'triangle', 0.12);
        this._tone(523, 0.12, 'triangle', 0.12, 0.1);
        this._tone(659, 0.12, 'triangle', 0.12, 0.2);
        this._tone(1046, 0.3, 'sine', 0.12, 0.3);
        this._noise(0.4, 0.05, 0.15, 2800);
        break;
      case 'sfx_deny':
        this._tone(220, 0.1, 'square', 0.06, 0, 150);
        break;
      case 'sfx_tap':
        this._tone(480, 0.03, 'sine', 0.05);
        break;
      default:
        break;
    }
  }
}
