/**
 * Fruit Rabbit Tetris - Monolithic Script for Serverless Use
 * All modules are contained here within a single file to bypass CORS issues on local file:// access.
 */

// --- Constants & Config ---
const COLS = 8;
const ROWS = 14; // [V58] Reduced to 14 to ensure it stops above controls on mobile while maintaining width

// --- Pieces Configuration (User-designed Rounded Character Assets) ---
const PIECES = {
    'I': { shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], color: '#FBCFE8', image: 'assets/strawberry.png' }, // Pink -> Strawberry Rabbit
    'J': { shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], color: '#FEF08A', image: 'assets/melon.png' }, // Melon Rabbit
    'L': { shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]], color: '#D9F99D', image: 'assets/olive.png' },   // Olive Rabbit
    'O': { shape: [[1, 1], [1, 1]], color: '#FEF9C3', image: 'assets/pear.png' },              // Pear Rabbit
    'S': { shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], color: '#BFDBFE', image: 'assets/watermelon.png' }, // Watermelon Rabbit
    'T': { shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], color: '#FDBA74', image: 'assets/blueberries.png' },   // Blueberries Rabbit
    'Z': { shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], color: '#DDD6FE', image: 'assets/sugar_apple.png' }     // Sugar Apple Rabbit
};

// Character cycling pool for non-fixed pieces (I, S, T, Z)
const CHARACTER_POOL_RABBIT = [
    'apple.png', 'strawberry.png', 'yuzu.png', 'kiwi.png', 'watermelon.png', 'hallabong.png', 'grape.png',
    'avocado.png', 'berry.png', 'blueberries.png', 'cherry.png', 'coconut.png', 'darae.png',
    'dragon fruit.png', 'durian.png', 'fig.png', 'gold_kiwi.png', 'grapefruit.png', 'guava.png',
    'jackfruit.png', 'jujube.png', 'lemon.png', 'lime.png', 'longan.png', 'loquat.png',
    'lychee.png', 'mango.png', 'mangosteen.png', 'melon.png', 'odi.png', 'olive.png',
    'orange.png', 'papaya.png', 'Passion fruit.png', 'peach.png', 'pear.png',
    'persimmon.png', 'pineapple.png', 'pomegranate.png', 'pomero.png', 'rambutan.png',
    'sapodilla.png', 'schisandra.png', 'snake_fruit.png', 'Sugar Apple.png',
    'sweetie.png', 'tomoto.png', 'wax_apple.png'
];

const CHARACTER_POOL_FRUIT = [
    'fruit banana.png', 'fruit blueberries.png', 'fruit cerry.png', 'fruit durian.png',
    'fruit fig.png', 'fruit grapefruit.png', 'fruit kiwi.png', 'fruit lemon.png',
    'fruit mango.png', 'fruit orange.png', 'fruit peach.png', 'fruit pear.png',
    'fruit strawberry.png', 'fruit watermelon.png', 'fruit-03.png', 'fruit-04.png'
];

const CHARACTER_POOL = CHARACTER_POOL_RABBIT; // Compatibility fallback
const VERSION = "7.2.0";

// --- Safe Storage Wrapper ---
const SafeStorage = {
    getItem: function(key) {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            console.warn("Storage access denied:", e);
            return null;
        }
    },
    setItem: function(key, value) {
        try {
            localStorage.setItem(key, value);
            return true;
        } catch (e) {
            console.warn("Storage write denied:", e);
            return false;
        }
    }
};

// --- i18n (다국어 지원) 시스템 ---
const translations = {
    ko: {
        stageLabel: "STAGE",
        scoreLabel: "SCORE",
        linesLabel: "LINES",
        nextLabel: "NEXT",
        levelLabel: "LEVEL",
        startDesc: "과일토끼들과 함께하는 즐거운 테트리스!",
        startBtn: "게임 시작",
        photoZoneBtn: "📸 포토존",
        rankingBtn: "🏆 랭킹",
        gameOverTitle: "GAME OVER",
        finalScoreLabel: "최종 점수",
        restartBtn: "다시 도전!",
        pausedTitle: "PAUSED",
        resumeBtn: "계속하기",
        settingsTitle: "⚙️ 설정",
        soundLabel: "사운드",
        vibrateLabel: "진동",
        closeBtn: "닫기",
        nicknameLabel: "NICKNAME",
        nicknamePlaceholder: "닉네임을 입력하세요",
        phoneLabel: "PHONE (OPTIONAL)",
        phonePlaceholder: "010-0000-0000",
        guestLoginBtn: "게스트 로그인",
        termsLink: "이용약관",
        privacyLink: "개인정보처리방침",
        agreeLabel: "동의",
        andLabel: "및",
        photoZoneTitle: "포토존",
        saveBtn: "💾 저장하기",
        retakeBtn: "🔄 다시찍기",
        rewardDesc: "새로운 디자인 스티커를 획득했습니다!",
        goPhotoZoneBtn: "📸 포토존 가기",
        laterBtn: "나중에 하기",
        exitHomeConfirm: "홈 화면으로 이동하시겠습니까?",
        exitAppConfirm: "게임을 완전히 종료하고 창을 닫으시겠습니까?",
        resetConfirm: "진행 중인 게임을 리셋할까요?",
        themeResetLabel: "테마 리셋",
        themeResetConfirm: "잠금 해제된 모든 테마 스티커를 초기화할까요?",
        privacyBtn: "📄 개인정보처리방침",
        licenseBtn: "📜 오픈소스 라이선스",
        backBtn: "뒤로가기",
        licenseTitle: "📜 오픈소스 라이선스",
        licenseIntro: "본 게임은 아래의 오픈소스 소프트웨어를 사용하며, 각 라이선스 규정을 준수합니다.",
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
- 회사명: crzone`,
        stageIntro: {
            1: { title: "새로운 시작!", desc: "가벼운 워밍업 단계입니다." },
            2: { title: "보석의 등장!", desc: "반짝이는 보석 블록이 섞여 나옵니다." },
            5: { title: "더 빠르게!", desc: "속도가 빨라지니 주의하세요!" },
            10: { title: "궁극의 퍼즐!", desc: "드래그로 블록을 배치하는 퍼즐 모드!" },
            default: { title: "달려봐요!", desc: "새로운 과일 친구들이 등장합니다!" }
        }
    },
    en: {
        stageLabel: "STAGE",
        scoreLabel: "SCORE",
        linesLabel: "LINES",
        nextLabel: "NEXT",
        levelLabel: "LEVEL",
        startDesc: "Fun Tetris with Fruit Rabbits!",
        startBtn: "Game Start",
        photoZoneBtn: "📸 Photo Zone",
        rankingBtn: "🏆 Ranking",
        gameOverTitle: "GAME OVER",
        finalScoreLabel: "Final Score",
        restartBtn: "Try Again!",
        pausedTitle: "PAUSED",
        resumeBtn: "Resume",
        settingsTitle: "⚙️ Settings",
        soundLabel: "Sound",
        vibrateLabel: "Vibrate",
        closeBtn: "Close",
        nicknameLabel: "NICKNAME",
        nicknamePlaceholder: "Enter your nickname",
        phoneLabel: "PHONE (OPTIONAL)",
        phonePlaceholder: "Phone number",
        guestLoginBtn: "Guest Login",
        termsLink: "Terms",
        privacyLink: "Privacy Policy",
        agreeLabel: "Agree",
        andLabel: "&",
        photoZoneTitle: "Photo Zone",
        saveBtn: "💾 Save",
        retakeBtn: "🔄 Retake",
        rewardDesc: "You've unlocked a new sticker!",
        goPhotoZoneBtn: "📸 Go to Photo Zone",
        laterBtn: "Later",
        exitHomeConfirm: "Do you want to go to the home screen?",
        exitAppConfirm: "Do you want to exit the game and close the window?",
        resetConfirm: "Do you want to reset the current game?",
        themeResetLabel: "Reset Theme",
        themeResetConfirm: "Do you want to reset all unlocked theme stickers?",
        privacyBtn: "📄 Privacy Policy",
        licenseBtn: "📜 Open Source License",
        backBtn: "Back",
        licenseTitle: "📜 Open Source License",
        licenseIntro: "This game uses the following open-source software and complies with their respective license terms.",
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
- Representative: crzone`,
        stageIntro: {
            1: { title: "A New Start!", desc: "A light warm-up stage." },
            2: { title: "Gems Appear!", desc: "Shiny gem blocks are mixed in." },
            5: { title: "Faster!", desc: "Be careful as the speed increases!" },
            10: { title: "Ultimate Puzzle!", desc: "Puzzle mode: Place blocks by dragging!" },
            default: { title: "Go for it!", desc: "New fruit friends are appearing!" }
        }
    }
};

