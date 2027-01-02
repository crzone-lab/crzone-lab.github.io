// Web Audio Synthesizer + Haptic Vibration Feedback (Settings toggleable)
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('hb_mart_muted') === '1';
    this.vibe = localStorage.getItem('hb_mart_vibe') !== '0';
  }
  ensure() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  }
  haptic(ms = 12) {
    if (!this.vibe) return;
    try { navigator.vibrate?.(ms); } catch {}
  }
  tone(freq, dur = 0.09, type = 'sine', vol = 0.14, delay = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }
  playPop() {
    this.tone(540, 0.07, 'sine', 0.12);
    this.tone(760, 0.06, 'triangle', 0.09, 0.03);
    this.haptic(8);
  }
  playPickup() {
    this.tone(620, 0.06, 'sine', 0.10);
    this.tone(860, 0.06, 'sine', 0.08, 0.03);
    this.haptic(6);
  }
  playCoin() {
    this.tone(1046, 0.07, 'triangle', 0.11);
    this.tone(1396, 0.09, 'sine', 0.09, 0.04);
    this.haptic(7);
  }
  playRegister() {
    this.tone(880, 0.08, 'triangle', 0.12);
    this.tone(1174, 0.11, 'sine', 0.11, 0.05);
    this.tone(1568, 0.14, 'sine', 0.10, 0.10);
    this.haptic(14);
  }
  playUnlock() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.15, 'triangle', 0.13, i * 0.06));
    this.haptic([18, 30, 22]);
  }
  playFever() {
    [587, 740, 880, 1175, 1480].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.13, i * 0.06));
    this.haptic([20, 25, 25]);
  }
  playOops() {
    this.tone(240, 0.14, 'sawtooth', 0.08);
    this.haptic(18);
  }
  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('hb_mart_muted', this.muted ? '1' : '0');
    return !this.muted;
  }
  toggleVibe() {
    this.vibe = !this.vibe;
    localStorage.setItem('hb_mart_vibe', this.vibe ? '1' : '0');
    if (this.vibe) this.haptic(15);
    return this.vibe;
  }
}

export const sound = new SoundEngine();
