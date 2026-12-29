// Web Audio API Bubble Pop & Haptic Vibration Engine
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('nb_muted') === '1';
    this.vibeEnabled = localStorage.getItem('nb_vibe') !== '0';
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
