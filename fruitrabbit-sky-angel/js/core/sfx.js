// FruitRabbit: Sky Angel — procedural WebAudio SFX (no audio files) + haptics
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
    if (!this.enabled || this._n >= 8) return;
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

  _noise(dur, gain, delay, hz) {
    if (!this.enabled || this._n >= 8) return;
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
    f.Q.value = 0.9;
    const g = ctx.createGain();
    g.gain.value = gain || 0.12;
    src.connect(f); f.connect(g); g.connect(this.master || ctx.destination);
    src.start(t0);
    src.onended = () => { this._n = Math.max(0, this._n - 1); };
  }

  vibrate(kind) {
    if (!this.hapticsEnabled) return;
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        if (Array.isArray(kind)) navigator.vibrate(kind);
        else navigator.vibrate(kind === 'heavy' ? 26 : kind === 'medium' ? 14 : 8);
      }
    } catch (e) { /* ignore */ }
  }

  card() { this._tone(660, 0.06, 'triangle', 0.09); this._noise(0.05, 0.04, 0, 2400); }
  cushion(vol = 0.5) { this._tone(150 + vol * 90, 0.06, 'sine', Math.min(0.28, 0.1 + vol * 0.2), 0, 85); }
  clear() { this.play('sfx_clear'); }

  play(name, opts) {
    if (!this.enabled) return;
    const p = (opts && opts.pitch) || 1;
    switch (name) {
      case 'sfx_catch':
        this._tone(760 * p, 0.07, 'sine', 0.11);
        this._tone(1140 * p, 0.09, 'sine', 0.08, 0.05);
        break;
      case 'sfx_gold':
        this._tone(880, 0.08, 'triangle', 0.14);
        this._tone(1320, 0.1, 'triangle', 0.12, 0.06);
        this._tone(1760, 0.18, 'sine', 0.1, 0.13);
        this.vibrate('medium');
        break;
      case 'sfx_hit':
        this._tone(140, 0.24, 'sine', 0.22, 0, 62);
        this._noise(0.16, 0.11, 0, 320);
        break;
      case 'sfx_smash':
        this._noise(0.1, 0.09, 0, 1200);
        this._tone(520, 0.08, 'triangle', 0.08, 0, 760);
        break;
      case 'sfx_fever':
        this._tone(523, 0.1, 'triangle', 0.15);
        this._tone(659, 0.1, 'triangle', 0.14, 0.08);
        this._tone(784, 0.12, 'triangle', 0.13, 0.16);
        this._tone(1568, 0.36, 'sine', 0.12, 0.26);
        this._noise(0.26, 0.06, 0.08, 3200);
        break;
      case 'sfx_clear':
        this._tone(784, 0.1, 'sine', 0.12);
        this._tone(1046, 0.12, 'sine', 0.11, 0.09);
        this._tone(1568, 0.2, 'sine', 0.1, 0.2);
        break;
      case 'sfx_fail':
        this._tone(392, 0.16, 'sine', 0.14, 0, 300);
        this._tone(262, 0.3, 'sine', 0.14, 0.14, 180);
        break;
      case 'sfx_coin':
        this._tone(1046, 0.05, 'square', 0.05);
        this._tone(1568, 0.06, 'square', 0.04, 0.04);
        break;
      case 'sfx_upgrade':
        this._tone(660, 0.08, 'triangle', 0.12);
        this._tone(990, 0.12, 'triangle', 0.1, 0.07);
        this._tone(1320, 0.16, 'sine', 0.09, 0.15);
        this.vibrate('medium');
        break;
      default:
        break;
    }
  }
}
