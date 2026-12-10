// FruitRabbit: Orbit Survivor — procedural WebAudio SFX (no audio files, 10 cues) + haptics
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
    if (!this.enabled || this._n >= 6) return;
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
    g.gain.linearRampToValueAtTime(gain || 0.16, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(this.master || ctx.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.02);
    osc.onended = () => { this._n = Math.max(0, this._n - 1); };
  }

  _noise(dur, gain, delay, hz) {
    if (!this.enabled || this._n >= 6) return;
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

  // --- photo zone helpers (same names as FruitRabbit Jelly Shot SFX) ---
  card() { this.play('sfx_card'); }
  cushion(vol = 0.5) { this._tone(150 + vol * 90, 0.06, 'sine', Math.min(0.28, 0.1 + vol * 0.2), 0, 85); this.vibrate('light'); }
  clear() { this.play('sfx_wave_clear'); }

  play(name, opts) {
    if (!this.enabled) return;
    opts = opts || {};
    const p = opts.pitch || 1;
    switch (name) {
      case 'sfx_blade':
        this._noise(0.05, 0.07, 0, 900 * p);
        this._tone(520 * p, 0.05, 'triangle', 0.05);
        break;
      case 'sfx_merge1':
        this._tone(523, 0.08, 'sine', 0.14);
        this._tone(784, 0.1, 'sine', 0.12, 0.07);
        this.vibrate('light');
        break;
      case 'sfx_merge2':
        this._tone(523, 0.08, 'triangle', 0.14);
        this._tone(659, 0.08, 'triangle', 0.13, 0.06);
        this._tone(988, 0.14, 'sine', 0.12, 0.12);
        this.vibrate('medium');
        break;
      case 'sfx_merge3':
        this._tone(523, 0.09, 'triangle', 0.15);
        this._tone(659, 0.09, 'triangle', 0.14, 0.07);
        this._tone(784, 0.1, 'triangle', 0.13, 0.14);
        this._tone(1568, 0.3, 'sine', 0.12, 0.22);
        this._noise(0.2, 0.06, 0.05, 3200);
        this.vibrate('heavy');
        break;
      case 'sfx_core_hit':
        this._tone(120, 0.22, 'sine', 0.22, 0, 60);
        this._noise(0.12, 0.1, 0, 320);
        this.vibrate('medium');
        break;
      case 'sfx_wave_clear':
        this._tone(880, 0.1, 'sine', 0.12);
        this._tone(1174, 0.12, 'sine', 0.11, 0.09);
        this._tone(1568, 0.18, 'sine', 0.1, 0.19);
        break;
      case 'sfx_vortex':
        this._noise(0.5, 0.13, 0, 700);
        this._tone(200, 0.45, 'sine', 0.1, 0, 700);
        this.vibrate('heavy');
        break;
      case 'sfx_spawn':
        this._tone(420, 0.07, 'sine', 0.07, 0, 620);
        break;
      case 'sfx_card':
        this._tone(660, 0.06, 'triangle', 0.09);
        this._noise(0.05, 0.04, 0, 2400);
        break;
      case 'sfx_coin':
        this._tone(1046, 0.05, 'square', 0.05);
        this._tone(1568, 0.06, 'square', 0.04, 0.04);
        break;
      default:
        break;
    }
  }
}
