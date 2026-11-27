const canvas = document.getElementById('game-canvas'), ctx = canvas.getContext('2d');
const controlArea = document.getElementById('control-area'), winder = document.getElementById('winder-stick'), gearImg = document.getElementById('winder-gear'), rainbow = document.getElementById('rainbow-ring'), needle = document.getElementById('winder-needle');
const imgAssets = { front: new Image(), left: new Image(), right: new Image() };
imgAssets.front.src = "assets/rabbit qick Front.png"; imgAssets.left.src = "assets/rabbit qick left.png"; imgAssets.right.src = "assets/rabbit qick right.png";

let width, height, currentScore = 0, speed = 0, lastTime = performance.now(), active = false;
let visualLane = 1, startZ = 20, rabbitZ = 20, fruits = [], winderRotation = 0;
let currentRawDragX = 0, visualWinderX = 0, netInv = { left: [], right: [] }, currentStage = 1, currentStickers = 0;
let lastWindTime = 0, isDragging = false, caughtAnim = [], netBounce = { left: 0, right: 0 };
let dragMode = null, startTouchX = 0, lastFrameAngle = 0, startWinderAngle = 0, startDistFromCenter = 0, rotationBuffer = [];

const STAGE_GOALS = [10000, 30000, 60000, 100000, 150000, 220000], THEME = { bg: '#fb923c', road: '#7c2d12', grass: '#ea580c' };

// Settings State
let soundEnabled = true, vibEnabled = true;

// Detect device language (ko if Korean, en for all other regions)
const userLang = (navigator.language || navigator.userLanguage || "en").startsWith("ko") ? "ko" : "en";

