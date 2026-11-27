const ROWS = 8;
const COLS = 7;
const grid = [];
const cellEls = [];
let boardPieces = [];
let selectedCell = null;
let isAnimating = false;
let score = 0;

/* 귀여운 효과음 제네레이터 (Web Audio API) */
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
function playSound(type) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;
    
    if (type === 'swap') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(500, now); osc.frequency.exponentialRampToValueAtTime(700, now + 0.1);
        gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now); osc.stop(now + 0.1);
    } else if (type === 'match') {
        osc.type = 'triangle'; osc.frequency.setValueAtTime(600, now); osc.frequency.setValueAtTime(1200, now + 0.1);
        gain.gain.setValueAtTime(0.2, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.2);
        osc.start(now); osc.stop(now + 0.2);
    } else if (type === 'wrong') {
        osc.type = 'sawtooth'; osc.frequency.setValueAtTime(300, now); osc.frequency.exponentialRampToValueAtTime(200, now + 0.15);
        gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
        osc.start(now); osc.stop(now + 0.15);
    } else if (type === 'skill') {
        osc.type = 'square'; osc.frequency.setValueAtTime(400, now); osc.frequency.exponentialRampToValueAtTime(1400, now + 0.4);
        gain.gain.setValueAtTime(0.1, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        osc.start(now); osc.stop(now + 0.4);
    } else if (type === 'pop') {
        osc.type = 'sine'; osc.frequency.setValueAtTime(900, now); osc.frequency.exponentialRampToValueAtTime(300, now + 0.1);
        gain.gain.setValueAtTime(0.15, now); gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now); osc.stop(now + 0.1);
    }
}

/* 
 * 59 Unique Custom Flowers:
 * Use flower-01.png to flower-59.png as provided by the user.
 */
let ALL_FLOWERS = [];
for (let i = 1; i <= 59; i++) {
    const num = i < 10 ? `0${i}` : i;
    ALL_FLOWERS.push({ id: i, image: `flower-${num}.png` });
}
ALL_FLOWERS.sort(() => Math.random() - 0.5);

// 요구하신 추가 하트 4종: 빨강, 검정, 보라, 핑크
let ALL_HEARTS = [
    { emoji: '❤️', hue: 0 },
    { emoji: '🖤', hue: 0 },
    { emoji: '💜', hue: 0 },
    { emoji: '💗', hue: 0 }
];
ALL_HEARTS.sort(() => Math.random() - 0.5); // 하트도 무작위로 섞음

let currentFlowerSet = [];
let level = 1;
let targetScore = 1500;

// Skills
let magicUses = 3;
let hourglassUses = 3;
let heartGauge = 0;
const MAX_GAUGE = 100;

function startGame() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('game-screen').classList.remove('hidden');
    initLevel();
}

function initLevel() {
    // 1스테이지 시작 시 보드판을 꽃 4종, 하트 1종으로 구성하여 하트 개수(비율)를 줄입니다.
    currentFlowerSet = [];
    currentFlowerSet.push(ALL_FLOWERS.pop());
    currentFlowerSet.push(ALL_FLOWERS.pop());
    currentFlowerSet.push(ALL_FLOWERS.pop());
    currentFlowerSet.push(ALL_FLOWERS.pop()); // 꽃 1종 추가
    currentFlowerSet.push(ALL_HEARTS.pop()); // 하트는 1종만!

    initGrid();
    updateUI();
    updateCharacterSkin();
}

function updateCharacterSkin() {
    const chr = document.getElementById('chr-img');
    let imgPath = `narose_L${level}.png`;
    
    // 미리 이미지를 로드해보고 성공하면(파일이 있으면) 적용, 없으면 기본 narose.png 유지
    let tempImg = new Image();
    tempImg.onload = () => { chr.src = imgPath; };
    tempImg.onerror = () => { chr.src = 'narose.png'; };
    tempImg.src = imgPath;
}

