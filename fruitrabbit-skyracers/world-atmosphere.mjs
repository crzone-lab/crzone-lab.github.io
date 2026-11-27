import * as T from './vendor/three.module.min.js';
import { sparkTexture } from './architecture/textures.mjs';

// 8 distinct street atmospheres + 2 free-flight moods
export const STREET_MOODS = [
 // 0: 레몬 출발대로 — 상쾌한 아침 햇살
 {
  name: '레몬 출발대로', fruit: 'lemon',
  zenith: 0x3b9be8, horizon: 0xfff0c8, sunColor: 0xfff4c2, sunDir: [-0.45, 0.55, -0.7],
  fog: 0xd9eef7, fogNear: 52, fogFar: 165,
  hemiSky: 0xfff8e6, hemiGround: 0x8ea874, hemiInt: 2.6,
  dirColor: 0xfff0c4, dirInt: 3.1,
  particle: 'sparkle', particleColor: 0xfff2a8,
  aurora: 0,
 },
 // 1: 과일시장 골목 — 활기찬 오전 테라코타
 {
  name: '과일시장 골목', fruit: 'lemon',
  zenith: 0x459ce0, horizon: 0xffe4b8, sunColor: 0xffe6a8, sunDir: [-0.35, 0.65, -0.65],
  fog: 0xf2dfc8, fogNear: 48, fogFar: 155,
  hemiSky: 0xfff2dc, hemiGround: 0x9c7b5c, hemiInt: 2.5,
  dirColor: 0xffe3b3, dirInt: 3.0,
  particle: 'sparkle', particleColor: 0xffd788,
  aurora: 0,
 },
 // 2: 수박 공연장 거리 — 화창한 정오 에메랄드/산호
 {
  name: '수박 공연장 거리', fruit: 'watermelon',
  zenith: 0x268ee6, horizon: 0xcff3f0, sunColor: 0xffffff, sunDir: [0.25, 0.78, -0.58],
  fog: 0xbfe8ee, fogNear: 56, fogFar: 175,
  hemiSky: 0xeefbff, hemiGround: 0x629672, hemiInt: 2.8,
  dirColor: 0xfff9ea, dirInt: 3.2,
  particle: 'petal', particleColor: 0xff9aa6,
  aurora: 0,
 },
 // 3: 키위 공중정원길 — 맑은 오후 라임/유리 청록
 {
  name: '키위 공중정원길', fruit: 'kiwi',
  zenith: 0x359fd6, horizon: 0xdff7d4, sunColor: 0xfff8d2, sunDir: [0.42, 0.62, -0.66],
  fog: 0xcbeed6, fogNear: 54, fogFar: 170,
  hemiSky: 0xf5ffe8, hemiGround: 0x5c8f58, hemiInt: 2.7,
  dirColor: 0xfff4cf, dirInt: 3.0,
  particle: 'petal', particleColor: 0xd2f57c,
  aurora: 0,
 },
 // 4: 감귤 수변거리 — 골든아워 노을
 {
  name: '감귤 수변거리', fruit: 'citrus',
  zenith: 0x396cb8, horizon: 0xffbe7b, sunColor: 0xffcf75, sunDir: [-0.52, 0.34, -0.78],
  fog: 0xf7cfa0, fogNear: 50, fogFar: 168,
  hemiSky: 0xffdfba, hemiGround: 0x4b7d88, hemiInt: 2.5,
  dirColor: 0xffb86c, dirInt: 3.3,
  particle: 'sparkle', particleColor: 0xffd584,
  aurora: 0,
 },
 // 5: 체리 축제대로 — 황혼~초저녁 축제 야경
 {
  name: '체리 축제대로', fruit: 'cherry',
  zenith: 0x2e2e6e, horizon: 0xf28fa6, sunColor: 0xffa6b8, sunDir: [0.3, 0.22, -0.92],
  fog: 0xd98fa8, fogNear: 46, fogFar: 158,
  hemiSky: 0xffd2e0, hemiGround: 0x5d4368, hemiInt: 2.2,
  dirColor: 0xffa899, dirInt: 2.5,
  particle: 'lantern', particleColor: 0xffd878,
  aurora: 0,
 },
 // 6: 빙하 수정거리 — 오로라 극야
 {
  name: '빙하 수정거리', fruit: 'ice',
  zenith: 0x163868, horizon: 0x8be5f5, sunColor: 0xcff8ff, sunDir: [-0.3, 0.45, -0.84],
  fog: 0x9cdcf2, fogNear: 48, fogFar: 162,
  hemiSky: 0xd6f6ff, hemiGround: 0x5c8ab0, hemiInt: 2.6,
  dirColor: 0xdff8ff, dirInt: 2.8,
  particle: 'ice', particleColor: 0xc7f5ff,
  aurora: 1,
 },
 // 7: 스위스 설원마을 — 눈 내리는 알프스 오후
 {
  name: '스위스 설원마을', fruit: 'snow',
  zenith: 0x4b85c2, horizon: 0xe6f2fc, sunColor: 0xfff2d8, sunDir: [0.4, 0.5, -0.75],
  fog: 0xd6e8f6, fogNear: 46, fogFar: 160,
  hemiSky: 0xf2f8ff, hemiGround: 0x7c93a8, hemiInt: 2.7,
  dirColor: 0xfff0d6, dirInt: 2.8,
  particle: 'snow', particleColor: 0xffffff,
  aurora: 0,
 },
];

