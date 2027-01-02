// Web Audio API Bubble Pop & Haptic Vibration Engine
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('nb_muted') === '1';
    this.vibeEnabled = localStorage.getItem('nb_vibe') !== '0';
    this._lastBlowTs = 0;
    this._lastBlowVibeTs = 0;
    this._lastKillTs = 0;
    this._lastKillVibeTs = 0;
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('nb_muted', this.muted ? '1' : '0');
    return this.muted;
  }

  toggleVibe() {
    this.vibeEnabled = !this.vibeEnabled;
    localStorage.setItem('nb_vibe', this.vibeEnabled ? '1' : '0');
    if (this.vibeEnabled) this.vibrate(25);
    return this.vibeEnabled;
  }

  vibrate(pattern) {
    if (!this.vibeEnabled) return;
    try {
      if ('vibrate' in navigator) navigator.vibrate(pattern);
    } catch {}
  }

  tone(freq, dur = 0.12, type = 'sine', vol = 0.12, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  noisePuff(dur = 0.09, filterFreq = 900, vol = 0.08) {
    const ctx = this.ensure();
    if (!ctx) return;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(filterFreq, ctx.currentTime);
    flt.Q.setValueAtTime(1.4, ctx.currentTime);
    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt);
    flt.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  // Bubbly air-puff ("푿!") + gentle haptic when eco weapons shoot from Noblips' mouth!
  playMouthBlow() {
    const nowMs = performance.now();
    if (nowMs - this._lastBlowVibeTs >= 150) {
      this._lastBlowVibeTs = nowMs;
      this.vibrate(10);
    }
    if (nowMs - this._lastBlowTs < 110) return;
    this._lastBlowTs = nowMs;
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.065);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.085, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
    this.noisePuff(0.06, 1250, 0.045);
  }

  // Deep juicy cannon blow ("후~ 펑!!") + punchy haptic when giant steel barrel shoots from mouth!
  playMouthBarrel() {
    this.vibrate([30, 22, 55]);
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(88, now + 0.18);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.24);
    this.noisePuff(0.16, 680, 0.14);
    this.tone(520, 0.1, 'sine', 0.1, 0.04);
  }

  // Crisp pop + tactile haptic vibration when trash disappears!
  playTrashClear(isBoss = false, isBarrel = false) {
    const nowMs = performance.now();
    if (isBoss) {
      this.vibrate([45, 30, 75]);
      this.playPerfectPop();
      return;
    }
    if (nowMs - this._lastKillVibeTs >= 85) {
      this._lastKillVibeTs = nowMs;
      this.vibrate(isBarrel ? 22 : 12);
    }
    if (nowMs - this._lastKillTs < 75) return;
    this._lastKillTs = nowMs;
    this.tone(isBarrel ? 440 : 580, 0.06, 'sine', 0.07);
    this.tone(isBarrel ? 720 : 880, 0.07, 'triangle', 0.055, 0.025);
  }

  // Strong "펑!!" Explosion SFX + Heavy Multi-Pulse Haptic Vibration when Black Demon / Boss shatters!
  playDemonExplode(isBoss = false) {
    this.vibrate(isBoss ? [70, 35, 100, 30, 130] : [40, 22, 65]);
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime;

    // 1. Deep sub-bass "펑!!" explosion boom
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(isBoss ? 150 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(isBoss ? 32 : 46, now + (isBoss ? 0.42 : 0.26));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(isBoss ? 0.34 : 0.22, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (isBoss ? 0.46 : 0.28));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + (isBoss ? 0.48 : 0.30));

    // 2. Heavy explosive noise blast + debris crackle
    this.noisePuff(isBoss ? 0.38 : 0.22, isBoss ? 420 : 620, isBoss ? 0.28 : 0.18);
    this.noisePuff(isBoss ? 0.24 : 0.14, 1550, isBoss ? 0.14 : 0.09);

    // 3. Punchy victory pop chord for Giant Demon Boss
    if (isBoss) {
      [392.0, 523.25, 659.25, 783.99].forEach((f, i) => this.tone(f, 0.24, 'triangle', 0.12, 0.08 + i * 0.05));
    }
  }

  playPop() {
    this.vibrate(14);
    this.tone(480, 0.08, 'sine', 0.12);
    this.tone(740, 0.09, 'triangle', 0.08, 0.03);
  }

  playPerfectPop() {
    this.vibrate([25, 30, 55]);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 0.22, 'sine', 0.13, i * 0.055));
  }

  playMerge() {
    this.vibrate([20, 25, 45]);
    this.tone(587.33, 0.15, 'triangle', 0.12);
    this.tone(880, 0.22, 'sine', 0.13, 0.07);
    this.tone(1174.66, 0.26, 'sine', 0.11, 0.14);
  }

  playOops() {
    this.vibrate([30, 40, 30]);
    this.tone(240, 0.15, 'sawtooth', 0.06);
    this.tone(175, 0.2, 'sawtooth', 0.05, 0.09);
  }

  playSplash() {
    this.vibrate(18);
    this.tone(360, 0.1, 'sine', 0.09);
    this.tone(620, 0.14, 'sine', 0.08, 0.05);
  }

  playFever() {
    this.vibrate([40, 30, 40, 30, 80]);
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.13, i * 0.06));
  }
}

export const sound = new SoundEngine();
