/**
 * EYECOOL Game Engine (v113.1 Instant Next Target)
 * 정답 성공 시 즉시 타겟 교체(Instant Shuffle) 및 비전 AI 지원
 */

class SoundManager {
    constructor() { this.ctx = null; }
    init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
    playM() { this.init(); if (!this.ctx) return; const n = this.ctx.currentTime; const o = this.ctx.createOscillator(); const g = this.ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(660, n); o.frequency.exponentialRampToValueAtTime(880, n + 0.1); g.gain.setValueAtTime(0.1, n); g.gain.exponentialRampToValueAtTime(0.01, n + 0.2); o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(n + 0.2); }
    playP() { this.init(); if (!this.ctx) return; const n = this.ctx.currentTime; const o = this.ctx.createOscillator(); const g = this.ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(440, n); o.frequency.exponentialRampToValueAtTime(554, n + 0.05); g.gain.setValueAtTime(0.05, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.15); o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(n + 0.15); }
    playS() { this.init(); if (!this.ctx) return; const n = this.ctx.currentTime;[523.25, 659.25, 783.99, 1046.50].forEach((f, i) => { const o = this.ctx.createOscillator(); const g = this.ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f, n + i * 0.08); g.gain.setValueAtTime(0.1, n + i * 0.08); g.gain.exponentialRampToValueAtTime(0.01, n + i * 0.08 + 0.5); o.connect(g); g.connect(this.ctx.destination); o.start(n + i * 0.08); o.stop(n + i * 0.08 + 0.6); }); }
}

const sound = new SoundManager();

class Engine {
    constructor() {
        const C = window.EYE_CONFIG;
        this.score = 0; this.stage = 1; this.pathPos = 0; this.dir = 1; this.target = '';
        // [v119.5] 12열 5행 (전체화면 활용 최적화) 및 너비 780, 높이 325
        this.vw = 780; this.vh = 325; this.cols = C.GRID.COLS; this.rows = C.GRID.ROWS;
        this.itW = this.vw / this.cols; this.itH = this.vh / this.rows;
        this.items = []; this.ready = false; this.updateF();
        this.pulseQueue = [];
        this.pulseSide = 'l';
        this.corners = { 'tl': { x: 0, y: 0 }, 'tr': { x: this.vw - this.itW, y: 0 }, 'bl': { x: 0, y: this.vh - this.itH }, 'br': { x: this.vw - this.itW, y: this.vh - this.itH } };
        this.currentGaze = ''; this.blinkCount = 0; this.lastBlinkTime = 0;
        this.cornerPool = [];
    }

    // [v117.1] 스테이지에 따라 순차적으로 토끼 자원 해금 (1단계 8종 시작, 단계당 3종 추가)
    updateF() {
        const count = Math.min(5 + (this.stage * 3), window.EYE_CONFIG.ASSETS.length);
        this.active = window.EYE_CONFIG.ASSETS.slice(0, count);
    }

    // [v113.1 강화] 정답 타겟 교체 함수 분리
    nextTarget() {
        sound.playM();
        let next; do {
            next = this.active[Math.floor(Math.random() * this.active.length)];
        } while (next === this.target && this.active.length > 1);
        this.target = next;
        const name = window.EYE_CONFIG.RABBIT_NAMES[this.target] || this.target;
        document.getElementById('target-id').innerText = name.toUpperCase();
    }

    getNextCornerIntelligently() {
        // [v119.6] 사용자 요청: 4각 모서리에 골고루 나오도록 순환 풀(Pool) 방식 도입
        if (this.cornerPool.length === 0) {
            this.cornerPool = ['tl', 'tr', 'bl', 'br'].sort(() => Math.random() - 0.5);
            // 직전 마지막과 겹치지 않게 처리
            if (this.lastQ === this.cornerPool[0]) {
                const first = this.cornerPool.shift();
                this.cornerPool.push(first);
            }
        }
        const q = this.cornerPool.shift();
        this.lastQ = q;
        return q;
    }

