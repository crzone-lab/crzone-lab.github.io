// FruitRabbit: Terra Farm — 절차적 WebAudio 효과음 + 햅틱 (오디오 파일 없음)
export class SoundFX {
  constructor() {
    this.enabled = true;
    this.hapticsEnabled = true;
    this.ctx = null;
    this.master = null;
    this._n = 0;
    this._lastTick = 0;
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

  // ── 공용 큐
  card() { this._tone(660, 0.06, 'triangle', 0.09); this._noise(0.05, 0.04, 0, 2400); }
  coin() { this._tone(1046, 0.05, 'square', 0.05); this._tone(1568, 0.06, 'square', 0.04, 0.04); }
  cushion(v = 0.5) { this._tone(150 + v * 90, 0.06, 'sine', Math.min(0.28, 0.1 + v * 0.2), 0, 85); this.vibrate('light'); }
  clear() { this.win(); }

  tick() {
    const now = performance.now();
    if (now - this._lastTick < 70) return;
    this._lastTick = now;
    this._noise(0.045, 0.05, 0, 720 + Math.random() * 260);
    this._tickN = (this._tickN || 0) + 1;
    if (this._tickN % 8 === 0) this.vibrate('light');
  }

  dig() { this._noise(0.06, 0.07, 0, 800); this._tone(180, 0.05, 'triangle', 0.05); }

  splash() { this._tone(700, 0.08, 'sine', 0.07, 0, 420); this._noise(0.06, 0.05, 0, 1800); }

  pop() {
    this._tone(523, 0.09, 'triangle', 0.15);
    this._tone(784, 0.12, 'sine', 0.13, 0.08);
    this._tone(1046, 0.22, 'sine', 0.11, 0.17);
    this._noise(0.18, 0.07, 0.02, 2800);
    this.vibrate('heavy');
  }

  win() {
    this._tone(659, 0.1, 'triangle', 0.13);
    this._tone(880, 0.1, 'triangle', 0.12, 0.09);
    this._tone(1174, 0.16, 'sine', 0.12, 0.19);
    this._tone(1568, 0.26, 'sine', 0.1, 0.3);
  }

  fail() {
    this._tone(300, 0.18, 'sine', 0.12, 0, 180);
    this._tone(200, 0.24, 'sine', 0.1, 0.14, 120);
    this.vibrate('medium');
  }

  shield() { this._tone(880, 0.12, 'sine', 0.09, 0, 1320); }

  play(name, opts) {
    if (!this.enabled) return;
    const p = (opts && opts.pitch) || 1;
    switch (name) {
      case 'sfx_card': this.card(); break;
      case 'sfx_coin': this.coin(); break;
      case 'sfx_wave_clear': this.win(); break;
      case 'sfx_blade': this._noise(0.05, 0.07, 0, 900 * p); this._tone(520 * p, 0.05, 'triangle', 0.05); break;
      case 'sfx_spawn': this._tone(420, 0.07, 'sine', 0.07, 0, 620); break;
      default: break;
    }
  }
}
