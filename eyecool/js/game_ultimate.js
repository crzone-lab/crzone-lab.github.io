/**
 * EYECOOL GAME ENGINE (v135.0 FINAL)
 * FIX: RANDOM ALTERNATING PATTERN (L -> R) & NO FREEZE (STABLE LOOP)
 */

window.EYE_CONFIG = {
    VERSION: 'v135.0 Final',
    GRID: { COLS: 12, ROWS: 5, ITEM_SIZE: 65 },
    LAYERS: [
        { id: 0, count: 30, pathLen: 30, name: 'Outer' }, // perimeter (loop)
        { id: 1, count: 22, pathLen: 22, name: 'Inner' }, // ring (loop)
        { id: 2, count: 8, pathLen: 8, name: 'Middle' }   // center (line)
    ],
    MOTION: {
        BASE_SPEED: 0.007,
        PULSE_DURATION: 1533, // RESTORED PRECISE 1.5s
        PULSE_ITERATIONS: 3,
        PULSE_SCALE: 2.50,     // AS REQUESTED: 2.5x
        PULSE_OFFSET: 80      // AS REQUESTED: Stay closer to corners
    },
    ASSETS: [
        'apple', 'avocado', 'banana', 'berry', 'blueberries', 'cherry', 'coconut', 'darae',
        'dragon_fruit', 'durian', 'fig', 'gold kiwi', 'grape', 'grapefruit', 'guava', 'Hallabong',
        'jackfruit', 'jujube', 'kiwi', 'Longan', 'Loquat', 'Lychee', 'Mangosteen', 'mango',
        'melon', 'Odi', 'olive', 'orange', 'papaya', 'Passion_fruit', 'peach', 'pear',
        'Persimmon', 'pineapple', 'pomegranate', 'pomero', 'Rambutan', 'Sapodilla', 'Schisandra', 'snake fruit',
        'strawberry', 'Sugar_Apple', 'sweetie', 'tomoto', 'watermelon', 'wax apple', 'yuzu'
    ],
    NAMES: { 'apple': '사과토끼', 'banana': '바나나토끼', 'blueberries': '블루베리', 'cherry': '체리토끼', 'grape': '포도토끼', 'kiwi': '키위토끼', 'orange': '오렌지토끼', 'strawberry': '딸기토끼', 'tomoto': '토마토토끼', 'watermelon': '수박토끼' }
};

const sound = {
    ctx: null, init() { if (this.ctx) return; try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } },
    p(f, t = 'sine', d = 0.2) { this.init(); if (!this.ctx) return; const n = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = t; o.frequency.setValueAtTime(f, n); g.gain.setValueAtTime(0.1, n); g.gain.exponentialRampToValueAtTime(0.001, n + d); o.connect(g); g.connect(this.ctx.destination); o.start(); o.stop(n + d); },
    playP() { this.p(440, 'sine', 0.2); },
    playS() { this.p(523, 'sine', 0.1); setTimeout(() => this.p(659, 'sine', 0.2), 100); },
    playF() { this.p(150, 'triangle', 0.3); },
    playM() { this.p(880, 'sine', 0.05); }
};

class Engine {
    constructor() {
        this.itW = 65; this.itH = 65; this.items = []; this.pathPos = 0; this.score = 0;
        this.target = ''; this.isStarted = false; this.ready = false; this.currentGaze = '';
        this.lastSide = 'right';
    }
    updateScore(v) { this.score += v; const sc = document.getElementById('score'); if (sc) sc.innerText = this.score; }
    nextTarget() {
        const pool = Object.keys(window.EYE_CONFIG.NAMES); let next; do { next = pool[Math.floor(Math.random() * pool.length)]; } while (next === this.target);
        this.target = next; const tid = document.getElementById('target-id'); if (tid) tid.innerText = (window.EYE_CONFIG.NAMES[next] || next).toUpperCase();
        sound.playM();
    }
    getAlternatingCorner() {
        const side = (this.lastSide === 'left') ? 'right' : 'left'; this.lastSide = side;
        if (side === 'left') return (Math.random() > 0.5) ? 'tl' : 'bl';
        else return (Math.random() > 0.5) ? 'tr' : 'br';
    }

    getCoords(off, lp, pPos) {
        const pMod = [30, 22, 8][lp]; const pWrap = lp === 1 ? -pPos : pPos;
        const p = (((off + pWrap) % pMod) + pMod) % pMod;
        const lys = { 0: [[0, 0], [11, 0], [11, 4], [0, 4], [0, 0]], 1: [[1, 1], [10, 1], [10, 3], [1, 3], [1, 1]], 2: [[2, 2], [10, 2]] };
        const path = lys[lp]; let acc = 0;
        for (let i = 0; i < path.length - 1; i++) {
            const sl = Math.abs(path[i + 1][0] - path[i][0]) + Math.abs(path[i + 1][1] - path[i][1]);
            if (p <= acc + sl + 0.0001) { const f = (p - acc) / (sl || 1); return { x: (path[i][0] + (path[i + 1][0] - path[i][0]) * f) * this.itW, y: (path[i][1] + (path[i + 1][1] - path[i][1]) * f) * this.itH }; }
            acc += sl;
        }
        return { x: 0, y: 0 };
    }

