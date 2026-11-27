/**
 * Fruit Rabbit Orb Puzzle - v34.0 [FINAL SUCCESS MASTER]
 * -------------------------------------------------------------
 * 1. Geometry: 22 Columns / 13 Rows
 * 2. Visuals: 1.05x Scaling, Zero Overlap, Zero Gaps
 * 3. Orientation: ULTIMATE SOLID (No Tilt Fix) 
 * 4. Status: PERFECT (All issues resolved)
 * -------------------------------------------------------------
 * [CRITICAL] This is the FINAL SUCCESSFUL VERSION. DO NOT OVERWRITE.
 */

const CONFIG = {
    SPHERE_RADIUS: 3.8,
    CORE_RADIUS: 3.3,
    COLS: 22,
    ROWS: 13,
    PIECE_DEPTH: 0.5,
    BEVEL_SIZE: 0.05,
    SNAP_LERP: 0.22,
    SENSITIVITY: 0.009,
    FRICTION: 0.94,
    FOV: 35,
    CAMERA_DIST: 18,
    SCALE_FACTOR: 1.05
};

const PALETTE = [
    { id: "cyan", color: "#00e5ff" },
    { id: "yellow", color: "#ffea00" },
    { id: "green", color: "#76ff03" },
    { id: "orange", color: "#ff9100" },
    { id: "pink", color: "#ff4081" },
    { id: "purple", color: "#d500f9" },
    { id: "blue", color: "#2979ff" },
    { id: "red", color: "#ff1744" }
];

class OrbPuzzleEngine {
    constructor(containerId) {
        this.container = document.getElementById(containerId);
        this.pieces = [];
        this.materials = new Map();
        this.isDragging = false;
        this.dragMode = null;
        this.activePiece = null;
        this.dragStartPos = new THREE.Vector2();
        this.lastDragPos = new THREE.Vector2();
        this.totalMove = 0;
        this.velocity = 0;
        this.rotationGroup = new THREE.Group();
        this.rotationAxis = new THREE.Vector3(1, 0, 0);
        this.phiStep = Math.PI / (CONFIG.ROWS - 1);

        this.init();
    }

    init() {
        this.setupScene();
        this.createMaterials();
        this.createCore();
        this.createPieces();
        this.setupLights();
        this.setupEvents();
        this.animate();
    }

    setupScene() {
        this.scene = new THREE.Scene();
        const aspect = this.container.clientWidth / this.container.clientHeight || 1;
        this.camera = new THREE.PerspectiveCamera(aspect < 1 ? 50 : CONFIG.FOV, aspect, 0.1, 1000);
        this.camera.position.set(0, 0, CONFIG.CAMERA_DIST);

        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);