    celebrate(x, y) {
        this.score += 10;
        // [v117.1] 100점마다 스테이지 업 및 새로운 토끼 해금
        if (this.score % 100 === 0) {
            this.stage++;
            this.updateF();
        }
        document.getElementById('score').innerText = this.score;
        sound.playS();
        confetti({ particleCount: 100, spread: 70, origin: { x: x / window.innerWidth, y: y / window.innerHeight }, colors: ['#4ade80', '#fbbf24', '#facc15', '#ffffff'] });

        // [v113.1 사용자 요청] 성공 즉시 다음 타겟으로 전환
        setTimeout(() => this.nextTarget(), 500);
    }

    onVisionAction(quad, isBlink) {
        this.currentGaze = quad;
        if (isBlink) {
            const proxies = document.querySelectorAll('.pulse-proxy');
            proxies.forEach(p => {
                if (p.dataset.quad === quad && !p.classList.contains('success')) {
                    if (p.dataset.rabbitId === this.target) {
                        const rect = p.getBoundingClientRect();
                        p.classList.add('success'); this.celebrate(rect.left + rect.width / 2, rect.top + rect.height / 2);
                    }
                }
            });
        }
    }

    async pulse(q) {
        if (!this.ready || !this.corners[q]) return;
        const pt = this.corners[q]; let clIdx = -1, min = Infinity;
        this.items.forEach((it, idx) => {
            const l = parseFloat(it.el.style.left) || 0; const t = parseFloat(it.el.style.top) || 0;
            const d = Math.pow(l - pt.x, 2) + Math.pow(t - pt.y, 2); if (d < min) { min = d; clIdx = idx; }
        });

        if (clIdx !== -1) {
            const baseItem = this.items[clIdx];
            // [v115.0] 사용자 요청: 커지는 블록은 서로 겹치지 않게 표시 (Target 혹은 기타 랜덤 하나)
            const activeProxies = document.querySelectorAll('.pulse-proxy');
            let usedIds = Array.from(activeProxies).map(p => p.dataset.rabbitId);
            let displayId = baseItem.id;

            // [v117.2] 화면에 정답이 하나도 없을 경우, 다음 모서리에서 100% 확률로 정답 생성 (사용자 요청: 잘 맞춰서 출력)
            const hasTarget = usedIds.includes(this.target);
            if (!hasTarget) {
                displayId = this.target;
            } else {
                // 이미 화면에 정답이 떠 있다면, 다른 랜덤한 토끼로 다양성 유지
                const others = this.active.filter(a => a !== this.target && !usedIds.includes(a));
                displayId = others.length > 0 ? others[Math.floor(Math.random() * others.length)] : this.active[Math.floor(Math.random() * this.active.length)];
            }

            const proxy = document.createElement('div'); proxy.className = 'pulse-proxy';
            proxy.dataset.quad = q; proxy.dataset.rabbitId = displayId;
            proxy.style.width = this.itW + 'px'; proxy.style.height = this.itH + 'px';
            proxy.style.left = pt.x + 'px'; proxy.style.top = pt.y + 'px';
            proxy.innerHTML = `<img src="assets/${displayId}.png">`;
            document.getElementById('eye-game-bg').appendChild(proxy);

            proxy.onmouseenter = () => this.currentGaze = q;
            proxy.onmouseleave = () => this.currentGaze = '';
            const handleAction = (e) => {
                if (displayId === this.target && !proxy.classList.contains('success')) {
                    proxy.classList.add('success');
                    const x = e.clientX || (e.changedTouches ? e.changedTouches[0].clientX : 0);
                    const y = e.clientY || (e.changedTouches ? e.changedTouches[0].clientY : 0);
                    this.celebrate(x, y);
                }
            };
            proxy.onclick = handleAction;
            proxy.ontouchend = handleAction;
            proxy.onmousedown = handleAction;

            const M = window.EYE_CONFIG.MOTION;
            sound.playP();
            const a = proxy.animate([{ transform: 'translate(0,0) scale(1)', filter: 'drop-shadow(0 0 0px #fff)' }, { transform: `translate(${q.includes('r') ? -40 : 40}px,${q.includes('b') ? -40 : 40}px) scale(${M.PULSE_SCALE})`, filter: 'drop-shadow(0 0 30px #fff)' }, { transform: 'translate(0,0) scale(1)', filter: 'drop-shadow(0 0 0px #fff)' }], { duration: M.PULSE_DURATION, iterations: M.PULSE_ITERATIONS, easing: 'ease-in-out' });
            const chk = setInterval(() => { if (this.currentGaze === q) proxy.classList.add('selected'); else proxy.classList.remove('selected'); }, 100);
            await a.finished; clearInterval(chk); proxy.remove();
        }
    }

