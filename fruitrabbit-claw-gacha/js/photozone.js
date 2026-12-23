/* FruitRabbit 3D Claw & Gacha — 표준 포토존 (다른 CRZONE 게임과 동일한 1:1 WYSIWYG, 720×1026, 스티커 21종)
 * - .pz-stage-wrap + #pz-stage { aspect-ratio: 720/1026 } + _fitStage() 로 미리보기 = 저장 결과
 * - 기본 배경은 현재 3D 화면 캡처(getBackdrop) — 카메라 버튼을 누르면 카메라로 전환
 */
(function () {
  'use strict';
  var OUT_W = 720, OUT_H = 1026, STICKER_PX = 78;

  function ClawPhotoZone(opts) {
    this.o = opts;
    this.overlay = document.getElementById('photo-zone-overlay');
    this.stream = null; this.facing = 'environment'; this.mode = 'scene';
    this._switching = false;
    this.stickers = []; this.selectedId = null;
    this.capturedDataUrl = null; this.uploadedImg = null;
    this.cameraReady = false; this.destroyed = false; this.mirror = false;
    this._nextId = 1; this.stageRO = null; this.fitHandler = null;
    this.toastTimer = null;
    this.shutterAudio = new Audio('assets/audio/camera_shutter.mp3');
    this.logoImg = new Image(); this.logoImg.src = 'assets/store/logo-claw.webp?v=1.2.0';
  }
  var P = ClawPhotoZone.prototype;
  P.t = function (k, p) { return this.o.t(k, p); };
  P.isOpen = function () { return this.overlay && !this.overlay.classList.contains('hidden'); };
  P._el = function (sel) { return this.overlay ? this.overlay.querySelector(sel) : null; };

  P._fallbackBackdrop = function () {
    // 3D 캡처가 일시적으로 비었을 때(컨텍스트 손실 등) 쓰는 절차적 네온 아케이드 배경
    var W = OUT_W, H = OUT_H;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var x = cv.getContext('2d');
    var g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#160a36'); g.addColorStop(0.55, '#0f0a2a'); g.addColorStop(1, '#07050f');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    var cols = ['255,63,164', '34,230,255', '255,210,60', '183,156,255'];
    for (var i = 0; i < 14; i++) {
      var cx = Math.random() * W, cy = Math.random() * H * 0.8, r = 60 + Math.random() * 150;
      var rg = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      rg.addColorStop(0, 'rgba(' + cols[i % 4] + ',.45)'); rg.addColorStop(1, 'rgba(' + cols[i % 4] + ',0)');
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
    }
    x.strokeStyle = 'rgba(34,230,255,.5)'; x.lineWidth = 8; x.strokeRect(120, 210, W - 240, H - 470);
    x.fillStyle = 'rgba(255,255,255,.92)'; x.textAlign = 'center';
    x.font = '900 64px Jua, sans-serif'; x.fillText('FRUITRABBIT ARCADE', W / 2, H / 2 - 10);
    x.font = '900 38px Jua, sans-serif'; x.fillStyle = '#ffe066'; x.fillText('3D CLAW & GACHA', W / 2, H / 2 + 56);
    return cv.toDataURL('image/jpeg', 0.92);
  };
  P.open = function () {
    var self = this;
    if (!this.overlay) return;
    if (this.isOpen()) return; // 중복 열림 방지
    this._openedAt = (window.performance && performance.now) ? performance.now() : Date.now();
    this._guardUntil = this._openedAt + 450; // v1.2: 여는 탭의 연속(고스트) 탭이 우상단 ✕ 에 닿아 바로 닫히는 현상 차단
    this.capturedDataUrl = null; this.selectedId = null; this.destroyed = false;
    this.stickers = []; this.uploadedImg = null; this.mode = 'scene';
    this.facing = 'environment'; this.mirror = false; this._switching = false;
    this._bgLive = false; this._bgReady = false; this._bgObjectUrl = null;
    // v1.2: 모달을 먼저 즉시 표시하고, 배경 캡처는 비동기로 채운다 (기존: WebGL 재렌더 + 1MB PNG dataURL + innerHTML 주입을 동기 실행 → 폰에서 수초 먹통)
    this.overlay.classList.remove('hidden');
    document.body.classList.add('pz-open');
    this._renderShell('');
    // v1.2: 여는 탭의 고스트 탭(두 번째 탭이 헤더 버튼/업로드/닫기에 닿는 것) 차단 — 0.45초 동안 셸 클릭 무시
    this.overlay.classList.add('pz-guard');
    if (this._guardTimer) clearTimeout(this._guardTimer);
    this._guardTimer = setTimeout(function () { try { self.overlay.classList.remove('pz-guard'); } catch (e) { /* ignore */ } }, 450);
    this._loadBackdrop();
  };
  P._loadBackdrop = function () {
    var self = this;
    var apply = function (url) {
      if (self.destroyed || !self.isOpen()) { if (url && url.indexOf('blob:') === 0) { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } } return; }
      var bg = self._el('#pz-bg');
      if (url && bg) {
        self._bgLive = true; self._bgObjectUrl = url;
        bg.onload = function () { self._bgReady = true; self._fitStage(); };
        bg.onerror = function () { self._useFallbackBackdrop(); };
        bg.src = url;
      } else {
        self._useFallbackBackdrop();
      }
    };
    var run = function () {
      if (self.destroyed || !self.isOpen()) return;
      var asyncCap = self.o.getBackdropAsync;
      if (typeof asyncCap === 'function') {
        try { asyncCap(720, 1026, function (url) { apply(url); }); return; } catch (e) { console.warn(e); }
      }
      var u = null;
      try { u = self.o.getBackdrop ? self.o.getBackdrop() : null; } catch (e) { u = null; }
      if (u) apply(u); else self._useFallbackBackdrop();
    };
    // v1.2: 모달이 먼저 화면에 그려진 뒤(다음 프레임) WebGL 배경을 캡처한다 — 탭 반응 즉시
    if (this._bgTimer) clearTimeout(this._bgTimer);
    if (window.requestAnimationFrame) {
      requestAnimationFrame(function () { self._bgTimer = setTimeout(function () { self._bgTimer = null; run(); }, 0); });
    } else {
      this._bgTimer = setTimeout(function () { self._bgTimer = null; run(); }, 30);
    }
  };
  P._useFallbackBackdrop = function () {
    if (this.destroyed || !this.isOpen()) return;
    var bg = this._el('#pz-bg');
    if (!bg) return;
    if (!this._fallbackUrl) this._fallbackUrl = this._fallbackBackdrop();
    bg.src = this._fallbackUrl;
    this._bgReady = true;
  };
  P._retryBackdrop = function (n) {
    var self = this;
    if (this.destroyed || this._bgLive) return;
    if (n > 6) { this._useFallbackBackdrop(); return; }
    var asyncCap = this.o.getBackdropAsync;
    var got = function (u) {
      if (self.destroyed) return;
      if (u) { self._bgLive = true; var bg = self._el('#pz-bg'); if (bg) bg.src = u; }
      else self._retryDl = setTimeout(function () { self._retryBackdrop(n + 1); }, 600);
    };
    if (typeof asyncCap === 'function') { try { asyncCap(720, 1026, got); return; } catch (e) { /* fallthrough */ } }
    var u = null; try { u = this.o.getBackdrop ? this.o.getBackdrop() : null; } catch (e) { u = null; }
    got(u);
  };
  P.close = function () {
    this.destroyed = true; this._stopCamera(); if (this._retryDl) { clearTimeout(this._retryDl); this._retryDl = null; }
    if (this._bgTimer) { clearTimeout(this._bgTimer); this._bgTimer = null; }
    if (this._guardTimer) { clearTimeout(this._guardTimer); this._guardTimer = null; }
    if (this._bgObjectUrl) { try { URL.revokeObjectURL(this._bgObjectUrl); } catch (e) { /* ignore */ } this._bgObjectUrl = null; }
    if (this.stageRO) { try { this.stageRO.disconnect(); } catch (e) { /* ignore */ } this.stageRO = null; }
    if (this.fitHandler) { window.removeEventListener('resize', this.fitHandler); window.removeEventListener('orientationchange', this.fitHandler); this.fitHandler = null; }
    if (this.overlay) { this.overlay.classList.add('hidden'); this.overlay.innerHTML = ''; }
    document.body.classList.remove('pz-open');
  };
  P._guarded = function () {
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    return now < (this._guardUntil || 0);
  };
  P._fitStage = function () {
    if (this.destroyed || !this.overlay) return;
    var wrap = this._el('.pz-stage-wrap'), st = this._el('#pz-stage');
    if (!wrap || !st) return;
    var rw = wrap.clientWidth, rh = wrap.clientHeight;
    if (!rw || !rh) return;
    var fw = rw, fh = fw * OUT_H / OUT_W;
    if (fh > rh) { fh = rh; fw = fh * OUT_W / OUT_H; }
    st.style.width = (Math.floor(fw * 100) / 100) + 'px';
    st.style.height = (Math.floor(fh * 100) / 100) + 'px';
  };
  P._stopCamera = function () {
    if (this.stream) { this.stream.getTracks().forEach(function (tr) { try { tr.enabled = false; tr.stop(); } catch (e) { /* ignore */ } }); this.stream = null; }
    var v = this._el('#pz-video'); if (v) { try { v.pause(); } catch (e) { /* ignore */ } try { v.srcObject = null; } catch (e) { /* ignore */ } v.classList.remove('mirrored'); }
    this.cameraReady = false; this.mirror = false;
  };
  // v1.3 포토존 셀카(전면 user) 먹통 수정:
  //  - 전환 전 기존 트랙 stop() 선행 (안드로이드 크롬/웹뷰에서 미해제 시 전면 카메라 오픈 실패)
  //  - facingMode { ideal: 'user' } 우선 → enumerateDevices() front/user 키워드 deviceId 폴백
  //  - onloadedmetadata 대기 + play() 예외 처리, 전면(user)만 미리보기·저장 캔버스 좌우 반전
  //  - 실패 시 짧은 한국어 안내 토스트(조용히 먹통 금지)
  P._startCamera = async function (facingWanted) {
    var self = this;
    var v = this._el('#pz-video'), status = this._el('#pz-cam-fallback');
    if (!v) return false;
    facingWanted = facingWanted === 'user' ? 'user' : 'environment';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (status) { status.textContent = this.t('photoCamFail'); status.classList.remove('hidden'); status.classList.remove('fade'); }
      this.pzToast(this.t('photoCamFail'));
      return false;
    }
    if (this._switching) return false;
    this._switching = true;
    try {
      // 1) 이전 스트림 트랙 정지 선행 + 잠깐 대기(카메라 하드웨어 반환)
      this._stopCamera();
      await new Promise(function (r) { setTimeout(r, 90); });
      if (this.destroyed || !this._el('#pz-video')) return false;
      var tries = [
        { video: { facingMode: { ideal: facingWanted }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false },
        { video: { facingMode: { ideal: facingWanted } }, audio: false }
      ];
      // 2) 폴백: enumerateDevices() 라벨에서 front/user(또는 back/rear/environment) 키워드로 deviceId 탐색
      try {
        if (navigator.mediaDevices.enumerateDevices) {
          var devs = await navigator.mediaDevices.enumerateDevices();
          var cams = (devs || []).filter(function (d) { return d && d.kind === 'videoinput' && d.deviceId; });
          var re = facingWanted === 'user' ? /front|user|selfie|전면|前置/i : /back|rear|environment|후면|後置/i;
          var pick = cams.filter(function (d) { return re.test(d.label || ''); })[0];
          if (!pick && facingWanted === 'user') pick = cams.filter(function (d) { return !/back|rear|environment|후면|後置/i.test(d.label || ''); })[0] || cams[1];
          if (pick) tries.push({ video: { deviceId: { exact: pick.deviceId } }, audio: false });
        }
      } catch (e) { /* enumerateDevices 미지원/권한 전: 무시하고 다음 폴백 */ }
      tries.push({ video: { facingMode: facingWanted }, audio: false });
      tries.push({ video: true, audio: false });
      var stream = null, lastErr = null;
      for (var i = 0; i < tries.length && !stream; i++) {
        try { stream = await navigator.mediaDevices.getUserMedia(tries[i]); } catch (err) { lastErr = err; stream = null; }
      }
      if (this.destroyed) { if (stream) stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { /* ignore */ } }); return false; }
      if (!stream) throw (lastErr || new Error('camera unavailable'));
      this.stream = stream;
      var track = stream.getVideoTracks()[0];
      var settings = (track && track.getSettings) ? track.getSettings() : {};
      var actual = settings.facingMode || '';
      var isUser = actual === 'user' || (facingWanted === 'user' && actual !== 'environment');
      // 3) 전면(user)일 때만 미리보기 미러링 — 후면은 반전하지 않는다
      this.facing = isUser ? 'user' : 'environment';
      this.mirror = isUser;
      v.srcObject = stream;
      v.classList.toggle('mirrored', isUser);
      v.classList.remove('hidden');
      var bg = this._el('#pz-bg'); if (bg) bg.classList.add('hidden');
      // 4) 메타데이터 대기 후 play() 예외 처리
      await new Promise(function (res) {
        if (v.readyState >= 1 && v.videoWidth > 0) { res(); return; }
        var done = false;
        var fin = function () { if (!done) { done = true; clearTimeout(to); res(); } };
        var to = setTimeout(fin, 800);
        v.onloadedmetadata = fin; v.onloadeddata = fin;
      });
      try { await Promise.race([v.play(), new Promise(function (r) { setTimeout(r, 400); })]); } catch (e) { /* 자동재생 정책 등: 무시하고 계속 */ }
      this.mode = 'camera'; this.cameraReady = true;
      if (status) status.classList.add('hidden');
      return true;
    } catch (e) {
      this.cameraReady = false; this.mirror = false;
      var vv = this._el('#pz-video'); if (vv) vv.classList.remove('mirrored');
      var st = this._el('#pz-cam-fallback');
      if (st) { st.textContent = this.t('photoCamFail'); st.classList.remove('hidden'); st.classList.remove('fade'); }
      this.pzToast(this.t('photoCamFail'));
      if (this.mode === 'camera') {
        this.mode = 'scene';
        var vb = this._el('#pz-video'); if (vb) vb.classList.add('hidden');
        var b2 = this._el('#pz-bg'); if (b2 && !this.uploadedImg) b2.classList.remove('hidden');
      }
      return false;
    } finally {
      this._switching = false;
    }
  };

  P._renderShell = function (bgUrl) {
    var unlocked = this.o.getUnlocked();
    var score = this.o.getScore();
    var self = this;
    var tray = this.o.stickers.map(function (st, i) {
      var ok = i < unlocked;
      var tip = ok ? ('#' + (i + 1)) : (self.t('locked') + ' · ' + st.req + 'pt');
      return '<button type="button" class="pz-tray-item ' + (ok ? '' : 'locked') + '" data-src="' + st.src + '" data-locked="' + (ok ? '0' : '1') + '" data-req="' + st.req + '" title="' + tip + '" aria-label="' + tip + '">' +
        '<img src="' + st.src + '" alt="" draggable="false" />' + (ok ? '' : '<span class="pz-lock-req">🔒' + st.req + '</span>') + '</button>';
    }).join('');
    var next = null;
    for (var i = 0; i < this.o.stickers.length; i++) if (this.o.stickers[i].req > score) { next = this.o.stickers[i]; break; }
    var hintTxt = next ? (this.t('stickerNext', { d: next.req - score })) : this.t('stickerAllUnlocked');

    this.overlay.innerHTML =
      '<div class="pz-shell">' +
        '<div class="pz-header">' +
          '<h2 class="pz-title"><img src="assets/store/logo-claw.webp?v=1.2.0" class="pz-title-ic" alt="" /> ' + this.t('photoTitle') + '</h2>' +
          '<div class="pz-header-btns">' +
            '<button id="pz-flip" class="pz-img-btn" title="' + this.t('photoFlip') + '"><img src="assets/photozone/ui/flip-btn.png" alt="flip" /></button>' +
            '<button id="pz-upload-btn" class="pz-mini-btn" title="' + this.t('photoUpload') + '">🖼️</button>' +
            '<button id="pz-close" class="pz-img-btn" title="' + this.t('close') + '"><img src="assets/photozone/ui/x-btn.png" alt="close" /></button>' +
          '</div>' +
          '<input id="pz-file-input" type="file" accept="image/*" class="hidden" />' +
        '</div>' +
        '<div class="pz-stage-wrap">' +
          '<div id="pz-stage" class="pz-stage">' +
            '<img id="pz-bg" class="pz-bg-fallback" alt=""' + (bgUrl ? ' src="' + bgUrl + '"' : '') + ' />' +
            '<video id="pz-video" class="pz-video" playsinline autoplay muted></video>' +
            '<img id="pz-uploaded-img" class="pz-uploaded hidden" alt="" />' +
            '<img id="pz-captured-img" class="pz-captured hidden" alt="" />' +
            '<div id="pz-cam-fallback" class="pz-cam-fallback hidden"><span>' + this.t('photoNoCam') + '</span></div>' +
            '<div id="pz-stickers-layer" class="pz-stickers-layer"></div>' +
            '<div id="pz-flash" class="pz-flash"></div>' +
          '</div>' +
        '</div>' +
        '<div id="pz-sticker-tools" class="pz-sticker-tools hidden">' +
          '<button id="pz-sz-down" class="pz-tool-btn">➖</button><button id="pz-sz-up" class="pz-tool-btn">➕</button>' +
          '<button id="pz-rot-l" class="pz-tool-btn">↺</button><button id="pz-rot-r" class="pz-tool-btn">↻</button>' +
          '<button id="pz-del" class="pz-tool-btn danger">🗑️</button>' +
        '</div>' +
        '<div id="pz-controls-live" class="pz-controls">' +
          '<div class="pz-tabs">' +
            '<div id="pz-tab-label" class="pz-tab-btn active">🐰 ' + this.t('photoTabRabbits') + ' (' + unlocked + '/' + this.o.stickers.length + ')</div>' +
            '<button id="pz-clear-stickers" class="pz-clear-btn">' + this.t('photoClear') + '</button>' +
          '</div>' +
          '<div class="pz-gift-hint">🎁 <span id="pz-gift-hint-txt">' + hintTxt + '</span></div>' +
          '<div id="pz-tray" class="pz-tray">' + tray + '</div>' +
          '<div class="pz-shutter-row"><button id="pz-shutter" class="pz-shutter-btn">📸 ' + this.t('photoCapture') + '</button></div>' +
        '</div>' +
        '<div id="pz-controls-preview" class="pz-controls hidden">' +
          '<div class="pz-preview-actions">' +
            '<button id="pz-retake" class="action-pill-btn gold">🔄 ' + this.t('photoRetake') + '</button>' +
            '<button id="pz-save" class="action-pill-btn pink">💾 ' + this.t('photoSave') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    this._bind();
    this._fitStage();
    this._renderStickers();
  };

  P._bind = function () {
    var self = this;
    this._fitStage();
    this.fitHandler = function () { self._fitStage(); };
    window.addEventListener('resize', this.fitHandler); window.addEventListener('orientationchange', this.fitHandler);
    var wrap = this._el('.pz-stage-wrap');
    if (wrap && window.ResizeObserver) { this.stageRO = new ResizeObserver(function () { self._fitStage(); }); this.stageRO.observe(wrap); }
    this._el('#pz-close').addEventListener('click', function () { if (self._guarded()) return; self.close(); });
    this._el('#pz-flip').addEventListener('click', function () {
      if (self._guarded() || self._switching) return;
      var v = self._el('#pz-video'), bg = self._el('#pz-bg');
      if (self.mode === 'camera' && self.facing === 'environment') {
        // 후면 → 전면(셀카) 전환: 기존 트랙을 먼저 stop() 하고 새 스트림을 연다
        self.pzToast(self.t('photoSelfieOn'));
        self._startCamera('user');
      } else if (self.mode === 'camera' && self.facing === 'user') {
        // 전면 → 카메라 끄고 장면 배경으로
        self.mode = 'scene';
        self._stopCamera();
        if (v) v.classList.add('hidden');
        if (bg && !self.uploadedImg) bg.classList.remove('hidden');
      } else {
        // 장면 → 후면 카메라
        if (v) v.classList.remove('hidden');
        self._startCamera('environment');
      }
    });
    var fi = this._el('#pz-file-input');
    this._el('#pz-upload-btn').addEventListener('click', function () { if (self._guarded()) return; fi.click(); });
    fi.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var up = self._el('#pz-uploaded-img'); up.src = rd.result; up.classList.remove('hidden'); self.uploadedImg = up;
        var bg = self._el('#pz-bg'); if (bg) bg.classList.add('hidden');
        var v = self._el('#pz-video'); if (v) v.classList.add('hidden');
      };
      rd.readAsDataURL(f);
    });
    this._el('#pz-clear-stickers').addEventListener('click', function () { self.stickers = []; self.selectedId = null; self._renderStickers(); });
    function adj(fn) { var s = self.stickers.filter(function (x) { return x.id === self.selectedId; })[0]; if (!s) return; fn(s); self._renderStickers(); }
    this._el('#pz-sz-down').addEventListener('click', function () { adj(function (s) { s.scale = Math.max(0.4, s.scale - 0.15); }); });
    this._el('#pz-sz-up').addEventListener('click', function () { adj(function (s) { s.scale = Math.min(2.6, s.scale + 0.15); }); });
    this._el('#pz-rot-l').addEventListener('click', function () { adj(function (s) { s.rot -= 15; }); });
    this._el('#pz-rot-r').addEventListener('click', function () { adj(function (s) { s.rot += 15; }); });
    this._el('#pz-del').addEventListener('click', function () { self.stickers = self.stickers.filter(function (x) { return x.id !== self.selectedId; }); self.selectedId = null; self._renderStickers(); });
    this._el('#pz-stage').addEventListener('pointerdown', function (e) {
      if (!e.target.closest || !e.target.closest('.pz-placed-sticker')) { self.selectedId = null; self._renderStickers(); }
    });
    this._el('#pz-shutter').addEventListener('click', function () { if (self._guarded()) return; self._capture(); });
    this._el('#pz-retake').addEventListener('click', function () {
      self.capturedDataUrl = null;
      self._el('#pz-captured-img').classList.add('hidden');
      self._el('#pz-controls-live').classList.remove('hidden');
      self._el('#pz-controls-preview').classList.add('hidden');
      var bg = self._el('#pz-bg'); if (bg && self.mode !== 'camera' && !self.uploadedImg) bg.classList.remove('hidden');
      self._renderStickers();
    });
    this._el('#pz-save').addEventListener('click', function () {
      if (!self.capturedDataUrl) return;
      var a = document.createElement('a'); var url = self.capturedDataUrl;
      try {
        var bin = atob(self.capturedDataUrl.split(',')[1]); var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
      } catch (e) { /* ignore */ }
      a.href = url; a.download = 'fruitrabbit_claw_gacha_' + Date.now() + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      if (url !== self.capturedDataUrl) setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    });
    var tray = this._el('#pz-tray');
    tray.addEventListener('click', function (e) {
      if (self._guarded()) return;
      var btn = e.target.closest ? e.target.closest('.pz-tray-item') : null; if (!btn) return;
      if (btn.getAttribute('data-locked') === '1') {
        var req = Number(btn.getAttribute('data-req')) || 0;
        self.pzToast(self.t('stickerLockHint', { n: req, d: Math.max(0, req - self.o.getScore()) }));
        return;
      }
      var id = self._nextId++;
      self.stickers.push({ id: id, src: btn.getAttribute('data-src'), x: 50 + (Math.random() * 16 - 8), y: 48 + (Math.random() * 16 - 8), scale: 1, rot: 0 });
      self.selectedId = id; self._renderStickers();
    });
  };

  P.pzToast = function (text) {
    var old = this._el('.pz-toast'); if (old) old.remove();
    var d = document.createElement('div'); d.className = 'pz-toast'; d.textContent = text;
    var st = this._el('#pz-stage'); if (st) st.appendChild(d);
    clearTimeout(this.toastTimer); this.toastTimer = setTimeout(function () { d.remove(); }, 2200);
  };

  P._renderStickers = function () {
    var layer = this._el('#pz-stickers-layer'), tools = this._el('#pz-sticker-tools');
    if (!layer) return;
    layer.innerHTML = '';
    if (this.capturedDataUrl) { if (tools) tools.classList.add('hidden'); this._fitStage(); return; }
    var stage = this._el('#pz-stage'); var self = this;
    this.stickers.forEach(function (st) {
      var el = document.createElement('div');
      var isSel = st.id === self.selectedId;
      el.className = 'pz-placed-sticker ' + (isSel ? 'selected' : '');
      el.style.left = st.x + '%'; el.style.top = st.y + '%';
      el.style.transform = 'translate(-50%,-50%) scale(' + st.scale + ') rotate(' + st.rot + 'deg)';
      el.innerHTML = '<img src="' + st.src + '" alt="" draggable="false" />' + (isSel ? '<button type="button" class="pz-h-del" title="Delete">✕</button><span class="pz-h-resize" title="Resize & Rotate">⤢</span>' : '');
      var del = el.querySelector('.pz-h-del');
      if (del) del.addEventListener('pointerdown', function (e) { e.stopPropagation(); e.preventDefault(); self.stickers = self.stickers.filter(function (x) { return x.id !== st.id; }); self.selectedId = null; self._renderStickers(); });
      var rz = el.querySelector('.pz-h-resize');
      if (rz) rz.addEventListener('pointerdown', function (e) {
        e.stopPropagation(); e.preventDefault();
        var rect = stage.getBoundingClientRect(); var cx = rect.left + (st.x / 100) * rect.width, cy = rect.top + (st.y / 100) * rect.height;
        var startDist = Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy)), startAng = Math.atan2(e.clientY - cy, e.clientX - cx);
        var startScale = st.scale, startRot = st.rot;
        var mv = function (ev) {
          var curDist = Math.max(12, Math.hypot(ev.clientX - cx, ev.clientY - cy)), curAng = Math.atan2(ev.clientY - cy, ev.clientX - cx);
          st.scale = Math.max(0.4, Math.min(2.8, startScale * (curDist / startDist)));
          st.rot = startRot + ((curAng - startAng) * 180) / Math.PI;
          el.style.transform = 'translate(-50%,-50%) scale(' + st.scale + ') rotate(' + st.rot + 'deg)';
        };
        var up = function () { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      });
      el.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        var needRender = self.selectedId !== st.id; self.selectedId = st.id;
        if (tools) tools.classList.remove('hidden');
        if (needRender) { self._renderStickers(); return; }
        var rect = stage.getBoundingClientRect(); var sx = e.clientX, sy = e.clientY, ox = st.x, oy = st.y;
        var mv = function (ev) { st.x = Math.max(4, Math.min(96, ox + ((ev.clientX - sx) / rect.width) * 100)); st.y = Math.max(4, Math.min(96, oy + ((ev.clientY - sy) / rect.height) * 100)); el.style.left = st.x + '%'; el.style.top = st.y + '%'; };
        var up = function () { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      });
      layer.appendChild(el);
    });
    if (tools) tools.classList.toggle('hidden', this.selectedId === null);
    this._fitStage();
  };

  P._capture = async function () {
    var self = this;
    try { if (this.o.sfx && this.o.sfx.enabled) { this.shutterAudio.currentTime = 0; this.shutterAudio.play().catch(function () {}); } } catch (e) { /* ignore */ }
    if (this.o.sfx) this.o.sfx.vibrate([20, 25, 35]);
    var flash = this._el('#pz-flash'); if (flash) { flash.style.opacity = '1'; setTimeout(function () { flash.style.opacity = '0'; }, 120); }
    this._fitStage();
    // 비동기 배경이 아직 로드 중이면 최대 1.5초 기다린다
    if (!this._bgReady && !this.cameraReady && !(this.uploadedImg && !this.uploadedImg.classList.contains('hidden'))) {
      await new Promise(function (res) { var t0 = Date.now(); var iv = setInterval(function () { if (self._bgReady || Date.now() - t0 > 1500) { clearInterval(iv); res(); } }, 50); });
    }
    var outW = OUT_W, outH = OUT_H;
    var cv = document.createElement('canvas'); cv.width = outW; cv.height = outH;
    var ctx = cv.getContext('2d');
    var drawCover = function (el, sw, sh, mirror) {
      if (!sw || !sh) return; var sc = Math.max(outW / sw, outH / sh), dw = sw * sc, dh = sh * sc;
      ctx.save(); if (mirror) { ctx.translate(outW, 0); ctx.scale(-1, 1); }
      ctx.drawImage(el, (outW - dw) / 2, (outH - dh) / 2, dw, dh); ctx.restore();
    };
    var video = this._el('#pz-video'), bg = this._el('#pz-bg');
    // v1.3: 카메라 전환 직후 첫 프레임이 아직 안 할당된 경우(검은 프레임 저장 방지) 잠시 대기
    if (this.cameraReady && video && video.readyState < 2) {
      await new Promise(function (res) { var t0 = Date.now(); var iv = setInterval(function () { if (!video || video.readyState >= 2 || Date.now() - t0 > 500) { clearInterval(iv); res(); } }, 40); });
    }
    if (this.uploadedImg && !this.uploadedImg.classList.contains('hidden')) drawCover(this.uploadedImg, this.uploadedImg.naturalWidth || outW, this.uploadedImg.naturalHeight || outH, false);
    else if (this.cameraReady && video && video.videoWidth > 0 && video.readyState >= 2) drawCover(video, video.videoWidth, video.videoHeight, this.mirror);
    else if (bg && bg.complete && bg.naturalWidth) drawCover(bg, bg.naturalWidth, bg.naturalHeight, false);
    var stage = this._el('#pz-stage'); var rect = stage.getBoundingClientRect();
    var basePx = (STICKER_PX / rect.width) * outW;
    for (var i = 0; i < this.stickers.length; i++) {
      var st = this.stickers[i];
      var im = await new Promise(function (res) { var img = new Image(); img.onload = function () { res(img); }; img.onerror = function () { res(null); }; img.src = st.src; });
      if (!im) continue;
      var sz = basePx * st.scale;
      ctx.save(); ctx.translate((st.x / 100) * outW, (st.y / 100) * outH); ctx.rotate((st.rot * Math.PI) / 180);
      ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); ctx.restore();
    }
    // v1.2: 공식 로고 워터마크 (로고 미로드 시에만 텍스트 워터마크)
    var logo = this.logoImg;
    var drewLogo = false;
    if (logo && logo.complete && logo.naturalWidth) {
      try {
        var lw = 92, lh = lw * (logo.naturalHeight / logo.naturalWidth);
        var lx = outW - lw - 14, ly = outH - lh - 14;
        ctx.save();
        ctx.fillStyle = 'rgba(255,255,255,.78)';
        var rr = 16, rx = lx - 6, ry = ly - 6, rw = lw + 12, rh = lh + 12;
        ctx.beginPath(); ctx.moveTo(rx + rr, ry); ctx.arcTo(rx + rw, ry, rx + rw, ry + rh, rr); ctx.arcTo(rx + rw, ry + rh, rx, ry + rh, rr); ctx.arcTo(rx, ry + rh, rx, ry, rr); ctx.arcTo(rx, ry, rx + rw, ry, rr); ctx.closePath(); ctx.fill();
        ctx.drawImage(logo, lx, ly, lw, lh);
        ctx.restore();
        drewLogo = true;
      } catch (le) { drewLogo = false; }
    }
    if (!drewLogo) {
      ctx.save();
      ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.strokeStyle = 'rgba(30,20,60,0.75)'; ctx.lineWidth = 4; ctx.textAlign = 'right';
      var wm = this.t('photoWatermark');
      ctx.strokeText(wm, outW - 18, outH - 18); ctx.fillText(wm, outW - 18, outH - 18);
      ctx.restore();
    }
    this.capturedDataUrl = cv.toDataURL('image/png');
    var prev = this._el('#pz-captured-img'); prev.src = this.capturedDataUrl; prev.classList.remove('hidden');
    this._el('#pz-controls-live').classList.add('hidden');
    this._el('#pz-controls-preview').classList.remove('hidden');
    this._renderStickers();
  };

  P.refreshLang = function () {
    if (!this.isOpen() || this.capturedDataUrl) return;
    var wasStickers = this.stickers.slice(); var wasSel = this.selectedId;
    var bgUrl = ''; var bg = this._el('#pz-bg'); if (bg) bgUrl = bg.src;
    this._renderShell(bgUrl);
    this.stickers = wasStickers; this.selectedId = wasSel; this._renderStickers();
  };

  ClawPhotoZone.OUT_W = OUT_W; ClawPhotoZone.OUT_H = OUT_H; ClawPhotoZone.STICKER_PX = STICKER_PX;
  window.ClawPhotoZone = ClawPhotoZone;
})();