const currentLang = navigator.language.startsWith('ko') ? 'ko' : 'en';

function updateUIStrings() {
    const t = translations[currentLang];
    document.querySelectorAll('[data-t]').forEach(el => {
        const key = el.getAttribute('data-t');
        if (t[key]) el.innerText = t[key];
    });
    document.querySelectorAll('[data-t-placeholder]').forEach(el => {
        const key = el.getAttribute('data-t-placeholder');
        if (t[key]) el.placeholder = t[key];
    });

    // Populate legal content dynamically
    const privacyIntroEl = document.getElementById('privacy-intro');
    const privacyBodyEl = document.getElementById('privacy-body');
    if (privacyIntroEl && t.privacyIntro) privacyIntroEl.innerText = t.privacyIntro;
    if (privacyBodyEl && t.privacyContent) privacyBodyEl.innerText = t.privacyContent;

    const licenseIntroEl = document.getElementById('license-intro');
    const licenseBodyEl = document.getElementById('license-body');
    if (licenseIntroEl && t.licenseIntro) licenseIntroEl.innerText = t.licenseIntro;
    if (licenseBodyEl) {
        licenseBodyEl.innerHTML = `
            <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 10px; margin-top: 10px;">
                <strong style="color:#fff;">1. Google Fonts (Inter, Outfit)</strong>
                <p style="color:#94a3b8; margin: 3px 0 8px 0;">Licensed under the SIL Open Font License, Version 1.1.</p>
            </div>
            <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 10px; margin-top: 10px;">
                <strong style="color:#fff;">2. Fruit Rabbit Tetris Engine</strong>
                <p style="color:#94a3b8; margin: 3px 0 8px 0;">Copyright (c) 2026 CRZone.</p>
                <p style="color:#94a3b8; margin-bottom: 8px;">Licensed under the MIT License.</p>
            </div>
            <div style="border-top: 1px solid rgba(255,255,255,0.1); padding-top: 10px; margin-top: 10px; font-size:0.65rem; color:#64748b;">
                <p>MIT License Summary: Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software.</p>
            </div>
        `;
    }
}
const PIECE_TYPES = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];

function adjustColor(hex, amt) {
    if (!hex) return '#ffffff';
    let usePound = false;
    if (hex[0] == "#") { hex = hex.slice(1); usePound = true; }
    let num = parseInt(hex, 16);
    let r = (num >> 16) + amt;
    if (r > 255) r = 255; else if (r < 0) r = 0;
    let b = ((num >> 8) & 0x00FF) + amt;
    if (b > 255) b = 255; else if (b < 0) b = 0;
    let g = (num & 0x0000FF) + amt;
    if (g > 255) g = 255; else if (g < 0) g = 0;
    return (usePound ? "#" : "") + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0');
}

// --- Audio Manager Module (Procedural Audio) ---
class AudioManager {
    constructor() {
        this.ctx = null;
        this.enabled = true;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setEnabled(val) {
        this.enabled = val;
    }

    playTick() {
        if (!this.enabled) return;
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.1);
    }

    playLand() {
        if (!this.enabled) return;
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(100, this.ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(20, this.ctx.currentTime + 0.2);
        gain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 0.2);
    }

    playClear() {
        if (!this.enabled) return;
        this.init();
        const now = this.ctx.currentTime;

        // 1. Bass Impact (Heart-touching low)
        const bass = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(60, now);
        bass.frequency.exponentialRampToValueAtTime(30, now + 0.5);
        bassGain.gain.setValueAtTime(0.4, now);
        bassGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
        bass.connect(bassGain);
        bassGain.connect(this.ctx.destination);
        bass.start(now); bass.stop(now + 0.8);

        // 2. Harmonic Sparkle (Majestic chords)
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => { // C5, E5, G5, C6
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + (i * 0.05));
            g.gain.setValueAtTime(0.15, now + (i * 0.05));
            g.gain.exponentialRampToValueAtTime(0.01, now + (i * 0.05) + 0.9);
            osc.connect(g);
            g.connect(this.ctx.destination);
            osc.start(now + (i * 0.05));
            osc.stop(now + (i * 0.05) + 1.0);
        });

        // 3. Shimmer (High frequency noise)
        const noise = this.ctx.createOscillator();
        const noiseGain = this.ctx.createGain();
        noise.type = 'square';
        noise.frequency.setValueAtTime(2000, now);
        noise.frequency.exponentialRampToValueAtTime(100, now + 0.3);
        noiseGain.gain.setValueAtTime(0.03, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        noise.connect(noiseGain);
        noiseGain.connect(this.ctx.destination);
        noise.start(now); noise.stop(now + 0.3);
    }

    playGameOver() {
        if (!this.enabled) return;
        this.init();
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.frequency.setValueAtTime(200, this.ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(50, this.ctx.currentTime + 1);
        gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.01, this.ctx.currentTime + 1);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start();
        osc.stop(this.ctx.currentTime + 1);
    }
}

