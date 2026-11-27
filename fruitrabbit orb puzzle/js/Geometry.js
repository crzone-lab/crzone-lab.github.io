/**
 * Fruit Rabbit Orb Puzzle - v37.86-ultimate [Geometry Utilities]
 */

// v48.2 Global Geometry (No Imports)
class OrbGeometry {
    static generatePhis() {
        const phis = [];
        const step = (2 * Math.PI) / BOARD.columns;
        const equatorRow = Math.floor(BOARD.rows / 2);

        for (let r = 0; r < BOARD.rows; r++) {
            const valTop = step * (r - 0.5 - equatorRow);
            const phiTop = 2 * Math.atan(Math.exp(valTop));
            
            const valBot = step * (r + 0.5 - equatorRow);
            const phiBot = 2 * Math.atan(Math.exp(valBot));
            
            phis.push((phiTop + phiBot) / 2);
        }
        return phis;
    }

    /** [V37.83/84] Smooth Phi Interpolation & Precision Transform */
    static getSphereCellTransform(row, col, phis) {
        let phi;
        const rCount = phis.length;
        if (Number.isInteger(row)) {
            phi = phis[Math.max(0, Math.min(rCount - 1, row))];
        } else {
            const i = Math.floor(row), f = row - i;
            const p1 = phis[Math.max(0, Math.min(rCount - 1, i))];
            const p2 = phis[Math.max(0, Math.min(rCount - 1, i + 1))];
            phi = THREE.MathUtils.lerp(p1, p2, f);
        }
        
        const theta = ((col + 0.5) / BOARD.columns) * Math.PI * 2;
        const x = Math.cos(theta) * Math.sin(phi) * BOARD.sphereRadius;
        const z = -Math.sin(theta) * Math.sin(phi) * BOARD.sphereRadius;
        const y = Math.cos(phi) * BOARD.sphereRadius;
        
        const pos = new THREE.Vector3(x, y, z);
        const dummy = new THREE.Object3D(); 
        dummy.position.copy(pos); 
        dummy.lookAt(0, 0, 0); 
        dummy.rotateY(Math.PI);
        
        return { pos, quat: dummy.quaternion.clone(), phi };
    }

    static getCellDimensions(phi, columns) {
        const rFront = BOARD.sphereRadius + (BOARD.cubeD ? BOARD.cubeD / 2 : 0.2);
        const S = Math.sin(Math.PI / columns);
        const W = 2 * rFront * S * Math.sin(phi);
        const v = Math.log(Math.tan(phi / 2));
        const step = 2 * Math.PI / columns;
        const phiTop = 2 * Math.atan(Math.exp(v - step/2));
        const phiBot = 2 * Math.atan(Math.exp(v + step/2));
        const H = 2 * rFront * Math.sin(Math.abs(phiBot - phiTop) / 2);
        return { W, H };
    }

    /** [V37.85] Robust Surface-Locked Interpolation Engine */
    static getAnimatedTransform(p, phis) {
        const t = Math.max(0, Math.min(1, p.moveProgress));
        const rSize = BOARD.rows * 2;

        if (p.fromRow === p.toRow) { // Row Scroll [V37.85 DIRECT THETA]
            const start = this.getSphereCellTransform(p.fromRow, p.fromCol, phis);
            const dist = (p.toCol - p.fromCol);
            let dir = dist;
            if (Math.abs(dist) > BOARD.columns / 2) {
                dir = dist > 0 ? (dist - BOARD.columns) : (dist + BOARD.columns);
            }
            const currCol = p.fromCol + dir * t;
            const theta = ((currCol + 0.5) / BOARD.columns) * Math.PI * 2;
            
            const x = Math.cos(theta) * Math.sin(start.phi) * BOARD.sphereRadius;
            const z = -Math.sin(theta) * Math.sin(start.phi) * BOARD.sphereRadius;
            const y = Math.cos(start.phi) * BOARD.sphereRadius;
            const pos = new THREE.Vector3(x, y, z);
            
            const dummy = new THREE.Object3D(); 
            dummy.position.copy(pos); 
            dummy.lookAt(0, 0, 0); 
            dummy.rotateY(Math.PI);
            
            return { pos, quat: dummy.quaternion.clone(), phi: start.phi };
        } else { // Column Scroll [Great Circle]
            const colA = p.fromCol, colB = (colA + BOARD.columns / 2) % BOARD.columns;
            let fIdx = p.fromCol === colA ? p.fromRow : (rSize - 1 - p.fromRow);
            let tIdx = p.toCol === colA ? p.toRow : (rSize - 1 - p.toRow);
            
            if (Math.abs(fIdx - tIdx) > rSize / 2) {
                if (fIdx < tIdx) fIdx += rSize; else tIdx += rSize;
            }
            const currIdx = THREE.MathUtils.lerp(fIdx, tIdx, t);
            const mIdx = (currIdx + rSize) % rSize;
            
            let row, col;
            if (mIdx < BOARD.rows) { row = mIdx; col = colA; }
            else { row = (rSize - 1 - mIdx); col = colB; }
            
            return this.getSphereCellTransform(row, col, phis);
        }
    }
}