function startNextLevel() {
    document.getElementById('level-overlay').classList.add('hidden');
    level++;
    targetScore = level * 1500;
    updateUI();
    document.getElementById('level-val').innerText = level;
    
    // 1. 기존 하트 제거 후 새로운 색상의 하트로 교체 (순환)
    const heartEmojis = ['❤️','🖤','💜','💗'];
    let oldHeartIndex = currentFlowerSet.findIndex(f => heartEmojis.includes(f.emoji));
    let recycledHeart = null;
    if (oldHeartIndex !== -1) {
        recycledHeart = currentFlowerSet.splice(oldHeartIndex, 1)[0];
    }
    
    if (ALL_HEARTS.length > 0) {
        currentFlowerSet.push(ALL_HEARTS.pop());
        if (recycledHeart) ALL_HEARTS.unshift(recycledHeart); // 다 쓰면 다시 재사용 가능하도록 큐의 맨 앞에 넣음
    } else if (recycledHeart) {
        currentFlowerSet.push(recycledHeart);
    }
    
    // 2. 새로운 꽃을 1개 추가 (이전 미션: "스테이지 바뀔 때마다 종류가 늘어나게")
    if (ALL_FLOWERS.length > 0) {
        currentFlowerSet.push(ALL_FLOWERS.pop());
    }
    
    // Reward Sticker Pop-up
    document.getElementById('reward-overlay').classList.remove('hidden');
    // 사용자가 넣은 nas1 ~ nas6 까지 순환 (6 스테이지 넘어가면 6으로 고정 또는 반복, 여기선 최대치 6으로 고정)
    let stickerNum = Math.min(level, 6);
    document.getElementById('reward-sticker-img').src = `nas${stickerNum}.png`;
    document.getElementById('reward-sticker-img').onerror = function() {
        this.src = 'narose.png'; // 엑박 방지 백폴백
    };
    
    isAnimating = false;
    selectedCell = null;
    updateCharacterSkin();
    initGrid();
}

function updateUI() {
    document.getElementById('score-val').innerText = score;
    document.getElementById('magic-count').innerText = magicUses;
    document.getElementById('hourglass-count').innerText = hourglassUses;
    
    const fill = document.getElementById('heart-gauge');
    const p = Math.min(100, (heartGauge / MAX_GAUGE) * 100);
    fill.style.height = `${p}%`;
    
    if(heartGauge >= MAX_GAUGE) {
        document.getElementById('btn-heart').classList.add('skill-ready');
    } else {
        document.getElementById('btn-heart').classList.remove('skill-ready');
    }
}

function initGrid() {
    const gridEl = document.getElementById('puzzle-grid');
    gridEl.innerHTML = '';
    
    // Create logical and visual grid
    for(let r=0; r<ROWS; r++) {
        grid[r] = [];
        cellEls[r] = [];
        boardPieces[r] = [];
        for(let c=0; c<COLS; c++) {
            const cell = document.createElement('div');
            cell.className = 'cell';
            cell.dataset.r = r;
            cell.dataset.c = c;
            
            gridEl.appendChild(cell);
            cellEls[r][c] = cell;
            
            // Generate valid piece (no consecutive 3 pre-matches)
            let fIdx;
            do {
                fIdx = Math.floor(Math.random() * currentFlowerSet.length);
            } while(
                (r >= 2 && grid[r-1][c] === fIdx && grid[r-2][c] === fIdx) ||
                (c >= 2 && grid[r][c-1] === fIdx && grid[r][c-2] === fIdx)
            );
            
            grid[r][c] = fIdx;
            createPieceEl(r, c, fIdx);
        }
    }
}

function createPieceEl(r, c, fIdx) {
    const piece = document.createElement('div');
    piece.className = 'flower-piece';
    const fObj = currentFlowerSet[fIdx];
    
    if (fObj.image) {
        // 커스텀 이미지 꽃 (flower-01.png 등) - 크기를 조금 더 키움 (95%)
        const img = document.createElement('img');
        img.src = fObj.image;
        img.style.width = '95%'; 
        img.style.height = '95%';
        img.style.objectFit = 'contain';
        // 엑박 방지
        img.onerror = () => { 
            img.style.display = 'none';
            piece.innerText = '🌸'; 
        };
        piece.appendChild(img);
    } else {
        // 하트 (너가 만든 하트아이콘은 조금 작게: 34px)
        piece.innerText = fObj.emoji;
        piece.style.fontSize = '34px';
    }
    
    if(fObj.hue && fObj.hue !== 0) {
        piece.style.filter = `hue-rotate(${fObj.hue}deg) drop-shadow(0 4px 5px rgba(0,0,0,0.3))`;
    }
    
    cellEls[r][c].appendChild(piece);
    boardPieces[r][c] = piece;
}

