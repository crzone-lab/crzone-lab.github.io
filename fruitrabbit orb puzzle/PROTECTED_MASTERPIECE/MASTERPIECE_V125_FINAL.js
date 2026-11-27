/**
 * Fruit Rabbit Orb Puzzle - v125.0 [ULTIMATE FINAL MASTERPIECE]
 * ─────────────────────────────────────────────────────────────
 * [V125 FINAL SPECIFICATIONS - PROTECTED]
 * 1. Visual: Pure Matte Volume (StandardMaterial, Roughness 1.0).
 * 2. Lighting: High Intensity Masterpiece Setup (Ambient 1.4, Directional 1.3).
 * 3. Audio: Official V51.0 Sound Engine (User Preference).
 * 4. Logic: Waterfall Gravity Refill + Satisfying Match Threshold (1.4).
 * ─────────────────────────────────────────────────────────────
 * WARNING: THIS IS A PROTECTED BACKUP. DO NOT MODIFY OR OVERWRITE.
 */

class OrbPuzzleEngine {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        this.container.innerHTML = '';
        if (window.activeOrbEngine) cancelAnimationFrame(window.activeOrbEngine.animId);
        window.activeOrbEngine = this;

        this.pieces = []; 
        this.materials = new Map();
        this.isDragging = false; 
        this.isDraggingWhole = false;
        this.dragStartPos = new THREE.Vector2(); 
        this.lastDragPos = new THREE.Vector2();
        this.dragStartTime = 0; 
        this.dragVelocity = 0;
        this.spinVelocity = 0; 
        this.spinProgress = 0;

        this.grid = []; 
        this.score = 0; 
        this.level = 1; 
        this.isMatching = false; 
        this.palette = [];
        this.phis = OrbGeometry.generatePhis();
        this.texLoader = new THREE.TextureLoader();
        this.audioCtx = null;

        this.isSound = true;
        this.isVibrate = true;
        this.stage = 1;
        this.stageScoreMax = 600;

