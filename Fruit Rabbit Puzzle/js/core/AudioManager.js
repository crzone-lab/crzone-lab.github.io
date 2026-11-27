/**
 * Fruit Rabbit Match Puzzle - AudioManager
 */

class AudioManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.vibrateEnabled = true;
    }

    init() {
        if (this.ctx) return;
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) { console.warn("Audio Context not supported", e); }
    }

    playOsc(freq, type, duration, volume = 0.1, decay = true) {
        if (!this.enabled || !this.ctx) return;
        if (this.ctx.state === 'suspended') this.ctx.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        if (decay) {
            gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
        }

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
        return { osc, gain };
    }

    playNoise(duration, volume = 0.05) {
        if (!this.enabled || !this.ctx) return;
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

        noise.connect(gain);
        gain.connect(this.ctx.destination);
        noise.start();
    }

    playSwap() {
        this.init();
        this.playOsc(400, 'sine', 0.1, 0.05);
    }

    playMatch(combo = 0) {
        this.init();
        this.playOsc(80, 'sine', 1.0, 0.1);
        this.playOsc(120, 'sine', 0.2, 0.15);
        this.playOsc(180, 'sine', 0.15, 0.1);

        const base = 523.25; // C5
        const scale = [1, 1.25, 1.5, 1.875, 2];
        scale.forEach((ratio, i) => {
            setTimeout(() => {
                this.playOsc(base * ratio * Math.pow(1.059, combo), 'sine', 1.5, 0.04);
                this.playOsc(base * ratio * 1.01 * Math.pow(1.059, combo), 'triangle', 1.0, 0.02);
            }, i * 60);
        });

        this.playNoise(1.5, 0.03);
    }

    playFail() {
        this.init();
        this.playOsc(100, 'sawtooth', 0.2, 0.1);
    }

    playReshuffle() {
        this.init();
        this.playOsc(300, 'sine', 0.8, 0.1);
    }

    playHint() {
        this.init();
        this.playOsc(880, 'sine', 0.2, 0.05);
    }

    playFall() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        this.playOsc(800, 'sine', 0.2, 0.02, true);
        const g = this.ctx.createGain();
        const osc = this.ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.4);
        g.gain.setValueAtTime(0.01, this.ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.4);
        osc.connect(g);
        g.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.4);
    }

    playLand() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const type = Math.floor(Math.random() * 3);
        const baseFreq = 100 + (Math.random() * 60);

        if (type === 0) {
            this.playOsc(baseFreq, 'sine', 0.2, 0.55);
            this.playOsc(baseFreq * 0.5, 'sine', 0.15, 0.3);
            this.playNoise(0.12, 0.15);
        } else if (type === 1) {
            this.playOsc(baseFreq * 1.3, 'triangle', 0.15, 0.4);
            this.playOsc(baseFreq, 'sine', 0.18, 0.35);
            this.playNoise(0.08, 0.2);
        } else {
            this.playOsc(baseFreq * 0.6, 'sine', 0.25, 0.5);
            this.playOsc(baseFreq * 1.6, 'sine', 0.1, 0.1, true);
            this.playNoise(0.18, 0.1);
        }
    }

    playBounce(isSoft = false) {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const type = Math.floor(Math.random() * 3);
        const baseFreq = 300 + (Math.random() * 150);
        const volMult = isSoft ? 0.4 : 1.0;

        if (type === 0) {
            this.playOsc(baseFreq, 'sine', 0.1, 0.3 * volMult);
        } else if (type === 1) {
            this.playOsc(baseFreq, 'sine', 0.15, 0.25 * volMult);
            this.playOsc(baseFreq * 1.8, 'sine', 0.05, 0.05 * volMult);
        } else {
            this.playOsc(baseFreq * 0.7, 'triangle', 0.06, 0.4 * volMult);
            this.playNoise(0.03, 0.1 * volMult);
        }
        if (!isSoft && type !== 2) {
            this.playOsc(baseFreq * 2, 'sine', 0.08, 0.08);
        }
    }

    playShudder() {
        this.init();
        if (!this.enabled || !this.ctx) return;
        const now = this.ctx.currentTime;
        const g = this.ctx.createGain();
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(40, now);
        g.gain.setValueAtTime(0.05, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(200, now);
        osc.connect(filter);
        filter.connect(g);
        g.connect(this.ctx.destination);
        osc.start();
        osc.stop(now + 0.3);
    }

    playBonus(combo = 1) {
        this.init();
        if (this.vibrateEnabled && window.navigator.vibrate) {
            window.navigator.vibrate([50, 30, 50]);
        }
        this.playOsc(50, 'sine', 1.5, 0.3);
        this.playOsc(80, 'triangle', 1.0, 0.2);
        const base = 220 * Math.pow(1.059, combo);
        [1, 1.5, 2, 3].forEach((r, i) => {
            setTimeout(() => {
                this.playOsc(base * r, 'sine', 2.0, 0.1 / (i + 1));
            }, i * 100);
        });
        this.playNoise(1.2, 0.1);
    }
}
