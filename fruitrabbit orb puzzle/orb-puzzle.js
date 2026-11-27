/**
 * Fruit Rabbit Orb Puzzle - v37.81.1 [SLENDER ROUND FACE & GAP FIX]
 * ----------------------------------------------------------------
 * 1. Roundness Fix: Reverted outer radius to 0.25.
 * 2. Face Fix: Balanced Bevel (0.06) to make the front bend smooth but slender.
 * 3. Scale Fix: Reverted to 1.04 to prevent "too big" mess.
 * 4. Sync Fix: Enhanced background piece rendering to eliminate scroll gaps.
 * ----------------------------------------------------------------
 */

const BOARD = {
    rows: 21, columns: 22,
    sphereRadius: 3.8, coreRadius: 3.3,
    cubeW: 1.0, cubeH: 1.0, cubeD: 0.5, roundness: 0.25
};

const PALETTE = [
    { id: "cyan", color: "#00e5ff" }, { id: "yellow", color: "#ffea00" },
    { id: "green", color: "#76ff03" }, { id: "orange", color: "#ff9100" },
    { id: "pink", color: "#ff4081" }, { id: "purple", color: "#d500f9" },
    { id: "blue", color: "#2979ff" }, { id: "red", color: "#ff1744" }
];

class OrbPuzzleEngine {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        if (!this.container) return;
        this.container.innerHTML = '';
        if (window.activeOrbEngine) cancelAnimationFrame(window.activeOrbEngine.animId);
        window.activeOrbEngine = this;

        this.pieces = []; this.materials = new Map();
        this.isDragging = false; this.isDraggingWhole = false;
        this.dragMode = null; this.activePiece = null;
        this.dragStartPos = new THREE.Vector2(); this.lastDragPos = new THREE.Vector2();
        
