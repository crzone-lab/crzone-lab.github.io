/**
 * Fruit Rabbit Orb Puzzle - v37.76.0 [STABLE SYMMETRIC INTERPOLATION]
 * ----------------------------------------------------------------
 * 1. Twist Fix: Manual lookAt(0,0,0) ensures absolute pole-aligned orientation.
 * 2. Loop Fix: 42-slot pointer-swap loop prevents piece pooling and gaps.
 * 3. Drag Fix: Continuous looping drag allows infinite multi-slot rotation.
 * 4. Spec Fix: Minimal one-mesh-per-slot integrity (No cloning).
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
        
        this.grid = []; // Pointer-based grid
        this.phis = this.generateConformalPhis();
        this.init();
    }

    generateConformalPhis() {
        const phis = [Math.PI / 2], step = (2 * Math.PI) / BOARD.columns;
        let p = Math.PI / 2;
        // வடக்கு முனை வரை 10 வரிசைகளை உருவாக்குக (Generate 10 rows towards north pole)
        while (phis.length < 11) {
            let avgStep = (Math.sin(p) + Math.sin(Math.max(0.001, p - Math.sin(p) * step))) / 2 * step;
            p -= avgStep; phis.unshift(p);
        }
        // [V37.77] MIRROR SYMMETRY: Copy northern phis to southern for perfect polar balance
        const nLimit = phis.length - 1; // 10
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

        this.setupMaterials();
        this.createCore();
        this.createPieces();
        this.setupLights();
        this.setupEvents();
        this.animate();
    }

    setupMaterials() {
        PALETTE.forEach(c => this.materials.set(c.id, new THREE.MeshPhysicalMaterial({ color: c.color, roughness: 0.1, metalness: 0, clearcoat: 0.3 })));
    }

    createCore() {
        this.sphereGroup.add(new THREE.Mesh(new THREE.SphereGeometry(BOARD.coreRadius, 64, 64), new THREE.MeshBasicMaterial({ color: "#000000" })));
    }

    getSphereCellTransform(row, col) {
        const ri = Math.max(0, Math.min(this.phis.length - 1, row));
        const phi = this.phis[ri], theta = (col / BOARD.columns) * Math.PI * 2;
        const x = Math.cos(theta) * Math.sin(phi) * BOARD.sphereRadius;
        const z = -Math.sin(theta) * Math.sin(phi) * BOARD.sphereRadius;
        const y = Math.cos(phi) * BOARD.sphereRadius;
        const pos = new THREE.Vector3(x, y, z);
        
        // [V37.76] TWIST-FREE ORIENTATION: Forced lookAt ensures North-Up stability
        const dummy = new THREE.Object3D(); dummy.position.copy(pos); dummy.lookAt(0, 0, 0); dummy.rotateY(Math.PI);
        const quat = dummy.quaternion.clone();
        return { pos, quat, phi };
    }

    createPieces() {
        const shape = new THREE.Shape(); const size = 1.0, r = BOARD.roundness, s = size / 2 - r;
        shape.moveTo(s, size / 2); shape.absarc(s, s, r, 0, Math.PI / 2, false); shape.absarc(-s, s, r, Math.PI / 2, Math.PI, false); shape.absarc(-s, -s, r, Math.PI, Math.PI * 1.5, false); shape.absarc(s, -s, r, Math.PI * 1.5, Math.PI * 2, false);
        const geo = new THREE.ExtrudeGeometry(shape, { depth: BOARD.cubeD, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 6 }); geo.center();
        const posAttr = geo.attributes.position, sBase = BOARD.coreRadius / BOARD.sphereRadius;
        for (let i = 0; i < posAttr.count; i++) { if (posAttr.getZ(i) < 0) { posAttr.setX(i, posAttr.getX(i) * sBase); posAttr.setY(i, posAttr.getY(i) * sBase); } }

        for (let r = 0; r < BOARD.rows; r++) {
            this.grid[r] = [];
            for (let c = 0; c < BOARD.columns; c++) {
                const mesh = new THREE.Mesh(geo, this.materials.get(PALETTE[Math.floor(Math.random() * PALETTE.length)].id));
                const piece = { id: `p_${r}_${c}`, mesh, row: r, col: c, fromRow: r, fromCol: c, toRow: r, toCol: c, animating: false, moveProgress: 0 };
                this.sphereGroup.add(mesh); this.pieces.push(piece); this.grid[r][c] = piece;
                this.syncPiece(piece);
            }
        }
    }

    syncPiece(p) {
        const tr = this.getSphereCellTransform(p.row, p.col);
        p.mesh.position.copy(tr.pos); p.mesh.quaternion.copy(tr.quat);
        const tW = (2 * Math.PI * BOARD.sphereRadius * Math.sin(tr.phi)) / BOARD.columns;
        p.mesh.scale.set(tW * 1.04, tW * 1.04, 1.0);
    }

    getAnimatedSphereTransform(piece) {
        const start = this.getSphereCellTransform(piece.fromRow, piece.fromCol);
        const end = this.getSphereCellTransform(piece.toRow, piece.toCol);
        const t = Math.max(0, Math.min(1, piece.moveProgress));
        const pos = start.pos.clone().lerp(end.pos, t).normalize().multiplyScalar(BOARD.sphereRadius);
        const quat = start.quat.clone().slerp(end.quat, t);
        return { pos, quat, phi: THREE.MathUtils.lerp(start.phi, end.phi, t) };
    }

    setupLights() { this.scene.add(new THREE.AmbientLight(0xffffff, 1.4)); const dl = new THREE.DirectionalLight(0xffffff, 1.3); dl.position.set(10, 20, 15); this.scene.add(dl); }

    setupEvents() {
        const el = this.renderer.domElement; el.style.touchAction = "none";
        el.addEventListener("pointerdown", e => this.onDown(e)); window.addEventListener("pointermove", e => this.onMove(e)); window.addEventListener("pointerup", () => this.onUp()); window.addEventListener("resize", () => { this.camera.aspect = this.container.clientWidth / this.container.clientHeight; this.camera.updateProjectionMatrix(); this.renderer.setSize(this.container.clientWidth, this.container.clientHeight); });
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

        const SENS = 60, dist = (this.dragMode === 'row' ? dx : dy), moveStep = dist / SENS;
        const shift = Math.floor(moveStep), progress = Math.abs(moveStep - shift), dir = dist > 0 ? 1 : -1;

        if (Math.abs(moveStep) >= 1.0) {
            const oldGrid = this.grid.map(r => [...r]);
            if (this.dragMode === 'row') {
                const ri = this.activePiece.row;
                for (let c = 0; c < 22; c++) { let nc = (c + dir + 22) % 22; this.grid[ri][nc] = oldGrid[ri][c]; this.grid[ri][nc].col = nc; }
                this.dragStartPos.x += (dir * SENS);
            } else {
                const actC = this.activePiece.col, oppC = (actC + 11) % 22;
                for (let r = 0; r < 21; r++) {
                    [actC, oppC].forEach(c => {
                        let ringIdx = c === actC ? r : (41 - r);
                        let nIdx = (ringIdx + dir + 42) % 42;
                        let p = oldGrid[r][c];
                        if (nIdx < 21) { this.grid[nIdx][actC] = p; p.row = nIdx; p.col = actC; }
                        else { this.grid[41 - nIdx][oppC] = p; p.row = 41 - nIdx; p.col = oppC; }
                    });
                }
                this.dragStartPos.y += (dir * SENS);
            }
            return;
        }

        this.pieces.forEach(p => {
            const actC = this.activePiece.col, oppC = (actC + 11) % 22;
            let moving = false;
            if (this.dragMode === 'row' && p.row === this.activePiece.row) {
                p.fromCol = p.col; p.toCol = (p.col + dir + 22) % 22; p.fromRow = p.toRow = p.row; moving = true; p.moveProgress = progress;
            } else if (this.dragMode === 'col' && (p.col === actC || p.col === oppC)) {
                let rIdx = p.col === actC ? p.row : (41 - p.row);
                let nIdx = (rIdx + dir + 42) % 42;
                p.fromRow = p.row; p.fromCol = p.col;
                if (nIdx < 21) { p.toRow = nIdx; p.toCol = actC; } else { p.toRow = 41 - nIdx; p.toCol = oppC; }
                moving = true; p.moveProgress = progress;
            }
            
            p.isMoving = moving;
            if (p.isMoving) {
                const { pos, quat, phi } = this.getAnimatedSphereTransform(p);
                p.mesh.position.copy(pos); p.mesh.quaternion.copy(quat);
                const tW = (2 * Math.PI * BOARD.sphereRadius * Math.sin(phi)) / BOARD.columns; p.mesh.scale.set(tW * 1.01, tW * 1.01, 1.0);
            } else {
                this.syncPiece(p); // SYNC BACKGROUND PIECES
            }
        });
    }

    onUp() {
        if (this.isDragging) {
            this.pieces.forEach(p => { if (p.isMoving) { const final = p.moveProgress > 0.5; p.row = final ? p.toRow : p.fromRow; p.col = final ? p.toCol : p.fromCol; p.isMoving = false; p.animating = true; } });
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
                const tW = (2 * Math.PI * BOARD.sphereRadius * Math.sin(phi)) / BOARD.columns; p.mesh.scale.set(tW * 1.01, tW * 1.01, 1.0);
                if (p.moveProgress >= 1) { p.animating = false; p.moveProgress = 0; p.fromRow = p.row; p.fromCol = p.col; this.syncPiece(p); }
            }
        });
        this.renderer.render(this.scene, this.camera);
    }
}
new OrbPuzzleEngine('orb-canvas-container');
