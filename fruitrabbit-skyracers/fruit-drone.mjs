import * as T from './vendor/three.module.min.js';

// Merge all 11 cage tubes into a single reusable BufferGeometry per cage (44 -> 4 meshes per drone)
let sharedCageGeo = null;
function getCageGeometry() {
 if (sharedCageGeo) return sharedCageGeo;
 const parts = [];
 const addTube = (pts) => {
  const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)));
  const g = new T.TubeGeometry(curve, Math.max(12, pts.length * 2), 0.012, 5, false);
  parts.push(g.index ? g.toNonIndexed() : g);
 };
 for (let k = 0; k < 8; k++) {
  const a = k * Math.PI / 8, pts = [];
  for (let j = 0; j <= 24; j++) {
   const t = j * Math.PI / 12;
   pts.push([0.57 * Math.cos(t) * Math.cos(a), 0.57 * Math.sin(t), 0.57 * Math.cos(t) * Math.sin(a)]);
  }
  addTube(pts);
 }
 for (const h of [-0.38, 0, 0.38]) {
  const radius = Math.sqrt(0.57 * 0.57 - h * h), pts = [];
  for (let j = 0; j <= 24; j++) {
   const t = j * Math.PI / 12;
   pts.push([radius * Math.cos(t), h, radius * Math.sin(t)]);
  }
  addTube(pts);
 }
 const total = parts.reduce((acc, g) => acc + g.attributes.position.count, 0);
 const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3);
 let off = 0;
 for (const g of parts) {
  const n = g.attributes.position.count;
  pos.set(g.attributes.position.array, off * 3);
  nor.set(g.attributes.normal.array, off * 3);
  off += n;
  g.dispose();
 }
 sharedCageGeo = new T.BufferGeometry();
 sharedCageGeo.setAttribute('position', new T.BufferAttribute(pos, 3));
 sharedCageGeo.setAttribute('normal', new T.BufferAttribute(nor, 3));
 sharedCageGeo.computeBoundingSphere();
 return sharedCageGeo;
}

