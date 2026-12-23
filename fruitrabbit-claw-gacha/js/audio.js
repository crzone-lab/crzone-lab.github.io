/* FruitRabbit 3D Claw & Gacha — Web Audio 합성 효과음 + 진동 */
(function () {
  'use strict';
  var ctx = null, master = null;
  var S = window.ClawSfx = {
    enabled: true, vibEnabled: true,
    init: function () {
      if (ctx) return;
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
      } catch (e) { ctx = null; }
    },
    resume: function () { if (ctx && ctx.state === 'suspended') { try { ctx.resume(); } catch (e) { /* ignore */ } } },
    vibrate: function (pat) {
      try { if (S.vibEnabled && navigator.vibrate) navigator.vibrate(pat); } catch (e) { /* ignore */ }
    },
    _tone: function (freq, dur, type, vol, slideTo, delay) {
      if (!ctx || !S.enabled) return;
      try {
        var t0 = ctx.currentTime + (delay || 0);
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t0);
        if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        o.connect(g); g.connect(master);
        o.start(t0); o.stop(t0 + dur + 0.03);
      } catch (e) { /* ignore */ }
    },
    _noise: function (dur, vol, delay) {
      if (!ctx || !S.enabled) return;
      try {
        var t0 = ctx.currentTime + (delay || 0);
        var len = Math.floor(ctx.sampleRate * dur);
        var buf = ctx.createBuffer(1, len, ctx.sampleRate), ch = buf.getChannelData(0);
        for (var i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
        var src = ctx.createBufferSource(); src.buffer = buf;
        var g = ctx.createGain(); g.gain.value = vol || 0.12;
        var f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200;
        src.connect(f); f.connect(g); g.connect(master); src.start(t0);
      } catch (e) { /* ignore */ }
    },
    click: function () { this._tone(880, 0.06, 'triangle', 0.12, 660); },
    tick: function () { this._tone(1400, 0.03, 'square', 0.05); },
    crank: function () { this._tone(220, 0.08, 'square', 0.06, 160); },
    motor: function (dur) { this._tone(120, dur || 0.5, 'sawtooth', 0.05, 90); },
    grab: function () { this._tone(320, 0.12, 'triangle', 0.12, 180); },
    pop: function () { this._noise(0.08, 0.2); this._tone(520, 0.1, 'sine', 0.22, 980); },
    coin: function () { this._tone(1320, 0.06, 'square', 0.08); this._tone(1760, 0.1, 'square', 0.08, null, 0.06); },
    error: function () { this._tone(220, 0.16, 'square', 0.1, 140); },
    fail: function () { this._tone(440, 0.15, 'sine', 0.14, 300); this._tone(300, 0.2, 'sine', 0.12, 200, 0.12); },
    win: function (rarity) {
      var notes = rarity === 'sr' ? [523, 659, 784, 1046, 1318] : rarity === 'rare' ? [523, 659, 784, 1046] : [523, 659, 784];
      var d = rarity === 'normal' ? 0.09 : 0.08;
      for (var i = 0; i < notes.length; i++) this._tone(notes[i], 0.22, 'triangle', 0.18, null, i * d);
      if (rarity === 'sr' || rarity === 'jackpot') { this._noise(0.3, 0.08, 0.1); }
    },
    jackpot: function () {
      var seq = [523, 659, 784, 1046, 1318, 1568, 2093];
      for (var i = 0; i < seq.length; i++) this._tone(seq[i], 0.3, 'square', 0.12, null, i * 0.07);
      for (var j = 0; j < 5; j++) this._tone(1046 + j * 130, 0.3, 'triangle', 0.14, null, 0.5 + j * 0.12);
      this._noise(0.6, 0.14, 0.1);
    }
  };
})();