    async pulse(q) {
        if (!this.ready) return;
        const pool = this.items.filter(it => it.id === this.target); if (pool.length === 0) return;
        const it = pool[Math.floor(Math.random() * pool.length)];
        const bg = document.getElementById('eye-game-bg'); if (!bg) return;

        const pr = document.createElement('div'); pr.className = 'pulse-proxy';
        pr.style.position = 'absolute'; pr.style.width = '65px'; pr.style.height = '65px'; pr.style.zIndex = '900000';
        pr.innerHTML = it.el.innerHTML; bg.appendChild(pr);

        const map = { 'tl': { x: 0, y: 0 }, 'tr': { x: 11, y: 0 }, 'bl': { x: 0, y: 4 }, 'br': { x: 11, y: 4 } };
        const co = map[q]; pr.style.left = (co.x * this.itW) + 'px'; pr.style.top = (co.y * this.itH) + 'px';
        it.frozen = true; it.el.style.opacity = '0';

        const onH = (e) => { if (e) e.preventDefault(); if (pr.dataset.hit) return; pr.dataset.hit = 'true'; if (this.currentGaze === q) { this.updateScore(100); sound.playS(); pr.classList.add('success'); if (window.confetti) window.confetti({ particleCount: 60, spread: 40, origin: { y: 0.6 } }); } else { sound.playF(); pr.style.filter = 'grayscale(1) brightness(0.4)'; } };
        pr.onclick = onH; pr.onpointerdown = onH;

        return new Promise(res => {
            sound.playP(); const M = window.EYE_CONFIG.MOTION;
            const ox = (q.includes('r')) ? -M.PULSE_OFFSET : M.PULSE_OFFSET, oy = (q.includes('b')) ? -M.PULSE_OFFSET : M.PULSE_OFFSET;
            pr.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${ox}px, ${oy}px) scale(${M.PULSE_SCALE})`, filter: 'drop-shadow(0 0 20px #fff)' }, { transform: 'translate(0,0) scale(1)', opacity: 1 }], { duration: M.PULSE_DURATION, iterations: M.PULSE_ITERATIONS, easing: 'ease-in-out' });
            const ch = setInterval(() => { if (this.currentGaze === q) pr.classList.add('selected'); else pr.classList.remove('selected'); }, 50);
            setTimeout(() => { clearInterval(ch); if (pr.parentNode) pr.remove(); it.frozen = false; it.el.style.opacity = '1'; res(); }, M.PULSE_DURATION * M.PULSE_ITERATIONS + 100);
        });
    }
}

const eng = new Engine();
window.initEngine = () => {
    if (eng.isStarted) return; eng.isStarted = true;
    sound.init();
    const bg = document.getElementById('eye-game-bg'); if (!bg) return;
    const pane = bg.querySelector('.target-panel'); bg.innerHTML = ''; if (pane) bg.appendChild(pane);
    eng.items = []; const pool = Object.keys(window.EYE_CONFIG.NAMES);
    window.EYE_CONFIG.LAYERS.forEach((L, lp) => {
        let last = ''; for (let i = 0; i < L.count; i++) {
            const off = (i / L.count) * L.pathLen; let id; do { id = pool[Math.floor(Math.random() * pool.length)]; } while (id === last); last = id;
            const el = document.createElement('div'); el.className = 'eye-rabbit-item';
            el.style.position = 'absolute'; el.style.width = '65px'; el.style.height = '65px'; el.style.zIndex = lp === 2 ? 1 : 10;
            const co = eng.getCoords(off, lp, 0); el.style.left = co.x + 'px'; el.style.top = co.y + 'px';
            el.innerHTML = `<img src="assets/${id}.png" style="width:100%; height:100%; border-radius:18px; object-fit:cover;">`;
            bg.appendChild(el); eng.items.push({ el, id, offset: off, lp, frozen: false });
        }
    });
    eng.ready = true;
    const fix = () => { const app = document.getElementById('app-container'); if (!app) return; const isP = window.innerWidth < window.innerHeight, s = (isP ? window.innerWidth : window.innerHeight) / 365; app.style.transform = `translate(-50%, -50%) rotate(${isP ? 90 : 0}deg) scale(${s})`; };
    fix(); window.addEventListener('resize', fix);
    // LOOP
    const loop = () => { if (eng.ready) { const M = window.EYE_CONFIG.MOTION; eng.pathPos += M.BASE_SPEED; eng.items.forEach(it => { if (!it.frozen) { const co = eng.getCoords(it.offset, it.lp, eng.pathPos); it.el.style.left = co.x + 'px'; it.el.style.top = co.y + 'px'; } }); } requestAnimationFrame(loop); };
    loop();
    // AI
    try { const v = document.getElementById('input-video'); if (v && typeof FaceMesh !== 'undefined') { const faceMesh = new FaceMesh({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}` }); faceMesh.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.5, minTrackingConfidence: 0.5 }); faceMesh.onResults(res => { if (!res.multiFaceLandmarks || !res.multiFaceLandmarks[0]) return; const l = res.multiFaceLandmarks[0], isP = window.innerWidth < window.innerHeight; let q = ''; const TH_L = 0.45, TH_H = 0.55; if (isP) { if (l[1].x < TH_L) q += 'b'; else if (l[1].x > TH_H) q += 't'; if (l[1].y < TH_L) q += 'l'; else if (l[1].y > TH_H) q += 'r'; } else { if (l[1].y < TH_L) q += 't'; else if (l[1].y > TH_H) q += 'b'; if (l[1].x < TH_L) q += 'l'; else if (l[1].x > TH_H) q += 'r'; } if (q.length === 2) eng.currentGaze = q; }); const cam = new Camera(v, { onFrame: async () => { await faceMesh.send({ image: v }); }, width: 640, height: 480 }); cam.start(); } } catch (e) { }
    // PULSE START
    (async () => { while (true) { if (eng.ready) await eng.pulse(eng.getAlternatingCorner()); else await new Promise(r => setTimeout(r, 500)); } })();
    eng.nextTarget(); setInterval(() => { if (eng.ready) eng.nextTarget(); }, 7000);
};
window.toggleFullScreen = () => { if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => { }); else document.exitFullscreen(); };
