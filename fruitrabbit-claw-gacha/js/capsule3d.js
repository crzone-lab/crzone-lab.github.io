/* FruitRabbit Claw — v1.2 캡슐 3D 언박싱 (전용 고해상도 Three.js 스튜디오 씬)
 * - 실제 가샤폰 캡슐처럼: 상단 투명 유광 아크릴 돔(clearcoat 1.0 · 스튜디오 소프트박스 반사)
 *   + 하단 선명한 불투명 컬러 돔 + 중앙 이음새 플랜지 링 + 안쪽 흰 속구.
 * - 돌리기 → 캡슐이 빙글빙글 회전·바운스하며 확대 → "탁!" 상·하 돔이 입체적으로 쩍 열리며
 *   안쪽 피규어가 반짝이며 등장(3D 스파클 파티클 + 아우라).
 * - 2D SVG/평면 원 없음 — 전부 Three.js 3D 메시.
 */
(function () {
  'use strict';
  var T = window.THREE;
  if (!T) return;

  var CAP_COLORS = [0xff9ecb, 0x8ff0d8, 0xffe57a, 0x9fd8ff, 0xc9b0ff, 0xffc2a0, 0xb9f7c6];
  var RARITY_HEX = { normal: 0xbfe6ff, rare: 0x39b7ff, sr: 0xc06bff, jackpot: 0xffcf3c };

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function easeOut(k) { return 1 - Math.pow(1 - k, 3); }
  function easeOutBack(k) { var c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
  function easeInOut(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }

  // ---------------------------------------------------------------- geometry helper (engine 과 동일한 쿠션/피규어 지오메트리)
  function pillowGeo(bulge) {
    var g = new T.PlaneGeometry(1, 1, 12, 12);
    var p = g.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var u = p.getX(i), v = p.getY(i);
      var f = Math.pow(Math.max(0, 1 - u * u), 0.6) * Math.pow(Math.max(0, 1 - v * v), 0.6);
      p.setZ(i, bulge * f);
    }
    g.computeVertexNormals();
    return g;
  }

  function starTexture() {
    var c = document.createElement('canvas'); c.width = 64; c.height = 64;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.75)'); g.addColorStop(0.55, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    x.fillStyle = 'rgba(255,255,255,.98)';
    x.beginPath(); x.moveTo(32, 2); x.quadraticCurveTo(36, 28, 62, 32); x.quadraticCurveTo(36, 36, 32, 62); x.quadraticCurveTo(28, 36, 2, 32); x.quadraticCurveTo(28, 28, 32, 2); x.fill();
    var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t;
  }

  function softboxEnv(renderer) {
    try {
      var pm = new T.PMREMGenerator(renderer);
      var es = new T.Scene();
      es.add(new T.Mesh(new T.BoxGeometry(24, 16, 24), new T.MeshBasicMaterial({ color: 0x120e26, side: T.BackSide })));
      var panels = [
        [0, 7.5, 1, 9, 9, 0xffffff, 2.2],      // top softbox
        [-8, 1.5, 4, 2.2, 7, 0xf4f8ff, 1.8],    // left strip
        [8, 1.0, 4, 2.2, 7, 0xcfeeff, 1.6],     // right strip
        [0, 2.0, -8, 9, 4, 0xff8ad0, 1.0],      // back pink rim
        [-4, -1.5, 6, 3, 1.5, 0x7bd8ff, 0.9],   // low cyan bounce
        [4.5, 2.5, 6, 2.4, 2.4, 0xffffff, 1.4]  // key square
      ];
      panels.forEach(function (p) {
        var m = new T.Mesh(new T.PlaneGeometry(p[3], p[4]), new T.MeshBasicMaterial({ color: p[5], side: T.DoubleSide }));
        m.position.set(p[0], p[1], p[2]); m.lookAt(0, 0, 0);
        m.material.color.multiplyScalar(p[6]);
        es.add(m);
      });
      var fl = new T.Mesh(new T.PlaneGeometry(18, 18), new T.MeshBasicMaterial({ color: 0x1b1440, side: T.DoubleSide }));
      fl.rotation.x = -Math.PI / 2; fl.position.y = -3.5; es.add(fl);
      var rt = pm.fromScene(es, 0.035);
      pm.dispose();
      return rt.texture;
    } catch (e) { console.warn('env fail', e); return null; }
  }

  // ---------------------------------------------------------------- Capsule3D
  function Capsule3D(engine) {
    this.engine = engine;
    this.opened = false;
    this.playing = false;
    this._holdMs = null;
    this._t0 = 0;
    this._resolve = null;
    this._raf = 0;
    this._closedAt = 0;

    var ov = this.overlay = document.createElement('div');
    ov.id = 'capsule3d'; ov.className = 'hidden';
    ov.innerHTML = '<div class="c3d-bg"></div><div class="c3d-rays"></div><canvas id="capsule3d-canvas"></canvas><div class="c3d-flash"></div>';
    (document.getElementById('app') || document.body).appendChild(ov);
    this.canvas = ov.querySelector('canvas');
    this.flashEl = ov.querySelector('.c3d-flash');
    this.raysEl = ov.querySelector('.c3d-rays');

    this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    var scene = this.scene = new T.Scene();
    var env = softboxEnv(this.renderer);
    if (env) scene.environment = env;

    this.camera = new T.PerspectiveCamera(30, 390 / 844, 0.1, 60);
    this.camera.position.set(0, 0.36, 8.6);
    this.camera.lookAt(0, 0.04, 0);

    // 스튜디오 조명 (키 + 핑크 림 + 시안 필)
    scene.add(new T.HemisphereLight(0xc6d8ff, 0x2a1850, 0.55));
    var key = new T.DirectionalLight(0xffffff, 2.3); key.position.set(2.6, 3.6, 4.2); scene.add(key);
    var rimP = new T.DirectionalLight(0xff7fd0, 1.5); rimP.position.set(-3.2, 2.0, -2.8); scene.add(rimP);
    var rimC = new T.DirectionalLight(0x7ad8ff, 1.1); rimC.position.set(3.0, -0.4, -2.2); scene.add(rimC);
    var fill = new T.DirectionalLight(0xffffff, 0.55); fill.position.set(-2.0, -1.2, 3.0); scene.add(fill);

    // 무대 글로우 (바닥 반사 느낌)
    this.stageGlow = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: this._radialTex(), color: 0xffffff, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
    this.stageGlow.rotation.x = -Math.PI / 2; this.stageGlow.position.set(0, -1.36, 0); this.stageGlow.scale.set(3.4, 1.5, 1);
    scene.add(this.stageGlow);

    this.capRoot = new T.Group(); scene.add(this.capRoot);
    this._buildCapsule();

    // 피규어/스파클은 매 play 마다 새로
    this.dyn = new T.Group(); scene.add(this.dyn);
    this.inner = null;
    this.sparkles = null;

    this._frameCount = 0;
    this._frame = this._frame.bind(this);
    this._onResize = this.resize.bind(this);
    window.addEventListener('resize', this._onResize);
    this.resize();
    // 첫 표시 때 셰이더 컴파일로 멈칫하지 않도록 미리 컴파일
    try { if (this.renderer.compile) this.renderer.compile(this.scene, this.camera); } catch (e) { /* ignore */ }
  }

  Capsule3D.prototype._radialTex = function () {
    if (this._rt) return this._rt;
    var c = document.createElement('canvas'); c.width = 64; c.height = 64;
    var x = c.getContext('2d');
    var g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.35, 'rgba(255,255,255,.42)'); g.addColorStop(0.7, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    this._rt = new T.CanvasTexture(c); this._rt.colorSpace = T.SRGBColorSpace;
    return this._rt;
  };

  Capsule3D.prototype._sprite = function (parent, tex, color, x, y, z, sx, sy, opacity) {
    var m = new T.SpriteMaterial({ map: tex || this._radialTex(), color: color == null ? 0xffffff : color, transparent: true, opacity: opacity == null ? 0.8 : opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    var s = new T.Sprite(m); s.position.set(x, y, z); s.scale.set(sx, sy, 1); parent.add(s); return s;
  };

  Capsule3D.prototype._buildCapsule = function () {
    var self = this;

    // ===== 상단: 투명 유광 아크릴 돔 + 림 + 스튜디오 하이라이트 =====
    var top = this.top = new T.Group();
    var topMat = this.topMat = new T.MeshPhysicalMaterial({
      color: 0xffffff, metalness: 0, roughness: 0.02, transparent: true, opacity: 0.42,
      clearcoat: 1.0, clearcoatRoughness: 0.015, ior: 1.5, envMapIntensity: 3.0, depthWrite: false, side: T.FrontSide
    });
    var topOuter = new T.Mesh(new T.SphereGeometry(1.0, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2), topMat);
    topOuter.renderOrder = 6; top.add(topOuter);
    // 유리 두께 느낌 (안쪽 면 역방향 셸)
    var topInnerMat = new T.MeshPhysicalMaterial({
      color: 0xe6f6ff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.14,
      clearcoat: 1.0, clearcoatRoughness: 0.03, ior: 1.5, envMapIntensity: 2.0, depthWrite: false, side: T.BackSide
    });
    var topInner = new T.Mesh(new T.SphereGeometry(0.975, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), topInnerMat);
    top.add(topInner);
    // 상단 이음새 립 (흰 플라스틱 플랜지)
    var lipMat = new T.MeshPhysicalMaterial({ color: 0xf8faff, roughness: 0.2, metalness: 0.02, clearcoat: 1.0, clearcoatRoughness: 0.06, envMapIntensity: 1.5 });
    var topLip = new T.Mesh(new T.TorusGeometry(1.0, 0.048, 16, 96), lipMat); topLip.rotation.x = Math.PI / 2; topLip.position.y = 0.0;
    top.add(topLip);
    var topLip2 = new T.Mesh(new T.TorusGeometry(0.955, 0.02, 12, 80), lipMat); topLip2.rotation.x = Math.PI / 2; topLip2.position.y = 0.02;
    top.add(topLip2);
    // 스페큘러 하이라이트 (스튜디오 소프트박스 반사)
    this.hl1 = this._sprite(top, null, 0xffffff, -0.40, 0.60, 0.62, 0.95, 0.62, 0.80);
    this.hl2 = this._sprite(top, null, 0xffffff, 0.42, 0.42, 0.72, 0.42, 0.28, 0.62);
    this.hl3 = this._sprite(top, null, 0xbfe8ff, 0.05, 0.86, 0.22, 1.0, 0.24, 0.5);
    top.rotation.z = 0.12; // 하이라이트가 왼쪽 위에서 떨어지게 살짝 기울임
    this.capRoot.add(top);
    this._hls = [this.hl1, this.hl2, this.hl3];

    // ===== 하단: 불투명 컬러 돔 + 플랜지 + 안쪽 흰 속구 =====
    var bot = this.bot = new T.Group();
    this.botMat = new T.MeshPhysicalMaterial({ color: 0xff9ecb, roughness: 0.16, metalness: 0, clearcoat: 1.0, clearcoatRoughness: 0.04, ior: 1.45, envMapIntensity: 1.6 });
    var botDome = new T.Mesh(new T.SphereGeometry(1.0, 72, 36, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), this.botMat);
    bot.add(botDome);
    // 중앙 맞물림 턱(플랜지 밴드)
    this.bandMat = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.04, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.5 });
    var band = new T.Mesh(new T.CylinderGeometry(1.012, 1.012, 0.075, 96, 1, true), this.bandMat); band.position.y = -0.045; bot.add(band);
    var botLip = new T.Mesh(new T.TorusGeometry(1.005, 0.052, 16, 96), this.bandMat); botLip.rotation.x = Math.PI / 2; botLip.position.y = -0.012; bot.add(botLip);
    var botLip2 = new T.Mesh(new T.TorusGeometry(0.975, 0.024, 12, 80), this.bandMat); botLip2.rotation.x = Math.PI / 2; botLip2.position.y = -0.078; bot.add(botLip2);
    // 안쪽 흰 속구 (투명 돔 너머로 보임)
    this.innerBall = new T.Mesh(new T.SphereGeometry(0.47, 32, 20), new T.MeshStandardMaterial({ color: 0xfbf3e4, roughness: 0.8, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.08 }));
    bot.add(this.innerBall);
    // 하단 스페큘러 하이라이트
    this.bh1 = this._sprite(bot, null, 0xffffff, -0.46, -0.44, 0.70, 0.55, 0.32, 0.38);
    this.bh2 = this._sprite(bot, null, 0xffffff, 0.42, -0.56, 0.68, 0.26, 0.16, 0.32);
    bot.rotation.z = 0.12;
    this.capRoot.add(bot);

    // ===== 아우라 (오픈 시 피규어 뒤 발광) =====
    this.aura = this._sprite(this.capRoot, null, 0xffffff, 0, 0, -0.35, 3.4, 3.4, 0.0);
    this.aura.visible = false;
  };

  Capsule3D.prototype._clearDyn = function () {
    var d = this.dyn;
    for (var i = d.children.length - 1; i >= 0; i--) {
      var o = d.children[i];
      d.remove(o);
      o.traverse(function (m) {
        if (m.geometry) { try { m.geometry.dispose(); } catch (e) { /* ignore */ } }
        if (m.material) { try { if (m.material.map && m.material.map._c3d) m.material.map.dispose(); m.material.dispose(); } catch (e) { /* ignore */ } }
      });
    }
    this.inner = null; this.sparkles = null;
  };

  Capsule3D.prototype._makeFigure = function (item) {
    var size = 1.52;
    var grp = new T.Group();
    var tex = new T.TextureLoader().load(item.src);
    tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4; tex._c3d = true;
    var tint = new T.Color(item.tint || '#9be7ff');
    var gf = pillowGeo(0.075), gb = pillowGeo(-0.075), gr = pillowGeo(0.02);
    var frontMat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.26, alphaTest: 0.42, roughness: 0.34, metalness: 0.08, envMapIntensity: 1.05, transparent: false, side: T.FrontSide });
    var backMat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.14, alphaTest: 0.42, roughness: 0.30, metalness: 0.12, envMapIntensity: 1.2, color: new T.Color().copy(tint).lerp(new T.Color(0xffffff), 0.35), side: T.BackSide });
    var rimMat = new T.MeshStandardMaterial({ map: tex, color: new T.Color().copy(tint).lerp(new T.Color(0xffffff), 0.25), roughness: 0.3, metalness: 0.16, alphaTest: 0.42, side: T.DoubleSide, envMapIntensity: 1.1 });
    var front = new T.Mesh(gf, frontMat); front.scale.set(size, size, size); grp.add(front);
    var back = new T.Mesh(gb, backMat); back.scale.set(size, size, size); grp.add(back);
    var rim = new T.Mesh(gr, rimMat); rim.scale.set(size * 1.06, size * 1.06, size); rim.position.z = -size * 0.002; grp.add(rim);
    grp.position.set(0, 0.02, 0);
    return grp;
  };

  Capsule3D.prototype._makeSparkles = function (rarityHex) {
    var N = 110;
    var geo = new T.BufferGeometry();
    var pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    var data = [];
    var palette = [new T.Color(0xffffff), new T.Color(rarityHex), new T.Color(0xffe066), new T.Color(0xff8ad0), new T.Color(0x8fe6ff)];
    for (var i = 0; i < N; i++) {
      var a = Math.random() * Math.PI * 2, b = Math.acos(2 * Math.random() - 1);
      var dx = Math.sin(b) * Math.cos(a), dy = Math.cos(b), dz = Math.sin(b) * Math.sin(a);
      var sp = 0.9 + Math.random() * 2.6;
      var c = palette[i % palette.length];
      data.push({ dx: dx, dy: dy + 0.35, dz: dz * 0.6, sp: sp, delay: Math.random() * 0.12 });
      pos[i * 3] = 0; pos[i * 3 + 1] = 0; pos[i * 3 + 2] = 0;
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    var mat = new T.PointsMaterial({ map: starTexture(), size: 0.17, transparent: true, opacity: 0.0, depthWrite: false, blending: T.AdditiveBlending, vertexColors: true, sizeAttenuation: true, toneMapped: false });
    var pts = new T.Points(geo, mat);
    pts.frustumCulled = false;
    this.dyn.add(pts);
    this.sparkles = { pts: pts, data: data, geo: geo, mat: mat, n: N };
  };

  // ---------------------------------------------------------------- play
  // opts: { rarity, item, holdAt }  → Promise (오픈 연출 끝나면 resolve)
  Capsule3D.prototype.play = function (opts) {
    var self = this;
    opts = opts || {};
    var rarity = opts.rarity || 'normal';
    var item = opts.item;

    // 이전 연출 정리
    if (this._resolve) { var r0 = this._resolve; this._resolve = null; try { r0(); } catch (e) { /* ignore */ } }
    this._clearDyn();
    if (this._closeTimer) { clearTimeout(this._closeTimer); this._closeTimer = null; }

    // 색상 결정
    var col = new T.Color(CAP_COLORS[Math.floor(Math.random() * CAP_COLORS.length)]);
    if (rarity === 'jackpot') col.setHex(0xffc93c);
    else if (rarity === 'sr') col.setHex(0xc9a2ff);
    else if (rarity === 'rare') col.setHex(0x7fd0ff);
    else col.offsetHSL(0, 0.16, -0.03);
    this.botMat.color.copy(col);
    this.bandMat.color.copy(col).lerp(new T.Color(0xffffff), 0.62);
    var rHex = RARITY_HEX[rarity] || 0xffffff;
    this.aura.material.color.setHex(rHex);
    this.stageGlow.material.color.setHex(rHex);

    // 피규어 (오픈 순간 등장)
    if (item) {
      var fig = this._makeFigure(item);
      fig.scale.setScalar(0.001); fig.visible = true;
      this.dyn.add(fig);
      this.inner = fig;
      // 피규어 셰이더를 오픈 순간이 아니라 시작 시점에 미리 컴파일해 끊김 방지
      try { if (this.renderer.compile) this.renderer.compile(this.scene, this.camera); } catch (e0) { /* ignore */ }
      fig.visible = false;
    }
    this._makeSparkles(rHex);

    // 상태 초기화
    this.top.visible = true; this.bot.visible = true;
    this.top.position.set(0, 0, 0); this.top.rotation.set(0, 0, 0.12);
    this.bot.position.set(0, 0, 0); this.bot.rotation.set(0, 0, 0.12);
    this.capRoot.position.set(0, 0, 0); this.capRoot.rotation.set(0, 0, 0);
    this.capRoot.scale.setScalar(1);
    this.capRoot.visible = true;
    this.aura.visible = false; this.aura.material.opacity = 0;
    this.flashEl.style.transition = 'none'; this.flashEl.style.opacity = '0';
    this._flashed = false;

    // 오버레이 표시
    this.overlay.classList.remove('hidden');
    void this.overlay.offsetWidth;
    this.overlay.classList.add('show');
    this.opened = true; this.playing = true;
    if (this.engine) this.engine.suspended = true; // 메인 씬 렌더 일시 정지

    this._holdMs = (opts.holdAt != null) ? opts.holdAt : (window.__c3dHoldOnOpen != null ? window.__c3dHoldOnOpen : null); // 테스트용 타임라인 고정 훅
    this._t0 = performance.now();
    if (!this._raf) this._raf = requestAnimationFrame(this._frame);

    return new Promise(function (res) { self._resolve = res; });
  };

  // 테스트/디버그: 타임라인을 특정 시점(ms)에 고정해 렌더
  Capsule3D.prototype.freezeAt = function (ms) {
    this._holdMs = ms;
    if (!this._raf) this._raf = requestAnimationFrame(this._frame);
    this._t0 = performance.now() - ms;
  };
  Capsule3D.prototype.resume = function () {
    if (this._holdMs != null) { this._t0 = performance.now() - this._holdMs; this._holdMs = null; }
  };
  Capsule3D.prototype.skipToEnd = function () {
    if (this._holdMs != null) { var h = this._holdMs; this._holdMs = null; this._t0 = performance.now() - h; }
  };

  // 타임라인 (ms)
  var T_IN = 400, T_BOUNCE = 720, T_SUSP = 1950, T_BURST = 2380, T_HOLD = 2900;

  Capsule3D.prototype._frame = function (now) {
    this._raf = requestAnimationFrame(this._frame);
    if (!this.opened) return;
    var t = (this._holdMs != null) ? this._holdMs : (now - this._t0);
    var dt = Math.min(0.05, (now - (this._lastNow || now)) / 1000); this._lastNow = now;
    this._update(t, dt);
    this.renderer.render(this.scene, this.camera);
    this._frameCount++;

    if (!this.playing) return;
    if (this._holdMs != null) return; // 테스트용 고정 모드
    if (t >= T_HOLD) {
      this.playing = false;
      var r = this._resolve; this._resolve = null;
      if (r) r();
    }
  };

  Capsule3D.prototype._update = function (t, dt) {
    var top = this.top, bot = this.bot, cap = this.capRoot, inner = this.inner;
    var spin = 0, bobY = 0, squash = 1;

    if (t < T_IN) {
      // 떨어지며 등장 + 빠른 회전
      var k = clamp(t / T_IN, 0, 1);
      var e = 1 - Math.pow(1 - k, 3);
      bobY = lerp(3.4, 0.10, e);
      spin = (1 - e) * 42 + t * 0.006;
      cap.rotation.y = spin;
      cap.rotation.z = Math.sin(k * 9) * 0.35 * (1 - k);
      cap.rotation.x = Math.sin(k * 5) * 0.22 * (1 - k);
      var sc = lerp(0.55, 1.0, e);
      cap.scale.setScalar(sc);
    } else if (t < T_BOUNCE) {
      // 바운스 (착지 후 통통)
      var k2 = (t - T_IN) / (T_BOUNCE - T_IN);
      bobY = Math.abs(Math.sin(k2 * Math.PI)) * 0.34 * (1 - k2 * 0.5);
      var sq = Math.sin(k2 * Math.PI * 2) * 0.05;
      cap.scale.set(1 + sq, 1 - sq, 1 + sq);
      spin = 42 * 0.006 + (t - T_IN) * 0.004;
      cap.rotation.y = spin;
      cap.rotation.z = Math.sin(k2 * Math.PI * 2) * 0.10;
      cap.rotation.x = 0;
    } else if (t < T_SUSP) {
      // 천천히 둥둥 떠서 회전 + 점점 커지는 흔들림 (긴장감)
      var k3 = (t - T_BOUNCE) / (T_SUSP - T_BOUNCE);
      cap.scale.setScalar(1.0);
      bobY = 0.12 + Math.sin((t - T_BOUNCE) * 0.0048) * 0.07;
      spin = 0.252 + (t - T_BOUNCE) * 0.0017;
      var shake = Math.pow(Math.max(0, (k3 - 0.45) / 0.55), 2);
      cap.rotation.y = spin;
      cap.rotation.z = Math.sin((t - T_BOUNCE) * 0.028) * 0.20 * shake;
      cap.rotation.x = Math.sin((t - T_BOUNCE) * 0.021 + 1) * 0.10 * shake;
      if (shake > 0.25) { var ps = 1 + Math.sin((t - T_BOUNCE) * 0.055) * 0.022 * shake; cap.scale.setScalar(ps); }
      // 하이라이트 반짝임
      if (this._hls) { this._hls[0].material.opacity = 0.72 + 0.18 * Math.sin(t * 0.012); }
    } else if (t < T_BURST + 60) {
      // "탁!" — 두 반구 분리 시작, 플래시
      var k4 = clamp((t - T_SUSP) / (T_BURST - T_SUSP), 0, 1);
      cap.position.set(0, 0, 0);
      cap.rotation.set(0, 0.252 + (T_SUSP - T_BOUNCE) * 0.0017, 0);
      this._applySplit(easeOut(k4), 0);
      bobY = 0.12;
      if (!this._flashed) {
        this._flashed = true;
        this.flashEl.style.transition = 'none'; this.flashEl.style.opacity = '0.92';
        void this.flashEl.offsetWidth;
        this.flashEl.style.transition = 'opacity .42s ease-out'; this.flashEl.style.opacity = '0';
      }
    } else {
      // 돔 분리 완료 + 피규어 포프 + 스파클 + 아우라
      var kb = clamp((t - T_BURST) / (T_HOLD - T_BURST), 0, 1);
      cap.rotation.set(0, 0.252 + (T_SUSP - T_BOUNCE) * 0.0017, 0);
      cap.position.set(0, 0, 0);
      this._applySplit(1, t - T_BURST);
      bobY = 0.12 + Math.sin((t - T_BURST) * 0.003) * 0.03;
      // 피규어 등장
      if (inner) {
        inner.visible = true;
        var kp = clamp((t - T_BURST) / 430, 0, 1);
        var s = kp < 1 ? easeOutBack(kp) * 0.42 + 0.58 * easeOutBack(kp) : 1;
        // 0 → 1.14 → 1.0
        var base = lerp(0.02, 1.0, easeOutBack(Math.min(1, kp)));
        var over = 1 + 0.16 * Math.sin(Math.min(1, kp) * Math.PI);
        inner.scale.setScalar(Math.max(0.001, base * over));
        inner.position.set(0, 0.06 + Math.sin((t - T_BURST) * 0.0026) * 0.05 + (1 - easeOut(kp)) * -0.1, 0.34);
        inner.rotation.y = Math.sin((t - T_BURST) * 0.0016) * 0.42;
        inner.rotation.z = Math.sin((t - T_BURST) * 0.0021) * 0.05;
      }
      // 아우라
      this.aura.visible = true;
      var ka = clamp((t - T_BURST) / 380, 0, 1);
      this.aura.position.set(0, 0.05, -0.55);
      this.aura.scale.setScalar(lerp(1.1, 4.1, easeOut(ka)));
      this.aura.material.opacity = 0.85 * easeOut(ka) * (0.86 + 0.14 * Math.sin(t * 0.006));
      // 스파클
      if (this.sparkles) {
        var sp = this.sparkles, tt = (t - T_BURST) / 1000;
        var arr = sp.geo.attributes.position.array;
        for (var i = 0; i < sp.n; i++) {
          var d = sp.data[i];
          var lt = Math.max(0, tt - d.delay);
          var dist = d.sp * (1 - Math.exp(-lt * 2.2)) * 1.55 + 0.15;
          arr[i * 3] = d.dx * dist;
          arr[i * 3 + 1] = 0.05 + d.dy * dist - 0.35 * lt * lt;
          arr[i * 3 + 2] = d.dz * dist + 0.2;
        }
        sp.geo.attributes.position.needsUpdate = true;
        sp.mat.opacity = clamp(1.15 - tt * 0.55, 0, 1) * clamp(tt * 10, 0, 1);
        sp.mat.size = 0.15 + 0.06 * Math.sin(t * 0.01);
      }
    }

    // 캡슐 본체 위치 (바운스/보빙)
    if (t < T_BURST) {
      cap.position.y = bobY;
    } else {
      // 오픈 후에는 반구 그룹이 자기 위치를 가지므로 캡 루트는 고정
      cap.position.y = bobY * 0.6;
    }
    // 회전 중 살짝 기울임으로 입체감
    if (t < T_SUSP) cap.rotation.x = Math.max(cap.rotation.x, 0.0) + (t < T_BOUNCE ? 0.12 : 0.10 + Math.sin(t * 0.002) * 0.03);
  };

  Capsule3D.prototype._applySplit = function (e, afterMs) {
    var top = this.top, bot = this.bot;
    // 상단 투명 돔: 위로 날아가며 빙글빙글
    top.position.set(e * 1.02, e * 1.55, e * 0.85);
    top.rotation.set(-e * 1.0, e * 0.4, 0.12 - e * 1.9);
    // 하단 컬러 돔: 아래로 살짝 떨어지며 기울어짐
    bot.position.set(-e * 0.36, -e * 1.02, e * 0.16);
    bot.rotation.set(e * 0.36, 0, 0.12 + e * 0.30);
  };

  Capsule3D.prototype.close = function () {
    var self = this;
    if (!this.opened) return;
    this.opened = false; this.playing = false;
    if (this._resolve) { var r = this._resolve; this._resolve = null; try { r(); } catch (e) { /* ignore */ } }
    this.overlay.classList.remove('show');
    if (this.engine) this.engine.suspended = false;
    this._closeTimer = setTimeout(function () {
      self._closeTimer = null;
      if (!self.opened) {
        self.overlay.classList.add('hidden');
        self._clearDyn();
        if (self._raf) { cancelAnimationFrame(self._raf); self._raf = 0; }
      }
    }, 240);
  };

  Capsule3D.prototype.resize = function () {
    var w = window.innerWidth, h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = 30;
    this.camera.updateProjectionMatrix();
  };

  window.ClawCapsule3D = Capsule3D;
})();