    getCoords(off, lp, pathPosOverride) {
        let pBase = pathPosOverride; if (lp === 1) pBase = -pathPosOverride;
        const pVal = (pBase + off);
        const lys = {
            0: [[0, 0], [11, 0], [11, 4], [0, 4], [0, 0]],
            1: [[1, 1], [10, 1], [10, 3], [1, 3], [1, 1]],
            2: [[2, 2], [9, 2], [2, 2]]
        };
        const lens = window.EYE_CONFIG.LAYERS.map(l => l.pathLen);
        const path = lys[lp]; if (!path) return { x: 0, y: 0 };
        const p = ((pVal % lens[lp]) + lens[lp]) % lens[lp];
        let acc = 0;
        for (let i = 0; i < path.length - 1; i++) {
            const c1 = path[i], c2 = path[i + 1];
            const sl = Math.abs(c2[0] - c1[0]) + Math.abs(c2[1] - c1[1]);
            if (p <= acc + sl + 0.0001) {
                const fr = (p - acc) / (sl || 1);
                return { x: (c1[0] + (c2[0] - c1[0]) * fr) * this.itW, y: (c1[1] + (c2[1] - c1[1]) * fr) * this.itH };
            }
            acc += sl;
        }
        return { x: 0, y: 0 };
    }
}

const eng = new Engine();

const render = () => {
    const bg = document.getElementById('eye-game-bg');
    // [v118.1] 자동 측정을 제거하고 고정된 65px itW, itH를 강제하여 찌그러짐 방지
    eng.itW = 65; eng.itH = 65;
    eng.corners = { 'tl': { x: 0, y: 0 }, 'tr': { x: eng.vw - eng.itW, y: 0 }, 'bl': { x: 0, y: eng.vh - eng.itH }, 'br': { x: eng.vw - eng.itW, y: eng.vh - eng.itH } };
    const pane = bg.querySelector('.target-panel'); bg.innerHTML = ''; if (pane) bg.appendChild(pane);
    eng.items = [];
    window.EYE_CONFIG.LAYERS.forEach((L, lp) => {
        let last = '';
        for (let i = 0; i < L.count; i++) {
            const off = (i / L.count) * L.pathLen; let id; let tr = 0;
            do { id = eng.active[Math.floor(Math.random() * eng.active.length)]; tr++; } while (id === last && tr < 20); last = id;
            const el = document.createElement('div'); el.className = 'eye-rabbit-item'; el.style.width = eng.itW + 'px'; el.style.height = eng.itH + 'px';
            const co = eng.getCoords(off, lp, 0); el.style.left = co.x + 'px'; el.style.top = co.y + 'px';
            el.style.zIndex = lp === 2 ? 1 : 10; el.innerHTML = `<img src="assets/${id}.png">`; bg.appendChild(el);
            eng.items.push({ el, id, offset: off, lp, frozen: false });
        }
    });
    eng.ready = true;
};

const loop = () => {
    const M = window.EYE_CONFIG.MOTION; eng.pathPos += M.BASE_SPEED * eng.dir;
    for (const it of eng.items) { if (!it.frozen) { const speedMult = it.lp === 2 ? M.MID_ROW_DRIFT : 1.0; const co = eng.getCoords(it.offset, it.lp, eng.pathPos * speedMult); it.el.style.left = co.x + 'px'; it.el.style.top = co.y + 'px'; } }
    requestAnimationFrame(loop);
};