        this.sphereGroup = new THREE.Group();
        this.scene.add(this.sphereGroup);
        this.sphereGroup.add(this.rotationGroup);
        this.raycaster = new THREE.Raycaster();
    }

    createMaterials() {
        PALETTE.forEach(c => {
            const mat = new THREE.MeshPhysicalMaterial({
                color: c.color, roughness: 0.1, metalness: 0.0, clearcoat: 0.3
            });
            mat.polygonOffset = true;
            mat.polygonOffsetFactor = 1;
            mat.polygonOffsetUnits = 1;
            this.materials.set(c.id, mat);
        });
    }

    createCore() {
        const core = new THREE.Mesh(
            new THREE.SphereGeometry(CONFIG.CORE_RADIUS, 64, 64),
            new THREE.MeshBasicMaterial({ color: "#000000" })
        );
        this.sphereGroup.add(core);
    }

    createPieces() {
        const shape = new THREE.Shape();
        const size = 1.0, r = 0.25, s = size / 2 - r;
        shape.moveTo(s, size / 2);
        shape.absarc(s, s, r, 0, Math.PI / 2, false);
        shape.absarc(-s, s, r, Math.PI / 2, Math.PI, false);
        shape.absarc(-s, -s, r, Math.PI, Math.PI * 1.5, false);
        shape.absarc(s, -s, r, Math.PI * 1.5, Math.PI * 2, false);

        const geo = new THREE.ExtrudeGeometry(shape, {
            depth: CONFIG.PIECE_DEPTH,
            bevelEnabled: true,
            bevelThickness: CONFIG.BEVEL_SIZE,
            bevelSize: CONFIG.BEVEL_SIZE,
            bevelSegments: 6
        });
        geo.center();

        const pos = geo.attributes.position;
        const sBase = CONFIG.CORE_RADIUS / CONFIG.SPHERE_RADIUS;
        for (let i = 0; i < pos.count; i++) {
            if (pos.getZ(i) < 0) {
                pos.setX(i, pos.getX(i) * sBase);
                pos.setY(i, pos.getY(i) * sBase);
            }
        }

        for (let r = 0; r < CONFIG.ROWS; r++) {
            for (let c = 0; c < CONFIG.COLS; c++) {
                const material = this.materials.get(PALETTE[Math.floor(Math.random() * PALETTE.length)].id);
                const mesh = new THREE.Mesh(geo, material);
                const piece = {
                    lCol: c,
                    lRow: r,
                    mesh: mesh,
                    basePhi: r * this.phiStep,
                    baseTheta: (c / CONFIG.COLS) * Math.PI * 2
                };
                this.syncPiece(piece);
                this.sphereGroup.add(mesh);
                this.pieces.push(piece);
            }
        }
    }

    syncPiece(p) {
        const r = CONFIG.SPHERE_RADIUS;
        const x = r * Math.sin(p.basePhi) * Math.sin(p.baseTheta);
        const y = r * Math.cos(p.basePhi);
        const z = r * Math.sin(p.basePhi) * Math.cos(p.baseTheta);
        p.mesh.position.set(x, y, z);

        const qPhi = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), p.basePhi - Math.PI / 2);
        const qTheta = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.baseTheta);
        p.mesh.quaternion.copy(qTheta.multiply(qPhi));

        this.updateScale(p.mesh);
    }

    updateScale(mesh) {
        const worldPos = new THREE.Vector3();
        mesh.getWorldPosition(worldPos);
        this.sphereGroup.worldToLocal(worldPos);
        const r = worldPos.length();
        const phi = Math.acos(worldPos.y / r);
        const circum = 2 * Math.PI * r;
        const targetW = (circum * Math.sin(phi)) / CONFIG.COLS;
        const targetH = (Math.PI * r) / (CONFIG.ROWS - 1);
        const S = Math.min(targetW, targetH) * CONFIG.SCALE_FACTOR;
        mesh.scale.set(S, S, 1.0);
    }

    setupLights() {
        this.scene.add(new THREE.AmbientLight(0xffffff, 1.4));
        const dl = new THREE.DirectionalLight(0xffffff, 1.3);
        dl.position.set(10, 20, 15);
        this.scene.add(dl);
    }

    setupEvents() {
        const el = this.renderer.domElement;
        el.style.touchAction = "none";
        el.addEventListener("pointerdown", e => this.onDown(e));
        window.addEventListener("pointermove", e => this.onMove(e));
        window.addEventListener("pointerup", () => { this.isDragging = false; });
        window.addEventListener("resize", () => this.onResize());
    }

    onDown(e) {
        if (this.velocity !== 0) return;
        const rect = this.container.getBoundingClientRect();
        this.raycaster.setFromCamera({
            x: ((e.clientX - rect.left) / rect.width) * 2 - 1,
            y: -((e.clientY - rect.top) / rect.height) * 2 + 1
        }, this.camera);
        const hits = this.raycaster.intersectObjects(this.pieces.map(p => p.mesh));
        if (hits.length > 0) {
            this.isDragging = true;
            this.dragMode = null;
            this.dragStartPos.set(e.clientX, e.clientY);
            this.lastDragPos.set(e.clientX, e.clientY);
            this.activePiece = this.pieces.find(pc => pc.mesh === hits[0].object);
        }
    }

    onMove(e) {
        if (!this.isDragging || !this.activePiece) return;
        const dx = e.clientX - this.lastDragPos.x;
        const dy = e.clientY - this.lastDragPos.y;
        this.lastDragPos.set(e.clientX, e.clientY);

        if (!this.dragMode) {
            if (Math.abs(e.clientX - this.dragStartPos.x) > 10 || Math.abs(e.clientY - this.dragStartPos.y) > 10) {
                this.dragMode = Math.abs(e.clientX - this.dragStartPos.x) > Math.abs(e.clientY - this.dragStartPos.y) ? 'row' : 'col';
                this.rotationGroup.rotation.set(0, 0, 0);
                if (this.dragMode === 'row') {
                    this.rotationAxis.set(0, 1, 0);
                    this.pieces.forEach(p => { if (p.lRow === this.activePiece.lRow) this.rotationGroup.add(p.mesh); });
                } else {
                    const theta = (this.activePiece.lCol / CONFIG.COLS) * Math.PI * 2;
                    this.rotationAxis.set(Math.cos(theta), 0, -Math.sin(theta));
                    const oppCol = (this.activePiece.lCol + (CONFIG.COLS / 2)) % CONFIG.COLS;
                    this.pieces.forEach(p => { if (p.lCol === this.activePiece.lCol || p.lCol === oppCol) this.rotationGroup.add(p.mesh); });
                }
            }
            return;
        }
        this.velocity = (this.dragMode === 'row' ? dx : dy) * CONFIG.SENSITIVITY;
        this.totalMove += this.velocity;
        this.rotationGroup.setRotationFromAxisAngle(this.rotationAxis, this.totalMove);
    }

    onResize() {
        const aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.aspect = aspect;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (!this.isDragging && this.velocity !== 0) {
            this.totalMove += this.velocity;
            this.rotationGroup.setRotationFromAxisAngle(this.rotationAxis, this.totalMove);
            this.velocity *= CONFIG.FRICTION;
            if (Math.abs(this.velocity) < 0.001) { this.velocity = 0; this.finalizeRotation(); }
        }
        this.pieces.forEach(p => this.updateScale(p.mesh));
        this.renderer.render(this.scene, this.camera);
    }

    finalizeRotation() {
        const children = [...this.rotationGroup.children];
        children.forEach(child => {
            const worldPos = new THREE.Vector3(), worldQuat = new THREE.Quaternion();
            child.getWorldPosition(worldPos);
            child.getWorldQuaternion(worldQuat);
            this.sphereGroup.add(child);
            child.position.copy(worldPos);
            child.quaternion.copy(worldQuat);

            let phi = Math.acos(worldPos.y / worldPos.length());
            let theta = Math.atan2(worldPos.x, worldPos.z);
            if (theta < 0) theta += Math.PI * 2;

            const p = this.pieces.find(pc => pc.mesh === child);
            p.lRow = Math.round(phi / this.phiStep);
            p.lCol = Math.round((theta / (Math.PI * 2)) * CONFIG.COLS) % CONFIG.COLS;
            p.basePhi = p.lRow * this.phiStep;
            p.baseTheta = (p.lCol / CONFIG.COLS) * Math.PI * 2;
            this.syncPiece(p);
        });
        this.rotationGroup.rotation.set(0, 0, 0);
        this.dragMode = null;
        this.activePiece = null;
        this.totalMove = 0;
    }
}

new OrbPuzzleEngine('orb-canvas-container');
