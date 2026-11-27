import * as T from './vendor/three.module.min.js';
import { createThemeWorld } from './theme-world.mjs';
import { createFruitDrone } from './fruit-drone.mjs';
import { createWorldAtmosphere, moodFor } from './world-atmosphere.mjs';
import { fruitSliceTexture, chevronTexture, sparkTexture } from './architecture/textures.mjs';

const geometry = {
 sphere: new T.SphereGeometry(1, 16, 12),
 box: new T.BoxGeometry(1, 1, 1),
 cone: new T.ConeGeometry(1, 1, 5),
 torus: new T.TorusGeometry(1, 0.06, 8, 32),
 circle: new T.CircleGeometry(1, 24),
};

// 5 diverse watery gate loop geometries: circle, oval, rounded square, star, heart
function makeLoopGeo(pts, tubeR = 0.24) {
 const curve = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)), true, 'catmullrom', 0.45);
 return new T.TubeGeometry(curve, 64, tubeR, 10, true);
}
function buildGateShapes() {
 // 0: circle
 const circlePts = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return [Math.cos(a) * 3.1, Math.sin(a) * 3.1];
 });
 // 1: oval
 const ovalPts = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return [Math.cos(a) * 3.85, Math.sin(a) * 2.35];
 });
 // 2: rounded square
 const sqPts = [
  [-2.8, 2.5], [0, 2.75], [2.8, 2.5],
  [3.1, 0],
  [2.8, -2.5], [0, -2.75], [-2.8, -2.5],
  [-3.1, 0],
 ];
 // 3: 5-pointed star
 const starPts = [];
 for (let i = 0; i < 10; i++) {
  const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
  const r = i % 2 === 0 ? 4.05 : 2.35;
  starPts.push([Math.cos(a) * r, Math.sin(a) * r]);
 }
 // 4: heart
 const heartPts = [];
 for (let i = 0; i < 28; i++) {
  const t = (i / 28) * Math.PI * 2;
  const x = 16 * Math.pow(Math.sin(t), 3);
  const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
  heartPts.push([x * 0.23, (y + 2.2) * 0.23]);
 }
 return [
  { name: 'circle', geo: makeLoopGeo(circlePts, 0.25), innerGeo: makeLoopGeo(circlePts, 0.11), rx: 3.3, ry: 3.3, spin: 0.45 },
  { name: 'oval', geo: makeLoopGeo(ovalPts, 0.24), innerGeo: makeLoopGeo(ovalPts, 0.10), rx: 4.0, ry: 2.55, spin: 0.35 },
  { name: 'square', geo: makeLoopGeo(sqPts, 0.25), innerGeo: makeLoopGeo(sqPts, 0.11), rx: 3.4, ry: 2.95, spin: 0.22 },
  { name: 'star', geo: makeLoopGeo(starPts, 0.23), innerGeo: makeLoopGeo(starPts, 0.10), rx: 4.1, ry: 4.1, spin: 0.55 },
  { name: 'heart', geo: makeLoopGeo(heartPts, 0.24), innerGeo: makeLoopGeo(heartPts, 0.10), rx: 3.8, ry: 3.4, spin: 0 },
 ];
}
const gateShapes = buildGateShapes();
const gateScales = [1.16, 0.80, 1.04, 0.74, 1.24, 0.88, 1.10];
const gateYOffsets = [-0.75, 0.95, -0.4, 1.15, -0.9, 0.65, 0.15];
function gateLayout(z) {
 const idx = Math.abs(Math.round(z / 220));
 const shapeIdx = idx % gateShapes.length;
 const scale = gateScales[idx % gateScales.length];
 const x = Math.sin(z / 500) * 0.48 + Math.sin(idx * 2.15) * 0.28;
 const yOff = gateYOffsets[idx % gateYOffsets.length];
 return { idx, shapeIdx, scale, x, yOff };
}
const materials = new Map();
function material(color, roughness = 0.7) {
 const key = color + '-' + roughness;
 if (!materials.has(key)) materials.set(key, new T.MeshStandardMaterial({ color, roughness, metalness: roughness < 0.4 ? 0.3 : 0 }));
 return materials.get(key);
}
function mesh(g, color, scale = [1, 1, 1], position = [0, 0, 0], roughness = 0.7) {
 const m = new T.Mesh(geometry[g], material(color, roughness));
 m.scale.set(...scale);
 m.position.set(...position);
 return m;
}
function cageGeometry() {
 const points = [];
 function ring(axis, r, y = 0) {
  for (let i = 0; i < 32; i++) {
   const a = i * Math.PI / 16, b = (i + 1) * Math.PI / 16;
   for (const t of [a, b]) {
    const x = Math.cos(t) * r, z = Math.sin(t) * r;
    if (axis === 'h') points.push(x, y, z);
    else { const rot = axis * Math.PI / 4; points.push(x * Math.cos(rot), z, x * Math.sin(rot)); }
   }
  }
 }
 for (let i = 0; i < 4; i++) ring(i, 1);
 for (const y of [-0.55, 0, 0.55]) ring('h', Math.sqrt(1 - y * y), y);
 return new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(points, 3));
}
const cageGeo = cageGeometry();