export const FREE_MOODS = {
 1: {
  name: '네온 수변도시', fruit: 'citrus',
  zenith: 0x2b5080, horizon: 0xd6d2c4, sunColor: 0xffe6ba, sunDir: [-0.4, 0.42, -0.8],
  fog: 0xc9d7d4, fogNear: 50, fogFar: 165,
  hemiSky: 0xeaf6ff, hemiGround: 0x55757a, hemiInt: 2.6,
  dirColor: 0xffe6c2, dirInt: 2.9,
  particle: 'sparkle', particleColor: 0x9cf7ec,
  aurora: 0,
 },
 2: {
  name: '알프스 과일마을', fruit: 'kiwi',
  zenith: 0x3b86cc, horizon: 0xdef0f5, sunColor: 0xfff8de, sunDir: [0.35, 0.6, -0.7],
  fog: 0xc8e3eb, fogNear: 52, fogFar: 170,
  hemiSky: 0xf4fbff, hemiGround: 0x6e8f7b, hemiInt: 2.7,
  dirColor: 0xfff5db, dirInt: 3.0,
  particle: 'petal', particleColor: 0xffffff,
  aurora: 0,
 },
};

export function moodFor(course, z) {
 if (course === 3) return STREET_MOODS[6];
 if (course === 4) return STREET_MOODS[7];
 if (course === 1 || course === 2) return FREE_MOODS[course];
 const streets = globalThis.FruitStreets || [];
 let idx = 0;
 for (let i = 0; i < 6 && i < streets.length; i++) {
  if (z >= streets[i].start) idx = i;
 }
 return STREET_MOODS[idx] || STREET_MOODS[0];
}

