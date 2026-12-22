/* 과일토끼 꾸미기 가든 — 유저 그림 업로드 처리 (100% 브라우저 클라이언트)
   - PNG 알파 보존
   - 흰/단색 종이 배경은 테두리에서 시작하는 Flood-Fill(BFS)로 자동 제거 (캐릭터 안쪽 흰색은 유지!)
   - 경계 1~2px 알파 페더링(안티에일리어싱)
   - 투명 여백 자동 트리밍(auto-crop) → 투명 PNG dataURL 반환 */
(function () {
  'use strict';
  var G = window.G || (window.G = {});

  function loadImage(src) {
    return new Promise(function (res, rej) {
      var im = new Image();
      im.onload = function () { res(im); };
      im.onerror = function () { rej(new Error('image load failed')); };
      im.crossOrigin = 'anonymous';
      im.src = src;
    });
  }
  function fileToDataUrl(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () { res(fr.result); };
      fr.onerror = function () { rej(new Error('read failed')); };
      fr.readAsDataURL(file);
    });
  }

  /* opts: { autoRemove:boolean, sens:0..1, maxDim:number }  →  { dataUrl, w, h, hadAlpha, removedRatio, ms } */
  function process(img, opts) {
    opts = opts || {};
    var t0 = Date.now();
    var maxDim = opts.maxDim || 560;
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var scale = Math.min(1, maxDim / Math.max(iw, ih));
    var w = Math.max(1, Math.round(iw * scale)), h = Math.max(1, Math.round(ih * scale));
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    var id = ctx.getImageData(0, 0, w, h);
    var d = id.data, N = w * h;

    // 1) 이미 알파가 있는 PNG인지 확인
    var transparentPx = 0;
    for (var i = 3; i < d.length; i += 4) if (d[i] < 250) transparentPx++;
    var hadAlpha = transparentPx > N * 0.01;
    var removed = 0;

    if (opts.autoRemove && !hadAlpha) {
      // 테두리 픽셀들로 배경색 추정
      var r = 0, g = 0, b = 0, n = 0;
      var step = Math.max(1, Math.round(Math.min(w, h) / 60));
      var x, y;
      function add(xx, yy) { var k = (yy * w + xx) * 4; r += d[k]; g += d[k + 1]; b += d[k + 2]; n++; }
      for (x = 0; x < w; x += step) { add(x, 0); add(x, h - 1); }
      for (y = 0; y < h; y += step) { add(0, y); add(w - 1, y); }
      r /= n; g /= n; b /= n;

      var sens = Math.max(0, Math.min(1, opts.sens == null ? 0.55 : opts.sens));
      var tol = 16 + sens * 118;           // RGB 거리 임계값 (16 ~ 134)
      var tol2 = tol * tol;
      var dist2 = new Float32Array(N);
      for (var p = 0, k2 = 0; p < N; p++, k2 += 4) {
        var dr = d[k2] - r, dg = d[k2 + 1] - g, db = d[k2 + 2] - b;
        dist2[p] = dr * dr + dg * dg + db * db;
      }
      // 4-이웃 BFS (테두리 시드 + 연결된 유사 배경색만)
      var bgMask = new Uint8Array(N);
      var queue = new Int32Array(N), qh = 0, qt = 0;
      function seed(idx) { if (dist2[idx] < tol2) { bgMask[idx] = 1; queue[qt++] = idx; } }
      for (x = 0; x < w; x++) { seed(x); seed((h - 1) * w + x); }
      for (y = 0; y < h; y++) { seed(y * w); seed(y * w + w - 1); }
      while (qh < qt) {
        var cur = queue[qh++];
        var cx = cur % w, cy = (cur / w) | 0;
        if (cx > 0) { var j = cur - 1; if (!bgMask[j] && dist2[j] < tol2) { bgMask[j] = 1; queue[qt++] = j; } }
        if (cx < w - 1) { var j2 = cur + 1; if (!bgMask[j2] && dist2[j2] < tol2) { bgMask[j2] = 1; queue[qt++] = j2; } }
        if (cy > 0) { var j3 = cur - w; if (!bgMask[j3] && dist2[j3] < tol2) { bgMask[j3] = 1; queue[qt++] = j3; } }
        if (cy < h - 1) { var j4 = cur + w; if (!bgMask[j4] && dist2[j4] < tol2) { bgMask[j4] = 1; queue[qt++] = j4; } }
      }
      // 배경 → 알파 0
      for (var q = 0; q < N; q++) if (bgMask[q]) { d[q * 4 + 3] = 0; removed++; }
      // 경계 페더링: 배경과 맞닿은(1~2px) 픽셀은 색 거리에 따라 부분 알파
      var near = new Uint8Array(N);
      for (var q2 = 0; q2 < N; q2++) {
        if (!bgMask[q2]) continue;
        var bx = q2 % w, by = (q2 / w) | 0;
        for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) {
          var nx = bx + dx, ny = by + dy;
          if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
          var ni = ny * w + nx;
          if (!bgMask[ni]) near[ni] = (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) ? 2 : Math.max(near[ni], 1);
        }
      }
      var fLo = tol * 0.55, fSpan = Math.max(1, tol * 1.15 - fLo);
      for (var q3 = 0; q3 < N; q3++) {
        if (!near[q3]) continue;
        var dist = Math.sqrt(dist2[q3]);
        var f = Math.max(0, Math.min(1, (dist - fLo) / fSpan));
        if (near[q3] === 1) f = Math.min(1, f + 0.32);
        var a = Math.round(255 * f);
        if (a < d[q3 * 4 + 3]) d[q3 * 4 + 3] = a;
      }
    }
    ctx.putImageData(id, 0, 0);

    // 2) 투명 여백 자동 트리밍
    var minX = w, minY = h, maxX = -1, maxY = -1;
    for (var ty = 0; ty < h; ty++) for (var tx = 0; tx < w; tx++) {
      if (d[(ty * w + tx) * 4 + 3] > 12) { if (tx < minX) minX = tx; if (tx > maxX) maxX = tx; if (ty < minY) minY = ty; if (ty > maxY) maxY = ty; }
    }
    var outCv, outW, outH;
    if (maxX < minX) { outCv = cv; outW = w; outH = h; }
    else {
      var pad = 3;
      minX = Math.max(0, minX - pad); minY = Math.max(0, minY - pad);
      maxX = Math.min(w - 1, maxX + pad); maxY = Math.min(h - 1, maxY + pad);
      outW = maxX - minX + 1; outH = maxY - minY + 1;
      outCv = document.createElement('canvas'); outCv.width = outW; outCv.height = outH;
      outCv.getContext('2d').drawImage(cv, minX, minY, outW, outH, 0, 0, outW, outH);
    }
    return {
      dataUrl: outCv.toDataURL('image/png'),
      w: outW, h: outH, hadAlpha: hadAlpha,
      removedRatio: N ? removed / N : 0,
      ms: Date.now() - t0, sens: opts.sens == null ? 0.55 : opts.sens, autoRemove: !!opts.autoRemove
    };
  }

  G.Upload = { loadImage: loadImage, fileToDataUrl: fileToDataUrl, process: process };
})();