// --- Renderer Module ---
class Renderer {
    constructor(gameCtx, nextCtx) {
        this.ctx = gameCtx;
        this.nextCtx = nextCtx;
        this.imageCache = {}; // Simple object for max compatibility
        this.scaledCache = {}; // [V54] Cache for resized blocks to boost mobile FPS
        this.gridSize = 0;
        this.effects = [];
        this.particles = [];
        this.preloadImages();
    }

    preloadImages() {
        // Preload core logos and pieces ONLY if not already in cache
        const coreAssets = [
            'assets/fruitrabbitlogo02.png',
            ...Object.values(PIECES).map(p => p.image),
            ...CHARACTER_POOL.map(fn => 'assets/' + fn)
        ];

        coreAssets.forEach(path => {
            if (!this.imageCache[path]) {
                const img = new Image();
                img.onload = () => { this.imageCache[path].loaded = true; };
                img.src = path;
                this.imageCache[path] = img;
            }
        });
    }

    getImage(path) {
        return this.imageCache[path];
    }

    setGridSize(size) {
        if (this.gridSize !== size) {
            this.gridSize = size;
            this.scaledCache = {}; // Reset cache on resize
        }
    }

    addLineClearEffect(y) {
        this.effects.push({
            type: 'lineClear',
            y: y,
            alpha: 1.0,
            life: 20 // frames
        });
    }

    drawBoard(board, player, ghostY, stats = {}) {
        const { ctx, gridSize } = this;
        ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

        // Draw Matrix
        this.drawMatrix(board, { x: 0, y: 0 }, ctx, gridSize);

        // Draw Effects
        this.drawEffects();

        if (player && player.matrix) {
            this.drawMatrix(player.matrix, player.pos, ctx, gridSize, player.type);
        }
    }

    drawEffects() {
        const { ctx, gridSize } = this;
        this.effects = this.effects.filter(eff => eff.life > 0);

        this.effects.forEach(eff => {
            if (eff.type === 'lineClear') {
                ctx.save();
                ctx.globalAlpha = eff.alpha * 0.6;
                ctx.fillStyle = '#fff';
                // Glowing white bar
                ctx.fillRect(0, eff.y * gridSize, ctx.canvas.width, gridSize);

                // Add some sparkle particles (simple boxes)
                for (let i = 0; i < 10; i++) {
                    const px = Math.random() * ctx.canvas.width;
                    const py = eff.y * gridSize + Math.random() * gridSize;
                    ctx.fillRect(px, py, 4, 4);
                }

                ctx.restore();
                eff.alpha -= 0.04; // Slower fade
                eff.life--;
            } else if (eff.type === 'combo') {
                ctx.save();
                ctx.font = `bold ${gridSize * 0.8 * eff.scale}px Outfit`;
                ctx.textAlign = 'center';
                ctx.fillStyle = `rgba(255, 255, 255, ${eff.alpha})`;
                ctx.strokeStyle = `rgba(30, 64, 175, ${eff.alpha})`;
                ctx.lineWidth = 4;
                ctx.strokeText(eff.text, ctx.canvas.width / 2, ctx.canvas.height * 0.4 - (1 - eff.alpha) * 50);
                ctx.fillText(eff.text, ctx.canvas.width / 2, ctx.canvas.height * 0.4 - (1 - eff.alpha) * 50);
                ctx.restore();
                eff.alpha -= 0.02;
                eff.scale += 0.005;
                eff.life--;
            }
        });
    }

    addComboEffect(count) {
        this.effects.push({
            type: 'combo',
            text: `COMBO ${count}`,
            alpha: 1.0,
            scale: 0.8,
            life: 50
        });
    }