// Multilingual compliance resources matching Cylinder
const t = {
    ko: {
      title: "⚙️ 설정",
      sound: "사운드",
      vibration: "진동",
      resetBtn: "초기화",
      privacyBtn: "📄 개인정보처리방침",
      licenseBtn: "📜 오픈소스 라이선스",
      closeBtn: "닫기",
      backBtn: "뒤로가기",
      resetConfirm: "처음부터 다시 시작하시겠습니까?",
      
      licenseTitle: "📜 오픈소스 라이선스",
      licenseIntro: "본 게임은 아래의 오픈소스 소프트웨어를 사용하며, 각 라이선스 규정을 준수합니다.",
      licenseContentHtml: `
        <div style="border-top: 1px dashed rgba(255,255,255,0.15); padding-top: 10px; margin-top: 10px;">
          <strong style="color: white; font-size: 0.8rem; display: block; margin-bottom: 4px;">1. Google Fonts (Fredoka)</strong>
          <p style="color: #94a3b8; font-size: 0.7rem; margin: 2px 0; line-height: 1.4;">SIL 오픈 폰트 라이선스(OFL) 버전 1.1 규정에 의거하여 사용됩니다.</p>
        </div>
        <div style="border-top: 1px dashed rgba(255,255,255,0.15); padding-top: 10px; margin-top: 10px;">
          <strong style="color: white; font-size: 0.8rem; display: block; margin-bottom: 4px;">2. Spin Rush Game Engine</strong>
          <p style="color: #94a3b8; font-size: 0.7rem; margin: 2px 0; line-height: 1.4;">Copyright (c) 2026 crzone. All rights reserved.</p>
          <p style="color: #94a3b8; font-size: 0.7rem; margin: 2px 0; line-height: 1.4;">MIT 라이선스에 따라 배포 및 사용이 허용됩니다.</p>
        </div>
      `,
      
      privacyTitle: "📄 개인정보처리방침",
      privacyIntro: "crzone(이하 '회사')은 이용자의 개인정보를 중요시하며, '개인정보보호법' 등 관련 법령을 준수합니다.",
      privacyContent: `1. 수집하는 개인정보 항목
- 본 게임은 이용자의 개인정보를 직접 수집하거나 서버에 저장하지 않습니다.
- 단, 광고 송출 및 서비스 안정성 분석을 위해 Google AdMob SDK 등 연동된 외부 모바일 광고 플랫폼이 광고 식별자(ADID/IDFA) 및 기기 정보(OS 버전, 언어 설정 등)를 자동으로 수집할 수 있습니다.

2. 개인정보의 수집 및 이용 목적
- 수집된 정보는 오직 인게임 내 맞춤형 광고 표시 및 앱 오류 진단, 서비스 최적화 용도로만 사용됩니다.

3. 개인정보의 보유 및 이용 기간
- 회사는 개인정보를 수집 및 보유하지 않으므로 파기 절차가 존재하지 않습니다. 제3자 플랫폼(Google 등)의 수집 정보는 해당 플랫폼의 개인정보처리방침을 따릅니다.

4. 이용자의 권리 및 거부 방법
- 이용자는 모바일 기기 설정을 통해 맞춤형 광고 수신을 거부할 수 있습니다.
  * Android: 설정 -> 보안 및 개인정보보호 -> 광고 -> 광고 ID 재설정 또는 삭제
  * iOS: 설정 -> 개인정보보호 및 보안 -> 추적 -> 앱 추적 허용 해제

5. 아동의 개인정보 보호
- 본 서비스는 만 13세 이상 이용가를 타겟으로 하며, 13세 미만 아동의 개인정보를 의도적으로 수집하거나 처리하지 않습니다.

6. 개인정보 보호책임자 및 문의처
- 이메일: crzone@kakao.com
- 회사명: crzone`
    },
    en: {
      title: "⚙️ Settings",
      sound: "Sound",
      vibration: "Vibration",
      resetBtn: "Reset",
      privacyBtn: "📄 Privacy Policy",
      licenseBtn: "📜 Open Source License",
      closeBtn: "Close",
      backBtn: "Back",
      resetConfirm: "Are you sure you want to restart the game?",
      
      licenseTitle: "📜 Open Source License",
      licenseIntro: "This game uses the following open-source software and complies with their respective license terms.",
      licenseContentHtml: `
        <div style="border-top: 1px dashed rgba(255,255,255,0.15); padding-top: 10px; margin-top: 10px;">
          <strong style="color: white; font-size: 0.8rem; display: block; margin-bottom: 4px;">1. Google Fonts (Fredoka)</strong>
          <p style="color: #94a3b8; font-size: 0.7rem; margin: 2px 0; line-height: 1.4;">Licensed under the SIL Open Font License, Version 1.1.</p>
        </div>
        <div style="border-top: 1px dashed rgba(255,255,255,0.15); padding-top: 10px; margin-top: 10px;">
          <strong style="color: white; font-size: 0.8rem; display: block; margin-bottom: 4px;">2. Spin Rush Game Engine</strong>
          <p style="color: #94a3b8; font-size: 0.7rem; margin: 2px 0; line-height: 1.4;">Copyright (c) 2026 crzone. All rights reserved.</p>
          <p style="color: #94a3b8; font-size: 0.7rem; margin: 2px 0; line-height: 1.4;">Licensed under the MIT License.</p>
        </div>
      `,
      
      privacyTitle: "📄 Privacy Policy",
      privacyIntro: "crzone (the 'Company') values your privacy and complies with all applicable privacy laws and regulations.",
      privacyContent: `1. Personal Information Collected
- This game does not directly collect, request, or store any personal information of users.
- However, third-party mobile advertising platforms integrated (such as Google AdMob SDK) may automatically collect Mobile Advertising Identifiers (ADID/IDFA) and non-personal device information (OS version, language settings, etc.) for serving ads and analysis.

2. Purpose of Collection and Use
- The automatically collected data is used solely for serving customized in-game advertisements, diagnosing app errors, and optimizing service performance.

3. Retention and Destruction
- The Company does not retain or store any personal data. For third-party SDKs, the data retention policy is governed by the respective privacy policies of those third-party platforms (e.g., Google's privacy policy).

4. User Rights and How to Opt-Out
- Users can block personalized ads through their mobile device settings at any time:
  * Android: Settings -> Security and Privacy -> Ads -> Reset or Delete Advertising ID
  * iOS: Settings -> Privacy & Security -> Tracking -> Turn off 'Allow Apps to Request to Track'

5. Children's Privacy
- The Service is targeted at users aged 13 and older, and does not knowingly collect or process any personal information from children under the age of 13.

6. Privacy Administrator and Contact
- Email: crzone@kakao.com
- Representative: crzone`
    }
}[userLang];

