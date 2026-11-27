
// ==========================================================================
// 4. 고품질 오디오 리소스 및 진동 햅틱 시스템 (Upgraded SFX)
// ==========================================================================

function initAudio() {
  game.sounds.bgm = new Audio('assets/sounds/bgm.mp3');
  game.sounds.bgm.loop = true;
  game.sounds.bgm.volume = 0.45;
  
  game.sounds.hitHammer = new Audio('assets/sounds/hit_hammer.mp3');
  game.sounds.spawn = new Audio('assets/sounds/spawn.mp3');
  game.sounds.levelUp = new Audio('assets/sounds/level_up.mp3');
  game.sounds.eventSpawn = new Audio('assets/sounds/event_spawn.mp3');

  game.sounds.hitHammer.volume = 0.85;
  game.sounds.spawn.volume = 0.4;
  game.sounds.levelUp.volume = 0.8;
  game.sounds.eventSpawn.volume = 0.95;
}

function playSFX(audioObj, synthBackupName) {
  if (!game.sfxEnabled) return;
  
  if (audioObj && audioObj.readyState >= 2) {
    const playClone = audioObj.cloneNode();
    playClone.volume = audioObj.volume;
    playClone.play().catch(e => {
      playSyntheticSound(synthBackupName);
    });
  } else {
    playSyntheticSound(synthBackupName);
  }
}

let audioCtx = null;
try {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (AudioContextClass) {
    audioCtx = new AudioContextClass();
  }
} catch (e) {
  console.warn("AudioContext failed to initialize:", e);
}

// 구형 기기 및 미지원 브라우저 대응을 위한 더미 오디오 컨텍스트 폴백 (앱 크래시 및 프리징 완벽 차단)
if (!audioCtx) {
  audioCtx = {
    state: 'suspended',
    resume: function() { return Promise.resolve(); },
    suspend: function() { return Promise.resolve(); },
    currentTime: 0,
    createOscillator: function() {
      return {
        connect: function() {},
        frequency: { setValueAtTime: function() {}, exponentialRampToValueAtTime: function() {}, quadraticRampToValueAtTime: function() {} },
        gain: { setValueAtTime: function() {}, exponentialRampToValueAtTime: function() {} },
        type: 'sine',
        start: function() {},
        stop: function() {}
      };
    },
    createGain: function() {
      return {
        connect: function() {},
        gain: { setValueAtTime: function() {}, exponentialRampToValueAtTime: function() {} }
      };
    },
    destination: {}
  };
}
window.audioCtx = audioCtx;

function playSyntheticSound(type) {
  if (!game.sfxEnabled || !audioCtx) return;
  
  try {
    if (audioCtx.state === 'suspended' && typeof audioCtx.resume === 'function') {
      audioCtx.resume().catch(e => {});
    }
    
    const now = audioCtx.currentTime || 0;
    
    if (type === 'hit_hammer') {
      // 1. 초저음 서브 베이스 부스터 (초웅장 무광 폭발음)
      const bassOsc = audioCtx.createOscillator();
      const bassGain = audioCtx.createGain();
      bassOsc.connect(bassGain);
      bassGain.connect(audioCtx.destination);
      bassOsc.type = 'sine';
      bassOsc.frequency.setValueAtTime(90, now);
      bassOsc.frequency.exponentialRampToValueAtTime(30, now + 0.28);
      bassGain.gain.setValueAtTime(1.4, now);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      bassOsc.start(now);
      bassOsc.stop(now + 0.29);

      // 2. 묵직한 중간 대역 타격음
      const punchOsc = audioCtx.createOscillator();
      const punchGain = audioCtx.createGain();
      punchOsc.connect(punchGain);
      punchGain.connect(audioCtx.destination);
      punchOsc.type = 'triangle';
      punchOsc.frequency.setValueAtTime(180, now);
      punchOsc.frequency.exponentialRampToValueAtTime(50, now + 0.16);
      punchGain.gain.setValueAtTime(1.0, now);
      punchGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
      punchOsc.start(now);
      punchOsc.stop(now + 0.17);

      // 3. 욍~ 하는 판타지 휩 사운드 (공진 효과)
      const sweepOsc = audioCtx.createOscillator();
      const sweepGain = audioCtx.createGain();
      sweepOsc.connect(sweepGain);
      sweepGain.connect(audioCtx.destination);
      sweepOsc.type = 'sine';
      sweepOsc.frequency.setValueAtTime(380, now);
      sweepOsc.frequency.quadraticRampToValueAtTime(750, now + 0.1);
      sweepOsc.frequency.exponentialRampToValueAtTime(120, now + 0.55);
      sweepGain.gain.setValueAtTime(0.6, now);
      sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      sweepOsc.start(now);
      sweepOsc.stop(now + 0.56);
      
      // 4. 경쾌하고 청명한 고음 딱따기 사운드
      const clackOsc = audioCtx.createOscillator();
      const clackGain = audioCtx.createGain();
      clackOsc.connect(clackGain);
      clackGain.connect(audioCtx.destination);
      clackOsc.type = 'triangle';
      clackOsc.frequency.setValueAtTime(1100, now);
      clackOsc.frequency.exponentialRampToValueAtTime(1600, now + 0.08);
      clackGain.gain.setValueAtTime(0.35, now);
      clackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
      clackOsc.start(now);
      clackOsc.stop(now + 0.11);
      
    } else if (type === 'spawn') {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(650, now + 0.13);
      
      gainNode.gain.setValueAtTime(0.2, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      
      osc.start(now);
      osc.stop(now + 0.14);
      
    } else if (type === 'event') {
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.exponentialRampToValueAtTime(1700, now + 0.52);
      
      gainNode.gain.setValueAtTime(0.42, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      
      osc.start(now);
      osc.stop(now + 0.53);
      
      const osc2 = audioCtx.createOscillator();
      const gain2 = audioCtx.createGain();
      osc2.connect(gain2);
      gain2.connect(audioCtx.destination);
      
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(850, now + 0.06);
      osc2.frequency.exponentialRampToValueAtTime(2200, now + 0.6);
      gain2.gain.setValueAtTime(0.32, now + 0.06);
      gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      
      osc2.start(now + 0.06);
      osc2.stop(now + 0.62);
      
    } else if (type === 'level_up') {
      const notes = [261.63, 329.63, 392.00, 523.25];
      notes.forEach((freq, idx) => {
        const oscN = audioCtx.createOscillator();
        const gainN = audioCtx.createGain();
        oscN.connect(gainN);
        gainN.connect(audioCtx.destination);
        
        oscN.type = 'triangle';
        oscN.frequency.setValueAtTime(freq, now + idx * 0.12);
        
        gainN.gain.setValueAtTime(0.38, now + idx * 0.12);
        gainN.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.35);
        
        oscN.start(now + idx * 0.12);
        oscN.stop(now + idx * 0.12 + 0.36);
      });
    }
  } catch (e) {
    console.warn("신디 오디오 재생 실패: ", e);
  }
}

function triggerHaptic(type) {
  if (!game.vibrateEnabled || !navigator.vibrate) return;
  
  if (type === 'hammer') {
    navigator.vibrate(65);
  } else if (type === 'event') {
    navigator.vibrate([120, 30, 90]);
  }
}

initAudio();
