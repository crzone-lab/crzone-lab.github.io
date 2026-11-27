import * as T from '../vendor/three.module.min.js';
import { cobblestoneTexture, waterTexture } from './textures.mjs';
import { createLemonTowers } from './buildings.mjs';

// Builds a curved ribbon mesh following path(z) from startZ to endZ
function ribbonGeometry(path, startZ, endZ, halfWidth, y, steps, repeatV = 1) {
 const positions = [], normals = [], uvs = [], indices = [];
 for (let i = 0; i <= steps; i++) {
  const t = i / steps;
  const z = startZ + (endZ - startZ) * t;
  const cx = path(z) * 11;
  const wz = -z * 0.08;
  positions.push(cx - halfWidth, y, wz, cx + halfWidth, y, wz);
  normals.push(0, 1, 0, 0, 1, 0);
  uvs.push(0, t * repeatV, 1, t * repeatV);
  if (i < steps) {
   const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
   indices.push(a, b, c, b, d, c);
  }
 }
 const g = new T.BufferGeometry();
 g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
 g.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
 g.setAttribute('uv', new T.Float32BufferAttribute(uvs, 2));
 g.setIndex(indices);
 return g;
}

// Fly-through overhead arch: pillars strictly outside |x| >= 10.2, beam/arch strictly y >= 9.6
// Guaranteed ZERO intersection with flight corridor (|x| <= 8.5, y <= 8.5)!
function createFlyThroughArch(kind, cx, wz) {
 const g = new T.Group();
 g.position.set(cx, 0, wz);
 const mats = [];
 const mat = (color, opts = {}) => {
  const m = new T.MeshStandardMaterial({ color, roughness: 0.72, ...opts });
  mats.push(m);
  return m;
 };
 const box = (w, h, d, m, x, y, z, rz = 0) => {
  const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  mesh.rotation.z = rz;
  g.add(mesh);
  return mesh;
 };

 if (kind === 'watermelon') {
  // Giant curved watermelon rind grand arch spanning overhead
  const rind = mat(0x2e7d47, { roughness: 0.55 });
  const pith = mat(0xb8e086, { roughness: 0.65 });
  const flesh = mat(0xf45d68, { roughness: 0.5 });
  const seed = mat(0x2b2024, { roughness: 0.4 });
  const stone = mat(0xf2dfbe, { roughness: 0.85 });
  for (const s of [-1, 1]) {
   box(2.6, 10.5, 3.2, stone, s * 11.4, 5.25, 0);
   box(3.2, 0.9, 3.8, stone, s * 11.4, 10.4, 0);
  }
  const outer = new T.Mesh(new T.TorusGeometry(11.4, 1.35, 10, 28, Math.PI), rind);
  outer.position.set(0, 10.0, 0);
  outer.scale.set(1, 0.72, 1.1);
  g.add(outer);
  const mid = new T.Mesh(new T.TorusGeometry(10.2, 0.7, 8, 28, Math.PI), pith);
  mid.position.set(0, 10.0, 0);
  mid.scale.set(1, 0.72, 1.0);
  g.add(mid);
  const inner = new T.Mesh(new T.TorusGeometry(9.5, 0.55, 8, 28, Math.PI), flesh);
  inner.position.set(0, 10.0, 0);
  inner.scale.set(1, 0.72, 0.9);
  g.add(inner);
  for (let i = 1; i < 8; i++) {
   const a = (i / 8) * Math.PI;
   const sd = new T.Mesh(new T.SphereGeometry(0.26, 8, 6), seed);
   sd.position.set(Math.cos(a) * 9.5, 10.0 + Math.sin(a) * 9.5 * 0.72, 0.55);
   sd.scale.set(0.8, 1.5, 0.6);
   g.add(sd);
  }
 } else if (kind === 'market') {
  // Warm timber market arch with hanging glowing fruit lanterns & striped banner
  const wood = mat(0x7c4d32, { roughness: 0.82 });
  const cream = mat(0xfff0cc);
  const coral = mat(0xf26d5b);
  const lamp = mat(0xffe17d, { emissive: 0xffae33, emissiveIntensity: 0.95, roughness: 0.3 });
  for (const s of [-1, 1]) {
   box(1.5, 11.6, 1.6, wood, s * 11.1, 5.8, 0);
   box(2.8, 0.45, 2.2, coral, s * 10.6, 11.2, 0, s * 0.25);
  }
  box(23.5, 0.65, 1.2, wood, 0, 11.1, 0);
  // Hanging festive lanterns above flight corridor (y >= 9.7)
  for (let i = -4; i <= 4; i++) {
   const x = i * 2.1;
   const sag = Math.cos((i / 4.5) * Math.PI * 0.5) * 0.65;
   const orb = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), i % 2 === 0 ? lamp : coral);
   orb.position.set(x, 10.45 - sag, 0);
   g.add(orb);
   box(0.55, 0.35, 0.12, i % 2 === 0 ? cream : coral, x, 10.95, 0.45);
  }
 } else if (kind === 'garden') {
  // Glass conservatory sky-bridge with hanging vines
  const stone = mat(0xf0e4cb, { roughness: 0.85 });
  const glass = mat(0x6bd4c8, { roughness: 0.18, metalness: 0.25, transparent: true, opacity: 0.68 });
  const brass = mat(0xc79a4b, { metalness: 0.55, roughness: 0.35 });
  const leaf = mat(0x4ea854, { roughness: 0.78 });
  const leafLt = mat(0x91d154, { roughness: 0.75 });
  for (const s of [-1, 1]) {
   box(2.2, 11.4, 2.6, stone, s * 11.3, 5.7, 0);
  }
  box(23.2, 0.6, 2.4, stone, 0, 10.3, 0);
  box(21.4, 1.6, 2.0, glass, 0, 11.4, 0);
  box(22.4, 0.28, 2.3, brass, 0, 12.3, 0);
  // Hanging vines (stay strictly y >= 9.4)
  for (let i = -5; i <= 5; i++) {
   const vine = new T.Mesh(new T.SphereGeometry(0.45, 8, 6), i % 2 ? leaf : leafLt);
   vine.position.set(i * 1.75, 9.85 - (Math.abs(i) % 2) * 0.22, 1.1);
   vine.scale.set(1.2, 0.75, 0.7);
   g.add(vine);
  }
 } else if (kind === 'waterfront') {
  // Mediterranean stone viaduct arch with warm lanterns
  const stone = mat(0xf2dec0, { roughness: 0.84 });
  const tile = mat(0xe3764b, { roughness: 0.78 });
  const lamp = mat(0xffd77a, { emissive: 0xffa73b, emissiveIntensity: 0.9, roughness: 0.3 });
  for (const s of [-1, 1]) {
   box(2.5, 11.0, 2.8, stone, s * 11.5, 5.5, 0);
   const glow = new T.Mesh(new T.SphereGeometry(0.42, 10, 8), lamp);
   glow.position.set(s * 10.1, 8.6, 1.2);
   g.add(glow);
  }
  const arch = new T.Mesh(new T.TorusGeometry(11.4, 0.9, 8, 26, Math.PI), stone);
  arch.position.set(0, 9.8, 0);
  arch.scale.set(1, 0.52, 1.4);
  g.add(arch);
  box(24.5, 0.75, 3.0, stone, 0, 15.6, 0);
  box(25.2, 0.35, 3.4, tile, 0, 16.1, 0);
 } else if (kind === 'festival') {
  // Cherry festival glowing twin-tower arch & floating lantern canopy
  const cherry = mat(0xd94169, { roughness: 0.55 });
  const cream = mat(0xfff0d9);
  const gold = mat(0xffd86b, { emissive: 0xffaa33, emissiveIntensity: 1.0, roughness: 0.25 });
  for (const s of [-1, 1]) {
   box(2.2, 13.5, 2.4, cream, s * 11.4, 6.75, 0);
   box(2.7, 1.4, 2.8, cherry, s * 11.4, 13.8, 0);
   const top = new T.Mesh(new T.ConeGeometry(1.9, 3.2, 6), cherry);
   top.position.set(s * 11.4, 16.1, 0);
   g.add(top);
  }
  const arch = new T.Mesh(new T.TorusGeometry(11.2, 0.55, 8, 24, Math.PI), cherry);
  arch.position.set(0, 10.2, 0);
  arch.scale.set(1, 0.45, 1);
  g.add(arch);
  for (let i = -5; i <= 5; i++) {
   const lan = new T.Mesh(new T.SphereGeometry(0.46, 10, 8), gold);
   lan.position.set(i * 1.85, 10.4 + Math.cos((i / 5.5) * Math.PI * 0.5) * 2.2, 0);
   g.add(lan);
  }
 } else if (kind === 'ice') {
  // Translucent crystal glacier arch
  const ice = mat(0x88dcff, { roughness: 0.16, metalness: 0.18, transparent: true, opacity: 0.78, emissive: 0x226688, emissiveIntensity: 0.3 });
  const frost = mat(0xdcf6ff, { roughness: 0.32 });
  for (const s of [-1, 1]) {
   const spire = new T.Mesh(new T.ConeGeometry(2.1, 14.5, 6), ice);
   spire.position.set(s * 11.5, 7.25, 0);
   g.add(spire);
  }
  const arch = new T.Mesh(new T.TorusGeometry(11.4, 1.05, 6, 20, Math.PI), ice);
  arch.position.set(0, 10.1, 0);
  arch.scale.set(1, 0.62, 1.1);
  g.add(arch);
  const crown = new T.Mesh(new T.OctahedronGeometry(1.3, 0), frost);
  crown.position.set(0, 17.5, 0);
  g.add(crown);
 } else if (kind === 'swiss') {
  // Snow-capped alpine timber bridge arch
  const wood = mat(0x7c533c, { roughness: 0.85 });
  const snow = mat(0xf4faff, { roughness: 0.78 });
  const warm = mat(0xffd982, { emissive: 0xffa838, emissiveIntensity: 0.9, roughness: 0.3 });
  for (const s of [-1, 1]) {
   box(2.0, 11.2, 2.4, wood, s * 11.4, 5.6, 0);
   const lan = new T.Mesh(new T.SphereGeometry(0.38, 8, 6), warm);
   lan.position.set(s * 10.1, 8.8, 1.0);
   g.add(lan);
  }
  box(24.0, 1.0, 2.8, wood, 0, 10.8, 0);
  box(24.8, 0.55, 3.2, snow, 0, 11.6, 0);
 }

 g.userData.dispose = () => {
  g.traverse(o => { if (o.isMesh) o.geometry.dispose(); });
  mats.forEach(m => m.dispose());
 };
 return g;
}