// Initialize settings and apply bilingual UI terms
window.initSettingsDOM = function() {
    const el = (id) => document.getElementById(id);
    if (!el('settings-overlay')) return;
    
    el('settings-title').innerText = t.title;
    el('label-sound').innerText = t.sound;
    el('label-vibrate').innerText = t.vibration;
    el('label-reset').innerText = t.resetBtn;
    el('btn-privacy').innerText = t.privacyBtn;
    el('btn-license').innerText = t.licenseBtn;
    el('btn-close-settings').innerText = t.closeBtn;
    
    el('btn-back-privacy').innerText = t.backBtn;
    el('btn-back-license').innerText = t.backBtn;
    
    el('privacy-title').innerText = t.privacyTitle;
    el('privacy-intro').innerText = t.privacyIntro;
    el('privacy-body').innerText = t.privacyContent;
    
    el('license-title').innerText = t.licenseTitle;
    el('license-intro').innerText = t.licenseIntro;
    el('license-body').innerHTML = t.licenseContentHtml;

    updateSoundButtonState();
    updateVibrateButtonState();
};

function updateSoundButtonState() {
    const btn = document.getElementById('toggle-sound');
    if (!btn) return;
    btn.innerText = soundEnabled ? 'ON' : 'OFF';
    if (soundEnabled) {
        btn.style.background = '#4f46e5';
        btn.style.boxShadow = '0 4px 0 #312e81';
    } else {
        btn.style.background = '#475569';
        btn.style.boxShadow = '0 4px 0 #1e293b';
    }
}

function updateVibrateButtonState() {
    const btn = document.getElementById('toggle-vibrate');
    if (!btn) return;
    btn.innerText = vibEnabled ? 'ON' : 'OFF';
    if (vibEnabled) {
        btn.style.background = '#4f46e5';
        btn.style.boxShadow = '0 4px 0 #312e81';
    } else {
        btn.style.background = '#475569';
        btn.style.boxShadow = '0 4px 0 #1e293b';
    }
}

window.toggleSound = function() {
    soundEnabled = !soundEnabled;
    updateSoundButtonState();
};

window.toggleVib = function() {
    vibEnabled = !vibEnabled;
    updateVibrateButtonState();
};

window.resetGameSettings = function() {
    if(confirm(t.resetConfirm)) location.reload();
};

window.openSettingsModal = function() {
    document.getElementById('settings-overlay').classList.remove('hidden');
    window.showSettingsSub('main');
};

window.closeSettingsModal = function() {
    document.getElementById('settings-overlay').classList.add('hidden');
    window.showSettingsSub('main');
};

window.showSettingsSub = function(sub) {
    const mainCard = document.getElementById('settings-main-card');
    const privacyCard = document.getElementById('settings-privacy-card');
    const licenseCard = document.getElementById('settings-license-card');
    
    if (!mainCard || !privacyCard || !licenseCard) return;
    
    mainCard.style.display = 'none';
    privacyCard.style.display = 'none';
    licenseCard.style.display = 'none';
    
    if (sub === 'privacy') {
        privacyCard.style.display = 'flex';
    } else if (sub === 'license') {
        licenseCard.style.display = 'flex';
    } else {
        mainCard.style.display = 'block';
    }
};

// Photo Zone Lifecycle Hooks
window.pauseGame = function() {
    active = false;
};
window.resumeGame = function() {
    if (!document.getElementById('login-screen').style.display || document.getElementById('login-screen').style.display === 'none') {
        active = true;
        lastTime = performance.now();
        requestAnimationFrame(tick);
    }
};

window.proceedToNextStage = function() {
    document.getElementById('stage-clear-overlay').style.display = 'none';
    currentScore = 0;
    if(currentStage < 5) currentStage++;
    document.getElementById('stage-val').innerText = currentStage;
    document.getElementById('goal-fill').style.width = "0%";
    active = true;
    lastTime = performance.now();
    requestAnimationFrame(tick);
};