export function createDrone(fruit = 0, opts = {}) {
 const d = createFruitDrone(fruit, opts);
 d.scale.setScalar(0.77);
 return d;
}

// Charming 3D Aerial Obstacles: Fruit Hot-Air Balloons & Glacier Crystal Clusters
function createHazardMesh(isIce, variant = 0) {
 const g = new T.Group();
 if (isIce) {
  const mat = new T.MeshPhysicalMaterial({ color: 0x7ae2ff, emissive: 0x2499cc, emissiveIntensity: 0.5, roughness: 0.12, transparent: true, opacity: 0.82 });
  const c1 = new T.Mesh(new T.OctahedronGeometry(1.15, 0), mat);
  c1.scale.set(0.85, 1.65, 0.85);
  const c2 = new T.Mesh(new T.OctahedronGeometry(0.7, 0), mat);
  c2.position.set(0.7, -0.35, 0.3);
  c2.rotation.z = -0.5;
  const c3 = new T.Mesh(new T.OctahedronGeometry(0.65, 0), mat);
  c3.position.set(-0.65, 0.25, -0.2);
  c3.rotation.z = 0.6;
  g.add(c1, c2, c3);
 } else {
  const colors = [0xff6b7a, 0xffcc3d, 0x8bd64f];
  const balloon = mesh('sphere', colors[variant % 3], [1.25, 1.45, 1.25], [0, 0.55, 0], 0.42);
  const stripe = mesh('torus', 0xfff7d6, [1.22, 1.22, 1.1], [0, 0.55, 0], 0.45);
  stripe.rotation.x = Math.PI / 2;
  const basket = mesh('box', 0x9c6842, [0.75, 0.55, 0.75], [0, -1.25, 0], 0.85);
  const glow = new T.Mesh(geometry.sphere, new T.MeshBasicMaterial({ color: 0xffe484 }));
  glow.position.set(0, -0.78, 0);
  glow.scale.setScalar(0.22);
  g.add(balloon, stripe, basket, glow);
 }
 return g;
}

export function createBuilding(i, theme) {
 const group = new T.Group(), height = theme === 1 ? 1.5 + (i % 3) * 1.2 : 1.5 + (i % 3) * 0.5, w = 2 + (i % 2) * 0.7;
 if (theme === 2) {
  const mountain = mesh('cone', i % 2 ? 0x79a795 : 0x93b4a3, [6, 8 + (i % 3) * 3, 6], [0, 3, 0]);
  group.add(mountain);
  group.add(mesh('cone', 0xf7f5eb, [2.1, 3, 2.1], [0, 7 + (i % 3) * 1.5, 0]));
  return group;
 }
 const palette = [0xeab9aa, 0xd8d6aa, 0xb5cdb6, 0xf3d3a5];
 group.add(mesh('box', palette[i % 4], [w, height, 2], [0, height / 2, 0]));
 const roof = mesh('cone', theme === 1 ? 0x537c73 : i % 2 ? 0xbc8980 : 0x759e86, [w * 0.88, 0.75, 1.8], [0, height + 0.35, 0]);
 roof.rotation.y = Math.PI / 4;
 group.add(roof);
 return group;
}