        this.init();
    }

    init() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(35, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
        this.updateCameraDistance();
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.renderer.outputColorSpace = THREE.SRGBColorSpace;
        this.container.appendChild(this.renderer.domElement);
        this.sphereGroup = new THREE.Group();
        this.scene.add(this.sphereGroup);
        this.raycaster = new THREE.Raycaster();
        this.setupPalette();
        this.setupMaterials(); 
        this.createCore(); 
        this.createPieces(); 
        this.setupLights(); 
        this.setupEvents(); 
        this.animate();
    }

    updateCameraDistance() {
        const aspect = this.container.clientWidth / this.container.clientHeight;
        const radius = BOARD.sphereRadius + 0.6;
        const fovRad = (this.camera.fov * Math.PI) / 180;
        if (aspect < 1) { 
            const hFov = 2 * Math.atan(Math.tan(fovRad / 2) * aspect); 
            this.camera.position.z = radius / Math.sin(hFov / 2); 
        } else { this.camera.position.z = radius / Math.sin(fovRad / 2); }
        this.camera.aspect = aspect; this.camera.updateProjectionMatrix();
    }

    playSound(type, vol = 1.0) {
        if (!this.isSound) return;
        if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
        const now = this.audioCtx.currentTime;
        const o = this.audioCtx.createOscillator(); const g = this.audioCtx.createGain();
        o.connect(g); g.connect(this.audioCtx.destination);
        if (type === 'match') { o.type = 'sine'; o.frequency.setValueAtTime(600, now); o.frequency.exponentialRampToValueAtTime(100, now + 0.3); g.gain.setValueAtTime(0.3, now); g.gain.exponentialRampToValueAtTime(0.01, now + 0.3); o.start(); o.stop(now + 0.3); } 
        else if (type === 'move') { o.type = 'square'; o.frequency.setValueAtTime(400, now); g.gain.setValueAtTime(0.005, now); o.start(); o.stop(now + 0.05); } 
        else if (type === 'land' || type === 'bounce') { o.type = 'square'; o.frequency.setValueAtTime(300, now); o.frequency.exponentialRampToValueAtTime(80, now + 0.15); g.gain.setValueAtTime(0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.15); o.start(); o.stop(now + 0.15); if (this.isVibrate && window.navigator.vibrate) window.navigator.vibrate(20); } 
        else if (type === 'slide') { o.type = 'triangle'; o.frequency.setValueAtTime(200, now); o.frequency.linearRampToValueAtTime(400, now + 0.1); g.gain.setValueAtTime(0.01, now); o.start(); o.stop(now + 0.1); }
    }

    setupPalette() {
        const pool = ["apple.png", "banana.png", "cherry.png", "grape.png", "orange.png", "peach.png", "pineapple.png", "strawberry.png"];
        this.palette = pool.map((img, i) => ({ id: `fruit_${i}`, color: COLORS[i % COLORS.length], img }));
    }

    loadCompositeTexture(color, imgSrc, callback) {
        const img = new Image(); 
        img.src = (window.FRUIT_ASSETS && window.FRUIT_ASSETS[imgSrc]) ? window.FRUIT_ASSETS[imgSrc] : imgSrc;
        img.onload = () => {
            const canvas = document.createElement('canvas'); canvas.width = 512; canvas.height = 512;
            const ctx = canvas.getContext('2d'); ctx.fillStyle = color; ctx.fillRect(0, 0, 512, 512);
            ctx.drawImage(img, 16, 16, 480, 480);
            const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace;
            tex.needsUpdate = true; callback(tex);
        };
    }

    setupMaterials() { 
        this.palette.forEach(c => {
            const fMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1.0, metalness: 0 });
            this.loadCompositeTexture(c.color, c.img, (tex) => { fMat.map = tex; fMat.needsUpdate = true; });
            const sMat = new THREE.MeshStandardMaterial({ color: c.color, roughness: 1.0, metalness: 0 });
            const bMat = new THREE.MeshStandardMaterial({ color: c.color, roughness: 1.0, metalness: 0 });
            this.materials.set(c.id, [fMat, sMat, bMat]);
        }); 
    }

    setupLights() { 
        this.scene.add(new THREE.AmbientLight(0xffffff, 1.4)); 
        const dl = new THREE.DirectionalLight(0xffffff, 1.3); dl.position.set(10, 20, 15); 
        this.scene.add(dl); 
    }

    createCore() { 
        const texImg = (window.FRUIT_ASSETS && window.FRUIT_ASSETS['fruit-bg.png']) ? window.FRUIT_ASSETS['fruit-bg.png'] : 'fruit-bg.png';
        const tex = new THREE.TextureLoader().load(texImg);
        tex.colorSpace = THREE.SRGBColorSpace;
        const mat = new THREE.MeshBasicMaterial({ map: tex, color: "#ffffff", side: THREE.DoubleSide });
        this.coreMesh = new THREE.Mesh(new THREE.SphereGeometry(BOARD.coreRadius, 64, 64), mat);
        this.coreMesh.renderOrder = -5;
        this.sphereGroup.add(this.coreMesh); 
        this.particles = []; this.particlePool = new THREE.Group(); this.scene.add(this.particlePool);
    }

    createPieces() {
        const shape = new THREE.Shape(); const size = 1.0, r = BOARD.roundness, s = size / 2 - r;
        shape.moveTo(s, size / 2); shape.absarc(s, s, r, 0, Math.PI / 2, false); shape.absarc(-s, s, r, Math.PI / 2, Math.PI, false); shape.absarc(-s, -s, r, Math.PI, Math.PI * 1.5, false); shape.absarc(s, -s, r, Math.PI * 1.5, Math.PI * 2, false);
        const geo = new THREE.ExtrudeGeometry(shape, { depth: BOARD.cubeD, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 12 }); geo.center();
        const uvAttr = geo.attributes.uv; for (let i = 0; i < uvAttr.count; i++) { uvAttr.setXY(i, uvAttr.getX(i) + 0.5, uvAttr.getY(i) + 0.5); }
        const posAttr = geo.attributes.position, normAttr = geo.attributes.normal, indexAttr = geo.index;
        geo.clearGroups(); const fI = [], sI = [], bI = []; const count = indexAttr ? indexAttr.count : posAttr.count;
        for (let i = 0; i < count; i += 3) {
            const i1 = indexAttr ? indexAttr.getX(i) : i, i2 = indexAttr ? indexAttr.getX(i+1) : i+1, i3 = indexAttr ? indexAttr.getX(i+2) : i+2;
            const z = (posAttr.getZ(i1) + posAttr.getZ(i2) + posAttr.getZ(i3)) / 3, nx = Math.abs(normAttr.getX(i1)), ny = Math.abs(normAttr.getY(i1));
            if (z > 0.245 && nx < 0.05 && ny < 0.05) fI.push(i1, i2, i3); else if (z < -0.2 && nx < 0.05 && ny < 0.05) bI.push(i1, i2, i3); else sI.push(i1, i2, i3);
        }
        geo.setIndex([...fI, ...sI, ...bI]); geo.addGroup(0, fI.length, 0); geo.addGroup(fI.length, sI.length, 1); geo.addGroup(fI.length + sI.length, bI.length, 2);
        const sB = BOARD.coreRadius / BOARD.sphereRadius;
        for (let i = 0; i < posAttr.count; i++) { if (posAttr.getZ(i) < -0.1) { posAttr.setX(i, posAttr.getX(i) * sB); posAttr.setY(i, posAttr.getY(i) * sB); } }
        for (let r = 0; r < BOARD.rows; r++) {
            this.grid[r] = [];
            for (let c = 0; c < BOARD.columns; c++) {
                let type; do { type = this.palette[Math.floor(Math.random() * this.palette.length)]; } while ((c >= 2 && this.grid[r][c-1].type === type.id && this.grid[r][c-2].type === type.id) || (r >= 2 && this.grid[r-1][c].type === type.id && this.grid[r-2][c].type === type.id));
                const piece = { id: `p_${r}_${c}`, type: type.id, mesh: new THREE.Mesh(geo, this.materials.get(type.id)), row: r, col: c, fromRow: r, fromCol: c, toRow: r, toCol: c, animating: false, moveProgress: 0, popScale: 1.0, appearance: 1.0, radialOffset: 0, velocity: 0 };
                this.sphereGroup.add(piece.mesh); this.pieces.push(piece); this.grid[r][c] = piece; this.syncPiece(piece);
            }
        }
    }

    syncPiece(p) {
        const tr = OrbGeometry.getSphereCellTransform(p.row, p.col, this.phis);
        p.mesh.position.copy(tr.pos.clone().normalize().multiplyScalar(BOARD.sphereRadius + p.radialOffset)); p.mesh.quaternion.copy(tr.quat);
        const s = Math.sin(tr.phi), tW = Math.max(0.35, (2 * Math.PI * BOARD.sphereRadius * s) / BOARD.columns), sf = 0.99 + 0.03 * s, fS = sf * p.popScale * p.appearance; 
        p.mesh.scale.set(tW * fS, tW * fS, 1.0); p.mesh.visible = p.appearance > 0;
    }

    updateGrid() { 
        for (let r = 0; r < BOARD.rows; r++) this.grid[r].fill(null); 
        this.pieces.forEach(p => { if (p.row >= 0 && p.row < BOARD.rows && p.col >= 0 && p.col < BOARD.columns) this.grid[p.row][p.col] = p; }); 
    }

    checkMatches() {
        if (this.isMatching) return; const matched = new Set();
        const isVisible = (p) => { if (!p) return false; const wp = new THREE.Vector3(); p.mesh.getWorldPosition(wp); return wp.z > 1.4; };
        let hasFiveMatch = false;
        for (let r = 0; r < BOARD.rows; r++) { 
            for (let c = 0; c < BOARD.columns; c++) { 
                const p = this.grid[r][c]; if (!p || !isVisible(p)) continue; 
                let run = [p]; for (let k = 1; k < 6; k++) { let nc = (c + k) % BOARD.columns; let np = this.grid[r][nc]; if (np && np.type === p.type) run.push(np); else break; } 
                if (run.length >= 3 && run.every(isVisible)) { if (run.length >= 5) hasFiveMatch = true; run.forEach(p => matched.add(p)); }
            } 
        }
        for (let c = 0; c < BOARD.columns / 2; c++) { 
            const oc = (c + BOARD.columns / 2) % BOARD.columns, rs2 = BOARD.rows * 2, ring = []; 
            for (let r = 0; r < BOARD.rows; r++) ring.push(this.grid[r][c]); for (let r = BOARD.rows - 1; r >= 0; r--) ring.push(this.grid[r][oc]); 
            for (let i = 0; i < rs2; i++) { 
                const p = ring[i]; if (!p || !isVisible(p)) continue; 
                let run = [p]; for (let k = 1; k < 5; k++) { let ni = (i + k) % rs2; let np = ring[ni]; if (np && np.type === p.type) run.push(np); else break; } 
                if (run.length >= 3 && run.every(isVisible)) run.forEach(p => matched.add(p)); 
            } 
        }
        if (matched.size > 0) this.handleMatches(matched, hasFiveMatch);
    }

    handleMatches(matched, isJackpot = false) {
        if (!matched || matched.size === 0) return; this.isMatching = true; this.score += matched.size * 10; 
        if (isJackpot) { this.score += 5000; const jso = document.getElementById('jackpot-so'); if (jso) { jso.currentTime = 0; jso.play().catch(() => {}); } this.showJackpot(); }
        document.getElementById('score-val').innerText = String(this.score).padStart(4, '0'); this.playSound('match');
        this.pieces.forEach(p => { p.isPopAnimating = false; p.isMatched = false; }); matched.forEach(p => { p.isMatched = true; p.isPopAnimating = true; p.moveProgress = 0; });
        if (this.isVibrate && window.navigator.vibrate) window.navigator.vibrate([40, 20, 40]);
        setTimeout(() => { matched.forEach(p => { p.isMatched = true; p.mesh.visible = false; p.isPopAnimating = false; }); this.applyGravity(); this.checkStageClear(); }, 300);
    }

    applyGravity() {
        for (let c = 0; c < BOARD.columns; c++) {
            let empty = 0;
            for (let r = BOARD.rows - 1; r >= 0; r--) {
                const p = this.grid[r][c];
                if (p && (p.isMatched || p.isPopAnimating)) { empty++; p.row = -100; p.isMatched = false; p.isPopAnimating = false; }
                else if (p && empty > 0) { p.fromRow = p.row; p.toRow = r + empty; p.row = p.toRow; p.moveProgress = 0; p.animating = true; p.radialOffset = 0; p.velocity = 0; p.fallDelay = 0; }
            }
            for (let i = 0; i < empty; i++) {
                const p = this.pieces.find(pc => pc.row === -100); const t = this.palette[Math.floor(Math.random() * this.palette.length)];
                p.type = t.id; p.mesh.material = this.materials.get(t.id); p.mesh.visible = true; p.col = c; p.fromCol = c; p.toCol = c; p.fromRow = -(i + 1); p.toRow = empty - 1 - i; p.row = p.toRow; p.moveProgress = 0; p.animating = true; p.appearance = 0.0; p.popScale = 1.0; p.radialOffset = 0; p.velocity = 0; p.fallDelay = 0.15 + (i * 0.08); 
            }
        }
        this.updateGrid(); this.playSound('slide'); setTimeout(() => { this.isMatching = false; this.checkMatches(); }, 400);
    }

    animateInertia(p) {
        const tick = () => { p.velocity = (p.velocity - p.radialOffset * 0.12) * 0.85; p.radialOffset += p.velocity; p.appearance = Math.min(1.0, p.appearance + 0.18); this.syncPiece(p); if (Math.abs(p.radialOffset) < 0.01 && Math.abs(p.velocity) < 0.01 && p.appearance >= 1.0) { p.radialOffset = 0; p.velocity = 0; p.appearance = 1.0; this.syncPiece(p); return; } requestAnimationFrame(tick); }; tick();
    }

    animate() { 
        this.animId = requestAnimationFrame(() => this.animate()); this.applyGlobalInertia();
        this.pieces.forEach(p => {
            if (p.isPopAnimating) { p.moveProgress = Math.min(1, p.moveProgress + 0.08); const tr = OrbGeometry.getAnimatedTransform(p, this.phis), rP = tr.pos.clone().normalize().multiplyScalar(BOARD.sphereRadius + (3.5 * p.moveProgress)); p.mesh.position.copy(rP); p.mesh.quaternion.copy(tr.quat); const s = Math.sin(tr.phi), tW = Math.max(0.35, (2 * Math.PI * BOARD.sphereRadius * s) / BOARD.columns); let sc = p.moveProgress < 0.2 ? (1.0 + (0.7 * (p.moveProgress/0.2))) : (1.7 * (1.0-(p.moveProgress-0.2)/0.8)); p.mesh.scale.set(tW * Math.max(0.001, sc) * p.appearance, tW * Math.max(0.001, sc) * p.appearance, 0.4); return; }
            if (p.animating && !this.isDragging) { if (p.fallDelay > 0) { p.fallDelay -= 0.016; return; } p.moveProgress = Math.min(1, p.moveProgress + 0.30); const tr = OrbGeometry.getAnimatedTransform(p, this.phis), rP = tr.pos.clone().normalize().multiplyScalar(BOARD.sphereRadius + p.radialOffset); p.mesh.position.copy(rP); p.mesh.quaternion.copy(tr.quat); const s = Math.sin(tr.phi), tW = Math.max(0.35, (2 * Math.PI * BOARD.sphereRadius * s) / BOARD.columns), sf = 0.99 + 0.03 * s; p.mesh.scale.set(tW * sf * p.appearance, tW * sf * p.appearance, 1.0); if (p.moveProgress >= 1) { p.animating = false; p.moveProgress = 0; p.fromRow = p.row; p.fromCol = p.col; this.syncPiece(p); if(!this.isDragging) { p.radialOffset = -0.15; p.velocity = 0.3; this.animateInertia(p); this.playSound('bounce', 0.1); } } }
        });
        for (let i = this.particles.length-1; i >= 0; i--) { const p = this.particles[i]; p.life -= 0.04; if (p.life <= 0) { this.particlePool.remove(p.mesh); this.particles.splice(i, 1); } else { p.mesh.position.addScaledVector(p.dir, p.speed); p.mesh.rotation.x += p.rotVel.x; p.mesh.rotation.y += p.rotVel.y; p.mesh.rotation.z += p.rotVel.z; p.mesh.scale.setScalar(Math.max(0.01, p.life)); p.mesh.material.opacity = p.life; } }
        if (!this.isPaused) this.renderer.render(this.scene, this.camera);
    }
    
    applyGlobalInertia() {
        if (this.isMatching || this.isDragging || Math.abs(this.spinVelocity) < 0.1) { if (this.spinVelocity !== 0) { this.spinVelocity = 0; this.updateGrid(); this.checkMatches(); } return; }
        this.spinProgress += Math.abs(this.spinVelocity) * 0.08;
        if (this.spinProgress >= 1.0) { const dr = Math.sign(this.spinVelocity); const old = this.grid.map(r => [...r]); const ri = this.activePiece?.row, ac = this.activePiece?.col; if (this.dragMode === 'row' && ri !== undefined) { for (let c = 0; c < BOARD.columns; c++) { let p = old[ri][c]; let nc = (c + dr + BOARD.columns) % BOARD.columns; this.grid[ri][nc] = p; p.col = nc; } } else if (this.dragMode === 'col' && ac !== undefined) { const oc = (ac + BOARD.columns / 2) % BOARD.columns, rs2 = BOARD.rows * 2; for (let r = 0; r < BOARD.rows; r++) { [ac, oc].forEach(c => { let rI = c === ac ? r : (rs2 - 1 - r), nI = (rI + dr + rs2) % rs2, p = old[r][c]; if (nI < BOARD.rows) { p.row = nI; p.col = ac; this.grid[nI][ac] = p; } else { p.row = rs2 - 1 - nI; p.col = oc; this.grid[p.row][oc] = p; } }); } } this.spinProgress -= 1.0; this.playSound('move', 0.04); }
        this.pieces.forEach(p => { const aC = this.activePiece?.col, oC = (aC + BOARD.columns / 2) % BOARD.columns; if ((this.dragMode === 'row' && p.row === this.activePiece?.row) || (this.dragMode === 'col' && (p.col === aC || p.col === oC))) { p.animating = true; p.moveProgress = this.spinProgress; } });
        this.spinVelocity *= 0.94;
    }

    setupEvents() { const el = this.renderer.domElement; el.addEventListener("pointerdown", e => this.onDown(e)); window.addEventListener("pointermove", e => this.onMove(e)); window.addEventListener("pointerup", () => this.onUp()); window.addEventListener("resize", () => { this.renderer.setSize(this.container.clientWidth, this.container.clientHeight); this.updateCameraDistance(); }); document.getElementById('toggle-sound').addEventListener('click', (e) => { this.isSound = !this.isSound; e.target.innerText = this.isSound ? "ON" : "OFF"; e.target.classList.toggle('active', this.isSound); }); document.getElementById('toggle-vibrate').addEventListener('click', (e) => { this.isVibrate = !this.isVibrate; e.target.innerText = this.isVibrate ? "ON" : "OFF"; e.target.classList.toggle('active', this.isVibrate); }); const resetHandler = () => { if(confirm("초기화하시겠습니까?")) { this.resetGame(); document.getElementById('settings-overlay').classList.add('hidden'); } }; document.getElementById('game-reset-btn').addEventListener('click', resetHandler); document.getElementById('reset-btn-hud').addEventListener('click', resetHandler); document.getElementById('settings-btn-hud').addEventListener('click', () => document.getElementById('settings-overlay').classList.remove('hidden')); document.getElementById('close-settings-btn').addEventListener('click', () => document.getElementById('settings-overlay').classList.add('hidden')); const pBtn = document.getElementById('photo-btn-hud'); if (pBtn) pBtn.addEventListener('click', (e) => { e.preventDefault(); if (window.photoZone) window.photoZone.open(); }); }
    resetGame() { window.location.reload(); }
    onDown(e) { if (!this.audioCtx) this.audioCtx = new (window.AudioContext || window.webkitAudioContext)(); if (this.audioCtx.state === 'suspended') this.audioCtx.resume(); if (this.isMatching || this.pieces.some(p => p.animating)) return; const rect = this.container.getBoundingClientRect(); this.raycaster.setFromCamera({ x: ((e.clientX - rect.left) / rect.width) * 2 - 1, y: -((e.clientY - rect.top) / rect.height) * 2 + 1 }, this.camera); const hits = this.raycaster.intersectObjects(this.pieces.map(p => p.mesh)); if (hits.length > 0) { const clicked = this.pieces.find(pc => pc.mesh === hits[0].object); if(!clicked || !clicked.mesh.visible) return; this.isDragging = true; this.dragMode = null; this.dragStartPos.set(e.clientX, e.clientY); this.lastDragPos.copy(this.dragStartPos); this.dragStartTime = Date.now(); this.dragVelocity = 0; this.activePiece = clicked; this.playSound('move'); } else { this.isDraggingWhole = true; this.dragStartPos.set(e.clientX, e.clientY); this.lastDragPos.copy(this.dragStartPos); } }
    onMove(e) { if (this.isDraggingWhole) { const dx = e.clientX - this.lastDragPos.x; const dy = e.clientY - this.lastDragPos.y; this.sphereGroup.rotation.y += dx * 0.005; this.sphereGroup.rotation.x += dy * 0.005; this.lastDragPos.set(e.clientX, e.clientY); return; } if (!this.isDragging || !this.activePiece || this.isMatching) return; const SENS = 40; let dist = (this.dragMode === 'row' ? (e.clientX - this.dragStartPos.x) : (e.clientY - this.dragStartPos.y)); if (!this.dragMode) { if (Math.abs(e.clientX-this.dragStartPos.x) > 10 || Math.abs(e.clientY-this.dragStartPos.y) > 10) this.dragMode = Math.abs(e.clientX-this.dragStartPos.x) > Math.abs(e.clientY-this.dragStartPos.y) ? 'row' : 'col'; return; } let moveStep = dist / SENS; const sS = Math.trunc(moveStep); if (sS !== 0) { const dr = Math.sign(sS); for (let i = 0; i < Math.abs(sS); i++) { const old = this.grid.map(r => [...r]); if (this.dragMode === 'row') { const ri = this.activePiece.row; for (let c = 0; c < BOARD.columns; c++) { let p = old[ri][c]; let nc = (c + dr + BOARD.columns) % BOARD.columns; this.grid[ri][nc] = p; p.col = nc; } } else { const ac = this.activePiece.col, oc = (ac + BOARD.columns / 2) % BOARD.columns, rs2 = BOARD.rows * 2; for (let r = 0; r < BOARD.rows; r++) { [ac, oc].forEach(c => { let rI = c === ac ? r : (rs2 - 1 - r), nI = (rI + dr + rs2) % rs2, p = old[r][c]; if (nI < BOARD.rows) { p.row = nI; p.col = ac; this.grid[nI][ac] = p; } else { p.row = rs2 - 1 - nI; p.col = oc; this.grid[p.row][oc] = p; } }); } } this.updateGrid(); this.pieces.forEach(p => { p.fromRow = p.row; p.fromCol = p.col; p.moveProgress = 0; }); this.dragStartPos.x += (this.dragMode === 'row' ? (dr * SENS) : 0); this.dragStartPos.y += (this.dragMode === 'col' ? (dr * SENS) : 0); this.playSound('move'); } dist = (this.dragMode === 'row' ? (e.clientX - this.dragStartPos.x) : (e.clientY - this.dragStartPos.y)); moveStep = dist / SENS; } const now = Date.now(); const dt = now - this.dragStartTime; if (dt > 10) { const currentDist = (this.dragMode === 'row' ? (e.clientX - this.lastDragPos.x) : (e.clientY - this.lastDragPos.y)); this.dragVelocity = (currentDist / dt) * 16; this.lastDragPos.set(e.clientX, e.clientY); this.dragStartTime = now; } this.pieces.forEach(p => { const aC = this.activePiece.col, oC = (aC + BOARD.columns / 2) % BOARD.columns; let m = false; const dir = Math.sign(moveStep) || 1; if (this.dragMode === 'row' && p.row === this.activePiece.row) { p.toCol = (p.col + dir + BOARD.columns) % BOARD.columns; p.toRow = p.row; m = true; } else if (this.dragMode === 'col' && (p.col === aC || p.col === oC)) { const rs2 = BOARD.rows * 2; let rI = p.col === aC ? p.row : (rs2 - 1 - p.row), nI = (rI + dir + rs2) % rs2; if (nI < BOARD.rows) { p.toRow = nI; p.toCol = aC; } else { p.toRow = rs2 - 1 - nI; p.toCol = oC; } m = true; } if (m) { p.isMoving = true; p.moveProgress = Math.abs(moveStep % 1); p.fromRow = p.row; p.fromCol = p.col; const tr = OrbGeometry.getAnimatedTransform(p, this.phis); const rP = tr.pos.clone().normalize().multiplyScalar(BOARD.sphereRadius + p.radialOffset); p.mesh.position.copy(rP); p.mesh.quaternion.copy(tr.quat); const s = Math.sin(tr.phi), tW = Math.max(0.35, (2 * Math.PI * BOARD.sphereRadius * s) / BOARD.columns), sf = 0.99 + 0.03 * s; p.mesh.scale.set(tW * sf * p.appearance, tW * sf * p.appearance, 1.0); } else { this.syncPiece(p); } }); }
    onUp() { if (this.isDraggingWhole) { this.isDraggingWhole = false; return; } if (this.isDragging) { let moved = false; this.pieces.forEach(p => { if (p.isMoving) { moved = true; const f = p.moveProgress > 0.5; p.row = f ? p.toRow : p.fromRow; p.col = f ? p.toCol : p.fromCol; p.isMoving = false; p.animating = true; } }); this.updateGrid(); if (moved) this.playSound('land', 0.1); if (Math.abs(this.dragVelocity) > 5) { this.spinVelocity = this.dragVelocity * 0.15; } else { setTimeout(() => this.checkMatches(), 180); } } this.isDragging = false; this.activePiece = null; }
    checkStageClear() { if (this.score >= this.stage * this.stageScoreMax) { this.stage++; document.getElementById('stage-val').innerText = String(this.stage).padStart(2, '0'); this.showStageClear(); } }
}