// ==========================================
// DRAG / SWIPE LOGIC
// ==========================================
let dragStart = null;

document.addEventListener('pointerdown', (e) => {
    let cell = e.target.closest('.cell');
    if (!cell || isAnimating) return;
    
    let r = parseInt(cell.dataset.r);
    let c = parseInt(cell.dataset.c);
    dragStart = { x: e.clientX, y: e.clientY, r: r, c: c };
    onCellClick(r, c);
});

document.addEventListener('pointermove', (e) => {
    if (!dragStart || isAnimating) return;
    
    let dx = e.clientX - dragStart.x;
    let dy = e.clientY - dragStart.y;
    
    // 드래그 판정 임계값 하향 조정 (30px -> 15px)하여 반응성 향상
    if (Math.abs(dx) > 15 || Math.abs(dy) > 15) {
        let nr = dragStart.r;
        let nc = dragStart.c;
        
        if (Math.abs(dx) > Math.abs(dy)) {
            dx > 0 ? nc++ : nc--;
        } else {
            dy > 0 ? nr++ : nr--;
        }
        
        // 보드판 이내의 인접한 셀일 경우 스왑!
        if (nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS) {
            if (selectedCell) {
                cellEls[selectedCell.r][selectedCell.c].classList.remove('selected');
                selectedCell = null;
            }
            swap(dragStart.r, dragStart.c, nr, nc);
        }
        dragStart = null; // 드래그 이벤트 소비
    }
});

document.addEventListener('pointerup', () => { dragStart = null; });
document.addEventListener('pointercancel', () => { dragStart = null; });

function onCellClick(r, c) {
    if (isAnimating) return;
    playSound('pop');
    
    if (!selectedCell) {
        selectedCell = { r, c };
        cellEls[r][c].classList.add('selected');
    } else {
        const tr = selectedCell.r;
        const tc = selectedCell.c;
        cellEls[tr][tc].classList.remove('selected');
        
        const rd = Math.abs(r - tr);
        const cd = Math.abs(c - tc);
        
        if ((rd === 1 && cd === 0) || (rd === 0 && cd === 1)) {
            // Adjacent! Swap them
            swap(tr, tc, r, c);
        } else {
            // Select new if clicked far away
            selectedCell = { r, c };
            cellEls[r][c].classList.add('selected');
            return;
        }
        selectedCell = null;
    }
}

async function swap(r1, c1, r2, c2) {
    isAnimating = true;
    playSound('swap');
    
    // Logical Swap
    let tempMap = grid[r1][c1];
    grid[r1][c1] = grid[r2][c2];
    grid[r2][c2] = tempMap;
    
    // Visual Swap
    let p1 = boardPieces[r1][c1];
    let p2 = boardPieces[r2][c2];
    
    cellEls[r2][c2].appendChild(p1);
    cellEls[r1][c1].appendChild(p2);
    
    boardPieces[r1][c1] = p2;
    boardPieces[r2][c2] = p1;
    
    await wait(250);
    
    // Check Matches
    const matches = checkMatches();
    if (matches.length > 0) {
        updateUI();
        await processMatches(matches);
    } else {
        // Swap back if no match
        playSound('wrong');
        tempMap = grid[r1][c1];
        grid[r1][c1] = grid[r2][c2];
        grid[r2][c2] = tempMap;
        
        cellEls[r2][c2].appendChild(p2);
        cellEls[r1][c1].appendChild(p1);
        
        boardPieces[r1][c1] = p1;
        boardPieces[r2][c2] = p2;
        await wait(250);
    }
    isAnimating = false;
}