// Spectacular 3D spark & shockwave system for drone-to-drone bumper clashes & gate bursts
function createImpactFX() {
 const group = new T.Group();
 const COUNT = 44;
 const sparks = [];
 const sparkGeo = new T.BoxGeometry(0.11, 0.11, 0.65);
 const sparkColors = [0xffffff, 0xfff39e, 0xffb338, 0xff6229, 0xffe46b];
 for (let i = 0; i < COUNT; i++) {
  const m = new T.MeshStandardMaterial({
   color: sparkColors[i % sparkColors.length],
   emissive: sparkColors[i % sparkColors.length],
   emissiveIntensity: 2.2,
   roughness: 0.2,
   transparent: true,
   opacity: 1,
  });
  const s = new T.Mesh(sparkGeo, m);
  s.visible = false;
  group.add(s);
  sparks.push({ mesh: s, mat: m, vx: 0, vy: 0, vz: 0, life: 0, maxLife: 0.5 });
 }
 // Fiery expanding shockwave ring
 const shockMat = new T.MeshBasicMaterial({
  color: 0xffd766,
  transparent: true,
  opacity: 0,
  side: T.DoubleSide,
  blending: T.AdditiveBlending,
  depthWrite: false,
 });
 const shockRing = new T.Mesh(new T.RingGeometry(0.45, 0.82, 24), shockMat);
 shockRing.visible = false;
 group.add(shockRing);

 // Bright flash light at collision point
 const flashLight = new T.PointLight(0xffb84d, 0, 14);
 group.add(flashLight);

 let shockLife = 0;

 function burst(origin, mode = 'collision') {
  const isClash = mode === 'collision';
  const n = isClash ? COUNT : 20;
  for (let i = 0; i < n; i++) {
   const sp = sparks[i];
   const theta = Math.random() * Math.PI * 2;
   const phi = (Math.random() - 0.35) * Math.PI;
   const speed = isClash ? (7 + Math.random() * 14) : (4 + Math.random() * 8);
   sp.mesh.position.copy(origin);
   sp.vx = Math.cos(theta) * Math.cos(phi) * speed;
   sp.vy = Math.sin(phi) * speed + (isClash ? 3.5 : 2);
   sp.vz = Math.sin(theta) * Math.cos(phi) * speed + (isClash ? 2.5 : -2);
   sp.maxLife = isClash ? (0.38 + Math.random() * 0.34) : (0.28 + Math.random() * 0.22);
   sp.life = sp.maxLife;
   sp.mesh.visible = true;
   sp.mat.color.setHex(isClash ? sparkColors[i % sparkColors.length] : 0xd8ff78);
   sp.mat.emissive.setHex(isClash ? sparkColors[i % sparkColors.length] : 0xb8ff52);
  }
  if (isClash) {
   shockRing.position.copy(origin);
   shockRing.scale.setScalar(0.35);
   shockRing.visible = true;
   shockLife = 0.42;
   flashLight.position.copy(origin);
   flashLight.intensity = 18;
  }
 }

 function update(dt) {
  for (const sp of sparks) {
   if (sp.life <= 0) continue;
   sp.life -= dt;
   if (sp.life <= 0) { sp.mesh.visible = false; continue; }
   sp.vy -= 18 * dt; // Gravity arc for sparks
   sp.mesh.position.x += sp.vx * dt;
   sp.mesh.position.y += sp.vy * dt;
   sp.mesh.position.z += sp.vz * dt;
   // Align spark streak along velocity vector
   const next = sp.mesh.position.clone().add(new T.Vector3(sp.vx, sp.vy, sp.vz));
   sp.mesh.lookAt(next);
   const ratio = sp.life / sp.maxLife;
   sp.mat.opacity = ratio;
   sp.mesh.scale.set(0.7 + ratio * 0.5, 0.7 + ratio * 0.5, 0.5 + ratio * 1.6);
  }
  if (shockLife > 0) {
   shockLife -= dt;
   const prog = 1 - Math.max(0, shockLife) / 0.42;
   shockRing.scale.setScalar(0.4 + prog * 4.2);
   shockMat.opacity = (1 - prog) * 0.92;
   flashLight.intensity = (1 - prog) * 18;
   if (shockLife <= 0) { shockRing.visible = false; flashLight.intensity = 0; }
  }
 }

 function dispose() {
  sparkGeo.dispose();
  sparks.forEach(s => s.mat.dispose());
  shockRing.geometry.dispose();
  shockMat.dispose();
 }

 return { group, burst, update, dispose };
}

