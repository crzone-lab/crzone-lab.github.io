/**
 * Fruit Rabbit Orb Puzzle - v31.0 [STABLE MASTER BACKUP]
 * -------------------------------------------------------------
 * 1. Symmetry: 22 Cols / 13 Rows
 * 2. Scaling: 1.05x Chord-based
 * 3. Orientation: Latitude-aware (Zero Tilt)
 * 4. Status: PERFECT (No Overlap, No Tilt, No Gaps)
 * -------------------------------------------------------------
 * [CRITICAL] This file is a PERMANENT BACKUP. DO NOT DELETE.
 */

const BOARD = {
    sphereRadius: 3.8,
    coreRadius: 3.3,
    cols: 22,           
    rows: 13,           
    pieceDepth: 0.5,
    snapLerp: 0.22,
    sensitivity: 0.009,
    friction: 0.94,
    maxVelocity: 0.3
};

const COLOR_PALETTE = [
    { id: "cyan", color: "#00e5ff" },
    { id: "yellow", color: "#ffea00" },
    { id: "green", color: "#76ff03" },
    { id: "orange", color: "#ff9100" },
    { id: "pink", color: "#ff4081" },
    { id: "purple", color: "#d500f9" },
    { id: "blue", color: "#2979ff" },
    { id: "red", color: "#ff1744" }
];

