// Cozy Web Audio API Synthesizer (SFX + Soft Lo-Fi Cafe BGM Loop)

export class SoundFX {
  constructor() {
    this.enabled = true;
    this.bgmEnabled = true;
    this.hapticsEnabled = true;
    this.ctx = null;
    this._bgmTimer = null;
    this._bgmStep = 0;
  }

  vibrate(pattern) {
    if (!this.hapticsEnabled) return;
    try {
      if (window.AndroidCafeHaptics && typeof window.AndroidCafeHaptics.vibrate === 'function') {
        window.AndroidCafeHaptics.vibrate(Array.isArray(pattern) ? pattern[0] : pattern);
        return;
      }
      if (window.webkit?.messageHandlers?.cafeBridge) {
        window.webkit.messageHandlers.cafeBridge.postMessage({ action: 'haptic', pattern });
        return;
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore on unsupported browsers
    }
  }

  _ensureCtx() {
    if (!this.enabled && !this.bgmEnabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  startBgmOnGesture() {
    if (!this.bgmEnabled || this._bgmTimer) return;
    this._ensureCtx();
    // Gentle pastel cafe chord progression (Cmaj7 -> Am7 -> Fmaj7 -> G6)
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 329.63],
    ];
    const playStep = () => {
      if (!this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const chord = chords[Math.floor(this._bgmStep / 4) % chords.length];
      const note = chord[this._bgmStep % chord.length];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.022, now + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);
      this._bgmStep++;
    };
    this._bgmTimer = setInterval(playStep, 580);
  }

  setBgmEnabled(flag) {
    this.bgmEnabled = !!flag;
    if (!this.bgmEnabled && this._bgmTimer) {
      clearInterval(this._bgmTimer);
      this._bgmTimer = null;
    } else if (this.bgmEnabled) {
      this.startBgmOnGesture();
    }
  }

  _tone(freq, duration = 0.12, type = 'sine', gain = 0.14, delay = 0, slideTo = null) {
    if (!this.enabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);
    }
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  tap() {
    this._tone(520, 0.06, 'triangle', 0.08, 0, 620);
    this.vibrate(10);
  }

  merge(tier = 2, combo = 1) {
    const base = 360 + Math.min(tier, 8) * 55 + Math.min(combo, 6) * 28;
    this._tone(base, 0.12, 'triangle', 0.16, 0, base * 1.25);
    this._tone(base * 1.5, 0.14, 'sine', 0.12, 0.05);
    this.vibrate(combo >= 3 || tier >= 5 ? [16, 24, 24] : 18);
  }

  deliver(isPopular = false) {
    const notes = isPopular ? [587, 740, 880, 1175] : [523, 659, 784];
    notes.forEach((n, i) => this._tone(n, 0.16, 'triangle', 0.14, i * 0.055));
    this.vibrate(isPopular ? [22, 28, 22, 28, 42] : [18, 26, 30]);
  }

  coin() {
    this._tone(988, 0.08, 'sine', 0.09, 0, 1318);
    this.vibrate(12);
  }

  unlock() {
    [523, 659, 784, 1046].forEach((n, i) => this._tone(n, 0.22, 'triangle', 0.16, i * 0.07));
    this.vibrate([20, 30, 38]);
  }

  fever() {
    [523, 659, 784, 988, 1175, 1318].forEach((n, i) => this._tone(n, 0.2, 'sine', 0.14, i * 0.05));
    this.vibrate([28, 25, 28, 25, 50]);
  }

  lucky() {
    this._tone(660, 0.1, 'sine', 0.14, 0, 1320);
    this._tone(1046, 0.18, 'triangle', 0.14, 0.08);
    this.vibrate([15, 24, 28]);
  }
}