export function createCorridorGround(path, theme, length) {
 const root = new T.Group();
 root.name = 'Corridor_Ground_And_Arches';
 const waterMaterials = [];
 const disposables = [];
 const arches = [];

 const addMesh = (geo, mat) => {
  const m = new T.Mesh(geo, mat);
  m.receiveShadow = true;
  root.add(m);
  disposables.push(geo, mat);
  return m;
 };

 if (theme === 0) {
  const streets = globalThis.FruitStreets?.slice(0, 6) || [];
  // Per-street road / canal ribbons
  for (const s of streets) {
   const len = s.end - s.start;
   const steps = Math.max(18, Math.round(len / 24));
   const isWater = s.style === 2 || s.style === 4;
   if (isWater) {
    // Sparkling canal right under the flight path + stone embankments on both sides
    const wTex = waterTexture(s.style === 4 ? 'golden' : 'turquoise');
    const wMat = new T.MeshStandardMaterial({
     color: s.style === 4 ? 0x6cb8c4 : 0x4cc4d4,
     ...(wTex ? { map: wTex } : {}),
     roughness: 0.18,
     metalness: 0.22,
     emissive: s.style === 4 ? 0x261808 : 0x09242b,
     emissiveIntensity: 0.25,
    });
    if (wTex) waterMaterials.push(wMat);
    addMesh(ribbonGeometry(path, s.start, s.end, 11.5, -0.05, steps, len / 110), wMat);
   } else {
    const variant = s.style === 1 ? 'market' : s.style === 5 ? 'festival' : s.style === 3 ? 'plaza' : 'warm';
    const cTex = cobblestoneTexture(variant);
    const rMat = new T.MeshStandardMaterial({
     color: 0xffffff,
     ...(cTex ? { map: cTex } : {}),
     roughness: 0.86,
    });
    addMesh(ribbonGeometry(path, s.start, s.end, 9.6, 0.02, steps, len / 95), rMat);
   }
  }

  // Stone curbs + warm glowing streetlamps along both sides of the entire 6-street boulevard
  const lampCount = Math.floor(length / 130);
  const postGeo = new T.CylinderGeometry(0.11, 0.15, 3.6, 7);
  const bulbGeo = new T.SphereGeometry(0.32, 8, 6);
  const postMat = new T.MeshStandardMaterial({ color: 0x495b54, roughness: 0.65, metalness: 0.35 });
  const bulbMat = new T.MeshStandardMaterial({ color: 0xffe9a6, emissive: 0xffb845, emissiveIntensity: 0.95, roughness: 0.25 });
  const posts = new T.InstancedMesh(postGeo, postMat, lampCount * 2);
  const bulbs = new T.InstancedMesh(bulbGeo, bulbMat, lampCount * 2);
  const dummy = new T.Object3D();
  let idx = 0;
  for (let i = 0; i < lampCount; i++) {
   const z = 75 + i * 130;
   const cx = path(z) * 11;
   const wz = -z * 0.08;
   for (const side of [-1, 1]) {
    const lx = cx + side * 9.85;
    dummy.position.set(lx, 1.8, wz);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    posts.setMatrixAt(idx, dummy.matrix);
    dummy.position.set(lx, 3.75, wz);
    dummy.updateMatrix();
    bulbs.setMatrixAt(idx, dummy.matrix);
    idx++;
   }
  }
  posts.computeBoundingSphere();
  bulbs.computeBoundingSphere();
  root.add(posts, bulbs);
  disposables.push(postGeo, bulbGeo, postMat, bulbMat);

  // Place iconic Lemon Twin-Tower Bridge in Street 1 (scaled so opening clears ±10m, y>=10m!)
  const lemonGate = createLemonTowers();
  lemonGate.scale.set(2.35, 1.36, 1.15);
  const lgZ = 480;
  lemonGate.position.set(path(lgZ) * 11, 0, -lgZ * 0.08);
  lemonGate.userData.trackRange = [lgZ - 140, lgZ + 140];
  root.add(lemonGate);
  arches.push(lemonGate);

  // Place signature fly-through arches across all 6 Fruit Kingdom streets
  const archSpecs = [
   ['market', 1120], ['market', 1620],
   ['watermelon', 2060], ['watermelon', 2740],
   ['garden', 3220], ['garden', 3820],
   ['waterfront', 4320], ['waterfront', 4880],
   ['festival', 5360], ['festival', 5780],
  ];
  for (const [kind, z] of archSpecs) {
   const arch = createFlyThroughArch(kind, path(z) * 11, -z * 0.08);
   arch.userData.trackRange = [z - 160, z + 160];
   root.add(arch);
   arches.push(arch);
  }
 } else if (theme === 3 || theme === 4) {
  const isIce = theme === 3;
  const steps = Math.max(24, Math.round(length / 26));
  const tex = isIce ? waterTexture('ice') : cobblestoneTexture('snow');
  const mat = new T.MeshStandardMaterial({
   color: isIce ? 0x9ce2ff : 0xf4f9ff,
   ...(tex ? { map: tex } : {}),
   roughness: isIce ? 0.16 : 0.78,
   metalness: isIce ? 0.25 : 0.02,
  });
  if (isIce && tex) waterMaterials.push(mat);
  addMesh(ribbonGeometry(path, 0, length, 10.5, 0.02, steps, length / 100), mat);

  // Dramatic fly-through glacier crystal arches / alpine snow bridges
  for (const z of [340, 740, 1140]) {
   if (z >= length - 120) continue;
   const arch = createFlyThroughArch(isIce ? 'ice' : 'swiss', path(z) * 11, -z * 0.08);
   arch.userData.trackRange = [z - 160, z + 160];
   root.add(arch);
   arches.push(arch);
  }
 }

 root.userData.update = (z, t = 0) => {
  for (const m of waterMaterials) {
   if (m.map) m.map.offset.y = -t * 0.14;
  }
  for (const arch of arches) {
   const [a, b] = arch.userData.trackRange;
   arch.visible = (a - z) * 0.08 < 145 && (b - z) * 0.08 > -32;
  }
 };

 root.userData.dispose = () => {
  for (const arch of arches) arch.userData.dispose?.();
  for (const d of disposables) d.dispose?.();
 };

 return root;
}
