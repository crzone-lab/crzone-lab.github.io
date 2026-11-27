/**
 * Zhubiyang Stack - Core Game Engine (v2.3.0)
 * Refactored for modularity and performance.
 */

class ZhubiyangGame {
    startGame() {
        this.initAudio();
        this.updateBackground(1);
        this.lives = 5;
        this.score = 0;
        this.fruitsCaught = 0; // [V2.5.1] 과일 개수 카운터 추가
        this.stage = 1;
        this.isGameOver = false;
        this.isPaused = false;
        this.targets = [];
        this.stack = [];
        this.debris = [];
        this.pX = 50; this.targetPX = 50;
        this.playerVelocity = 0;
        this.lockPose = false; // [V2.5.5] 포즈 잠금 초기화
        this.wobbleIntensity = 0;
        this.windForce = 0;

        this.dom.score.innerText = '0';
        this.dom.stage.innerText = '1';
        if (this.dom.fruitCount) this.dom.fruitCount.innerText = '0/25';
        this.dom.gameOver.style.display = 'none';
        this.updateLivesUI();
        this.updatePlayerPose();

        // Reveal game elements
        if (this.dom.loginScreen) this.dom.loginScreen.style.display = 'none';
        else document.getElementById('login-screen').style.display = 'none';
        
        const ui = document.getElementById('ui-panel');
        if (ui) ui.style.display = 'flex';
        
        this.dom.bgPattern.style.display = 'block';
        this.dom.player.style.display = 'block';
        const tc = document.getElementById('touch-controls');
        if (tc) tc.style.display = 'block';

        this.spawn();
    }

    resetGame() {
        if (this.spawnTimer) {
            clearTimeout(this.spawnTimer);
            this.spawnTimer = null;
        }

        // Remove all fruits, notices, combo texts, and wind streaks from DOM
        const elList = document.querySelectorAll('.fruit, .notice-oval, .combo-text, .wind-streak');
        elList.forEach(el => el.remove());

        // Clear states
        this.lives = 5;
        this.score = 0;
        this.fruitsCaught = 0;
        this.stage = 1;
        this.isGameOver = false;
        this.isPaused = false;
        this.isMagnetActive = false;
        this.isStageClearTransition = false;
        this.isGameOverTransition = false;
        this.lockPose = false;
        
        this.targets = [];
        this.stack = [];
        this.debris = [];
        
        this.pX = 50; 
        this.targetPX = 50;
        this.playerVelocity = 0;
        this.wobbleIntensity = 0;
        this.windForce = 0;

        // Reset UI text & structures
        this.dom.score.innerText = '0';
        this.dom.stage.innerText = '1';
        if (this.dom.fruitCount) this.dom.fruitCount.innerText = '0/25';
        this.dom.gameOver.style.display = 'none';
        if (this.dom.scOverlay) this.dom.scOverlay.style.display = 'none';
        
        this.updateLivesUI();
        this.updateBackground(1);
        this.updatePlayerPose();

        // Ensure visibility of game patterns & components
        this.dom.bgPattern.style.display = 'block';
        this.dom.player.style.display = 'block';
        this.dom.player.style.left = '50%';
        const tc = document.getElementById('touch-controls');
        if (tc) tc.style.display = 'block';

        this.spawn();
    }

    unlockSticker(stickerId) {
        let unlocked = JSON.parse(localStorage.getItem('zhubiyang_unlocked_stickers')) || ['zhbi-01'];
        if (!unlocked.includes(stickerId)) {
            unlocked.push(stickerId);
            localStorage.setItem('zhubiyang_unlocked_stickers', JSON.stringify(unlocked));
        }
    }