    drawMatrix(matrix, offset, targetCtx, targetSize, overrideType = null) {
        matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) {
                    const isGem = (value.toString().includes('_gem'));
                    const type = overrideType || (isGem ? value.split('_')[0] : value);
                    this.drawBlock(targetCtx, x + offset.x, y + offset.y, targetSize, type, false, isGem);
                }
            });
        });
    }

    drawBlock(ctx, x, y, size, type, isGhost = false, isGem = false) {
        if (!PIECES[type]) return;
        const color = PIECES[type].color;
        const imgPath = PIECES[type].image;
        const img = this.imageCache[imgPath];

        ctx.save();
        ctx.translate(x * size, y * size);

        if (isGhost) ctx.globalAlpha = 0.3;

        // [V56] Simplified 3D Block Rendering
        const s = size - 3; // Use a fixed padding of 1.5px on each side
        const r = s * 0.35; // Increased rounding for better visibility

        // 1. Clipping for Image (Ensures rounded corners)
        ctx.save();
        ctx.beginPath();
        this.drawRoundedRect(ctx, 1.5, 1.5, s, s, r);
        ctx.clip();
        
        if (img && img.loaded) {
            let drawSrc = img;
            if (this.scaledCache[imgPath]) {
                drawSrc = this.scaledCache[imgPath];
            } else if (size > 0) {
                try {
                    const off = document.createElement('canvas');
                    off.width = off.height = size;
                    const octx = off.getContext('2d');
                    octx.drawImage(img, 0, 0, size, size);
                    this.scaledCache[imgPath] = off;
                    drawSrc = off;
                } catch(e) { drawSrc = img; }
            }
            ctx.drawImage(drawSrc, 1.5, 1.5, s, s);
        }
        ctx.restore();

        // 2. High-End 3D Bevel (Drawn over the image)
        ctx.save();
        // Highlight
        ctx.beginPath();
        this.drawRoundedRect(ctx, 1.5, 1.5, s, s, r);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Deep Shadow
        ctx.translate(1, 1);
        ctx.beginPath();
        this.drawRoundedRect(ctx, 1.5, 1.5, s, s, r);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();

        // 3. Gloss Reflection
        ctx.save();
        const glossGrd = ctx.createLinearGradient(0, 1.5, 0, 1.5 + s * 0.5);
        glossGrd.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
        glossGrd.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = glossGrd;
        ctx.beginPath();
        this.drawRoundedRect(ctx, 1.5, 1.5, s, s * 0.45, r);
        ctx.fill();
        ctx.restore();

        // 5. Gem/Shine overlay (if applicable)
        if (isGem) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
            ctx.beginPath();
            ctx.moveTo(size * 0.5, size * 0.2);
            ctx.lineTo(size * 0.8, size * 0.5);
            ctx.lineTo(size * 0.5, size * 0.8);
            ctx.lineTo(size * 0.2, size * 0.5);
            ctx.closePath();
            ctx.fill();
        }

        ctx.restore();
    }

    drawFallbackBlock(ctx, size, color) {
        ctx.fillStyle = color;
        const r = size * 0.2;
        ctx.beginPath();
        this.drawRoundedRect(ctx, 2, 2, size - 4, size - 4, r);
        ctx.fill();
    }

    drawNext(pieceType) {
        const { nextCtx } = this;
        if (!nextCtx) return;
        nextCtx.clearRect(0, 0, nextCtx.canvas.width, nextCtx.canvas.height);
        if (!pieceType) return;
        const matrix = PIECES[pieceType].shape;
        const scale = Math.min(nextCtx.canvas.width / 4, nextCtx.canvas.height / 4);
        const ox = (nextCtx.canvas.width - matrix[0].length * scale) / (2 * scale);
        const oy = (nextCtx.canvas.height - matrix.length * scale) / (2 * scale);
        matrix.forEach((row, y) => {
            row.forEach((val, x) => {
                if (val !== 0) this.drawBlock(nextCtx, ox + x, oy + y, scale, pieceType);
            });
        });
    }

    drawRoundedRect(ctx, x, y, w, h, r) {
        if (w < 2 * r) r = w / 2; if (h < 2 * r) r = h / 2;
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    drawPuzzlePreview(slotIndex, type) {
        const canvas = document.getElementById(`p-canvas-${slotIndex}`);
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const matrix = PIECES[type].shape;
        const size = Math.min(canvas.width / 4, canvas.height / 4);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const ox = (canvas.width - matrix[0].length * size) / (2 * size);
        const oy = (canvas.height - matrix.length * size) / (2 * size);
        this.drawMatrix(matrix, { x: ox, y: oy }, ctx, size, type);
    }

    clearPuzzlePreview(slotIndex) {
        const canvas = document.getElementById(`p-canvas-${slotIndex}`);
        if (canvas) {
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }
}

// --- Game Engine Module ---
class GameEngine {
    constructor(renderer, audio, ui) {
        this.renderer = renderer;
        this.audio = audio;
        this.ui = ui;
        this.reset();
    }

    reset() {
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.score = 0; this.lines = 0; this.level = 1;
        this.dropInterval = 800; // Slightly faster level 1 v40.10
        this.lastTime = performance.now();
        this.dropCounter = 0;
        this.isStarted = false; this.isPaused = false; this.isGameOver = false;
        this.vibrateEnabled = true;
        this.combo = 0;
        this.puzzleMode = false;
        this.puzzlePieces = [null, null, null];
        this.selectedPieceIndex = -1;
        this.lastStage = 1; // Track stage for intros
        this.player = { pos: { x: 0, y: 0 }, matrix: null, type: null, next: null };
        this.animId = null;
    }

    vibrate(ms) {
        if (this.vibrateEnabled && navigator.vibrate) {
            navigator.vibrate(ms);
        }
    }

    enableFullscreen() {
        // [V54] Integrated with FullScreenManager in index.html
        if (window.FullScreenManager) window.FullScreenManager.toggle();
    }

    start() {
        if (this.animId) cancelAnimationFrame(this.animId);
        this.reset();
        this.spawnPiece();
        this.isStarted = true;
        this.ui.toggleOverlay('game', true);
        this.ui.toggleOverlay('start', false);
        this.ui.toggleOverlay('gameOver', false);
        this.ui.toggleOverlay('pause', false);
        this.updateUI();
        this.lastTime = performance.now();
        this.animate();
    }

    enterPuzzleMode() {
        if (this.puzzleMode) return;
        this.puzzleMode = true;
        this.player.matrix = null; // Remove falling piece
        this.ui.togglePuzzleUI(true);
        this.refreshPuzzlePieces();
    }

    refreshPuzzlePieces() {
        for (let i = 0; i < 3; i++) {
            const type = PIECE_TYPES[Math.random() * PIECE_TYPES.length | 0];
            this.puzzlePieces[i] = {
                type: type,
                matrix: PIECES[type].shape.map(row => [...row])
            };
            this.renderer.drawPuzzlePreview(i, type);
        }
    }

    placePuzzlePiece(slotIndex, gridX, gridY) {
        const piece = this.puzzlePieces[slotIndex];
        if (!piece) return false;

        const tempPlayer = { pos: { x: gridX, y: gridY }, matrix: piece.matrix };
        if (this.checkCollision(this.board, tempPlayer)) return false;

        // Merge
        piece.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) this.board[y + gridY][x + gridX] = piece.type;
            });
        });

        this.puzzlePieces[slotIndex] = null;
        this.renderer.clearPuzzlePreview(slotIndex);
        this.clearLines();
        this.audio.playLand();
        this.vibrate(50);
        this.updateUI();

        // If all pieces placed, get new ones
        if (this.puzzlePieces.every(p => p === null)) {
            this.refreshPuzzlePieces();
        }
        return true;
    }

    togglePause() {
        if (!this.isStarted || this.isGameOver) return;
        this.isPaused = !this.isPaused;
        this.ui.toggleOverlay('pause', this.isPaused);
    }

    exit() {
        this.isStarted = false;
        this.isPaused = false;
        this.ui.toggleOverlay('game', false);
        this.ui.toggleOverlay('start', true);
        this.ui.toggleOverlay('gameOver', false);
        this.ui.toggleOverlay('pause', false);
    }

    updateStageCharacters(stage) {
        console.log("Updating characters for stage:", stage);
        const allTypes = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
        const pool = CHARACTER_POOL_RABBIT;
        allTypes.forEach((type, idx) => {
            const poolIdx = (stage * 5 + idx) % pool.length;
            PIECES[type].image = 'assets/' + pool[poolIdx];
        });
        // Removed heavy preloadImages call to prevent stutters
    }

    spawnPiece() {
        // Check Stage and Mode
        const currentStage = (this.level / 5 | 0) + 1;

        // Show stage intro and update characters if stage changed
        if (currentStage !== this.lastStage) {
            this.ui.showStageIntro(currentStage);
            this.updateStageCharacters(currentStage);
            this.lastStage = currentStage;
        }

        // Logic check: Stage 10+ is Puzzle Mode
        if (currentStage >= 10) {
            this.enterPuzzleMode();
            return;
        }

        if (!this.player.next) this.player.next = PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
        this.player.type = this.player.next;
        this.player.matrix = PIECES[this.player.type].shape.map(row => [...row]);
        this.player.next = PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
        this.player.pos.y = 0;
        this.player.pos.x = (COLS / 2 | 0) - (this.player.matrix[0].length / 2 | 0);

        // Add Gem blocks randomly after Stage 2
        if (currentStage >= 2) {
            this.player.matrix = this.player.matrix.map(row =>
                row.map(cell => (cell !== 0 && Math.random() < 0.2) ? `${this.player.type}_gem` : cell)
            );
        }

        if (this.checkCollision(this.board, this.player)) this.gameOver();

        // v40.4: Reset dropCounter safely to ensure no delayed first drop 
        // Resetting to 0 might cause a full interval wait; setting it slightly below interval
        // can make it feel more responsive, but let's stick to 0 for consistency.
        this.dropCounter = 0;
    }

    checkCollision(board, player) {
        const { matrix, pos } = player;
        for (let y = 0; y < matrix.length; y++) {
            for (let x = 0; x < matrix[y].length; x++) {
                if (matrix[y][x] !== 0) {
                    const bx = x + pos.x;
                    const by = y + pos.y;

                    // 1. Check Floor and Walls
                    if (by >= ROWS || bx < 0 || bx >= COLS) {
                        return true;
                    }

                    // 2. Check Existing pieces (allow bits above the board for spawning)
                    if (by >= 0 && board[by][bx] !== 0) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    rotatePlayer(dir = 1) {
        const pos = this.player.pos.x;
        let offset = 1;
        this.rotateMatrix(this.player.matrix, dir);
        if (this.checkCollision(this.board, this.player)) {
            while (this.checkCollision(this.board, this.player)) {
                this.player.pos.x += offset;
                offset = -(offset + (offset > 0 ? 1 : -1));
                if (offset > this.player.matrix[0].length) {
                    this.rotateMatrix(this.player.matrix, -dir);
                    this.player.pos.x = pos;
                    return;
                }
            }
        }
        this.audio.playTick();
    }

    flipPlayer() {
        if (!this.isStarted || this.isPaused || this.isGameOver) return;
        this.player.matrix.forEach(row => row.reverse());
        if (this.checkCollision(this.board, this.player)) {
            this.player.matrix.forEach(row => row.reverse()); // Revert if collision
            return;
        }
        this.audio.playTick();
        this.vibrate(30);
    }

    rotateMatrix(matrix, dir) {
        for (let y = 0; y < matrix.length; ++y) {
            for (let x = 0; x < y; ++x) [matrix[x][y], matrix[y][x]] = [matrix[y][x], matrix[x][y]];
        }
        if (dir > 0) matrix.forEach(row => row.reverse());
        else matrix.reverse();
    }

    movePlayer(dir) {
        if (!this.isStarted || this.isPaused || this.isGameOver) return;
        this.player.pos.x += dir;
        if (this.checkCollision(this.board, this.player)) {
            this.player.pos.x -= dir;
        } else {
            this.audio.playTick();
        }
    }

    dropPlayer() {
        if (!this.isStarted || this.isPaused || this.isGameOver) return;
        this.player.pos.y++;
        if (this.checkCollision(this.board, this.player)) {
            this.player.pos.y--;
            this.settlePiece();
        }
    }

    hardDrop() {
        if (!this.isStarted || this.isPaused || this.isGameOver) return;
        while (!this.checkCollision(this.board, this.player)) this.player.pos.y++;
        this.player.pos.y--;
        this.settlePiece();
    }

    settlePiece() {
        this.audio.playLand();
        this.vibrate(50);
        this.mergeBoard();
        this.clearLines(); // Check lines first for combo
        this.spawnPiece();
        this.updateUI();
    }

    mergeBoard() {
        this.player.matrix.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value !== 0) this.board[y + this.player.pos.y][x + this.player.pos.x] = this.player.type;
            });
        });
    }

    clearLines() {
        let linesCleared = 0;
        outer: for (let y = ROWS - 1; y >= 0; --y) {
            for (let x = 0; x < COLS; ++x) if (this.board[y][x] === 0) continue outer;

            // Visual Effect
            this.renderer.addLineClearEffect(y);

            const row = this.board.splice(y, 1)[0].fill(0);
            this.board.unshift(row);
            ++y; linesCleared++;
        }
        if (linesCleared > 0) {
            this.combo++;
            if (this.combo > 1) {
                this.renderer.addComboEffect(this.combo);
                this.score += this.combo * 50; // Bonus for combo
            }
            this.audio.playClear();
            this.vibrate([100, 50, 100]);
            this.score += linesCleared * 10 * this.level;
            this.lines += linesCleared;
            if (this.lines >= this.level * 10) {
                this.level++;
                this.dropInterval = Math.max(100, 600 - (this.level - 1) * 60);
                // [V60] Show Reward Overlay on Level Up
                if (this.ui.showReward) {
                    this.ui.showReward(this.level % 8); // Cycle through stickers
                }
            }
        } else {
            this.combo = 0; // Reset combo if no lines cleared
        }
    }

    getGhostY() {
        const ghost = { pos: { ...this.player.pos }, matrix: this.player.matrix };
        while (!this.checkCollision(this.board, ghost)) ghost.pos.y++;
        return ghost.pos.y - 1;
    }

    gameOver() {
        this.audio.playGameOver();
        this.vibrate(500);
        this.isGameOver = true;
        this.ui.showGameOver(this.score);
    }

    updateUI() {
        this.ui.updateStats({ score: this.score, lines: this.lines, level: this.level });
    }

    animate(time = performance.now()) {
        if (!this.isStarted || this.isGameOver) return;
        if (!this.isPaused) {
            const deltaTime = time - this.lastTime;
            this.lastTime = time;
            this.dropCounter += deltaTime;
            while (this.dropCounter > this.dropInterval) {
                this.dropPlayer();
                this.dropCounter -= this.dropInterval;
            }
        } else {
            this.lastTime = time;
        }
        this.renderer.drawBoard(this.board, this.player, this.getGhostY(), {
            score: this.score,
            level: this.level,
            lines: this.lines
        });
        this.animId = requestAnimationFrame((t) => this.animate(t));
    }
}

