// FruitRabbit Defense - Unique Tactical Arcade Web Audio Synthesizer + Haptics
// Distinct from Merge Cafe: punchy synth plucks, noise splashes, brass/chiptune fanfares & rich vibration feedback.

export class SoundFX {
  constructor() {
    this.enabled = true;
    this.bgmEnabled = true;
    this.hapticsEnabled = true;
    this.ctx = null;
    this._bgmTimer = null;
    this._step = 0;
    this._lastHitAt = 0;
    this._lastKillAt = 0;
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

  // Upbeat, bouncy defense march groove (distinct from Merge Cafe's slow cafe arpeggio)
  startBgmOnGesture() {
    if (!this.bgmEnabled || this._bgmTimer) return;
    this._ensureCtx();
    const melody = [
      349.2, 440.0, 523.3, 440.0, 587.3, 523.3, 440.0, 392.0,
      329.6, 392.0, 493.9, 392.0, 523.3, 440.0, 392.0, 349.2,
    ];
    const bass = [174.6, 174.6, 146.8, 146.8, 196.0, 196.0, 130.8, 130.8];

    this._bgmTimer = setInterval(() => {
      if (!this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const idx = this._step % melody.length;

      // Crisp square-lead pizzicato pluck
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const flt = this.ctx.createBiquadFilter();
      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(1400, now);
      osc.type = 'square';
      osc.frequency.setValueAtTime(melody[idx], now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.014, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
      osc.connect(flt);
      flt.connect(g);
      g.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.18);

      // Soft bouncing bass on every 2nd step
      if (this._step % 2 === 0) {
        const b = this.ctx.createOscillator();
        const bg = this.ctx.createGain();
        b.type = 'sine';
        b.frequency.setValueAtTime(bass[(this._step >> 1) % bass.length], now);
        bg.gain.setValueAtTime(0.0001, now);
        bg.gain.linearRampToValueAtTime(0.024, now + 0.015);
        bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
        b.connect(bg);
        bg.connect(this.ctx.destination);
        b.start(now);
        b.stop(now + 0.26);
      }

      this._step++;
    }, 240);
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

  _tone(freq, dur = 0.09, type = 'square', gain = 0.1, delay = 0, slide = null, lpFreq = 2600) {
    if (!this.enabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(lpFreq, now);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slide), now + dur);
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  _noise(dur = 0.06, gain = 0.08, delay = 0, hpFreq = 900) {
    if (!this.enabled) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const frames = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, frames, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.setValueAtTime(hpFreq, now);
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt);
    flt.connect(g);
    g.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  // Crisp tactical UI tap
  tap() {
    this._tone(860, 0.04, 'sine', 0.08, 0, 1180, 3200);
    this.vibrate(6);
  }

  // Spring-launch unit deploy
  summon() {
    this._tone(310, 0.075, 'square', 0.09, 0, 680, 2000);
    this._tone(920, 0.09, 'sine', 0.1, 0.045, 1180, 3600);
    this.vibrate(12);
  }

  // Lucky Roll jackpot vs miss
  luckyWin() {
    [587.3, 740.0, 880.0, 1174.7, 1480.0].forEach((n, i) => {
      this._tone(n, 0.12, 'square', 0.09, i * 0.042, null, 2800);
    });
    this._noise(0.14, 0.06, 0.08, 2400);
    this.vibrate([18, 20, 18, 20, 42]);
  }

  luckyFail() {
    this._tone(420, 0.09, 'sawtooth', 0.07, 0, 290, 1400);
    this._tone(270, 0.11, 'sine', 0.08, 0.08, 190, 1200);
    this.vibrate([10, 18, 12]);
  }

  // Gacha grade reveal stinger (common → legend gets stronger chord + haptics)
  gradeReveal(grade = 'common') {
    if (grade === 'legend') {
      [523.3, 659.3, 784.0, 1046.5, 1318.5, 1568.0].forEach((n, i) => {
        this._tone(n, i === 5 ? 0.36 : 0.13, 'square', 0.09, i * 0.05, null, 3400);
        this._tone(n * 0.5, 0.16, 'triangle', 0.07, i * 0.05, null, 1800);
      });
      this._noise(0.2, 0.06, 0.18, 2600);
      this.vibrate([28, 22, 28, 22, 45, 22, 80]);
    } else if (grade === 'epic') {
      [587.3, 740.0, 880.0, 1174.7].forEach((n, i) => {
        this._tone(n, 0.13, 'square', 0.085, i * 0.05, null, 3000);
      });
      this._noise(0.1, 0.045, 0.1, 2400);
      this.vibrate([20, 16, 34]);
    } else if (grade === 'rare') {
      [659.3, 880.0, 1046.5].forEach((n, i) => {
        this._tone(n, 0.11, 'sine', 0.1, i * 0.05, null, 3600);
      });
      this.vibrate([14, 12, 22]);
    } else {
      this._tone(523.3, 0.1, 'sine', 0.07, 0.02, null, 2600);
      this.vibrate(8);
    }
  }

  // Quick position swap whoosh
  swap() {
    this._noise(0.055, 0.055, 0, 1400);
    this._tone(340, 0.06, 'triangle', 0.09, 0, 590, 2400);
    this.vibrate(8);
  }

  // Power-up tactical merge chord (rises with tier T2~T4)
  merge(tier = 2) {
    const base = 360 + tier * 85;
    this._tone(base, 0.11, 'sawtooth', 0.1, 0, base * 1.25, 2200);
    this._tone(base * 1.5, 0.14, 'square', 0.08, 0.04, base * 1.6, 2600);
    this._tone(base * 2, 0.18, 'sine', 0.12, 0.085, null, 4000);
    this._noise(0.09, 0.05, 0.05, 2200);
    this.vibrate(tier >= 4 ? [22, 20, 32, 20, 50] : [16, 18, 26]);
  }

  // Synergy chain activation chime
  synergy() {
    [523.3, 659.3, 784.0, 1046.5, 1318.5].forEach((n, i) => {
      this._tone(n, 0.15, 'sine', 0.1, i * 0.038, null, 3800);
    });
    this.vibrate([15, 15, 32]);
  }

  // Card 3-pick confirmation lock-in
  cardPick() {
    this._tone(660, 0.08, 'square', 0.08, 0, 880, 2400);
    this._tone(1320, 0.16, 'sine', 0.11, 0.06, null, 3800);
    this.vibrate([14, 16, 26]);
  }

  // Snappy juice impact pop (throttled for clean mix)
  hit() {
    const now = performance.now();
    if (now - this._lastHitAt < 55) return;
    this._lastHitAt = now;
    this._tone(240 + Math.random() * 60, 0.035, 'triangle', 0.045, 0, 130, 1200);
    this._noise(0.025, 0.028, 0, 1800);
  }

  // Crisp enemy bubble-pop KO
  kill() {
    const now = performance.now();
    if (now - this._lastKillAt < 45) return;
    this._lastKillAt = now;
    this._tone(520, 0.055, 'sine', 0.08, 0, 1180, 3400);
    this._noise(0.035, 0.04, 0.015, 2200);
    this.vibrate(5);
  }

  // Base counter took freshness damage
  baseHit() {
    this._tone(160, 0.14, 'sawtooth', 0.12, 0, 68, 700);
    this._noise(0.07, 0.06, 0, 500);
    this.vibrate([26, 20, 30]);
  }

  // Dramatic boss warning double-horn siren
  boss() {
    this._tone(130, 0.28, 'sawtooth', 0.14, 0, 92, 950);
    this._tone(195, 0.26, 'square', 0.09, 0.04, 138, 1200);
    this._tone(130, 0.34, 'sawtooth', 0.15, 0.28, 82, 950);
    this._tone(195, 0.32, 'square', 0.1, 0.32, 123, 1200);
    this.vibrate([45, 35, 65, 35, 80]);
  }

  // Explosive Harvest Fever wave + splash
  fever() {
    [440, 554.4, 659.3, 880, 1108.7, 1318.5].forEach((n, i) => {
      this._tone(n, 0.18, 'square', 0.09, i * 0.04, n * 1.04, 3000);
    });
    this._noise(0.28, 0.09, 0.06, 1400);
    this.vibrate([24, 18, 24, 18, 24, 18, 55]);
  }

  // Recycle unit 50% refund
  trash() {
    this._tone(380, 0.075, 'square', 0.07, 0, 190, 1400);
    this.vibrate(10);
  }

  // Lucky Jackpot Fanfare (festive brass + bell sparkle + celebratory haptic!)
  fanfare() {
    const notes = [523.3, 659.3, 784.0, 1046.5, 987.8, 1174.7, 1318.5, 1568.0];
    notes.forEach((n, i) => {
      const delay = i * 0.055;
      this._tone(n, i === notes.length - 1 ? 0.42 : 0.14, 'square', 0.095, delay, null, 3200);
      this._tone(n * 0.5, 0.16, 'triangle', 0.08, delay, null, 1800);
    });
    this._noise(0.18, 0.06, 0.22, 2600);
    this.vibrate([25, 18, 25, 18, 35, 20, 65]);
  }

  // Chapter clear fanfare
  win() {
    [523.3, 659.3, 784.0, 1046.5, 987.8, 1046.5].forEach((n, i) => {
      this._tone(n, i === 5 ? 0.35 : 0.14, 'square', 0.1, i * 0.075, null, 2800);
    });
    this.vibrate([25, 20, 25, 20, 60]);
  }

  // Freshness depleted cadence
  lose() {
    [392.0, 349.2, 311.1, 261.6].forEach((n, i) => {
      this._tone(n, 0.22, 'sawtooth', 0.08, i * 0.11, n * 0.94, 1200);
    });
    this.vibrate([40, 30, 65]);
  }
}
