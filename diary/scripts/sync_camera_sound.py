with open('src/utils/soundEngine.js', 'r', encoding='utf-8') as f:
    c = f.read()

shutter_code = '''  playCameraShutter() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc1 = this.ctx.createOscillator();
    const gain1 = this.ctx.createGain();
    osc1.frequency.setValueAtTime(800, now);
    osc1.frequency.exponentialRampToValueAtTime(120, now + 0.035);
    gain1.gain.setValueAtTime(0.35, now);
    gain1.gain.exponentialRampToValueAtTime(0.01, now + 0.035);
    osc1.connect(gain1);
    gain1.connect(this.ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.04);

    const osc2 = this.ctx.createOscillator();
    const gain2 = this.ctx.createGain();
    osc2.frequency.setValueAtTime(650, now + 0.06);
    osc2.frequency.exponentialRampToValueAtTime(100, now + 0.11);
    gain2.gain.setValueAtTime(0.35, now + 0.06);
    gain2.gain.exponentialRampToValueAtTime(0.01, now + 0.11);
    osc2.connect(gain2);
    gain2.connect(this.ctx.destination);
    osc2.start(now + 0.06);
    osc2.stop(now + 0.12);
  },
'''

if 'playCameraShutter' not in c:
    c = c.replace('  playChime() {', shutter_code + '  playChime() {')
    with open('src/utils/soundEngine.js', 'w', encoding='utf-8') as f:
        f.write(c)
    print("src/utils/soundEngine.js synced!")
else:
    print("Already exists in src/utils/soundEngine.js")
