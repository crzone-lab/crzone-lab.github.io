// ============================================================================
//  FruitRabbit KeycapLab — Standard FruitRabbit PhotoZone
//  Same PhotoZone as the other FruitRabbit games (Orb / Juice Conveyor / Garden):
//    · full-screen overlay from the top-bar photo icon
//    · 720×1026 WYSIWYG stage (preview = saved PNG, 1:1)
//    · background: live camera (front/back) · album photo · default backdrop
//    · 21 FruitRabbit stickers — tap to add, drag, resize (pinch / handle / +/-),
//      rotate (handle / ↺ ↻), delete
//    · capture → preview → save PNG (download) / retake
//  Uses the app's i18n (window.FRTE_I18N.t) for every label.
// ============================================================================
(function () {
  "use strict";

  var OUT_W = 720, OUT_H = 1026, STICKER_PX = 78;
  var STICKER_ROOT = "assets/photozone/stickers/";
  var STICKER_FILES = [
    "sticker1.png", "sticker2.png", "sticker20.png", "sticker21.png", "sticker22.png",
    "sticker23.png", "sticker24.png", "sticker25.png", "sticker14.png", "sticker15.png",
    "sticker16.png", "sticker17.png", "sticker18.png", "sticker19.png", "sticker5.png",
    "sticker6.png", "sticker7.png", "sticker8.png", "sticker12.png", "butterfly01.png",
    "butterfly02.png"
  ];
  var STICKERS = STICKER_FILES.map(function (file, index) {
    return { src: STICKER_ROOT + file, label: "FruitRabbit sticker " + (index + 1) };
  });

  var P = {
    open: false, stream: null, facing: "user", switching: false, mirror: true,
    cameraReady: false, destroyed: false, items: [], selectedId: null, nextId: 1,
    captured: null, backdropUrl: "", stageRO: null, fitHandler: null, toastTimer: null,
    shutter: null
  };

  function t(key) {
    return (window.FRTE_I18N && window.FRTE_I18N.t(key)) || key;
  }
  function overlay() { return document.getElementById("photo-zone-overlay"); }
  function q(sel) { var ov = overlay(); return ov ? ov.querySelector(sel) : null; }

  function toast(text) {
    var old = q(".pz-toast");
    if (old) old.remove();
    var d = document.createElement("div");
    d.className = "pz-toast";
    d.textContent = text;
    var st = q("#pz-stage");
    if (st) st.appendChild(d);
    clearTimeout(P.toastTimer);
    P.toastTimer = setTimeout(function () { d.remove(); }, 2400);
  }

  function sound(kind) {
    try {
      if (kind === "shutter") {
        if (!P.shutter) P.shutter = new Audio("./assets/camera_shutter.mp3");
        P.shutter.currentTime = 0;
        P.shutter.play().catch(function () {});
      }
    } catch (e) { /* ignore */ }
  }

  // Default backdrop (used when the camera is not available): soft FruitRabbit-purple glow.
  function makeBackdrop() {
    var cv = document.createElement("canvas");
    cv.width = OUT_W; cv.height = OUT_H;
    var x = cv.getContext("2d");
    var g = x.createLinearGradient(0, 0, OUT_W, OUT_H);
    g.addColorStop(0, "#3a1670");
    g.addColorStop(0.45, "#1c2a72");
    g.addColorStop(1, "#0d1234");
    x.fillStyle = g;
    x.fillRect(0, 0, OUT_W, OUT_H);
    var cols = ["255,109,225", "131,220,255", "255,215,101", "183,156,255", "98,221,255"];
    var spots = [
      [110, 160, 250], [610, 240, 230], [360, 520, 300], [120, 780, 250], [600, 860, 280], [340, 990, 220],
      [520, 120, 160], [200, 420, 170], [640, 560, 180], [90, 600, 150]
    ];
    for (var i = 0; i < spots.length; i++) {
      var cx = spots[i][0], cy = spots[i][1], r = spots[i][2];
      var rg = x.createRadialGradient(cx, cy, 0, cx, cy, r);
      rg.addColorStop(0, "rgba(" + cols[i % cols.length] + ",.34)");
      rg.addColorStop(1, "rgba(" + cols[i % cols.length] + ",0)");
      x.fillStyle = rg;
      x.fillRect(0, 0, OUT_W, OUT_H);
    }
    // soft diagonal light band
    x.save();
    x.globalAlpha = 0.08;
    x.fillStyle = "#ffffff";
    x.translate(OUT_W / 2, OUT_H / 2);
    x.rotate(-0.5);
    x.fillRect(-OUT_W, -190, OUT_W * 2, 380);
    x.restore();
    return cv.toDataURL("image/png");
  }

  function open() {
    var ov = overlay();
    if (!ov) return;
    if (P.open) return;
    P.open = true; P.destroyed = false; P.captured = null; P.selectedId = null; P.items = []; P.nextId = 1;
    P.cameraReady = false; P.switching = false;
    P.backdropUrl = makeBackdrop();
    ov.classList.remove("hidden");
    document.body.classList.add("pz-open");
    renderShell();
    fitStage();
    startCamera();
  }

  function close() {
    if (!P.open) return;
    P.open = false; P.destroyed = true;
    stopCamera();
    if (P.stageRO) { try { P.stageRO.disconnect(); } catch (e) { /* ignore */ } P.stageRO = null; }
    if (P.fitHandler) {
      window.removeEventListener("resize", P.fitHandler);
      window.removeEventListener("orientationchange", P.fitHandler);
      P.fitHandler = null;
    }
    var ov = overlay();
    if (ov) { ov.classList.add("hidden"); ov.innerHTML = ""; }
    document.body.classList.remove("pz-open");
  }

  function fitStage() {
    if (P.destroyed) return;
    var wrap = q(".pz-stage-wrap"), st = q("#pz-stage");
    if (!wrap || !st) return;
    var rw = wrap.clientWidth, rh = wrap.clientHeight;
    if (!rw || !rh) return;
    var fw = rw, fh = fw * OUT_H / OUT_W;
    if (fh > rh) { fh = rh; fw = fh * OUT_W / OUT_H; }
    st.style.width = (Math.floor(fw * 100) / 100) + "px";
    st.style.height = (Math.floor(fh * 100) / 100) + "px";
  }

  function stopCamera() {
    if (P.stream) {
      P.stream.getTracks().forEach(function (track) {
        try { track.enabled = false; track.stop(); } catch (e) { /* ignore */ }
      });
      P.stream = null;
    }
    var v = q("#pz-video");
    if (v) {
      try { v.pause(); } catch (e) { /* ignore */ }
      v.srcObject = null;
    }
    P.cameraReady = false;
  }

  function startCamera() {
    if (P.switching) return;
    var video = q("#pz-video"), status = q("#pz-cam-fallback");
    if (!video || P.destroyed) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (status) { status.classList.remove("hidden"); fadeFallback(); }
      return;
    }
    P.switching = true;
    stopCamera();
    var done = function () { P.switching = false; };
    setTimeout(function () {
      if (P.destroyed) { done(); return; }
      navigator.mediaDevices.getUserMedia({ video: { facingMode: P.facing }, audio: false })
        .catch(function () { return navigator.mediaDevices.getUserMedia({ video: true, audio: false }); })
        .then(function (stream) {
          if (P.destroyed) {
            stream.getTracks().forEach(function (track) { track.stop(); });
            done();
            return;
          }
          P.stream = stream;
          var track = stream.getVideoTracks()[0];
          var settings = track && track.getSettings ? track.getSettings() : {};
          P.mirror = (settings.facingMode || P.facing) === "user";
          video.srcObject = stream;
          video.classList.toggle("mirrored", P.mirror);
          var pr = video.play();
          if (pr && pr.catch) pr.catch(function () {});
          P.cameraReady = true;
          if (status) status.classList.add("hidden");
          done();
        })
        .catch(function () {
          P.cameraReady = false;
          var s = q("#pz-cam-fallback");
          if (s) { s.classList.remove("hidden"); fadeFallback(); }
          done();
        });
    }, 150);
  }

  function fadeFallback() {
    setTimeout(function () {
      var s = q("#pz-cam-fallback");
      if (s) s.classList.add("fade");
      setTimeout(function () {
        var s2 = q("#pz-cam-fallback");
        if (s2) s2.classList.add("hidden");
      }, 600);
    }, 2600);
  }

  function renderShell() {
    var ov = overlay();
    ov.innerHTML =
      '<div class="pz-shell">' +
        '<div class="pz-header">' +
          '<h2 class="pz-title"><img src="assets/photozone/ui/photo.png" class="pz-title-ic" alt=""> ' + t("photoZoneTitle") + '</h2>' +
          '<div class="pz-header-btns">' +
            '<button type="button" id="pz-flip" class="pz-img-btn" title="' + t("pzFlip") + '" aria-label="' + t("pzFlip") + '"><img src="assets/photozone/ui/flip-btn.png" alt=""></button>' +
            '<button type="button" id="pz-upload-btn" class="pz-mini-btn" title="' + t("pzUpload") + '" aria-label="' + t("pzUpload") + '">🖼️</button>' +
            '<button type="button" id="pz-close" class="pz-img-btn" title="' + t("close") + '" aria-label="' + t("close") + '"><img src="assets/photozone/ui/x-btn.png" alt=""></button>' +
          '</div>' +
          '<input id="pz-file-input" type="file" accept="image/*" hidden>' +
        '</div>' +
        '<div class="pz-stage-wrap">' +
          '<div id="pz-stage" class="pz-stage">' +
            '<img id="pz-bg" class="pz-bg-fallback" alt="" draggable="false">' +
            '<video id="pz-video" class="pz-video" playsinline autoplay muted></video>' +
            '<img id="pz-uploaded-img" class="pz-uploaded hidden" alt="" draggable="false">' +
            '<img id="pz-captured-img" class="pz-captured hidden" alt="">' +
            '<div id="pz-cam-fallback" class="pz-cam-fallback hidden"><span>' + t("pzNoCam") + '</span></div>' +
            '<div id="pz-stickers-layer" class="pz-stickers-layer"></div>' +
            '<div id="pz-flash" class="pz-flash"></div>' +
          '</div>' +
        '</div>' +
        '<div id="pz-sticker-tools" class="pz-sticker-tools hidden">' +
          '<button type="button" id="pz-sz-down" class="pz-tool-btn" aria-label="smaller">➖</button>' +
          '<button type="button" id="pz-sz-up" class="pz-tool-btn" aria-label="bigger">➕</button>' +
          '<button type="button" id="pz-rot-l" class="pz-tool-btn" aria-label="rotate left">↺</button>' +
          '<button type="button" id="pz-rot-r" class="pz-tool-btn" aria-label="rotate right">↻</button>' +
          '<button type="button" id="pz-del" class="pz-tool-btn danger" aria-label="delete">🗑️</button>' +
        '</div>' +
        '<div id="pz-controls-live" class="pz-controls">' +
          '<div class="pz-tabs"><div id="pz-tab-label">🐰 ' + t("pzTab") + ' (' + STICKERS.length + ')</div>' +
          '<button type="button" id="pz-clear-stickers" class="pz-clear-btn">' + t("pzClear") + '</button></div>' +
          '<div class="pz-gift-hint" id="pz-hint">' + t("pzHint") + '</div>' +
          '<div id="pz-tray" class="pz-tray"></div>' +
          '<div class="pz-shutter-row"><button type="button" id="pz-shutter" class="pz-shutter-btn">📸 ' + t("pzCapture") + '</button></div>' +
        '</div>' +
        '<div id="pz-controls-preview" class="pz-controls hidden">' +
          '<div class="pz-preview-actions">' +
            '<button type="button" id="pz-retake" class="pz-pill-btn gold">🔄 ' + t("pzRetake") + '</button>' +
            '<button type="button" id="pz-save" class="pz-pill-btn pink">💾 ' + t("pzSave") + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    var bg = q("#pz-bg");
    if (bg) bg.src = P.backdropUrl;
    bind();
    renderTray();
    renderStickers();
  }

  function bind() {
    fitStage();
    P.fitHandler = function () { fitStage(); };
    window.addEventListener("resize", P.fitHandler);
    window.addEventListener("orientationchange", P.fitHandler);
    var wrapEl = q(".pz-stage-wrap");
    if (P.stageRO) { try { P.stageRO.disconnect(); } catch (e) { /* ignore */ } P.stageRO = null; }
    if (wrapEl && window.ResizeObserver) {
      P.stageRO = new ResizeObserver(function () { fitStage(); });
      P.stageRO.observe(wrapEl);
    }
    q("#pz-close").addEventListener("click", function () { close(); });
    q("#pz-flip").addEventListener("click", function () {
      if (P.switching) return;
      if (P.captured) backToLive();
      P.facing = P.facing === "user" ? "environment" : "user";
      startCamera();
    });
    var fi = q("#pz-file-input");
    q("#pz-upload-btn").addEventListener("click", function () { fi.click(); });
    fi.addEventListener("change", function () {
      var f = fi.files && fi.files[0];
      if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var up = q("#pz-uploaded-img");
        if (!up) return;
        up.src = rd.result;
        up.classList.remove("hidden");
        var s = q("#pz-cam-fallback");
        if (s) s.classList.add("hidden");
      };
      rd.readAsDataURL(f);
      fi.value = "";
    });
    q("#pz-clear-stickers").addEventListener("click", function () {
      P.items = []; P.selectedId = null; renderStickers();
    });
    function adj(fn) {
      var sel = null;
      P.items.forEach(function (x) { if (x.id === P.selectedId) sel = x; });
      if (!sel) return;
      fn(sel);
      renderStickers();
    }
    q("#pz-sz-down").addEventListener("click", function () { adj(function (s) { s.scale = Math.max(0.4, s.scale - 0.15); }); });
    q("#pz-sz-up").addEventListener("click", function () { adj(function (s) { s.scale = Math.min(2.6, s.scale + 0.15); }); });
    q("#pz-rot-l").addEventListener("click", function () { adj(function (s) { s.rot -= 15; }); });
    q("#pz-rot-r").addEventListener("click", function () { adj(function (s) { s.rot += 15; }); });
    q("#pz-del").addEventListener("click", function () {
      P.items = P.items.filter(function (x) { return x.id !== P.selectedId; });
      P.selectedId = null; renderStickers();
    });
    q("#pz-stage").addEventListener("pointerdown", function (e) {
      if (!e.target.closest(".pz-placed-sticker")) { P.selectedId = null; renderStickers(); }
    });
    q("#pz-shutter").addEventListener("click", capture);
    q("#pz-retake").addEventListener("click", backToLive);
    q("#pz-save").addEventListener("click", function () {
      if (!P.captured) return;
      var a = document.createElement("a");
      var url = P.captured;
      try {
        var bin = atob(P.captured.split(",")[1]);
        var bytes = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
        url = URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
      } catch (e) { /* keep the data URL */ }
      a.href = url;
      a.download = "FruitRabbit_KeycapLab_PhotoZone_" + Date.now() + ".png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (url !== P.captured) setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toast(t("pzSaved"));
    });
  }

  function backToLive() {
    P.captured = null;
    var cap = q("#pz-captured-img");
    if (cap) { cap.classList.add("hidden"); cap.removeAttribute("src"); }
    var live = q("#pz-controls-live"), prev = q("#pz-controls-preview");
    if (live) live.classList.remove("hidden");
    if (prev) prev.classList.add("hidden");
    renderStickers();
  }

  function renderTray() {
    var tray = q("#pz-tray");
    if (!tray) return;
    tray.innerHTML = STICKERS.map(function (st, i) {
      return '<button type="button" class="pz-tray-item" data-idx="' + i + '" data-src="' + st.src + '" aria-label="' + st.label + '" title="' + st.label + '">' +
        '<img src="' + st.src + '" alt="" draggable="false"></button>';
    }).join("");
    Array.prototype.forEach.call(tray.querySelectorAll(".pz-tray-item"), function (btn) {
      btn.addEventListener("click", function () {
        var id = P.nextId;
        P.nextId += 1;
        // Spread new stickers over 6 spots so several added in a row do not stack on one point.
        var slot = (id - 1) % 6;
        P.items.push({
          id: id, src: btn.dataset.src,
          x: 50 + ((slot % 3) - 1) * 17, y: 42 + Math.floor(slot / 3) * 20,
          scale: 1, rot: 0
        });
        P.selectedId = id;
        renderStickers();
      });
    });
  }

  function renderStickers() {
    var layer = q("#pz-stickers-layer"), tools = q("#pz-sticker-tools");
    if (!layer) return;
    layer.innerHTML = "";
    if (P.captured) {
      if (tools) tools.classList.add("hidden");
      fitStage();
      return;
    }
    var stageEl = q("#pz-stage");
    P.items.forEach(function (st) {
      var el = document.createElement("div");
      var isSel = st.id === P.selectedId;
      el.className = "pz-placed-sticker" + (isSel ? " selected" : "");
      el.dataset.id = String(st.id);
      el.style.left = st.x + "%";
      el.style.top = st.y + "%";
      el.style.transform = "translate(-50%,-50%) scale(" + st.scale + ") rotate(" + st.rot + "deg)";
      el.innerHTML = '<img src="' + st.src + '" alt="" draggable="false">' +
        (isSel ? '<button type="button" class="pz-h-del" aria-label="delete">✕</button><span class="pz-h-resize" title="Resize &amp; Rotate">⤢</span>' : "");
      var del = el.querySelector(".pz-h-del");
      if (del) del.addEventListener("pointerdown", function (e) {
        e.stopPropagation(); e.preventDefault();
        P.items = P.items.filter(function (x) { return x.id !== st.id; });
        P.selectedId = null; renderStickers();
      });
      var rz = el.querySelector(".pz-h-resize");
      if (rz) rz.addEventListener("pointerdown", function (e) {
        e.stopPropagation(); e.preventDefault();
        var rect = stageEl.getBoundingClientRect();
        var cx = rect.left + (st.x / 100) * rect.width;
        var cy = rect.top + (st.y / 100) * rect.height;
        var startDist = Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy));
        var startAng = Math.atan2(e.clientY - cy, e.clientX - cx);
        var startScale = st.scale, startRot = st.rot;
        var mv = function (ev) {
          var curDist = Math.max(12, Math.hypot(ev.clientX - cx, ev.clientY - cy));
          var curAng = Math.atan2(ev.clientY - cy, ev.clientX - cx);
          st.scale = Math.max(0.4, Math.min(2.8, startScale * (curDist / startDist)));
          st.rot = startRot + ((curAng - startAng) * 180) / Math.PI;
          el.style.transform = "translate(-50%,-50%) scale(" + st.scale + ") rotate(" + st.rot + "deg)";
        };
        var up = function () {
          window.removeEventListener("pointermove", mv);
          window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", mv);
        window.addEventListener("pointerup", up);
      });
      el.addEventListener("pointerdown", function (e) {
        e.stopPropagation();
        var needRender = P.selectedId !== st.id;
        P.selectedId = st.id;
        if (needRender) { renderStickers(); return; }
        var rect = stageEl.getBoundingClientRect();
        var sx = e.clientX, sy = e.clientY, ox = st.x, oy = st.y;
        var mv = function (ev) {
          st.x = Math.max(4, Math.min(96, ox + ((ev.clientX - sx) / rect.width) * 100));
          st.y = Math.max(4, Math.min(96, oy + ((ev.clientY - sy) / rect.height) * 100));
          el.style.left = st.x + "%";
          el.style.top = st.y + "%";
        };
        var up = function () {
          window.removeEventListener("pointermove", mv);
          window.removeEventListener("pointerup", up);
        };
        window.addEventListener("pointermove", mv);
        window.addEventListener("pointerup", up);
      });
      layer.appendChild(el);
    });
    if (tools) tools.classList.toggle("hidden", P.selectedId === null);
    fitStage();
  }

  function capture() {
    sound("shutter");
    var flash = q("#pz-flash");
    if (flash) { flash.style.opacity = "1"; setTimeout(function () { flash.style.opacity = "0"; }, 120); }
    fitStage();
    var outW = OUT_W, outH = OUT_H;
    var cv = document.createElement("canvas");
    cv.width = outW; cv.height = outH;
    var ctx = cv.getContext("2d");
    var drawCover = function (el, sw, sh, mirror) {
      var sc = Math.max(outW / sw, outH / sh), dw = sw * sc, dh = sh * sc;
      ctx.save();
      if (mirror) { ctx.translate(outW, 0); ctx.scale(-1, 1); }
      ctx.drawImage(el, (outW - dw) / 2, (outH - dh) / 2, dw, dh);
      ctx.restore();
    };
    var video = q("#pz-video"), bg = q("#pz-bg"), uploaded = q("#pz-uploaded-img");
    if (uploaded && uploaded.classList.contains("hidden") === false && uploaded.complete && uploaded.naturalWidth) {
      drawCover(uploaded, uploaded.naturalWidth, uploaded.naturalHeight, false);
    } else if (P.cameraReady && video && video.videoWidth > 0) {
      drawCover(video, video.videoWidth, video.videoHeight, P.mirror);
    } else if (bg && bg.complete && bg.naturalWidth) {
      drawCover(bg, bg.naturalWidth, bg.naturalHeight, false);
    }
    var rect = q("#pz-stage").getBoundingClientRect();
    var basePx = (STICKER_PX / rect.width) * outW;
    var chain = Promise.resolve();
    P.items.forEach(function (st) {
      chain = chain.then(function () {
        return new Promise(function (res) {
          var im = new Image();
          im.onload = function () { res(im); };
          im.onerror = function () { res(null); };
          im.src = st.src;
        }).then(function (im) {
          if (!im) return;
          var sz = basePx * st.scale;
          ctx.save();
          ctx.translate((st.x / 100) * outW, (st.y / 100) * outH);
          ctx.rotate((st.rot * Math.PI) / 180);
          ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz);
          ctx.restore();
        });
      });
    });
    chain.then(function () {
      if (!P.open) return;
      ctx.save();
      ctx.font = "bold 22px sans-serif";
      ctx.fillStyle = "rgba(255,255,255,.92)";
      ctx.strokeStyle = "rgba(40,30,60,.7)";
      ctx.lineWidth = 4;
      ctx.textAlign = "right";
      ctx.strokeText(t("pzWatermark"), outW - 18, outH - 18);
      ctx.fillText(t("pzWatermark"), outW - 18, outH - 18);
      ctx.restore();
      P.captured = cv.toDataURL("image/png");
      var prev = q("#pz-captured-img");
      if (prev) { prev.src = P.captured; prev.classList.remove("hidden"); }
      var live = q("#pz-controls-live"), preview = q("#pz-controls-preview");
      if (live) live.classList.add("hidden");
      if (preview) preview.classList.remove("hidden");
      renderStickers();
    });
  }

  window.KeycapPhotoZone = {
    open: open,
    close: close,
    isOpen: function () { return P.open; },
    OUT_W: OUT_W,
    OUT_H: OUT_H
  };
})();