    constructor() {
        // --- DOM Elements ---
        this.dom = {
            canvas: document.getElementById('game-canvas'),
            player: document.getElementById('zhubiyang'),
            playerImg: document.getElementById('player-img'),
            score: document.getElementById('score'),
            best: document.getElementById('best-score'),
            stage: document.getElementById('stage'),
            lives: document.getElementById('heart-container'),
            gameOver: document.getElementById('game-over'),
            finalScore: document.getElementById('final-score'),
            bgPattern: document.getElementById('bg-pattern'),
            scOverlay: document.getElementById('stage-clear-overlay'),
            scTitle: document.getElementById('sc-title'),
            scMessage: document.getElementById('sc-message'),
            scSticker: document.getElementById('sc-sticker-img'),
            speechBubble: document.getElementById('speech-bubble'),
            settingsModal: document.getElementById('settings-modal'),
            soundToggle: document.getElementById('sound-toggle'),
            vibrateToggle: document.getElementById('vibrate-toggle'),
            fruitCount: document.getElementById('fruit-count'),
            startBtn: document.getElementById('zh-start-btn'),
            photoBtn: document.getElementById('zh-photo-btn'),
            headerPhotoBtn: document.getElementById('zh-header-photo-btn')
        };
        
        // --- 11.0.8: Explicit Start/Photo Listeners ---
        if (this.dom.startBtn) this.dom.startBtn.onclick = () => this.startGame();
        const openPZ = () => { if(window.photoZone) window.photoZone.open(); };
        if (this.dom.photoBtn) this.dom.photoBtn.onclick = openPZ;
        if (this.dom.headerPhotoBtn) this.dom.headerPhotoBtn.onclick = openPZ;

        // --- Game State ---
        this.score = 0;
        this.lives = 3;
        this.stage = 1;
        this.isGameOver = false;
        this.isPaused = false;
        this.isMagnetActive = false;
        this.isStageClearTransition = false;
        this.isGameOverTransition = false;
        this.best = parseInt(localStorage.getItem('zhubiyang_best')) || 0;

        // --- Physics & Control ---
        this.pX = 50;
        this.targetPX = 50;
        this.playerVelocity = 0;
        this.lastPX = 50;
        this.wobbleIntensity = 0;
        this.windForce = 0;
        this.comboCount = 0;
        this.lastCatchTime = 0;

        // --- Audio Context ---
        this.audioCtx = null;
        this.windAudio = null;
        this.soundOn = localStorage.getItem('zhubiyang_sound') !== 'false';
        this.vibrateOn = localStorage.getItem('zhubiyang_vibrate') !== 'false';

        // --- Object Pools ---
        this.targets = [];
        this.stack = [];
        this.debris = [];

        // --- Constants & Data ---
        this.fruitLibrary = [
            '🍎', '🍓', '🍑', '🍒', '💖', '🍊', '🍋', '🍌', '🍍', '🥭',
            '🍏', '🍐', '🍇', '🫐', '🍈', '🍉', '🥝', '🥥', '🍅', '🍆',
            '🥑', '🥦', '🥕', '🌽', '🌶️', '🥔', '🍠', '🥐', '🍞', '🥖',
            '🥨', '🧀', '🥚', '🍳', '🥞', '🥓', '🥩', '🍗', '🍖', '🌭',
            '🍔', '🍟', '🍕', '🥪', '🌮', '🌯', '🥗', '🥘', '🍝', '🍜',
            '🍲', '🍛', '🍣', '🍱', '🥟', '🍤', '🍙', '🍚', '🍘', '🍥',
            '🥠', '🍦', '🍧', '🍨', '🍩', '🍪', '🎂', '🍰', '🧁', '🥧',
            '🍫', '🍬', '🍭', '🍮', '🍯'
        ];
        this.currentPool = ['🍎', '🍓', '🍑', '🍒', '💖'];
        this.bgStyles = [
            { color: '#ffeef2', pattern: 'radial-gradient(#ff6b81 1px, transparent 1px)', size: '20px 20px' },
            { color: '#eefaff', pattern: 'linear-gradient(45deg, #74b9ff 1px, transparent 1px), linear-gradient(-45deg, #74b9ff 1px, transparent 1px)', size: '30px 30px' },
            { color: '#f0fff4', pattern: 'linear-gradient(0deg, #55efc4 1px, transparent 1px)', size: '100% 40px' },
            { color: '#fff9db', pattern: 'radial-gradient(circle, #fab005 10%, transparent 10%)', size: '40px 40px' },
            { color: '#f8f0ff', pattern: 'linear-gradient(45deg, #a29bfe 1px, transparent 0)', size: '15px 15px' },
            { color: '#fff0f6', pattern: 'radial-gradient(circle at 0 0, rgba(255,107,129,0.1) 15%, transparent 15%), radial-gradient(circle at 100% 100%, rgba(255,107,129,0.1) 15%, transparent 15%)', size: '50px 50px' }
        ];
        this.fruitInfo = {
            '🍎': { name: '사과', info: '식이섬유가 풍부해요\n장 건강에 최고!' },
            '🍓': { name: '딸기', info: '비타민C의 여왕\n피로 회복을 도와요' },
            '🍑': { name: '복숭아', info: '피부 미용에 굿!\n니코틴 해독 효과도' },
            '🍒': { name: '체리', info: '항산화 성분 안토시아닌\n불면증 예방에 좋아요' },
            '💖': { name: '하트', info: '쥬비양의 사랑!\n행복 수치가 올라가요' },
            '🍊': { name: '귤', info: '감기 예방에 탁월!\n비타민이 가득해요' },
            '🍋': { name: '레몬', info: '피로를 날려버려요\n디톡스 효과 만점!' },
            '🍌': { name: '바나나', info: '운동 전 에너지 보충\n칼륨이 풍부해요' },
            '🍍': { name: '파인애플', info: '단백질 분해 효소\n소화를 도와줘요' },
            '🥭': { name: '망고', info: '비타민A의 보물창고\n눈 건강에 좋아요' },
            '🍏': { name: '풋사과', info: '폴리페놀이 풍부해요\n다이어트에 도움!' },
            '🍐': { name: '배', info: '기관지에 좋아요\n숙취 해소에도 최고!' },
            '🍇': { name: '포도', info: '구연산이 가득!\n피로 회복에 탁월해요' },
            '🫐': { name: '블루베리', info: '눈 건강에 좋은 안토시아닌\n슈퍼 푸드예요!' },
            '🍈': { name: '멜론', info: '칼륨이 풍부해요\n나트륨 배출에 도움!' },
            '🍉': { name: '수박', info: '수분 함량 90% 이상\n체온 조절에 굿!' },
            '🥝': { name: '키위', info: '비타민C가 사과의 3배\n소화 효소가 가득!' },
            '🥥': { name: '코코넛', info: '천연 전해질 음료\n피부 미용에 좋아요' },
            '🍅': { name: '토마토', info: '항암 효과 리코펜\n익혀 먹으면 더 좋아요' },
            '🍆': { name: '가지', info: '나트륨 배출과 부기 제거\n보라색 에너지가 듬뿍!' },
            '🥑': { name: '아보카도', info: '지방산이 풍부한 숲의 버터\n두뇌 회전에 좋아요' },
            '🥦': { name: '브로콜리', info: '설포라판 성분 함유\n면역력을 키워줘요' },
            '🥕': { name: '당근', info: '눈 건강에 좋은 베타카로틴\n피부도 매끈해져요' },
            '🌽': { name: '옥수수', info: '식이섬유의 보물창고\n톡톡 터지는 식감!' },
            '🌶️': { name: '고추', info: '비타민C가 생각보다 많아요\n스트레스 해소에 굿!' },
            '🥔': { name: '감자', info: '비타민C와 칼륨이 풍부\n땅속의 사과예요' },
            '🍠': { name: '고구마', info: '베타카로틴과 식이섬유\n든든한 다이어트 식품!' },
            '🥐': { name: '크루아상', info: '겹겹이 쌓인 고소한 버터 풍미\n커피와 찰떡궁합!' },
            '🍞': { name: '식빵', info: '매일 먹어도 질리지 않는 맛\n탄수화물 충전 완료!' },
            '🥖': { name: '바게트', info: '겉은 바삭 속은 촉촉\n씹을수록 고소해요' },
            '🥨': { name: '프레첼', info: '짭짤한 소금이 매력적\n맥주 안주로도 인기!' },
            '🧀': { name: '치즈', info: '칼륨이 우유보다 듬뿍\n뼈 건강을 챙겨요' },
            '🥚': { name: '계란', info: '완전식품의 대명사\n단백질 보충에 최고!' },
            '🍳': { name: '계란후라이', info: '집밥의 단골 손님\n언제 먹어도 맛있어요' },
            '🥞': { name: '팬케이크', info: '달콤한 시럽과 함께\n브런치로 딱이에요' },
            '🥓': { name: '베이컨', info: '짭짤한 풍미 폭발\n바삭하게 구우면 굿!' },
            '🥩': { name: '스테이크', info: '육즙 가득 풍부한 단백질\n최고의 영양 보충제!' },
            '🍗': { name: '치킨', info: '국민 간식 No.1\n단백질이 가득해요' },
            '🍖': { name: '고기', info: '체력을 키워주는 필수 영양소\n기운이 불끈 솟아요' },
            '🌭': { name: '핫도그', info: '간편하게 먹는 영양 간식\n케첩과 머스터드는 필수!' },
            '🍔': { name: '햄버거', info: '탄단지가 어우러진 한끼\n든든하게 채워줘요' },
            '🍟': { name: '감자튀김', info: '멈출 수 없는 바삭함\n나도 모르게 손이 가요' },
            '🍕': { name: '피자', info: '다양한 토핑의 조화\n파티에 빠질 수 없죠' },
            '🥪': { name: '샌드위치', info: '신선한 야채가 가득\n상큼한 한끼 식사' },
            '🌮': { name: '타코', info: '멕시코의 매콤한 매력\n이색적인 맛의 조화' },
            '🌯': { name: '부리토', info: '말아 먹는 든든함\n속이 꽉 찬 영양식' },
            '🥗': { name: '샐러드', info: '비타민과 신선함의 결정체\n몸이 가벼워지는 느낌!' },
            '🥘': { name: '찌개', info: '보글보글 따스한 위로\n한국인의 소울 푸드' },
            '🍝': { name: '파스타', info: '이탈리안의 감성\n다양한 소스로 즐겨요' },
            '🍜': { name: '국수', info: '후루룩 넘어가는 재미\n따뜻한 국물이 최고!' },
            '🍲': { name: '전골', info: '함께 먹으면 더 맛있는\n영양 가득 보양식' },
            '🍛': { name: '카레', info: '강황 성분이 가득\n치매 예방과 항염 효과!' },
            '🍣': { name: '초밥', info: '신선한 해산물의 정수\n깔끔한 맛이 일품!' },
            '🍱': { name: '도시락', info: '정성이 가득 담긴 한끼\n밖에서 먹으면 더 꿀맛!' },
            '🥟': { name: '만두', info: '속이 꽉 찬 영양 덩어리\n한 입의 행복이에요' },
            '🍤': { name: '새우튀김', info: '고소함의 끝판왕\n겉바속촉의 정석!' },
            '🍙': { name: '주먹밥', info: '어디서나 간편하게\n엄마의 정성이 담긴 맛' },
            '🍚': { name: '밥', info: '한국인은 밥심!\n최고의 탄수화물 에너지' },
            '🍘': { name: '쌀과자', info: '심심할 때 한 봉지\n바삭하고 고소해요' },
            '🍥': { name: '나루토마키', info: '라멘 위의 귀여운 포인트\n보는 맛도 즐거워요' },
            '🥠': { name: '포춘쿠키', info: '오늘의 운세는 무엇일까요?\n궁금함을 씹어봐요' },
            '🍦': { name: '소프트콘', info: '입안에서 사르르\n기분까지 시원해져요' },
            '🍧': { name: '빙수', info: '여름철 최고의 별미\n머리까지 쨍한 시원함!' },
            '🍨': { name: '아이스크림', info: '달콤함의 절정\n피곤할 때 최고의 보약' },
            '🍩': { name: '도넛', info: '동글동글 귀여운 모양\n당 충전에 으뜸이에요' },
            '🍪': { name: '쿠키', info: '바삭하고 달콤한 유혹\n우유와 함께 드세요' },
            '🎂': { name: '케이크', info: '특별한 날을 빛내주는\n달콤한 마법의 디저트' },
            '🍰': { name: '조각케이크', info: '나를 위한 작은 선물\n한 입의 여유를 가져요' },
            '🧁': { name: '컵케이크', info: '귀엽고 사랑스러운 모양\n먹기 아까울 정도예요' },
            '🥧': { name: '파이', info: '바삭한 껍질 속 풍부한 맛\n고소함이 입안 가득!' },
            '🍫': { name: '초콜릿', info: '엔도르핀을 생성하는\n사랑의 묘약이에요' },
            '🍬': { name: '사탕', info: '알록달록 달콤한 기분\n입안의 작은 행복' },
            '🍭': { name: '롤리팝', info: '막대 사탕의 즐거움\n오랫동안 달콤하게!' },
            '🍮': { name: '푸딩', info: '탱글탱글한 식감\n부드럽게 넘어가는 달콤함' },
            '🍯': { name: '꿀', info: '천연 자양강장제\n면역력 강화에 최고!' },
        };
        this.stageMessages = [
            "고생했어! 넌 정말 최고야!", "와우! 실력이 대단한데? 👍", "그래, 그래서 내가 너를 좋아해! 🥰",
            "대단한걸? 다음 단계도 가보자!", "쥬비양보다 과일을 더 잘 쌓네!", "완벽한 균형이었어! 👏",
            "너의 집중력은 정말 놀라워!", "오늘 컨디션 최고인걸? ✨", "포기하지 않는 모습이 멋져!",
            "벌써 다음 단계라니, 천재 아냐?", "과일들이 너를 정말 좋아하는 것 같아!",
            "조금 더 힘을 내보자, 거이 다 왔어!", "깜짝 놀랐어! 너의 균형 감각! 👑"
        ];

        this.init();
    }