// Fruit-colored translucent flight ribbon trails behind drones
function createRibbonTrail(colorHex) {
 const SEGMENTS = 14;
 const positions = new Float32Array((SEGMENTS + 1) * 2 * 3);
 const indices = [];
 for (let i = 0; i < SEGMENTS; i++) {
  const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
  indices.push(a, c, b, b, c, d);
 }
 const geo = new T.BufferGeometry();
 geo.setAttribute('position', new T.BufferAttribute(positions, 3));
 geo.setIndex(indices);
 const mat = new T.MeshBasicMaterial({
  color: colorHex,
  transparent: true,
  opacity: 0.42,
  side: T.DoubleSide,
  blending: T.AdditiveBlending,
  depthWrite: false,
 });
 const m = new T.Mesh(geo, mat);
 m.frustumCulled = false;
 const history = [];

 function push(pos, width, boost) {
  history.unshift({ x: pos.x, y: pos.y, z: pos.z, w: width });
  if (history.length > SEGMENTS + 1) history.pop();
  mat.opacity = boost ? 0.72 : 0.34;
  for (let i = 0; i <= SEGMENTS; i++) {
   const h = history[Math.min(i, history.length - 1)] || { x: pos.x, y: pos.y, z: pos.z, w: width };
   const taper = 1 - i / SEGMENTS;
   const hw = h.w * taper;
   const zOff = i * 0.48;
   const base = i * 6;
   positions[base] = h.x - hw;
   positions[base + 1] = h.y - 0.12;
   positions[base + 2] = h.z + 0.9 + zOff;
   positions[base + 3] = h.x + hw;
   positions[base + 4] = h.y - 0.12;
   positions[base + 5] = h.z + 0.9 + zOff;
  }
  geo.attributes.position.needsUpdate = true;
 }
 function reset() { history.length = 0; }
 function dispose() { geo.dispose(); mat.dispose(); }
 return { mesh: m, push, reset, dispose };
}