// 50 Fruits for Dynamic Stages! (Strictly Natural/Produce)
const ALL_FRUITS = [
    // Stage 1 (Classic Fruits)
    { e: '🍎', s: 200 }, { e: '🍑', s: 300 }, { e: '🍐', s: 250 }, { e: '🍊', s: 200 }, { e: '🍒', s: 400 },
    { e: '🍇', s: 500 }, { e: '🍓', s: 350 }, { e: '🍉', s: 450 }, { e: '🥝', s: 300 }, { e: '🫐', s: 350 }, 
    // Stage 2 (Tropical & Citrus)
    { e: '🍈', s: 600 }, { e: '🍍', s: 700 }, { e: '🥥', s: 650 }, { e: '🍋', s: 200 }, { e: '🍌', s: 350 },
    { e: '🥭', s: 550 }, { e: '🍏', s: 400 }, { e: '🍅', s: 200 }, { e: '🥑', s: 800 }, { e: '🫒', s: 300 }, 
    // Stage 3 (Veggie Harvest)
    { e: '🌽', s: 200 }, { e: '🥕', s: 150 }, { e: '🥒', s: 100 }, { e: '🍆', s: 150 }, { e: '🌶️', s: 150 },
    { e: '🫑', s: 150 }, { e: '🥦', s: 100 }, { e: '🥬', s: 100 }, { e: '🧅', s: 100 }, { e: '🧄', s: 100 }, 
    // Stage 4 (Roots, Nuts & Fungi)
    { e: '🥔', s: 100 }, { e: '🍠', s: 300 }, { e: '🥜', s: 250 }, { e: '🌰', s: 350 }, { e: '🍄', s: 400 },
    { e: '🫛', s: 150 }, { e: '🫘', s: 150 }, { e: '🎃', s: 500 }, { e: '🍋‍🟩',s: 400 }, { e: '🍄‍🟫',s: 450 }, 
    // Stage 5 (Premium Super Fruits)
    { e: '🍎', s: 1500}, { e: '🍓', s: 1600}, { e: '🍇', s: 1800}, { e: '🍒', s: 1700}, { e: '🍉', s: 1900},
    { e: '🍑', s: 1500}, { e: '🥭', s: 2000}, { e: '🍍', s: 2200}, { e: '🍈', s: 2500}, { e: '🥑', s: 3000}  
];

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSfx(freq, type, vol, dur, slideTo = null) {
    if(!soundEnabled) return;
    try { 
        if(audioCtx.state==='suspended') audioCtx.resume();
        const osc = audioCtx.createOscillator(); const g = audioCtx.createGain(); 
        osc.type = type; osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        if(slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + dur);
        g.gain.setValueAtTime(vol, audioCtx.currentTime); g.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + dur); 
        osc.connect(g); g.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + dur); 
    } catch(e){}
}

function vibrate(ms) { if(vibEnabled && navigator.vibrate) navigator.vibrate(ms); }

function resize() { const gc = document.getElementById('game-container'); if(!gc || !canvas) return; width = canvas.width = gc.offsetWidth; height = canvas.height = gc.offsetHeight; if(!active) { render(); } }

// Mobile PWA/Webview Exit Command
window.exitGame = function() {
    if(confirm("게임을 종료하시겠습니까?")) {
        window.close();
        setTimeout(() => { window.location.href = "about:blank"; }, 150);
    }
};

window.startGame = function() {
    document.getElementById('login-screen').style.display = 'none'; document.getElementById('game-canvas').style.display = 'block'; document.getElementById('game-ui').style.display = 'block';
    active = true; lastTime = performance.now(); resize(); setupControls(); spawn(); requestAnimationFrame(tick);
};