function checkMatches() {
    const matches = new Set();
    
    // Horizontal Check
    for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS - 2; c++) {
            let type = grid[r][c];
            if (type === -1) continue;
            let matchLen = 1;
            while (c + matchLen < COLS && grid[r][c + matchLen] === type) { matchLen++; }
            if (matchLen >= 3) {
                for (let i = 0; i < matchLen; i++) matches.add(`${r},${c + i}`);
            }
        }
    }
    // Vertical Check
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS - 2; r++) {
            let type = grid[r][c];
            if (type === -1) continue;
            let matchLen = 1;
            while (r + matchLen < ROWS && grid[r + matchLen][c] === type) { matchLen++; }
            if (matchLen >= 3) {
                for (let i = 0; i < matchLen; i++) matches.add(`${r + i},${c}`);
            }
        }
    }
    
    return Array.from(matches).map(str => {
        let [r, c] = str.split(',').map(Number);
        return {r, c};
    });
}

function triggerHappyNarose() {
    const chr = document.getElementById('chr-img');
    chr.classList.add('chr-happy');
    
    // 유저가 나중에 넣을 GIF 자동 인식 로직
    const originalSrc = chr.src;
    let gifPath = `narose_happy_L${level}.gif`;
    let tempImg = new Image();
    tempImg.onload = () => { chr.src = gifPath; }; // 파일이 있으면 GIF 적용
    tempImg.src = gifPath; 
    
    spawnFireworks();
    
    setTimeout(() => {
        chr.classList.remove('chr-happy');
        chr.src = originalSrc; // 1초 후 원래 이미지(기본/스테이지별)로 복귀
    }, 1000); // Expression back to normal after 1s
}

function spawnFireworks() {
    const container = document.getElementById('firework-container');
    const fwEmojis = ['🌸','🌺','🌷','✨','💖', '🌼'];
    
    for(let i=0; i<18; i++) {
        let p = document.createElement('div');
        p.className = 'fw-particle';
        p.innerText = fwEmojis[Math.floor(Math.random()*fwEmojis.length)];
        p.style.left = `50%`;
        p.style.top = `70%`;
        
        const angle = Math.random() * Math.PI * 2;
        const dist = 60 + Math.random() * 180;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist - 50; // slightly upward burst
        
        p.style.setProperty('--dx', `${dx}px`);
        p.style.setProperty('--dy', `${dy}px`);
        p.style.setProperty('--rot', `${Math.random()*720}deg`);
        
        container.appendChild(p);
        setTimeout(() => p.remove(), 1000);
    }
}

async function processMatches(matches) {
    if(matches.length === 0) return;
    
    playSound('match');
    score += matches.length * 100;
    heartGauge += matches.length * 2; // 매치된 타일 수만큼 하트 게이지 충전
    updateUI();
    
    // Trigger visual feedback (Character & Fireworks!)
    triggerHappyNarose();
    
    // Remove matched pieces visually
    matches.forEach(m => {
        const {r, c} = m;
        if(boardPieces[r][c]) {
            boardPieces[r][c].style.transform = 'scale(0) rotate(180deg)';
            boardPieces[r][c].style.opacity = '0';
        }
        grid[r][c] = -1; 
    });
    
    await wait(300);
    
    matches.forEach(m => {
        const {r, c} = m;
        if (boardPieces[r][c]) {
            boardPieces[r][c].remove();
            boardPieces[r][c] = null;
        }
    });

    // Gravity Drop
    for (let c = 0; c < COLS; c++) {
        for (let r = ROWS - 1; r >= 0; r--) {
            if (grid[r][c] === -1) {
                let nr = r - 1;
                while (nr >= 0 && grid[nr][c] === -1) { nr--; }
                
                if (nr >= 0) {
                    grid[r][c] = grid[nr][c];
                    grid[nr][c] = -1;
                    
                    let p = boardPieces[nr][c];
                    boardPieces[r][c] = p;
                    boardPieces[nr][c] = null;
                    cellEls[r][c].appendChild(p);
                }
            }
        }
    }
    
    await wait(250);

    // Refill New Pieces
    for (let c = 0; c < COLS; c++) {
        for (let r = 0; r < ROWS; r++) {
            if (grid[r][c] === -1) {
                let fIdx = Math.floor(Math.random() * currentFlowerSet.length);
                grid[r][c] = fIdx;
                createPieceEl(r, c, fIdx);
                
                // Pop animation
                playSound('pop');
                boardPieces[r][c].style.transform = 'scale(0)';
                setTimeout(() => {
                   if (boardPieces[r][c]) boardPieces[r][c].style.transform = 'scale(1)';
                }, 50);
            }
        }
    }
    
    await wait(350);
    
    // Check Chain Reactions
    const newMatches = checkMatches();
    if(newMatches.length > 0) {
        await processMatches(newMatches);
    } else {
        checkLevelUp();
    }
}

