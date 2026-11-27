/**
 * FRUITRABBIT TOKTOK - Audio Manager
 */

class AudioManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.bgmEnabled = true;
        this.bgmPlaying = false;
        this.oscillatorStep = 0;
        this.bgmTimeout = null;

        // V5.1.0: Multi-Melody System (Public Domain Nursery Rhymes)
        this.melodyNoteIndex = 0;
        this.currentMelodyName = 'twinkle';

        this.melodies = {
            'twinkle': [
                261.63, 261.63, 392.00, 392.00, 440.00, 440.00, 392.00, // Do Do So So La La So
                349.23, 349.23, 329.63, 329.63, 293.66, 293.66, 261.63, // Fa Fa Mi Mi Re Re Do
                392.00, 392.00, 349.23, 349.23, 329.63, 329.63, 293.66, // So So Fa Fa Mi Mi Re
                392.00, 392.00, 349.23, 349.23, 329.63, 329.63, 293.66, // So So Fa Fa Mi Mi Re
                261.63, 261.63, 392.00, 392.00, 440.00, 440.00, 392.00, // Do Do So So La La So
                349.23, 349.23, 329.63, 329.63, 293.66, 293.66, 261.63  // Fa Fa Mi Mi Re Re Do
            ],
            'mary': [
                329.63, 293.66, 261.63, 293.66, 329.63, 329.63, 329.63, // Mi Re Do Re Mi Mi Mi
                293.66, 293.66, 293.66, 329.63, 392.00, 392.00,          // Re Re Re Mi So So
                329.63, 293.66, 261.63, 293.66, 329.63, 329.63, 329.63, // Mi Re Do Re Mi Mi Mi
                329.63, 293.66, 293.66, 329.63, 293.66, 261.63          // Mi Re Re Mi Re Do
            ],
            'london': [
                392.00, 440.00, 392.00, 349.23, 329.63, 349.23, 392.00, // So La So Fa Mi Fa So
                293.66, 329.63, 349.23, 329.63, 349.23, 392.00,          // Re Mi Fa Mi Fa So
                392.00, 440.00, 392.00, 349.23, 329.63, 349.23, 392.00, // So La So Fa Mi Fa So
                293.66, 392.00, 329.63, 261.63                          // Re So Mi Do
            ],
            'row': [
                261.63, 261.63, 261.63, 293.66, 329.63,                 // Do Do Do Re Mi
                329.63, 293.66, 329.63, 349.23, 392.00,                 // Mi Re Mi Fa So
                523.25, 523.25, 523.25, 392.00, 392.00, 392.00,         // Do(H) Do(H) Do(H) So So So
                329.63, 329.63, 329.63, 261.63, 261.63, 261.63,         // Mi Mi Mi Do Do Do
                392.00, 349.23, 329.63, 293.66, 261.63                  // So Fa Mi Re Do
            ],
            'jingle': [
                329.63, 329.63, 329.63, 329.63, 329.63, 329.63,         // Mi Mi Mi Mi Mi Mi
                329.63, 392.00, 261.63, 293.66, 329.63,                 // Mi So Do Re Mi
                349.23, 349.23, 349.23, 349.23, 349.23, 329.63, 329.63, // Fa Fa Fa Fa Fa Mi Mi
                329.63, 329.63, 293.66, 293.66, 329.63, 293.66, 392.00  // Mi Mi Re Re Mi Re So
            ]
        };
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
        if (decay) gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + duration);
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

    playLand() {
        this.init();
        const baseFreq = 120 + Math.random() * 40;
        this.playOsc(baseFreq, 'sine', 0.2, 0.4);
        this.playOsc(baseFreq * 0.5, 'sine', 0.15, 0.2);
        this.playNoise(0.1, 0.1);
    }

    playMatch(combo = 0, isLucky = false) {
        this.init();
        // V5.1.0: Multi-Melody playback
        this.playMelodyNote();

        const vol = isLucky ? 0.4 : 0.3;
        const impactFreq = isLucky ? 40 : 60;
        this.playOsc(impactFreq, 'sine', 0.8, vol);

        if (isLucky) this.playNoise(1.5, 0.1);
        else this.playNoise(1.0, 0.05);
    }

    startBGM() {
        this.init();
        if (this.bgmPlaying || !this.bgmEnabled) return;
        this.bgmPlaying = true;
        this.loopBGM();
    }

    loopBGM() {
        if (!this.bgmPlaying || !this.bgmEnabled || !this.ctx) return;
        const notes = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00];
        const freq = notes[this.oscillatorStep % notes.length] * (Math.random() > 0.8 ? 2 : 1);
        this.playOsc(freq, 'sine', 0.4, 0.015);
        this.oscillatorStep++;
        this.bgmTimeout = setTimeout(() => this.loopBGM(), 500);
    }

    stopBGM() {
        this.bgmPlaying = false;
        if (this.bgmTimeout) clearTimeout(this.bgmTimeout);
    }

    playSwap() {
        this.init();
        this.playOsc(400, 'sine', 0.1, 0.1);
        this.playOsc(600, 'sine', 0.1, 0.05);
    }

    playBonus(count = 1) {
        this.init();
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                this.playOsc(600 + i * 200, 'sine', 0.5, 0.1);
            }, i * 100);
        }
    }

    playShudder() {
        this.init();
        this.playNoise(0.2, 0.1);
    }

    playBounce(isUp = true) {
        this.init();
        const start = isUp ? 200 : 400;
        const end = isUp ? 400 : 200;
        this.playOsc(start, 'sine', 0.1, 0.1);
        setTimeout(() => this.playOsc(end, 'sine', 0.1, 0.1), 500);
    }

    // V5.1.0: Switch to a new melody for the current stage
    switchMelody() {
        const names = Object.keys(this.melodies);
        const currentIdx = names.indexOf(this.currentMelodyName);
        this.currentMelodyName = names[(currentIdx + 1) % names.length];
        this.melodyNoteIndex = 0;
    }

    playMelodyNote() {
        this.init();
        const melody = this.melodies[this.currentMelodyName];
        if (!melody) return;
        const freq = melody[this.melodyNoteIndex];
        this.playOsc(freq, 'sine', 0.35, 0.25);
        this.melodyNoteIndex = (this.melodyNoteIndex + 1) % melody.length;
    }

    playFail() {
        this.init();
        this.playOsc(150, 'triangle', 0.3, 0.2);
        this.playOsc(100, 'triangle', 0.3, 0.15);
    }

    stopAll() {
        this.bgmPlaying = false;
        if (this.bgmTimeout) {
            clearTimeout(this.bgmTimeout);
            this.bgmTimeout = null;
        }
        if (this.ctx && this.ctx.state === 'running') {
            this.ctx.suspend().catch(() => {});
        }
    }
}