// --- Photo Zone Hook v1.89 ---
function initPhotoZone() {
    if (typeof PhotoZoneManager !== 'undefined') {
        window.photoManager = new PhotoZoneManager(null);
    }
}
window.addEventListener('load', initPhotoZone);
function onIn(x, y, mv) {
    if (!isDragging) return; const gcRect = document.getElementById('game-container').getBoundingClientRect(); const rect = winder.getBoundingClientRect(); const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    const currentAngle = Math.atan2(y - cy, x - cx) * (180 / Math.PI); const targetX = x - (gcRect.left + gcRect.width / 2);
    if (mv) {
        let dAngle = currentAngle - lastFrameAngle; if(dAngle > 180) dAngle -= 360; if(dAngle < -180) dAngle += 360;
        
        // Dynamic Gesture Accumulator
        window.dragDistX = (window.dragDistX || 0) + Math.abs(x - (window.lastTouchX || x));
        window.dragDistY = (window.dragDistY || 0) + Math.abs(y - (window.lastTouchY || y));
        window.lastTouchX = x; window.lastTouchY = y;

        // Re-evaluate intent every 20px threshold without locking the user
        if (dragMode === null || window.dragDistX + window.dragDistY > 20) {
            if (window.dragDistX > window.dragDistY * 1.5) dragMode = 'MOVE';
            else dragMode = 'WIND';
            
            // Reset accumulator for next interval
            window.dragDistX = 0; window.dragDistY = 0;
        }

        // Apply distinct actions so they absolutely don't overlap
        if (dragMode === 'WIND') {
            if (!isNaN(dAngle) && Math.abs(dAngle) > 0.5) { 
                lastWindTime = performance.now(); rotationBuffer.push({ d: dAngle, t: lastWindTime }); winderRotation += dAngle; 
                gearImg.style.transform = `rotate(${winderRotation}deg)`; rainbow.style.transform = `rotate(${winderRotation}deg)`;
                if(Math.floor(winderRotation/40) !== Math.floor((winderRotation-dAngle)/40)) playSfx(180, 'square', 0.02, 0.05);
            }
        } else if (dragMode === 'MOVE') {
            currentRawDragX = Math.max(-110, Math.min(110, targetX)); 
        }
    }
    lastFrameAngle = currentAngle;
}
function setupControls() {
    const startDrag = (x, y) => {
        isDragging = true; dragMode = null; startTouchX = x; window.startTouchY = y; const rect = winder.getBoundingClientRect(); const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
        startDistFromCenter = Math.sqrt(Math.pow(x - cx, 2) + Math.pow(y - cy, 2)); lastFrameAngle = startWinderAngle = Math.atan2(y - cy, x - cx) * (180 / Math.PI);
        window.lastTouchX = x; window.lastTouchY = y; window.dragDistX = 0; window.dragDistY = 0;
    };
    const handleMouseMove = (e) => onIn(e.clientX, e.clientY, true);
    const handleMouseUp = () => { isDragging = false; window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseup', handleMouseUp); };
    controlArea.onmousedown = (e) => { startDrag(e.clientX, e.clientY); window.addEventListener('mousemove', handleMouseMove); window.addEventListener('mouseup', handleMouseUp); };
    controlArea.ontouchstart = (e) => { startDrag(e.touches[0].clientX, e.touches[0].clientY); e.preventDefault(); };
    controlArea.ontouchmove = (e) => { onIn(e.touches[0].clientX, e.touches[0].clientY, true); e.preventDefault(); };
    controlArea.ontouchend = () => isDragging = false;
}
function spawn() {
    if(!active) return; 
    const isDouble = Math.random() < 0.22;
    const stageIdx = Math.min(4, currentStage - 1);
    const subset = ALL_FRUITS.slice(stageIdx * 10, (stageIdx + 1) * 10);
    const picked = subset[Math.floor(Math.random() * subset.length)];
    
    const isHuge = Math.random() < 0.15;
    let pattern = 'straight';
    if(currentStage >= 2 && !isHuge) {
        const r = Math.random();
        if(r < 0.3) pattern = 'zigzag';
        else if(r < 0.6) pattern = 'sshape';
    }
    
    fruits.push({ baseX: (Math.random()*1.8-0.9), x: 0, z: 200, typeObj: picked, double: isDouble, huge: isHuge, pattern: pattern });
    setTimeout(spawn, isDouble || isHuge ? 1400 : 850);
}
const roadSpecs = []; for(let i=0; i<35; i++) roadSpecs.push({ x: Math.random()*2.4-1.2, z: Math.random()*200, sz: Math.random()*15+5 });
function update(dt) {
    if(isNaN(dt) || dt > 0.1) dt = 0.016; const now = performance.now(); rotationBuffer = rotationBuffer.filter(r => r.t > now - 450);
    let rpm = rotationBuffer.reduce((s, r) => s + (isNaN(r.d)?0:Math.abs(r.d)), 0) * 0.8;
    speed = speed * 0.992 + (rpm * 0.065) * 0.015; speed = Math.max(0, Math.min(30, speed));
    rabbitZ = Math.min(105, startZ + (speed * 3.2)); needle.style.transform = `rotate(${-110 + (speed / 30) * 220}deg)`;
    
    fruits.forEach(f => { 
        f.z -= speed * dt * 11; 
        let newX = f.baseX;
        if (currentStage >= 2 && !f.huge) {
            let waveAmp = (currentStage - 1) * 0.2;
            let waveSpeed = 0.05 + currentStage * 0.01;
            if (f.pattern === 'zigzag') {
                newX += Math.sin(f.z * waveSpeed) > 0 ? waveAmp : -waveAmp;
            } else if (f.pattern === 'sshape') {
                newX += Math.sin(f.z * waveSpeed) * waveAmp * 2;
            }
        }
        if (f.double && !f.huge) { newX += Math.sin(f.z * 0.08) * 0.4; }
        f.x = Math.max(-1.1, Math.min(1.1, newX)); 
    });
    
    // Fix: Slowed down visual road progression
    roadSpecs.forEach(s => { s.z -= speed * dt * 10; if(s.z < 0) s.z = 200; });
    
    visualWinderX = visualWinderX * 0.85 + currentRawDragX * 0.15; winder.style.left = `calc(50% + ${visualWinderX}px)`;
    const rabbitLaneX = visualLane - 1;
    fruits = fruits.filter(f => {
        const dz = f.z - rabbitZ;
        if(dz < 5 && dz > -20) {
            const laneDiff = f.x - rabbitLaneX;
            if (f.huge && Math.abs(laneDiff) < 0.8) {
                currentScore -= 1000;
                if(currentScore < 0) currentScore = 0;
                playSfx(100, 'sawtooth', 0.2, 0.4, 50);
                document.getElementById('score').innerText = currentScore;
                document.getElementById('goal-fill').style.width = Math.min(100, (currentScore/STAGE_GOALS[currentStage-1])*100) + "%";
                vibrate([100, 100, 100]);
                document.getElementById('game-container').classList.add('shake');
                setTimeout(() => document.getElementById('game-container').classList.remove('shake'), 400);
                caughtAnim.push({ emoji: '💥', x: f.x, z: f.z, tSide: laneDiff < 0 ? 'left' : 'right', t: 0, double: false });
                
                speed = 0;
                rotationBuffer = [];
                currentRawDragX = 0;
                visualWinderX = 0;
                
                return false;
            } else if (!f.huge) {
                let side = '';
                if (Math.abs(laneDiff - 0.45) < 0.45) side='right'; 
                else if (Math.abs(laneDiff + 0.45) < 0.45) side='left';
                
                if (side) {
                    let speedMultiplier = Math.max(0.1, speed / 30);
                    currentScore += Math.floor(f.typeObj.s * (f.double ? 2 : 1) * speedMultiplier); 
                    caughtAnim.push({ emoji: f.typeObj.e, x: f.x, z: f.z, tSide: side, t: 0, double: f.double }); 
                    
                    playSfx(f.double ? 700 : 400 + Math.random()*300, f.double ? 'square' : 'triangle', 0.15, 0.2, f.double ? 1200 : 800); 
                    vibrate(f.double ? 40 : 20);
                    
                    netBounce[side] = 1.0; document.getElementById('score').innerText = currentScore;
                    document.getElementById('goal-fill').style.width = Math.min(100, (currentScore/STAGE_GOALS[currentStage-1])*100) + "%";
                    
                    if(currentScore >= STAGE_GOALS[currentStage-1]) { 
                        playSfx(400, 'sine', 0.2, 0.6, 900);
                        vibrate([50, 50, 100]);
                        active = false;
                        currentStickers++;
                        
                        const overlay = document.getElementById('stage-clear-overlay');
                        const titleEl = document.getElementById('sc-title');
                        const imgEl = document.getElementById('sc-sticker-img');
                        const msgEl = document.getElementById('sc-message');
                        
                        if (overlay && titleEl && imgEl && msgEl) {
                            let stickerFile = 'rabbit qick Front.png';
                            if (currentStage === 1) stickerFile = 'sp01.png';
                            else if (currentStage === 2) stickerFile = 'sp02.png';
                            else if (currentStage === 3) stickerFile = 'sp03.png';
                            else if (currentStage === 4) stickerFile = 'sp04.png';
                            
                            imgEl.src = 'assets/' + stickerFile;

                            // Unlock sticker in Photo Zone
                            try {
                                const sSaved = localStorage.getItem('spinrush-unlocked-stickers');
                                let sUnlocked = sSaved ? JSON.parse(sSaved) : ['rp01'];
                                if (!sUnlocked.includes(stickerFile)) sUnlocked.push(stickerFile);
                                const sBase = stickerFile.replace('.png', '');
                                if (!sUnlocked.includes(sBase)) sUnlocked.push(sBase);
                                localStorage.setItem('spinrush-unlocked-stickers', JSON.stringify(sUnlocked));
                            } catch(e) {}
                            
                            if (userLang === 'ko') {
                                titleEl.innerText = `STAGE ${currentStage} 클리어!`;
                                msgEl.innerText = `와우! 스테이지 ${currentStage} 돌파!\n귀여운 과일토끼 스티커를 획득하여 포토존에 잠금해제 되었습니다!`;
                                const btnNext = overlay.querySelector('.btn-next');
                                if (btnNext) btnNext.innerText = '다음 스테이지로 ➡';
                            } else {
                                titleEl.innerText = `STAGE ${currentStage} CLEAR!`;
                                msgEl.innerText = `Wow! Stage ${currentStage} Completed!\nA cute Fruit Rabbit sticker has been unlocked in the Photo Zone!`;
                                const btnNext = overlay.querySelector('.btn-next');
                                if (btnNext) btnNext.innerText = 'Next Stage ➡';
                            }
                            overlay.style.display = 'flex';
                        } else {
                            setTimeout(() => {
                                window.proceedToNextStage();
                            }, 1200);
                        }
                    }
                    return false;
                }
            }
        } return f.z > -20;
    });
    caughtAnim = caughtAnim.filter(a => { a.t += dt * 4.5; if(a.t >= 1) { netInv[a.tSide].push(a.emoji); return false; } return true; });
    netBounce.left *= 0.85; netBounce.right *= 0.85; visualLane = visualLane * 0.85 + (1 + (visualWinderX / 100)) * 0.15; 
}
function drawNetBack(x, y, s, side, bounce) {
    const isL = side === 'left'; const scale = 1.0 + bounce * 0.25; ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    ctx.beginPath(); ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
    ctx.moveTo(isL?-s*0.93:s*0.93, -s*0.6); ctx.lineTo(isL?-s*0.93:s*0.93, 0);
    ctx.bezierCurveTo(isL?-s*0.93:s*0.93, s*0.5, isL?s*0.43:-s*0.43, s*0.5, isL?s*0.43:-s*0.43, 0);
    ctx.lineTo(isL?s*0.43:-s*0.43, -s*0.6); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2; ctx.stroke();
    // Back Rim
    ctx.beginPath(); ctx.lineWidth = s*0.065; ctx.strokeStyle = "#431407"; ctx.ellipse(isL?-s*0.25:s*0.25, -s*0.6, s*0.68, s*0.68, 0, Math.PI, Math.PI*2); ctx.stroke();
    ctx.restore();
}

function drawNetFront(x, y, s, items, side, bounce) {
    const isL = side === 'left'; const scale = 1.0 + bounce * 0.25; ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    items.slice(-6).forEach((e, i) => { ctx.font = (s*0.5)+"px Arial"; ctx.fillText(e, (isL?-s*0.75:0.28)+(i%3)*(s*0.3), -s*0.5+Math.floor(i/3)*(s*0.3)); });
    // Front Rim
    ctx.beginPath(); ctx.lineWidth = s*0.065; ctx.strokeStyle = "#431407"; ctx.ellipse(isL?-s*0.25:s*0.25, -s*0.6, s*0.68, s*0.68, 0, 0, Math.PI); ctx.stroke();
    ctx.restore();
}
function render() {
    if(!width || !height) resize();
    ctx.globalAlpha = 1.0;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = THEME.bg;
    ctx.fillRect(0, 0, width, height);

    const hY = height * 0.1;
    const rH = height * 0.9;
    
    // Draw Grass
    ctx.fillStyle = THEME.grass;
    ctx.beginPath();
    ctx.moveTo(0, height);
    ctx.lineTo(width * 0.32, hY);
    ctx.lineTo(0, hY);
    ctx.fill();
    
    ctx.beginPath();
    ctx.moveTo(width, height);
    ctx.lineTo(width * 0.68, hY);
    ctx.lineTo(width, hY);
    ctx.fill();

    // Draw Road
    ctx.fillStyle = THEME.road;
    ctx.beginPath();
    ctx.moveTo(width * 0.32, hY);
    ctx.lineTo(width * 0.68, hY);
    ctx.lineTo(width * 1.15, height);
    ctx.lineTo(width * -0.15, height);
    ctx.fill();

    // Draw Road Elements
    roadSpecs.forEach(s => {
        const zn = s.z / 200;
        ctx.fillStyle = "rgba(0,0,0,0.22)";
        ctx.beginPath();
        ctx.arc(width / 2 + s.x * (width * 0.5) * zn, hY + rH * zn, (s.sz * zn + 2), 0, Math.PI * 2);
        ctx.fill();
    });

    // Draw Fruits
    fruits.sort((a, b) => b.z - a.z).forEach(f => {
        const zn = f.z / 200;
        let s = 110 * zn + 25; 
        if (f.huge) s *= 1.8;
        
        ctx.save();
        ctx.translate(width / 2 + f.x * (width * 0.8) * zn, hY + rH * zn);
        ctx.font = s + "px Arial";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.strokeStyle = f.huge ? "#ff0000" : (f.double ? "#ffd700" : "#fff");
        ctx.lineWidth = s * 0.15;
        ctx.strokeText(f.typeObj.e, 0, 0);
        ctx.fillText(f.typeObj.e, 0, 0);
        
        if (f.huge) { 
            ctx.font = `900 ${s * 0.25 | 0}px Fredoka`;
            ctx.fillStyle = "#ff0000";
            ctx.lineWidth = 3; 
            ctx.strokeText("DANGER", 0, -s * 0.5);
            ctx.fillText("DANGER", 0, -s * 0.5); 
        } else if (f.double) { 
            ctx.font = `800 ${s * 0.35 | 0}px Fredoka`;
            ctx.fillStyle = "#fbbf24";
            ctx.strokeStyle = "#431407";
            ctx.lineWidth = 3; 
            ctx.strokeText("DOUBLE", s * 0.7, -s * 0.4);
            ctx.fillText("DOUBLE", s * 0.7, -s * 0.4); 
        }
        ctx.restore();
    });

    // Draw Rabbit and Nets
    const rZN = rabbitZ / 200;
    const rS = 230 * rZN + 27;
    const rX = width / 2 + (visualLane - 1) * (width * 0.8) * rZN;
    const rY = hY + rH * rZN;
    
    drawNetBack(rX - rS * 0.52, rY - rS * 0.7, rS * 0.72, 'left', netBounce.left);
    drawNetBack(rX + rS * 0.52, rY - rS * 0.7, rS * 0.72, 'right', netBounce.right);
    
    caughtAnim.forEach(a => {
        ctx.font = (110 * (a.z / 200) + 25) + "px Arial";
        const tarX = (width / 2 + a.x * (width * 0.8) * (a.z / 200)) * (1 - a.t) + (rX + (a.tSide === 'left' ? -rS * 0.48 : rS * 0.48)) * a.t;
        const tarY = (hY + rH * (a.z / 200)) * (1 - a.t) + (rY - rS * 0.75) * a.t;
        ctx.fillText(a.emoji, tarX, tarY);
    });
    
    drawNetFront(rX - rS * 0.52, rY - rS * 0.7, rS * 0.72, netInv.left, 'left', netBounce.left);
    drawNetFront(rX + rS * 0.52, rY - rS * 0.7, rS * 0.72, netInv.right, 'right', netBounce.right);
    
    let img = imgAssets.front;
    if (visualLane < 0.85) img = imgAssets.left;
    else if (visualLane > 1.15) img = imgAssets.right;
    
    if (img.complete) {
        const ratio = img.height / img.width;
        ctx.drawImage(img, rX - rS / 2, rY - rS * ratio, rS, rS * ratio);
    }
}
function tick(n) { if(!active) return; update((n-lastTime)/1000); lastTime=n; render(); requestAnimationFrame(tick); }
window.onload = () => { resize(); window.addEventListener('resize', resize); if(window.initSettingsDOM) window.initSettingsDOM(); };
