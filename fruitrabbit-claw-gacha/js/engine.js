/* FruitRabbit 3D Claw & Gacha — Three.js 리얼 아케이드 엔진
 * - PBR 재질(크롬·브러시드 알루미늄·분체도장·아크릴·러버·실리콘) + PMREM 절차적 네온 룸
 * - 4종 기계(미니/표준/점보 크레인 · 2단 원형 캡슐 가차)를 cabinetSpec 으로 절차 생성
 * - 네온 5계층 (N1 마퀴 / N2 4면 세로 스트립 / N3 조작부·스커트 링 / N4 바닥 반사 / N5 내부 필드)
 * - 커스텀 경량 물리(집게는 키네마틱, 상품은 2.5D 강체) + 솜 인형 스쿼시 스프링
 */
(function () {
  'use strict';
  var T = window.THREE;
  if (!T) { console.error('THREE missing'); return; }

  var DEG = Math.PI / 180;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function easeInOut(k) { return k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function easeOut(k) { return 1 - Math.pow(1 - k, 3); }

  var _c1 = new T.Color(), _c2 = new T.Color(), _c3 = new T.Color();
  function rainbow(h, out) { out.setHSL(((h % 1) + 1) % 1, 1.0, 0.58); return out; }

  var DEFS = {
    mini: {
      type: 'mini', w: 0.55, d: 0.30, h: 0.94,
      baseH: 0.345, floorY: 0.38, caseTop: 0.80, marqueeTop: 0.94, railY: 0.765,
      clawLen: 0.10, clawRestY: 0.665, grabY: 0.462,
      field: { x: 0.225, z0: -0.072, z1: 0.085 },
      chute: { x: 0.155, z: 0.055, r: 0.045 },
      plushSize: 0.105, plushR: 0.05, plushWeight: 0.4, plushCount: 20,
      cam: { fov: 33, pos: [0.29, 0.655, 2.06], look: [-0.02, 0.418, 0] },
      palette: ['#FF5FA2', '#4FFFD2', '#FFE066'],
      clawReach: 0.045,
      speed: 0.20, descend: 0.80, lift: 0.34, carry: 0.34,
      style: 'mini'
    },
    standard: {
      type: 'standard', w: 0.85, d: 0.78, h: 1.92,
      baseH: 0.72, floorY: 0.76, caseTop: 1.64, marqueeTop: 1.92, railY: 1.60,
      clawLen: 0.17, clawRestY: 1.49, grabY: 0.875,
      field: { x: 0.375, z0: -0.31, z1: 0.27 },
      chute: { x: 0.25, z: 0.20, r: 0.07 },
      plushSize: 0.155, plushR: 0.072, plushWeight: 1.0, plushCount: 38,
      cam: { fov: 30, pos: [0.36, 1.53, 3.62], look: [-0.02, 1.085, 0] },
      palette: ['#22E6FF', '#FF3FA4', '#FFFFFF'],
      clawReach: 0.062,
      speed: 0.15, descend: 1.15, lift: 0.5, carry: 0.5,
      style: 'standard'
    },
    jumbo: {
      type: 'jumbo', w: 1.15, d: 1.07, h: 2.11,
      baseH: 0.80, floorY: 0.84, caseTop: 1.82, marqueeTop: 2.11, railY: 1.78,
      clawLen: 0.22, clawRestY: 1.65, grabY: 1.005,
      field: { x: 0.50, z0: -0.42, z1: 0.37 },
      chute: { x: 0.355, z: 0.295, r: 0.10 },
      plushSize: 0.27, plushR: 0.125, plushWeight: 1.8, plushCount: 25,
      cam: { fov: 32, pos: [0.43, 1.62, 4.62], look: [-0.03, 1.105, 0] },
      palette: ['#FFC93C', '#7B3FF2', '#FF8A2B'],
      clawReach: 0.105,
      speed: 0.12, descend: 1.45, lift: 0.65, carry: 0.6,
      style: 'jumbo'
    },
    gacha: {
      type: 'gacha', w: 0.78, d: 0.46, h: 1.34,
      cam: { fov: 29, pos: [0.40, 1.05, 3.28], look: [-0.05, 0.61, 0] },
      palette: ['#B79CFF', '#FFB37B', '#6FE3FF'],
      style: 'gacha'
    }
  };

  var UPGRADES = {
    base:   { id: 'base',   friction: 0.55, contactMul: 1.0, weightMul: 1.0, pull: 0, arms: 3, padColor: 0xff7fb0, wide: 1.0 },
    wide:   { id: 'wide',   friction: 0.45, contactMul: 1.5, weightMul: 1.0, pull: 0, arms: 3, padColor: 0xffe066, wide: 1.22 },
    sticky: { id: 'sticky', friction: 0.80, contactMul: 1.0, weightMul: 0.85, pull: 0.0, arms: 3, padColor: 0xff4f95, wide: 1.04 },
    magnet: { id: 'magnet', friction: 0.55, contactMul: 1.0, weightMul: 1.0, pull: 0.055, arms: 3, padColor: 0x66e0ff, wide: 1.06 }
  };

  var CAPSULE_COLORS = [0xff9ecb, 0x8ff0d8, 0xffe57a, 0x9fd8ff, 0xc9b0ff, 0xffc2a0, 0xb9f7c6];
  var RARITY_HEX = { normal: 0x8fd8ff, rare: 0x39b7ff, sr: 0xc06bff, jackpot: 0xffcf3c };

  // ---------------------------------------------------------------- Engine
  function ClawEngine(canvas) {
    this.canvas = canvas;
    this.renderer = new T.WebGLRenderer({ canvas: canvas, antialias: false, alpha: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    this.renderer.setClearColor(0x06050d, 1);
    this.renderer.outputColorSpace = T.SRGBColorSpace;
    this.renderer.toneMapping = T.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;

    this.scene = new T.Scene();
    this.camera = new T.PerspectiveCamera(30, 390 / 844, 0.04, 80);
    this.camera.position.set(0.26, 1.24, 3.95);

    this.quality = 'mid';
    this.time = 0;
    this.lastT = 0;
    this.fever = 0; this.feverTarget = 0;
    this.flash = 0;
    this.slow = 1; this.slowTarget = 1;
    this.state = 'idle';
    this.neons = [];
    this.items = [];
    this.capsules = [];
    this._tw = [];
    this._plushTex = {};
    this._matCache = {};
    this.machineType = null;
    this.def = null;
    this.palette = [new T.Color('#22E6FF'), new T.Color('#FF3FA4'), new T.Color('#ffffff')];
    this.upgradeId = 'base';
    this.assist = false;
    this.camTween = null;
    this.viewIdx = 0;

    this._makeTextures();
    this._makeMaterials();
    this._makeEnv();
    this._makeLights();
    this._makeRoom();

    // v1.1 상단 광고 마퀴: 승인된 과일토끼·봉제인형 원본 자산으로 만든 고해상도 WebP 배너
    this._mqBase = new Image();
    var self = this;
    this._mqBase.onload = function () { if (self.mqCanvas) self._drawMarquee(); };
    this._mqBase.src = 'assets/marquee/marquee-v11.webp';
    if (document.fonts && document.fonts.load) {
      Promise.all([document.fonts.load('900 60px "Jua"'), document.fonts.load('900 40px "Jua"')]).then(function () {
        if (self._sideCanvas) self._drawSideDecal();
        if (self.mqCanvas) self._drawMarquee();
      }).catch(function () {});
      if (document.fonts.ready) document.fonts.ready.then(function () {
        if (self._sideCanvas) self._drawSideDecal();
        if (self.mqCanvas) self._drawMarquee();
      });
    }

    this._loop = this._loop.bind(this);
    window.addEventListener('resize', this.resize.bind(this));
    this.resize();
    requestAnimationFrame(this._loop);
    window.__CLAW_ENGINE__ = this;
  }

  ClawEngine.prototype.resize = function () {
    var w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    if (!w || !h) return;
    var cap = this.quality === 'high' ? 2 : this.quality === 'mid' ? 1.6 : 1;
    var dpr = Math.min(window.devicePixelRatio || 1, cap);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };

  ClawEngine.prototype.setQuality = function (q) {
    this.quality = q || 'mid';
    this.resize();
  };

  // ------------------------------------------------------------ textures
  ClawEngine.prototype._makeTextures = function () {
    function mk(w, h, draw) {
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var x = c.getContext('2d'); draw(x, w, h);
      var t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
    }
    var tex = this.tex = {};
    tex.glowDot = mk(64, 64, function (x, w, h) {
      var g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.22, 'rgba(255,255,255,.62)');
      g.addColorStop(0.55, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
    });
    tex.glowStripV = mk(64, 64, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.32, 'rgba(255,255,255,.22)');
      g.addColorStop(0.5, 'rgba(255,255,255,.95)'); g.addColorStop(0.68, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      var g2 = x.createLinearGradient(0, 0, 0, h);
      g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.08, 'rgba(0,0,0,0)'); g2.addColorStop(0.92, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)');
      x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h);
    });
    tex.glowStripH = mk(64, 64, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.32, 'rgba(255,255,255,.22)');
      g.addColorStop(0.5, 'rgba(255,255,255,.95)'); g.addColorStop(0.68, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      var g2 = x.createLinearGradient(0, 0, w, 0);
      g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.08, 'rgba(0,0,0,0)'); g2.addColorStop(0.92, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)');
      x.globalCompositeOperation = 'destination-out'; x.fillStyle = g2; x.fillRect(0, 0, w, h);
    });
    tex.blob = mk(64, 64, function (x, w, h) {
      var g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(0.55, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
    });
    tex.streak = mk(128, 256, function (x, w, h) {
      x.clearRect(0, 0, w, h);
      for (var i = 0; i < 26; i++) {
        var cx = 8 + Math.random() * (w - 16), ww = 2 + Math.random() * 8;
        var g = x.createLinearGradient(0, 0, 0, h);
        var a = 0.25 + Math.random() * 0.5;
        g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.75, 'rgba(255,255,255,' + (a * 0.35) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
        x.fillStyle = g; x.fillRect(cx - ww / 2, 0, ww, h);
      }
    });
    tex.brushed = mk(256, 64, function (x, w, h) {
      x.fillStyle = '#8a8a8a'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 260; i++) {
        var y = Math.random() * h, a = 0.06 + Math.random() * 0.22;
        x.strokeStyle = Math.random() < 0.5 ? 'rgba(255,255,255,' + a + ')' : 'rgba(0,0,0,' + a + ')';
        x.lineWidth = 0.6 + Math.random() * 1.2;
        x.beginPath(); x.moveTo(0, y); x.lineTo(w, y + (Math.random() * 2 - 1)); x.stroke();
      }
    });
    tex.brushed.colorSpace = T.NoColorSpace;
    tex.brushed.wrapS = tex.brushed.wrapT = T.RepeatWrapping;
    tex.tiles = mk(512, 512, function (x, w, h) {
      x.fillStyle = '#0c1022'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 2200; i++) {
        x.fillStyle = 'rgba(' + (30 + Math.random() * 40 | 0) + ',' + (40 + Math.random() * 50 | 0) + ',' + (80 + Math.random() * 80 | 0) + ',' + (0.03 + Math.random() * 0.07) + ')';
        x.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 8, 2 + Math.random() * 3);
      }
      x.strokeStyle = 'rgba(120,150,230,.22)'; x.lineWidth = 3;
      for (var k = 0; k <= 4; k++) {
        x.beginPath(); x.moveTo(k * 128, 0); x.lineTo(k * 128, h); x.stroke();
        x.beginPath(); x.moveTo(0, k * 128); x.lineTo(w, k * 128); x.stroke();
      }
      x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 1;
      for (var k2 = 0; k2 <= 4; k2++) { x.beginPath(); x.moveTo(k2 * 128 + 2, 0); x.lineTo(k2 * 128 + 2, h); x.stroke(); }
    });
    tex.tiles.wrapS = tex.tiles.wrapT = T.RepeatWrapping; tex.tiles.colorSpace = T.SRGBColorSpace;
    tex.fabric = mk(128, 128, function (x, w, h) {
      x.fillStyle = '#d8d8dc'; x.fillRect(0, 0, w, h);
      for (var i = 0; i < 5200; i++) {
        x.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.10)' : 'rgba(0,0,0,.08)';
        x.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.2);
      }
      x.strokeStyle = 'rgba(0,0,0,.05)';
      for (var k = 0; k < w; k += 6) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k, h); x.stroke(); x.beginPath(); x.moveTo(0, k); x.lineTo(w, k); x.stroke(); }
    });
    tex.fabric.wrapS = tex.fabric.wrapT = T.RepeatWrapping;
    tex.backdrop = mk(512, 1024, function (x, w, h) {
      var g = x.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#0a0620'); g.addColorStop(0.45, '#170a33'); g.addColorStop(1, '#080512');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
      var blobs = [[80, 180, 120, '255,60,160'], [420, 260, 150, '40,230,255'], [150, 520, 170, '255,200,60'], [400, 700, 190, '130,80,255'], [260, 380, 90, '255,255,255'], [60, 860, 120, '34,230,255'], [470, 960, 120, '255,60,160']];
      blobs.forEach(function (b) {
        var rg = x.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
        rg.addColorStop(0, 'rgba(' + b[3] + ',.55)'); rg.addColorStop(0.5, 'rgba(' + b[3] + ',.18)'); rg.addColorStop(1, 'rgba(' + b[3] + ',0)');
        x.fillStyle = rg; x.fillRect(0, 0, w, h);
      });
      // 실루엣 스카이라인 + 네온 사인
      x.fillStyle = 'rgba(5,4,14,.9)';
      for (var i = 0; i < 9; i++) { var bw = 30 + Math.random() * 50, bh = 120 + Math.random() * 260; x.fillRect(i * 60 - 10, 1024 - bh, bw, bh); }
      var signColors = ['#ff3fa4', '#22e6ff', '#ffe066', '#b79cff', '#ff8a2b'];
      for (var s = 0; s < 16; s++) {
        var sx = 20 + Math.random() * (w - 60), sy = 560 + Math.random() * 380, sw = 4 + Math.random() * 10, sh = 14 + Math.random() * 40;
        x.fillStyle = signColors[s % signColors.length]; x.globalAlpha = 0.55 + Math.random() * 0.4;
        x.fillRect(sx, sy, sw, sh);
      }
      x.globalAlpha = 1;
    });
    // 은은한 다이아 격자 (가차 탱크 배경·부스 백패널 오버레이)
    tex.diamond = mk(512, 512, function (x, w, h) {
      x.clearRect(0, 0, w, h);
      x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 3;
      for (var d = -h; d < w + h; d += 64) {
        x.beginPath(); x.moveTo(d, 0); x.lineTo(d + h, h); x.stroke();
        x.beginPath(); x.moveTo(d, h); x.lineTo(d + h, 0); x.stroke();
      }
      x.strokeStyle = 'rgba(80,40,140,.28)'; x.lineWidth = 1.5;
      for (var d2 = -h; d2 < w + h; d2 += 64) {
        x.beginPath(); x.moveTo(d2 + 4, 0); x.lineTo(d2 + h + 4, h); x.stroke();
        x.beginPath(); x.moveTo(d2 + 4, h); x.lineTo(d2 + h + 4, 0); x.stroke();
      }
    });
    tex.diamond.wrapS = tex.diamond.wrapT = T.RepeatWrapping;
  };

  // ------------------------------------------------------------ materials
  ClawEngine.prototype._makeMaterials = function () {
    var M = this.mats = {};
    M.chrome = new T.MeshStandardMaterial({ color: 0xe8ecf4, metalness: 1.0, roughness: 0.09, envMapIntensity: 1.7 });
    M.chromeDull = new T.MeshStandardMaterial({ color: 0xc9ced8, metalness: 1.0, roughness: 0.22, envMapIntensity: 1.3 });
    M.brushed = new T.MeshStandardMaterial({ color: 0xc8cdd5, metalness: 0.9, roughness: 0.36, roughnessMap: this.tex.brushed, envMapIntensity: 1.25 });
    M.white = new T.MeshStandardMaterial({ color: 0xdfe2ea, metalness: 0.06, roughness: 0.42, envMapIntensity: 0.9 });
    M.cream = new T.MeshStandardMaterial({ color: 0xf5d7e6, metalness: 0.05, roughness: 0.44, envMapIntensity: 0.9 });
    M.dark = new T.MeshStandardMaterial({ color: 0x15151d, metalness: 0.35, roughness: 0.45, envMapIntensity: 1.0 });
    M.darkMatte = new T.MeshStandardMaterial({ color: 0x0c0c12, metalness: 0.1, roughness: 0.8 });
    M.gold = new T.MeshStandardMaterial({ color: 0xffc93c, metalness: 1.0, roughness: 0.2, envMapIntensity: 1.6 });
    M.rubber = new T.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.62, metalness: 0.0 });
    M.acrylic = new T.MeshPhysicalMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.065, roughness: 0.03, metalness: 0, clearcoat: 1.0, clearcoatRoughness: 0.05, ior: 1.49, envMapIntensity: 0.85, depthWrite: false, side: T.DoubleSide });
    M.acrylicGold = new T.MeshPhysicalMaterial({ color: 0xffe4a0, transparent: true, opacity: 0.11, roughness: 0.04, metalness: 0, clearcoat: 1.0, ior: 1.49, envMapIntensity: 1.1, depthWrite: false, side: T.DoubleSide });
    // v1.3 캡슐: 상단 투명 돔은 더 맑게(낮은 불투명도) + 하단 불투명 컬러 돔이 또렷이 보이게
    M.capTop = new T.MeshPhysicalMaterial({ color: 0xd6ecfb, transparent: true, opacity: 0.30, roughness: 0.02, metalness: 0, clearcoat: 1.0, clearcoatRoughness: 0.02, ior: 1.5, envMapIntensity: 1.9, depthWrite: false, side: T.DoubleSide });
    M.capBottom = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0, clearcoat: 1.0, clearcoatRoughness: 0.07, ior: 1.45, envMapIntensity: 1.15, transparent: false, depthWrite: true });
    M.capRing = new T.MeshStandardMaterial({ color: 0xeef1f8, roughness: 0.28, metalness: 0.10, envMapIntensity: 1.05 });
    M.capInner = new T.MeshStandardMaterial({ color: 0xc9c2b4, roughness: 0.82, metalness: 0.0, emissive: 0xffffff, emissiveIntensity: 0.0 });
    M.capGlint = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    M.tiles = new T.MeshStandardMaterial({ map: this.tex.tiles, roughness: 0.3, metalness: 0.32, envMapIntensity: 1.05, color: 0xbfc6dd });
    M.mirror = new T.MeshStandardMaterial({ color: 0x2a2f4a, metalness: 0.95, roughness: 0.12, envMapIntensity: 1.4 });
  };

  ClawEngine.prototype._neonMat = function () {
    return new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  };
  ClawEngine.prototype._glowMat = function (tex) {
    return new T.MeshBasicMaterial({ map: tex, color: 0xffffff, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
  };

  // ------------------------------------------------------------ env (PMREM)
  ClawEngine.prototype._makeEnv = function () {
    try {
      var pm = new T.PMREMGenerator(this.renderer);
      var es = new T.Scene();
      var box = new T.Mesh(new T.BoxGeometry(20, 14, 20), new T.MeshBasicMaterial({ color: 0x07060f, side: T.BackSide }));
      es.add(box);
      var cols = [0xff3fa4, 0x22e6ff, 0xffc93c, 0x7b3ff2, 0x3dffa0, 0xff8a2b, 0xffffff, 0x2299ff];
      var panels = [[-7, 3, -9, 3.4, 2.6], [7, 2.5, -9, 3.2, 3.2], [0, 6.5, -6, 5, 1.3], [-8, 1, 2, 1.2, 4], [8, 1, 2, 1.2, 4], [-4, 5, 5, 2.4, 1.2], [4, 5, 5, 2.4, 1.2], [0, 6.5, 5, 4, 1.0]];
      panels.forEach(function (p, i) {
        var m = new T.Mesh(new T.PlaneGeometry(p[3], p[4]), new T.MeshBasicMaterial({ color: cols[i % cols.length], side: T.DoubleSide }));
        m.position.set(p[0], p[1], p[2]); m.lookAt(0, 1, 0); es.add(m);
      });
      var fl = new T.Mesh(new T.PlaneGeometry(16, 16), new T.MeshBasicMaterial({ color: 0x14204a, side: T.DoubleSide }));
      fl.rotation.x = -Math.PI / 2; fl.position.y = -2.5; es.add(fl);
      var rt = pm.fromScene(es, 0.035);
      this.scene.environment = rt.texture;
      this.envRT = rt;
      pm.dispose();
    } catch (e) { console.warn('env fail', e); }
  };

  ClawEngine.prototype._makeLights = function () {
    var L = this.lights = {};
    L.hemi = new T.HemisphereLight(0x9fb8ff, 0x241238, 0.62); this.scene.add(L.hemi);
    L.key = new T.DirectionalLight(0xffffff, 1.05); L.key.position.set(1.6, 3.2, 2.6); this.scene.add(L.key);
    L.fill = new T.DirectionalLight(0x8fb0ff, 0.38); L.fill.position.set(-2.0, 1.6, 1.2); this.scene.add(L.fill);
    // v1.3 내부 조명 과노출 제거: 케이스 안 포인트 라이트는 은은한 필 라이트로만 (인형 색감·윤곽 보존)
    L.spot = new T.PointLight(0xfff0d6, 0.42, 2.6, 1.4); L.spot.position.set(0, 1.6, 0.4); this.scene.add(L.spot);
    L.pink = new T.PointLight(0xff4fa0, 0.7, 3.2, 1.8); L.pink.position.set(-1.2, 1.2, 1.2); this.scene.add(L.pink);
    L.cyan = new T.PointLight(0x40d0ff, 0.6, 3.2, 1.8); L.cyan.position.set(1.3, 1.0, 1.0); this.scene.add(L.cyan);
  };

  // ------------------------------------------------------------ room
  ClawEngine.prototype._makeRoom = function () {
    var self = this;
    var room = this.room = new T.Group();
    this.scene.add(room);

    var floor = new T.Mesh(new T.PlaneGeometry(16, 16), this.mats.tiles);
    floor.rotation.x = -Math.PI / 2; floor.position.y = 0;
    room.add(floor);
    this.tex.tiles.repeat.set(4, 4);

    var back = new T.Mesh(new T.PlaneGeometry(9, 11), new T.MeshBasicMaterial({ map: this.tex.backdrop, toneMapped: true, fog: false }));
    back.position.set(0, 2.6, -3.4); room.add(back);

    // 바닥 반사 데칼 (N4) — 가산 스트릭 평면
    this.floorDecalMat = new T.MeshBasicMaterial({ map: this.tex.streak, color: 0x22e6ff, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    var decal = this.floorDecal = new T.Mesh(new T.PlaneGeometry(1, 1), this.floorDecalMat);
    decal.rotation.x = -Math.PI / 2; decal.position.set(0, 0.004, 1.1); decal.scale.set(1.6, 1.5, 1);
    room.add(decal);

    this.floorDecal2Mat = new T.MeshBasicMaterial({ map: this.tex.glowDot, color: 0xffffff, transparent: true, opacity: 0.5, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    var decal2 = this.floorDecal2 = new T.Mesh(new T.PlaneGeometry(1, 1), this.floorDecal2Mat);
    decal2.rotation.x = -Math.PI / 2; decal2.position.set(0, 0.005, 0.75); decal2.scale.set(1.5, 0.7, 1);
    room.add(decal2);

    // 옆 기계 실루엣 2대
    this.silhouettes = [];
    [[-1.22, -0.9, 0.55, 1.85, 0xff3fa4], [1.28, -1.0, 0.6, 1.95, 0x22e6ff]].forEach(function (s) {
      var g = new T.Group();
      var body = new T.Mesh(new T.BoxGeometry(s[2], s[3], 0.5), new T.MeshStandardMaterial({ color: 0x0c0c16, metalness: 0.5, roughness: 0.4 }));
      body.position.y = s[3] / 2; g.add(body);
      var win = new T.Mesh(new T.PlaneGeometry(s[2] * 0.75, s[3] * 0.42), new T.MeshBasicMaterial({ color: 0x1b2246, transparent: true, opacity: 0.8 }));
      win.position.set(0, s[3] * 0.58, 0.256); g.add(win);
      var mc = new T.Mesh(new T.PlaneGeometry(s[2] * 0.8, s[3] * 0.1), new T.MeshBasicMaterial({ color: s[4], toneMapped: false }));
      mc.position.set(0, s[3] * 0.93, 0.256); g.add(mc);
      var st1 = new T.Mesh(new T.BoxGeometry(0.03, s[3] * 0.6, 0.03), new T.MeshBasicMaterial({ color: s[4], toneMapped: false }));
      st1.position.set(-s[2] / 2 + 0.02, s[3] * 0.55, 0.26); g.add(st1);
      var st2 = st1.clone(); st2.position.x = s[2] / 2 - 0.02; g.add(st2);
      var top = new T.Mesh(new T.BoxGeometry(s[2] * 0.9, s[3] * 0.09, 0.46), new T.MeshStandardMaterial({ color: 0x101020, metalness: 0.5, roughness: 0.4 }));
      top.position.y = s[3] * 1.02; g.add(top);
      g.position.set(s[0], 0, s[1]); g.rotation.y = s[0] < 0 ? 0.35 : -0.35;
      room.add(g); self.silhouettes.push({ group: g, color: new T.Color(s[4]), baseY: 0 });
    });

    // 천장 네온 튜브 (배경 상단)
    var tubes = [[-0.9, 3.2, -2.2, 1.6, 0xff3fa4], [0.9, 3.5, -2.4, 1.4, 0x22e6ff], [0, 3.8, -2.8, 2.2, 0xffc93c]];
    tubes.forEach(function (t) {
      var m = new T.Mesh(new T.BoxGeometry(t[3], 0.035, 0.035), new T.MeshBasicMaterial({ color: t[4], toneMapped: false }));
      m.position.set(t[0], t[1], t[2]); room.add(m);
      var gl = new T.Mesh(new T.PlaneGeometry(t[3] * 2.2, 0.5), self._glowMat(self.tex.glowStripH));
      gl.material.color.setHex(t[4]); gl.position.set(t[0], t[1], t[2] + 0.02); room.add(gl);
    });
  };

  // ------------------------------------------------------------ geometry helpers
  function addBox(parent, w, h, d, mat, x, y, z, rx, ry, rz) {
    var m = new T.Mesh(new T.BoxGeometry(w, h, d), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    parent.add(m); return m;
  }
  function addCyl(parent, rt, rb, h, seg, mat, x, y, z, rx, ry, rz) {
    var m = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 16), mat);
    m.position.set(x || 0, y || 0, z || 0);
    if (rx) m.rotation.x = rx; if (ry) m.rotation.y = ry; if (rz) m.rotation.z = rz;
    parent.add(m); return m;
  }
  function addSphere(parent, r, mat, x, y, z, seg) {
    var m = new T.Mesh(new T.SphereGeometry(r, seg || 16, Math.max(8, (seg || 16) - 4)), mat);
    m.position.set(x || 0, y || 0, z || 0); parent.add(m); return m;
  }

  // 네온 바: 코어(발광 박스) + 가산 글로우 평면. face = '+z' | '-z' | '+x' | '-x' | '+y'
  ClawEngine.prototype._neon = function (parent, o) {
    var mat = this._neonMat();
    var core = new T.Mesh(new T.BoxGeometry(o.w, o.h, o.d || 0.012), mat);
    core.position.set(o.x, o.y, o.z);
    if (o.ry) core.rotation.y = o.ry;
    parent.add(core);
    var glow = null;
    var face = o.face || '+z';
    var gw = o.gw || Math.max(o.w * 3.2, 0.04), gh = o.gh || Math.max(o.h * 1.12, 0.04);
    var tex = o.gh && o.gh > 0.05 && o.gw && o.gw > 0.05 ? (o.tex || null) : null;
    if (o.vertical) tex = this.tex.glowStripV; else if (o.horizontal) tex = this.tex.glowStripH;
    if (!tex) tex = (o.w > o.h) ? this.tex.glowStripH : this.tex.glowStripV;
    if (o.noGlow !== true) {
      var gm = this._glowMat(tex);
      glow = new T.Mesh(new T.PlaneGeometry(gw, gh), gm);
      glow.position.set(o.x, o.y, o.z);
      if (o.ry) glow.rotation.y = o.ry;
      if (face === '-z') { glow.rotation.y += Math.PI; glow.position.z -= (o.d || 0.012) * 0.6 + 0.004; }
      else if (face === '+z') { glow.position.z += (o.d || 0.012) * 0.6 + 0.004; }
      else if (face === '+x') { glow.rotation.y += Math.PI / 2; glow.position.x += (o.d || 0.012) * 0.6 + 0.004; }
      else if (face === '-x') { glow.rotation.y -= Math.PI / 2; glow.position.x -= (o.d || 0.012) * 0.6 + 0.004; }
      else if (face === '+y') { glow.rotation.x = -Math.PI / 2; glow.position.y += 0.006; }
      parent.add(glow);
    }
    var n = { core: core, glow: glow, phase: o.phase || 0, base: o.base || 1, kind: o.kind || 'strip' };
    this.neons.push(n);
    return n;
  };
  ClawEngine.prototype._glowSprite = function (parent, x, y, z, r, hex, opacity) {
    var m = new T.SpriteMaterial({ map: this.tex.glowDot, color: hex, transparent: true, opacity: opacity == null ? 0.8 : opacity, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    var s = new T.Sprite(m); s.position.set(x, y, z); s.scale.set(r * 2, r * 2, 1); parent.add(s); return s;
  };

  // 볼트 (InstancedMesh)
  ClawEngine.prototype._bolts = function (parent, list) {
    var g = new T.CylinderGeometry(0.0065, 0.0065, 0.005, 6);
    var im = new T.InstancedMesh(g, this.mats.chrome, list.length);
    var m4 = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), s = new T.Vector3(1, 1, 1);
    list.forEach(function (b, i) {
      e.set(b[3] || Math.PI / 2, 0, 0); q.setFromEuler(e); v.set(b[0], b[1], b[2]); m4.compose(v, q, s);
      im.setMatrixAt(i, m4);
    });
    im.instanceMatrix.needsUpdate = true; parent.add(im); return im;
  };

  // ------------------------------------------------------------ machine switch
  ClawEngine.prototype.buildMachine = function (type) {
    var def = DEFS[type]; if (!def) return;
    if (this.machineRoot) {
      this.scene.remove(this.machineRoot);
      this._disposeGroup(this.machineRoot);
    }
    this.neons = []; this.items = []; this.capsules = []; this.spawnQueue = [];
    // 진행 중이던 트윈이 있으면 Promise 를 해제(교착 방지) 후 비움
    if (this._tw && this._tw.length) { var pend = this._tw.slice(); this._tw = []; pend.forEach(function (w) { try { w.res(); } catch (e) { /* ignore */ } }); } else this._tw = [];
    if (this._descendResolve) { try { this._descendResolve(); } catch (e) { /* ignore */ } this._descendResolve = null; }
    this.camTween = null; this.paused = false;
    this.machineType = type; this.def = def;
    this.palette = def.palette.map(function (h) { return new T.Color(h); });
    this.fever = 0; this.state = 'idle'; this.flash = 0;
    this.crane = { gx: 0, gz: 0, gy: def.clawRestY || 0, open: 1, state: 'idle', attached: null, stick: { x: 0, y: 0 }, vel: { x: 0, z: 0 }, stopRequested: false, assist: false };
    this.aimGroup = null; this.aimMat = null; this.aimBeam = null; this.sideTex = null; this._sideCanvas = null; this._boothTex = null;
    this.viewIdx = 0;
    this.gacha = { crankRot: 0, accum: 0, busy: false, drumRot: 0, fall: null, unbox: null };
    this.unboxGroup = null;
    this.items = [];
    this.jackpotItem = null;

    var root = new T.Group(); this.machineRoot = root; this.scene.add(root);

    // 바닥 데칼/조명 팔레트 반영
    this.floorDecalMat.color.copy(this.palette[0]);
    this.floorDecal.position.set(0, 0.004, def.d / 2 + 0.55);
    this.floorDecal.scale.set(def.w * 2.3, def.d * 1.9, 1);
    this.floorDecal2.position.set(0, 0.005, def.d / 2 + 0.22);
    this.floorDecal2.scale.set(def.w * 1.9, def.d * 1.0, 1);
    this.floorDecal2Mat.color.copy(this.palette[0]);
    if (this.lights.pink) { this.lights.pink.color.copy(this.palette[1]); this.lights.pink.position.set(-1.1, def === DEFS.gacha ? 0.9 : def.h * 0.6, 0.9); }
    if (this.lights.cyan) { this.lights.cyan.color.copy(this.palette[0]); this.lights.cyan.position.set(1.15, def === DEFS.gacha ? 0.8 : def.h * 0.5, 0.8); }
    if (this.lights.spot) { this.lights.spot.position.set(0, (def.railY || def.h * 0.7) - 0.1, 0.15); }

    if (type === 'gacha') this._buildGacha(root, def); else this._buildCrane(root, def);
    this._setCamera(def.cam, true);
  };

  ClawEngine.prototype._disposeGroup = function (g) {
    if (!g) return;
    g.traverse(function (o) {
      if (o.geometry) { try { o.geometry.dispose(); } catch (e) { /* ignore */ } }
      if (o.material) {
        var ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach(function (m) { try { if (m._owned) m.dispose(); } catch (e) { /* ignore */ } });
      }
    });
  };

  // ------------------------------------------------------------ crane builder
  ClawEngine.prototype._buildCrane = function (root, def) {
    var M = this.mats, w = def.w, d = def.d, baseH = def.baseH, floorY = def.floorY, caseTop = def.caseTop, top = def.marqueeTop;
    var P = this.palette; var self = this;
    var style = def.style;
    var bodyMat = style === 'mini' ? M.cream : style === 'jumbo' ? (this._jumboMat || (this._jumboMat = new T.MeshStandardMaterial({ color: 0x3b3568, metalness: 0.45, roughness: 0.36, envMapIntensity: 1.25 }))) : M.white;
    var trimMat = style === 'jumbo' ? M.gold : M.brushed;
    // v1.1 투톤 도장 패널 (하부 캐비닛 포인트 컬러)
    var accentHex = style === 'mini' ? 0xff5fa2 : style === 'jumbo' ? 0x1b1440 : 0x26265e;
    var accentMat = new T.MeshStandardMaterial({ color: accentHex, metalness: style === 'jumbo' ? 0.55 : 0.32, roughness: 0.28, envMapIntensity: 1.25 });
    accentMat._owned = true;
    var glossMat = new T.MeshStandardMaterial({ color: style === 'mini' ? 0x35d6c4 : style === 'jumbo' ? 0xffc93c : 0x17173c, metalness: 0.65, roughness: 0.2, envMapIntensity: 1.4 });
    glossMat._owned = true;
    this.sideTex = this._makeSideDecal();
    this.boothTex = this._makeBoothBackTexture();

    // ---- 받침대(캐스터/레벨링 피트)
    var wheelR = style === 'jumbo' ? 0.055 : style === 'mini' ? 0.026 : 0.036;
    var footH = wheelR * 2;
    var casters = [];
    [[-1, 1], [1, 1]].forEach(function (s) {
      var cg = new T.Group();
      var wheel = addCyl(cg, wheelR, wheelR, 0.028, 18, M.rubber, 0, 0, 0, 0, 0, Math.PI / 2);
      var hub = addCyl(cg, wheelR * 0.45, wheelR * 0.45, 0.03, 12, M.chrome, 0, 0, 0, 0, 0, Math.PI / 2);
      addBox(cg, 0.03, 0.012, 0.03, M.chrome, 0, wheelR + 0.004, 0);
      var fork = addBox(cg, 0.034, wheelR * 1.5, 0.012, M.chromeDull, 0.018, wheelR * 0.5, 0);
      var lock = addBox(cg, 0.02, 0.012, 0.03, style === 'jumbo' ? M.gold : M.rubber, 0.02, wheelR * 1.25, 0.018, 0.4, 0, 0);
      cg.position.set(s[0] * (w / 2 - 0.055), wheelR, d / 2 - 0.055);
      root.add(cg); casters.push(cg);
      self._glowSprite(cg, 0, -wheelR * 0.2, 0.03, wheelR * 1.2, P[0].getHex(), 0.25);
    });
    [[-1, -1], [1, -1]].forEach(function (s) {
      addCyl(root, 0.018, 0.022, footH * 0.7, 12, M.chromeDull, s[0] * (w / 2 - 0.055), footH * 0.35, -d / 2 + 0.055);
      addCyl(root, 0.032, 0.03, 0.012, 14, M.rubber, s[0] * (w / 2 - 0.055), 0.006, -d / 2 + 0.055);
    });

    // ---- 하부 캐비닛 (분체도장)
    var cabY0 = footH * 0.9, cabH = baseH - cabY0;
    var cab = addBox(root, w * 0.985, cabH, d * 0.96, bodyMat, 0, cabY0 + cabH / 2, 0);
    // 상판 브러시드 알루미늄 + 필드 바닥
    addBox(root, w, 0.018, d, trimMat, 0, baseH + 0.009, 0);
    // 하단 스커트(금속 킥플레이트) + 언더글로우
    addBox(root, w * 0.995, 0.05, d * 0.97, M.brushed, 0, cabY0 + 0.025, 0);
    this._neon(root, { w: w * 0.9, h: 0.012, x: 0, y: cabY0 + 0.012, z: d / 2 * 0.97 + 0.006, face: '+z', phase: 0.05, horizontal: true, gw: w * 1.05, gh: 0.09, base: 1.1 });
    this._neon(root, { w: 0.012, h: 0.05, x: w / 2 + 0.004, y: cabY0 + 0.04, z: d * 0.2, face: '+x', phase: 0.5, gw: 0.12, gh: 0.15, base: 0.9 });
    this._neon(root, { w: 0.012, h: 0.05, x: -w / 2 - 0.004, y: cabY0 + 0.04, z: d * 0.2, face: '-x', phase: 0.5, gw: 0.12, gh: 0.15, base: 0.9 });

    // 패널 틈새(어두운 홈) + 모서리 브래킷
    addBox(root, w * 0.99, 0.006, d * 0.965, M.darkMatte, 0, baseH - 0.085, 0);
    var boltList = [];
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (s) {
      var bx = s[0] * (w / 2 - 0.035), bz = s[1] * (d / 2 - 0.035);
      addBox(root, 0.05, 0.05, 0.012, M.brushed, bx, cabY0 + cabH - 0.06, s[1] * (d * 0.48 + 0.004));
      boltList.push([bx - 0.014, cabY0 + cabH - 0.045, s[1] * (d * 0.48 + 0.012)]);
      boltList.push([bx + 0.014, cabY0 + cabH - 0.045, s[1] * (d * 0.48 + 0.012)]);
      boltList.push([bx - 0.014, cabY0 + 0.06, s[1] * (d * 0.48 + 0.012)]);
      boltList.push([bx + 0.014, cabY0 + 0.06, s[1] * (d * 0.48 + 0.012)]);
    });

    // ---- 유리 케이스: 4면 아크릴 + 코너 포스트(표준은 프레임리스: 얇은 엣지만) + 네온 스트립 N2
    var caseH = caseTop - baseH;
    var caseW = w * 0.96, caseD = d * 0.94;
    var cy = baseH + caseH / 2;
    var stripH = caseH * 0.80;
    var postW = style === 'standard' ? 0.012 : style === 'mini' ? 0.014 : 0.02;
    var stripGeo = [];
    [[-1, 1, 1], [1, 1, -1], [-1, -1, 1], [1, -1, -1]].forEach(function (s, i) {
      var sx = s[0] * (caseW / 2 - postW * 0.3), sz = s[1] * (caseD / 2 - postW * 0.3);
      // 코너 기둥 (프레임리스 표준은 네온 스트립 자체가 테두리)
      if (style !== 'standard') addBox(root, postW, caseH, postW, trimMat, sx, cy, sz);
      // N2: 세로 RGB 스트립 (코어) + 글로우 (바깥 2면)
      self._neon(root, { w: 0.014, h: stripH, x: sx + s[0] * 0.004, y: cy, z: sz + s[1] * 0.004, face: '+z', phase: i * 0.18, vertical: true, gw: 0.055, gh: stripH * 1.02, base: 1.05 });
      self._neon(root, { w: 0.014, h: stripH, x: sx + s[0] * 0.004, y: cy, z: sz + s[1] * 0.004, face: s[0] > 0 ? '+x' : '-x', ry: 0, phase: i * 0.18, vertical: true, gw: 0.055, gh: stripH * 1.02, base: 0.95 });
    });
    // 아크릴 패널 4면 (두께 엣지 포함)
    var panes = [
      [caseW, caseH, 0, cy, caseD / 2], [caseW, caseH, 0, cy, -caseD / 2],
      [0.006, caseH, caseD, caseW / 2, cy], [0.006, caseH, caseD, -caseW / 2, cy]
    ];
    addBox(root, caseW, caseH, 0.006, M.acrylic, 0, cy, caseD / 2);
    addBox(root, caseW, caseH, 0.006, M.acrylic, 0, cy, -caseD / 2);
    addBox(root, 0.006, caseH, caseD, M.acrylic, caseW / 2, cy, 0);
    addBox(root, 0.006, caseH, caseD, M.acrylic, -caseW / 2, cy, 0);
    // 아크릴 엣지 틴트 라인 (위/아래 수평)
    this._neon(root, { w: caseW, h: 0.008, x: 0, y: caseTop - 0.004, z: caseD / 2, face: '+z', horizontal: true, gw: caseW * 1.02, gh: 0.05, phase: 0.3, base: 0.7 });
    this._neon(root, { w: caseW, h: 0.008, x: 0, y: baseH + 0.02, z: caseD / 2, face: '+z', horizontal: true, gw: caseW * 1.02, gh: 0.06, phase: 0.6, base: 0.8 });
    // 유리 위 미세 스페큘러 띠 (스크래치 느낌) — v1.3: 반사 알파를 낮춰 인형이 비치게
    var sheen = addBox(root, caseW * 0.86, 0.01, 0.002, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.032, toneMapped: false }), -w * 0.02, cy + caseH * 0.26, caseD / 2 + 0.004, 0, 0, 0.42);
    addBox(root, caseW * 0.86, 0.006, 0.002, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.022, toneMapped: false }), -w * 0.02, cy + caseH * 0.14, caseD / 2 + 0.004, 0, 0, 0.42);

    // ---- v1.1 부스 내부 디테일: 파스텔 백패널(다이아 격자·워터마크) + 천장 이중 LED 형광등 바
    // v1.3: 백패널 자체 발광을 낮춰 인형 색감과 윤곽이 배경에 묻히지 않게 함
    if (this.boothTex) {
      var backPanelMat = new T.MeshStandardMaterial({ map: this.boothTex, emissiveMap: this.boothTex, emissive: 0xffffff, emissiveIntensity: 0.11, roughness: 0.55, metalness: 0.15, envMapIntensity: 0.45 });
      backPanelMat._owned = true;
      var bp = new T.Mesh(new T.PlaneGeometry(caseW * 0.93, caseH * 0.88), backPanelMat);
      bp.position.set(0, cy + 0.01, -caseD / 2 + 0.02); root.add(bp);
      var glMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.028, toneMapped: false, depthWrite: false });
      var gl1 = new T.Mesh(new T.PlaneGeometry(caseW * 0.07, caseH * 0.86), glMat);
      gl1.position.set(-caseW * 0.17, cy + 0.01, -caseD / 2 + 0.024); gl1.rotation.z = -0.42; root.add(gl1);
      var gl2 = new T.Mesh(new T.PlaneGeometry(caseW * 0.035, caseH * 0.86), glMat);
      gl2.position.set(caseW * 0.10, cy + 0.01, -caseD / 2 + 0.024); gl2.rotation.z = -0.42; root.add(gl2);
    }
    // 천장 이중 LED 형광등 바 2줄 (v1.3: 가는 라인만 유지, 넓은 할로는 대폭 축소)
    var tubeMat = new T.MeshBasicMaterial({ color: 0xbfe2ff, toneMapped: false });
    var haloMat = new T.MeshBasicMaterial({ map: this.tex.glowStripH, color: 0xbfefff, transparent: true, opacity: 0.07, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide });
    [-caseD * 0.17, caseD * 0.17].forEach(function (tz) {
      addBox(root, caseW * 0.78, 0.010, 0.018, tubeMat, 0, caseTop - 0.032, tz);
      var halo = new T.Mesh(new T.PlaneGeometry(caseW * 0.94, 0.055), haloMat);
      halo.rotation.x = -Math.PI / 2; halo.position.set(0, caseTop - 0.046, tz); root.add(halo);
    });

    // ---- 필드(진열 공간)
    var f = def.field;
    var fieldFloor = addBox(root, caseW - 0.02, 0.012, caseD - 0.02, style === 'jumbo' ? M.dark : new T.MeshStandardMaterial({ color: 0x8d96b4, roughness: 0.5, metalness: 0.1 }), 0, floorY - 0.006, 0);
    // 계단식 단차(표준 상단 일부 / 점보 2단)
    if (style !== 'mini') {
      var stepH = (floorY - baseH) * 0; // 필드 바닥 위 단차
      var step = addBox(root, caseW * (style === 'jumbo' ? 0.95 : 0.72), 0.035, caseD * 0.30, style === 'jumbo' ? M.dark : M.brushed, 0, floorY + 0.0175, -caseD * 0.30);
    }
    // 다리 걸치기 크롬 바 2개
    var barY = floorY + (style === 'jumbo' ? 0.15 : 0.11);
    addCyl(root, 0.008, 0.008, caseW * 0.86, 12, M.chrome, 0, barY, -caseD * 0.10, 0, 0, Math.PI / 2);
    addCyl(root, 0.008, 0.008, caseW * 0.86, 12, M.chrome, 0, barY - 0.05, -caseD * 0.24, 0, 0, Math.PI / 2);
    // 천장 둘레 LED 엣지 바 (N5) — v1.3: 전면 안쪽 글로우는 약하게
    this._neon(root, { w: caseW * 0.92, h: 0.010, x: 0, y: caseTop - 0.03, z: caseD / 2 - 0.05, face: '+z', horizontal: true, gw: caseW, gh: 0.05, phase: 0.2, base: 0.35 });
    this._neon(root, { w: caseW * 0.92, h: 0.010, x: 0, y: caseTop - 0.03, z: -caseD / 2 + 0.05, face: '-z', horizontal: true, gw: caseW, gh: 0.05, phase: 0.2, base: 0.35 });
    this._neon(root, { w: 0.012, h: 0.012, x: 0, y: caseTop - 0.03, z: 0, face: '+y', ry: 0, gw: 0.05, gh: caseD, base: 0.0, noGlow: true });
    // 필드 바닥 둘레 LED
    this._neon(root, { w: caseW * 0.9, h: 0.01, x: 0, y: floorY + 0.008, z: -caseD / 2 + 0.03, horizontal: true, gw: caseW, gh: 0.06, phase: 0.45, base: 0.9 });

    // ---- 투하구(필드 바닥 구멍) + 앞면 고무 플랩 + 수령함
    var ch = def.chute;
    var rimMat = M.chrome;
    // 바닥 구멍: 어두운 사각 박스 + 네온 테두리
    addBox(root, ch.r * 2, 0.014, ch.r * 2, M.darkMatte, ch.x, floorY + 0.002, ch.z);
    this._neon(root, { w: ch.r * 2 + 0.02, h: 0.008, x: ch.x, y: floorY + 0.012, z: ch.z - ch.r, face: '+y', horizontal: true, gw: ch.r * 3, gh: 0.05, phase: 0.1, base: 1.2, tex: this.tex.glowDot });
    this._neon(root, { w: ch.r * 2 + 0.02, h: 0.008, x: ch.x, y: floorY + 0.012, z: ch.z + ch.r, face: '+y', horizontal: true, gw: ch.r * 3, gh: 0.05, phase: 0.1, base: 1.2, tex: this.tex.glowDot });
    this._glowSprite(root, ch.x, floorY + 0.04, ch.z, ch.r * 1.3, P[0].getHex(), 0.5);

    // 앞면: 7세그먼트 전광판 / 코인 투입구 / 반환 레버·구 / 수령함·고무 플랩
    var frontZ = d / 2 * 0.96 + 0.005;
    var fY = baseH;
    // 7세그먼트 캔버스
    var segCanvas = document.createElement('canvas'); segCanvas.width = 256; segCanvas.height = 72;
    this.segCanvas = segCanvas; this.segCtx = segCanvas.getContext('2d');
    var segTex = new T.CanvasTexture(segCanvas); segTex.colorSpace = T.SRGBColorSpace;
    this.segTex = segTex;
    var segMat = new T.MeshBasicMaterial({ map: segTex, toneMapped: false });
    var segK = style === 'mini' ? 0.85 : 1;
    var segW = 0.25 * segK, segH = 0.07 * segK, segX = -w * 0.14, segY = fY - 0.085;
    // 검은 유리 베젤 + 크롬 프레임 (전광판이 유리창 안에 쏙 들어간 실물 느낌)
    addBox(root, segW + 0.048, segH + 0.040, 0.022, M.darkMatte, segX, segY, frontZ);
    addBox(root, segW + 0.054, 0.006, 0.012, M.chrome, segX, segY + segH / 2 + 0.020, frontZ + 0.012);
    addBox(root, segW + 0.054, 0.006, 0.012, M.chrome, segX, segY - segH / 2 - 0.020, frontZ + 0.012);
    addBox(root, 0.006, segH + 0.044, 0.012, M.chrome, segX - segW / 2 - 0.024, segY, frontZ + 0.012);
    addBox(root, 0.006, segH + 0.044, 0.012, M.chrome, segX + segW / 2 + 0.024, segY, frontZ + 0.012);
    var segPlane = new T.Mesh(new T.PlaneGeometry(segW, segH), segMat);
    segPlane.position.set(segX, segY, frontZ + 0.015); root.add(segPlane);
    // 유리 반사 광택 한 줄
    addBox(root, segW + 0.02, segH * 0.16, 0.002, new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.07, depthWrite: false, toneMapped: false }), segX, segY + segH * 0.30, frontZ + 0.021);
    addBox(root, segW + 0.054, 0.010, 0.024, M.chrome, segX, segY + segH / 2 + 0.034, frontZ + 0.006);
    this._drawSeg('CR 3  JP 000');
    // 코인 투입구 (오른쪽 위) — 크롬 베젤 + 네온 링 (미니·점보 비율 보정)
    var ck = style === 'mini' ? 0.68 : style === 'jumbo' ? 1.08 : 1;
    var coinX = w * 0.28, coinY = fY - 0.10 * Math.max(0.85, ck);
    addBox(root, 0.115 * ck, 0.13 * ck, 0.016, M.brushed, coinX, coinY - 0.02 * ck, frontZ + 0.004);
    addCyl(root, 0.045 * ck, 0.05 * ck, 0.03, 20, M.chrome, coinX, coinY, frontZ + 0.012, Math.PI / 2, 0, 0);
    addBox(root, 0.012 * ck, 0.05 * ck, 0.01, M.darkMatte, coinX, coinY, frontZ + 0.032);
    var coinRing = new T.Mesh(new T.TorusGeometry(0.046 * ck, 0.006 * ck, 10, 28), this._neonMat());
    coinRing.position.set(coinX, coinY, frontZ + 0.030); root.add(coinRing);
    this.neons.push({ core: coinRing, glow: this._glowSprite(root, coinX, coinY, frontZ + 0.03, 0.09 * ck, P[0].getHex(), 0.42), phase: 0.25, base: 1.05, kind: 'ring' });
    // 반환 레버 + 반환구
    addBox(root, 0.05 * ck, 0.075 * ck, 0.02, M.brushed, coinX + 0.075 * ck, coinY - 0.045 * ck, frontZ + 0.008);
    var lever = addBox(root, 0.016 * ck, 0.05 * ck, 0.012, M.chrome, coinX + 0.075 * ck, coinY - 0.045 * ck, frontZ + 0.03, 0, 0, 0.35);
    addBox(root, 0.08 * ck, 0.06 * ck, 0.02, M.darkMatte, coinX + 0.03 * ck, coinY - 0.135 * ck, frontZ + 0.004);
    addBox(root, 0.085 * ck, 0.012 * ck, 0.035, M.chrome, coinX + 0.03 * ck, coinY - 0.106 * ck, frontZ + 0.012);
    this.lever = lever;
    // IC 카드 리더기 + 지폐 투입기 (메탈 프레임 + LED + 비접촉)
    var crX = coinX - 0.085 * ck;
    addBox(root, 0.072 * ck, 0.092 * ck, 0.02, M.brushed, crX, coinY - 0.045 * ck, frontZ + 0.008);
    addBox(root, 0.054 * ck, 0.072 * ck, 0.014, M.dark, crX, coinY - 0.045 * ck, frontZ + 0.018);
    addBox(root, 0.034 * ck, 0.006, 0.004, new T.MeshBasicMaterial({ color: 0x35ffa0, toneMapped: false }), crX, coinY - 0.020 * ck, frontZ + 0.027);
    addBox(root, 0.028 * ck, 0.006, 0.004, new T.MeshBasicMaterial({ color: 0x39e1ff, toneMapped: false }), crX, coinY - 0.058 * ck, frontZ + 0.027);
    addBox(root, 0.085 * ck, 0.055 * ck, 0.018, M.chromeDull, crX, coinY + 0.052 * ck, frontZ + 0.008);
    addBox(root, 0.060 * ck, 0.010 * ck, 0.008, M.darkMatte, crX, coinY + 0.052 * ck, frontZ + 0.020);
    addBox(root, 0.014 * ck, 0.008 * ck, 0.004, new T.MeshBasicMaterial({ color: 0xffcf3c, toneMapped: false }), crX, coinY + 0.052 * ck, frontZ + 0.024);
    // 코인박스 도어 치수 (코인 클러스터를 감싸는 실물 도어 패널)
    var coinDoor = { x: coinX - 0.02, y: coinY - 0.055 * Math.max(0.85, ck), w: style === 'mini' ? 0.175 : style === 'jumbo' ? 0.37 : 0.26, h: style === 'mini' ? 0.16 : style === 'jumbo' ? 0.285 : 0.26 };
    // 수령함(앞면 아래 가운데) + 고무 플랩 3슬릿 + 안쪽 조명
    var chuteW = style === 'jumbo' ? 0.42 : style === 'mini' ? 0.2 : 0.27;
    var chuteH = style === 'jumbo' ? 0.2 : style === 'mini' ? 0.1 : 0.14;
    var chuteY = cabY0 + 0.02 + chuteH / 2 + 0.02;
    addBox(root, chuteW + 0.03, chuteH + 0.03, 0.035, M.chrome, 0, chuteY, frontZ);
    addBox(root, chuteW, chuteH, 0.02, M.darkMatte, 0, chuteY, frontZ + 0.014);
    this.flaps = [];
    for (var fi = 0; fi < 3; fi++) {
      var fw = chuteW / 3 - 0.012;
      var piv = new T.Group(); piv.position.set(-chuteW / 2 + chuteW / 6 + fi * chuteW / 3, chuteY + chuteH / 2 - 0.008, frontZ + 0.03);
      var fl = addBox(piv, fw, chuteH - 0.016, 0.008, M.rubber, 0, -(chuteH - 0.016) / 2, 0);
      root.add(piv); this.flaps.push(piv);
    }
    this.chuteGlow = this._glowSprite(root, 0, chuteY, frontZ + 0.035, chuteW * 0.55, P[2].getHex(), 0.45);
    this._neon(root, { w: chuteW + 0.04, h: 0.008, x: 0, y: chuteY + chuteH / 2 + 0.022, z: frontZ + 0.02, horizontal: true, gw: chuteW * 1.4, gh: 0.06, phase: 0.8, base: 1.0 });

    // ---- 조작부 경사 콘솔 (bol-top 조이스틱 + 발광 푸시 버튼)
    var conW = style === 'jumbo' ? 0.8 : w * 0.9;
    var conD = style === 'jumbo' ? 0.26 : d * 0.22;
    var conY = baseH - 0.02, conZ = d / 2 * 0.96 - conD * 0.1;
    var consoleG = new T.Group(); consoleG.position.set(0, conY, d * 0.48); consoleG.rotation.x = -0.36; root.add(consoleG);
    addBox(consoleG, conW, 0.028, conD, M.brushed, 0, 0, 0);
    addBox(consoleG, conW * 0.96, 0.012, conD * 0.9, style === 'jumbo' ? M.dark : M.white, 0, 0.018, 0);
    // 조이스틱
    var jx = -conW * 0.26;
    addCyl(consoleG, 0.034, 0.04, 0.02, 18, M.rubber, jx, 0.03, 0.01);
    var joyBase = addCyl(consoleG, 0.022, 0.026, 0.03, 16, M.chrome, jx, 0.045, 0.01);
    var jsStem = addCyl(consoleG, 0.008, 0.009, 0.075, 12, M.chrome, jx, 0.095, 0.01);
    var ballMat = new T.MeshPhysicalMaterial({ color: 0xff2f55, roughness: 0.06, metalness: 0.0, clearcoat: 1.0, clearcoatRoughness: 0.03, envMapIntensity: 1.6 });
    var joyBall = addSphere(consoleG, 0.03, ballMat, jx, 0.14, 0.01, 20);
    this.joyStickGroup = new T.Group(); consoleG.add(this.joyStickGroup);
    this.joyBall = joyBall; this.joyStem = jsStem;
    this._glowSprite(consoleG, jx, 0.032, 0.02, 0.075, P[0].getHex(), 0.5);
    var jRing = new T.Mesh(new T.TorusGeometry(0.04, 0.005, 8, 24), this._neonMat()); jRing.rotation.x = Math.PI / 2; jRing.position.set(jx, 0.036, 0.01); consoleG.add(jRing);
    this.neons.push({ core: jRing, glow: null, phase: 0.15, base: 1.2, kind: 'ring' });
    // 발광 푸시 버튼
    var bx = conW * 0.2;
    addCyl(consoleG, 0.055, 0.06, 0.022, 22, M.chrome, bx, 0.032, 0.01);
    var btnCap = addCyl(consoleG, 0.045, 0.045, 0.022, 22, this._neonMat(), bx, 0.046, 0.01);
    btnCap.material.color.set(P[0]);
    var btnRing = new T.Mesh(new T.TorusGeometry(0.052, 0.006, 8, 28), this._neonMat()); btnRing.rotation.x = Math.PI / 2; btnRing.position.set(bx, 0.045, 0.01); consoleG.add(btnRing);
    this.neons.push({ core: btnCap, glow: this._glowSprite(consoleG, bx, 0.055, 0.02, 0.13, P[0].getHex(), 0.6), phase: 0.35, base: 1.2, kind: 'btn' });
    this.neons.push({ core: btnRing, glow: null, phase: 0.35, base: 1.1, kind: 'ring' });
    this.btnCap = btnCap;
    // 콘솔 측면 미니 네온
    this._neon(consoleG, { w: 0.012, h: 0.02, x: -conW / 2 + 0.02, y: 0.03, z: conD / 2 + 0.012, horizontal: true, gw: conW * 0.45, gh: 0.05, phase: 0.9, base: 0.9 });
    // 콘솔 볼트 4개
    boltList.push([-conW / 2 + 0.03, conY + 0.02, d * 0.48 + conD * 0.5 - 0.03]);
    boltList.push([conW / 2 - 0.03, conY + 0.02, d * 0.48 + conD * 0.5 - 0.03]);

    // v1.1 하부 캐비닛 실물 디테일: 투톤 패널·코인박스 도어·실린더 잠금장치·경첩·환기구 루버·스커프 가드·측면 데칼
    this._dressCabinet(root, {
      w: w, d: d, cabY0: cabY0, cabH: cabH, style: style, accentMat: accentMat, glossMat: glossMat, boltList: boltList,
      doorX: coinDoor.x, doorY: coinDoor.y, doorW: coinDoor.w, doorH: coinDoor.h, skipInner: true,
      ventX: -w * 0.14, ventY: fY - (style === 'mini' ? 0.175 : 0.20), ventW: w * 0.18
    });

    // ---- 상단 마퀴 (백라이트 아크릴 + 3D 압출 로고 + 스탠드오프 볼트)
    var marqH = top - caseTop;
    var marqW = w * 0.99, marqD = d * 0.3;
    var marqZ = d / 2 * 0.94 - marqD * 0.55;
    var marqG = new T.Group(); marqG.position.set(0, caseTop + marqH / 2, marqZ); root.add(marqG);
    addBox(marqG, marqW, marqH, marqD, style === 'jumbo' ? M.dark : style === 'mini' ? M.cream : M.white, 0, 0, 0);
    addBox(marqG, marqW * 0.985, 0.02, marqD + 0.01, trimMat, 0, marqH / 2 - 0.01, 0);
    // 마퀴 백라이트 캔버스 (v1.1: 과일토끼 광고 배너 4.5:1)
    var mqCanvas = document.createElement('canvas'); mqCanvas.width = 2048; mqCanvas.height = 456;
    this.mqCanvas = mqCanvas; this.mqCtx = mqCanvas.getContext('2d');
    var mqTex = new T.CanvasTexture(mqCanvas); mqTex.colorSpace = T.SRGBColorSpace; mqTex.anisotropy = 8;
    this.mqTex = mqTex;
    var mqW = marqW * 0.90, mqH = mqW / 4.5;
    // v1.2: 발광 라이트박스 간판 (배너 + LED 바 + 할로 + 스필)
    this._marqueeLightbox(marqG, { w: mqW, h: mqH, y: 0.008, z: marqD / 2 + 0.013, frameW: marqW, frameH: marqH });
    this._drawMarquee();
    // 마퀴 테두리 네온 (N1) + 전구 12개 (InstancedMesh)
    this._neon(marqG, { w: marqW * 0.97, h: 0.012, x: 0, y: marqH * 0.44, z: marqD / 2 + 0.016, horizontal: true, gw: marqW * 1.02, gh: 0.07, phase: 0.02, base: 1.2 });
    this._neon(marqG, { w: marqW * 0.97, h: 0.012, x: 0, y: -marqH * 0.42, z: marqD / 2 + 0.016, horizontal: true, gw: marqW * 1.02, gh: 0.07, phase: 0.52, base: 1.1 });
    var bulbN = 12, bulbR = 0.011;
    var bulbIM = new T.InstancedMesh(new T.SphereGeometry(bulbR, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), bulbN);
    var mm = new T.Matrix4(), vv = new T.Vector3(), qq = new T.Quaternion(), ss = new T.Vector3(1, 1, 1);
    this.bulbPos = [];
    for (var b = 0; b < bulbN; b++) {
      var bxp = -marqW * 0.45 + (b / (bulbN - 1)) * marqW * 0.9;
      vv.set(bxp, marqH * 0.44 - 0.0, marqD / 2 + 0.02); mm.compose(vv, qq, ss); bulbIM.setMatrixAt(b, mm);
      this.bulbPos.push(bxp);
    }
    bulbIM.instanceMatrix.needsUpdate = true; marqG.add(bulbIM);
    this.bulbIM = bulbIM;
    // 스탠드오프 볼트 4개
    boltList.push([-marqW * 0.44, marqH * 0.3, marqD / 2 + 0.024], [marqW * 0.44, marqH * 0.3, marqD / 2 + 0.024]);
    boltList.push([-marqW * 0.44, -marqH * 0.3, marqD / 2 + 0.024], [marqW * 0.44, -marqH * 0.3, marqD / 2 + 0.024]);

    // ---- 갠트리: 레일 2(X) + 1(Z) + 브리지 + 트롤리 + 집게
    var railZ = caseD * 0.34, railX = caseW * 0.44;
    addCyl(root, 0.011, 0.011, caseW * 0.94, 12, M.chrome, 0, def.railY, railZ, 0, 0, Math.PI / 2);
    addCyl(root, 0.011, 0.011, caseW * 0.94, 12, M.chrome, 0, def.railY, -railZ, 0, 0, Math.PI / 2);
    // 레일 클램프 블록 8개
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (s) {
      addBox(root, 0.03, 0.03, 0.04, M.brushed, s[0] * caseW * 0.47, def.railY, s[1] * railZ);
      boltList.push([s[0] * caseW * 0.47 - 0.008, def.railY + 0.012, s[1] * (railZ + 0.026)]);
      boltList.push([s[0] * caseW * 0.47 + 0.008, def.railY + 0.012, s[1] * (railZ + 0.026)]);
    });
    // 브리지(Z 레일) — gx 로 이동
    var bridge = this.bridge = new T.Group(); root.add(bridge);
    addCyl(bridge, 0.009, 0.009, railZ * 2, 12, M.chrome, 0, def.railY + 0.012, 0, Math.PI / 2, 0, 0);
    addBox(bridge, 0.042, 0.03, 0.05, M.brushed, 0, def.railY + 0.02, railZ);
    addBox(bridge, 0.042, 0.03, 0.05, M.brushed, 0, def.railY + 0.02, -railZ);
    // 트롤리 (gz 로 이동, 브리지 안에서)
    var trolley = this.trolley = new T.Group(); bridge.add(trolley);
    addBox(trolley, 0.05, 0.042, 0.062, M.chromeDull, 0, def.railY + 0.002, 0);
    addBox(trolley, 0.034, 0.02, 0.044, M.dark, 0, def.railY - 0.028, 0);
    // 케이블(강철 와이어) + 체인
    var cable = this.cable = addCyl(trolley, 0.0035, 0.0035, 0.1, 6, M.chrome, 0, def.railY - 0.07, 0);
    // v1.1 갠트리 코일 선(꼬아진 전선) + 레일 따라 가는 예비 케이블
    try {
      var coilPts = [];
      for (var ci = 0; ci <= 36; ci++) { var ca = ci / 36 * Math.PI * 5.5; coilPts.push(new T.Vector3(Math.cos(ca) * 0.011, def.railY - 0.050 - (ci / 36) * 0.045, Math.sin(ca) * 0.011)); }
      var coilGeo = new T.TubeGeometry(new T.CatmullRomCurve3(coilPts), 44, 0.0026, 5, false);
      trolley.add(new T.Mesh(coilGeo, M.dark));
    } catch (e) { /* tube optional */ }
    addCyl(root, 0.0028, 0.0028, caseW * 0.92, 6, M.rubber, 0, def.railY - 0.024, -railZ * 0.87, 0, 0, Math.PI / 2);
    // 집게 허브
    var clawG = this.clawGroup = new T.Group(); root.add(clawG);
    addCyl(clawG, 0.026, 0.03, 0.04, 16, M.chromeDull, 0, -0.02, 0);
    addCyl(clawG, 0.04, 0.04, 0.014, 18, M.chrome, 0, -0.048, 0);
    var clawLamp = addSphere(clawG, 0.016, this._neonMat(), 0, -0.062, 0, 10);
    clawLamp.material.color.copy(this.palette[0]);
    this.neons.push({ core: clawLamp, glow: this._glowSprite(clawG, 0, -0.07, 0, 0.07, this.palette[0].getHex(), 0.5), phase: 0.7, base: 1.0, kind: 'lamp' });
    this.clawArms = new T.Group(); clawG.add(this.clawArms);
    this._buildClawArms(UPGRADES[this.upgradeId] || UPGRADES.base);

    // v1.1 실시간 조준 레이저 링(그림자 타깃) — 집게 바로 아래 인형/바닥 위에 표시
    var aimG = this.aimGroup = new T.Group(); root.add(aimG);
    var aimMat = this.aimMat = new T.MeshBasicMaterial({ color: 0x5fffd2, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false, depthTest: false, side: T.DoubleSide, toneMapped: false });
    var aimRing = new T.Mesh(new T.RingGeometry(0.78, 1.0, 48), aimMat); aimRing.rotation.x = -Math.PI / 2; aimG.add(aimRing);
    var aimInner = new T.Mesh(new T.RingGeometry(0.14, 0.25, 24), aimMat); aimInner.rotation.x = -Math.PI / 2; aimG.add(aimInner);
    for (var ai = 0; ai < 4; ai++) {
      var aa = ai * Math.PI / 2;
      var tick = new T.Mesh(new T.BoxGeometry(0.20, 0.02, 0.055), aimMat);
      tick.position.set(Math.cos(aa) * 1.25, 0, Math.sin(aa) * 1.25); tick.rotation.y = -aa; aimG.add(tick);
    }
    aimG.traverse(function (o) { o.renderOrder = 6; });
    aimG.visible = true;
    // 레이저 빔: 집게 허브에서 조준점까지 수직으로 내려오는 얇은 광선
    var aimBeam = this.aimBeam = new T.Mesh(new T.CylinderGeometry(0.0028, 0.0028, 1, 6, 1, true), new T.MeshBasicMaterial({ color: 0x5fffd2, transparent: true, opacity: 0.22, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, side: T.DoubleSide }));
    aimBeam.renderOrder = 5; aimBeam.visible = false; root.add(aimBeam);

    // 보이지 않는 슬롯: 잭팟 스포트라이트(필드 안) — setJackpotItem 에서 위치 갱신 (v1.3: 인형을 가리지 않게 아주 옅은 빛기둥)
    this.jackpotCone = new T.Mesh(new T.CylinderGeometry(0.02, 0.12, 0.5, 20, 1, true), new T.MeshBasicMaterial({ color: 0xffcf3c, transparent: true, opacity: 0.05, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
    this.jackpotCone.visible = false; root.add(this.jackpotCone);
    this.jackpotRing = new T.Mesh(new T.RingGeometry(0.055, 0.085, 32), new T.MeshBasicMaterial({ color: 0xffcf3c, transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, toneMapped: false }));
    this.jackpotRing.rotation.x = -Math.PI / 2; this.jackpotRing.visible = false; root.add(this.jackpotRing);

    // ---- 볼트 InstancedMesh (>=24: 코너 브래킷·콘솔·마퀴 스탠드오프·레일 클램프)
    this._bolts(root, boltList);
    this.boltCount = boltList.length;

    // 필드 기본 위치 저장
    this.fieldFloorY = floorY;
    this.chuteY = chuteY;
    // 표준 프레임리스 유리 등은 별도 처리 없음
    this.railZ = railZ;
  };

  ClawEngine.prototype._buildClawArms = function (up) {
    var M = this.mats;
    if (this.clawArms) {
      while (this.clawArms.children.length) { var c = this.clawArms.children.pop(); if (c.geometry) c.geometry.dispose(); }
    }
    var def = this.def; var scale = def.clawLen / 0.17;
    var arms = up.arms || 3;
    var wide = up.wide || 1;
    var L = def.clawLen;
    var padMat = new T.MeshStandardMaterial({ color: up.padColor, roughness: 0.35, metalness: 0.05, emissive: up.padColor, emissiveIntensity: 0.08 });
    this.clawFingers = [];
    for (var i = 0; i < arms; i++) {
      var pivot = new T.Group();
      pivot.rotation.y = (i / arms) * Math.PI * 2;
      var arm = new T.Group(); pivot.add(arm);
      // 위쪽 세그먼트 (바깥으로 벌어짐)
      var upSeg = addBox(arm, 0.008 * scale, L * 0.52, 0.012 * scale, M.chrome, L * 0.20 * wide, -L * 0.22, 0, 0, 0, 0);
      upSeg.rotation.z = -0.52;
      upSeg.position.set(L * 0.17 * wide, -L * 0.2, 0);
      // 아래쪽 세그먼트 (안쪽으로 모임)
      var loSeg = addBox(arm, 0.008 * scale, L * 0.58, 0.012 * scale, M.chrome, L * 0.24 * wide, -L * 0.66, 0, 0, 0, 0);
      loSeg.position.set(L * 0.22 * wide, -L * 0.64, 0);
      loSeg.rotation.z = 0.55;
      // 실리콘 패드
      var pad = addBox(arm, 0.014 * scale, L * 0.30, 0.024 * scale, padMat, L * 0.15 * wide, -L * 0.86, 0, 0, 0, 0.18);
      pad.position.set(L * 0.16 * wide, -L * 0.86, 0);
      // 힌지
      addCyl(arm, 0.007 * scale, 0.007 * scale, 0.02 * scale, 8, M.chrome, L * 0.03, -L * 0.06, 0, Math.PI / 2, 0, 0);
      this.clawArms.add(pivot);
      this.clawFingers.push({ pivot: pivot, arm: arm, pad: pad, padMat: padMat });
    }
    // 자석 링 (magnet 업그레이드)
    if (up.id === 'magnet') {
      var ring1 = new T.Mesh(new T.TorusGeometry(L * 0.42, 0.008, 8, 24), new T.MeshBasicMaterial({ color: 0x66e0ff, toneMapped: false }));
      ring1.rotation.x = Math.PI / 2; ring1.position.y = -L * 0.86; this.clawArms.add(ring1);
      var ring2 = new T.Mesh(new T.TorusGeometry(L * 0.42, 0.008, 8, 24), new T.MeshBasicMaterial({ color: 0xff4466, toneMapped: false }));
      ring2.rotation.x = Math.PI / 2; ring2.position.y = -L * 0.82; this.clawArms.add(ring2);
    }
    this.clawLen = L;
  };

  ClawEngine.prototype._drawSeg = function (text) {
    var c = this.segCanvas, x = this.segCtx; if (!c) return;
    x.clearRect(0, 0, c.width, c.height);
    x.fillStyle = '#05060a'; x.fillRect(0, 0, c.width, c.height);
    // 7세그먼트 폰트
    var segMap = { '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc', '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcfgd' };
    function drawDigit(d, dx, dy, dw, dh, col, lit) {
      var th = dw * 0.22, on = segMap[d] || '';
      var segs = {
        a: [[dx + th * 0.6, dy], [dx + dw - th * 0.6, dy]], b: [[dx + dw, dy + th * 0.5], [dx + dw, dy + dh / 2 - th * 0.2]],
        c: [[dx + dw, dy + dh / 2 + th * 0.2], [dx + dw, dy + dh - th * 0.5]], d: [[dx + th * 0.6, dy + dh], [dx + dw - th * 0.6, dy + dh]],
        e: [[dx, dy + dh / 2 + th * 0.2], [dx, dy + dh - th * 0.5]], f: [[dx, dy + th * 0.5], [dx, dy + dh / 2 - th * 0.2]],
        g: [[dx + th * 0.6, dy + dh / 2], [dx + dw - th * 0.6, dy + dh / 2]]
      };
      Object.keys(segs).forEach(function (k) {
        var s = segs[k]; var isOn = on.indexOf(k) >= 0;
        x.strokeStyle = isOn ? col : 'rgba(90,120,160,0.14)';
        x.lineWidth = th * 0.82; x.lineCap = 'round';
        x.beginPath(); x.moveTo(s[0][0], s[0][1]); x.lineTo(s[1][0], s[1][1]); x.stroke();
      });
    }
    x.textBaseline = 'middle';
    // 'CR 3  JP 012' 형식: 라벨은 작은 폰트, 숫자는 7세그먼트
    var str = String(text || '');
    var m = str.match(/CR\s*(\d+)\s+JP\s*(\d+)/);
    var itemH = 30, y = 36;
    x.font = 'bold 24px monospace'; x.fillStyle = '#ffd23c'; x.fillText('CREDIT', 14, y);
    x.fillStyle = '#39e1ff'; x.fillText('JACKPOT', 132, y);
    if (m) {
      var cr = m[1], jp = m[2];
      // 자리수별 7세그
      var dx0 = 14;
      for (var i = 0; i < cr.length; i++) { drawDigit(cr[i], dx0 + i * 17, 54, 12, 16, '#ffcf3c'); }
      var dx1 = 150;
      for (var j = 0; j < Math.min(3, jp.length); j++) { drawDigit(jp[j], dx1 + j * 17, 54, 12, 16, '#39e1ff'); }
    }
    this.segTex.needsUpdate = true;
  };

  ClawEngine.prototype.setDisplay = function (credit, jackpot) {
    this._drawSeg('CR ' + credit + '  JP ' + String(jackpot || 0).padStart(3, '0'));
  };

  // ---------------------------------------------------- v1.1 exterior dressing helpers
  ClawEngine.prototype._makeSideDecal = function () {
    var c = document.createElement('canvas'); c.width = 512; c.height = 640;
    this._sideCanvas = c;
    this._drawSideDecal();
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    this.sideTex = tex;
    return tex;
  };
  ClawEngine.prototype._drawSideDecal = function () {
    var c = this._sideCanvas; if (!c) return;
    var x = c.getContext('2d'), W = c.width, H = c.height, P = this.palette || [];
    var c0 = P[0] ? '#' + P[0].getHexString() : '#22e6ff';
    var c1 = P[1] ? '#' + P[1].getHexString() : '#ff3fa4';
    x.clearRect(0, 0, W, H);
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, c1); g.addColorStop(0.5, '#1c1148'); g.addColorStop(1, c0);
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // 다이아 격자
    x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 3;
    for (var d = -H; d < W + H; d += 56) { x.beginPath(); x.moveTo(d, 0); x.lineTo(d + H, H); x.stroke(); x.beginPath(); x.moveTo(d, H); x.lineTo(d + H, 0); x.stroke(); }
    // 세로 브랜드 워드마크
    x.save(); x.translate(W / 2, H * 0.52); x.rotate(-Math.PI / 2);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    var fs = 118; x.font = '900 ' + fs + 'px "Jua","Pretendard Variable",sans-serif';
    var tw = x.measureText('FRUITRABBIT').width;
    if (tw > H * 0.86) { fs *= H * 0.86 / tw; x.font = '900 ' + fs + 'px "Jua","Pretendard Variable",sans-serif'; }
    x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = 'rgba(20,6,48,.85)'; x.strokeText('FRUITRABBIT', 0, 0);
    x.fillStyle = '#ffffff'; x.fillText('FRUITRABBIT', 0, 0);
    x.restore();
    // 포인트 스타·배지 텍스트
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = '900 40px "Jua","Pretendard Variable",sans-serif';
    x.lineWidth = 8; x.strokeStyle = 'rgba(20,6,48,.8)'; x.strokeText('3D CLAW & GACHA', W / 2, 58);
    x.fillStyle = '#ffe066'; x.fillText('3D CLAW & GACHA', W / 2, 58);
    x.font = '900 34px "Jua","Pretendard Variable",sans-serif';
    x.fillStyle = '#ffffff'; x.fillText('★ FRUITRABBIT ARCADE ★', W / 2, H - 54);
    // 상하 네온 띠
    x.fillStyle = c0; x.fillRect(0, 0, W, 10); x.fillStyle = c1; x.fillRect(0, H - 10, W, 10);
    if (this.sideTex) this.sideTex.needsUpdate = true;
  };
  ClawEngine.prototype._makeBoothBackTexture = function () {
    var c = document.createElement('canvas'); c.width = 512; c.height = 640;
    var x = c.getContext('2d'), W = c.width, H = c.height, P = this.palette || [];
    var c0 = P[0] ? '#' + P[0].getHexString() : '#22e6ff';
    var c1 = P[1] ? '#' + P[1].getHexString() : '#ff3fa4';
    var g = x.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1c1440'); g.addColorStop(0.45, '#2d2062'); g.addColorStop(1, '#150f36');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    // 파스텔 글로우 (v1.3: 배경 대비를 낮춰 인형 실루엣이 도드라지게)
    [[80, 90, 190, c0], [430, 180, 210, c1], [256, 480, 230, '#8f7bff']].forEach(function (b) {
      x.globalAlpha = 0.20;
      var rg = x.createRadialGradient(b[0], b[1], 0, b[0], b[1], b[2]);
      rg.addColorStop(0, b[3]); rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
    });
    x.globalAlpha = 1;
    // 다이아 격자 (거울 타일 느낌)
    x.strokeStyle = 'rgba(255,255,255,.13)'; x.lineWidth = 3;
    for (var d = -H; d < W + H; d += 64) { x.beginPath(); x.moveTo(d, 0); x.lineTo(d + H, H); x.stroke(); x.beginPath(); x.moveTo(d, H); x.lineTo(d + H, 0); x.stroke(); }
    x.strokeStyle = 'rgba(10,6,40,.28)'; x.lineWidth = 1.5;
    for (var d2 = -H; d2 < W + H; d2 += 64) { x.beginPath(); x.moveTo(d2 + 4, 0); x.lineTo(d2 + H + 4, H); x.stroke(); x.beginPath(); x.moveTo(d2 + 4, H); x.lineTo(d2 + H + 4, 0); x.stroke(); }
    // 은은한 브랜드 워터마크
    x.save(); x.translate(W / 2, H * 0.54); x.rotate(-0.06);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 76px "Jua","Pretendard Variable",sans-serif';
    x.fillStyle = 'rgba(255,255,255,.10)'; x.fillText('FRUITRABBIT', 0, 0);
    x.font = '900 38px "Jua","Pretendard Variable",sans-serif'; x.fillStyle = 'rgba(255,255,255,.08)';
    x.fillText('PLUSH & GACHA', 0, 56);
    x.restore();
    // 별 반짝임
    for (var i = 0; i < 10; i++) {
      var sx = (i * 137 + 63) % W, sy = (i * 211 + 41) % H, sr = 5 + (i % 3) * 3;
      x.save(); x.translate(sx, sy); x.rotate(i); x.fillStyle = 'rgba(255,255,255,.35)';
      x.beginPath(); for (var k = 0; k < 8; k++) { var ang = k * Math.PI / 4, rad = k % 2 === 0 ? sr : sr * 0.32; x.lineTo(Math.cos(ang) * rad, -Math.sin(ang) * rad); }
      x.closePath(); x.fill(); x.restore();
    }
    var tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    return tex;
  };

  ClawEngine.prototype._dressCabinet = function (root, o) {
    var M = this.mats, w = o.w, d = o.d, self = this;
    var frontBase = o.front != null ? o.front : d * 0.48;
    var frontZ = frontBase + 0.005;
    var fz = frontBase + 0.004;
    var cabY0 = o.cabY0, cabH = o.cabH;
    var accentMat = o.accentMat || M.dark;
    var glossMat = o.glossMat || M.brushed;
    // 1) 투톤 포인트 패널 + 상단 크롬 트림 + 킥플레이트
    var bandH = cabH * 0.60, bandY = cabY0 + cabH * 0.02 + bandH * 0.5;
    addBox(root, w * 0.952, bandH, 0.010, accentMat, 0, bandY, fz);
    addBox(root, w * 0.962, 0.009, 0.014, M.chrome, 0, bandY + bandH * 0.5 + 0.004, fz + 0.003);
    addBox(root, w * 0.972, 0.030, 0.012, M.brushed, 0, cabY0 + 0.014, fz + 0.004);
    // 2) 코인박스 도어 (패널 단차 베벨 + 메탈 도어 + 지폐 투입구 + 실린더 키락 + 경첩 2개)
    var doorW = o.doorW || Math.min(w * 0.22, 0.22);
    var doorH = o.doorH || Math.min(cabH * 0.44, 0.28);
    var doorX = o.doorX != null ? o.doorX : w * 0.27;
    var doorY = o.doorY != null ? o.doorY : cabY0 + cabH * 0.42;
    var dz = fz + (o.skipInner ? 0.001 : 0.008);
    addBox(root, doorW + 0.026, doorH + 0.026, 0.014, M.brushed, doorX, doorY, dz);                 // 외곽 베벨 프레임
    addBox(root, doorW + 0.012, doorH + 0.012, 0.016, M.darkMatte, doorX, doorY, dz + 0.004);        // 단차 그림자
    addBox(root, doorW, doorH, 0.018, glossMat, doorX, doorY, dz + 0.008);                           // 도어 리프(유광 투톤)
    addBox(root, doorW * 0.72, 0.006, 0.008, M.chrome, doorX, doorY + doorH * 0.5 - 0.004, dz + 0.018); // 도어 상단 하이라이트
    // 지폐 투입기·반환 버튼·잠금장치 (크레인은 기존 코인 클러스터가 도어 안에 들어가므로 skipInner)
    var lockX, lockY;
    if (!o.skipInner) {
      var billY = doorY + doorH * 0.14;
      addBox(root, doorW * 0.52, doorH * 0.30, 0.014, M.chromeDull, doorX - doorW * 0.10, billY, dz + 0.018);
      addBox(root, doorW * 0.38, 0.010, 0.008, M.darkMatte, doorX - doorW * 0.10, billY + 0.002, dz + 0.028);
      addBox(root, doorW * 0.10, 0.010, 0.006, new T.MeshBasicMaterial({ color: 0x35ffa0, toneMapped: false }), doorX - doorW * 0.10, billY - doorH * 0.10, dz + 0.028);
      addCyl(root, 0.014, 0.014, 0.012, 14, M.chrome, doorX + doorW * 0.26, billY, dz + 0.018, Math.PI / 2, 0, 0);
      addBox(root, 0.006, 0.020, 0.006, M.darkMatte, doorX + doorW * 0.26, billY + 0.004, dz + 0.026);
      lockX = doorX + doorW * 0.29; lockY = doorY + doorH * 0.31;
    } else {
      lockX = doorX + doorW * 0.36; lockY = doorY - doorH * 0.36;
    }
    addCyl(root, 0.020, 0.020, 0.014, 18, M.chrome, lockX, lockY, dz + 0.020, Math.PI / 2, 0, 0);
    addCyl(root, 0.012, 0.012, 0.004, 14, M.dark, lockX, lockY, dz + 0.029, Math.PI / 2, 0, 0);
    addBox(root, 0.004, 0.016, 0.004, M.darkMatte, lockX, lockY, dz + 0.032);
    // 경첩 2개 (왼쪽 모서리)
    [doorY + doorH * 0.26, doorY - doorH * 0.26].forEach(function (hy) {
      addCyl(root, 0.008, 0.008, 0.040, 8, M.chrome, doorX - doorW * 0.5 - 0.008, hy, dz + 0.012);
      addBox(root, 0.016, 0.028, 0.006, M.chromeDull, doorX - doorW * 0.5 + 0.002, hy, dz + 0.016);
    });
    // 3) 환기구 루버 (슬릿 5줄)
    var ventX = o.ventX != null ? o.ventX : -w * 0.27, ventY = o.ventY != null ? o.ventY : cabY0 + cabH * 0.25;
    var ventW = o.ventW || w * 0.18;
    addBox(root, ventW + 0.02, 0.105, 0.008, M.darkMatte, ventX, ventY, fz + 0.007);
    for (var vi = 0; vi < 5; vi++) {
      addBox(root, ventW, 0.008, 0.012, M.brushed, ventX, ventY - 0.036 + vi * 0.018, fz + 0.013);
    }
    // 4) 코너 스커프 가드 (하단 모서리 금속 보호대)
    [-1, 1].forEach(function (sx) {
      addBox(root, 0.034, cabH * 0.13, 0.014, M.brushed, sx * (w * 0.5 - 0.022), cabY0 + cabH * 0.085, fz + 0.006);
      addBox(root, 0.022, 0.005, 0.006, M.darkMatte, sx * (w * 0.5 - 0.022), cabY0 + cabH * 0.085 + 0.018, fz + 0.014);
      addBox(root, 0.022, 0.005, 0.006, M.darkMatte, sx * (w * 0.5 - 0.022), cabY0 + cabH * 0.085 - 0.018, fz + 0.014);
    });
    // 5) 측면 브랜드 그래픽 데칼 (좌우 양면)
    if (this.sideTex) {
      var sdW = d * 0.62, sdH = cabH * 0.58;
      [[1, Math.PI / 2], [-1, -Math.PI / 2]].forEach(function (sd) {
        var sideMat = new T.MeshStandardMaterial({ map: self.sideTex, roughness: 0.48, metalness: 0.18, envMapIntensity: 0.7 });
        sideMat._owned = true;
        var sp = new T.Mesh(new T.PlaneGeometry(sdW, sdH), sideMat);
        sp.position.set(sd[0] * (w * 0.985 / 2 + 0.004), cabY0 + cabH * 0.46, 0);
        sp.rotation.y = sd[1]; root.add(sp);
      });
    }
    // 볼트 4개 (코인박스 도어 모서리)
    if (o.boltList) {
      [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (s) {
        o.boltList.push([doorX + s[0] * (doorW * 0.5 + 0.006), doorY + s[1] * (doorH * 0.5 + 0.006), dz + 0.016]);
      });
    }
  };

  ClawEngine.prototype._drawMarquee = function () {
    var c = this.mqCanvas, x = this.mqCtx; if (!c) return;
    var W = c.width, H = c.height, P = this.palette;
    function rr(x0, y0, w0, h0, r0) {
      x.beginPath(); x.moveTo(x0 + r0, y0); x.arcTo(x0 + w0, y0, x0 + w0, y0 + h0, r0); x.arcTo(x0 + w0, y0 + h0, x0, y0 + h0, r0); x.arcTo(x0, y0 + h0, x0, y0, r0); x.arcTo(x0, y0, x0 + w0, y0, r0); x.closePath();
    }
    x.clearRect(0, 0, W, H);
    // 1) v1.1 과일토끼 광고 배너 (승인된 원본 자산으로 만든 고해상도 WebP)
    if (this._mqBase && this._mqBase.complete && this._mqBase.naturalWidth) {
      try { x.filter = 'brightness(1.16) saturate(1.22) contrast(1.04)'; } catch (e) { /* ignore */ }
      x.drawImage(this._mqBase, 0, 0, W, H);
      try { x.filter = 'none'; } catch (e) { /* ignore */ }
    } else {
      var g = x.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#2a0a63'); g.addColorStop(0.5, '#c0209a'); g.addColorStop(1, '#ff9a2b');
      x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.font = '900 158px "Jua","Pretendard Variable",sans-serif';
      x.lineJoin = 'round'; x.lineWidth = 22; x.strokeStyle = '#2b0852'; x.strokeText('FRUITRABBIT', W * 0.42, H * 0.40);
      x.fillStyle = '#fff3b0'; x.fillText('FRUITRABBIT', W * 0.42, H * 0.40);
      x.font = '900 86px "Jua","Pretendard Variable",sans-serif';
      x.lineWidth = 14; x.strokeText('PLUSH & GACHA', W * 0.42, H * 0.76); x.fillStyle = '#ffffff'; x.fillText('PLUSH & GACHA', W * 0.42, H * 0.76);
    }
    // 2) v1.2 라이트박스 백라이트: 중앙 확산광 + 상·하단 LED 바운스 (발광 간판 느낌)
    var wg = x.createRadialGradient(W * 0.5, H * 0.46, 10, W * 0.5, H * 0.46, W * 0.62);
    wg.addColorStop(0, 'rgba(255,255,255,.20)'); wg.addColorStop(0.5, 'rgba(255,250,255,.08)'); wg.addColorStop(1, 'rgba(255,255,255,0)');
    x.globalCompositeOperation = 'lighter'; x.fillStyle = wg; x.fillRect(0, 0, W, H);
    var tb = x.createLinearGradient(0, 0, 0, H);
    tb.addColorStop(0, 'rgba(255,255,255,.20)'); tb.addColorStop(0.10, 'rgba(255,255,255,0)'); tb.addColorStop(0.90, 'rgba(255,255,255,0)'); tb.addColorStop(1, 'rgba(255,255,255,.16)');
    x.fillStyle = tb; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';
    // 3) 오늘의 대박 미니 배지 (6개국어 실시간 텍스트)
    var bx = W * 0.400, by = H * 0.805, bw = W * 0.585, bh = H * 0.168;
    rr(bx, by, bw, bh, bh * 0.48);
    var bg = x.createLinearGradient(bx, by, bx, by + bh);
    bg.addColorStop(0, 'rgba(44,14,86,.94)'); bg.addColorStop(1, 'rgba(18,5,44,.94)');
    x.fillStyle = bg; x.fill();
    x.lineWidth = 5; x.strokeStyle = '#ffd23c'; x.stroke();
    x.lineWidth = 1.5; x.strokeStyle = 'rgba(255,255,255,.35)'; rr(bx + 4, by + 4, bw - 8, bh - 8, bh * 0.42); x.stroke();
    var label = String(this._marqueeLine || "TODAY'S JACKPOT").replace(/★/g, '').trim();
    var name = String(this._marqueeName || '');
    x.textBaseline = 'middle'; x.textAlign = 'left';
    x.font = '900 34px "Jua","Pretendard Variable",sans-serif';
    var labelTxt = '★ ' + label;
    var lw = x.measureText(labelTxt).width;
    x.fillStyle = '#ffe066'; x.fillText(labelTxt, bx + 24, by + bh * 0.52);
    var divX = bx + 24 + lw + 18;
    x.fillStyle = 'rgba(255,210,60,.7)'; x.fillRect(divX, by + bh * 0.20, 3, bh * 0.60);
    var avail = bx + bw - 24 - divX - 14;
    var fs = 42; x.font = '900 ' + fs + 'px "Jua","Pretendard Variable",sans-serif';
    var tw = x.measureText(name).width;
    if (tw > avail && tw > 0) { fs = Math.max(22, Math.floor(fs * avail / tw)); x.font = '900 ' + fs + 'px "Jua","Pretendard Variable",sans-serif'; }
    x.fillStyle = '#ffffff'; x.fillText(name, divX + 16, by + bh * 0.52);
    // 상단 얇은 광택
    var gl = x.createLinearGradient(0, by, 0, by + bh * 0.5);
    gl.addColorStop(0, 'rgba(255,255,255,.14)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gl; rr(bx + 3, by + 3, bw - 6, bh * 0.45, bh * 0.36); x.fill();
    if (this.mqTex) this.mqTex.needsUpdate = true;
  };
  ClawEngine.prototype.setMarquee = function (topLine, subLine) {
    if (topLine) this._marqueeLine = topLine;
    if (subLine !== undefined) this._marqueeName = subLine;
    this._drawMarquee();
  };

  // v1.2: 실제 백라이트 라이트박스 간판 — 환한 광고면 + 상·하단 LED 광원 바 + 글로우 할로 + 스필 라이트
  ClawEngine.prototype._marqueeLightbox = function (marqG, o) {
    var mqW = o.w, mqH = o.h, y = o.y || 0, z = o.z, frameW = o.frameW || mqW, frameH = o.frameH || mqH;
    // 1) 발광 광고면 (톤매핑 없음 — 원본 색 그대로)
    var mqPlane = new T.Mesh(new T.PlaneGeometry(mqW, mqH), new T.MeshBasicMaterial({ map: this.mqTex, toneMapped: false, color: 0xffffff }));
    mqPlane.position.set(0, y, z); marqG.add(mqPlane);
    // 2) 상·하단으로 번지는 라이트박스 할로 (가산 블렌딩)
    var haloMat = new T.MeshBasicMaterial({ map: this.tex.glowStripH, color: 0xfff4ff, transparent: true, opacity: 0.40, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    var haloT = new T.Mesh(new T.PlaneGeometry(mqW * 1.14, mqH * 0.95), haloMat); haloT.position.set(0, y + mqH * 0.60, z + 0.003); marqG.add(haloT);
    var haloB = new T.Mesh(new T.PlaneGeometry(mqW * 1.14, mqH * 0.95), haloMat.clone()); haloB.position.set(0, y - mqH * 0.60, z + 0.003); marqG.add(haloB);
    // 3) 중앙 확산광 워시
    var wash = new T.Mesh(new T.PlaneGeometry(mqW * 1.06, mqH * 1.08), new T.MeshBasicMaterial({ map: this.tex.glowDot, color: 0xffffff, transparent: true, opacity: 0.20, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }));
    wash.position.set(0, y, z + 0.004); marqG.add(wash);
    // 4) 상·하단 LED 광원 바 (순백 발광) + 바 글로우
    var barMat = new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
    var barY = Math.min(frameH * 0.5 - 0.008, Math.max(frameH * 0.5 - 0.016, mqH * 0.5 + 0.008));
    addBox(marqG, frameW * 0.94, 0.009, 0.012, barMat, 0, y + barY, z + 0.010);
    addBox(marqG, frameW * 0.94, 0.009, 0.012, barMat, 0, y - barY, z + 0.010);
    var glowMat = new T.MeshBasicMaterial({ map: this.tex.glowStripH, color: 0xffffff, transparent: true, opacity: 0.78, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false });
    var gT = new T.Mesh(new T.PlaneGeometry(frameW * 1.0, 0.08), glowMat); gT.position.set(0, y + barY, z + 0.014); marqG.add(gT);
    var gB = new T.Mesh(new T.PlaneGeometry(frameW * 1.0, 0.08), glowMat.clone()); gB.position.set(0, y - barY, z + 0.014); marqG.add(gB);
    // 5) 간판 빛이 기계 상단 캐비닛으로 번지는 스필 라이트
    var spill = new T.PointLight(0xffffff, 0.32, 0.8, 1.8);
    spill.position.set(0, y, z + 0.16); marqG.add(spill);
    return mqPlane;
  };

  // ---------------------------------------------------- gacha builder
  ClawEngine.prototype._buildGacha = function (root, def) {
    var M = this.mats, P = this.palette, self = this;
    var w = def.w, d = def.d;
    var baseTop = 0.44, lowTop = 0.78, divTop = 0.84, upTop = 1.14, top = 1.34;
    var bodyMat = M.white;
    var accentMat = new T.MeshStandardMaterial({ color: 0x3a2a6e, metalness: 0.35, roughness: 0.28, envMapIntensity: 1.2 });
    accentMat._owned = true;
    var glossMat = new T.MeshStandardMaterial({ color: 0xe7dcff, metalness: 0.45, roughness: 0.22, envMapIntensity: 1.25 });
    glossMat._owned = true;
    this.sideTex = this._makeSideDecal();

    // 받침(leveling feet) + 하부 캐비닛
    [[-1, 1], [1, 1], [-1, -1], [1, -1]].forEach(function (s) {
      addCyl(root, 0.016, 0.02, 0.03, 10, M.chromeDull, s[0] * (w / 2 - 0.035), 0.015, s[1] * (d / 2 - 0.05));
      addCyl(root, 0.028, 0.026, 0.012, 12, M.rubber, s[0] * (w / 2 - 0.035), 0.006, s[1] * (d / 2 - 0.05));
    });
    addBox(root, w, baseTop - 0.03, d, bodyMat, 0, 0.03 + (baseTop - 0.03) / 2, 0);
    // 스커트
    addBox(root, w * 1.0, 0.035, d * 0.99, M.brushed, 0, 0.045, 0);
    this._neon(root, { w: w * 0.9, h: 0.01, x: 0, y: 0.026, z: d / 2 + 0.008, face: '+z', horizontal: true, gw: w * 1.15, gh: 0.08, phase: 0.05, base: 1.05 });

    // 2단 캡슐 탱크: 테두리 프레임 + 투명 몸통 + LED 백라이트 + 다이아 격자
    // v1.3: 백플레이트를 단색 발광에서 깊이감 있는 그라데이션으로 (아래·가장자리 어둡게 → 캡슐 입체감↑)
    var tankBgTex = null;
    (function () {
      var c = document.createElement('canvas'); c.width = 128; c.height = 256;
      var x = c.getContext('2d');
      var g = x.createLinearGradient(0, 0, 0, 256);
      g.addColorStop(0, '#3c3070'); g.addColorStop(0.45, '#2a2058'); g.addColorStop(1, '#140e30');
      x.fillStyle = g; x.fillRect(0, 0, 128, 256);
      var rg = x.createRadialGradient(64, 70, 4, 64, 70, 130);
      rg.addColorStop(0, 'rgba(170,150,255,.34)'); rg.addColorStop(0.55, 'rgba(90,70,180,.12)'); rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rg; x.fillRect(0, 0, 128, 256);
      var vg = x.createLinearGradient(0, 0, 128, 0);
      vg.addColorStop(0, 'rgba(6,4,20,.55)'); vg.addColorStop(0.18, 'rgba(6,4,20,0)'); vg.addColorStop(0.82, 'rgba(6,4,20,0)'); vg.addColorStop(1, 'rgba(6,4,20,.55)');
      x.fillStyle = vg; x.fillRect(0, 0, 128, 256);
      tankBgTex = new T.CanvasTexture(c); tankBgTex.colorSpace = T.SRGBColorSpace;
    })();
    function tank(y0, y1, depthRatio, backHex) {
      var h = y1 - y0, cy = (y0 + y1) / 2, tD = d * depthRatio, tW = w * 0.86;
      // 백플레이트(깊이 그라데이션) + 다이아 격자 오버레이 (v1.3: 격자·상단 LED 반짝임 축소)
      addBox(root, tW, h - 0.02, 0.006, new T.MeshBasicMaterial({ map: tankBgTex, toneMapped: true }), 0, cy, -tD / 2 - 0.002);
      var gridMat = new T.MeshBasicMaterial({ map: self.tex.diamond, transparent: true, opacity: 0.30, depthWrite: false, toneMapped: false });
      var grid = new T.Mesh(new T.PlaneGeometry(tW * 0.96, h - 0.03), gridMat);
      grid.position.set(0, cy, -tD / 2 + 0.002); root.add(grid);
      // 상단 미니 LED 형광등 바
      addBox(root, tW * 0.90, 0.008, 0.014, new T.MeshBasicMaterial({ color: 0xa9d4f5, toneMapped: false }), 0, y1 - 0.024, tD * 0.18);
      // 투명 아크릴 전면/측면
      addBox(root, tW, h, 0.006, M.acrylic, 0, cy, tD / 2 + 0.006);
      addBox(root, 0.006, h, tD, M.acrylic, tW / 2, cy, 0);
      addBox(root, 0.006, h, tD, M.acrylic, -tW / 2, cy, 0);
      // 상하 프레임(브러시드) + 엣지 네온
      addBox(root, w * 0.95, 0.022, d * depthRatio + 0.04, M.brushed, 0, y1 + 0.011, 0);
      addBox(root, w * 0.95, 0.022, d * depthRatio + 0.04, M.brushed, 0, y0 - 0.011, 0);
      addBox(root, 0.022, h, d * depthRatio + 0.03, M.brushed, w * 0.475, cy, 0);
      addBox(root, 0.022, h, d * depthRatio + 0.03, M.brushed, -w * 0.475, cy, 0);
      self._neon(root, { w: tW, h: 0.008, x: 0, y: y1 - 0.004, z: tD / 2 + 0.012, face: '+z', horizontal: true, gw: tW * 1.02, gh: 0.05, phase: 0.3, base: 0.85 });
      self._neon(root, { w: tW, h: 0.008, x: 0, y: y0 + 0.004, z: tD / 2 + 0.012, face: '+z', horizontal: true, gw: tW * 1.02, gh: 0.05, phase: 0.7, base: 0.85 });
      return { w: tW, h: h, cy: cy, d: tD };
    }
    var tankLow = tank(baseTop, lowTop, 0.74, 0x4a3a7a);
    var tankUp = tank(divTop, upTop, 0.70, 0x3c3566);
    // 구분 디바이더 + LED
    addBox(root, w * 0.97, divTop - lowTop, d * 0.80, M.brushed, 0, (lowTop + divTop) / 2, 0);
    this._neon(root, { w: w * 0.86, h: 0.012, x: 0, y: (lowTop + divTop) / 2, z: d * 0.40 + 0.006, face: '+z', horizontal: true, gw: w * 1.0, gh: 0.06, phase: 0.5, base: 1.2 });

    // 상단 마퀴 (사각 라이트 박스) — v1.1 과일토끼 광고 배너 4.5:1
    var marqG = new T.Group(); marqG.position.set(0, (upTop + top) / 2, 0); root.add(marqG);
    addBox(marqG, w * 0.98, top - upTop, d * 0.55, M.white, 0, 0, 0);
    var mqCanvas = document.createElement('canvas'); mqCanvas.width = 2048; mqCanvas.height = 456;
    this.mqCanvas = mqCanvas; this.mqCtx = mqCanvas.getContext('2d');
    var mqTex = new T.CanvasTexture(mqCanvas); mqTex.colorSpace = T.SRGBColorSpace; mqTex.anisotropy = 8;
    this.mqTex = mqTex;
    var mqW = w * 0.88, mqH = mqW / 4.5;
    // v1.2: 발광 라이트박스 간판 (배너 + LED 바 + 할로 + 스필)
    this._marqueeLightbox(marqG, { w: mqW, h: mqH, y: 0.004, z: d * 0.55 / 2 + 0.010, frameW: w * 0.98, frameH: top - upTop });
    this._drawMarquee();
    this._neon(marqG, { w: w * 0.94, h: 0.01, x: 0, y: (top - upTop) * 0.46, z: d * 0.55 / 2 + 0.006, horizontal: true, gw: w * 1.05, gh: 0.06, phase: 0.1, base: 1.15 });
    this._neon(marqG, { w: w * 0.94, h: 0.01, x: 0, y: -(top - upTop) * 0.46, z: d * 0.55 / 2 + 0.006, horizontal: true, gw: w * 1.05, gh: 0.06, phase: 0.6, base: 1.15 });
    // 마퀴 전구 8개
    var bulbN = 8;
    var bulbIM = new T.InstancedMesh(new T.SphereGeometry(0.009, 8, 6), new T.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), bulbN);
    var mm = new T.Matrix4(), vv = new T.Vector3(), qq = new T.Quaternion(), ss = new T.Vector3(1, 1, 1);
    for (var b = 0; b < bulbN; b++) { vv.set(-w * 0.42 + (b / (bulbN - 1)) * w * 0.84, (top - upTop) * 0.44, d * 0.55 / 2 + 0.012); mm.compose(vv, qq, ss); bulbIM.setMatrixAt(b, mm); }
    bulbIM.instanceMatrix.needsUpdate = true; marqG.add(bulbIM); this.bulbIM = bulbIM;

    // 4면 세로 네온 스트립 (N2) — v1.3: 측면(+x/-x)에도 글로우를 두어 3/4 시점 입체감 강화
    [[-1, 1, 1], [1, 1, -1], [-1, -1, 1], [1, -1, -1]].forEach(function (s, i) {
      self._neon(root, { w: 0.012, h: 1.02, x: s[0] * (w * 0.49), y: 0.66, z: s[1] * (d * 0.49), face: '+z', phase: i * 0.18, vertical: true, gw: 0.055, gh: 1.05, base: 1.05 });
      self._neon(root, { w: 0.012, h: 1.02, x: s[0] * (w * 0.49), y: 0.66, z: s[1] * (d * 0.49), face: s[0] > 0 ? '+x' : '-x', phase: i * 0.18, vertical: true, gw: 0.05, gh: 1.05, base: 0.95 });
    });
    // v1.3: 상단 상판(브러시드 메탈 + 엣지) — 위에서 내려다보는 시점에서 상판이 보이게
    addBox(root, w * 0.985, 0.012, d * 0.985, M.brushed, 0, top + 0.006, 0);

    // 크랭크 (크롬 T자 핸들) — y ~0.26, 정면 (전광판과 겹치지 않게 조정)
    var crankG = new T.Group(); crankG.position.set(0, 0.255, d / 2 + 0.035); root.add(crankG);
    addCyl(crankG, 0.05, 0.055, 0.03, 20, M.chrome, 0, 0, -0.02, Math.PI / 2, 0, 0);
    addCyl(crankG, 0.016, 0.016, 0.05, 14, M.chrome, 0, 0, 0.01, Math.PI / 2, 0, 0);
    var crankArm = new T.Group(); crankG.add(crankArm);
    addBox(crankArm, 0.03, 0.078, 0.018, M.chrome, 0, 0.032, 0.028);
    addCyl(crankArm, 0.015, 0.015, 0.070, 14, M.chrome, 0, 0.072, 0.058, 0, 0, Math.PI / 2);
    addSphere(crankArm, 0.019, new T.MeshPhysicalMaterial({ color: 0xff7fb0, roughness: 0.1, clearcoat: 1 }), 0, 0.072, 0.058, 12);
    // 다이얼 링 네온
    var dialRing = new T.Mesh(new T.TorusGeometry(0.056, 0.006, 8, 28), this._neonMat()); dialRing.position.set(0, 0, 0.0); crankG.add(dialRing);
    this.neons.push({ core: dialRing, glow: this._glowSprite(crankG, 0, 0, 0.02, 0.13, P[0].getHex(), 0.55), phase: 0.25, base: 1.2, kind: 'ring' });
    this.crankG = crankG; this.crankArm = crankArm;

    // 코인 투입구 2개 (10 / 100) — 크랭크 좌우 (넓어진 가차 전폭에 맞춰 배치)
    [-1, 1].forEach(function (s, i) {
      var cxs = s * w * 0.24;
      addBox(root, 0.075, 0.085, 0.012, M.brushed, cxs, 0.335, d / 2 + 0.006);
      addCyl(root, 0.022, 0.024, 0.02, 14, M.chrome, cxs, 0.33, d / 2 + 0.016, Math.PI / 2, 0, 0);
      addBox(root, 0.006, 0.03, 0.008, M.darkMatte, cxs, 0.33, d / 2 + 0.030);
    });
    // 배출구 + 고무 셔터 + 수령 컵
    addBox(root, 0.12, 0.10, 0.02, M.chrome, 0, 0.16, d / 2 + 0.01);
    addBox(root, 0.095, 0.075, 0.012, M.darkMatte, 0, 0.16, d / 2 + 0.02);
    this.gachaShutter = [];
    for (var si = 0; si < 2; si++) {
      var sp = new T.Group(); sp.position.set(-0.022 + si * 0.044, 0.195, d / 2 + 0.03);
      addBox(sp, 0.04, 0.07, 0.006, M.rubber, 0, -0.035, 0); root.add(sp); this.gachaShutter.push(sp);
    }
    this.gachaCupGlow = this._glowSprite(root, 0, 0.12, d / 2 + 0.05, 0.1, P[2].getHex(), 0.45);
    // 수령 컵 (반투명)
    addBox(root, 0.14, 0.07, 0.10, M.acrylic, 0, 0.045, d / 2 + 0.06);
    addBox(root, 0.15, 0.012, 0.11, M.brushed, 0, 0.012, d / 2 + 0.06);
    this._neon(root, { w: 0.14, h: 0.008, x: 0, y: 0.016, z: d / 2 + 0.112, horizontal: true, gw: 0.2, gh: 0.05, phase: 0.4, base: 1.0 });

    // 7세그 (상단 하부 패널) — 검은 유리 베젤
    var segCanvas = document.createElement('canvas'); segCanvas.width = 256; segCanvas.height = 72;
    this.segCanvas = segCanvas; this.segCtx = segCanvas.getContext('2d');
    this.segTex = new T.CanvasTexture(segCanvas); this.segTex.colorSpace = T.SRGBColorSpace;
    addBox(root, 0.30, 0.086, 0.020, M.darkMatte, 0, 0.405, d / 2 + 0.008);
    addBox(root, 0.31, 0.006, 0.012, M.chrome, 0, 0.405 + 0.046, d / 2 + 0.014);
    addBox(root, 0.31, 0.006, 0.012, M.chrome, 0, 0.405 - 0.046, d / 2 + 0.014);
    var segPlane = new T.Mesh(new T.PlaneGeometry(0.26, 0.070), new T.MeshBasicMaterial({ map: this.segTex, toneMapped: false }));
    segPlane.position.set(0, 0.405, d / 2 + 0.020); root.add(segPlane);
    this._drawSeg('CR 3  JP 000');

    // v1.1 하부 캐비닛 실물 디테일
    this._dressCabinet(root, {
      w: w, d: d, front: d * 0.5, cabY0: 0.062, cabH: 0.372, style: 'gacha', accentMat: accentMat, glossMat: glossMat,
      doorX: w * 0.31, doorY: 0.215, doorW: w * 0.17, doorH: 0.20, ventX: -w * 0.31, ventY: 0.15
    });

    // 탱크 안 캡슐 (InstancedMesh) — 랜덤 3D 회전 · 층별 겹침 (넓어진 탱크에 맞춰 증량)
    this._makeTankCapsules(tankUp, 0.058, 48, 'up');
    this._makeTankCapsules(tankLow, 0.074, 36, 'low');

    // 드럼(내부 회전 원통)
    var drum = addCyl(root, 0.06, 0.06, 0.3, 16, M.chromeDull, 0, 0.60, d * 0.01, 0, 0, 0);
    drum.visible = false;
    // 볼트
    this._bolts(root, [[-w * 0.44, 0.42, d / 2 + 0.014], [w * 0.44, 0.42, d / 2 + 0.014], [-w * 0.44, 0.04, d / 2 + 0.014], [w * 0.44, 0.04, d / 2 + 0.014], [-w * 0.44, 1.25, d * 0.28], [w * 0.44, 1.25, d * 0.28], [-w * 0.44, upTop + 0.02, d * 0.28], [w * 0.44, upTop + 0.02, d * 0.28]]);
  };

  ClawEngine.prototype._makeTankCapsules = function (tank, dia, count, which) {
    var r = dia / 2;
    var topG = new T.SphereGeometry(r, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2);
    var botG = new T.SphereGeometry(r, 18, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2);
    var ringG = new T.TorusGeometry(r * 1.005, r * 0.085, 8, 20); ringG.rotateX(Math.PI / 2);
    var innerG = new T.SphereGeometry(r * 0.44, 10, 8);
    var topM = new T.InstancedMesh(topG, this.mats.capTop, count); topM.renderOrder = 4;
    var botM = new T.InstancedMesh(botG, this.mats.capBottom.clone(), count);
    botM.material._owned = true;
    var ringM = new T.InstancedMesh(ringG, this.mats.capRing, count);
    var innerM = new T.InstancedMesh(innerG, this.mats.capInner, count);
    // 투명 돔 스페큘러 글린트 (캡슐마다 유광 아크릴 하이라이트 한 점)
    var glintG = new T.SphereGeometry(r * 0.17, 8, 6); glintG.scale(1.3, 0.62, 1.0);
    var glintM = new T.InstancedMesh(glintG, this.mats.capGlint, count); glintM.renderOrder = 5;
    var m4 = new T.Matrix4(), q = new T.Quaternion(), qT = new T.Quaternion(), e = new T.Euler(), eT = new T.Euler(), v = new T.Vector3(), vG = new T.Vector3(), s = new T.Vector3(1, 1, 1);
    var col = new T.Color(), colR = new T.Color(), colI = new T.Color(), colT = new T.Color(), colSh = new T.Color();
    var tx = tank.w / 2 - r * 1.12, ty0 = tank.cy - tank.h / 2 + r * 1.12, ty1 = tank.cy + tank.h / 2 - r * 1.12;
    var cols = which === 'up' ? 12 : 9; // up: 4행 12열, low: 4행 9열
    var rows = Math.max(1, Math.ceil(count / cols));
    // v1.3: 앞·중간·뒤 3겹 깊이 층 + 뒤로 갈수록 어두워지는 깊이 음영
    var zSpan = Math.max(r * 1.2, tank.d * 0.5 - r * 1.10);
    var zLayers = [zSpan * 0.86, 0, -zSpan * 0.86];
    colSh.setHex(0x1a1230);
    var list = [];
    for (var i = 0; i < count; i++) {
      var row = Math.floor(i / cols), ci = i % cols;
      var rowF = rows > 1 ? row / (rows - 1) : 0.5; // 바닥→상단까지 균등히 채움
      var px = -tx + (ci / Math.max(1, cols - 1 - (row % 2) * 0.5)) * tx * 2 + (Math.random() - 0.5) * r * 0.5;
      var py = ty0 + rowF * (ty1 - ty0) + (Math.random() - 0.5) * r * 0.4;
      var zi = (i + row) % 3;
      var pz = zLayers[zi] + (Math.random() - 0.5) * r * 0.35;
      px = clamp(px, -tx, tx); py = clamp(py + (row % 2) * r * 0.25, ty0, ty1);
      v.set(px, py, pz);
      // 대부분 상단 투명 돔이 위로 오게 살짝 기울인 랜덤 자세 (구체·이음새 링이 또렷하게 보임)
      var tiltX = (Math.random() - 0.5) * 0.85, tiltZ = (Math.random() - 0.5) * 0.85;
      e.set(tiltX, Math.random() * Math.PI * 2, tiltZ);
      q.setFromEuler(e);
      var sc = 0.94 + Math.random() * 0.14; s.set(sc, sc, sc);
      m4.compose(v, q, s);
      topM.setMatrixAt(i, m4); botM.setMatrixAt(i, m4); ringM.setMatrixAt(i, m4); innerM.setMatrixAt(i, m4);
      // 글린트는 Y 회전 없이 기울기만 따라가 항상 카메라 쪽 윗면에 맺히게
      eT.set(tiltX, 0, tiltZ); qT.setFromEuler(eT);
      vG.set(-r * 0.34, r * 0.60, r * 0.58).applyQuaternion(qT).add(v);
      s.set(sc, sc, sc); m4.compose(vG, qT, s); glintM.setMatrixAt(i, m4);
      var isGold = which === 'low' && i === 6;
      var hex = isGold ? 0xffc93c : CAPSULE_COLORS[(i * 3 + row) % CAPSULE_COLORS.length];
      // 깊이 음영: 앞층 1.0 · 중간 0.82 · 뒤층 0.60 (뒤로 갈수록 어둡고 채도가 깊어짐)
      var depthT = (pz + zSpan * 0.86) / (zSpan * 1.72);
      var shade = 0.58 + 0.42 * clamp(depthT, 0, 1);
      col.setHex(hex);
      colSh.setHex(0x140e2a);
      col.lerp(colSh, (1 - shade) * 0.55).multiplyScalar(shade);
      botM.setColorAt(i, col);
      colR.setHex(hex).lerp(colI.setHex(0xffffff), 0.45).multiplyScalar(0.62 + 0.38 * shade); ringM.setColorAt(i, colR);
      innerM.setColorAt(i, colI.setHex(0xd8d2c6).multiplyScalar(0.6 + 0.4 * shade));
      colT.setHex(0xffffff).lerp(col, 0.35).multiplyScalar(0.7 + 0.3 * shade); topM.setColorAt(i, colT);
      list.push({ x: px, y: py, z: pz });
    }
    topM.instanceMatrix.needsUpdate = true; botM.instanceMatrix.needsUpdate = true; ringM.instanceMatrix.needsUpdate = true; innerM.instanceMatrix.needsUpdate = true; glintM.instanceMatrix.needsUpdate = true;
    if (botM.instanceColor) botM.instanceColor.needsUpdate = true;
    if (ringM.instanceColor) ringM.instanceColor.needsUpdate = true;
    if (innerM.instanceColor) innerM.instanceColor.needsUpdate = true;
    if (topM.instanceColor) topM.instanceColor.needsUpdate = true;
    this.machineRoot.add(botM); this.machineRoot.add(innerM); this.machineRoot.add(ringM); this.machineRoot.add(topM); this.machineRoot.add(glintM);
    (this.capsules = this.capsules || []).push({ top: topM, bot: botM, ring: ringM, inner: innerM, glint: glintM, list: list, which: which, dia: dia, r: r });
  };

  // ------------------------------------------------------------ plush meshes
  ClawEngine.prototype._pillowGeo = function (bulge) {
    var g = new T.PlaneGeometry(1, 1, 10, 10);
    var p = g.attributes.position;
    for (var i = 0; i < p.count; i++) {
      var u = p.getX(i), v = p.getY(i);
      var f = Math.pow(Math.max(0, 1 - u * u * 1.0), 0.6) * Math.pow(Math.max(0, 1 - v * v * 1.0), 0.6);
      p.setZ(i, bulge * f);
    }
    g.computeVertexNormals();
    return g;
  };

  ClawEngine.prototype._getPlushTexture = function (item) {
    if (this._plushTex[item.src]) return this._plushTex[item.src];
    var t = new T.TextureLoader().load(item.src);
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    this._plushTex[item.src] = t;
    return t;
  };

  // 실제 두툼한 쿠션/봉제 인형: 앞면(인쇄) + 뒷면(원단 색) + 봉제 테두리(rim) + 접촉 그림자(AO)
  ClawEngine.prototype._makePlushGroup = function (item, size) {
    var grp = new T.Group();
    var tex = this._getPlushTexture(item);
    var tint = new T.Color(item.tint || '#9be7ff');
    var isFig = item.kind === 'figure';
    if (!this._pillowGeoCache) { this._pillowGeoCache = { front: this._pillowGeo(0.27), back: this._pillowGeo(-0.27), rim: this._pillowGeo(0.065) }; }
    if (!this._figGeoCache) { this._figGeoCache = { front: this._pillowGeo(0.075), back: this._pillowGeo(-0.075), rim: this._pillowGeo(0.02) }; }
    var gc = isFig ? this._figGeoCache : this._pillowGeoCache;
    var geoF = gc.front, geoB = gc.back, geoR = gc.rim;
    var frontMat, backMat, rimMat;
    if (isFig) {
      // 아트토이 피규어: 얇고 매끈한 광택 수지 느낌
      frontMat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.15, alphaTest: 0.42, roughness: 0.26, metalness: 0.16, envMapIntensity: 1.25, transparent: false, side: T.FrontSide });
      backMat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.09, alphaTest: 0.42, roughness: 0.32, metalness: 0.12, envMapIntensity: 1.0, color: new T.Color().copy(tint).lerp(new T.Color(0xffffff), 0.35), side: T.BackSide });
      rimMat = new T.MeshStandardMaterial({ map: tex, color: new T.Color().copy(tint).lerp(new T.Color(0xffffff), 0.25), roughness: 0.3, metalness: 0.18, alphaTest: 0.42, side: T.DoubleSide, envMapIntensity: 1.0 });
    } else {
      // 봉제인형: 폭신한 쿠션 앞면 인쇄 + 원단 뒷면 + 봉제 테두리
      frontMat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.085, alphaTest: 0.42, roughness: 0.92, metalness: 0.0, envMapIntensity: 0.42, transparent: false, side: T.FrontSide });
      backMat = new T.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.05, alphaTest: 0.42, roughness: 0.95, metalness: 0.0, envMapIntensity: 0.35, color: new T.Color().copy(tint).lerp(new T.Color(0xffffff), 0.2), side: T.BackSide });
      rimMat = new T.MeshStandardMaterial({ map: tex, color: new T.Color().copy(tint).multiplyScalar(0.62), roughness: 1.0, metalness: 0.0, alphaTest: 0.42, side: T.DoubleSide, envMapIntensity: 0.3 });
    }

    var front = new T.Mesh(geoF, frontMat); front.scale.set(size, size, size); grp.add(front);
    var back = new T.Mesh(geoB, backMat); back.scale.set(size, size, size); grp.add(back);
    var rim = new T.Mesh(geoR, rimMat); rim.scale.set(size * 1.06, size * 1.06, size); rim.position.z = -size * 0.002; grp.add(rim);
    var seam = null;
    // 접촉 그림자(AO) — 바닥에 깔리는 부드러운 검은 원
    var ao = new T.Mesh(new T.PlaneGeometry(size * 1.35, size * 1.1), new T.MeshBasicMaterial({ map: this.tex.blob, transparent: true, opacity: 0.5, depthWrite: false }));
    ao.rotation.x = -Math.PI / 2; ao.renderOrder = 1;
    return { group: grp, front: front, back: back, rim: rim, seam: seam, ao: ao, frontMat: frontMat, backMat: backMat, rimMat: rimMat };
  };

  // v1.3: 층별 누적 눌림 두께(인형 size 대비) — 2~4층 인형 산
  var LAYER_OFF = [0, 0.31, 0.58, 0.82];
  function layerOffset(layer) { return LAYER_OFF[Math.min(3, Math.max(0, layer | 0))]; }

  // ------------------------------------------------------------ field population
  ClawEngine.prototype._fieldSpots = function (size) {
    var f = this.def.field, ch = this.def.chute;
    var hx = Math.max(size * 0.3, f.x - size * 0.50);
    var z0 = f.z0 + size * 0.50, z1 = f.z1 - size * 0.50;
    var cols = Math.max(1, Math.round((hx * 2) / (size * 0.70)) + 1);
    var rows = Math.max(1, Math.round((z1 - z0) / (size * 0.70)) + 1);
    var spots = [];
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = cols > 1 ? lerp(-hx, hx, c / (cols - 1)) + ((r % 2) ? (c < cols - 1 ? size * 0.16 : -size * 0.16) : 0) : 0;
        var z = rows > 1 ? lerp(z0, z1, r / (rows - 1)) : (z0 + z1) / 2;
        x = clamp(x, -hx, hx);
        if (Math.hypot(x - ch.x, z - ch.z) < ch.r + size * 0.50) continue; // 투하구 위는 비움
        spots.push([x, z]);
      }
    }
    for (var i = spots.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = spots[i]; spots[i] = spots[j]; spots[j] = t; }
    return spots;
  };

  ClawEngine.prototype.setField = function (entries) {
    // entries: [{ item: registryItem, jackpot: boolean }]
    this._clearItems();
    var def = this.def; if (!def || def.type === 'gacha') return;
    var f = def.field, size = def.plushSize, self = this;
    var n = entries.length;
    var jpEntry = null, rest = [];
    entries.forEach(function (e) { if (e.jackpot) jpEntry = e; else rest.push(e); });
    var ch = def.chute;
    var created = [];
    var spots = this._fieldSpots(size);

    // 잭팟 인형: 중앙-앞쪽 황금 자리 (주변 바닥 인형과 함께 빽빽한 더미의 한 자리를 차지)
    if (jpEntry) {
      var jx = clamp((Math.random() - 0.5) * size * 0.5, -f.x + size, f.x - size);
      var jz = clamp(lerp(f.z0, f.z1, 0.45), f.z0 + size * 0.6, f.z1 - size * 0.6);
      if (Math.hypot(jx - ch.x, jz - ch.z) < ch.r + size * 0.6) { jx = clamp(-f.x + size * 0.7, -f.x + size * 0.5, f.x - size * 0.5); }
      var jit = this._createItem(jpEntry.item, { x: jx, z: jz, layer: 0, jackpot: true, size: size });
      created.push(jit); this.items.push(jit);
    }

    // 층 분배: 바닥층을 가능한 한 꽉 채우고(약 58%), 남은 인형을 1~3층에 겹겹이
    var rest0 = rest.length;
    var floorTake = spots.length > 0 ? Math.min(spots.length, Math.max(1, Math.round(rest0 * 0.58))) : rest0;
    if (rest0 - floorTake < 3 && rest0 > 4) floorTake = Math.max(1, rest0 - 3);
    var upperN = Math.max(1, rest0 - floorTake);
    var cumU = [0.42, 0.72, 1.01];
    var byLayer = [[], [], [], []];
    for (var q = 0; q < rest0; q++) {
      if (q < floorTake) { byLayer[0].push(rest[q]); continue; }
      var fr = (q - floorTake + 0.5) / upperN, L = 1;
      while (L < 3 && fr > cumU[L - 1]) L++;
      byLayer[L].push(rest[q]);
    }

    // 바닥층: 격자 자리에 듬뿍 (앞·뒤·옆 가득)
    byLayer[0].forEach(function (e, idx) {
      var sp = spots[idx % Math.max(1, spots.length)] || [0, (f.z0 + f.z1) / 2];
      var x = clamp(sp[0] + (Math.random() - 0.5) * size * 0.12, -f.x + size * 0.48, f.x - size * 0.48);
      var z = clamp(sp[1] + (Math.random() - 0.5) * size * 0.12, f.z0 + size * 0.48, f.z1 - size * 0.48);
      if (Math.hypot(x - ch.x, z - ch.z) < ch.r + size * 0.45) { x = clamp(x - (ch.x >= x ? -1 : 1) * (ch.r + size * 0.6), -f.x + size * 0.48, f.x - size * 0.48); }
      var it = self._createItem(e.item, { x: x, z: z, layer: 0, jackpot: false, size: size });
      created.push(it); self.items.push(it);
    });

    // 1~3층: 바로 아래 층 인형 위에 비스듬히 겹쳐 쌓기 (위층일수록 중앙 쪽 받침을 골라 산 모양)
    var zMid = (f.z0 + f.z1) / 2;
    for (var L = 1; L <= 3; L++) {
      var lower = created.filter(function (b) { return b.layer === L - 1; });
      if (!lower.length) lower = created.filter(function (b) { return b.layer < L; });
      if (!lower.length) lower = created;
      var upperList = byLayer[L];
      if (L >= 2 && upperList.length) {
        // 중앙에 가까운 받침 우선 (층마다 안쪽으로 좁혀지는 더미)
        lower = lower.slice().sort(function (a, b) { return (a.x * a.x + (a.z - zMid) * (a.z - zMid)) - (b.x * b.x + (b.z - zMid) * (b.z - zMid)); });
        lower = lower.slice(0, Math.max(upperList.length, Math.ceil(lower.length * 0.6)));
      }
      for (var q2 = lower.length - 1; q2 > 0; q2--) { var j2 = Math.floor(Math.random() * (q2 + 1)); var t2 = lower[q2]; lower[q2] = lower[j2]; lower[j2] = t2; }
      upperList.forEach(function (e, i) {
        var base = lower[i % lower.length];
        var placed = null;
        for (var attempt = 0; attempt < 8 && !placed; attempt++) {
          var ang = Math.random() * Math.PI * 2, rad = size * (0.10 + Math.random() * 0.26);
          var x2 = clamp(base.x + Math.cos(ang) * rad, -f.x + size * 0.48, f.x - size * 0.48);
          var z2 = clamp(base.z + Math.sin(ang) * rad * 0.8, f.z0 + size * 0.48, f.z1 - size * 0.48);
          if (Math.hypot(x2 - ch.x, z2 - ch.z) < ch.r + size * 0.50) continue;
          var clash = false;
          for (var k = 0; k < created.length; k++) {
            var o = created[k]; if (o.layer !== L) continue;
            if (Math.hypot(o.x - x2, o.z - z2) < size * 0.42) { clash = true; break; }
          }
          if (clash) continue;
          placed = [x2, z2];
        }
        if (!placed) placed = [base.x, base.z];
        var it2 = self._createItem(e.item, { x: placed[0], z: placed[1], layer: L, jackpot: false, size: size, restOn: base });
        created.push(it2); self.items.push(it2);
      });
    }
    if (this.jackpotItem) {
      this._applyItemTransform(this.jackpotItem);
      this._addJackpotRibbon(this.jackpotItem);
      this.jackpotCone.visible = true; this.jackpotRing.visible = true;
      this.refreshJackpotHighlight();
    }
    this._settle(0.016);
  };

  ClawEngine.prototype._clearItems = function () {
    var self = this;
    this.items.forEach(function (it) {
      if (it.group) { if (it.group.parent) it.group.parent.remove(it.group); self._disposeGroup(it.group); }
      if (it.ao && it.ao.parent) it.ao.parent.remove(it.ao);
    });
    this.items = []; this.jackpotItem = null;
    this.spawnQueue = [];
    if (this.jackpotCone) this.jackpotCone.visible = false;
    if (this.jackpotRing) this.jackpotRing.visible = false;
  };

  ClawEngine.prototype._createItem = function (itemDef, o) {
    var def = this.def;
    var size = o.size || def.plushSize;
    var pg = this._makePlushGroup(itemDef, size);
    var it = {
      id: itemDef.id, item: itemDef, group: pg.group, pg: pg, size: size,
      r: size * 0.42, weight: def.plushWeight, lift: size * 0.155,
      x: o.x, y: 0, z: o.z, vy: 0,
      layer: o.layer || 0, jackpot: !!o.jackpot, gone: false, attached: false,
      restOn: o.restOn || null, squash0: 0.18, squash: 0.18, squashV: 0,
      wobA: 0, wobV: 0, baseRotX: 0, baseRotY: 0, baseRotZ: 0,
      spin: 0, custom: !!itemDef.custom, isItem: true
    };
    // ==== 랜덤 3D 방향/자세 (v1.3: 옆모습 잘팔이처럼 보이지 않게 정면~살짝 비스듬한 자세 위주) ====
    var rY = Math.random();
    if (rY < 0.64) it.baseRotY = (Math.random() - 0.5) * 0.85;                     // 정면~비스듬
    else if (rY < 0.76) it.baseRotY = Math.PI + (Math.random() - 0.5) * 0.7;        // 뒤집힘/뒷면
    else it.baseRotY = (Math.random() < 0.5 ? 1 : -1) * (0.72 + Math.random() * 0.40); // 살짝 측면
    var layer = it.layer;
    if (layer === 0) {
      it.baseRotX = (Math.random() - 0.5) * 0.34;               // 서 있거나 살짝 기운 자세
      it.baseRotZ = (Math.random() - 0.5) * 0.44;
    } else if (layer === 1) {     // 아래 인형에 기대어 비스듬히
      it.baseRotX = (Math.random() < 0.5 ? 1 : -1) * (0.10 + Math.random() * 0.34);
      it.baseRotZ = (Math.random() - 0.5) * 0.62;
    } else if (layer === 2) {
      it.baseRotX = (Math.random() < 0.5 ? 1 : -1) * (0.16 + Math.random() * 0.36);
      it.baseRotZ = (Math.random() - 0.5) * 0.62;
    } else {                      // 맨 꼭대기
      it.baseRotX = (Math.random() < 0.5 ? 1 : -1) * (0.20 + Math.random() * 0.36);
      it.baseRotZ = (Math.random() - 0.5) * 0.58;
      it.baseRotY = (Math.random() - 0.5) * 1.4;
    }
    // 눌림(스쿼시) 기준값: 바닥·더미에 눌려 살짝 찌그러진 상태
    it.squash0 = layer === 0 ? 0.12 + Math.random() * 0.10 : layer === 1 ? 0.20 + Math.random() * 0.10 : layer === 2 ? 0.24 + Math.random() * 0.09 : 0.27 + Math.random() * 0.08;
    it.squash = it.squash0; it.squashV = 0;
    // 기울어진 만큼 바닥에 닿지 않게 중심 높이 보정
    it.lift = size * (0.155 + 0.24 * Math.sin(Math.min(1.2, Math.abs(it.baseRotX))) + 0.09 * Math.min(1, Math.abs(it.baseRotZ)));
    it.y = this.fieldFloorY + it.lift;
    if (o.restOn) it.y = Math.max(it.y, o.restOn.y + size * layerOffset(layer));
    this.machineRoot.add(pg.group);
    this.machineRoot.add(pg.ao);
    this._applyItemTransform(it);
    if (o.jackpot) this.jackpotItem = it;
    return it;
  };

  ClawEngine.prototype._applyItemTransform = function (it) {
    if (!it.group) return;
    var sq = it.squash;
    var s = it.size;
    var sx = 1 + 0.16 * sq, sy = 1 - 0.24 * sq, sz = 1 + 0.16 * sq;
    it.group.position.set(it.x, it.y, it.z);
    it.group.rotation.set(it.baseRotX + it.wobA * 0.8, it.baseRotY + it.spin, it.baseRotZ + it.wobA * 0.35);
    // 눌림 스케일은 로컬 축 기준 (그룹 스케일)
    it.group.scale.set(sx, sy, sz);
    if (it.pg && it.pg.ao) {
      var floorY = this.fieldFloorY + 0.004;
      var hAbove = Math.max(0, it.y - floorY - it.lift);
      it.pg.ao.position.set(it.x, floorY, it.z);
      var k = clamp(1 - hAbove / (s * 1.6), 0.35, 1);
      it.pg.ao.scale.set(k * (1 + 0.16 * sq), k * (1 + 0.16 * sq), 1);
      it.pg.ao.material.opacity = 0.5 * k;
    }
  };

  ClawEngine.prototype._settle = function (dt) {
    var floor = this.fieldFloorY;
    // 층 순서대로 지지 높이 계산 (2.5D 더미)
    var order = this.items.slice().sort(function (a, b) { return a.layer - b.layer; });
    for (var i = 0; i < order.length; i++) {
      var a = order[i]; if (a.gone || a.attached) continue;
      var restY = floor + a.lift;
      if (a.restOn && !a.restOn.gone && !a.restOn.attached) restY = Math.max(restY, a.restOn.y + a.size * layerOffset(a.layer));
      else if (a.layer > 0) {
        var best = null, bestD = 1e9;
        for (var j = 0; j < order.length; j++) {
          var b = order[j]; if (b === a || b.gone || b.attached || b.layer >= a.layer) continue;
          var d = Math.hypot(a.x - b.x, a.z - b.z);
          if (d < a.size * 1.05 && d < bestD) { bestD = d; best = b; }
        }
        if (best) { a.restOn = best; restY = Math.max(restY, best.y + a.size * layerOffset(a.layer)); }
      }
      a.y = restY; a.vy = 0;
    }
  };

  ClawEngine.prototype.setUpgrade = function (id) {
    var up = UPGRADES[id] || UPGRADES.base;
    this.upgradeId = up.id; this.upgradeDef = up;
    if (this.def && this.def.type !== 'gacha') this._buildClawArms(up);
  };

  ClawEngine.prototype.setAssist = function (on) { this.assist = !!on; };

  // 잭팟 표시 갱신
  ClawEngine.prototype._addJackpotRibbon = function (ji) {
    if (!ji || ji._ribbon) return;
    var g = new T.Group();
    var goldMat = new T.MeshStandardMaterial({ color: 0xffc93c, metalness: 1.0, roughness: 0.22, emissive: 0xffa000, emissiveIntensity: 0.35, envMapIntensity: 1.6 });
    var r1 = new T.Mesh(new T.TorusGeometry(ji.size * 0.40, ji.size * 0.055, 8, 24), goldMat); r1.rotation.x = 1.05; r1.rotation.z = 0.25;
    var r2 = new T.Mesh(new T.TorusGeometry(ji.size * 0.28, ji.size * 0.05, 8, 20), goldMat); r2.position.set(-ji.size * 0.30, -ji.size * 0.34, ji.size * 0.10); r2.rotation.x = 0.5; r2.rotation.z = -0.6;
    var bow = new T.Mesh(new T.SphereGeometry(ji.size * 0.12, 10, 8), goldMat); bow.position.set(0, ji.size * 0.40, ji.size * 0.12);
    g.add(r1); g.add(r2); g.add(bow);
    var aura = this._glowSprite(g, 0, 0, -ji.size * 0.12, ji.size * 0.95, 0xffcf3c, 0.55);
    g.userData.aura = aura;
    ji.group.add(g); ji._ribbon = g;
  };
  ClawEngine.prototype.refreshJackpotHighlight = function () {
    if (!this.jackpotItem || !this.def || this.def.type === 'gacha') return;
    var ji = this.jackpotItem;
    var s = ji.size;
    this.jackpotCone.position.set(ji.x, this.fieldFloorY + s * 0.55 + 0.28, ji.z);
    this.jackpotCone.scale.set(s / 0.155 * 0.9, 1.15, s / 0.155 * 0.9);
    this.jackpotRing.position.set(ji.x, this.fieldFloorY + 0.02, ji.z);
    this.jackpotRing.scale.set(s / 0.06, s / 0.06, 1);
    if (this.jackpotCone.material) this.jackpotCone.material.opacity = 0.06;
  };

  ClawEngine.prototype.addItem = function (itemDef, opts) {
    opts = opts || {};
    var def = this.def; if (!def || def.type === 'gacha') return null;
    var f = def.field, size = def.plushSize;
    var it = this._createItem(itemDef, { x: 0, z: 0, layer: opts.layer || 0, jackpot: !!opts.jackpot, size: size });
    // 빈 자리 찾기: 기존 아이템과 겹치지 않고 투하구와 먼 곳
    var best = null, bestScore = -1;
    for (var k = 0; k < 30; k++) {
      var x = (Math.random() * 2 - 1) * (f.x - size * 0.6), z = lerp(f.z0 + size * 0.6, f.z1 - size * 0.6, Math.random());
      var minD = 1e9;
      for (var j = 0; j < this.items.length; j++) { var b = this.items[j]; if (b.gone) continue; minD = Math.min(minD, Math.hypot(x - b.x, z - b.z)); }
      var chD = Math.hypot(x - def.chute.x, z - def.chute.z);
      var sc = Math.min(minD, 0.5) + (chD > def.chute.r + size * 0.5 ? 0.2 : -1);
      if (sc > bestScore) { bestScore = sc; best = [x, z]; }
    }
    it.x = clamp(best[0], -f.x + size * 0.5, f.x - size * 0.5);
    it.z = clamp(best[1], f.z0 + size * 0.5, f.z1 - size * 0.45);
    it.y = this.fieldFloorY + it.lift + 0.14;
    it.vy = 0; it.layer = 0; it.restOn = null;
    this.items.push(it);
    if (opts.jackpot) { this.jackpotItem = it; this._addJackpotRibbon(it); this.jackpotCone.visible = true; this.jackpotRing.visible = true; this.refreshJackpotHighlight(); }
    return it;
  };

  // ------------------------------------------------------------ camera views
  ClawEngine.prototype._views = function () {
    var def = this.def; if (!def) return [];
    var c = def.cam; var dist = Math.hypot(c.pos[0] - c.look[0], c.pos[1] - c.look[1], c.pos[2] - c.look[2]);
    var lx = c.look[0], ly = c.look[1], lz = c.look[2];
    return [
      { name: 'front', pos: c.pos.slice(), look: c.look.slice() },
      { name: 'top', pos: [lx + 0.02, ly + dist * 0.80, lz + dist * 0.56], look: [lx, ly - 0.03, lz + def.d * 0.02] },
      { name: 'side', pos: [lx + dist * 0.78, ly + dist * 0.28, lz + dist * 0.62], look: [lx, ly, lz] }
    ];
  };

  ClawEngine.prototype._setCamera = function (cam, immediate) {
    this.camera.fov = cam.fov; this.camera.updateProjectionMatrix();
    if (immediate) {
      this.camera.position.set(cam.pos[0], cam.pos[1], cam.pos[2]);
      this.lookTarget = new T.Vector3(cam.look[0], cam.look[1], cam.look[2]);
      this.camera.lookAt(this.lookTarget);
      this.camTween = null;
      return;
    }
    this._camTweenTo(cam.pos, cam.look, 0.55);
  };

  ClawEngine.prototype._camTweenTo = function (pos, look, dur) {
    this.camTween = {
      t: 0, dur: dur || 0.5,
      p0: this.camera.position.clone(), p1: new T.Vector3(pos[0], pos[1], pos[2]),
      l0: this.lookTarget ? this.lookTarget.clone() : new T.Vector3(look[0], look[1], look[2]),
      l1: new T.Vector3(look[0], look[1], look[2])
    };
  };

  ClawEngine.prototype.setView = function (name) {
    var vs = this._views(); var i = 0;
    for (var k = 0; k < vs.length; k++) if (vs[k].name === name) i = k;
    this.viewIdx = i; var v = vs[i];
    this._camTweenTo(v.pos, v.look, 0.5);
    return v.name;
  };
  ClawEngine.prototype.cycleView = function () {
    var vs = this._views(); this.viewIdx = (this.viewIdx + 1) % vs.length;
    var v = vs[this.viewIdx]; this._camTweenTo(v.pos, v.look, 0.5); return v.name;
  };

  // ------------------------------------------------------------ tween helper
  ClawEngine.prototype._tween = function (dur, fn, ease) {
    var self = this;
    return new Promise(function (res) { self._tw.push({ t: 0, dur: dur, fn: fn, res: res, ease: ease || easeInOut }); });
  };
  ClawEngine.prototype._wait = function (dur) { return this._tween(dur, function () {}); };

  // ------------------------------------------------------------ crane play
  ClawEngine.prototype.setStick = function (x, y) {
    if (!this.crane) return;
    this.crane.stick.x = clamp(x, -1, 1); this.crane.stick.y = clamp(y, -1, 1);
  };

  ClawEngine.prototype.craneBounds = function () {
    var def = this.def, f = def.field, m = 0.055 + def.plushSize * 0.1;
    return { xmin: -f.x + m, xmax: f.x - m, zmin: f.z0 + m, zmax: f.z1 - m };
  };

  ClawEngine.prototype.isCraneIdle = function () { return this.crane && this.crane.state === 'idle'; };

  // v1.1: 3D 실제 좌표(clawX, clawZ, clawY) 기반 집게 판정 + 상층 우선
  ClawEngine.prototype._topContactAt = function (gx, gz) {
    var def = this.def; if (!def || !this.items) return null;
    var best = null, bestTop = -1, bestD = 0, bestReach = 0;
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i]; if (it.gone || it.attached) continue;
      var d = Math.hypot(it.x - gx, it.z - gz);
      var reach = it.r * 1.15 + def.clawReach * 0.55;
      if (d > reach) continue;
      var top = it.y + it.size * 0.30;
      if (top > bestTop) { bestTop = top; best = it; bestD = d; bestReach = reach; }
    }
    if (!best) return null;
    var padY = best.y - best.size * 0.06;
    return { item: best, topY: bestTop, padY: padY, gy: padY + (this.clawLen || 0.17) * 0.86, dist: bestD, reach: bestReach };
  };

  ClawEngine.prototype._computeGrab = function () {
    var up = this.upgradeDef || UPGRADES.base, c = this.crane, def = this.def;
    var padY = this._clawPadY();
    var L = this.clawLen || 0.17;
    var best = null, bestGrip = -99, bestContact = 0, bestV = 0;
    var friction = up.friction * (this.assist ? 1.2 : 1);
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i]; if (it.gone || it.attached) continue;
      var d = Math.hypot(it.x - c.gx, it.z - c.gz);
      var reach = it.r * 1.15 + def.clawReach * (up.wide > 1 ? 1.15 : 0.95);
      var d2 = Math.max(0, d - (up.pull || 0));
      var hContact = Math.min(1, clamp(1 - d2 / reach, 0, 1) * (up.contactMul || 1));
      if (hContact <= 0) continue;
      // 인형이 집게 허브보다 위에 있으면 못 잡는다 (위층은 하강 중 먼저 접촉함)
      if (it.y - it.size * 0.12 > c.gy + it.size * 0.10) continue;
      // 수직 접촉: 집게 패드(padY)가 인형 몸통 안에 들어와 있는지
      var targetY = it.y - it.size * 0.05;
      var vDist = Math.abs(targetY - padY);
      var vReach = L * 0.86 + it.size * 0.34;
      if (vDist > vReach) continue;
      var vContact = clamp(1 - vDist / vReach, 0, 1);
      var weight = it.weight * (up.weightMul || 1);
      var layerBias = 1 + Math.min(3, it.layer || 0) * 0.05; // 2·3·4층 위쪽 인형 우선
      var grip = hContact * (0.50 + 0.50 * vContact) * friction * layerBias - weight * 0.10;
      if (grip > bestGrip) { bestGrip = grip; best = it; bestContact = hContact; bestV = vContact; }
    }
    var HOLD = 0.30, SLIP = 0.235;
    var res = { item: best, grip: bestGrip, contact: bestContact, vContact: bestV, hold: false, slip: false };
    if (best && bestGrip >= HOLD) res.hold = true;
    else if (best && bestGrip >= SLIP) { res.hold = true; res.slip = true; }
    return res;
  };

  // 빈 공간으로 내리면 옆 인형을 툭 침 (약한 넉백 + 위층 인형은 떨어짐)
  ClawEngine.prototype._nudgeNearby = function (gx, gz, padY) {
    var def = this.def, best = null, bestD = 1e9;
    for (var i = 0; i < this.items.length; i++) {
      var it = this.items[i]; if (it.gone || it.attached) continue;
      var d = Math.hypot(it.x - gx, it.z - gz);
      var range = it.r * 1.15 + def.clawReach + it.size * 0.42;
      if (d > range) continue;
      if (Math.abs(it.y - padY) > (this.clawLen || 0.17) * 1.5 + it.size * 0.5) continue;
      if (d < bestD) { bestD = d; best = it; }
    }
    if (!best) return null;
    var dx = best.x - gx, dz = best.z - gz, dd = Math.hypot(dx, dz) || 1;
    var push = best.size * 0.16;
    best.x = clamp(best.x + dx / dd * push, -def.field.x + 0.02, def.field.x - 0.02);
    best.z = clamp(best.z + dz / dd * push, def.field.z0 + 0.02, def.field.z1 - 0.02);
    best.wobV += 5.5; best.squashV += 1.6;
    var knocked = false;
    if ((best.layer || 0) > 0) { best.layer = 0; best.restOn = null; best.vy = 0.2; knocked = true; }
    return { id: best.id, knocked: knocked };
  };

  ClawEngine.prototype.requestStopGrab = function () {
    var c = this.crane;
    if (c && c.state === 'descend') { c.stopRequested = true; return true; }
    return false;
  };

  ClawEngine.prototype._attach = function (it, c) {
    it.attached = true; it.vx = 0; it.vy = 0;
    it.offX = it.x - c.gx; it.offZ = it.z - c.gz;
    // 꽉 조일 때 솜 눌림 스쿼시 스프링
    it.squash0 = 0.56; it.squashV = 4.0; it.wobV = 3.0;
  };
  ClawEngine.prototype._detach = function (it, c) {
    it.attached = false;
    it.vy = 0; it.wobV = -3.5; it.squash0 = 0.18; it.squashV = 2.4;
  };

  ClawEngine.prototype._clawPadY = function () { return this.crane.gy - (this.clawLen || 0.17) * 0.86; };

  ClawEngine.prototype._updateAttachedItem = function (dt, c) {
    var it = c.attached; if (!it) return;
    it.x = clamp(c.gx + (it.offX || 0) * 0.35, -this.def.field.x + 0.01, this.def.field.x - 0.01);
    it.z = clamp(c.gz + (it.offZ || 0) * 0.35, this.def.field.z0 + 0.01, this.def.field.z1 - 0.01);
    it.y = this._clawPadY() - it.lift * 0.2;
  };

  ClawEngine.prototype._springItem = function (it, dt) {
    // 스쿼시 스프링: 눌림 기준값(squash0) 둘레로 감쇠 진동 — 잡으면 꽉 눌렸다가 튕겨 오름
    var k = 170, damp = 10;
    it.squashV += (-k * (it.squash - it.squash0) - damp * it.squashV) * dt;
    it.squash += it.squashV * dt;
    it.squash = clamp(it.squash, -0.25, 0.95);
    it.wobV += (-k * 0.7 * it.wobA - damp * it.wobV) * dt;
    it.wobA += it.wobV * dt;
  };

  ClawEngine.prototype.playCrane = async function () {
    var c = this.crane, def = this.def, self = this;
    if (!c || c.state !== 'idle') return null;
    this.state = 'play';
    c.state = 'descend'; c.stopRequested = false; c.vel.x = 0; c.vel.z = 0;
    window.ClawSfx && ClawSfx.motor(0.6);
    // v1.1 수동 하강: _updateCrane 이 천천히 내리고(기존 대비 약 2배 느리게),
    // 내려가는 중 조이스틱 미세 보정 + STOP 버튼(정지·집기) 허용. 끝까지 내려가면 파일/바닥에서 자동 정지.
    await new Promise(function (res) { self._descendResolve = res; });
    if (self.crane !== c) return null; // 기계 전환 등으로 중단됨
    var yGrab = c.gy;
    c.state = 'close';
    var o0 = c.open;
    await this._tween(0.32, function (k) { c.open = o0 * (1 - k); });
    var res = this._computeGrab();
    var out = { itemId: res.item ? res.item.id : null, grip: res.grip, contact: res.contact, vContact: res.vContact, hold: res.hold, slip: res.slip, item: null, grabY: yGrab, targetLayer: res.item ? (res.item.layer || 0) : null, tailLayer: res.item ? (res.item.layer || 0) : null };
    window.ClawSfx && ClawSfx.grab();
    if (res.hold && res.item) {
      this._attach(res.item, c); c.attached = res.item;
      var slipped = false;
      c.state = 'lift';
      await this._tween(def.lift, function (k) {
        c.gy = lerp(yGrab, def.clawRestY, k);
        if (res.slip && !slipped && k > 0.45) {
          slipped = true; self._detach(res.item, c); c.attached = null; out.slipped = true;
          window.ClawSfx && ClawSfx.fail();
        }
      });
      c.gy = def.clawRestY;
      if (slipped) {
        out.hold = false; out.slip = true;
      } else if (c.attached) {
        // 투하구로 이동
        c.state = 'carry';
        window.ClawSfx && ClawSfx.motor(0.5);
        var gx0 = c.gx, gz0 = c.gz, ch = def.chute;
        var distMove = Math.hypot(ch.x - gx0, ch.z - gz0);
        var dur = clamp(distMove / def.speed, def.carry * 0.5, def.carry * 1.6);
        await this._tween(dur, function (k) { c.gx = lerp(gx0, ch.x, k); c.gz = lerp(gz0, ch.z, k); c.gy = def.clawRestY; c.open = lerp(0, 0.05, k); });
        c.open = 0.05;
        // 개방 → 낙하
        c.state = 'release';
        var oo = c.open;
        await this._tween(0.22, function (k) { c.open = oo + (1 - oo) * k; });
        var it = c.attached; c.attached = null;
        window.ClawSfx && ClawSfx.pop();
        await this._dropItem(it);
        c.state = 'return';
        var rx = c.gx, rz = c.gz;
        var home = this._homePos();
        await this._tween(0.45, function (k) { c.gx = lerp(rx, home.x, k); c.gz = lerp(rz, home.z, k); c.open = lerp(1, 1, k); });
        c.state = 'idle'; this.state = 'idle';
        out.item = it; out.success = true;
        // 복귀 후 다시 열림
        c.open = 1;
        return out;
      }
      // 실패 시 복귀
      c.state = 'return';
      var rx2 = c.gx, rz2 = c.gz, home2 = this._homePos();
      await this._tween(0.4, function (k) { c.gx = lerp(rx2, home2.x, k); c.gz = lerp(rz2, home2.z, k); });
      c.state = 'idle'; this.state = 'idle'; c.open = 1;
      return out;
    }
    // 잡지 못함 → 옆 인형을 툭 침 (빈 공간 낙하의 물리 손맛)
    var nudged = this._nudgeNearby(c.gx, c.gz, this._clawPadY());
    if (nudged) out.nudged = nudged;
    window.ClawSfx && ClawSfx.fail();
    c.state = 'lift';
    await this._tween(def.lift * 0.8, function (k) { c.gy = lerp(yGrab, def.clawRestY, k); });
    var ox = c.open; await this._tween(0.2, function (k) { c.open = ox + (1 - ox) * k; });
    c.state = 'return';
    var rx3 = c.gx, rz3 = c.gz, home3 = this._homePos();
    await this._tween(0.35, function (k) { c.gx = lerp(rx3, home3.x, k); c.gz = lerp(rz3, home3.z, k); });
    c.state = 'idle'; this.state = 'idle';
    return out;
  };

  ClawEngine.prototype._homePos = function () { var def = this.def; return { x: -def.field.x * 0.45, z: lerp(def.field.z0, def.field.z1, 0.35) }; };

  ClawEngine.prototype._dropItem = function (it) {
    var self = this;
    if (!it) return Promise.resolve();
    it.gone = true; it.attached = false;
    var def = this.def, ch = def.chute;
    var y0 = it.y;
    var targetY = this.fieldFloorY - it.size * 0.9;
    window.ClawSfx && ClawSfx.coin();
    // 투하구 플랩 열림
    this._flapPulse = 1;
    return this._tween(0.42, function (k) {
      it.y = lerp(y0, targetY, k * k);
      it.x = lerp(it.x, ch.x, k); it.z = lerp(it.z, ch.z, k);
      var sc = 1 - 0.45 * k;
      it.group.scale.set(sc, sc, sc);
    }).then(function () {
      it.group.visible = false; if (it.pg.ao) it.pg.ao.visible = false;
    });
  };

  // 오토 피버/오토 그랩: 집게가 지정 인형을 빠르게 자동으로 뽑는다
  ClawEngine.prototype.autoCraneStep = async function (itemId) {
    var c = this.crane, def = this.def, self = this;
    if (!c) return null;
    // 진행 중이면 정리
    if (c.attached) { this._detach(c.attached, c); c.attached = null; }
    var it = null;
    if (itemId) { for (var i = 0; i < this.items.length; i++) if (this.items[i].id === itemId && !this.items[i].gone && !this.items[i].attached) it = this.items[i]; }
    if (!it) { for (var j = 0; j < this.items.length; j++) if (!this.items[j].gone && !this.items[j].attached) { it = this.items[j]; break; } }
    if (!it) return null;
    var home = { x: c.gx, z: c.gz };
    var y0 = c.gy;
    var descendDur = Math.max(0.14, def.descend * 0.34);
    var liftDur = Math.max(0.14, def.lift * 0.34);
    await this._tween(0.16, function (k) { c.gx = lerp(home.x, it.x, k); c.gz = lerp(home.z, it.z, k); });
    await this._tween(descendDur, function (k) { c.gy = lerp(y0, def.grabY, k); c.open = 1 - k * 0.9; });
    c.open = 0.05;
    this._attach(it, c); c.attached = it; c.gy = def.grabY;
    window.ClawSfx && ClawSfx.grab();
    await this._tween(liftDur, function (k) { c.gy = lerp(def.grabY, def.clawRestY, k); });
    var ch = def.chute;
    var gx0 = c.gx, gz0 = c.gz;
    await this._tween(0.16, function (k) { c.gx = lerp(gx0, ch.x, k); c.gz = lerp(gz0, ch.z, k); c.open = 0.05 + k * 0.95; });
    var held = c.attached; c.attached = null;
    await this._dropItem(held);
    window.ClawSfx && ClawSfx.pop();
    this.flash = Math.max(this.flash, 0.5);
    if (this.onItemDropped) this.onItemDropped(held);
    return held;
  };

  // ------------------------------------------------------------ gacha
  ClawEngine.prototype.dragCrank = function (deltaDeg) {
    var g = this.gacha; if (!g || g.busy) return false;
    if (!this._crankStart) this._crankStart = g.crankRot;
    g.crankRot += deltaDeg; g.accum += Math.abs(deltaDeg);
    if (this.crankArm) this.crankArm.rotation.z = -g.crankRot * DEG;
    return g.accum >= 300;
  };
  ClawEngine.prototype.crankProgress = function () { return this.gacha ? clamp(this.gacha.accum / 300, 0, 1) : 0; };
  ClawEngine.prototype.consumeCrank = function () { if (this.gacha) { this.gacha.accum = 0; this._crankStart = null; } };

  ClawEngine.prototype.spinCrank = async function (turns, dur) {
    var g = this.gacha, self = this;
    if (!g) return;
    g.busy = true;
    var r0 = g.crankRot, add = 360 * (turns || 1);
    var d = dur || 0.7;
    var ticks = 0;
    await this._tween(d, function (k) {
      var rot = r0 + add * (0.5 - 0.5 * Math.cos(Math.PI * k));
      g.crankRot = rot;
      if (self.crankArm) self.crankArm.rotation.z = -rot * DEG;
      if (Math.floor(k * 12) > ticks) { ticks = Math.floor(k * 12); window.ClawSfx && ClawSfx.tick(); }
    }, function (k) { return k; });
    g.busy = false;
    g.accum = 0;
  };

  // 캡슐 낙하: 탱크 → 배출구 → 수령 컵 (2회 바운스)
  ClawEngine.prototype.dropCapsule = async function (rarity) {
    var def = this.def, self = this;
    var dia = 0.074;
    var cap = this._makeUnboxCapsule(dia, rarity, null);
    var start = { x: (Math.random() - 0.5) * 0.06, y: 0.52, z: 0.05 };
    cap.group.position.set(start.x, start.y, start.z);
    cap.group.visible = false;
    this.machineRoot.add(cap.group);
    var cupPos = { x: 0, y: 0.115, z: def.d / 2 + 0.06 };
    var wait = 0.25;
    await this._wait(wait);
    cap.group.visible = true;
    // 낙하 경로
    await this._tween(0.34, function (k) {
      cap.group.position.y = lerp(start.y, cupPos.y, k * k);
      cap.group.position.z = lerp(start.z, cupPos.z, k);
      cap.group.rotation.x += 0.1;
    }, function (k) { return k; });
    // 바운스 2회
    await this._tween(0.16, function (k) { cap.group.position.y = cupPos.y + Math.sin(k * Math.PI) * 0.05; }, function (k) { return k; });
    window.ClawSfx && ClawSfx.tick();
    await this._tween(0.12, function (k) { cap.group.position.y = cupPos.y + Math.sin(k * Math.PI) * 0.02; }, function (k) { return k; });
    cap.group.position.y = cupPos.y;
    this._fallCapsule = cap;
    window.ClawSfx && ClawSfx.pop(); window.ClawSfx && ClawSfx.vibrate && ClawSfx.vibrate(8);
    if (this.gachaShutter) this._shutterPulse = 1;
    return cap;
  };

  ClawEngine.prototype._makeUnboxCapsule = function (dia, rarity, itemDef) {
    var M = this.mats, r = dia / 2;
    var group = new T.Group();
    var topG = new T.Mesh(new T.SphereGeometry(r, 36, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.capTop);
    var botMat = new T.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.18, metalness: 0, clearcoat: 1.0, clearcoatRoughness: 0.05, ior: 1.45, envMapIntensity: 1.6, transparent: false, depthWrite: true });
    var botG = new T.Mesh(new T.SphereGeometry(r, 36, 20, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), botMat);
    var ringMat = new T.MeshStandardMaterial({ color: rarity === 'jackpot' ? 0xffd45a : 0xf6f8ff, metalness: 0.35, roughness: 0.22, envMapIntensity: 1.5 });
    var ring1 = new T.Mesh(new T.TorusGeometry(r * 0.995, r * 0.075, 10, 36), ringMat); ring1.rotation.x = Math.PI / 2; ring1.position.y = r * 0.02;
    var ring2 = new T.Mesh(new T.TorusGeometry(r * 0.97, r * 0.055, 10, 36), ringMat.clone()); ring2.rotation.x = Math.PI / 2; ring2.position.y = -r * 0.055;
    var innerBall = new T.Mesh(new T.SphereGeometry(r * 0.5, 20, 12), new T.MeshStandardMaterial({ color: 0xfffaf0, roughness: 0.75, metalness: 0, emissive: 0xffffff, emissiveIntensity: 0.12 }));
    var col = new T.Color(CAPSULE_COLORS[Math.floor(Math.random() * CAPSULE_COLORS.length)]);
    if (rarity === 'jackpot') col.setHex(0xffc93c);
    else if (rarity === 'sr') col.setHex(0xc9a2ff);
    else if (rarity === 'rare') col.setHex(0x7fd0ff);
    else col.offsetHSL(0, 0.18, -0.04);
    botMat.color.copy(col);
    ringMat.color.copy(col).lerp(new T.Color(0xffffff), 0.55);
    if (rarity === 'jackpot') { botMat.emissive = new T.Color(0x7a4a00); botMat.emissiveIntensity = 0.35; }
    var topG2 = new T.Group(); topG2.add(topG); topG2.add(ring1);
    var botG2 = new T.Group(); botG2.add(botG); botG2.add(ring2); botG2.add(innerBall);
    group.add(topG2); group.add(botG2);
    // 투명 돔 스페큘러 하이라이트
    var hl = this._glowSprite(topG2, r * 0.34, r * 0.52, r * 0.62, r * 0.42, 0xffffff, 0.85);

    // 내부 인형
    var inner = null;
    if (itemDef) {
      var pg = this._makePlushGroup(itemDef, dia * 1.12);
      pg.group.position.set(0, 0, 0);
      pg.group.scale.set(0.001, 0.001, 0.001);
      pg.frontMat.alphaTest = 0.42;
      // 내부에서는 양면이 보이도록 back 제거하지 않고 그대로
      inner = pg; group.add(pg.group);
    }
    return { group: group, top: topG2, bot: botG2, ringMat: ringMat, botMat: botMat, inner: inner, dia: dia, rarity: rarity };
  };

  // 언박싱: 캡슐이 카메라 앞으로 떠오르며 "탁!" 하고 열리고 인형이 포프!
  ClawEngine.prototype.unbox = async function (rarity, itemDef) {
    var self = this;
    var cap = this._fallCapsule;
    if (!cap) return;
    this.gacha.busy = true;
    // 캡슐 안에 들어 있는 인형 (낙하 캡슐에는 아직 없음 → 여기서 생성)
    if (!cap.inner && itemDef) {
      var pgIn = this._makePlushGroup(itemDef, cap.dia * 1.12);
      pgIn.group.scale.set(0.001, 0.001, 0.001);
      pgIn.group.visible = false;
      cap.group.add(pgIn.group);
      cap.group.rotation.z = Math.PI; // 인형이 뒤집혀 들어 있음
      cap.group.rotation.z = 0;
      cap.inner = pgIn;
    }
    // 카메라 앞 focus 위치 계산
    var fwd = new T.Vector3(); this.camera.getWorldDirection(fwd);
    var focus = this.camera.position.clone().add(fwd.multiplyScalar(1.25));
    var fwd2 = new T.Vector3(); this.camera.getWorldDirection(fwd2); focus.addScaledVector(fwd2, 0);
    var startPos = cap.group.position.clone();
    var targetScale = 1.7;
    // 0.3s: 포커스로 상승
    await this._tween(0.32, function (k) {
      cap.group.position.lerpVectors(startPos, focus, k);
      cap.group.position.y += Math.sin(k * Math.PI) * 0.04;
      var sc = lerp(1, targetScale, k);
      cap.group.scale.set(sc, sc, sc);
      cap.group.rotation.z = Math.sin(k * 6) * 0.12;
    });
    // 두드리기 (좌우 흔들) + 금 가기
    await this._tween(0.22, function (k) { cap.group.rotation.z = Math.sin(k * Math.PI * 4) * 0.18; }, function (k) { return k; });
    window.ClawSfx && ClawSfx.vibrate && ClawSfx.vibrate(10);
    await this._tween(0.12, function (k) { cap.group.rotation.z = 0; });
    // "탁!" — 두 반구 분리
    window.ClawSfx && ClawSfx.pop(); window.ClawSfx && ClawSfx.vibrate && ClawSfx.vibrate(25);
    this.flash = Math.max(this.flash, 0.4);
    var r = cap.dia / 2;
    await this._tween(0.3, function (k) {
      var e = easeOut(k);
      cap.top.position.set(e * r * 1.5, e * r * 4.6, e * r * 1.0);
      cap.top.rotation.set(e * 1.8, e * 0.4, -e * 2.4);
      cap.bot.position.set(-e * r * 0.8, -e * r * 2.6, e * r * 0.4);
      cap.bot.rotation.set(e * 0.6, 0, e * 0.9);
      if (cap.ringMat) cap.ringMat.opacity = 1;
    });
    cap.top.visible = false; cap.bot.visible = false;
    // 인형 포프 + 희귀도 아우라
    if (cap.inner) {
      cap.inner.group.visible = true;
      var aura = this._glowSprite(cap.group, 0, 0, -0.02, cap.dia * 1.5, RARITY_HEX[rarity] || 0xffffff, 0.0);
      aura.material.depthTest = false; aura.renderOrder = 5;
      await this._tween(0.42, function (k) {
        var s = easeOut(k);
        var over = 1 + 0.18 * Math.sin(k * Math.PI);
        var base = (cap.dia * 1.12) / cap.dia;
        cap.inner.group.scale.setScalar(Math.max(0.001, (0.4 + 0.6 * s) * over));
        cap.inner.group.scale.multiplyScalar(1 / targetScale * targetScale * 1.0);
        aura.material.opacity = 0.85 * s;
      }, function (k) { return k; });
      // 실제 인형 크기(로컬)는 dia*1.12 로 이미 만들어짐 → 그룹 스케일 1
      var baseS = 1;
      cap.inner.group.scale.set(baseS, baseS, baseS);
      aura.material.opacity = 0.85;
      // 통통 튀는 마무리
      await this._tween(0.25, function (k) { cap.inner.group.scale.setScalar(baseS * (1 + 0.08 * Math.sin(k * Math.PI))); }, function (k) { return k; });
      cap.inner.group.scale.setScalar(baseS);
      cap.aura = aura;
    }
    this.gacha.busy = false;
  };

  ClawEngine.prototype.closeUnbox = function () {
    var cap = this._fallCapsule;
    if (cap) {
      if (cap.group.parent) cap.group.parent.remove(cap.group);
      this._disposeGroup(cap.group);
      this._fallCapsule = null;
    }
    this.gacha.busy = false;
  };

  // ------------------------------------------------------------ state / fx
  ClawEngine.prototype.setFever = function (on) {
    this.state = on ? 'fever' : 'idle';
    this.feverTarget = on ? 1 : 0;
    if (on) { this.flash = Math.max(this.flash, 1.0); }
  };
  ClawEngine.prototype.pulse = function (kind) {
    if (kind === 'win') this.flash = Math.max(this.flash, 0.8);
    else if (kind === 'near') this.flash = Math.max(this.flash, 0.5);
    else if (kind === 'jackpot') this.flash = 1.5;
  };

  // ------------------------------------------------------------ update loop
  ClawEngine.prototype._loop = function (now) {
    requestAnimationFrame(this._loop);
    var t = now ? now / 1000 : performance.now() / 1000;
    var dt = Math.min(0.05, t - this.lastT || 0.016);
    this.lastT = t;
    if (dt <= 0) dt = 0.016;
    if (this.suspended) return; // v1.2: 캡슐 3D 언박싱 오버레이가 떠 있는 동안 메인 씬 렌더 일시 정지(GPU 절약)
    if (this.paused) { this.renderer.render(this.scene, this.camera); return; }
    this.slow += (this.slowTarget - this.slow) * Math.min(1, dt * 6);
    var sdt = dt * this.slow;
    this.time += sdt;
    var time = this.time;

    // 트윈 업데이트
    if (this._tw.length) {
      var list = this._tw.slice();
      for (var i = 0; i < list.length; i++) {
        var w = list[i];
        w.t += sdt;
        var k = Math.min(1, w.t / w.dur);
        try { w.fn(w.ease(k), k); } catch (e) { console.error(e); }
        if (k >= 1) { var idx = this._tw.indexOf(w); if (idx >= 0) this._tw.splice(idx, 1); w.res(); }
      }
    }

    // 카메라 트윈
    if (this.camTween) {
      var ct = this.camTween; ct.t += dt; var ck = Math.min(1, ct.t / ct.dur); var ce = easeInOut(ck);
      this.camera.position.lerpVectors(ct.p0, ct.p1, ce);
      if (this.lookTarget) this.lookTarget.lerpVectors(ct.l0, ct.l1, ce);
      this.camera.lookAt(this.lookTarget);
      if (ck >= 1) this.camTween = null;
    }

    // 피버/플래시
    this.fever += (this.feverTarget - this.fever) * Math.min(1, dt * 4);
    this.flash = Math.max(0, this.flash - dt * 2.2);
    this.slowTarget += (1 - this.slowTarget) * Math.min(1, dt * 1.5);

    // 크레인 이동 + 물리
    if (this.def && this.def.type !== 'gacha') this._updateCrane(sdt, time);
    if (this.def && this.def.type === 'gacha') this._updateGacha(sdt, time);
    this._updateNeon(time, dt);
    this._updateFloorDecal(time);
    this._updateSprites(time);

    this.renderer.render(this.scene, this.camera);
  };

  ClawEngine.prototype._updateCrane = function (dt, time) {
    var c = this.crane, def = this.def; if (!c) return;
    var st = c.stick;
    if (c.state === 'idle' || c.state === 'descend') {
      // v1.1: 묵직한 모터 느낌 — 부드러운 가감속 + 비선형(작게 기울이면 아주 천천히) 정밀 조작
      var tx = st.x ? Math.sign(st.x) * Math.pow(Math.abs(st.x), 1.7) * def.speed : 0;
      var tz = st.y ? -Math.sign(st.y) * Math.pow(Math.abs(st.y), 1.7) * def.speed : 0;
      if (c.state === 'descend') { tx *= 0.34; tz *= 0.34; } // 하강 중에도 소폭 미세 보정 가능
      var acc = Math.min(1, dt * 7.5);
      c.vel.x += (tx - c.vel.x) * acc; c.vel.z += (tz - c.vel.z) * acc;
      if (Math.abs(c.vel.x) > 0.00015 || Math.abs(c.vel.z) > 0.00015) {
        var b = this.craneBounds();
        c.gx = clamp(c.gx + c.vel.x * dt, b.xmin, b.xmax);
        c.gz = clamp(c.gz + c.vel.z * dt, b.zmin, b.zmax);
      }
    } else { c.vel.x = 0; c.vel.z = 0; }
    // v1.1 수동 하강: 기존 대비 약 2배 느리게 — 상층 인형/바닥 접촉 높이에서 자동 정지, STOP 시 그 자리에서 정지
    if (c.state === 'descend') {
      var dropSpeed = (def.clawRestY - def.grabY) / Math.max(0.1, def.descend);
      var tcD = this._topContactAt(c.gx, c.gz);
      var targetY = def.grabY;
      if (tcD) targetY = Math.max(def.grabY, tcD.gy);
      if (!c.stopRequested) c.gy -= dropSpeed * dt;
      if (c.stopRequested || c.gy <= targetY) {
        c.gy = Math.max(c.stopRequested ? c.gy : Math.max(c.gy, targetY), def.grabY);
        c.stopRequested = false;
        c.state = 'descend-done';
        if (this._descendResolve) { var dr = this._descendResolve; this._descendResolve = null; dr(); }
      }
    }
    // 조이스틱 볼 시각 기울기
    if (this.joyBall) {
      var tx = c.stick.x * 0.024, tz = -c.stick.y * 0.024;
      this.joyBall.position.x = lerp(this.joyBall.position.x, - (this.joyStickBaseX || 0) + tx, 0.3);
    }
    // 갠트리 메시 반영
    if (this.bridge) this.bridge.position.x = c.gx;
    if (this.trolley) this.trolley.position.z = c.gz;
    if (this.clawGroup) {
      this.clawGroup.position.set(c.gx, c.gy, c.gz);
      // 열림 정도 → 손가락 각도
      if (this.clawFingers) {
        for (var i = 0; i < this.clawFingers.length; i++) {
          var f = this.clawFingers[i];
          var openA = c.open * 0.62;
          f.arm.rotation.z = 0; f.pivot.rotation.x = 0;
          f.arm.rotation.y = 0;
          // 손가락을 바깥으로 벌리기: 로컬 z 회전
          f.pivot.children[0].rotation.z = openA;
        }
      }
    }
    if (this.cable) { var ch = def.clawRestY - c.gy; this.cable.position.y = def.railY - 0.03 - Math.max(0, -ch) * 0.5; this.cable.scale.y = 1 + Math.max(0, (def.clawRestY - c.gy)) * 6; }

    // 집게에 매달린 인형
    if (c.attached) this._updateAttachedItem(dt, c);

    // 상품 물리 & 스프링
    for (var k = 0; k < this.items.length; k++) {
      var it = this.items[k];
      if (it.gone) continue;
      this._springItem(it, dt);
      if (!it.attached) {
        var floor = this.fieldFloorY;
        var restY = floor + it.lift;
        if (it.layer > 0 && it.restOn && !it.restOn.gone && !it.restOn.attached) restY = Math.max(restY, it.restOn.y + it.size * layerOffset(it.layer));
        if (it.y > restY + 0.0005) { it.vy -= 4.2 * dt; it.y += it.vy * dt; if (it.y <= restY) { it.y = restY; it.vy = 0; it.squashV += 2.0; it.wobV += (Math.random() - 0.5) * 2.4; } }
        else { it.y = restY; it.vy = 0; }
        // 인형끼리 가벼운 겹침 분리(겹침 허용: 자연스러운 더미)
        for (var m = k + 1; m < this.items.length; m++) {
          var o = this.items[m]; if (o.gone) continue;
          var dx = o.x - it.x, dz = o.z - it.z, d = Math.hypot(dx, dz);
          var minD = (it.r + o.r) * 0.72;
          if (d > 0.0001 && d < minD && Math.abs(o.y - it.y) < it.size * 0.20) {
            var push = (minD - d) * 0.5;
            it.x -= dx / d * push; it.z -= dz / d * push; o.x += dx / d * push; o.z += dz / d * push;
            it.x = clamp(it.x, -def.field.x + 0.02, def.field.x - 0.02); it.z = clamp(it.z, def.field.z0 + 0.02, def.field.z1 - 0.02);
            o.x = clamp(o.x, -def.field.x + 0.02, def.field.x - 0.02); o.z = clamp(o.z, def.field.z0 + 0.02, def.field.z1 - 0.02);
          }
        }
      }
      this._applyItemTransform(it);
    }

    // v1.1 실시간 조준 레이저 링 (집게 바로 아래 — 바닥/인형 꼭대기 위 그림자 타깃)
    if (this.aimGroup) {
      var showAim = (c.state === 'idle' || c.state === 'descend');
      this.aimGroup.visible = showAim;
      if (showAim) {
        var tcA = this._topContactAt(c.gx, c.gz);
        var ay = this.fieldFloorY + 0.014;
        if (tcA) ay = tcA.topY + 0.016;
        var psA = def.plushSize * (tcA ? 0.62 : 0.50) * (1 + 0.05 * Math.sin(time * 5.0));
        this.aimGroup.position.set(c.gx, ay, c.gz);
        this.aimGroup.scale.setScalar(psA);
        this.aimGroup.rotation.y = time * 0.6;
        if (this.aimMat) {
          var colA = tcA ? (tcA.dist < tcA.reach * 0.55 ? 0x5fffd2 : 0xffd23c) : 0xff5fa2;
          this.aimMat.color.setHex(colA);
          this.aimMat.opacity = (c.state === 'descend' ? 0.86 : 0.56) + 0.12 * Math.sin(time * 6.5);
          if (this.aimBeam) {
            this.aimBeam.visible = true;
            var beamLen = Math.max(0.02, (c.gy - 0.03) - ay);
            this.aimBeam.position.set(c.gx, ay + beamLen / 2, c.gz);
            this.aimBeam.scale.set(1, beamLen, 1);
            this.aimBeam.material.color.setHex(colA);
            this.aimBeam.material.opacity = c.state === 'descend' ? 0.42 : 0.22;
          }
        }
      } else if (this.aimBeam) this.aimBeam.visible = false;
    }

    // 잭팟 스포트라이트
    if (this.jackpotItem && this.jackpotCone.visible) {
      var ji = this.jackpotItem;
      this.jackpotCone.position.x = ji.gone ? this.jackpotCone.position.x : ji.x;
      this.jackpotCone.position.z = ji.gone ? this.jackpotCone.position.z : ji.z;
      var pj = 0.040 + 0.022 * Math.sin(time * 3.2);
      this.jackpotCone.material.opacity = this.state === 'fever' ? pj * 1.5 : pj;
      this.jackpotRing.position.x = ji.gone ? this.jackpotRing.position.x : ji.x;
      this.jackpotRing.position.z = ji.gone ? this.jackpotRing.position.z : ji.z;
      this.jackpotRing.rotation.z = time * 0.8;
      this.jackpotRing.material.opacity = 0.55 + 0.3 * Math.sin(time * 4);
      if (ji.gone) { this.jackpotCone.visible = false; this.jackpotRing.visible = false; }
    }

    // 투하구 플랩 애니메이션
    if (this.flaps) {
      this._flapPulse = Math.max(0, (this._flapPulse || 0) - dt * 1.8);
      var ang = Math.sin(this._flapPulse * Math.PI) * 0.9;
      for (var fI = 0; fI < this.flaps.length; fI++) this.flaps[fI].rotation.x = -ang;
    }
  };

  ClawEngine.prototype._updateGacha = function (dt, time) {
    var g = this.gacha; if (!g) return;
    // 셔터 펄스
    if (this._shutterPulse) {
      this._shutterPulse = Math.max(0, this._shutterPulse - dt * 1.6);
      var a = Math.sin(this._shutterPulse * Math.PI) * 1.0;
      if (this.gachaShutter) this.gachaShutter.forEach(function (s) { s.rotation.x = -a; });
    }
  };

  ClawEngine.prototype._updateNeon = function (time, dt) {
    var P = this.palette, self = this;
    var fever = this.fever, flash = this.flash;
    var pulse = 1 + 0.10 * Math.sin(time * Math.PI * 2 * 0.4);
    var intensityMul = (this.state === 'play' ? 1.08 : 1.0) * (1 + flash * 1.15);
    if (this.quality === 'low') intensityMul *= 0.88;
    for (var i = 0; i < this.neons.length; i++) {
      var n = this.neons[i];
      if (!n.core || !n.core.material) continue;
      var k = 0.5 + 0.5 * Math.sin(time * 1.5 + n.phase * 6.28318 * 1.5);
      _c1.copy(P[0]).lerp(P[1], k * 0.85);
      if (n.kind === 'btn' || n.kind === 'lamp') { _c1.copy(P[0]).lerp(P[1], 0.18 * k); }
      if (fever > 0.01 || this.state === 'jackpot') {
        rainbow(time * 0.75 + n.phase * 1.1, _c2);
        _c1.lerp(_c2, Math.min(1, fever * 1.15));
      }
      var inten = (n.base || 1) * (n.kind === 'btn' && fever > 0.3 ? 1.2 : 1) * pulse * intensityMul;
      if (n.kind === 'ring') inten *= (0.85 + 0.15 * Math.sin(time * 2 * Math.PI * 1.2 + n.phase * 6));
      // 과노출로 하얗게 날아가지 않도록 채도 있는 네온 튜브 범위로 제한
      var mul = (fever > 0.2) ? Math.min(0.98, 0.82 + 0.14 * inten) : Math.min(1.10, 0.78 + 0.28 * inten);
      n.core.material.color.copy(_c1).multiplyScalar(mul);
      if (n.glow && n.glow.material) {
        n.glow.material.color.copy(_c1);
        var baseOp = n.glow.isSprite ? 0.28 : 0.30;
        n.glow.material.opacity = Math.min(0.72, baseOp * inten * (self.quality === 'low' ? 0.6 : self.quality === 'high' ? 1.15 : 1));
      }
    }
    // 마퀴 전구 체이싱
    if (this.bulbIM) {
      var N = this.bulbPos ? this.bulbPos.length : 12;
      for (var b = 0; b < N; b++) {
        if (fever > 0.05) rainbow(time * 0.9 + b / N, _c3);
        else {
          var chase = (time * 0.35 - b / N) % 1; if (chase < 0) chase += 1;
          var on = 0.35 + 0.65 * Math.pow(Math.max(0, 1 - chase * 4), 2);
          _c3.copy(P[0]).lerp(P[1], on);
          _c3.multiplyScalar(0.7 + 0.75 * on);
        }
        this.bulbIM.setColorAt(b, _c3);
      }
      if (this.bulbIM.instanceColor) this.bulbIM.instanceColor.needsUpdate = true;
    }
    // 언더글로우 / 플로어 데칼
    if (this.floorDecalMat) {
      if (fever > 0.02) { rainbow(time * 0.8, _c3); this.floorDecalMat.color.copy(P[0]).lerp(_c3, fever); this.floorDecal2Mat.color.copy(P[1]).lerp(_c3, fever); }
      else { this.floorDecalMat.color.copy(P[0]); this.floorDecal2Mat.color.copy(P[1]); }
      var fo = 0.42 + 0.10 * Math.sin(time * 3.2) + flash * 0.35 + fever * 0.22;
      this.floorDecalMat.opacity = Math.min(0.85, fo);
      this.floorDecalMat.map.offset.y = (time * 0.08) % 1;
      this.floorDecal2Mat.opacity = Math.min(0.85, 0.36 + 0.08 * Math.sin(time * 2.4 + 1) + fever * 0.16);
    }
    // 잭팟 스포트라이트 / 투하구 글로우 (v1.3: 내부 포인트 광량을 낮춰 인형 색이 날아가지 않게)
    if (this.lights.spot) this.lights.spot.intensity = 0.40 + 0.08 * Math.sin(time * 2.2) + flash * 0.55;
    if (this.chuteGlow) this.chuteGlow.material.opacity = 0.22 + 0.12 * Math.sin(time * 5);
    if (this.gachaCupGlow) this.gachaCupGlow.material.opacity = 0.22 + 0.12 * Math.sin(time * 4.4);
    if (this.bulbIM && this.bulbIM.material) this.bulbIM.material.toneMapped = false;
  };

  ClawEngine.prototype._updateFloorDecal = function (time) {
    if (this.floorDecal) this.floorDecal.rotation.z = Math.sin(time * 0.4) * 0.03;
  };

  ClawEngine.prototype._updateSprites = function (time) {
    // 실루엣 기계 네온 숨쉬기
    if (this.silhouettes) {
      for (var i = 0; i < this.silhouettes.length; i++) {
        var s = this.silhouettes[i];
        s.group.position.y = Math.sin(time * 1.2 + i * 2) * 0.004;
      }
    }
  };

  // ------------------------------------------------------------ capture / info
  ClawEngine.prototype.info = function () {
    var r = this.renderer.info;
    return { calls: r.render.calls, triangles: r.render.triangles, geometries: r.memory.geometries, textures: r.memory.textures, machine: this.machineType, quality: this.quality };
  };

  ClawEngine.prototype.captureDataURL = function (outW, outH) {
    outW = outW || 720; outH = outH || 1026;
    try {
      // preserveDrawingBuffer: true 이므로 직전 프레임이 캔버스에 남아 있다 — 여기서 전체 씬을 다시 렌더하지 않는다(모바일 메인스레드 블로킹 방지)
      var src = this.renderer.domElement;
      var sw = src.width, sh = src.height;
      if (!sw || !sh) return null;
      var cv = this._copyBackdropCanvas(outW, outH);
      if (!cv) return null;
      return cv.toDataURL('image/png');
    } catch (e) { console.warn('capture failed', e); return null; }
  };

  ClawEngine.prototype._copyBackdropCanvas = function (outW, outH) {
    var src = this.renderer.domElement;
    var sw = src.width, sh = src.height;
    if (!sw || !sh) return null;
    var cv = document.createElement('canvas'); cv.width = outW; cv.height = outH;
    var x = cv.getContext('2d');
    var sc = Math.max(outW / sw, outH / sh), dw = sw * sc, dh = sh * sc;
    x.drawImage(src, (outW - dw) / 2, (outH - dh) / 2, dw, dh);
    // 빈 캡처(컨텍스트 손실 등) 감지 → null 반환: 전체 픽셀(2.9MB) 읽기 대신 32×32 미니 프로브로 저비용 확인
    try {
      var tiny = document.createElement('canvas'); tiny.width = 32; tiny.height = 32;
      var tx = tiny.getContext('2d');
      tx.drawImage(src, 0, 0, sw, sh, 0, 0, 32, 32);
      var probe = tx.getImageData(0, 0, 32, 32).data, sum = 0;
      for (var i = 0; i < probe.length; i += 4) sum += probe[i] + probe[i + 1] + probe[i + 2] + probe[i + 3];
      if (sum < 60) return null;
    } catch (pe) { /* tainted etc. → assume ok */ }
    return cv;
  };

  // 비동기 백드롭 캡처: PNG dataURL(1MB+) 대신 가벼운 JPEG Blob URL 로 반환 → 포토존이 즉시 열리고 나중에 배경만 채워진다
  ClawEngine.prototype.captureBackdropAsync = function (outW, outH, cb) {
    outW = outW || 720; outH = outH || 1026;
    var self = this;
    try {
      var cv = this._copyBackdropCanvas(outW, outH);
      if (!cv) { cb(null); return; }
      if (!cv.toBlob) { cb(cv.toDataURL('image/jpeg', 0.92)); return; }
      cv.toBlob(function (blob) {
        if (!blob) { try { cb(cv.toDataURL('image/jpeg', 0.92)); } catch (e) { cb(null); } return; }
        try { cb(URL.createObjectURL(blob)); } catch (e) { cb(null); }
      }, 'image/jpeg', 0.92);
    } catch (e) { console.warn('capture failed', e); cb(null); }
  };

  ClawEngine.DEFS = DEFS;
  ClawEngine.UPGRADES = UPGRADES;
  ClawEngine.RARITY_HEX = RARITY_HEX;
  window.ClawEngine = ClawEngine;
})();