// --- UI Controller Module ---
class UIController {
    constructor(game) {
        this.game = game;
        this.setupElements();
        this.initEvents();
        updateControlsVisibility(this);
    }

    setupElements() {
        this.screens = {
            game: document.getElementById('game-screen'),
            settings: document.getElementById('settings-overlay'),
            settingsMain: document.getElementById('settings-main-card'),
            settingsPrivacy: document.getElementById('settings-privacy-card'),
            settingsLicense: document.getElementById('settings-license-card'),
            start: document.getElementById('start-screen'),
            gameOver: document.getElementById('game-over'),
            pause: document.getElementById('pause-overlay'),
            login: document.getElementById('login-screen'),
            reward: document.getElementById('reward-overlay')
        };
        this.stats = {
            score: document.getElementById('score'),
            lines: document.getElementById('lines'),
            level: document.getElementById('level'),
            stage: document.getElementById('game-stage'),
            finalScore: document.getElementById('final-score')
        };
        this.btns = {
            start: document.getElementById('start-game-btn'),
            restart: document.getElementById('restart-btn'),
            resume: document.getElementById('resume-btn'),
            settings: document.getElementById('settings-btn'),
            closeSettings: document.getElementById('close-settings-btn'),
            toggleSound: document.getElementById('toggle-sound'),
            toggleVibrate: document.getElementById('toggle-vibrate'),
            exit: document.getElementById('exit-btn'),
            closeApp: document.getElementById('close-app-btn'),
            gameReset: document.getElementById('game-reset-btn'),
            guestLogin: document.getElementById('guest-login-btn'),
            showPrivacy: document.getElementById('btn-show-privacy'),
            showLicense: document.getElementById('btn-show-license'),
            privacyBack: document.getElementById('btn-privacy-back'),
            licenseBack: document.getElementById('btn-license-back'),
            themeReset: document.getElementById('btn-theme-reset')
        };
        this.mobileControls = {
            left: document.getElementById('ctrl-left'),
            right: document.getElementById('ctrl-right'),
            rotate: document.getElementById('ctrl-rotate'),
            down: document.getElementById('ctrl-down'),
            drop: document.getElementById('ctrl-hard-drop'),
            flip: document.getElementById('ctrl-flip'),
            pause: document.getElementById('ctrl-pause'),
            reset: document.getElementById('ctrl-reset')
        };
    }