    init() {
        if (!this.dom.best) this.dom.best = document.getElementById('best-score');
        if (this.dom.best) this.dom.best.innerText = this.best;
        this.dom.soundToggle.checked = this.soundOn;
        this.dom.vibrateToggle.checked = this.vibrateOn;

        // --- Global Event Listeners (Controls) ---
        window.addEventListener('mousemove', (e) => this.handleMove(e));
        window.addEventListener('touchmove', (e) => {
            this.handleMove(e);
            if (!e.target.closest('.sticker-list')) e.preventDefault();
        }, { passive: false });
        window.addEventListener('keydown', (e) => this.handleKeyDown(e));

        // Start Loop but it will only process logic if not isPaused && !isGameOver
        this.isPaused = true; // Initial state is paused until startGame()
        this.loop();
    }

    // --- Audio Logic ---
    initAudio() {
        if (!this.audioCtx) {
            this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.audioCtx.state === 'suspended') {
            this.audioCtx.resume();
        }
    }

    playSound(freq, type, duration, vol, endFreq) {
        if (!this.audioCtx || !this.soundOn) return;
        try {
            const osc = this.audioCtx.createOscillator();
            const gain = this.audioCtx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
            if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, this.audioCtx.currentTime + duration);
            gain.gain.setValueAtTime(vol, this.audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + duration);
            osc.connect(gain);
            gain.connect(this.audioCtx.destination);
            osc.start();
            osc.stop(this.audioCtx.currentTime + duration);
        } catch (e) { }
    }

    playNoise(duration, vol) {
        if (!this.audioCtx || !this.soundOn) return;
        const bufferSize = this.audioCtx.sampleRate * duration;
        const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = this.audioCtx.createBufferSource();
        noise.buffer = buffer;
        const gain = this.audioCtx.createGain();
        gain.gain.setValueAtTime(vol, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.audioCtx.currentTime + duration);
        noise.connect(gain);
        gain.connect(this.audioCtx.destination);
        noise.start();
    }

    playCatchSound() { this.playSound(600, 'sine', 0.1, 0.2); }
    playFanfareSound() {
        if (!this.audioCtx || !this.soundOn) return;
        const notes = [523.25, 659.25, 783.99, 1046.50];
        notes.forEach((freq, i) => setTimeout(() => this.playSound(freq, 'square', 0.2, 0.1), i * 150));
    }
    playCrashSound() {
        this.playSound(150, 'sine', 0.5, 0.5, 40);
        this.playSound(300, 'square', 0.3, 0.2);
        this.playNoise(0.6, 0.3);
    }
    playFruitBounceSound() { this.playSound(200 + Math.random() * 300, 'sine', 0.2, 0.1, 100); }
    playSlideSound(vol) { if (this.audioCtx && this.soundOn) this.playSound(100 + Math.abs(this.playerVelocity) * 200, 'triangle', 0.1, vol * 0.1); }

    toggleWindSound(active) {
        if (!this.audioCtx || !this.soundOn) return;
        if (active && !this.windAudio) {
            const bufferSize = this.audioCtx.sampleRate * 2;
            const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
            const noise = this.audioCtx.createBufferSource();
            noise.buffer = buffer;
            noise.loop = true;
            const filter = this.audioCtx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(400, this.audioCtx.currentTime);
            const gain = this.audioCtx.createGain();
            gain.gain.setValueAtTime(0, this.audioCtx.currentTime);
            gain.gain.linearRampToValueAtTime(0.04, this.audioCtx.currentTime + 1);
            noise.connect(filter); filter.connect(gain); gain.connect(this.audioCtx.destination);
            noise.start();
            this.windAudio = { source: noise, gain: gain };
        } else if (!active && this.windAudio) {
            this.windAudio.gain.linearRampToValueAtTime(0, this.audioCtx.currentTime + 1);
            setTimeout(() => {
                if (this.windAudio) {
                    try { this.windAudio.source.stop(); } catch (e) { }
                    this.windAudio = null;
                }
            }, 1100);
        }
    }

    // --- Game Logic ---

    pauseGame() {
        this.isPaused = true;
        this.toggleWindSound(false);
    }

    resumeGame() {
        if (this.isPaused) {
            this.isPaused = false;
            if (!this.isGameOver && !this.isStageClearTransition) {
                this.spawn();
            }
        }
    }

    spawn() {
        if (this.isGameOver || this.isStageClearTransition || this.isPaused) return; // [V2.5.6] 연출 중 생성 차단

        // Random Events: Probability increases with stage
        const eventChance = 0.02 + (this.stage * 0.005);
        if (this.score > 20 && Math.random() < eventChance && !this.isMagnetActive) {
            if (Math.random() > 0.5) this.triggerGiantWatermelon();
            else this.triggerFruitRain();
            if (this.spawnTimer) clearTimeout(this.spawnTimer);
            this.spawnTimer = setTimeout(() => this.spawn(), 5000);
            return;
        }

        const el = document.createElement('div');
        el.className = 'fruit';
        let emoji = this.currentPool[Math.floor(Math.random() * this.currentPool.length)];
        let isDouble = Math.random() < 0.15;
        let isSpeed = Math.random() < 0.04;
        let isBomb = (this.stage >= 2 && Math.random() < 0.07);

        if (isBomb) emoji = '💣';
        else if (isSpeed) { emoji = '⚡'; el.classList.add('speed-fruit'); }
        el.innerText = emoji;

        if (isDouble && !isSpeed && !isBomb) {
            const b = document.createElement('div'); b.className = 'double-badge'; b.innerText = '더블점수';
            el.appendChild(b);
        }

        const startX = Math.random() * 75 + 10;
        el.style.left = startX + '%'; el.style.top = '-50px';
        this.dom.canvas.appendChild(el);

        const patterns = ['straight', 'zigzag', 'sin', 'sweep'];
        let pType = (isSpeed || this.stage === 1) ? 'straight' : patterns[Math.floor(Math.random() * patterns.length)];

        this.targets.push({
            el, y: -50, x: startX, baseX: startX, vy: 0, active: true, pattern: pType,
            phase: Math.random() * Math.PI * 2, freq: 0.02 + Math.random() * 0.03, amp: 5 + Math.random() * 5,
            isDouble: isDouble && !isSpeed && !isBomb, isSpeed, isBomb
        });

        const rate = Math.max(600, 1800 - (this.score * 60));
        if (this.spawnTimer) clearTimeout(this.spawnTimer);
        this.spawnTimer = setTimeout(() => this.spawn(), this.isMagnetActive ? 300 : rate);
    }

    loop() {
        this.updateDebris(); // [V2.5.10] 일시정지 중에도 폭죽은 움직여야 함

        if (this.isPaused) { requestAnimationFrame(() => this.loop()); return; }

        if (!this.isGameOver) {
            this.handleWind();
            this.handlePhysics();
            this.updateTargets();
            this.updatePlayerPose(); 
            this.handleStackStability();
        } else {
            this.handleGameOverAnimation();
        }

        requestAnimationFrame(() => this.loop());
    }

    updateDebris() {
        if (this.debris.length === 0) return;
        const vh = (window.visualViewport ? window.visualViewport.height : window.innerHeight);
        for (let i = this.debris.length - 1; i >= 0; i--) {
            const f = this.debris[i];
            if (f.curY < vh + 50) {
                f.vdy += 0.5; f.curX += f.vdx; f.curY += f.vdy;
                f.rotation = (f.rotation || 0) + (f.vdx * 0.5);
                // 최적화: translate3d를 사용하여 GPU 가속 활용
                f.el.style.transform = `translate3d(${f.curX}px, ${f.curY}px, 0) rotate(${f.rotation}deg)`;
            } else {
                if (f.el.parentElement) f.el.remove();
                this.debris.splice(i, 1);
            }
        }
    }

    handleWind() {
        if (this.stage >= 4 && !this.isStageClearTransition) {
            const windTime = Date.now() * 0.0008;
            this.windForce = Math.sin(windTime) * 0.25;
            this.dom.canvas.classList.add('windy');
            this.toggleWindSound(true);
            if (Math.random() < 0.08) this.createWindStreak();
        } else {
            this.windForce = 0;
            this.dom.canvas.classList.remove('windy');
            this.toggleWindSound(false);
        }
    }

    handlePhysics() {
        if (this.stage >= 6) {
            const friction = 0.94, acceleration = 0.08;
            this.playerVelocity += (this.targetPX - this.pX) * acceleration;
            this.playerVelocity *= friction;
            this.pX += this.playerVelocity;
            if (this.pX < 10) { this.pX = 10; this.playerVelocity *= -0.5; }
            if (this.pX > 90) { this.pX = 90; this.playerVelocity *= -0.5; }
            this.dom.player.style.left = this.pX + '%';
            if (Math.abs(this.playerVelocity) > 0.2) this.playSlideSound(Math.abs(this.playerVelocity));
        }
    }

    updateTargets() {
        this.targets = this.targets.filter(f => f.active || f.y < (window.visualViewport ? window.visualViewport.height : window.innerHeight));
        this.targets.forEach(f => {
            if (!f.active) return;
            f.y += f.isGiant ? 4 : (3.5 + (this.stage * 0.5) + (this.score % 10 * 0.1));
            f.el.style.top = f.y + 'px';

            if (!f.isGiant) {
                if (this.isMagnetActive) f.x += (this.pX - f.x) * 0.12;
                else {
                    if (f.pattern === 'zigzag') f.x = f.baseX + Math.sin(f.y * f.freq) * f.amp;
                    else if (f.pattern === 'sin') f.x = f.baseX + Math.sin(f.y * 0.01 + f.phase) * (f.amp * 1.5);
                    else if (f.pattern === 'sweep') f.x = f.baseX + Math.sin(f.y * 0.005) * 40;
                    f.x += this.windForce; f.baseX += this.windForce * 0.5;
                }
                f.x = Math.max(10, Math.min(90, f.x));
                f.el.style.left = f.x + '%';
            }

            // Collision check
            const pRect = this.dom.player.getBoundingClientRect();
            const pImgRect = this.dom.playerImg.getBoundingClientRect(); // [V2.5.15] 정교한 충격 판정을 위해 본체 위치 사용
            const fRect = f.el.getBoundingClientRect();
            
            // catchY: 과일이 잡히는 높이 (스택의 꼭대기)
            const catchY = pRect.top - (this.stack.length * 18); // [V2.5.15] 18px 간격 유지

            // isHorizontalOverlap: 플레이어 본체와의 수평 겹침 (기본)
            // [V2.5.15] 거대 과일이나 폭탄은 캐릭터의 중심부(70%) 정도에 맞아야만 충돌로 간주
            const bodyCenterX = pImgRect.left + pImgRect.width / 2;
            const bodyHitWidth = pImgRect.width * 0.7; 
            const isBodyOverlap = fRect.left < (bodyCenterX + bodyHitWidth/2) && fRect.right > (bodyCenterX - bodyHitWidth/2);
            
            // 일반 과일 판정을 위한 넓은 판정 (캐릭터 전체 + 약간의 여유)
            const isCatchOverlap = fRect.left < pRect.right && fRect.right > pRect.left;

            if (f.isGiant && fRect.bottom >= catchY && isBodyOverlap) {
                f.active = false; 
                this.collapseStack(true); 
                if (f.el.parentElement) f.el.remove();
                
                // [V2.5.4] 거대 과일 충격 리액션 (zh01)
                this.dom.playerImg.src = 'zh01.gif';
                this.lockPose = true; 
                setTimeout(() => { this.lockPose = false; if (!this.isGameOver) this.updatePlayerPose(); }, 800);
                return;
            }

            // [V2.5.15] 폭탄은 몸체에 맞아야만 터지도록 상향, 일반 과일은 기존처럼 스택 전체 판정
            const isFinalOverlap = f.isBomb ? isBodyOverlap : isCatchOverlap;
            if (fRect.bottom >= catchY && isFinalOverlap) {
                this.catchFruit(f);
            } else if (f.y > (window.visualViewport ? window.visualViewport.height : window.innerHeight)) {
                f.active = false;
                // v2.4.17: If fruit is giant or is a watermelon (🍉), don't subtract life
                if (!f.isGiant && f.el.innerText !== '🍉') {
                    this.lives--; this.updateLivesUI();
                    if (this.lives <= 0) this.endGame();
                    else { this.playCrashSound(); this.vibrate(50); }
                }
                if (f.el.parentElement) f.el.remove();
            }
        });
    }

    catchFruit(f) {
        if (this.isStageClearTransition || this.isGameOver || f.isCaught) return; // [V2.5.6] 이미 클리어 중이면 포획 금지
        f.active = false;
        f.isCaught = true; 
        if (f.isBomb) {
            this.comboCount = 0; this.lives--; this.updateLivesUI();
            this.showNotice("BOOM! 💣");
            this.playCrashSound(); this.vibrate([100, 50, 100]);
            if (f.el.parentElement) f.el.remove();
            if (this.lives <= 0) this.endGame();
            return;
        }

        const now = Date.now();
        if (now - this.lastCatchTime < 1500) {
            this.comboCount++; if (this.comboCount >= 2) this.showCombo(this.comboCount);
        } else this.comboCount = 1;
        this.lastCatchTime = now;

        const bonus = Math.min(this.comboCount - 1, 5);
        if (f.isSpeed) {
            this.isMagnetActive = true; this.playFanfareSound(); this.showNotice("FEVER TIME! 🧲");
            this.score += (10 + bonus); // Increased fever score
        } else {
            const multiplier = f.isDouble ? 2 : 1;
            const comboMultiplier = Math.min(1 + (this.comboCount * 0.2), 3); // Max 3x combo
            this.score += Math.ceil(((f.isDouble ? 10 : 5) + bonus * 2) * comboMultiplier);
        }

        this.fruitsCaught++; // 개수 카운트
        if (this.dom.fruitCount) this.dom.fruitCount.innerText = this.fruitsCaught + "/25";
        this.dom.score.innerText = this.score;
        this.vibrate(30); this.showFruitInfo(f.el.innerText);
        this.playCatchSound();

        const badge = f.el.querySelector('.double-badge'); if (badge) badge.remove();

        this.stack.push(f);
        f.el.style.top = 'auto'; f.el.style.bottom = (70 + (this.stack.length * 18)) + "px";
        f.el.style.left = '50%'; f.el.style.transform = 'translateX(-50%)';
        this.dom.player.appendChild(f.el);

        // [V2.5.4] 과일 포획 시 깜짝 기쁨 리액션 (bo)
        if (!this.lockPose && this.fruitsCaught < 25) {
            this.dom.playerImg.src = 'bo.gif';
            this.lockPose = true;
            setTimeout(() => { this.lockPose = false; if (!this.isGameOver) this.updatePlayerPose(); }, 350);
        }

        // [V2.5.12] 목표: 25개로 다시 상향 (많은 과일을 쌓는 재미 복구)
        if (this.fruitsCaught >= 25 && !this.isStageClearTransition) {
            this.startStageClear();
        }
    }

    handleStackStability() {
        const stackLen = this.stack.length;
        if (stackLen > 0) {
            // Updated: Calculate velocity for all stages to drive shaking physics
            const currentSpeed = (this.targetPX - this.pX) * 0.1;
            this.playerVelocity += currentSpeed;
            this.playerVelocity *= 0.85; // Damping
            // Adopt Eggpig Physics: Index-based phase shifted wave
            const time = Date.now() * 0.005;
            const wobbleBase = this.playerVelocity * stackLen * 1.5;
            
            this.stack.forEach((sf, idx) => {
                const ratio = (idx + 1) / stackLen;
                const curve = Math.pow(ratio, 1.8);
                // [V2.5.2] 높이 비례 흔들림 진폭 강화 (s factor 조정)
                const s = 1.0 + (idx * 0.05); 
                
                // Formula from Eggpig: sin(time + phase) * amplitude + baseOffset
                const waveOffset = (Math.sin(time + idx * 0.3) * (idx * 0.3) + wobbleBase * curve) * 15 * s;
                const windOffset = this.windForce * stackLen * 18 * curve;
                
                const finalOffset = waveOffset + windOffset;
                const angle = finalOffset * 0.6; // Slightly less rotation for DOM stability

                sf.el.style.transform = `translateX(-50%) rotate(${angle}deg)`;
                sf.el.style.marginLeft = `${finalOffset}px`;
                // Sub-fruit internal spacing
                sf.el.style.marginTop = `${Math.min(0, -idx * 1.5)}px`;
            });
        }
        this.lastPX = this.pX;
    }

    handleGameOverAnimation() {
        const all = [...this.targets, ...this.stack];
        let falling = 0;
        all.forEach(f => {
            if (!f.vdy) {
                f.vdy = Math.random() * -8 - 2; f.vdx = (Math.random() - 0.5) * 15;
                const r = f.el.getBoundingClientRect(), cr = this.dom.canvas.getBoundingClientRect();
                f.curX = r.left - cr.left; f.curY = r.top - cr.top;
                f.el.style.position = 'absolute'; f.el.style.bottom = 'auto'; f.el.style.transform = 'none'; f.el.style.marginLeft = '0';
                f.el.style.left = f.curX + 'px'; f.el.style.top = f.curY + 'px';
                if (f.el.parentElement !== this.dom.canvas) this.dom.canvas.appendChild(f.el);
                setTimeout(() => this.playFruitBounceSound(), Math.random() * 500);
            }
            if (f.curY < (window.visualViewport ? window.visualViewport.height : window.innerHeight) + 100) {
                f.vdy += 0.4; f.curX += f.vdx; f.curY += f.vdy;
                f.el.style.left = f.curX + 'px'; f.el.style.top = f.curY + 'px';
                f.rotation = (f.rotation || 0) + f.vdx; f.el.style.transform = `rotate(${f.rotation}deg)`;
                falling++;
            }
        });
        if (falling === 0 && !this.isGameOverTransition) {
            this.isGameOverTransition = true;
            setTimeout(() => { this.dom.gameOver.style.display = 'flex'; this.dom.finalScore.innerText = this.score; }, 1200);
        }
    }

    // --- UI Helpers ---
    updateLivesUI() {
        const hearts = this.dom.lives.getElementsByClassName('heart-icon');
        for (let i = 0; i < hearts.length; i++) {
            if (i < this.lives) hearts[i].classList.remove('lost');
            else hearts[i].classList.add('lost');
        }
    }

    updatePlayerPose() {
        if (this.isGameOver || this.lockPose) return;
        
        const isMoving = Math.abs(this.playerVelocity) > 0.1 || (Math.abs(this.targetPX - this.pX) > 2);

        // STAGE 6+ (ICE/SKATEBOARD)
        if (this.stage >= 6) {
            this.dom.playerImg.src = 'slip.gif';
        }
        // STAGE 4-5 (WIND)
        else if (this.stage >= 4) {
            this.dom.playerImg.src = 'wind.gif';
        }
        // STAGE 1-3
        else {
            if (isMoving) this.dom.playerImg.src = 'walking.gif'; // 걷기 동작 활용
            else this.dom.playerImg.src = 'base.gif';            // 대기 동작
        }
    }

    updateBackground(lv) {
        const s = this.bgStyles[(lv - 1) % this.bgStyles.length];
        if (lv >= 6) {
            this.dom.canvas.classList.add('ice-stage');
            this.dom.bgPattern.style.backgroundColor = "transparent";
            this.dom.bgPattern.style.backgroundImage = "url('ice_rink_bg.png')";
            this.dom.bgPattern.style.backgroundSize = "cover";
        } else {
            this.dom.canvas.classList.remove('ice-stage');
            this.dom.bgPattern.style.backgroundColor = s.color;
            this.dom.bgPattern.style.backgroundImage = s.pattern;
            this.dom.bgPattern.style.backgroundSize = s.size;
        }
    }

    showNotice(text) {
        const n = document.createElement('div'); n.className = 'notice-oval'; n.innerText = text;
        this.dom.canvas.appendChild(n);
        setTimeout(() => {
            n.style.transition = 'all 1s'; n.style.opacity = '0';
            n.style.transform = 'translate(-50%, -50%) scale(2)';
            setTimeout(() => n.remove(), 1000);
        }, 2000);
    }

    showCombo(n) {
        const el = document.createElement('div'); el.className = 'combo-text'; el.innerText = `COMBO x${n}`;
        el.style.left = '50%'; el.style.top = '45%';
        this.dom.canvas.appendChild(el);
        setTimeout(() => el.remove(), 800);
        this.playSound(300 + (n * 40), 'sine', 0.1, 0.15);
    }

    showFruitInfo(emoji) {
        const data = this.fruitInfo[emoji] || { name: '신비한 음식', info: '맛있게 먹으면\n0칼로리예요!' };
        this.dom.speechBubble.innerHTML = `<strong>${data.name}</strong><br>${data.info}`;
        this.dom.speechBubble.classList.remove('side-left', 'side-right');
        this.dom.speechBubble.classList.add(this.pX > 50 ? 'side-left' : 'side-right');
        this.dom.speechBubble.classList.add('active');
        if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
        this.bubbleTimer = setTimeout(() => this.dom.speechBubble.classList.remove('active'), 2000);
    }

    startStageClear() {
        if (this.isStageClearTransition || this.isGameOver) return;
        this.isStageClearTransition = true; 
        this.isPaused = true;
        this.showNotice("STAGE CLEAR! 🌟"); // 즉각적인 시각 피드백

        // [V2.5.2] 높은 점수 보너스 (쌓여있는 과일 개수만큼)
        const bonus = this.stack.length * 1000;
        this.score += bonus;
        this.dom.score.innerText = this.score;
        
        // [V2.5.4] 스테이지 클리어 축하 인사 (bye)
        this.dom.playerImg.src = 'bye.gif';
        this.lockPose = true;

        // 1. 현재 화면의 모든 과일 제거
        this.targets.forEach(f => { if (f.el && f.el.parentElement) f.el.remove(); });
        this.targets = [];

        // 2. 머리 위 과일들 폭죽 연출 (사방팔방 발사!)
        const mainRect = this.dom.canvas.getBoundingClientRect();
        const pRect = this.dom.player.getBoundingClientRect();
        const basePX = pRect.left - mainRect.left + (pRect.width / 2);
        const basePY = pRect.top - mainRect.top;

        this.stack.forEach((sf, i) => {
            try {
                sf.active = false; 
                sf.isDebris = true;
                
                // 엔진 논리 좌표를 기반으로 위치 재설정 (안정성 확보)
                sf.curX = basePX;
                sf.curY = basePY - (i * 18);
                
                sf.vdy = Math.random() * -15 - 5;    // 위로 발사
                sf.vdx = (Math.random() - 0.5) * 40; // 좌우 확산
                sf.rotation = Math.random() * 360; 
                
                Object.assign(sf.el.style, { 
                    position: 'absolute', bottom: 'auto', left: '0', top: '0', 
                    willChange: 'transform',
                    transform: `translate3d(${sf.curX}px, ${sf.curY}px, 0) rotate(${sf.rotation}deg)`, 
                    marginLeft: '0', zIndex: '5000' 
                });
                
                if (sf.el.parentElement !== this.dom.canvas) {
                    this.dom.canvas.appendChild(sf.el);
                }
                this.debris.push(sf);
                
                // 오디오 부하 최적화: 4개당 1개꼴로 소리 재생
                if (i % 4 === 0) setTimeout(() => this.playFruitBounceSound(), i * 60);
            } catch (e) { console.error("Fireworks error:", e); }
        });
        
        this.stack = [];
        this.wobbleIntensity = 0;

        // [V2.5.8] 폭죽 연출을 충분히 감상한 후(2초 뒤) 결과창 표시
        setTimeout(() => {
            if (this.isGameOver) return;
            this.dom.scTitle.innerText = `STAGE ${this.stage} CLEAR!`;
            this.dom.scMessage.innerText = this.stageMessages[Math.floor(Math.random() * this.stageMessages.length)];
            this.vibrate([50, 50, 50]); 
            this.playFanfareSound();
            this.dom.scOverlay.style.display = 'flex';
            
            const randIdx = Math.floor(Math.random() * 42) + 1;
            const padIdx = randIdx.toString().padStart(2, '0');
            const stickerId = `zhbi-${padIdx}`;
            this.dom.scSticker.src = `assets/${stickerId}.png`;
            this.unlockSticker(stickerId);
        }, 2000);
    }

    proceedToNextStage() {
        this.dom.scOverlay.style.display = 'none';
        
        // [V2.4.20] ULTIMATE CLEAN START - Deep residue removal from player model
        this.stack = [];
        this.targets = [];
        this.debris = [];
        this.isMagnetActive = false;
        this.isStageClearTransition = false;
        this.isPaused = false;
        this.lockPose = false; // [V2.5.5] 잠금 해제
        this.fruitsCaught = 0; // 개수 초기화
        if (this.dom.fruitCount) this.dom.fruitCount.innerText = "0/25";
        
        // Reset physical vectors to prevent starting with previous stage's inertia
        this.playerVelocity = 0;
        this.wobbleIntensity = 0;
        this.pX = 50;
        this.targetPX = 50;
        if (this.dom.player) this.dom.player.style.left = '50%';
        
        // Hard-clear DOM elements from the canvas AND the player's head
        const fruits = document.querySelectorAll('.fruit, .notice-oval, .combo-text, .wind-streak');
        fruits.forEach(f => f.remove());

        this.stage++;
        this.dom.stage.innerText = this.stage;
        this.updateBackground(this.stage);

        // Update pool with more diverse emojis
        const startIndex = (this.stage * 3) % this.fruitLibrary.length;
        this.currentPool = this.fruitLibrary.slice(startIndex, startIndex + 6);

        const notices = [
            `STAGE ${this.stage} START!`,
            this.stage === 4 ? "🌪️ STRONG WIND!" : "",
            this.stage === 6 ? "🧊 SLIPPERY ICE!" : "",
            this.stage === 10 ? "👑 MASTER CHALLENGE!" : ""
        ].filter(v => v);

        notices.forEach((n, i) => setTimeout(() => this.showNotice(n), i * 1500));

        this.updatePlayerPose(); 
        if (this.spawnTimer) clearTimeout(this.spawnTimer);
        this.spawnTimer = setTimeout(() => this.spawn(), 500); // Small grace period before first fruit falls
    }

    endGame() {
        if (this.isGameOver) return;
        this.isGameOver = true; this.isGameOverTransition = false;
        this.vibrate([100, 50, 100]); this.playCrashSound();
        this.dom.playerImg.src = 'cry.gif';
        if (this.score > this.best) { this.best = this.score; localStorage.setItem('zhubiyang_best', this.score); this.dom.best.innerText = this.best; }
    }

    handleMove(e) {
        if (this.isGameOver || this.isPaused) return;
        let cX = e.clientX || (e.touches && e.touches[0].clientX);
        if (cX !== undefined) {
            const r = this.dom.canvas.getBoundingClientRect();
            let reqX = ((cX - r.left) / r.width) * 100;
            reqX = Math.max(10, Math.min(90, reqX));
            this.targetPX = reqX;
            if (this.stage < 6) { this.pX = reqX; this.dom.player.style.left = this.pX + '%'; }
        }
    }

    handleKeyDown(e) {
        if (e.key === 'ArrowLeft') this.targetPX = Math.max(10, this.targetPX - 5);
        if (e.key === 'ArrowRight') this.targetPX = Math.min(90, this.targetPX + 5);
        if (this.stage < 6) { this.pX = this.targetPX; this.dom.player.style.left = this.pX + '%'; }
    }

    vibrate(ms) {
        if (this.vibrateOn && navigator.vibrate) navigator.vibrate(ms);
    }

    collapseStack(all = false) {
        if (this.stack.length === 0) return;
        const count = all ? this.stack.length : Math.max(1, Math.floor(this.stack.length * 0.5));
        
        // v2.4.17: Multi-mode Collapse (Silent for Stage Clear)
        if (!all) {
            this.vibrate([100, 50, 100]); 
            this.playCrashSound();
            this.showNotice("STACK COLLAPSE! ⚠️");
        }
        for (let i = 0; i < count; i++) {
            const f = this.stack.pop(); if (!f) continue;
            f.active = false; f.isDebris = true;
            const r = f.el.getBoundingClientRect(), cr = this.dom.canvas.getBoundingClientRect();
            f.curX = r.left - cr.left; f.curY = r.top - cr.top;
            f.vdy = Math.random() * -10 - 2; f.vdx = (Math.random() - 0.5) * 20;
            Object.assign(f.el.style, { position: 'absolute', bottom: 'auto', left: f.curX + 'px', top: f.curY + 'px', transform: 'none', marginLeft: '0' });
            this.dom.canvas.appendChild(f.el); this.debris.push(f);
        }
    }

    triggerGiantWatermelon() {
        this.showNotice("⚠️ 거대 수박 경보!");
        const el = document.createElement('div'); el.className = 'fruit'; el.innerText = '🍉';
        Object.assign(el.style, { fontSize: '120px', width: '150px', height: '150px', left: (Math.random() * 60 + 20) + '%', top: '-200px', zIndex: '100' });
        this.dom.canvas.appendChild(el);
        this.targets.push({ el, y: -200, vy: 2, active: true, isGiant: true });
    }

    triggerFruitRain() {
        this.showNotice("🍎 과일 소나기!");
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                if (this.isGameOver) return;
                const el = document.createElement('div'); el.className = 'fruit';
                el.innerText = this.currentPool[Math.floor(Math.random() * this.currentPool.length)];
                Object.assign(el.style, { left: (Math.random() * 80 + 10) + '%', top: '-50px' });
                this.dom.canvas.appendChild(el); this.targets.push({ el, y: -50, active: true });
            }, i * 200);
        }
    }

    createWindStreak() {
        const s = document.createElement('div'); s.className = 'wind-streak';
        const isR = this.windForce > 0;
        Object.assign(s.style, { width: (Math.random() * 100 + 50) + 'px', top: (Math.random() * 80 + 10) + '%', animation: `${isR ? 'windMoveRight' : 'windMoveLeft'} ${1.5 + Math.random()}s linear forwards` });
        this.dom.canvas.appendChild(s); setTimeout(() => s.remove(), 2500);
    }

    toggleSound() {
        this.soundOn = this.dom.soundToggle.checked;
        localStorage.setItem('zhubiyang_sound', this.soundOn);
        if (!this.soundOn) this.toggleWindSound(false);
    }
    toggleVibrate() {
        this.vibrateOn = this.dom.vibrateToggle.checked;
        localStorage.setItem('zhubiyang_vibrate', this.vibrateOn);
        if (this.vibrateOn) this.vibrate(50);
    }
}