        this.grid = [];
        this.phis = this.generateConformalPhis();
        this.init();
    }

    generateConformalPhis() {
        const phis = [Math.PI / 2], step = (2 * Math.PI) / BOARD.columns;
        let p = Math.PI / 2;
        while (phis.length < 11) {
            let avgStep = (Math.sin(p) + Math.sin(Math.max(0.001, p - Math.sin(p) * step))) / 2 * step;
            p -= avgStep; phis.unshift(p);
        }
        const nLimit = phis.length - 1; 
        for (let i = 0; i < nLimit; i++) { phis.push(Math.PI - phis[nLimit - 1 - i]); }
        return phis;
    }

    init() {
        this.scene = new THREE.Scene();
        this.camera = new THREE.PerspectiveCamera(35, this.container.clientWidth / this.container.clientHeight, 0.1, 1000);
        this.camera.position.z = 18;
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);
        this.sphereGroup = new THREE.Group();
        this.scene.add(this.sphereGroup);
        this.raycaster = new THREE.Raycaster();
        this.setupMaterials(); this.createCore(); this.createPieces(); this.setupLights(); this.setupEvents(); this.animate();
    }

    setupMaterials() { PALETTE.forEach(c => this.materials.set(c.id, new THREE.MeshPhysicalMaterial({ color: c.color, roughness: 0.1, metalness: 0, clearcoat: 0.3 }))); }
    createCore() { this.sphereGroup.add(new THREE.Mesh(new THREE.SphereGeometry(BOARD.coreRadius, 64, 64), new THREE.MeshBasicMaterial({ color: "#000000" }))); }

    getSphereCellTransform(row, col) {
        let phi;
        const rCount = this.phis.length;
        if (Number.isInteger(row)) {
            phi = this.phis[Math.max(0, Math.min(rCount - 1, row))];
        } else {
            const i = Math.floor(row), f = row - i;
            const p1 = this.phis[Math.max(0, Math.min(rCount - 1, i))];
            const p2 = this.phis[Math.max(0, Math.min(rCount - 1, i + 1))];
            phi = THREE.MathUtils.lerp(p1, p2, f);
        }
        const theta = (col / BOARD.columns) * Math.PI * 2;
        const x = Math.cos(theta) * Math.sin(phi) * BOARD.sphereRadius;
        const z = -Math.sin(theta) * Math.sin(phi) * BOARD.sphereRadius;
        const y = Math.cos(phi) * BOARD.sphereRadius;
        const pos = new THREE.Vector3(x, y, z);
        const dummy = new THREE.Object3D(); dummy.position.copy(pos); dummy.lookAt(0, 0, 0); dummy.rotateY(Math.PI);
        return { pos, quat: dummy.quaternion.clone(), phi };
    }

    createPieces() {
        const shape = new THREE.Shape(); const size = 1.0, r = BOARD.roundness, s = size / 2 - r;
        shape.moveTo(s, size / 2); shape.absarc(s, s, r, 0, Math.PI / 2, false); shape.absarc(-s, s, r, Math.PI / 2, Math.PI, false); shape.absarc(-s, -s, r, Math.PI, Math.PI * 1.5, false); shape.absarc(s, -s, r, Math.PI * 1.5, Math.PI * 2, false);
        // [V37.81] MODERATE SOFT BEND: 0.06 bevelThickness for soft face-side transition without size bloat
        const geo = new THREE.ExtrudeGeometry(shape, { depth: BOARD.cubeD, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 12 }); geo.center();
        const sBase = BOARD.coreRadius / BOARD.sphereRadius, posAttr = geo.attributes.position;
        for (let i = 0; i < posAttr.count; i++) { if (posAttr.getZ(i) < 0) { posAttr.setX(i, posAttr.getX(i) * sBase); posAttr.setY(i, posAttr.getY(i) * sBase); } }

        for (let r = 0; r < BOARD.rows; r++) {
            this.grid[r] = [];
            for (let c = 0; c < BOARD.columns; c++) {
                const mesh = new THREE.Mesh(geo, this.materials.get(PALETTE[Math.floor(Math.random() * PALETTE.length)].id));
                const piece = { id: `p_${r}_${c}`, mesh, row: r, col: c, fromRow: r, fromCol: c, toRow: r, toCol: c, animating: false, moveProgress: 0 };
                this.sphereGroup.add(mesh); this.pieces.push(piece); this.grid[r][c] = piece; this.syncPiece(piece);
            }
        }
    }

    syncPiece(p) {
        const tr = this.getSphereCellTransform(p.row, p.col);
        p.mesh.position.copy(tr.pos); p.mesh.quaternion.copy(tr.quat);
        // [V37.84] TIGHT FIT: 0.99 at poles, 1.02 at equator
        // [V37.86.1] R-FRONT FIX: Calculate distance from center to front face for accurate size, no clamp to prevent overlap, scale adjusted to be +2% larger
        const rFront = BOARD.sphereRadius + BOARD.cubeD / 2;
        const s = Math.sin(tr.phi);
        const tW = (2 * Math.PI * rFront * s) / BOARD.columns;
        const sf = 0.95 + 0.03 * s;
        p.mesh.scale.set(tW * sf, tW * sf, 1.0);
    }

    /** [V37.86] CORE FIX: Synchronize GRID array with PIECE properties to prevent desync gaps */
    updateGrid() {
        for (let r = 0; r < BOARD.rows; r++) this.grid[r].fill(null);
        this.pieces.forEach(p => {
            if (p.row >= 0 && p.row < BOARD.rows && p.col >= 0 && p.col < BOARD.columns) {
                this.grid[p.row][p.col] = p;
            }
        });
    }

    /** [V37.82] INTERPOLATION ENGINE: Handles surface-locked movement for Both Row & Col scroll */
    /** [V37.82.1] TARGETED FIX: Zero-Gaps & Null-Safety */
    getAnimatedSphereTransform(p) {
        let fC = p.fromCol, tC = p.toCol;
        let fR = p.fromRow, tR = p.toRow;
        const t = Math.max(0, Math.min(1, p.moveProgress));

        if (p.fromRow === p.toRow) { // Horizontal scroll (Row)
            // [V37.85] DIRECT THETA CALC: Bypasses complex wrap-logic to prevent gaps
            const fR = p.fromRow;
            const progress = Math.max(0, Math.min(1, p.moveProgress));
            const start = this.getSphereCellTransform(fR, p.fromCol);
            
            // Calculate continuous col and theta
            const dist = (p.toCol - p.fromCol);
            let dir = dist;
            if (Math.abs(dist) > BOARD.columns / 2) {
                dir = dist > 0 ? (dist - BOARD.columns) : (dist + BOARD.columns);
            }
            const currCol = p.fromCol + dir * progress;
            const theta = (currCol / BOARD.columns) * Math.PI * 2;
            
            const x = Math.cos(theta) * Math.sin(start.phi) * BOARD.sphereRadius;
            const z = -Math.sin(theta) * Math.sin(start.phi) * BOARD.sphereRadius;
            const y = Math.cos(start.phi) * BOARD.sphereRadius;
            const pos = new THREE.Vector3(x, y, z);
            
            const dummy = new THREE.Object3D(); dummy.position.copy(pos); dummy.lookAt(0, 0, 0); dummy.rotateY(Math.PI);
            return { pos, quat: dummy.quaternion.clone(), phi: start.phi };
        } else {
            // Vertical Great Circle Interpolation (Safe from Null)
            const rSize = BOARD.rows * 2;
            const colA = p.fromCol, colB = (colA + BOARD.columns / 2) % BOARD.columns;
            
            let fIdx = p.fromRow; // We know fromRow to toRow is the path
            let tIdx = (p.toCol === colA) ? p.toRow : (rSize - 1 - p.toRow);
            if (p.fromCol !== colA) fIdx = rSize - 1 - fR;

            if (Math.abs(fIdx - tIdx) > rSize / 2) { if (fIdx < tIdx) fIdx += rSize; else tIdx += rSize; }
            const currIdx = THREE.MathUtils.lerp(fIdx, tIdx, t);
            const mIdx = (currIdx + rSize) % rSize;
            
            let row, col;
            if (mIdx < BOARD.rows) { row = mIdx; col = colA; }
            else { row = (rSize - 1 - mIdx); col = colB; }
            return this.getSphereCellTransform(row, col);
        }
    }

    setupLights() { this.scene.add(new THREE.AmbientLight(0xffffff, 1.4)); const dl = new THREE.DirectionalLight(0xffffff, 1.3); dl.position.set(10, 20, 15); this.scene.add(dl); }

    setupEvents() {
        const el = this.renderer.domElement; el.style.touchAction = "none";
        el.addEventListener("pointerdown", e => this.onDown(e)); window.addEventListener("pointermove", e => this.onMove(e)); window.addEventListener("pointerup", () => this.onUp());
    }

    onDown(e) {
        if (this.pieces.some(p => p.animating)) return;
        const rect = this.container.getBoundingClientRect();
        this.raycaster.setFromCamera({ x: ((e.clientX - rect.left) / rect.width) * 2 - 1, y: -((e.clientY - rect.top) / rect.height) * 2 + 1 }, this.camera);
        const hits = this.raycaster.intersectObjects(this.pieces.map(p => p.mesh));
        if (hits.length > 0) {
            this.isDragging = true; this.dragMode = null; this.dragStartPos.set(e.clientX, e.clientY); this.lastDragPos.set(e.clientX, e.clientY);
            this.activePiece = this.pieces.find(pc => pc.mesh === hits[0].object);
        } else { this.isDraggingWhole = true; this.lastDragPos.set(e.clientX, e.clientY); }
    }

    onMove(e) {
        if (this.isDraggingWhole) {
            const dx = e.clientX - this.lastDragPos.x, dy = e.clientY - this.lastDragPos.y; this.lastDragPos.set(e.clientX, e.clientY);
            const qX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), dx * 0.005), qY = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), dy * 0.005);
            this.sphereGroup.quaternion.premultiply(qX).multiply(qY); return;
        }
        if (!this.isDragging || !this.activePiece) return;
        let dx = e.clientX - this.dragStartPos.x, dy = e.clientY - this.dragStartPos.y;
        if (!this.dragMode) { if (Math.abs(dx) > 10 || Math.abs(dy) > 10) this.dragMode = Math.abs(dx) > Math.abs(dy) ? 'row' : 'col'; return; }

        const SENS = 60, dist = (this.dragMode === 'row' ? dx : dy);
        const moveStep = dist / SENS;
        const dir = dist > 0 ? 1 : -1;
        const progress = Math.abs(moveStep) % 1.0;

        if (Math.abs(moveStep) >= 1.0) {
            const oldGrid = this.grid.map(r => [...r]);
            if (this.dragMode === 'row') {
                const ri = this.activePiece.row;
                for (let c = 0; c < BOARD.columns; c++) { let nc = (c + dir + BOARD.columns) % BOARD.columns; this.grid[ri][nc] = oldGrid[ri][c]; this.grid[ri][nc].col = nc; }
                this.dragStartPos.x += (dir * SENS);
            } else {
                const actC = this.activePiece.col, oppC = (actC + BOARD.columns / 2) % BOARD.columns;
                const ringSize = BOARD.rows * 2;
                for (let r = 0; r < BOARD.rows; r++) {
                    [actC, oppC].forEach(c => {
                        let rIdx = c === actC ? r : (ringSize - 1 - r), nIdx = (rIdx + dir + ringSize) % ringSize;
                        let p = oldGrid[r][c];
                        if (nIdx < BOARD.rows) { this.grid[nIdx][actC] = p; p.row = nIdx; p.col = actC; }
                        else { this.grid[ringSize - 1 - nIdx][oppC] = p; p.row = ringSize - 1 - nIdx; p.col = oppC; }
                    });
                }
                this.dragStartPos.y += (dir * SENS);
            }
            this.updateGrid();
            this.pieces.forEach(p => this.syncPiece(p)); return;
        }

        this.pieces.forEach(p => {
            const actC = this.activePiece.col, oppC = (actC + BOARD.columns / 2) % BOARD.columns;
            let moving = false;
            if (this.dragMode === 'row' && p.row === this.activePiece.row) {
                p.fromCol = p.col; p.toCol = (p.col + dir + BOARD.columns) % BOARD.columns; p.fromRow = p.toRow = p.row; moving = true; p.moveProgress = progress;
            } else if (this.dragMode === 'col' && (p.col === actC || p.col === oppC)) {
                let rIdx = p.col === actC ? p.row : (BOARD.rows * 2 - 1 - p.row), nIdx = (rIdx + dir + BOARD.rows * 2) % (BOARD.rows * 2);
                p.fromRow = p.row; p.fromCol = p.col;
                if (nIdx < BOARD.rows) { p.toRow = nIdx; p.toCol = actC; } else { p.toRow = BOARD.rows * 2 - 1 - nIdx; p.toCol = oppC; }
                moving = true; p.moveProgress = progress;
            }
            p.isMoving = moving;
            if (p.isMoving) {
                const { pos, quat, phi } = this.getAnimatedSphereTransform(p);
                p.mesh.position.copy(pos); p.mesh.quaternion.copy(quat);
                const rFront = BOARD.sphereRadius + BOARD.cubeD / 2;
                const s = Math.sin(phi);
                const tW = (2 * Math.PI * rFront * s) / BOARD.columns;
                const sf = 0.95 + 0.03 * s;
                p.mesh.scale.set(tW * sf, tW * sf, 1.0);
            } else { this.syncPiece(p); }
        });
    }

    onUp() {
        if (this.isDragging) {
            this.pieces.forEach(p => { if (p.isMoving) { const final = p.moveProgress > 0.5; p.row = final ? p.toRow : p.fromRow; p.col = final ? p.toCol : p.fromCol; p.isMoving = false; p.animating = true; } });
            this.updateGrid();
        }
        this.isDragging = false; this.isDraggingWhole = false; this.activePiece = null;
    }

    animate() {
        this.animId = requestAnimationFrame(() => this.animate());
        this.pieces.forEach(p => {
            if (p.animating && !this.isDragging) {
                p.moveProgress = Math.min(1, p.moveProgress + 0.1);
                const { pos, quat, phi } = this.getAnimatedSphereTransform(p);
                p.mesh.position.copy(pos); p.mesh.quaternion.copy(quat);
                const rFront = BOARD.sphereRadius + BOARD.cubeD / 2;
                const s = Math.sin(phi);
                const tW = (2 * Math.PI * rFront * s) / BOARD.columns;
                const sf = 0.95 + 0.03 * s;
                p.mesh.scale.set(tW * sf, tW * sf, 1.0);
                if (p.moveProgress >= 1) { p.animating = false; p.moveProgress = 0; p.fromRow = p.row; p.fromCol = p.col; this.syncPiece(p); }
            }
        });
        this.renderer.render(this.scene, this.camera);
    }
}
new OrbPuzzleEngine('orb-canvas-container');