function initVisionAI() {
    const faceMesh = new FaceMesh({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}` });
    faceMesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 });
    let lastEyesOpen = true;
    faceMesh.onResults((results) => {
        if (!results.multiFaceLandmarks || results.multiFaceLandmarks.length === 0) return;
        const landmarks = results.multiFaceLandmarks[0];
        const nose = landmarks[1]; const lEye = landmarks[33]; const rEye = landmarks[263];
        const faceCenterX = (lEye.x + rEye.x) / 2; const faceCenterY = landmarks[1].y;
        // [v116.1] 비전 인지 감도 향상: 0.4 / 0.6으로 임계값 완화
        // [v119.6] 시선 추적 반전 수정: 전면 카메라 미러링(Mirroring) 현상 고려하여 t/b 반전
        let quad = '';
        if (faceCenterX < 0.40) quad += 'b'; else if (faceCenterX > 0.60) quad += 't';
        if (faceCenterY < 0.40) quad += 'l'; else if (faceCenterY > 0.60) quad += 'r';

        if (quad.length === 2) eng.currentGaze = quad;
        const up = landmarks[159].y; const down = landmarks[145].y; const ear = Math.abs(down - up); const isOpen = ear > 0.020;
        if (lastEyesOpen && !isOpen) {
            const now = Date.now();
            // [v116.2] 2회 깜빡임 감지 여유시간을 800ms로 상향하여 확실하게 인지
            if (now - eng.lastBlinkTime < 800) {
                eng.onVisionAction(eng.currentGaze, true);
                eng.lastBlinkTime = 0;
            } else {
                eng.lastBlinkTime = now;
            }
        }
        lastEyesOpen = isOpen;
    });
    window.aiCamera = new Camera(document.getElementById('input-video'), { onFrame: async () => { await faceMesh.send({ image: document.getElementById('input-video') }); }, width: 640, height: 480 });
    window.aiCamera.start();
}

// [v113.7] 레이아웃 강제 교합 (모바일용)
const fixLayout = () => {
    const app = document.getElementById('app-container');
    if (!app) return;
    if (window.innerWidth < window.innerHeight) {
        // [v119.2] 365(325+40) 기준으로 스케일링
        const scale = (window.innerWidth / 365) * 1.0;
        app.style.transform = `translate(-50%, -50%) rotate(90deg) scale(${scale})`;
    } else {
        const scale = (window.innerHeight / 365) * 1.0;
        app.style.transform = `translate(-50%, -50%) rotate(0deg) scale(${scale})`;
    }
};

const toggleFullScreen = () => {
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(err => {
            console.log(`Error attempting to enable full-screen mode: ${err.message}`);
        });
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        }
    }
};

const quitGame = () => {
    if (confirm("게임을 종료하시겠습니까?")) {
        // PWA나 웹뷰 환경에서 창을 닫거나 이전 화면으로 이동
        if (window.history.length > 1) {
            window.history.back();
        } else {
            window.close();
        }
    }
};

const startGame = () => {
    eng.isStarted = true;
    sound.init(); initVisionAI();
    document.getElementById('auth-gate').style.display = 'none';
    document.getElementById('app-container').style.display = 'flex';

    // [v119.4] 게임 시작 시 자동으로 전체화면 요청 (사용자 동작에 의한 호출)
    if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(e => console.log("Fullscreen denied"));
    }

    fixLayout(); // 시작 시 즉시 레이아웃 강제 고정
    setTimeout(() => { render(); loop(); }, 50);
    (async () => {
        while (true) {
            if (eng.ready) { eng.pulse(eng.getNextCornerIntelligently()); await new Promise(r => setTimeout(r, window.EYE_CONFIG.MOTION.PULSE_INTERVAL)); }
            else { await new Promise(r => setTimeout(r, 500)); }
        }
    })();

    // [v113.1 수정] 최초 타겟 설정 루프
    eng.nextTarget();
    setInterval(() => { if (eng.ready) eng.nextTarget(); }, 6000); // 6초 자동 전환 (대기중일 때 대비)
};

// [v119.7] 사용자 요청: 화면 오프 후 재점등 시 시스템 바가 살아나면 화면 터치로 자동 복구
window.addEventListener('click', () => {
    if (eng.isStarted && !document.fullscreenElement) {
        document.documentElement.requestFullscreen().catch(e => { });
    }
});

const checkAuth = async () => { startGame(); }; // [v119.7] 비번 없이 입장
window.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        if (sound.ctx) sound.ctx.suspend();
    } else {
        if (sound.ctx) sound.ctx.resume();
    }
});
window.addEventListener('resize', () => { fixLayout(); if (eng.ready) render(); });
window.addEventListener('DOMContentLoaded', () => {
    if (window.location.protocol === 'file:' || !/Android|iPhone/i.test(navigator.userAgent)) setTimeout(startGame, 1000);
});