function checkLevelUp() {
    if (score >= targetScore) {
        // level up!
        document.getElementById('level-overlay').classList.remove('hidden');
        document.getElementById('level-title').innerText = `STAGE ${level} CLEARED!`;
        
        let nextPiece = ALL_FLOWERS.length > 0 ? ALL_FLOWERS[ALL_FLOWERS.length - 1] : ALL_FLOWERS[0];
        const preview = document.getElementById('new-piece-preview');
        
        if (nextPiece.image) {
            preview.innerHTML = `<img src="${nextPiece.image}" style="width:100px; height:100px; object-fit:contain;">`;
        } else {
            preview.innerText = nextPiece.emoji;
        }

        if(nextPiece.hue && nextPiece.hue !== 0) {
            preview.style.filter = `hue-rotate(${nextPiece.hue}deg) drop-shadow(0 4px 5px rgba(0,0,0,0.3))`;
        } else {
            preview.style.filter = 'drop-shadow(0 4px 5px rgba(0,0,0,0.3))';
        }
        
        // 🌸 59종 각각의 고유 꽃말 텍스트 (번호 매칭) 🌸
        const meanings = [
            "영원한 애정과 사랑의 고백", "당신만을 바라보는 일편단심", "어디서나 눈에 띄는 섬세한 아름다움",
            "역경을 이겨내는 맑은 영혼", "티 없이 깨끗한 순수와 희망", "당신을 향한 변치 않는 깊은 믿음",
            "가슴 속 깊이 남몰래 간직한 진심", "상처를 감싸 안아주는 따뜻한 위로", "서로를 존중하는 고결하고 아름다운 마음",
            "매일매일 새롭게 피어나는 작은 행복", "당신의 눈부신 앞날을 축복합니다", "오랜 기다림 끝에 찾아온 눈부신 기적",
            "순결하고 기품 있는 매력", "비밀스러운 사랑의 속삭임", "결코 시들지 않는 뜨거운 정열",
            "부드럽고 맑은 첫사랑의 추억", "찬란하게 빛나는 희망의 안식처", "조용히 다가온 운명적인 만남",
            "우아하고 고결한 자태", "서로를 의지하는 다정한 연인", "숨길 수 없는 벅찬 그리움",
            "당신과 함께 평생을 살고 싶어요", "조심스럽고 애틋한 짝사랑", "세월이 흘러도 변하지 않는 가치",
            "단 하나뿐인 특별한 존재", "맑은 미소로 전하는 감사의 인사", "나의 모든 것을 당신에게 바칩니다",
            "어떠한 시련에도 꺾이지 않는 용기", "천진난만하고 귀여운 순수함", "서로를 비춰주는 등대 같은 사랑",
            "언제나 당신 곁에 머물게요", "기약 없는 기다림도 감수하는 헌신", "포근하게 감싸주는 온화한 마음",
            "슬픔을 씻어주는 따스한 손길", "새로운 시작을 알리는 맑은 종소리", "가을 하늘처럼 맑고 깊은 생각",
            "꾸밈없는 소박하고 정겨운 미소", "영혼을 맑게 하는 상쾌한 바람", "말로 다 표현할 수 없는 벅찬 감동",
            "영원히 깨지지 않는 굳은 약속", "잔잔하고 깊게 흐르는 평온함", "당신을 위로하는 작은 별빛",
            "눈송이처럼 맑고 투명한 진심", "기적처럼 피어난 끈질긴 생명력", "조용하지만 강렬하게 끌리는 매력",
            "수줍게 피어난 첫 만남의 설렘", "당신과 함께라면 두려울 것이 없습니다", "오직 당신만을 위한 우아한 미소",
            "언제까지나 빛날 소중한 우정", "기쁨이 가득 쏟아지는 행복한 내일", "포근하고 아늑한 당신의 품 안",
            "신비롭고 몽환적인 꿈속의 연인", "당신과 함께 걷는 꽃길", "햇살처럼 따뜻하고 부드러운 눈빛",
            "우연처럼 다가온 필연적인 사랑", "가슴 설레는 고백의 주문", "진실된 사랑만이 피워내는 향기",
            "영원무궁토록 변치 않는 맹세", "당신의 보석 같은 눈동자 속에 비친 나", "오직 당신만을 향해 피어오르는 열정"
        ];
        
        // 꽃의 ID(1~59)에 해당하는 고유 꽃말을 선택함 (없을 경우를 대비해 0번 인덱스 폴백)
        const pieceId = nextPiece.id || 1;
        const currentMeaning = meanings[pieceId - 1] || meanings[0];
        
        const meaningEl = document.getElementById('flower-meaning-text');
        if (meaningEl) {
            meaningEl.innerText = `❝ ${currentMeaning} ❞`;
        }
    }
}