function init() {
 const flashMaterial = new T.LineBasicMaterial({ color: 0xffe875, transparent: true, opacity: 0.98, depthWrite: false });
 const flashes = [];
 const canvas = document.getElementById('scene3d');
 let renderer;
 try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
 } catch (e) {
  document.getElementById('renderStatus').textContent = '이 기기에서 3D를 시작할 수 없어 간단 화면으로 표시합니다.';
  return;
 }
 renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
 renderer.outputColorSpace = T.SRGBColorSpace;
 renderer.toneMapping = T.ACESFilmicToneMapping;
 renderer.toneMappingExposure = 1.14;

 const scene = new T.Scene();
 scene.background = new T.Color(0xc2e2dc);
 scene.fog = new T.Fog(0xc2e2dc, 50, 165);
 const camera = new T.PerspectiveCamera(58, 1, 0.1, 240);

 const atmosphere = createWorldAtmosphere(scene);
 const ground = mesh('box', 0x7da86c, [520, 0.5, 440], [0, -0.55, -80], 0.92);
 scene.add(ground);

 const impactFX = createImpactFX();
 scene.add(impactFX.group);

 // Pre-built Transparent Water-Glass Fruit Gate materials
 const sliceMats = {};
 const getSliceMat = (kind) => {
  if (!sliceMats[kind]) {
   const tex = fruitSliceTexture(kind);
   sliceMats[kind] = new T.MeshBasicMaterial({
    map: tex || undefined,
    color: tex ? 0xffffff : 0xb8f0ff,
    transparent: true,
    opacity: 0.72,
    side: T.DoubleSide,
    depthWrite: false,
   });
  }
  return sliceMats[kind];
 };
 // 7 dazzling Neon Liquid-Glass ring styles (transparent glossy water outer + vivid glowing neon core + droplets)
 const neonPalette = [
  { color: 0x6efbff, core: 0x00f0ff }, // 네온 아쿠아 시안
  { color: 0xff85d0, core: 0xff1e9c }, // 네온 핫핑크 마젠타
  { color: 0xbaff6e, core: 0x6eff1f }, // 네온 라임 민트
  { color: 0xffd76e, core: 0xff9d00 }, // 네온 선셋 골드
  { color: 0xc996ff, core: 0xa038ff }, // 네온 바이올렛
  { color: 0xff8299, core: 0xff2957 }, // 네온 코랄 레드
  { color: 0x7ac7ff, core: 0x1a94ff }, // 네온 일렉트릭 블루
 ];
 const neonStyles = neonPalette.map(({ color, core }) => ({
  rim: new T.MeshPhysicalMaterial({
   color,
   emissive: core,
   emissiveIntensity: 0.58,
   roughness: 0.04,
   metalness: 0.08,
   transmission: 0.55,
   transparent: true,
   opacity: 0.48,
   ior: 1.33,
   clearcoat: 1.0,
   clearcoatRoughness: 0.04,
   depthWrite: false,
  }),
  core: new T.MeshBasicMaterial({
   color: core,
   transparent: true,
   opacity: 0.94,
   toneMapped: false,
  }),
  drop: new T.MeshBasicMaterial({
   color: core,
   transparent: true,
   opacity: 0.88,
   toneMapped: false,
  }),
 }));
 const waterRimMat = neonStyles[0].rim;
 const waterCoreMat = neonStyles[0].core;
 const dropletMat = neonStyles[0].drop;
 const chevronTex = chevronTexture('#fff5ad');
 const chevronMat = new T.MeshBasicMaterial({
  map: chevronTex || undefined,
  color: 0xfff5ad,
  transparent: true,
  opacity: 0.85,
  side: T.DoubleSide,
  blending: T.AdditiveBlending,
  depthWrite: false,
 });
 const gatePlaneGeo = new T.PlaneGeometry(7.6, 5.6);
 const chevPlaneGeo = new T.PlaneGeometry(3.4, 1.7);

 let paris = null;
 let decor = new T.Group(), drones = [], trails = [], gates = [], chevrons = [], guides = [], hazardMeshes = [];
 let ghostDrone = null, skillAura = null;
 let theme = -1, pilot = -1, cageHex = -1, lastW = 0, lastH = 0, prevT = 0, shake = 0, fovBoost = 0;
 let lastImpactAt = -1, lastGateAt = -1, lastNearAt = -1;
 const cameraPos = new T.Vector3(), look = new T.Vector3(), desired = new T.Vector3(), tmpPos = new T.Vector3();

 function world(course, fruit, path, altitude, cageColor) {
  if (paris) { scene.remove(paris); paris.userData.dispose(); paris = null; }
  paris = createThemeWorld(course, path, altitude);
  scene.add(paris);
  trails.forEach(tr => tr.dispose());
  scene.remove(decor);
  decor = new T.Group();
  scene.add(decor);
  drones = []; trails = []; gates = []; chevrons = []; guides = []; hazardMeshes = []; flashes.length = 0;
  lastImpactAt = -1; lastGateAt = -1; lastNearAt = -1;

  for (let i = 0; i < 3; i++) {
   const fIdx = [0, 2, 3][([0, 2, 3].indexOf(fruit) + i) % 3];
   const drone = createDrone(fIdx, i === 0 && cageColor ? { cageColor } : {});
   decor.add(drone);
   drones.push(drone);
   const tr = createRibbonTrail(drone.userData.color || 0x9dc728);
   decor.add(tr.mesh);
   trails.push(tr);
   flashes.push(drone.userData.guards.map(guard => {
    const line = new T.LineSegments(cageGeo, flashMaterial);
    line.scale.setScalar(0.62);
    line.visible = false;
    guard.add(line);
    return line;
   }));
  }

  // Translucent holographic Ghost Drone for best-run playback
  ghostDrone = createDrone(fruit, { ghost: true });
  ghostDrone.visible = false;
  decor.add(ghostDrone);

  // Pilot Skill Aura ring/shield around player drone
  const auraColor = fruit === 0 ? 0xff4d6d : fruit === 2 ? 0xffd52a : 0x8dff3b;
  skillAura = new T.Mesh(
   new T.SphereGeometry(2.05, 18, 12),
   new T.MeshBasicMaterial({ color: auraColor, transparent: true, opacity: 0.24, wireframe: true, blending: T.AdditiveBlending, depthWrite: false })
  );
  skillAura.visible = false;
  drones[0].add(skillAura);

  // Pool of 6 3D Aerial Hazards (Fruit Hot-Air Balloons or Glacier Crystals)
  for (let i = 0; i < 6; i++) {
   const hm = createHazardMesh(course === 3, i);
   hm.visible = false;
   decor.add(hm);
   hazardMeshes.push(hm);
  }

  // 7 diverse transparent liquid-water Gates (circle, oval, square, star, heart) with orbiting droplets
  for (let i = 0; i < 7; i++) {
   const g = new T.Group();
   const slice = new T.Mesh(gatePlaneGeo, getSliceMat('lemon'));
   slice.scale.setScalar(0.86);
   const rim = new T.Mesh(gateShapes[0].geo, waterRimMat);
   const inner = new T.Mesh(gateShapes[0].innerGeo, waterCoreMat);
   const droplets = new T.Group();
   for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    const drop = new T.Mesh(geometry.sphere, dropletMat);
    drop.position.set(Math.cos(a) * 3.6, Math.sin(a) * 3.1, 0.14 * (k % 2 ? 1 : -1));
    drop.scale.setScalar(k % 2 === 0 ? 0.17 : 0.11);
    droplets.add(drop);
   }
   g.add(slice, rim, inner, droplets);
   g.userData.slice = slice;
   g.userData.rim = rim;
   g.userData.inner = inner;
   g.userData.droplets = droplets;
   g.userData.shapeIdx = 0;
   decor.add(g);
   gates.push(g);
  }

  // Floating glowing >>> speed guide chevrons
  for (let i = 0; i < 6; i++) {
   const ch = new T.Mesh(chevPlaneGeo, chevronMat);
   decor.add(ch);
   chevrons.push(ch);
  }

  // Soft glowing corridor boundary orbs
  for (let i = 0; i < 36; i++) {
   const guide = mesh('sphere', 0xfff8d2, [0.1, 0.1, 0.1]);
   decor.add(guide);
   guides.push(guide);
  }

  ground.material = material(course === 0 ? 0x86b376 : course >= 3 ? 0xcce4f4 : course === 2 ? 0x9fc2a8 : 0x5c8c8d, 0.9);
  theme = course;
  pilot = fruit;
  cageHex = cageColor ?? -1;
  prevT = 0;
 }

 function render(r, course, fruit, path, altitude) {
  if (theme !== course || pilot !== fruit || (r.cageColor && cageHex !== r.cageColor)) world(course, fruit, path, altitude, r.cageColor);
  const dt = Math.max(0, Math.min(0.05, r.t - prevT));
  const reset = r.t === 0 || r.t < prevT;
  if (reset) trails.forEach(tr => tr.reset());

  if (paris) {
   paris.position.z = r.z * 0.08;
   paris.userData.update?.(r.z, r.t);
  }

  const width = window.innerWidth, height = window.innerHeight;
  const baseFov = width < height ? 70 : 58;
  const isAccel = (r.throttle || 0) > 0.25;
  const isFast = r.boosting || r.slipstream || (fruit === 2 && (r.skillTime || 0) > 0);
  const targetFovBoost = (isFast ? 11 : 0) + (isAccel ? 6.5 : 0) + (shake > 0.12 ? 3.5 : 0);
  fovBoost += (targetFovBoost - fovBoost) * (reset ? 1 : 1 - Math.exp(-dt * 6.5));
  const nextFov = baseFov + fovBoost;
  if (width !== lastW || height !== lastH || Math.abs(camera.fov - nextFov) > 0.08) {
   renderer.setSize(width, height, false);
   camera.aspect = width / height;
   camera.fov = nextFov;
   camera.updateProjectionMatrix();
   lastW = width;
   lastH = height;
  }

  const px = path(r.z) * 11, py = 5 + altitude(r.z) * 8, offset = r.z * 0.08;
  const pos = (z, x = 0, y = 0) => new T.Vector3(path(z) * 11 + x * 6, 5 + altitude(z) * 8 + y * 2.3, -z * 0.08 + offset);

  const playerPos = pos(r.z, r.x, r.y || 0);
  playerPos.y += Math.sin(r.t * 4.2) * 0.14;
  drones[0].position.copy(playerPos);
  const knockRoll = (r.knockSpin || 0) * Math.sin(r.t * 32) * 0.55;
  const barrelSpin = (r.rollTime || 0) > 0 ? (1 - r.rollTime / 0.46) * Math.PI * 2 * (r.rollDir || 1) : 0;
  drones[0].rotation.z = -r.steer * 0.24 + knockRoll - barrelSpin;
  drones[0].rotation.x = (isFast ? -0.16 : isAccel ? -0.11 : -0.03) + (r.climb || 0) * 0.22 + Math.abs(r.knockSpin || 0) * 0.18;
  drones[0].rotation.y = (r.knockSpin || 0) * 0.35;
  drones[0].userData.trail.visible = isFast || isAccel;
  trails[0].push(playerPos, isFast ? 0.64 : isAccel ? 0.44 : 0.26, isFast || isAccel);

  if (skillAura) {
   skillAura.visible = (r.skillTime || 0) > 0;
   if (skillAura.visible) {
    skillAura.rotation.y = r.t * 2.8;
    skillAura.rotation.x = r.t * 1.4;
    skillAura.scale.setScalar(1 + Math.sin(r.t * 10) * 0.06);
   }
  }

  r.bots.forEach((b, i) => {
   const d = drones[i + 1];
   if (!d) return;
   const bp = pos(b.z, b.x, b.y || 0);
   bp.y += Math.sin(r.t * 4 + i * 2) * 0.12;
   d.position.copy(bp);
   const bSpin = b.spin || 0;
   d.rotation.z = Math.sin(r.t + i) * 0.09 + bSpin * 0.55;
   d.rotation.y = bSpin * 0.45;
   d.visible = Math.abs(b.z - r.z) < 1500;
   trails[i + 1].mesh.visible = d.visible;
   if (d.visible) trails[i + 1].push(bp, 0.22, false);
  });

  // Update Ghost Drone from best saved run (hide when close to player to prevent double-vision overlap!)
  if (ghostDrone) {
   const gDist = r.ghostPos ? Math.abs(r.ghostPos.z - r.z) : 0;
   if (r.ghostPos && gDist >= 45 && gDist < 1200) {
    ghostDrone.visible = true;
    ghostDrone.position.copy(pos(r.ghostPos.z, r.ghostPos.x, r.ghostPos.y || 0));
    ghostDrone.userData.rotors.forEach(p => p.rotation.y = r.t * 64);
   } else {
    ghostDrone.visible = false;
   }
  }

  // Update 3D Aerial Hazards (Fruit Hot-Air Balloons / Glacier Crystals)
  if (r.hazards && hazardMeshes.length) {
   const upcoming = r.hazards.filter(h => !h.hit && h.z > r.z - 60 && h.z < r.z + 1450).slice(0, hazardMeshes.length);
   hazardMeshes.forEach((hm, i) => {
    const h = upcoming[i];
    hm.visible = !!h;
    if (h) {
     const hp = pos(h.z, h.x, h.y);
     hp.y += Math.sin(r.t * 2.2 + h.z * 0.01) * 0.42;
     hm.position.copy(hp);
     hm.rotation.y = r.t * (course === 3 ? 1.5 : 0.45) + i;
    }
   });
  }

  drones.forEach((d, i) => {
   d.userData.rotors.forEach(p => p.rotation.y = r.t * (isFast && i === 0 ? 96 : 64));
   d.userData.rabbit.rotation.z = Math.sin(r.t * 3.4 + i) * 0.035;
  });

  // Trigger spectacular spark burst & shockwave on new drone-to-drone collision, gate pass, or near-miss!
  const impact = r.impact;
  if (impact && impact.at !== undefined && impact.at !== lastImpactAt && impact.until > r.t) {
   lastImpactAt = impact.at;
   const guardObj = drones[0].userData.guards[impact.own];
   if (guardObj) {
    guardObj.getWorldPosition(tmpPos);
    impactFX.burst(tmpPos, 'collision');
   }
   shake = 0.46;
  }
  if (r.gateAt !== undefined && r.gateAt > 0 && r.gateAt !== lastGateAt) {
   lastGateAt = r.gateAt;
   impactFX.burst(playerPos, 'gate');
  }
  if (r.nearMissAt !== undefined && r.nearMissAt > 0 && r.nearMissAt !== lastNearAt) {
   lastNearAt = r.nearMissAt;
   impactFX.burst(playerPos, 'gate');
  }

  flashes.forEach((group, d) => group.forEach((line, i) => {
   line.visible = !!impact && impact.until > r.t && ((d === 0 && i === impact.own) || (d === impact.bot + 1 && i === impact.other));
  }));
  if (impact) flashMaterial.opacity = Math.min(1, Math.max(0, (impact.until - r.t) / 0.22));
  impactFX.update(dt);

  // Update diverse Transparent Water-Halo Gates (varied shapes, sizes, X/Y positions)
  const mood = moodFor(course, r.z);
  const gateMat = getSliceMat(mood.fruit);
  const goldMat = getSliceMat('gold');
  gates.forEach((g, i) => {
   const z = r.nextGate + i * 220;
   g.visible = z <= r.end;
   if (g.visible) {
    const lay = gateLayout(z);
    const shape = gateShapes[lay.shapeIdx];
    const bobY = Math.sin(r.t * 1.9 + lay.idx * 1.3) * 0.35;
    const swayX = Math.cos(r.t * 1.2 + lay.idx * 0.9) * 0.08;
    const gp = pos(z, lay.x + swayX);
    g.position.set(gp.x, gp.y + lay.yOff + bobY, gp.z);
    if (g.userData.shapeIdx !== lay.shapeIdx) {
     g.userData.rim.geometry = shape.geo;
     g.userData.inner.geometry = shape.innerGeo;
     g.userData.shapeIdx = lay.shapeIdx;
    }
    const isGold = lay.idx % 3 === 0;
    const neon = neonStyles[lay.idx % neonStyles.length];
    g.userData.slice.material = isGold ? goldMat : gateMat;
    g.userData.slice.visible = lay.shapeIdx <= 1; // Subtle liquid fruit shimmer inside circle/oval
    g.userData.rim.material = neon.rim;
    g.userData.inner.material = neon.core;
    if (g.userData.neonIdx !== lay.idx % neonStyles.length) {
     g.userData.neonIdx = lay.idx % neonStyles.length;
     g.userData.droplets.children.forEach(d => { d.material = neon.drop; });
    }
    const rotZ = shape.spin ? r.t * shape.spin + lay.idx * 0.5 : Math.sin(r.t * 1.6 + lay.idx) * 0.12;
    g.userData.rim.rotation.z = rotZ;
    g.userData.inner.rotation.z = rotZ;
    g.userData.slice.rotation.z = r.t * (isGold ? 0.9 : 0.45) + i;
    g.userData.droplets.rotation.z = -r.t * 0.9 - i;
    const pulse = lay.scale * (1 + Math.sin(r.t * 3.4 + lay.idx) * 0.03);
    g.scale.setScalar(pulse);
   }
  });

  // Update glowing >>> speed guide chevrons ahead of player
  const baseChev = Math.floor(r.z / 160) * 160;
  chevrons.forEach((ch, i) => {
   const z = baseChev + (i + 1) * 160;
   ch.visible = z <= r.end;
   if (ch.visible) {
    const p = pos(z, Math.sin(z / 500) * 0.25);
    ch.position.set(p.x, p.y - 1.35 + Math.sin(r.t * 5 + i) * 0.16, p.z);
    ch.rotation.z = -Math.PI / 2;
   }
  });

  guides.forEach((g, i) => {
   const z = Math.floor(r.z / 55) * 55 + (Math.floor(i / 2) - 1) * 55;
   g.position.copy(pos(z, (i % 2 ? 1 : -1) * 1.33));
   g.position.y -= 1.85;
  });

  // Dynamic camera with directional recoil shake & smooth vertical flight tracking
  shake = Math.max(0, shake - dt * 1.15);
  desired.set(playerPos.x * 0.42 + px * 0.58, py + 3.65 + (r.y || 0) * 1.65, width < height ? 11.8 : 9.4);
  if (reset) cameraPos.copy(desired);
  else cameraPos.lerp(desired, 1 - Math.exp(-dt * 4.8));
  camera.position.copy(cameraPos);
  camera.position.x += Math.sin(r.t * 82) * shake;
  camera.position.y += Math.cos(r.t * 73) * shake * 0.55;
  look.set(path(r.z + 185) * 11, py + 0.45 + (r.y || 0) * 1.1, -14);
  camera.lookAt(look);

  atmosphere.update(course, r.z, r.t, reset ? 0 : dt, camera.position);
  renderer.render(scene, camera);
  prevT = r.t;
 }

 canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault();
  window.Sky3D = null;
  canvas.hidden = true;
  document.getElementById('scene').hidden = false;
  document.getElementById('renderStatus').textContent = '3D 화면 연결이 끊겨 간단 화면으로 전환했습니다. 새로고침하면 다시 시도합니다.';
 });
 window.Sky3D = { render };
 document.getElementById('renderStatus').textContent = '8개 거리 실시간 3D · 스카이돔 · 통과 아치 · 불꽃 범퍼';
}

if (typeof window !== 'undefined') init();