export function createFruitDrone(fruit = 3, opts = {}) {
 if (![0, 2, 3].includes(fruit)) fruit = 3;
 const ghost = !!opts.ghost;
 const root = new T.Group(), white = 0xfff7e8, green = [0xf35d53, 0xef393f, 0xffd52a, 0x9dc728][fruit], dark = 0x39351c, metal = opts.cageColor ?? 0xa6a18c;
 const sphere = new T.SphereGeometry(1, 24, 16);
 const mats = new Map();
 function mat(c, m = 0, emissive = 0, ei = 0) {
  const k = c + ':' + m + ':' + emissive + ':' + (ghost ? 1 : 0);
  if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({
   color: ghost ? 0xb5f3ff : c,
   roughness: m ? 0.27 : 0.45,
   metalness: m,
   emissive: ghost ? 0x56d8ff : emissive,
   emissiveIntensity: ghost ? 0.45 : ei,
   transparent: ghost,
   opacity: ghost ? 0.42 : 1,
   depthWrite: !ghost,
  }));
  return mats.get(k);
 }
 function oval(parent, c, p, s, emissive = 0, ei = 0) {
  const o = new T.Mesh(sphere, mat(c, 0, emissive, ei));
  o.position.set(...p);
  o.scale.set(...s);
  parent.add(o);
  return o;
 }
 function rod(parent, a, b, r, c, m = 0) {
  const va = new T.Vector3(...a), vb = new T.Vector3(...b), d = vb.clone().sub(va);
  const o = new T.Mesh(new T.CylinderGeometry(r, r, d.length(), 10), mat(c, m));
  o.position.copy(va.add(vb).multiplyScalar(0.5));
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  parent.add(o);
  return o;
 }
 function line(parent, pts, r, c, m = 0) {
  const curve = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)));
  const o = new T.Mesh(new T.TubeGeometry(curve, Math.max(12, pts.length * 3), r, 6, false), mat(c, m));
  parent.add(o);
 }

 // Front is negative Z. Four independent rotor cages surround a recessed cockpit.
 oval(root, white, [0, 0, 0], [0.83, 0.4, 0.8]);
 oval(root, green, [0, 0.28, 0], [0.64, 0.11, 0.62]);
 oval(root, dark, [0, 0.34, 0], [0.56, 0.08, 0.53]);
 for (const z of [-0.74, 0.74]) {
  oval(root, green, [0, -0.015, z], [0.42, 0.23, 0.07]);
  oval(root, 0xfffce0, [0, -0.015, z * 1.08], [0.29, 0.038, 0.022], 0xfff2a8, 0.9);
 }
 const guards = [], rotors = [];
 const cageGeo = getCageGeometry();
 const cageMat = mat(metal, 0.72);
 for (const x of [-1.35, 1.35]) for (const z of [-0.9, 0.9]) {
  rod(root, [x * 0.4, 0.04, z * 0.4], [x, 0.04, z], 0.16, green);
  rod(root, [x * 0.58, 0.04, z * 0.58], [x * 0.77, 0.04, z * 0.77], 0.19, white);
  const g = new T.Group();
  g.name = 'rotor-cage';
  g.position.set(x, 0.08, z);
  root.add(g);
  guards.push(g);
  g.add(new T.Mesh(cageGeo, cageMat));
  rod(g, [0, -0.31, 0], [0, -0.08, 0], 0.25, white);
  rod(g, [0, -0.1, 0], [0, 0.12, 0], 0.13, green);
  oval(g, metal, [0, 0.18, 0], [0.09, 0.11, 0.09]);
  const rotor = new T.Group();
  rotor.position.y = 0.13;
  g.add(rotor);
  rotors.push(rotor);
  for (let k = 0; k < 3; k++) {
   const a = k * Math.PI * 2 / 3;
   const blade = oval(rotor, green, [Math.sin(a) * 0.22, 0, Math.cos(a) * 0.22], [0.1, 0.025, 0.25]);
   blade.rotation.y = a;
  }
 }
 const rabbit = new T.Group();
 root.add(rabbit);
 rabbit.name = 'kiwi-rabbit';
 oval(rabbit, white, [0, 0.53, 0], [0.23, 0.29, 0.22]);
 oval(rabbit, white, [0, 0.48, 0.25], [0.11, 0.12, 0.11]);
 for (const side of [-1, 1]) {
  oval(rabbit, white, [side * 0.18, 0.39, -0.28], [0.13, 0.1, 0.19]);
  oval(rabbit, green, [side * 0.18, 0.34, -0.39], [0.15, 0.06, 0.12]);
  oval(rabbit, white, [side * 0.29, 0.61, -0.22], [0.11, 0.18, 0.11]);
  rod(root, [side * 0.4, 0.34, -0.37], [side * 0.4, 0.76, -0.37], 0.025, metal, 0.6);
  oval(root, green, [side * 0.4, 0.79, -0.37], [0.075, 0.075, 0.075]);
  oval(rabbit, white, [side * 0.36, 0.64, -0.36], [0.08, 0.09, 0.07]);
 }
 oval(rabbit, white, [0, 1.14, 0], [0.62, 0.55, 0.49]);
 for (const side of [-1, 1]) {
  oval(rabbit, [0xf8b9bb, 0xf8b9bb, 0xffe57a, 0xe1e987][fruit], [side * 0.43, 1.02, -0.354], [0.17, 0.18, 0.045]);
  const ear = new T.Group();
  ear.name = 'fruit-ear';
  ear.position.set(side * 0.235, 1.78, 0.01);
  ear.rotation.z = -side * 0.13;
  rabbit.add(ear);
  oval(ear, fruit === 0 ? 0x87b933 : green, [0, 0, 0], [0.235, 0.32, 0.125]);
  // Both sides use the SAME front-view pixels from the approved turnaround,
  // mapped onto a multi-ring curved dome strictly outside the 0.125 ear oval.
  if (typeof document !== 'undefined') {
   const refs = ['watermelon', 'kiwi', 'lemon', 'kiwi'];
   const rects = [[[246, 98, 69, 83], [316, 98, 72, 83]], [[240, 102, 79, 88], [320, 102, 83, 88]], [[238, 98, 85, 103], [322, 100, 85, 101]], [[249, 80, 76, 106], [324, 80, 76, 106]]];
   const dims = fruit === 1 ? [1225, 1284] : [1254, 1254];
   const rect = rects[fruit][side === -1 ? 0 : 1];
   const texture = earTexture(refs[fruit]);
   for (const face of [-1, 1]) {
    const RINGS = 10, SEGS = 32;
    const positions = [], uvs = [], indices = [];
    for (let r = 0; r <= RINGS; r++) {
     const rad = (r / RINGS) * 0.94;
     const zLift = face * (0.008 + 0.132 * Math.sqrt(Math.max(0, 1 - rad * rad)));
     for (let s = 0; s <= SEGS; s++) {
      const a = (s / SEGS) * Math.PI * 2;
      const ux = Math.cos(a) * rad, uy = Math.sin(a) * rad;
      positions.push(ux * 0.232, uy * 0.315, zLift);
      uvs.push(
       (rect[0] + (ux + 1) * 0.5 * rect[2]) / dims[0],
       1 - (rect[1] + (1 - uy) * 0.5 * rect[3]) / dims[1]
      );
     }
    }
    for (let r = 0; r < RINGS; r++) {
     for (let s = 0; s < SEGS; s++) {
      const a = r * (SEGS + 1) + s, b = a + 1, c = a + (SEGS + 1), d = c + 1;
      indices.push(a, c, b, b, c, d);
     }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const surface = new T.Mesh(geo, new T.MeshBasicMaterial({ map: texture, side: T.DoubleSide, transparent: ghost, opacity: ghost ? 0.45 : 1 }));
    surface.name = face < 0 ? 'ear-front-original' : 'ear-back-original';
    ear.add(surface);
   }
  }
  const ex = side * 0.29;
  line(rabbit, [[ex - side * 0.06, 1.3, -0.433], [ex + side * 0.035, 1.26, -0.459], [ex - side * 0.06, 1.22, -0.451]], 0.023, dark);
 }
 line(rabbit, [[-0.10, 1.18, -0.487], [-0.085, 1.135, -0.495], [-0.035, 1.135, -0.495], [0, 1.17, -0.498], [0.035, 1.135, -0.495], [0.085, 1.135, -0.495], [0.1, 1.18, -0.487]], 0.019, dark);
 const forehead = oval(rabbit, [0xf35d53, 0x9bce65, 0xffe13c, 0xc8df51][fruit], [0, 1.61, -0.17], [0.29, 0.035, 0.20]);
 forehead.rotation.x = -0.32;
 const trail = oval(root, 0xffd978, [0, -0.04, 1.1], [0.14, 0.1, 0.5], 0xffd978, 0.8);
 trail.visible = false;
 root.userData = { rotors, guards, rabbit, trail, color: green };
 return root;
}

const earTextures = new Map();
function earTexture(name) {
 if (!earTextures.has(name)) {
  const t = new T.TextureLoader().load(new URL('./assets/' + name + '-turnaround.png', import.meta.url).href);
  t.colorSpace = T.SRGBColorSpace;
  earTextures.set(name, t);
 }
 return earTextures.get(name);
}