    updateToggleStyles() {
        const soundActive = this.game.audio.enabled;
        const vibrateActive = this.game.vibrateEnabled;

        if (this.btns.toggleSound) {
            this.btns.toggleSound.style.background = soundActive ? '#4f46e5' : '#475569';
            this.btns.toggleSound.style.boxShadow = soundActive ? '0 4px 0 #312e81' : '0 4px 0 #1e293b';
            this.btns.toggleSound.innerText = soundActive ? 'ON' : 'OFF';
        }
        if (this.btns.toggleVibrate) {
            this.btns.toggleVibrate.style.background = vibrateActive ? '#4f46e5' : '#475569';
            this.btns.toggleVibrate.style.boxShadow = vibrateActive ? '0 4px 0 #312e81' : '0 4px 0 #1e293b';
            this.btns.toggleVibrate.innerText = vibrateActive ? 'ON' : 'OFF';
        }
    }

    showSettingsSub(sub) {
        const main = this.screens.settingsMain;
        const privacy = this.screens.settingsPrivacy;
        const license = this.screens.settingsLicense;
        if (main) main.style.display = sub === 'main' ? 'flex' : 'none';
        if (privacy) privacy.style.display = sub === 'privacy' ? 'flex' : 'none';
        if (license) license.style.display = sub === 'license' ? 'flex' : 'none';
    }

