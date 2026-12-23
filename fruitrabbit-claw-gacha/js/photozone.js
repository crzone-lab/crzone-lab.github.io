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
    this.stickers = []; this.selectedId = null;
    this.capturedDataUrl = null; this.uploadedImg = null;
    this.cameraReady = false; this.destroyed = false; this.mirror = false;
    this._nextId = 1; this.stageRO = null; this.fitHandler = null;
    this.toastTimer = null;
    this.shutterAudio = new Audio('assets/audio/camera_shutter.mp3');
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
    return cv.toDataURL('image/png');
  };
  P.open = function () {
    var self = this;
    if (!this.overlay) return;
    this.capturedDataUrl = null; this.selectedId = null; this.destroyed = false;
    this.stickers = []; this.uploadedImg = null; this.mode = 'scene';
    this.overlay.classList.remove('hidden');
    document.body.classList.add('pz-open');
    var bgUrl = '';
    try { bgUrl = this.o.getBackdrop(); } catch (e) { console.warn(e); }
    this._bgLive = !!bgUrl;
    if (!bgUrl) bgUrl = this._fallbackBackdrop();
    this._renderShell(bgUrl);
    if (!this._bgLive) {
      // 3D 캡처 재시도 (WebGL 컨텍스트 복구 대기)
      this._retryDl = setTimeout(function () { self._retryBackdrop(0); }, 500);
    }
  };
  P._retryBackdrop = function (n) {
    var self = this;
    if (this.destroyed || this._bgLive) return;
    if (n > 6) return;
    var u = null;
    try { u = this.o.getBackdrop(); } catch (e) { u = null; }
    if (u) {
      this._bgLive = true;
      var bg = this._el('#pz-bg'); if (bg) bg.src = u;
    } else {
      this._retryDl = setTimeout(function () { self._retryBackdrop(n + 1); }, 600);
    }
  };
  P.close = function () {
    this.destroyed = true; this._stopCamera(); if (this._retryDl) { clearTimeout(this._retryDl); this._retryDl = null; }
    if (this.stageRO) { try { this.stageRO.disconnect(); } catch (e) { /* ignore */ } this.stageRO = null; }
    if (this.fitHandler) { window.removeEventListener('resize', this.fitHandler); window.removeEventListener('orientationchange', this.fitHandler); this.fitHandler = null; }
    if (this.overlay) { this.overlay.classList.add('hidden'); this.overlay.innerHTML = ''; }
    document.body.classList.remove('pz-open');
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
    var v = this._el('#pz-video'); if (v) { try { v.pause(); } catch (e) { /* ignore */ } v.srcObject = null; }
    this.cameraReady = false;
  };
  P._startCamera = async function () {
    var v = this._el('#pz-video'); var status = this._el('#pz-cam-fallback');
    if (!v) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { if (status) status.classList.remove('hidden'); return; }
    try {
      this._stopCamera();
      var stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: this.facing }, audio: false });
      if (this.destroyed) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      this.stream = stream; this.mode = 'camera';
      v.srcObject = stream; v.classList.add('mirrored'); this.mirror = true;
      await v.play().catch(function () {});
      this.cameraReady = true;
      var bg = this._el('#pz-bg'); if (bg) bg.classList.add('hidden');
      if (status) status.classList.add('hidden');
    } catch (e) {
      this.cameraReady = false; this.mode = 'scene';
      if (status) { status.classList.remove('hidden'); var s = status; setTimeout(function () { s.classList.add('fade'); }, 1400); }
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
          '<h2 class="pz-title"><img src="assets/photozone/ui/photo.png" class="pz-title-ic" alt="" /> ' + this.t('photoTitle') + '</h2>' +
          '<div class="pz-header-btns">' +
            '<button id="pz-flip" class="pz-img-btn" title="' + this.t('photoFlip') + '"><img src="assets/photozone/ui/flip-btn.png" alt="flip" /></button>' +
            '<button id="pz-upload-btn" class="pz-mini-btn" title="' + this.t('photoUpload') + '">🖼️</button>' +
            '<button id="pz-close" class="pz-img-btn" title="' + this.t('close') + '"><img src="assets/photozone/ui/x-btn.png" alt="close" /></button>' +
          '</div>' +
          '<input id="pz-file-input" type="file" accept="image/*" class="hidden" />' +
        '</div>' +
        '<div class="pz-stage-wrap">' +
          '<div id="pz-stage" class="pz-stage">' +
            '<img id="pz-bg" class="pz-bg-fallback" alt="" src="' + (bgUrl || '') + '" />' +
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
    this._el('#pz-close').addEventListener('click', function () { self.close(); });
    this._el('#pz-flip').addEventListener('click', function () {
      if (self.mode === 'camera') {
        self._stopCamera(); self.mode = 'scene';
        var v = self._el('#pz-video'); if (v) v.classList.add('hidden');
        var bg = self._el('#pz-bg'); if (bg) bg.classList.remove('hidden');
      } else {
        var v2 = self._el('#pz-video'); if (v2) v2.classList.remove('hidden');
        self._startCamera();
      }
    });
    var fi = this._el('#pz-file-input');
    this._el('#pz-upload-btn').addEventListener('click', function () { fi.click(); });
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
    this._el('#pz-shutter').addEventListener('click', function () { self._capture(); });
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
    try { if (this.o.sfx && this.o.sfx.enabled) { this.shutterAudio.currentTime = 0; this.shutterAudio.play().catch(function () {}); } } catch (e) { /* ignore */ }
    if (this.o.sfx) this.o.sfx.vibrate([20, 25, 35]);
    var flash = this._el('#pz-flash'); if (flash) { flash.style.opacity = '1'; setTimeout(function () { flash.style.opacity = '0'; }, 120); }
    this._fitStage();
    var outW = OUT_W, outH = OUT_H;
    var cv = document.createElement('canvas'); cv.width = outW; cv.height = outH;
    var ctx = cv.getContext('2d');
    var drawCover = function (el, sw, sh, mirror) {
      if (!sw || !sh) return; var sc = Math.max(outW / sw, outH / sh), dw = sw * sc, dh = sh * sc;
      ctx.save(); if (mirror) { ctx.translate(outW, 0); ctx.scale(-1, 1); }
      ctx.drawImage(el, (outW - dw) / 2, (outH - dh) / 2, dw, dh); ctx.restore();
    };
    var video = this._el('#pz-video'), bg = this._el('#pz-bg');
    if (this.uploadedImg && !this.uploadedImg.classList.contains('hidden')) drawCover(this.uploadedImg, this.uploadedImg.naturalWidth || outW, this.uploadedImg.naturalHeight || outH, false);
    else if (this.cameraReady && video && video.videoWidth > 0) drawCover(video, video.videoWidth, video.videoHeight, this.mirror);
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
    ctx.save();
    ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.strokeStyle = 'rgba(30,20,60,0.75)'; ctx.lineWidth = 4; ctx.textAlign = 'right';
    var wm = this.t('photoWatermark');
    ctx.strokeText(wm, outW - 18, outH - 18); ctx.fillText(wm, outW - 18, outH - 18);
    ctx.restore();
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
