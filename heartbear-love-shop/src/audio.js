// Lightweight Web Audio API ASMR Sound Engine (zero external audio files needed)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('hb_muted') === '1';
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
    this.tone(520, 0.09, 'sine', 0.11);
    this.tone(660, 0.07, 'triangle', 0.06, 0.03);
  }

  playPlace() {
    this.tone(440, 0.08, 'triangle', 0.11);
    this.tone(587, 0.10, 'sine', 0.10, 0.04);
  }

  playInvalid() {
    this.tone(240, 0.12, 'sawtooth', 0.05);
    this.tone(200, 0.12, 'sawtooth', 0.04, 0.07);
  }

  playSetComplete() {
    // Cozy music-box major arpeggio
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.tone(f, 0.28, 'sine', 0.12, i * 0.065);
    });
  }

  playStageClear() {
    const notes = [523.25, 659.25, 783.99, 880, 1046.5, 1318.5];
    notes.forEach((f, i) => {
      this.tone(f, 0.34, 'triangle', 0.12, i * 0.075);
    });
  }

  playChime() {
    this.tone(783.99, 0.18, 'sine', 0.11);
    this.tone(1046.5, 0.28, 'sine', 0.12, 0.09);
  }

  playPop() {
    this.tone(620, 0.07, 'sine', 0.09);
  }
}

export const sound = new SoundEngine();
