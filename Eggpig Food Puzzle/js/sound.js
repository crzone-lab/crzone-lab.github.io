/**
 * Eggpig Food Puzzle - AudioManager (v11.6.0)
 * Copied from Fruit Rabbit Match Puzzle for authentic feel.
 */

class AudioManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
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
            gain.gain.exponentialRampToValueAtTime(0.00001, this.ctx.currentTime + duration);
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
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.playOsc(80, 'sine', 1.0, 0.2); // Bass kick louder
        
        const base = 523.25; // C5
        const scale = [1, 1.25, 1.5, 1.875, 2];
        scale.forEach((ratio, i) => {
            setTimeout(() => {
                this.playOsc(base * ratio * Math.pow(1.059, combo), 'sine', 0.8, 0.08); // Melodic louder
            }, i * 60);
        });

        this.playNoise(0.5, 0.05);
    }

    playFall() {
        this.init();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.playOsc(800, 'sine', 0.2, 0.05, true);
    }

    playLand() {
        this.init();
        if (this.ctx.state === 'suspended') this.ctx.resume();
        const baseFreq = 140 + (Math.random() * 60); 
        this.playOsc(baseFreq, 'sine', 0.1, 0.7); // HEAVY PUNCH at 0.7 volume
        this.playNoise(0.1, 0.4); // Solid clack noise
    }
}

const audioManager = new AudioManager();

// Compatibility function
function playSound(type, combo = 0) {
    audioManager.init();
    if (type === 'match') audioManager.playMatch(combo);
    else if (type === 'swap') audioManager.playSwap();
    else if (type === 'fall') audioManager.playFall();
    else if (type === 'land') audioManager.playLand();
}