export function createWorldAtmosphere(scene) {
 const group = new T.Group();
 group.name = 'World_Atmosphere';

 // 1. Gradient Sky Dome + Sun Halo + Optional Aurora
 const skyUniforms = {
  uZenith: { value: new T.Color(0x3b9be8) },
  uHorizon: { value: new T.Color(0xfff0c8) },
  uSunColor: { value: new T.Color(0xfff4c2) },
  uSunDir: { value: new T.Vector3(-0.45, 0.55, -0.7).normalize() },
  uTime: { value: 0 },
  uAurora: { value: 0 },
 };
 const skyMat = new T.ShaderMaterial({
  side: T.BackSide,
  depthWrite: false,
  fog: false,
  uniforms: skyUniforms,
  vertexShader: `
   varying vec3 vDir;
   void main() {
    vDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
   }
  `,
  fragmentShader: `
   uniform vec3 uZenith;
   uniform vec3 uHorizon;
   uniform vec3 uSunColor;
   uniform vec3 uSunDir;
   uniform float uTime;
   uniform float uAurora;
   varying vec3 vDir;
   void main() {
    vec3 d = normalize(vDir);
    float h = clamp(d.y * 1.15 + 0.08, 0.0, 1.0);
    vec3 col = mix(uHorizon, uZenith, pow(h, 0.58));
    float sunAmt = max(dot(d, normalize(uSunDir)), 0.0);
    col += uSunColor * (pow(sunAmt, 8.0) * 0.35 + pow(sunAmt, 96.0) * 0.85);
    if (uAurora > 0.01 && d.y > 0.05) {
     float wave = sin(d.x * 7.0 + uTime * 0.45 + sin(d.z * 4.0) * 1.5);
     float band = smoothstep(0.08, 0.38, d.y) * smoothstep(0.82, 0.36, d.y) * smoothstep(0.1, 0.95, wave * 0.5 + 0.5);
     vec3 aur = mix(vec3(0.25, 0.95, 0.78), vec3(0.45, 0.65, 1.0), d.x * 0.5 + 0.5);
     col += aur * band * 0.42 * uAurora;
    }
    gl_FragColor = vec4(col, 1.0);
   }
  `,
 });
 const skyDome = new T.Mesh(new T.SphereGeometry(185, 24, 16), skyMat);
 group.add(skyDome);

 // 2. Distant Horizon Vista (Mountains + Distant Fruit Citadel + Fluffy Clouds)
 const vista = new T.Group();
 vista.name = 'Horizon_Vista';
 const mtnGeo = new T.ConeGeometry(1, 1, 7);
 const mtnMat = new T.MeshStandardMaterial({ color: 0x6f9e9e, roughness: 0.92, fog: true });
 const capMat = new T.MeshStandardMaterial({ color: 0xf2f8ff, roughness: 0.85, fog: true });
 for (let i = 0; i < 16; i++) {
  const angle = -Math.PI * 0.48 + (i / 15) * Math.PI * 0.96;
  const dist = 132 + (i % 3) * 14;
  const h = 28 + ((i * 19) % 34);
  const w = 22 + (i % 4) * 9;
  const x = Math.sin(angle) * dist;
  const z = -Math.cos(angle) * dist;
  const peak = new T.Mesh(mtnGeo, mtnMat);
  peak.position.set(x, h * 0.4 - 4, z);
  peak.scale.set(w, h, w * 0.85);
  vista.add(peak);
  if (h > 36) {
   const cap = new T.Mesh(mtnGeo, capMat);
   cap.position.set(x, h * 0.72 - 4, z);
   cap.scale.set(w * 0.42, h * 0.36, w * 0.36);
   vista.add(cap);
  }
 }

 // Distant Fruit Kingdom Citadel silhouette on the horizon
 const citadel = new T.Group();
 const citStone = new T.MeshStandardMaterial({ color: 0xf4e4c8, roughness: 0.85 });
 const citDome = new T.MeshStandardMaterial({ color: 0x9bd154, roughness: 0.45, emissive: 0x456b20, emissiveIntensity: 0.25 });
 const citGold = new T.MeshStandardMaterial({ color: 0xf5c84c, roughness: 0.38 });
 const boxGeo = new T.BoxGeometry(1, 1, 1);
 const sphGeo = new T.SphereGeometry(1, 14, 10);
 const cylGeo = new T.CylinderGeometry(1, 1, 1, 12);
 const baseHill = new T.Mesh(cylGeo, new T.MeshStandardMaterial({ color: 0x6a9a76, roughness: 0.9 }));
 baseHill.position.set(0, 6, 0);
 baseHill.scale.set(16, 14, 10);
 citadel.add(baseHill);
 for (const [x, y, w, h] of [[-7, 15, 4.5, 9], [0, 17, 7, 13], [7, 14, 4.5, 8], [-11, 12, 3, 6], [11, 12, 3, 6]]) {
  const tower = new T.Mesh(boxGeo, citStone);
  tower.position.set(x, y, 0);
  tower.scale.set(w, h, 4.5);
  citadel.add(tower);
 }
 const mainDome = new T.Mesh(sphGeo, citDome);
 mainDome.position.set(0, 24.5, 0);
 mainDome.scale.set(4.5, 4.2, 4.5);
 citadel.add(mainDome);
 const spire = new T.Mesh(mtnGeo, citGold);
 spire.position.set(0, 29.8, 0);
 spire.scale.set(1.3, 4.2, 1.3);
 citadel.add(spire);
 citadel.position.set(14, -2, -138);
 vista.add(citadel);

 // Volumetric-style cloud clusters
 const clouds = new T.Group();
 const cloudMat = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, transparent: true, opacity: 0.88, fog: false });
 for (let i = 0; i < 14; i++) {
  const cl = new T.Group();
  const bx = ((i * 37) % 190) - 95;
  const by = 28 + (i % 4) * 9;
  const bz = -75 - (i % 5) * 18;
  for (let p = 0; p < 4; p++) {
   const puff = new T.Mesh(sphGeo, cloudMat);
   puff.position.set((p - 1.5) * 3.8, (p % 2) * 1.1, (p % 3 - 1) * 1.2);
   const r = 3.2 + ((i + p) % 3) * 1.6;
   puff.scale.set(r * 1.45, r * 0.72, r * 0.9);
   cl.add(puff);
  }
  cl.position.set(bx, by, bz);
  cl.userData.baseX = bx;
  cl.userData.speed = 0.6 + (i % 4) * 0.35;
  clouds.add(cl);
 }
 vista.add(clouds);
 group.add(vista);

 // 3. Atmospheric Particle Field (sparkles / petals / lanterns / ice / snow)
 const PCOUNT = 120;
 const pPositions = new Float32Array(PCOUNT * 3);
 const pSeeds = new Float32Array(PCOUNT * 3);
 for (let i = 0; i < PCOUNT; i++) {
  pSeeds[i * 3] = (Math.random() - 0.5) * 44;
  pSeeds[i * 3 + 1] = Math.random() * 18 + 1;
  pSeeds[i * 3 + 2] = -Math.random() * 88 + 12;
  pPositions[i * 3] = pSeeds[i * 3];
  pPositions[i * 3 + 1] = pSeeds[i * 3 + 1];
  pPositions[i * 3 + 2] = pSeeds[i * 3 + 2];
 }
 const pGeo = new T.BufferGeometry();
 pGeo.setAttribute('position', new T.BufferAttribute(pPositions, 3));
 const pMat = new T.PointsMaterial({
  color: 0xfff2a8,
  size: 0.75,
  map: sparkTexture() || undefined,
  transparent: true,
  opacity: 0.78,
  depthWrite: false,
  blending: T.AdditiveBlending,
 });
 const particles = new T.Points(pGeo, pMat);
 particles.frustumCulled = false;
 group.add(particles);

 // 4. Lights owned by atmosphere
 const hemi = new T.HemisphereLight(0xfff8e6, 0x8ea874, 2.6);
 const sun = new T.DirectionalLight(0xfff0c4, 3.1);
 sun.position.set(-18, 30, 14);
 const rim = new T.DirectionalLight(0x9ce2ff, 0.75);
 rim.position.set(16, 12, -24);
 scene.add(hemi, sun, rim, group);

 const targetZenith = new T.Color();
 const targetHorizon = new T.Color();
 const targetSun = new T.Color();
 const targetFog = new T.Color();
 const targetHemiSky = new T.Color();
 const targetHemiGnd = new T.Color();
 const targetDir = new T.Color();
 const targetPColor = new T.Color();
 const targetSunDir = new T.Vector3();
 let lastCourse = -1;

 function update(course, z, t, dt, cameraPos) {
  const m = moodFor(course, z);
  const snap = course !== lastCourse || dt <= 0 || dt > 0.25;
  const k = snap ? 1 : 1 - Math.exp(-dt * 2.2);
  lastCourse = course;

  targetZenith.setHex(m.zenith);
  targetHorizon.setHex(m.horizon);
  targetSun.setHex(m.sunColor);
  targetFog.setHex(m.fog);
  targetHemiSky.setHex(m.hemiSky);
  targetHemiGnd.setHex(m.hemiGround);
  targetDir.setHex(m.dirColor);
  targetPColor.setHex(m.particleColor);
  targetSunDir.set(...m.sunDir).normalize();

  skyUniforms.uZenith.value.lerp(targetZenith, k);
  skyUniforms.uHorizon.value.lerp(targetHorizon, k);
  skyUniforms.uSunColor.value.lerp(targetSun, k);
  skyUniforms.uSunDir.value.lerp(targetSunDir, k).normalize();
  skyUniforms.uTime.value = t;
  skyUniforms.uAurora.value += (m.aurora - skyUniforms.uAurora.value) * k;

  if (scene.fog) {
   scene.fog.color.lerp(targetFog, k);
   scene.fog.near += (m.fogNear - scene.fog.near) * k;
   scene.fog.far += (m.fogFar - scene.fog.far) * k;
  }
  if (scene.background?.isColor) scene.background.lerp(targetFog, k);

  hemi.color.lerp(targetHemiSky, k);
  hemi.groundColor.lerp(targetHemiGnd, k);
  hemi.intensity += (m.hemiInt - hemi.intensity) * k;

  sun.color.lerp(targetDir, k);
  sun.intensity += (m.dirInt - sun.intensity) * k;
  sun.position.copy(skyUniforms.uSunDir.value).multiplyScalar(45);
  sun.position.z = Math.max(10, -sun.position.z * 0.4);

  // Follow camera horizontally so horizon never runs away
  const cx = cameraPos ? cameraPos.x : 0;
  skyDome.position.set(cx, 0, 0);
  vista.position.set(cx * 0.72, 0, 0);
  citadel.visible = course === 0 || course === 2;
  mtnMat.color.setHex(course === 3 ? 0x5c96be : course === 4 ? 0x8ea4be : m.particle === 'lantern' ? 0x554c78 : 0x6f9e9e);
  cloudMat.color.setHex(m.particle === 'lantern' ? 0xf5c8d8 : 0xffffff);

  for (const cl of clouds.children) {
   cl.position.x = ((cl.userData.baseX + t * cl.userData.speed + 110) % 220) - 110;
  }

  // Update atmospheric particles
  pMat.color.lerp(targetPColor, k);
  pMat.size = m.particle === 'snow' ? 0.65 : m.particle === 'lantern' ? 1.25 : 0.8;
  pMat.blending = m.particle === 'snow' ? T.NormalBlending : T.AdditiveBlending;
  const pos = pGeo.attributes.position.array;
  const scrollZ = (z * 0.08) % 90;
  for (let i = 0; i < PCOUNT; i++) {
   const sx = pSeeds[i * 3], sy = pSeeds[i * 3 + 1], sz = pSeeds[i * 3 + 2];
   let px = cx + sx + Math.sin(t * 0.9 + i) * 1.4;
   let py = sy;
   if (m.particle === 'snow' || m.particle === 'petal') {
    py = ((sy - t * (m.particle === 'snow' ? 3.2 : 1.4)) % 18 + 18) % 18 + 1;
   } else if (m.particle === 'lantern') {
    py = ((sy + t * 1.1) % 18) + 2;
   } else {
    py = sy + Math.sin(t * 1.6 + i * 0.7) * 0.8;
   }
   const pz = ((sz + scrollZ + 80) % 95) - 82;
   pos[i * 3] = px;
   pos[i * 3 + 1] = py;
   pos[i * 3 + 2] = pz;
  }
  pGeo.attributes.position.needsUpdate = true;
 }

 function dispose() {
  skyDome.geometry.dispose();
  skyMat.dispose();
  mtnGeo.dispose();
  mtnMat.dispose();
  capMat.dispose();
  boxGeo.dispose();
  sphGeo.dispose();
  cylGeo.dispose();
  citStone.dispose();
  citDome.dispose();
  citGold.dispose();
  cloudMat.dispose();
  pGeo.dispose();
  pMat.dispose();
  scene.remove(hemi, sun, rim, group);
 }

 return { group, update, dispose };
}
