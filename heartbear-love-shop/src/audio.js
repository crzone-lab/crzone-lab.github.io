// Lightweight Web Audio API ASMR Sound & Haptic Vibration Engine
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('hb_muted') === '1';
    this.vibeEnabled = localStorage.getItem('hb_vibe') !== '0';
  }

  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('hb_muted', this.muted ? '1' : '0');
    return this.muted;
  }

  toggleVibe() {
    this.vibeEnabled = !this.vibeEnabled;
    localStorage.setItem('hb_vibe', this.vibeEnabled ? '1' : '0');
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

  playPick() {
    this.vibrate(14);
    this.tone(520, 0.09, 'sine', 0.11);
    this.tone(660, 0.07, 'triangle', 0.06, 0.03);
  }

  playPlace() {
    this.vibrate(20);
    this.tone(440, 0.08, 'triangle', 0.11);
    this.tone(587, 0.10, 'sine', 0.10, 0.04);
  }

  playInvalid() {
    this.vibrate([25, 35, 25]);
    this.tone(240, 0.12, 'sawtooth', 0.05);
    this.tone(200, 0.12, 'sawtooth', 0.04, 0.07);
  }

  playSetComplete() {
    this.vibrate([30, 40, 60]);
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, 0.28, 'sine', 0.12, i * 0.065);
    });
  }

  playStageClear() {
    this.vibrate([40, 40, 40, 40, 90]);
    const notes = [523.25, 659.25, 783.99, 880, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.tone(f, 0.34, 'triangle', 0.12, i * 0.075);
    });
  }

  playChime() {
    this.vibrate(18);
    this.tone(783.99, 0.18, 'sine', 0.11);
    this.tone(1046.5, 0.28, 'sine', 0.12, 0.09);
  }

  playPop() {
    this.vibrate(10);
    this.tone(620, 0.07, 'sine', 0.09);
  }
}

export const sound = new SoundEngine();
