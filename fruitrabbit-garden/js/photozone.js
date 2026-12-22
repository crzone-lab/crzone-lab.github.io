/* 과일토끼 꾸미기 가든 — 표준 포토존 모달
   기존 과일토끼 게임(《과일토끼 스카이 엔젤》)의 포토존을 그대로 이식:
   · 상단 헤더 📷 아이콘으로 열기 · 카메라 전환 / 앨범 사진 / 가든 배경 · 스티커 21종(기본 1종 활성, 나머지는 과일 코인으로 해금)
   · 스티커 드래그·크기·회전·삭제 · 720×1026 PNG 저장 */
(function () {
  'use strict';
  var G = window.G;

  // 스티커 21종 세트 (스카이 엔젤 포토존과 같은 파일·순서) — 첫 1종 무료, 나머지는 과일 코인으로 해금
  var PZ_PRICES = [0, 30, 40, 50, 60, 80, 100, 120, 150, 180, 220, 260, 300, 360, 420, 500, 600, 700, 850, 1000, 1200];
  var PZ_FILES = [
    ['sticker1.png', 'stk_peach'], ['sticker2.png', 'stk_bubble'], ['sticker20.png', 'stk_hug'],
    ['sticker21.png', 'stk_heart'], ['sticker22.png', 'stk_watermelon'], ['sticker23.png', 'stk_beach'],
    ['sticker24.png', 'stk_grumpy'], ['sticker25.png', 'stk_curious'], ['sticker14.png', 'stk_pout'],
    ['sticker15.png', 'stk_tummy'], ['sticker16.png', 'stk_banana'], ['sticker17.png', 'stk_orange'],
    ['sticker18.png', 'stk_party'], ['sticker19.png', 'stk_strawberry_nap'], ['sticker5.png', 'stk_camp'],
    ['sticker6.png', 'stk_run'], ['sticker7.png', 'stk_slip'], ['sticker8.png', 'stk_pancake'],
    ['sticker12.png', 'stk_lemon'], ['butterfly01.png', 'stk_butterfly_red'], ['butterfly02.png', 'stk_butterfly_spot']
  ];
  G.PZ_STICKERS = PZ_FILES.map(function (f, i) {
    return { id: i + 1, key: 'pz_sticker_' + (i + 1), src: 'assets/stickers/' + f[0], nameKey: f[1], price: PZ_PRICES[i] || 0 };
  });

  // 저장 PNG 캔버스 기준 (v11 WYSIWYG) — 미리보기 무대(#pz-stage)를 이 비율 그대로 맞춰 미리보기 = 촬영 결과
  var OUT_W = 720, OUT_H = 1026, STICKER_PX = 78;

  var P = {
    ctx: null, overlay: null, stream: null, facingMode: 'user', stickers: [], selectedId: null,
    capturedDataUrl: null, uploadedImg: null, cameraReady: false, isSwitching: false, isDestroyed: false,
    isMirror: true, currentDeviceId: null, nextId: 1, shutterAudio: null, bgUrl: '', stageRO: null
  };

  function t(k, vars) { return P.ctx.t(k, vars); }
  function sfx(name, arg) { try { if (P.ctx.sfx && typeof P.ctx.sfx[name] === 'function') P.ctx.sfx[name](arg); } catch (e) { /* ignore */ } }
  function stickerUnlocked(st) { return st.price === 0 || P.ctx.isUnlocked(st.key); }
  function unlockedCount() { var n = 0; G.PZ_STICKERS.forEach(function (st) { if (stickerUnlocked(st)) n++; }); return n; }
  function $(sel) { return P.overlay ? P.overlay.querySelector(sel) : null; }

  function open(ctx) {
    P.ctx = ctx;
    P.overlay = document.getElementById('photo-zone-overlay');
    if (!P.overlay) return;
    P.capturedDataUrl = null; P.selectedId = null; P.stickers = []; P.isDestroyed = false;
    P.cameraReady = false; P.uploadedImg = null; P.nextId = 1;
    P.bgUrl = (ctx.getBg && ctx.getBg()) || '';
    if (!P.shutterAudio) { try { P.shutterAudio = new Audio('assets/audio/camera_shutter.mp3'); } catch (e) { P.shutterAudio = null; } }
    P.overlay.classList.remove('hidden');
    document.body.classList.add('pz-open');
    sfx('pop');
    _renderShell();
    _startCamera();
  }

  function close() {
    P.isDestroyed = true;
    _stopCamera();
    if (P.stageRO) { try { P.stageRO.disconnect(); } catch (e) { /* ignore */ } P.stageRO = null; }
    window.removeEventListener('resize', _fitStage);
    window.removeEventListener('orientationchange', _fitStage);
    if (P.overlay) { P.overlay.classList.add('hidden'); P.overlay.innerHTML = ''; }
    document.body.classList.remove('pz-open');
  }

  // 무대(#pz-stage)를 720:1026 비율로 꽉 차게 맞춘다 (남는 공간은 위·아래 여백)
  function _fitStage() {
    if (P.isDestroyed) return;
    var wrap = $('.pz-stage-wrap'), st = $('#pz-stage');
    if (!wrap || !st) return;
    var rw = wrap.clientWidth, rh = wrap.clientHeight;
    if (!rw || !rh) return;
    var fw = rw, fh = fw * OUT_H / OUT_W;
    if (fh > rh) { fh = rh; fw = fh * OUT_W / OUT_H; }
    st.style.width = (Math.floor(fw * 100) / 100) + 'px';
    st.style.height = (Math.floor(fh * 100) / 100) + 'px';
  }
  function isOpen() { return !!(P.overlay && !P.overlay.classList.contains('hidden')); }

  function _stopCamera() {
    if (P.stream) {
      P.stream.getTracks().forEach(function (tr) { try { tr.enabled = false; tr.stop(); } catch (e) { /* ignore */ } });
      P.stream = null;
    }
    var video = $('#pz-video');
    if (video) { try { video.pause(); } catch (e) { /* ignore */ } video.srcObject = null; }
    P.cameraReady = false;
  }

  function _startCamera() {
    if (P.isSwitching) return;
    P.isSwitching = true;
    var video = $('#pz-video'), statusEl = $('#pz-cam-fallback');
    if (!video || P.isDestroyed) { P.isSwitching = false; return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (statusEl) statusEl.classList.remove('hidden');
      P.isSwitching = false; return;
    }
    var prevId = P.currentDeviceId;
    if (P.stream) { var tr0 = P.stream.getVideoTracks()[0]; prevId = (tr0 && tr0.getSettings && tr0.getSettings().deviceId) || prevId; }
    navigator.mediaDevices.enumerateDevices().then(function (all) {
      var devices = all.filter(function (d) { return d.kind === 'videoinput'; });
      _stopCamera();
      return new Promise(function (r) { setTimeout(r, 120); }).then(function () {
        if (P.isDestroyed) return null;
        var tries = [];
        if (P.facingMode === 'environment' && devices.length > 1) {
          var back = devices.filter(function (d) { return /back|rear|environment/i.test(d.label) && d.deviceId !== prevId; })[0]
            || devices.filter(function (d) { return d.deviceId !== prevId; })[0];
          if (back) tries.push({ video: { deviceId: { exact: back.deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false });
        }
        tries.push({ video: { facingMode: { exact: P.facingMode } }, audio: false });
        tries.push({ video: { facingMode: P.facingMode }, audio: false });
        tries.push({ video: true, audio: false });
        return (function next(i) {
          if (i >= tries.length) return Promise.resolve(null);
          return navigator.mediaDevices.getUserMedia(tries[i]).catch(function () { return next(i + 1); });
        })(0);
      }).then(function (stream) {
        if (P.isDestroyed) { if (stream) stream.getTracks().forEach(function (tr) { tr.stop(); }); return; }
        if (!stream) {
          P.cameraReady = false;
          var fb = $('#pz-cam-fallback'); if (fb) fb.classList.remove('hidden');
          return;
        }
        P.stream = stream;
        var track = stream.getVideoTracks()[0];
        var settings = track && track.getSettings ? track.getSettings() : {};
        P.currentDeviceId = settings.deviceId || null;
        var actualFacing = settings.facingMode || P.facingMode;
        P.isMirror = actualFacing === 'user';
        video.srcObject = stream;
        video.classList.toggle('mirrored', P.isMirror);
        video.play().catch(function () {});
        P.cameraReady = true;
        if (statusEl) statusEl.classList.add('hidden');
      });
    }).catch(function () {
      P.cameraReady = false;
      if (statusEl) statusEl.classList.remove('hidden');
    }).then(function () { P.isSwitching = false; });
  }

  function _renderShell() {
    var unlocked = unlockedCount();
    P.overlay.innerHTML =
      '<div class="pz-shell">' +
        '<div class="pz-header">' +
          '<h2 class="pz-title"><img src="assets/ui/photo.png" class="pz-title-ic" alt=""> ' + t('photoTitle') + '</h2>' +
          '<div class="pz-header-btns">' +
            '<button id="pz-flip" class="pz-img-btn" title="' + t('photoFlip') + '"><img src="assets/ui/flip-btn.png" alt="flip"></button>' +
            '<button id="pz-upload-btn" class="pz-mini-btn" title="' + t('photoUpload') + '">🖼️</button>' +
            '<button id="pz-close" class="pz-img-btn" title="' + t('close') + '"><img src="assets/ui/x-btn.png" alt="close"></button>' +
          '</div>' +
          '<input id="pz-file-input" type="file" accept="image/*" class="hidden" style="display:none">' +
        '</div>' +
        '<div class="pz-stage-wrap">' +
        '<div id="pz-stage" class="pz-stage">' +
          '<img id="pz-bg" src="' + P.bgUrl + '" class="pz-bg-fallback" alt="">' +
          '<video id="pz-video" class="pz-video" playsinline autoplay muted></video>' +
          '<img id="pz-uploaded-img" class="pz-uploaded hidden" alt="">' +
          '<img id="pz-captured-img" class="pz-captured hidden" alt="">' +
          '<div id="pz-cam-fallback" class="pz-cam-fallback hidden"><span>' + t('photoNoCam') + '</span></div>' +
          '<div id="pz-stickers-layer" class="pz-stickers-layer"></div>' +
          '<div id="pz-flash" class="pz-flash"></div>' +
        '</div>' +
        '</div>' +
        '<div id="pz-sticker-tools" class="pz-sticker-tools hidden">' +
          '<button id="pz-sz-down" class="pz-tool-btn">➖</button>' +
          '<button id="pz-sz-up" class="pz-tool-btn">➕</button>' +
          '<button id="pz-rot-l" class="pz-tool-btn">↺</button>' +
          '<button id="pz-rot-r" class="pz-tool-btn">↻</button>' +
          '<button id="pz-del" class="pz-tool-btn danger">🗑️</button>' +
        '</div>' +
        '<div id="pz-controls-live" class="pz-controls">' +
          '<div class="pz-tabs">' +
            '<div class="pz-tab-btn active">🐰 ' + t('photoTabRabbits') + ' (' + unlocked + '/' + G.PZ_STICKERS.length + ')</div>' +
            '<button id="pz-clear-stickers" class="pz-clear-btn">' + t('photoClear') + '</button>' +
          '</div>' +
          '<div class="pz-gift-hint">🎁 <span id="pz-gift-hint-txt"></span></div>' +
          '<div id="pz-tray" class="pz-tray"></div>' +
          '<div class="pz-shutter-row"><button id="pz-shutter" class="pz-shutter-btn">📸 ' + t('photoCapture') + '</button></div>' +
        '</div>' +
        '<div id="pz-controls-preview" class="pz-controls hidden">' +
          '<div class="pz-preview-actions">' +
            '<button id="pz-retake" class="action-pill-btn gold">🔄 ' + t('photoRetake') + '</button>' +
            '<button id="pz-save" class="action-pill-btn pink">💾 ' + t('photoSave') + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    _bindEvents();
    _fitStage();
    _renderTray();
    _renderStickers();
  }

  function _bindEvents() {
    _fitStage();
    window.addEventListener('resize', _fitStage);
    window.addEventListener('orientationchange', _fitStage);
    var wrap = $('.pz-stage-wrap');
    if (wrap && window.ResizeObserver) {
      P.stageRO = new ResizeObserver(function () { _fitStage(); });
      P.stageRO.observe(wrap);
    }
    $('#pz-close').addEventListener('click', function () { sfx('click'); close(); });
    $('#pz-flip').addEventListener('click', function () {
      if (P.isSwitching) return;
      if (P.capturedDataUrl) {
        P.capturedDataUrl = null;
        $('#pz-captured-img').classList.add('hidden');
        $('#pz-controls-live').classList.remove('hidden');
        $('#pz-controls-preview').classList.add('hidden');
      }
      P.facingMode = P.facingMode === 'user' ? 'environment' : 'user';
      sfx('click');
      _startCamera();
    });
    var fi = $('#pz-file-input');
    $('#pz-upload-btn').addEventListener('click', function () { fi.click(); });
    fi.addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var up = $('#pz-uploaded-img');
        up.src = rd.result; up.classList.remove('hidden'); P.uploadedImg = up;
        var s = $('#pz-cam-fallback'); if (s) s.classList.add('hidden');
      };
      rd.readAsDataURL(f);
    });
    $('#pz-clear-stickers').addEventListener('click', function () { P.stickers = []; P.selectedId = null; _renderStickers(); });
    function adj(fn) { var s = P.stickers.filter(function (x) { return x.id === P.selectedId; })[0]; if (!s) return; fn(s); sfx('click'); _renderStickers(); }
    $('#pz-sz-down').addEventListener('click', function () { adj(function (s) { s.scale = Math.max(0.4, s.scale - 0.15); }); });
    $('#pz-sz-up').addEventListener('click', function () { adj(function (s) { s.scale = Math.min(2.6, s.scale + 0.15); }); });
    $('#pz-rot-l').addEventListener('click', function () { adj(function (s) { s.rot -= 15; }); });
    $('#pz-rot-r').addEventListener('click', function () { adj(function (s) { s.rot += 15; }); });
    $('#pz-del').addEventListener('click', function () { P.stickers = P.stickers.filter(function (x) { return x.id !== P.selectedId; }); P.selectedId = null; _renderStickers(); });
    $('#pz-stage').addEventListener('pointerdown', function (e) {
      if (!e.target.closest('.pz-placed-sticker')) { P.selectedId = null; _renderStickers(); }
    });
    $('#pz-shutter').addEventListener('click', function () { _capturePhoto(); });
    $('#pz-retake').addEventListener('click', function () {
      P.capturedDataUrl = null;
      $('#pz-captured-img').classList.add('hidden');
      $('#pz-controls-live').classList.remove('hidden');
      $('#pz-controls-preview').classList.add('hidden');
      _renderStickers();
    });
    $('#pz-save').addEventListener('click', function () {
      if (!P.capturedDataUrl) return;
      var a = document.createElement('a');
      var url = P.capturedDataUrl;
      try {
        var bin = atob(P.capturedDataUrl.split(',')[1]);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
      } catch (e) { /* fall back to the data URL */ }
      a.href = url; a.download = 'fruitrabbit_dressup_garden_' + Date.now() + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      if (url !== P.capturedDataUrl) setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      sfx('success');
      if (P.ctx.onSaved) { try { P.ctx.onSaved(); } catch (e) { /* ignore */ } }
    });
  }

  function _renderTray() {
    var tray = $('#pz-tray'), hint = $('#pz-gift-hint-txt');
    if (!tray) return;
    var unlocked = unlockedCount();
    if (hint) hint.textContent = unlocked >= G.PZ_STICKERS.length ? t('stickerAllUnlocked') : t('pzHint');
    var tab = P.overlay.querySelector('.pz-tab-btn');
    if (tab) tab.textContent = '🐰 ' + t('photoTabRabbits') + ' (' + unlocked + '/' + G.PZ_STICKERS.length + ')';
    tray.innerHTML = G.PZ_STICKERS.map(function (st) {
      var ok = stickerUnlocked(st);
      var name = t(st.nameKey);
      var tip = ok ? name : (t('locked') + ' · ' + name + ' · 🍓 ' + st.price);
      return '<button type="button" class="pz-tray-item ' + (ok ? '' : 'locked') + '" data-src="' + st.src + '" data-id="' + st.id + '" data-locked="' + (ok ? '0' : '1') + '" data-req="' + st.price + '" title="' + tip + '" aria-label="' + tip + '">' +
        '<img src="' + st.src + '" alt="' + name + '" draggable="false">' +
        (ok ? '' : '<span class="pz-lock-req">🔒' + st.price + '</span>') +
        '</button>';
    }).join('');
    tray.querySelectorAll('.pz-tray-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var st = G.PZ_STICKERS[Number(btn.getAttribute('data-id')) - 1];
        if (!st) return;
        if (btn.getAttribute('data-locked') === '1') {
          // 과일 코인으로 해금 (꾸미기 가든의 기존 해금 모달 사용)
          P.ctx.requestUnlock(st, function () { _renderTray(); });
          return;
        }
        var id = P.nextId++;
        P.stickers.push({ id: id, src: btn.getAttribute('data-src'), x: 50 + (Math.random() * 16 - 8), y: 48 + (Math.random() * 16 - 8), scale: 1, rot: 0 });
        P.selectedId = id; sfx('click'); _renderStickers();
      });
    });
  }

  function _renderStickers() {
    var layer = $('#pz-stickers-layer'), tools = $('#pz-sticker-tools');
    if (!layer) return;
    layer.innerHTML = '';
    if (P.capturedDataUrl) { if (tools) tools.classList.add('hidden'); _fitStage(); return; }
    var stage = $('#pz-stage');
    P.stickers.forEach(function (st) {
      var el = document.createElement('div');
      var isSel = st.id === P.selectedId;
      el.className = 'pz-placed-sticker' + (isSel ? ' selected' : '');
      el.style.left = st.x + '%'; el.style.top = st.y + '%';
      el.style.transform = 'translate(-50%,-50%) scale(' + st.scale + ') rotate(' + st.rot + 'deg)';
      el.innerHTML = '<img src="' + st.src + '" alt="" draggable="false">' +
        (isSel ? '<button type="button" class="pz-h-del" title="Delete">✕</button><span class="pz-h-resize" title="Resize & Rotate">⤢</span>' : '');
      var del = el.querySelector('.pz-h-del');
      if (del) del.addEventListener('pointerdown', function (e) {
        e.stopPropagation(); e.preventDefault();
        P.stickers = P.stickers.filter(function (x) { return x.id !== st.id; });
        P.selectedId = null; _renderStickers();
      });
      var rz = el.querySelector('.pz-h-resize');
      if (rz) rz.addEventListener('pointerdown', function (e) {
        e.stopPropagation(); e.preventDefault();
        var rect = stage.getBoundingClientRect();
        var cx = rect.left + (st.x / 100) * rect.width;
        var cy = rect.top + (st.y / 100) * rect.height;
        var startDist = Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy));
        var startAng = Math.atan2(e.clientY - cy, e.clientX - cx);
        var startScale = st.scale, startRot = st.rot;
        function mv(ev) {
          var curDist = Math.max(12, Math.hypot(ev.clientX - cx, ev.clientY - cy));
          var curAng = Math.atan2(ev.clientY - cy, ev.clientX - cx);
          st.scale = Math.max(0.4, Math.min(2.8, startScale * (curDist / startDist)));
          st.rot = startRot + ((curAng - startAng) * 180) / Math.PI;
          el.style.transform = 'translate(-50%,-50%) scale(' + st.scale + ') rotate(' + st.rot + 'deg)';
        }
        function up() { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      });
      el.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
        var needRender = P.selectedId !== st.id;
        P.selectedId = st.id;
        if (tools) tools.classList.remove('hidden');
        if (needRender) { _renderStickers(); return; }
        var rect = stage.getBoundingClientRect();
        var sx = e.clientX, sy = e.clientY, ox = st.x, oy = st.y;
        function mv(ev) {
          st.x = Math.max(4, Math.min(96, ox + ((ev.clientX - sx) / rect.width) * 100));
          st.y = Math.max(4, Math.min(96, oy + ((ev.clientY - sy) / rect.height) * 100));
          el.style.left = st.x + '%'; el.style.top = st.y + '%';
        }
        function up() { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); }
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      });
      layer.appendChild(el);
    });
    if (tools) tools.classList.toggle('hidden', P.selectedId === null);
    _fitStage(); // 스티커 도구 줄이 나타나/사라져도 무대 비율·크기 고정
  }

  function _capturePhoto() {
    if (!P.ctx.isMuted || !P.ctx.isMuted()) {
      if (P.shutterAudio) { try { P.shutterAudio.currentTime = 0; P.shutterAudio.play().catch(function () {}); } catch (e) { /* ignore */ } }
    }
    try { if (navigator.vibrate) navigator.vibrate([20, 25, 35]); } catch (e) { /* ignore */ }
    var outW = OUT_W, outH = OUT_H;
    _fitStage();
    var cv = document.createElement('canvas'); cv.width = outW; cv.height = outH;
    var ctx = cv.getContext('2d');
    function drawCover(el, sw, sh, mirror) {
      var sc = Math.max(outW / sw, outH / sh), dw = sw * sc, dh = sh * sc;
      ctx.save(); if (mirror) { ctx.translate(outW, 0); ctx.scale(-1, 1); }
      ctx.drawImage(el, (outW - dw) / 2, (outH - dh) / 2, dw, dh); ctx.restore();
    }
    var video = $('#pz-video'), bg = $('#pz-bg');
    if (P.uploadedImg && !P.uploadedImg.classList.contains('hidden')) {
      drawCover(P.uploadedImg, P.uploadedImg.naturalWidth || outW, P.uploadedImg.naturalHeight || outH);
    } else if (P.cameraReady && video.videoWidth > 0) {
      drawCover(video, video.videoWidth, video.videoHeight, P.isMirror);
    } else if (bg && bg.complete && bg.naturalWidth > 0) {
      drawCover(bg, bg.naturalWidth || outW, bg.naturalHeight || outH);
    }
    var stage = $('#pz-stage');
    var rect = stage.getBoundingClientRect();
    // 무대가 720:1026 비율 프레임이므로 스티커 78px 박스의 상대 크기(78/rect.width)가 캔버스에서도 그대로 유지된다
    var basePx = (STICKER_PX / rect.width) * outW;
    var list = P.stickers.slice();
    return list.reduce(function (p, st) {
      return p.then(function () {
        return new Promise(function (res) {
          var im = new Image();
          im.onload = function () {
            var sz = basePx * st.scale;
            ctx.save(); ctx.translate((st.x / 100) * outW, (st.y / 100) * outH); ctx.rotate((st.rot * Math.PI) / 180);
            ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); ctx.restore(); res();
          };
          im.onerror = function () { res(); };
          im.src = st.src;
        });
      });
    }, Promise.resolve()).then(function () {
      ctx.save();
      ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.strokeStyle = 'rgba(40,30,60,0.7)'; ctx.lineWidth = 4; ctx.textAlign = 'right';
      ctx.strokeText('FruitRabbit: Dress-Up Garden', outW - 18, outH - 18);
      ctx.fillText('FruitRabbit: Dress-Up Garden', outW - 18, outH - 18);
      ctx.restore();
      P.capturedDataUrl = cv.toDataURL('image/png');
      var prev = $('#pz-captured-img');
      prev.src = P.capturedDataUrl; prev.classList.remove('hidden');
      $('#pz-controls-live').classList.add('hidden');
      $('#pz-controls-preview').classList.remove('hidden');
      _renderStickers();
    });
  }

  G.PhotoZone = { open: open, close: close, isOpen: isOpen };
})();