    initEvents() {
        // Global interaction to unlock audio
        const resumeAudio = () => this.game.audio.init();
        document.addEventListener('pointerdown', resumeAudio, { once: false });

        if (this.btns.exit) {
            this.btns.exit.onclick = () => {
                if (confirm(translations[currentLang].exitHomeConfirm)) {
                    this.game.exit();
                }
            };
        }
        if (this.btns.closeApp) {
            this.btns.closeApp.onclick = () => {
                if (confirm(translations[currentLang].exitAppConfirm)) {
                    // Try to exit fullscreen if active
                    if (document.fullscreenElement) {
                        const exitFS = document.exitFullscreen || document.mozCancelFullScreen || document.webkitExitFullscreen || document.msExitFullscreen;
                        if (exitFS) exitFS.call(document);
                    }

                    // Fallback sequence to return to 'Home'
                    // Return to main portal home
                    window.location.href = "../";
                }
            };
        }
        if (this.btns.gameReset) {
            this.btns.gameReset.onclick = () => {
                if (confirm(translations[currentLang].resetConfirm)) {
                    this.game.start();
                }
            };
        }

        const openSettings = () => {
            this.toggleOverlay('settings', true);
            this.showSettingsSub('main');
            this.updateToggleStyles();
        };

        if (this.btns.settings) {
            this.btns.settings.onclick = (e) => {
                if (e) e.preventDefault();
                openSettings();
            };
            this.btns.settings.addEventListener('pointerdown', (e) => {
                if (e) e.preventDefault();
                openSettings();
            });
        }
        if (this.btns.closeSettings) {
            this.btns.closeSettings.onclick = (e) => {
                if (e) e.preventDefault();
                this.toggleOverlay('settings', false);
            };
            this.btns.closeSettings.addEventListener('pointerdown', (e) => {
                if (e) e.preventDefault();
                this.toggleOverlay('settings', false);
            });
        }

        // Subcard navigation
        if (this.btns.showPrivacy) {
            this.btns.showPrivacy.onclick = (e) => {
                if (e) e.preventDefault();
                this.showSettingsSub('privacy');
            };
            this.btns.showPrivacy.addEventListener('pointerdown', (e) => {
                if (e) e.preventDefault();
                this.showSettingsSub('privacy');
            });
        }
        if (this.btns.showLicense) {
            this.btns.showLicense.onclick = (e) => {
                if (e) e.preventDefault();
                this.showSettingsSub('license');
            };
            this.btns.showLicense.addEventListener('pointerdown', (e) => {
                if (e) e.preventDefault();
                this.showSettingsSub('license');
            });
        }
        if (this.btns.privacyBack) {
            this.btns.privacyBack.onclick = (e) => {
                if (e) e.preventDefault();
                this.showSettingsSub('main');
            };
            this.btns.privacyBack.addEventListener('pointerdown', (e) => {
                if (e) e.preventDefault();
                this.showSettingsSub('main');
            });
        }
        if (this.btns.licenseBack) {
            this.btns.licenseBack.onclick = (e) => {
                if (e) e.preventDefault();
                this.showSettingsSub('main');
            };
            this.btns.licenseBack.addEventListener('pointerdown', (e) => {
                if (e) e.preventDefault();
                this.showSettingsSub('main');
            });
        }
        if (this.btns.themeReset) {
            const handleThemeReset = (e) => {
                if (e) e.preventDefault();
                const confirmMsg = translations[currentLang].themeResetConfirm || "Do you want to reset all unlocked theme stickers?";
                if (confirm(confirmMsg)) {
                    SafeStorage.setItem('fruitrabbit-unlocked-stickers', JSON.stringify(['rp01']));
                    alert(currentLang === 'ko' ? "테마 스티커가 초기화되었습니다." : "Theme stickers have been reset.");
                }
            };
            this.btns.themeReset.onclick = handleThemeReset;
            this.btns.themeReset.addEventListener('pointerdown', handleThemeReset);
        }

        if (this.btns.start) {
            this.btns.start.onclick = () => {
                const nameInput = document.getElementById('user-name');
                const name = (nameInput ? nameInput.value : "") || "Guest";
                SafeStorage.setItem('fruitrabbit-user', JSON.stringify({ name }));

                // [V57] Trigger Fullscreen on Game Start as requested
                if (typeof FullScreenManager !== 'undefined') {
                    FullScreenManager.toggle();
                }
                
                this.toggleOverlay('start', false);
                this.game.start();
            };
        }
        if (this.btns.restart) {
            this.btns.restart.onclick = () => {
                if (window.FullScreenManager) window.FullScreenManager.toggle();
                this.game.start();
            };
        }
        if (this.btns.resume) {
            this.btns.resume.onclick = () => this.game.togglePause();
        }

        // Mobile Controls Events - Using pointerdown for both PC and Mobile support
        const attachControl = (el, action) => {
            if (!el) return;
            el.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                action();
            });
        };

        attachControl(this.mobileControls.left, () => this.game.movePlayer(-1));
        attachControl(this.mobileControls.right, () => this.game.movePlayer(1));
        attachControl(this.mobileControls.rotate, () => this.game.rotatePlayer());
        attachControl(this.mobileControls.flip, () => this.game.flipPlayer());
        attachControl(this.mobileControls.down, () => this.game.dropPlayer());
        attachControl(this.mobileControls.drop, () => this.game.hardDrop());

        // Puzzle Slot Interaction
        [0, 1, 2].forEach(i => {
            const slot = document.getElementById(`p-slot-${i}`);
            if (slot) {
                slot.addEventListener('pointerdown', (e) => {
                    if (!this.game.puzzleMode) return;
                    // Simple interaction: Select then Place
                    if (this.game.selectedPieceIndex === i) {
                        this.game.selectedPieceIndex = -1;
                        slot.style.background = '';
                    } else {
                        this.game.selectedPieceIndex = i;
                        [0, 1, 2].forEach(j => document.getElementById(`p-slot-${j}`).style.background = '');
                        slot.style.background = 'rgba(255, 255, 255, 0.2)';
                    }
                });
            }
        });

        // Board Interaction for Puzzle Placement
        const canvas = document.getElementById('tetris-board');
        canvas.addEventListener('pointerdown', (e) => {
            if (this.game.puzzleMode && this.game.selectedPieceIndex !== -1) {
                const rect = canvas.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const gridX = Math.floor(x / this.game.renderer.gridSize);
                const gridY = Math.floor(y / this.game.renderer.gridSize);

                if (this.game.placePuzzlePiece(this.game.selectedPieceIndex, gridX - 1, gridY - 1)) {
                    document.getElementById(`p-slot-${this.game.selectedPieceIndex}`).style.background = '';
                    this.game.selectedPieceIndex = -1;
                }
            }
        });
        attachControl(this.mobileControls.reset, () => {
            if (confirm(translations[currentLang].resetConfirm)) this.game.start();
        });

        // Sound/Vibrate Toggles
        if (this.btns.toggleSound) {
            const handleSoundToggle = (e) => {
                if (e) e.preventDefault();
                this.game.audio.setEnabled(!this.game.audio.enabled);
                this.updateToggleStyles();
            };
            this.btns.toggleSound.onclick = handleSoundToggle;
            this.btns.toggleSound.addEventListener('pointerdown', handleSoundToggle);
        }

        if (this.btns.toggleVibrate) {
            const handleVibrateToggle = (e) => {
                if (e) e.preventDefault();
                this.game.vibrateEnabled = !this.game.vibrateEnabled;
                this.updateToggleStyles();
            };
            this.btns.toggleVibrate.onclick = handleVibrateToggle;
            this.btns.toggleVibrate.addEventListener('pointerdown', handleVibrateToggle);
        }

        window.onkeydown = (e) => {
            if (!this.game.isStarted || this.game.isGameOver) return;
            switch (e.code) {
                case 'ArrowLeft': this.game.movePlayer(-1); break;
                case 'ArrowRight': this.game.movePlayer(1); break;
                case 'ArrowUp': this.game.rotatePlayer(); break;
                case 'ArrowDown': this.game.dropPlayer(); break;
                case 'Space': this.game.hardDrop(); break;
                case 'Escape': this.game.togglePause(); break;
            }
        };

        // [V60] Reward Button Events
        const rewardClose = document.getElementById('reward-close-btn');
        if (rewardClose) {
            rewardClose.onclick = () => {
                this.toggleOverlay('reward', false);
                if (this.game) this.game.resume();
            };
        }
        const rewardPhoto = document.getElementById('reward-photo-btn');
        if (rewardPhoto) {
            rewardPhoto.onclick = () => {
                this.toggleOverlay('reward', false);
                if (window.photoZone) window.photoZone.open();
            };
        }
    }

    showReward(level) {
        // [V60] Reward Logic: Map level to a sticker in the pool
        const config = window.PHOTO_ZONE_CONFIG || { stickers: [] };
        if (config.stickers.length === 0) return;

        const stickerIndex = (level - 2) % config.stickers.length; // Level 2 gives first sticker
        const sticker = config.stickers[stickerIndex >= 0 ? stickerIndex : 0];
        if (!sticker) return;

        // [V61] Unlock Logic: Save to localStorage
        const unlockedData = SafeStorage.getItem('fruitrabbit-unlocked-stickers');
        let unlockedIds = [];
        try {
            unlockedIds = unlockedData ? JSON.parse(unlockedData) : ['rp01'];
        } catch (e) {
            unlockedIds = ['rp01'];
        }
        if (!unlockedIds.includes(sticker.id)) {
            unlockedIds.push(sticker.id);
            SafeStorage.setItem('fruitrabbit-unlocked-stickers', JSON.stringify(unlockedIds));
        }

        const img = document.getElementById('reward-sticker-img');
        const name = document.getElementById('reward-sticker-name');
        
        if (img) img.src = (config.basePath || 'assets/') + sticker.file;
        if (name) name.textContent = sticker.name;

        this.toggleOverlay('reward', true);
        if (this.game) this.game.pause();
    }

    toggleOverlay(name, show) {
        const overlay = this.screens[name];
        if (overlay) {
            if (show) {
                overlay.classList.add('active');
                overlay.classList.remove('hidden');
                overlay.style.display = 'flex'; // Force show
            } else {
                overlay.classList.remove('active');
                overlay.classList.add('hidden');
                overlay.style.display = 'none';
            }
        }

        // Auto-manage game screen visibility
        if (name === 'start') {
            const game = this.screens['game'];
            if (game) {
                if (show) game.classList.remove('active');
                else game.classList.add('active');
            }
        } else if (name === 'game') {
            const start = this.screens['start'];
            if (start) {
                if (show) start.classList.remove('active');
                else start.classList.add('active');
            }
        }

        updateControlsVisibility(this);
    }

    updateStats(data) {
        this.stats.score.innerText = data.score;
        this.stats.lines.innerText = data.lines;
        this.stats.level.innerText = data.level;
        this.stats.stage.innerText = (data.level / 5 | 0) + 1;
    }

    showGameOver(finalScore) {
        this.stats.finalScore.innerText = finalScore;
        this.toggleOverlay('gameOver', true);
    }

    showStageIntro(num) {
        const overlay = document.getElementById('stage-intro');
        if (!overlay) return;
        const card = overlay.querySelector('.stage-card');
        const numText = document.getElementById('stage-num-intro');
        const titleText = document.getElementById('stage-title-intro');
        const descText = document.getElementById('stage-desc-intro');

        const configs = translations[currentLang].stageIntro;
        const cfg = configs[num] || configs.default;

        if (numText) numText.innerText = num;
        if (titleText) titleText.innerText = cfg.title;
        if (descText) descText.innerText = cfg.desc;

        if (cfg.gold && card) card.classList.add('gold');
        else if (card) card.classList.remove('gold');

        overlay.classList.remove('hidden');
        setTimeout(() => overlay.classList.add('hidden'), 500);
    }


    togglePuzzleUI(show) {
        const tray = document.getElementById('puzzle-tray');
        const controls = document.getElementById('mobile-controls');
        if (show) {
            if (tray) tray.classList.remove('hidden');
            if (controls) controls.classList.add('hidden');
        } else {
            if (tray) tray.classList.add('hidden');
            if (controls) controls.classList.remove('hidden');
        }
    }
}