// ==========================================
// SKILLS 
// ==========================================

async function useMagic() {
    if (isAnimating || magicUses <= 0) return;
    magicUses--;
    updateUI();
    
    // 랜덤 타일 3개 제거 (자동 매치 유도 / 막혔을 때 해결)
    playSound('skill');
    let targets = [];
    for(let i=0; i<3; i++) {
        let r, c;
        do { r = Math.floor(Math.random()*ROWS); c = Math.floor(Math.random()*COLS); } 
        while (grid[r][c] === -1);
        targets.push({r, c});
    }
    await processMatches(targets);
}

async function useHeart() {
    if (isAnimating || heartGauge < MAX_GAUGE) return;
    heartGauge = 0;
    updateUI();
    
    playSound('skill');
    const chr = document.getElementById('chr-img');
    chr.classList.add('chr-skill');
    spawnFireworks();
    spawnFireworks(); // Double explosion!
    setTimeout(() => chr.classList.remove('chr-skill'), 2000);
    
    // 가장 흔한 꽃 색상을 찾아서 전부 제거 (특정 색 전부 제거)
    let counts = {};
    for(let r=0; r<ROWS; r++) {
        for(let c=0; c<COLS; c++) {
            let t = grid[r][c];
            if(t !== -1) counts[t] = (counts[t] || 0) + 1;
        }
    }
    let maxType = -1, maxC = 0;
    for (let t in counts) { if(counts[t] > maxC) { maxC = counts[t]; maxType = Number(t); } }
    
    let targets = [];
    for(let r=0; r<ROWS; r++) {
        for(let c=0; c<COLS; c++) {
            if(grid[r][c] === maxType) targets.push({r, c});
        }
    }
    await processMatches(targets);
}

async function useHourglass() {
    if (hourglassUses <= 0 || isAnimating) return;
    hourglassUses--;
    updateUI();
    
    // 간단한 이펙트
    playSound('skill');
    spawnFireworks();
    
    // 모래시계(시간 조작) -> 보드 셔플로 기능 변경!
    isAnimating = true;
    let piecesToShuffle = [];
    for(let r=0; r<ROWS; r++){
        for(let c=0; c<COLS; c++){
            if(grid[r][c] !== -1) piecesToShuffle.push(grid[r][c]);
        }
    }
    
    piecesToShuffle.sort(() => Math.random() - 0.5);
    
    let i=0;
    for(let r=0; r<ROWS; r++){
        for(let c=0; c<COLS; c++){
            if(grid[r][c] !== -1) {
                grid[r][c] = piecesToShuffle[i++];
                if(boardPieces[r][c]) boardPieces[r][c].remove();
                createPieceEl(r, c, grid[r][c]);
                boardPieces[r][c].style.transform = 'scale(0)';
                setTimeout(()=>{
                    if(boardPieces[r][c]) boardPieces[r][c].style.transform = 'scale(1)';
                }, 100);
            }
        }
    }
    
    await wait(400);
    const matches = checkMatches();
    if(matches.length > 0) {
        await processMatches(matches);
    } else {
        isAnimating = false;
    }
}

function wait(ms) { return new Promise(r => setTimeout(r, ms)); }

// 포토존 매니저 초기화
const photoZone = new PhotoZoneManager();