const BEVEL_SIZE = 0.05;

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
        this.phiStep = Math.PI / (BOARD.rows - 1); 

        if (document.readyState === 'complete') this.init();
        else window.addEventListener('load', () => this.init());
    }

    init() {
        this.scene = new THREE.Scene();
        const aspect = this.container.clientWidth / this.container.clientHeight || 1;
        this.camera = new THREE.PerspectiveCamera(aspect < 1 ? 50 : 35, aspect, 0.1, 1000);
        this.camera.position.set(0, 0, 18); 
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        this.container.appendChild(this.renderer.domElement);
        
        this.sphereGroup = new THREE.Group();
        this.scene.add(this.sphereGroup);
        this.sphereGroup.add(this.rotationGroup);

        COLOR_PALETTE.forEach(c => {
            const mat = new THREE.MeshPhysicalMaterial({ 
                color: c.color, roughness: 0.1, metalness: 0.0, clearcoat: 0.3
            });
            mat.polygonOffset = true; mat.polygonOffsetFactor = 1; mat.polygonOffsetUnits = 1;
            this.materials.set(c.id, mat);
        });

        this.sphereGroup.add(new THREE.Mesh(new THREE.SphereGeometry(BOARD.coreRadius, 64, 64), new THREE.MeshBasicMaterial({ color: "#000000" })));
        
        const shape = new THREE.Shape(), size = 1.0, r = 0.25, s = size/2 - r;
        shape.moveTo(s, size/2); shape.absarc(s, s, r, 0, Math.PI/2, false);
        shape.absarc(-s, s, r, Math.PI/2, Math.PI, false);
        shape.absarc(-s, -s, r, Math.PI, Math.PI * 1.5, false);
        shape.absarc(s, -s, r, Math.PI * 1.5, Math.PI * 2, false);
        
        const geo = new THREE.ExtrudeGeometry(shape, { 
            depth: BOARD.pieceDepth, bevelEnabled: true, bevelThickness: BEVEL_SIZE, bevelSize: BEVEL_SIZE, bevelSegments: 6 
        });
        geo.center();
        const pos = geo.attributes.position, sBase = BOARD.coreRadius / BOARD.sphereRadius;
        for (let i = 0; i < pos.count; i++) { if (pos.getZ(i) < 0) { pos.setX(i, pos.getX(i) * sBase); pos.setY(i, pos.getY(i) * sBase); } }

        for (let r = 0; r < BOARD.rows; r++) {
            for (let c = 0; c < BOARD.cols; c++) {
                const material = this.materials.get(COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)].id);
                const mesh = new THREE.Mesh(geo, material);
                const piece = { lCol: c, lRow: r, mesh: mesh, basePhi: r * this.phiStep, baseTheta: (c / BOARD.cols) * Math.PI * 2 };
                this.updatePiecePhysical(piece);
                this.sphereGroup.add(mesh);
                this.pieces.push(piece);
            }
        }

        this.scene.add(new THREE.AmbientLight(0xffffff, 1.4));
        const dl = new THREE.DirectionalLight(0xffffff, 1.3); dl.position.set(10, 20, 15); this.scene.add(dl);
        this.setupEvents(); this.animate();
    }

    updatePiecePhysical(p) {
        const r = BOARD.sphereRadius;
        const x = r * Math.sin(p.basePhi) * Math.sin(p.baseTheta), y = r * Math.cos(p.basePhi), z = r * Math.sin(p.basePhi) * Math.cos(p.baseTheta);
        p.mesh.position.set(x, y, z);
        
        const normal = new THREE.Vector3(x, y, z).normalize();
        const matrix = new THREE.Matrix4();
        const up = Math.abs(normal.y) > 0.95 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0);
        matrix.lookAt(new THREE.Vector3(0,0,0), normal, up);
        p.mesh.quaternion.setFromRotationMatrix(matrix);
        p.mesh.rotateY(Math.PI); 

        this.refreshPieceScale(p.mesh);
    }

    refreshPieceScale(mesh) {
        const worldPos = new THREE.Vector3(); mesh.getWorldPosition(worldPos);
        this.sphereGroup.worldToLocal(worldPos);
        const r = worldPos.length(), phi = Math.acos(worldPos.y / r);
        const circum = 2 * Math.PI * r;
        const targetW = (circum * Math.sin(phi)) / BOARD.cols;
        const targetH = (Math.PI * r) / (BOARD.rows - 1);
        const S = Math.min(targetW, targetH) * 1.05; 
        mesh.scale.set(S, S, 1.0);
        mesh.visible = true; 
    }

    setupEvents() {
        const el = this.renderer.domElement; el.style.touchAction = "none";
        this.raycaster = new THREE.Raycaster();
        el.addEventListener("pointerdown", (e) => {
            if (this.velocity !== 0) return;
            const rect = this.container.getBoundingClientRect();
            this.raycaster.setFromCamera({ x: ((e.clientX - rect.left) / rect.width) * 2 - 1, y: -((e.clientY - rect.top) / rect.height) * 2 + 1 }, this.camera);
            const hits = this.raycaster.intersectObjects(this.pieces.map(p => p.mesh));
            if (hits.length > 0) {
                this.isDragging = true; this.dragMode = null;
                this.dragStartPos.set(e.clientX, e.clientY); this.lastDragPos.set(e.clientX, e.clientY);
                this.activePiece = this.pieces.find(pc => pc.mesh === hits[0].object);
            }
        });
        window.addEventListener("pointermove", (e) => {
            if (!this.isDragging || !this.activePiece) return;
            const dx = e.clientX - this.lastDragPos.x, dy = e.clientY - this.lastDragPos.y;
            this.lastDragPos.set(e.clientX, e.clientY);
            if (!this.dragMode) {
                if (Math.abs(e.clientX - this.dragStartPos.x) > 10 || Math.abs(e.clientY - this.dragStartPos.y) > 10) {
                    this.dragMode = Math.abs(e.clientX - this.dragStartPos.x) > Math.abs(e.clientY - this.dragStartPos.y) ? 'row' : 'col';
                    this.rotationGroup.rotation.set(0, 0, 0); 
                    if (this.dragMode === 'row') {
                        this.rotationAxis.set(0, 1, 0);
                        this.pieces.forEach(p => { if (p.lRow === this.activePiece.lRow) this.rotationGroup.add(p.mesh); });
                    } else {
                        const theta = (this.activePiece.lCol / BOARD.cols) * Math.PI * 2;
                        this.rotationAxis.set(Math.cos(theta), 0, -Math.sin(theta));
                        const oppCol = (this.activePiece.lCol + (BOARD.cols / 2)) % BOARD.cols;
                        this.pieces.forEach(p => { if (p.lCol === this.activePiece.lCol || p.lCol === oppCol) this.rotationGroup.add(p.mesh); });
                    }
                }
                return;
            }
            this.velocity = (this.dragMode === 'row' ? dx : dy) * (BOARD.sensitivity);
            this.totalMove += this.velocity;
            this.rotationGroup.setRotationFromAxisAngle(this.rotationAxis, this.totalMove);
        });
        window.addEventListener("pointerup", () => { if (this.isDragging) this.isDragging = false; });
    }

    animate() {
        requestAnimationFrame(() => this.animate());
        if (!this.isDragging && this.velocity !== 0) {
            this.totalMove += this.velocity;
            this.rotationGroup.setRotationFromAxisAngle(this.rotationAxis, this.totalMove);
            this.velocity *= 0.94;
            if (Math.abs(this.velocity) < 0.001) { this.velocity = 0; this.snapAndFinalize(); }
        }
        this.pieces.forEach(p => this.refreshPieceScale(p.mesh));
        this.renderer.render(this.scene, this.camera);
    }

    snapAndFinalize() {
        const children = [...this.rotationGroup.children];
        children.forEach(child => {
            const worldPos = new THREE.Vector3(), worldQuat = new THREE.Quaternion();
            child.getWorldPosition(worldPos); child.getWorldQuaternion(worldQuat);
            this.sphereGroup.add(child); child.position.copy(worldPos); child.quaternion.copy(worldQuat);
            let phi = Math.acos(worldPos.y / worldPos.length()), theta = Math.atan2(worldPos.x, worldPos.z);
            if (theta < 0) theta += Math.PI * 2;
            const p = this.pieces.find(pc => pc.mesh === child);
            p.lRow = Math.round(phi / this.phiStep);
            p.lCol = Math.round((theta / (Math.PI * 2)) * BOARD.cols) % BOARD.cols;
            p.basePhi = p.lRow * this.phiStep; p.baseTheta = (p.lCol / BOARD.cols) * Math.PI * 2;
            this.updatePiecePhysical(p);
        });
        this.rotationGroup.rotation.set(0, 0, 0); this.dragMode = null; this.activePiece = null; this.totalMove = 0;
    }
}
new OrbPuzzleEngine('orb-canvas-container');