// v1.3 Support: Global Toggle for Controls
function updateControlsVisibility(ui) {
    const c = document.getElementById('mobile-controls');
    if (!c) return;

    // Improved logic: start screen is now a main screen sibling
    const isStartActive = ui.screens.start && ui.screens.start.classList.contains('active');
    const isModalActive = isStartActive ||
        (ui.screens.login && ui.screens.login.classList.contains('active')) ||
        (ui.screens.gameOver && ui.screens.gameOver.classList.contains('active')) ||
        (ui.screens.pause && ui.screens.pause.classList.contains('active'));

    if (isModalActive) {
        c.style.display = 'none'; // Stronger than .hidden if CSS is unreliable
        c.classList.add('hidden');
    } else {
        c.style.display = 'flex';
        c.classList.remove('hidden');
    }
}

// --- Main Init ---
window.addEventListener('load', () => {
    const canvas = document.getElementById('tetris-board');
    const nextCanvas = document.getElementById('next-board');
    const nextCtx = nextCanvas ? nextCanvas.getContext('2d') : null;
    const renderer = new Renderer(canvas.getContext('2d'), nextCtx);
    const audio = new AudioManager();
    const ui = new UIController(null);
    const game = new GameEngine(renderer, audio, ui);
    window.game = game;
    ui.game = game;
    
    // [V54] Performance & Mobile Fix
    canvas.style.touchAction = 'none';
    const controls = document.getElementById('mobile-controls');
    if (controls) controls.style.touchAction = 'none';

    // Initialize Photo Zone for Tetris
    if (typeof PhotoZoneManager !== 'undefined') {
        window.photoZone = new PhotoZoneManager(game);
        // Standardize global pause/resume for PhotoZone audio silence
        window.pauseGame = () => {
            if (game) {
                game.isPaused = true;
                if (game.audio) game.audio.setEnabled(false);
            }
        };
        window.resumeGame = () => {
            if (game) {
                game.isPaused = false;
                if (game.audio) game.audio.setEnabled(true);
            }
        };
    }

    function handleResize() {
        const appContainer = document.querySelector('.app-container');
        const boardContainer = document.querySelector('.game-board-container');
        if (!appContainer || !boardContainer) return;

        // Force scroll reset (Fixes Android Shifting)
        window.scrollTo(0, 0);

        // --- ANDROID SPECIAL HEIGHT CALCULATION ---
        const header = document.querySelector('.game-header');
        const hud = document.querySelector('.game-top-hud');

        const headerH = header ? header.offsetHeight : 0;
        const hudH = hud ? hud.offsetHeight : 0;

        const totalW = (window.visualViewport ? window.visualViewport.width : window.innerWidth) || window.innerWidth || 500;
        const totalH = (window.visualViewport ? window.visualViewport.height : window.innerHeight) || window.innerHeight || 800;

        const availableWidth = totalW;
        // Tightened: Use - 65 to avoid overlap with bottom system icons and keep controls accessible
        // Reduced offset from 85 to 50 to avoid overlap with controls
        // v40.30: No-Gap Layout calculation
        // Subtract header, hud, and mobile controls (85px) to get exact board height
        const availableHeight = totalH - headerH - hudH - 70; // Precise control height

        const gridSize = Math.floor(Math.min(availableWidth / COLS, availableHeight / ROWS));

        canvas.width = COLS * gridSize;
        canvas.height = ROWS * gridSize;
        canvas.style.width = (COLS * gridSize) + 'px';
        canvas.style.height = (ROWS * gridSize) + 'px';

        renderer.setGridSize(gridSize);

        if (nextCanvas && nextCanvas.parentElement) {
            const nextRect = nextCanvas.parentElement.getBoundingClientRect();
            nextCanvas.width = nextRect.width;
            nextCanvas.height = nextRect.height;
        }

        if (game.isStarted) {
            renderer.drawBoard(game.board, game.player, game.getGhostY());
        }
    }

    window.addEventListener('resize', handleResize);
    window.addEventListener('load', handleResize);
    window.addEventListener('focus', handleResize);
    window.addEventListener('pageshow', handleResize);
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', handleResize);
        window.visualViewport.addEventListener('scroll', handleResize);
    }

    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
            handleResize();
            let count = 0;
            const settle = setInterval(() => {
                handleResize();
                if (++count > 5) clearInterval(settle);
            }, 200);
        }
    });

    updateUIStrings();
    setTimeout(handleResize, 100);
});














