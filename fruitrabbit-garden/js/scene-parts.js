/* 과일토끼 꾸미기 가든 — 배경 6 · 정원 소품 18 · 포토 프레임 6 · 스티커 9 */
(function () {
  'use strict';
  var G = window.G, K = G.K, W = G.W, BROWN = G.BROWN;
  var uid = G.uid, S = G.S, LN = G.LN, EL = G.EL, CI = G.CI;
  function N(ko, en, ja, zh, vi) { return { ko: ko, en: en, ja: ja, zh: zh, vi: vi }; }

  // ============================================================
  // 배경 (scene 512 x 640)
  // ============================================================
  G.BGS = [];
  G.addBg = function (b) { b.price = b.price || 0; b.cat = 'bg'; G.BGS.push(b); G.PARTS[b.id] = b; return b; };

  function cloud(cx, cy, s, op) {
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" fill="#ffffff" opacity="' + (op || 0.92) + '">' +
      '<circle cx="-28" cy="4" r="20"/><circle cx="-4" cy="-8" r="26"/><circle cx="26" cy="0" r="22"/><rect x="-46" y="4" width="94" height="20" rx="10"/></g>';
  }
  function stars(n, seed, maxY, fill) {
    var out = '', s = seed || 7;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < n; i++) {
      var x = rnd() * 512, y = rnd() * (maxY || 400), r = 0.8 + rnd() * 2.2;
      out += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + (fill || '#ffffff') + '" opacity="' + (0.45 + rnd() * 0.55).toFixed(2) + '"/>';
    }
    return out;
  }
  function petals(n, seed, maxY) {
    var out = '', s = seed || 3;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < n; i++) {
      var x = rnd() * 512, y = rnd() * (maxY || 520), a = rnd() * 180;
      out += '<ellipse cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" rx="6" ry="3.4" transform="rotate(' + a.toFixed(0) + ' ' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" fill="#ffb7cf" opacity="' + (0.55 + rnd() * 0.4).toFixed(2) + '"/>';
    }
    return out;
  }

  G.addBg({
    id: 'bg_terrace', price: 0, n: N('수박 테라스', 'Watermelon Terrace', 'スイカのテラス', '西瓜露台', 'Sân thượng dưa hấu'),
    draw: function () {
      var g1 = uid();
      return '<defs><linearGradient id="' + g1 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9e6ff"/><stop offset=".62" stop-color="#ffe8f0"/><stop offset="1" stop-color="#ffe0e6"/></linearGradient></defs>' +
        '<rect width="512" height="640" fill="url(#' + g1 + ')"/>' +
        '<circle cx="418" cy="98" r="60" fill="#fff3b0" opacity=".55"/><circle cx="418" cy="98" r="40" fill="#fff3b0"/>' +
        cloud(104, 120, 0.9) + cloud(320, 196, 0.7, 0.85) + cloud(470, 250, 0.55, 0.7) +
        // awning
        '<g>' + (function () {
          var s = '', cols = ['#ffb3c6', '#ffffff', '#a8e07f', '#ffffff', '#ffb3c6', '#ffffff', '#a8e07f', '#ffffff'];
          for (var i = 0; i < 8; i++) {
            var x = i * 64;
            s += '<rect x="' + x + '" y="0" width="64" height="58" fill="' + cols[i] + '"/>' +
              '<path d="M ' + x + ' 58 L ' + (x + 64) + ' 58 A 32 20 0 0 1 ' + x + ' 58 Z" fill="' + cols[i] + '" stroke="#f4a9bd" stroke-width="2"/>';
          }
          return s + '<rect x="0" y="54" width="512" height="6" fill="#ffd0dc"/>';
        })() + '</g>' +
        // string lights
        '<path d="M 0 96 Q 256 150 512 96" fill="none" stroke="#c99b7a" stroke-width="4"/>' +
        (function () { var s = ''; [40, 110, 180, 250, 320, 390, 460].forEach(function (x, i) { var y = 96 + 54 * Math.sin((x / 512) * Math.PI); s += '<line x1="' + x + '" y1="' + y.toFixed(1) + '" x2="' + x + '" y2="' + (y + 10).toFixed(1) + '" stroke="#c99b7a" stroke-width="3"/><circle cx="' + x + '" cy="' + (y + 16).toFixed(1) + '" r="8" fill="' + ['#ffd35c', '#ffb3c6', '#8ad0ff'][i % 3] + '" stroke="' + K + '" stroke-width="3"/>'; }); return s; })() +
        // deck
        '<rect x="0" y="520" width="512" height="120" fill="#ecc6a0"/>' +
        (function () { var s = ''; for (var y = 520; y < 640; y += 30) s += '<line x1="0" y1="' + y + '" x2="512" y2="' + y + '" stroke="#d4a97f" stroke-width="3"/>'; for (var i = 0; i < 12; i++) s += '<line x1="' + (i * 48 + 20) + '" y1="' + (520 + (i % 3) * 30) + '" x2="' + (i * 48 + 20) + '" y2="' + (550 + (i % 3) * 30) + '" stroke="#d4a97f" stroke-width="3"/>'; return s; })() +
        '<rect x="0" y="512" width="512" height="16" fill="#fff7f2"/>' +
        // watermelon rug
        '<ellipse cx="256" cy="598" rx="196" ry="36" fill="#ffe3e8" stroke="#ffb3c6" stroke-width="5"/>' +
        '<ellipse cx="256" cy="598" rx="158" ry="26" fill="none" stroke="#a8e07f" stroke-width="9"/>' +
        '<ellipse cx="256" cy="598" rx="140" ry="21" fill="none" stroke="#ffffff" stroke-width="4"/>' +
        '<ellipse cx="200" cy="596" rx="5" ry="3" fill="' + BROWN + '"/><ellipse cx="256" cy="590" rx="5" ry="3" fill="' + BROWN + '"/><ellipse cx="312" cy="596" rx="5" ry="3" fill="' + BROWN + '"/><ellipse cx="228" cy="606" rx="5" ry="3" fill="' + BROWN + '"/><ellipse cx="284" cy="606" rx="5" ry="3" fill="' + BROWN + '"/>';
    }
  });

  G.addBg({
    id: 'bg_strawberry', price: 0, n: N('딸기 들판', 'Strawberry Field', 'いちご畑', '草莓原野', 'Cánh đồng dâu'),
    draw: function () {
      var g1 = uid();
      var berries = '';
      [[70, 520], [130, 545], [380, 520], [440, 545], [60, 600], [150, 610], [350, 610], [450, 600], [110, 480], [400, 476]].forEach(function (p) {
        berries += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="7" fill="#f2556f" stroke="' + K + '" stroke-width="3"/><path d="M ' + (p[0] - 6) + ' ' + (p[1] - 7) + ' L ' + p[0] + ' ' + (p[1] - 12) + ' L ' + (p[0] + 6) + ' ' + (p[1] - 7) + '" fill="none" stroke="#4f9d4a" stroke-width="4" stroke-linecap="round"/>';
      });
      return '<defs><linearGradient id="' + g1 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9f3"/><stop offset=".55" stop-color="#e6f4ff"/><stop offset="1" stop-color="#d8f0c8"/></linearGradient></defs>' +
        '<rect width="512" height="640" fill="url(#' + g1 + ')"/>' +
        '<circle cx="86" cy="92" r="42" fill="#fff3b0"/><circle cx="86" cy="92" r="60" fill="#fff3b0" opacity=".4"/>' +
        cloud(300, 110, 0.9) + cloud(440, 190, 0.6, 0.8) +
        '<path d="M 0 420 Q 130 340 270 410 Q 400 470 512 400 L 512 640 L 0 640 Z" fill="#c3e8ad"/>' +
        '<path d="M 0 500 Q 150 450 300 494 Q 420 528 512 486 L 512 640 L 0 640 Z" fill="#a8dc8d"/>' +
        '<path d="M 0 556 Q 256 530 512 556 L 512 640 L 0 640 Z" fill="#8fd073"/>' +
        // fences
        '<g stroke="' + K + '" stroke-width="4" fill="#ffffff">' + (function () { var s = ''; for (var x = 20; x < 512; x += 40) { s += '<rect x="' + x + '" y="452" width="16" height="58" rx="4"/>'; } return s + '<rect x="0" y="466" width="512" height="10" rx="4"/><rect x="0" y="488" width="512" height="10" rx="4"/>'; })() + '</g>' +
        berries +
        '<g fill="#ffffff">' + [[110, 600], [330, 596], [470, 580], [40, 570], [250, 625]].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="2.6" fill="#ffd35c"/>'; }).join('') + '</g>' +
        // butterflies
        '<g transform="translate(120 300)"><ellipse cx="-10" cy="0" rx="12" ry="8" fill="#ffd0dc" stroke="' + K + '" stroke-width="3"/><ellipse cx="10" cy="0" rx="12" ry="8" fill="#ffd0dc" stroke="' + K + '" stroke-width="3"/><line x1="0" y1="-6" x2="0" y2="8" stroke="' + K + '" stroke-width="4"/></g>' +
        '<g transform="translate(400 330) scale(.8)"><ellipse cx="-10" cy="0" rx="12" ry="8" fill="#c9ecff" stroke="' + K + '" stroke-width="3"/><ellipse cx="10" cy="0" rx="12" ry="8" fill="#c9ecff" stroke="' + K + '" stroke-width="3"/><line x1="0" y1="-6" x2="0" y2="8" stroke="' + K + '" stroke-width="4"/></g>';
    }
  });

  G.addBg({
    id: 'bg_peach', price: 30, n: N('복숭아 카페', 'Peach Café', 'ももカフェ', '蜜桃咖啡廳', 'Quán cà phê đào'),
    draw: function () {
      var g1 = uid();
      var tiles = '';
      for (var y = 530; y < 640; y += 28) for (var x = 0; x < 512; x += 28) if (((x / 28) + (y / 28)) % 2 === 0) tiles += '<rect x="' + x + '" y="' + y + '" width="28" height="28" fill="#f2d9c4"/>';
      return '<defs><linearGradient id="' + g1 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6ec"/><stop offset="1" stop-color="#ffe9d8"/></linearGradient></defs>' +
        '<rect width="512" height="640" fill="url(#' + g1 + ')"/>' +
        // arched window
        '<path d="M 288 340 L 288 190 Q 288 90 384 90 Q 480 90 480 190 L 480 340 Z" fill="#bfe6ff" stroke="#fff" stroke-width="14"/>' +
        '<path d="M 300 340 L 300 190 Q 300 106 384 106 Q 468 106 468 190 L 468 340 Z" fill="#cdeaff"/>' +
        cloud(356, 190, 0.55, 0.9) + cloud(430, 250, 0.45, 0.85) +
        '<circle cx="436" cy="160" r="20" fill="#fff3b0"/>' +
        '<rect x="384" y="106" width="8" height="234" fill="#ffffff"/><rect x="300" y="220" width="168" height="8" fill="#ffffff"/>' +
        '<path d="M 288 110 Q 320 120 316 180 Q 312 230 288 250 Z" fill="#ffb3a7" stroke="' + K + '" stroke-width="6"/>' +
        '<path d="M 480 110 Q 448 120 452 180 Q 456 230 480 250 Z" fill="#ffb3a7" stroke="' + K + '" stroke-width="6"/>' +
        '<rect x="284" y="336" width="200" height="14" rx="6" fill="#e8b98a" stroke="' + K + '" stroke-width="5"/>' +
        // shelf with jars (left)
        '<rect x="30" y="220" width="190" height="12" rx="4" fill="#e8b98a" stroke="' + K + '" stroke-width="5"/>' +
        '<rect x="30" y="356" width="190" height="12" rx="4" fill="#e8b98a" stroke="' + K + '" stroke-width="5"/>' +
        (function () {
          var s = '';
          var jars = [[52, 220, '#ffd0dc'], [98, 220, '#ffe38a'], [144, 220, '#c9ecff'], [190, 220, '#ffb3a7']];
          jars.forEach(function (j) { s += '<rect x="' + j[0] + '" y="' + (j[1] - 44) + '" width="32" height="44" rx="8" fill="' + j[2] + '" stroke="' + K + '" stroke-width="5"/><rect x="' + (j[0] + 4) + '" y="' + (j[1] - 52) + '" width="24" height="10" rx="4" fill="#d9a066" stroke="' + K + '" stroke-width="4"/>'; });
          s += '<circle cx="72" cy="316" r="22" fill="#ffb3a7" stroke="' + K + '" stroke-width="5"/><path d="M 72 294 L 82 284" stroke="#5aa84a" stroke-width="7" stroke-linecap="round"/><circle cx="120" cy="322" r="18" fill="#fff" stroke="' + K + '" stroke-width="5"/><rect x="150" y="302" width="56" height="42" rx="8" fill="#ffd35c" stroke="' + K + '" stroke-width="5"/><path d="M 160 318 L 196 318" stroke="' + K + '" stroke-width="4"/>';
          return s;
        })() +
        // pendant lamps
        LN('M 120 0 L 120 82', 5) + '<path d="M 92 82 L 148 82 L 136 118 L 104 118 Z" fill="#ffd0dc" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' + CI(120, 124, 9, '#fff3b0', 4) +
        LN('M 236 0 L 236 58', 5) + '<path d="M 212 58 L 260 58 L 250 88 L 222 88 Z" fill="#ffe38a" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' + CI(236, 94, 8, '#fff3b0', 4) +
        // bunting
        (function () { var s = '<path d="M 0 30 Q 256 86 512 30" fill="none" stroke="#c99b7a" stroke-width="4"/>'; var cols = ['#ffb3a7', '#ffe38a', '#ffd0dc', '#c9ecff', '#a8e07f', '#ffb3c6', '#ffe38a', '#c9ecff']; for (var i = 0; i < 8; i++) { var x = 20 + i * 64, y = 34 + 48 * Math.sin(((x) / 512) * Math.PI); s += '<path d="M ' + x + ' ' + y.toFixed(1) + ' L ' + (x + 44) + ' ' + (y + 4).toFixed(1) + ' L ' + (x + 22) + ' ' + (y + 34).toFixed(1) + ' Z" fill="' + cols[i] + '" stroke="' + K + '" stroke-width="4" stroke-linejoin="round"/>'; } return s; })() +
        // floor
        '<rect x="0" y="530" width="512" height="110" fill="#fff3e6"/>' + tiles +
        '<rect x="0" y="522" width="512" height="12" fill="#e8b98a"/>';
    }
  });

  G.addBg({
    id: 'bg_cherry', price: 30, n: N('벚꽃 소풍', 'Cherry Blossom Picnic', 'お花見ピクニック', '櫻花野餐', 'Dã ngoại hoa anh đào'),
    draw: function () {
      var g1 = uid();
      function blossom(cx, cy, r, col) {
        var s = '<g transform="translate(' + cx + ' ' + cy + ')">';
        for (var i = 0; i < 5; i++) {
          var a = i * 72 * Math.PI / 180;
          s += '<ellipse cx="' + (Math.cos(a) * r * 0.62).toFixed(1) + '" cy="' + (Math.sin(a) * r * 0.62).toFixed(1) + '" rx="' + (r * 0.52).toFixed(1) + '" ry="' + (r * 0.4).toFixed(1) + '" transform="rotate(' + (i * 72) + ' ' + (Math.cos(a) * r * 0.62).toFixed(1) + ' ' + (Math.sin(a) * r * 0.62).toFixed(1) + ')" fill="' + (col || '#ffd0e0') + '" stroke="#f4a9c4" stroke-width="2.5"/>';
        }
        s += '<circle r="' + (r * 0.26).toFixed(1) + '" fill="#fff3b0"/><circle r="' + (r * 0.12).toFixed(1) + '" fill="#ff9fb6"/></g>';
        return s;
      }
      var b = '';
      [[60, 60, 22], [120, 100, 18], [30, 130, 16], [180, 50, 16], [88, 150, 14], [150, 20, 14], [420, 40, 22], [470, 100, 18], [370, 90, 16], [440, 160, 16], [500, 40, 14], [380, 30, 12]].forEach(function (v) { b += blossom(v[0], v[1], v[2]); });
      return '<defs><linearGradient id="' + g1 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe0ee"/><stop offset=".5" stop-color="#f2ecff"/><stop offset="1" stop-color="#e2f3d6"/></linearGradient></defs>' +
        '<rect width="512" height="640" fill="url(#' + g1 + ')"/>' +
        '<circle cx="392" cy="120" r="56" fill="#fff6c9" opacity=".7"/><circle cx="392" cy="120" r="38" fill="#fff6c9"/>' +
        '<path d="M 0 450 Q 140 390 280 446 Q 400 490 512 430 L 512 640 L 0 640 Z" fill="#d6eec4"/>' +
        '<path d="M 0 520 Q 256 480 512 520 L 512 640 L 0 640 Z" fill="#b9e3a0"/>' +
        '<path d="M 0 560 Q 256 540 512 560 L 512 640 L 0 640 Z" fill="#a4d98a"/>' +
        // branches
        '<path d="M 0 40 C 70 60 120 40 190 86 C 150 96 120 80 90 84 C 50 88 20 70 0 78 Z" fill="#8f6b52" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M 512 30 C 450 60 400 40 330 90 C 370 98 400 80 430 84 C 470 88 496 70 512 78 Z" fill="#8f6b52" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        b + petals(26, 11, 600) +
        '<g stroke="#7fb86a" stroke-width="4" stroke-linecap="round">' + [[80, 600], [160, 586], [360, 596], [440, 580], [250, 618], [300, 600]].map(function (p) { return '<path d="M ' + p[0] + ' ' + p[1] + ' l -6 -16 M ' + p[0] + ' ' + p[1] + ' l 4 -18 M ' + p[0] + ' ' + p[1] + ' l 10 -12"/>'; }).join('') + '</g>';
    }
  });

  G.addBg({
    id: 'bg_cloud', price: 50, n: N('구름 정원', 'Cloud Garden', '雲のガーデン', '雲朵花園', 'Vườn mây'),
    draw: function () {
      var g1 = uid();
      var out = '<defs><linearGradient id="' + g1 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd4ff"/><stop offset=".55" stop-color="#d6efff"/><stop offset="1" stop-color="#fff0f8"/></linearGradient></defs>' +
        '<rect width="512" height="640" fill="url(#' + g1 + ')"/>';
      // rainbow
      var cols = ['#ffb3c6', '#ffd9a0', '#fff3b0', '#b8ecc0', '#b8ddff', '#d9c6ff'];
      cols.forEach(function (c, i) {
        out += '<path d="M ' + (60 - i * 0) + ' 520 A ' + (220 - i * 12) + ' ' + (220 - i * 12) + ' 0 0 1 ' + (60 + (220 - i * 12) * 2) + ' 520" fill="none" stroke="' + c + '" stroke-width="11" opacity=".55"/>';
      });
      out += '<circle cx="80" cy="86" r="44" fill="#fff3b0"/><circle cx="80" cy="86" r="62" fill="#fff3b0" opacity=".4"/>' +
        cloud(360, 100, 1.0) + cloud(470, 200, 0.6, 0.85) + cloud(130, 200, 0.6, 0.85) +
        // cloud floor
        '<g fill="#ffffff">' +
        (function () { var s = ''; for (var i = 0; i < 7; i++) { var x = 20 + i * 82, y = 560 + (i % 2) * 20; s += '<circle cx="' + x + '" cy="' + y + '" r="58"/><circle cx="' + (x + 44) + '" cy="' + (y + 14) + '" r="52"/>'; } s += '<rect x="0" y="590" width="512" height="80"/>'; return s; })() + '</g>' +
        '<g fill="#d6ebfb">' + (function () { var s = ''; for (var i = 0; i < 6; i++) { s += '<ellipse cx="' + (50 + i * 90) + '" cy="' + (608 + (i % 2) * 14) + '" rx="44" ry="14" opacity=".7"/>'; } return s; })() + '</g>' +
        '<g fill="#ffe38a">' + [[120, 320], [400, 300], [250, 250], [450, 420], [70, 440], [330, 400]].map(function (p) { return '<path d="M ' + p[0] + ' ' + (p[1] - 9) + ' L ' + (p[0] + 3) + ' ' + (p[1] - 3) + ' L ' + (p[0] + 9) + ' ' + p[1] + ' L ' + (p[0] + 3) + ' ' + (p[1] + 3) + ' L ' + p[0] + ' ' + (p[1] + 9) + ' L ' + (p[0] - 3) + ' ' + (p[1] + 3) + ' L ' + (p[0] - 9) + ' ' + p[1] + ' L ' + (p[0] - 3) + ' ' + (p[1] - 3) + ' Z"/>'; }).join('') + '</g>';
      return out;
    }
  });

  G.addBg({
    id: 'bg_night', price: 60, n: N('별빛 마당', 'Starlight Yard', '星空の庭', '星光庭院', 'Sân sao đêm'),
    draw: function () {
      var g1 = uid();
      return '<defs><linearGradient id="' + g1 + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e2557"/><stop offset=".6" stop-color="#473a80"/><stop offset="1" stop-color="#7a5fa0"/></linearGradient></defs>' +
        '<rect width="512" height="640" fill="url(#' + g1 + ')"/>' +
        stars(54, 7, 420) + stars(10, 21, 300, '#ffe38a') +
        // moon
        '<circle cx="408" cy="104" r="52" fill="#fff3c4"/><circle cx="432" cy="90" r="46" fill="#232a63"/>' +
        '<circle cx="382" cy="122" r="8" fill="#f2e2a0"/><circle cx="404" cy="142" r="5" fill="#f2e2a0"/>' +
        // hills & trees
        '<path d="M 0 470 Q 130 420 260 466 Q 390 506 512 452 L 512 640 L 0 640 Z" fill="#2a2f66"/>' +
        '<g fill="#1e2352"><path d="M 66 470 L 60 380 Q 58 350 84 356 Q 104 352 102 388 L 96 470 Z"/><path d="M 40 380 Q 80 320 132 372 Q 110 396 90 380 Q 66 400 40 380 Z"/><path d="M 440 460 L 446 376 Q 446 344 420 352 Q 400 350 402 386 L 406 460 Z"/><path d="M 468 372 Q 428 315 376 368 Q 398 392 418 376 Q 440 396 468 372 Z"/></g>' +
        // ground
        '<path d="M 0 556 Q 256 528 512 556 L 512 640 L 0 640 Z" fill="#2f4a6b"/>' +
        '<path d="M 0 592 Q 256 572 512 592 L 512 640 L 0 640 Z" fill="#28405e"/>' +
        // fireflies
        (function () { var s = ''; [[70, 480], [140, 540], [380, 520], [450, 500], [220, 600], [330, 580], [110, 600]].forEach(function (p, i) { s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="14" fill="#ffe38a" opacity=".22"/><circle cx="' + p[0] + '" cy="' + p[1] + '" r="5" fill="#ffe38a" opacity=".95"/>'; }); return s; })() +
        '<g stroke="#3d5f86" stroke-width="4" stroke-linecap="round">' + [[90, 620], [170, 606], [350, 616], [430, 600], [250, 632]].map(function (p) { return '<path d="M ' + p[0] + ' ' + p[1] + ' l -5 -14 M ' + p[0] + ' ' + p[1] + ' l 4 -16 M ' + p[0] + ' ' + p[1] + ' l 9 -10"/>'; }).join('') + '</g>';
    }
  });

  // ============================================================
  // 정원 소품 (18) — 원점 (0,0) = 바닥 중앙, 위로 -y
  // ============================================================
  G.PROPS = [];
  G.addProp = function (p) { p.price = p.price || 0; p.cat = 'prop'; G.PROPS.push(p); G.PARTS[p.id] = p; return p; };

  G.addProp({
    id: 'prop_bench', price: 0, n: N('나무 벤치', 'Wooden Bench', '木のベンチ', '木長椅', 'Ghế gỗ'),
    draw: function () {
      return '<rect x="-64" y="-74" width="128" height="40" rx="12" fill="#d9a066" stroke="' + K + '" stroke-width="7"/>' +
        LN('M -56 -62 L 56 -62 M -56 -50 L 56 -50', 4, '#b9825a') +
        '<rect x="-70" y="-38" width="140" height="18" rx="8" fill="#e8b98a" stroke="' + K + '" stroke-width="7"/>' +
        '<rect x="-58" y="-20" width="14" height="20" rx="4" fill="#b9825a" stroke="' + K + '" stroke-width="6"/>' +
        '<rect x="44" y="-20" width="14" height="20" rx="4" fill="#b9825a" stroke="' + K + '" stroke-width="6"/>';
    }
  });
  G.addProp({
    id: 'prop_teatable', price: 30, n: N('티 테이블', 'Tea Table', 'ティーテーブル', '下午茶桌', 'Bàn trà'),
    draw: function () {
      return '<rect x="-6" y="-50" width="12" height="50" fill="#b9825a" stroke="' + K + '" stroke-width="6"/>' +
        '<ellipse cx="0" cy="-52" rx="56" ry="14" fill="#fff7f2" stroke="' + K + '" stroke-width="7"/>' +
        '<path d="M -50 -52 Q -50 -30 -40 -30 L 40 -30 Q 50 -30 50 -52" fill="#ffd0dc" stroke="' + K + '" stroke-width="5" opacity=".9"/>' +
        // teapot
        '<ellipse cx="-14" cy="-78" rx="20" ry="15" fill="#ffb3c6" stroke="' + K + '" stroke-width="6"/>' +
        '<path d="M -33 -80 Q -44 -84 -42 -70" fill="none" stroke="' + K + '" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M 4 -84 Q 18 -84 16 -72" fill="none" stroke="' + K + '" stroke-width="5" stroke-linecap="round"/>' +
        LN('M -14 -92 L -14 -100', 5) + CI(-14, -102, 5, '#ffd35c', 4) +
        '<rect x="18" y="-76" width="16" height="14" rx="4" fill="#ffffff" stroke="' + K + '" stroke-width="5"/>' +
        '<rect x="-44" y="-64" width="14" height="10" rx="3" fill="#ffffff" stroke="' + K + '" stroke-width="4"/>' +
        '<ellipse cx="0" cy="-16" rx="34" ry="8" fill="#5b3a3a" opacity=".15"/>';
    }
  });
  G.addProp({
    id: 'prop_flowerpot', price: 0, n: N('꽃 화분', 'Flower Pot', 'お花の鉢', '花盆', 'Chậu hoa'),
    draw: function () {
      return '<path d="M -24 -34 L 24 -34 L 18 -2 Q 0 4 -18 -2 Z" fill="#e8a07a" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<rect x="-28" y="-40" width="56" height="12" rx="5" fill="#f2b58f" stroke="' + K + '" stroke-width="7"/>' +
        LN('M 0 -40 L 0 -66 M -14 -40 Q -20 -58 -26 -64 M 14 -40 Q 20 -58 26 -64', 5, '#5aa84a') +
        '<ellipse cx="-26" cy="-52" rx="13" ry="7" transform="rotate(-30 -26 -52)" fill="#7cc56a" stroke="' + K + '" stroke-width="5"/>' +
        '<ellipse cx="26" cy="-48" rx="13" ry="7" transform="rotate(30 26 -48)" fill="#7cc56a" stroke="' + K + '" stroke-width="5"/>' +
        (function () { var s = ''; [[-26, -70, '#ffd0dc'], [0, -80, '#ffe38a'], [26, -70, '#ffffff']].forEach(function (f) { for (var i = 0; i < 5; i++) { var a = i * 72 * Math.PI / 180; s += '<circle cx="' + (f[0] + Math.cos(a) * 8).toFixed(1) + '" cy="' + (f[1] + Math.sin(a) * 8).toFixed(1) + '" r="6.5" fill="' + f[2] + '" stroke="' + K + '" stroke-width="4"/>'; } s += '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="6" fill="#ffd35c" stroke="' + K + '" stroke-width="4"/>'; }); return s; })();
    }
  });
  G.addProp({
    id: 'prop_cactus', price: 30, n: N('선인장 화분', 'Cactus Pot', 'サボテン鉢', '仙人掌盆栽', 'Chậu xương rồng'),
    draw: function () {
      return '<path d="M -22 -30 L 22 -30 L 16 -2 Q 0 4 -16 -2 Z" fill="#c9b6f0" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<rect x="-25" y="-36" width="50" height="11" rx="5" fill="#d9c9f8" stroke="' + K + '" stroke-width="7"/>' +
        '<rect x="-14" y="-84" width="28" height="50" rx="14" fill="#7cc56a" stroke="' + K + '" stroke-width="7"/>' +
        '<path d="M -14 -62 Q -32 -62 -32 -78 Q -32 -88 -22 -88" fill="none" stroke="' + K + '" stroke-width="16" stroke-linecap="round"/>' +
        '<path d="M -14 -62 Q -32 -62 -32 -78 Q -32 -88 -22 -88" fill="none" stroke="#7cc56a" stroke-width="7" stroke-linecap="round"/>' +
        '<path d="M 14 -54 Q 30 -54 30 -70 Q 30 -80 22 -80" fill="none" stroke="' + K + '" stroke-width="16" stroke-linecap="round"/>' +
        '<path d="M 14 -54 Q 30 -54 30 -70 Q 30 -80 22 -80" fill="none" stroke="#7cc56a" stroke-width="7" stroke-linecap="round"/>' +
        LN('M 0 -78 L 0 -40 M -8 -74 L 0 -70 M 8 -66 L 0 -62', 3, '#5aa84a') +
        (function () { var s = '<circle cx="0" cy="-92" r="7" fill="#ff9fb6" stroke="' + K + '" stroke-width="4"/>'; for (var i = 0; i < 5; i++) { var a = i * 72 * Math.PI / 180; s += '<circle cx="' + (Math.cos(a) * 7).toFixed(1) + '" cy="' + (-92 + Math.sin(a) * 7).toFixed(1) + '" r="5" fill="#ff9fb6" stroke="' + K + '" stroke-width="3.5"/>'; } return s + '<circle cx="0" cy="-92" r="4" fill="#ffd35c"/>'; })();
    }
  });
  G.addProp({
    id: 'prop_parasol', price: 30, n: N('파라솔', 'Parasol', 'パラソル', '遮陽傘', 'Dù che nắng'),
    draw: function () {
      var id = uid();
      var dome = 'M -68 -140 Q -68 -196 0 -202 Q 68 -196 68 -140 Q 50 -128 34 -140 Q 17 -126 0 -140 Q -17 -126 -34 -140 Q -50 -128 -68 -140 Z';
      var s = '<rect x="-4" y="-140" width="8" height="140" rx="3" fill="#f2d48a" stroke="' + K + '" stroke-width="6"/>' +
        '<ellipse cx="0" cy="-2" rx="26" ry="7" fill="#b9825a" stroke="' + K + '" stroke-width="6"/>' +
        '<defs><clipPath id="' + id + '"><path d="' + dome + '"/></clipPath></defs><path d="' + dome + '" fill="#ffffff"/>' +
        '<g clip-path="url(#' + id + ')">';
      for (var i = -3; i <= 3; i++) s += '<path d="M ' + (i * 26 - 8) + ' -210 L ' + (i * 26 + 8) + ' -210 L ' + (i * 42 + 14) + ' -120 L ' + (i * 42 - 14) + ' -120 Z" fill="#ffb3c6"/>';
      s += '</g><path d="' + dome + '" fill="none" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/><circle cx="0" cy="-206" r="8" fill="#ffd35c" stroke="' + K + '" stroke-width="5"/>';
      return s;
    }
  });
  G.addProp({
    id: 'prop_lamp', price: 40, n: N('정원 조명', 'Garden Lamp', 'ガーデンライト', '花園路燈', 'Đèn vườn'),
    draw: function () {
      return '<ellipse cx="0" cy="-4" rx="22" ry="8" fill="#7a6a8a" stroke="' + K + '" stroke-width="6"/>' +
        '<rect x="-4" y="-150" width="8" height="146" fill="#8a7a9a" stroke="' + K + '" stroke-width="6"/>' +
        '<circle cx="0" cy="-168" r="34" fill="#fff3b0" opacity=".35"/>' +
        '<path d="M -20 -166 L 20 -166 L 16 -132 L -16 -132 Z" fill="#fff3b0" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M -24 -166 L 24 -166 L 0 -186 Z" fill="#8a7a9a" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        LN('M 0 -140 L 0 -132', 4) + '<path d="M -34 -166 L 34 -166" stroke="' + K + '" stroke-width="7" stroke-linecap="round"/>';
    }
  });
  G.addProp({
    id: 'prop_teddy', price: 40, n: N('곰인형', 'Teddy Bear', 'くまのぬいぐるみ', '泰迪熊', 'Gấu bông'),
    draw: function () {
      return '<ellipse cx="0" cy="-36" rx="30" ry="34" fill="#b9825a" stroke="' + K + '" stroke-width="7"/>' +
        '<ellipse cx="-24" cy="-6" rx="14" ry="11" fill="#d9a066" stroke="' + K + '" stroke-width="6"/>' +
        '<ellipse cx="24" cy="-6" rx="14" ry="11" fill="#d9a066" stroke="' + K + '" stroke-width="6"/>' +
        '<ellipse cx="-26" cy="-44" rx="10" ry="16" transform="rotate(-24 -26 -44)" fill="#b9825a" stroke="' + K + '" stroke-width="6"/>' +
        '<ellipse cx="26" cy="-44" rx="10" ry="16" transform="rotate(24 26 -44)" fill="#b9825a" stroke="' + K + '" stroke-width="6"/>' +
        '<circle cx="-22" cy="-96" r="12" fill="#b9825a" stroke="' + K + '" stroke-width="6"/><circle cx="22" cy="-96" r="12" fill="#b9825a" stroke="' + K + '" stroke-width="6"/>' +
        '<circle cx="0" cy="-76" r="30" fill="#d9a066" stroke="' + K + '" stroke-width="7"/>' +
        '<ellipse cx="0" cy="-68" rx="15" ry="12" fill="#fff0e0" stroke="' + K + '" stroke-width="5"/>' +
        CI(-11, -82, 3.6, K) + CI(11, -82, 3.6, K) + '<ellipse cx="0" cy="-72" rx="4.5" ry="3.4" fill="' + K + '"/>' +
        LN('M -6 -66 Q 0 -60 6 -66', 3.5, K) + CI(-18, -70, 5, '#ffb3c6', 0, 'opacity=".7"') + CI(18, -70, 5, '#ffb3c6', 0, 'opacity=".7"') +
        '<path d="M -12 -50 Q 0 -44 12 -50 L 10 -40 Q 0 -34 -10 -40 Z" fill="#f2556f" stroke="' + K + '" stroke-width="4"/>';
    }
  });
  G.addProp({
    id: 'prop_cake', price: 30, n: N('딸기 케이크', 'Strawberry Cake', 'いちごケーキ', '草莓蛋糕', 'Bánh dâu'),
    draw: function () {
      return '<rect x="-44" y="-6" width="88" height="8" rx="4" fill="#fff" stroke="' + K + '" stroke-width="5"/>' +
        '<path d="M -34 -6 L 34 -6 L 28 -44 L -28 -44 Z" fill="#fff3e0" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M -32 -18 Q 0 -8 32 -18 L 30 -30 Q 0 -20 -30 -30 Z" fill="#ffd0dc"/>' +
        '<path d="M -30 -42 Q -22 -54 -14 -42 Q -6 -54 0 -42 Q 8 -54 16 -42 Q 24 -54 30 -42" fill="#ffb3c6" stroke="' + K + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M 0 -48 C -13 -38 -14 -26 0 -20 C 14 -26 13 -38 0 -48 Z" fill="#f2556f" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M -6 -46 L 0 -54 L 6 -46" fill="none" stroke="#5aa84a" stroke-width="5" stroke-linecap="round"/>' +
        CI(-16, -34, 2.6, '#ffe38a') + CI(16, -34, 2.6, '#ffe38a');
    }
  });
  G.addProp({
    id: 'prop_swing', price: 50, n: N('그네', 'Swing', 'ブランコ', '鞦韆', 'Xích đu'),
    draw: function () {
      return '<path d="M -66 0 L -44 -150 L -36 -150 L -44 0 Z" fill="#d9a066" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M 66 0 L 44 -150 L 36 -150 L 44 0 Z" fill="#d9a066" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<rect x="-52" y="-158" width="104" height="14" rx="6" fill="#e8b98a" stroke="' + K + '" stroke-width="7"/>' +
        LN('M -26 -146 L -26 -58', 5, '#8f6b52') + LN('M 26 -146 L 26 -58', 5, '#8f6b52') +
        '<rect x="-40" y="-60" width="80" height="14" rx="6" fill="#ffb3c6" stroke="' + K + '" stroke-width="7"/>' +
        '<ellipse cx="0" cy="-4" rx="70" ry="7" fill="#5b3a3a" opacity=".13"/>';
    }
  });
  G.addProp({
    id: 'prop_fountain', price: 60, n: N('분수', 'Fountain', '噴水', '噴水池', 'Đài phun nước'),
    draw: function () {
      return '<ellipse cx="0" cy="-4" rx="62" ry="14" fill="#d9d4e8" stroke="' + K + '" stroke-width="7"/>' +
        '<path d="M -56 -8 Q -56 -38 -40 -40 L 40 -40 Q 56 -38 56 -8 Z" fill="#e8e4f2" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<ellipse cx="0" cy="-40" rx="44" ry="9" fill="#a9dcff" stroke="' + K + '" stroke-width="5"/>' +
        '<rect x="-8" y="-86" width="16" height="48" fill="#d9d4e8" stroke="' + K + '" stroke-width="6"/>' +
        '<path d="M -26 -88 Q -26 -104 -16 -104 L 16 -104 Q 26 -104 26 -88 Z" fill="#e8e4f2" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<ellipse cx="0" cy="-104" rx="20" ry="5" fill="#a9dcff" stroke="' + K + '" stroke-width="4"/>' +
        '<path d="M 0 -108 Q -4 -142 -30 -142 M 0 -108 Q 0 -150 0 -156 M 0 -108 Q 4 -142 30 -142" fill="none" stroke="#8fd4ff" stroke-width="6" stroke-linecap="round"/>' +
        CI(-30, -140, 4, '#8fd4ff') + CI(0, -158, 4, '#8fd4ff') + CI(30, -140, 4, '#8fd4ff') +
        LN('M -40 -24 Q -30 -30 -20 -24 M 10 -24 Q 20 -30 30 -24', 3.5, '#8fd4ff');
    }
  });
  G.addProp({
    id: 'prop_mailbox', price: 30, n: N('우체통', 'Mailbox', 'ポスト', '郵筒', 'Hòm thư'),
    draw: function () {
      return '<rect x="-5" y="-60" width="10" height="60" fill="#d9a066" stroke="' + K + '" stroke-width="6"/>' +
        '<rect x="-30" y="-104" width="60" height="42" rx="16" fill="#ff9fb6" stroke="' + K + '" stroke-width="7"/>' +
        '<path d="M -30 -98 Q 0 -116 30 -98" fill="#ff9fb6" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        LN('M -16 -82 L 16 -82', 5) +
        LN('M 28 -96 L 46 -106 L 46 -88', 6, '#ffd35c') +
        '<path d="M 0 -76 C -7 -68 -9 -62 0 -58 C 9 -62 7 -68 0 -76 Z" fill="#ffffff"/>';
    }
  });
  G.addProp({
    id: 'prop_bicycle', price: 60, n: N('자전거', 'Bicycle', '自転車', '腳踏車', 'Xe đạp'),
    draw: function () {
      return '<circle cx="-42" cy="-28" r="26" fill="none" stroke="' + K + '" stroke-width="10"/><circle cx="-42" cy="-28" r="20" fill="none" stroke="#e8e4f2" stroke-width="4"/>' +
        '<circle cx="42" cy="-28" r="26" fill="none" stroke="' + K + '" stroke-width="10"/><circle cx="42" cy="-28" r="20" fill="none" stroke="#e8e4f2" stroke-width="4"/>' +
        LN('M -42 -28 L -10 -76 L 26 -76 L 42 -28 M -10 -76 L 8 -28 L -42 -28 M 8 -28 L 26 -76', 7, '#7fd0bd') +
        LN('M 8 -28 L 10 -60', 6, '#7fd0bd') + '<rect x="-2" y="-66" width="26" height="9" rx="4" fill="#8f6b52" stroke="' + K + '" stroke-width="5"/>' +
        LN('M 26 -76 L 30 -92 L 44 -92', 6) +
        '<rect x="30" y="-104" width="30" height="22" rx="5" fill="#f7e3d4" stroke="' + K + '" stroke-width="6"/>' +
        '<circle cx="38" cy="-106" r="7" fill="#ff9fb6" stroke="' + K + '" stroke-width="4"/><circle cx="52" cy="-108" r="7" fill="#ffe38a" stroke="' + K + '" stroke-width="4"/><circle cx="46" cy="-98" r="6" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/>' +
        '<circle cx="-10" cy="-28" r="8" fill="#ffd35c" stroke="' + K + '" stroke-width="4"/>';
    }
  });
  G.addProp({
    id: 'prop_picnic', price: 30, n: N('피크닉 매트', 'Picnic Mat', 'ピクニックマット', '野餐墊', 'Thảm dã ngoại'),
    draw: function () {
      var id = uid();
      var d = 'M -78 -4 L 78 -4 L 96 30 L -96 30 Z';
      var s = '<defs><clipPath id="' + id + '"><path d="' + d + '"/></clipPath></defs><path d="' + d + '" fill="#fff7f2"/>' +
        '<g clip-path="url(#' + id + ')">';
      for (var i = 0; i < 9; i++) s += '<rect x="' + (-96 + i * 26) + '" y="-6" width="13" height="40" fill="#ffb3c6"/>';
      for (var j = 0; j < 2; j++) s += '<rect x="-100" y="' + (-2 + j * 18) + '" width="200" height="9" fill="#ffb3c6"/>';
      s += '</g><path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>';
      return s;
    }
  });
  G.addProp({
    id: 'prop_basket', price: 40, n: N('과일 바구니', 'Fruit Basket', 'フルーツバスケット', '水果籃', 'Giỏ trái cây'),
    draw: function () {
      return '<path d="M -42 -46 L -34 -40 L -30 -6 L 30 -6 L 34 -40 L 42 -46" fill="none" stroke="' + K + '" stroke-width="8" stroke-linecap="round"/>' +
        '<path d="M -40 -34 L 40 -34 L 32 -2 Q 0 6 -32 -2 Z" fill="#d9a066" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        LN('M -36 -24 L 36 -24 M -34 -14 L 34 -14 M -14 -32 L -12 -4 M 0 -32 L 0 -4 M 14 -32 L 12 -4', 3.5, '#b9825a') +
        '<circle cx="-16" cy="-44" r="14" fill="#f0455e" stroke="' + K + '" stroke-width="6"/>' +
        '<path d="M 6 -46 A 16 16 0 0 1 38 -46 Z" fill="#ea807e" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/><path d="M 11 -46 A 11 11 0 0 1 33 -46 Z" fill="#7cc56a"/>' +
        '<circle cx="2" cy="-52" r="10" fill="#b48be0" stroke="' + K + '" stroke-width="5"/><circle cx="-8" cy="-58" r="8" fill="#a37bd0" stroke="' + K + '" stroke-width="5"/>' +
        '<ellipse cx="22" cy="-40" rx="10" ry="6" transform="rotate(20 22 -40)" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/>';
    }
  });
  G.addProp({
    id: 'prop_arch', price: 60, n: N('정원 아치', 'Garden Arch', 'ガーデンアーチ', '花園拱門', 'Cổng vòm'),
    draw: function () {
      var s = '<path d="M -58 0 L -58 -110 Q -58 -176 0 -176 Q 58 -176 58 -110 L 58 0" fill="none" stroke="' + K + '" stroke-width="20"/>' +
        '<path d="M -58 0 L -58 -110 Q -58 -176 0 -176 Q 58 -176 58 -110 L 58 0" fill="none" stroke="#ffffff" stroke-width="10"/>' +
        LN('M -42 -100 L -42 -8 M 42 -100 L 42 -8', 3, '#e8e4f2');
      [[-58, -70, '#ff9fb6'], [-58, -112, '#ffd35c'], [-44, -150, '#ffd0dc'], [-16, -170, '#ffffff'], [16, -170, '#ffb3c6'], [44, -150, '#ffe38a'], [58, -112, '#ffd0dc'], [58, -70, '#ffffff']].forEach(function (f) {
        s += '<circle cx="' + f[0] + '" cy="' + f[1] + '" r="8" fill="' + f[2] + '" stroke="' + K + '" stroke-width="4"/><circle cx="' + f[0] + '" cy="' + f[1] + '" r="3" fill="#ffd35c"/>';
      });
      s += '<ellipse cx="-48" cy="-134" rx="13" ry="7" transform="rotate(-30 -48 -134)" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/><ellipse cx="48" cy="-134" rx="13" ry="7" transform="rotate(30 48 -134)" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/>';
      return s;
    }
  });
  G.addProp({
    id: 'prop_fence', price: 0, n: N('울타리', 'Picket Fence', '白いフェンス', '白色圍欄', 'Hàng rào trắng'),
    draw: function () {
      var s = '';
      for (var i = 0; i < 6; i++) {
        var x = -66 + i * 24;
        s += '<path d="M ' + (x - 8) + ' 0 L ' + (x - 8) + ' -40 L ' + x + ' -52 L ' + (x + 8) + ' -40 L ' + (x + 8) + ' 0 Z" fill="#ffffff" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>';
      }
      s += '<rect x="-74" y="-34" width="148" height="9" rx="4" fill="#ffffff" stroke="' + K + '" stroke-width="6"/><rect x="-74" y="-18" width="148" height="9" rx="4" fill="#ffffff" stroke="' + K + '" stroke-width="6"/>';
      return s;
    }
  });
  G.addProp({
    id: 'prop_pinwheel', price: 20, n: N('바람개비', 'Pinwheel', 'かざぐるま', '風車', 'Chong chóng gió'),
    draw: function () {
      var s = LN('M 0 0 L 0 -100', 6, '#d9a066');
      var cols = ['#ff9fb6', '#ffd35c', '#8ad0ff', '#a8e07f'];
      for (var i = 0; i < 4; i++) s += '<path d="M 0 -100 L ' + (i % 2 ? 26 : -26) + ' -124 A 28 28 0 0 1 ' + (i % 2 ? -8 : 8) + ' -104 Z" transform="rotate(' + (i * 90) + ' 0 -100)" fill="' + cols[i] + '" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>';
      s += CI(0, -100, 7, '#ffffff', 5);
      return s;
    }
  });
  G.addProp({
    id: 'prop_balloons', price: 40, n: N('풍선 다발', 'Balloon Bunch', '風船の束', '氣球束', 'Chùm bóng bay'),
    draw: function () {
      return LN('M -18 -160 Q -6 -80 0 0 M 18 -130 Q 8 -60 0 0 M 0 -176 Q 0 -80 0 0', 4, '#b9825a') +
        '<ellipse cx="-20" cy="-158" rx="24" ry="30" fill="#ff9fb6" stroke="' + K + '" stroke-width="7"/><ellipse cx="-28" cy="-168" rx="6" ry="9" fill="#fff" opacity=".55"/>' +
        '<ellipse cx="20" cy="-132" rx="24" ry="30" fill="#ffd35c" stroke="' + K + '" stroke-width="7"/><ellipse cx="12" cy="-142" rx="6" ry="9" fill="#fff" opacity=".55"/>' +
        '<ellipse cx="0" cy="-182" rx="24" ry="30" fill="#8ad0ff" stroke="' + K + '" stroke-width="7"/><ellipse cx="-8" cy="-192" rx="6" ry="9" fill="#fff" opacity=".55"/>' +
        '<path d="M -24 -128 L -16 -128 L -20 -120 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="4"/><path d="M 16 -102 L 24 -102 L 20 -94 Z" fill="#ffd35c" stroke="' + K + '" stroke-width="4"/><path d="M -4 -152 L 4 -152 L 0 -144 Z" fill="#8ad0ff" stroke="' + K + '" stroke-width="4"/>';
    }
  });

  // ============================================================
  // 포토 프레임 (6) — viewport (0..512 x 0..H)
  // ============================================================
  G.FRAMES = [];
  G.addFrame = function (f) { f.price = f.price || 0; f.cat = 'frame'; G.FRAMES.push(f); G.PARTS[f.id] = f; return f; };

  function wSlice(cx, cy, r, rot) {
    return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + rot + ')">' +
      '<path d="M ' + (-r) + ' 0 A ' + r + ' ' + r + ' 0 0 1 ' + r + ' 0 Z" fill="#ea807e" stroke="' + K + '" stroke-width="5"/>' +
      '<path d="M ' + (-r) + ' 0 A ' + r + ' ' + r + ' 0 0 1 ' + r + ' 0" fill="none" stroke="#7cc56a" stroke-width="9"/>' +
      '<path d="M ' + (-r) + ' 0 A ' + r + ' ' + r + ' 0 0 1 ' + r + ' 0" fill="none" stroke="#5aa84a" stroke-width="3"/>' +
      '<circle cx="0" cy="' + (-r * 0.36) + '" r="2.4" fill="' + BROWN + '"/><circle cx="' + (-r * 0.36) + '" cy="' + (-r * 0.2) + '" r="2.4" fill="' + BROWN + '"/><circle cx="' + (r * 0.36) + '" cy="' + (-r * 0.2) + '" r="2.4" fill="' + BROWN + '"/></g>';
  }
  function wBerry(cx, cy, s, rot) {
    return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' +
      '<path d="M 0 14 C -14 8 -15 -10 0 -14 C 15 -10 14 8 0 14 Z" fill="#f2556f" stroke="' + K + '" stroke-width="4"/>' +
      '<path d="M -10 -12 L -4 -8 L 0 -15 L 4 -8 L 10 -12 L 6 -4 L 0 -2 L -6 -4 Z" fill="#5aa84a" stroke="' + K + '" stroke-width="3"/>' +
      '<circle cx="-4" cy="2" r="1.6" fill="#ffe38a"/><circle cx="4" cy="4" r="1.6" fill="#ffe38a"/></g>';
  }
  function wFlower(cx, cy, s, col, rot) {
    var out = '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + (rot || 0) + ') scale(' + s + ')">';
    for (var i = 0; i < 5; i++) { var a = i * 72 * Math.PI / 180; out += '<ellipse cx="' + (Math.cos(a) * 9).toFixed(1) + '" cy="' + (Math.sin(a) * 9).toFixed(1) + '" rx="7" ry="5" transform="rotate(' + i * 72 + ' ' + (Math.cos(a) * 9).toFixed(1) + ' ' + (Math.sin(a) * 9).toFixed(1) + ')" fill="' + (col || '#ffffff') + '" stroke="' + K + '" stroke-width="3"/>'; }
    return out + '<circle r="5.5" fill="#ffd35c" stroke="' + K + '" stroke-width="3"/></g>';
  }
  function wHeart(cx, cy, s, fill) {
    return '<path transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" d="M 0 14 C -22 0 -22 -18 0 -6 C 22 -18 22 0 0 14 Z" fill="' + (fill || '#ff9fb6') + '" stroke="' + K + '" stroke-width="4" stroke-linejoin="round"/>';
  }
  function wCloud(cx, cy, s) {
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')" fill="#ffffff" stroke="' + K + '" stroke-width="4"><circle cx="-16" cy="2" r="12"/><circle cx="0" cy="-6" r="15"/><circle cx="16" cy="2" r="12"/><rect x="-26" y="2" width="52" height="12" rx="6"/></g>';
  }

  G.addFrame({
    id: 'fr_fruit', price: 0, n: N('과일 프레임', 'Fruit Frame', 'フルーツフレーム', '水果相框', 'Khung trái cây'),
    draw: function (WW, HH) {
      var s = '<rect x="10" y="10" width="' + (WW - 20) + '" height="' + (HH - 20) + '" rx="30" fill="none" stroke="#fff7f2" stroke-width="16"/>' +
        '<rect x="18" y="18" width="' + (WW - 36) + '" height="' + (HH - 36) + '" rx="24" fill="none" stroke="#ffb3c6" stroke-width="4"/>' +
        wSlice(44, 44, 26, 135) + wBerry(WW - 46, 44, 1.25, 15) + wBerry(44, HH - 44, 1.25, -15) + wSlice(WW - 44, HH - 44, 26, -45) +
        wFlower(WW / 2, 30, 0.9, '#ffd0dc') + wFlower(WW / 2, HH - 30, 0.9, '#ffffff');
      return s;
    }
  });
  G.addFrame({
    id: 'fr_polaroid', price: 0, n: N('클래식 폴라로이드', 'Classic Polaroid', 'クラシックポラロイド', '經典拍立得', 'Polaroid cổ điển'),
    draw: function (WW, HH) {
      return '<path d="M 0 0 H ' + WW + ' V ' + HH + ' H 0 Z M 22 22 V ' + (HH - 64) + ' H ' + (WW - 22) + ' V 22 Z" fill="#fffdf8" fill-rule="evenodd"/>' +
        '<rect x="22" y="22" width="' + (WW - 44) + '" height="' + (HH - 86) + '" fill="none" stroke="#e8e0d4" stroke-width="3"/>' +
        '<text x="30" y="' + (HH - 22) + '" text-anchor="start" font-family="sans-serif" font-weight="800" font-size="15" fill="#c7a595" letter-spacing="1">FruitRabbit Garden</text>' +
        wBerry(WW - 46, HH - 32, 0.95, 12);
    }
  });
  G.addFrame({
    id: 'fr_heart', price: 30, n: N('하트 프레임', 'Heart Frame', 'ハートフレーム', '愛心相框', 'Khung trái tim'),
    draw: function (WW, HH) {
      var s = '<rect x="10" y="10" width="' + (WW - 20) + '" height="' + (HH - 20) + '" rx="34" fill="none" stroke="#ffd0dc" stroke-width="16"/>' +
        '<rect x="18" y="18" width="' + (WW - 36) + '" height="' + (HH - 36) + '" rx="28" fill="none" stroke="#ff8fa8" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round"/>';
      [[46, 46, 1.4], [WW - 46, 46, 1.1], [46, HH - 46, 1.1], [WW - 46, HH - 46, 1.4], [WW / 2, 32, 0.9], [WW / 2, HH - 32, 0.9]].forEach(function (p, i) { s += wHeart(p[0], p[1], p[2], i % 2 ? '#ffb3c6' : '#ff8fa8'); });
      return s;
    }
  });
  G.addFrame({
    id: 'fr_flower', price: 30, n: N('꽃 프레임', 'Flower Frame', 'お花フレーム', '花朵相框', 'Khung hoa'),
    draw: function (WW, HH) {
      var s = '<rect x="10" y="10" width="' + (WW - 20) + '" height="' + (HH - 20) + '" rx="30" fill="none" stroke="#ffffff" stroke-width="16"/>' +
        '<rect x="18" y="18" width="' + (WW - 36) + '" height="' + (HH - 36) + '" rx="24" fill="none" stroke="#a8e07f" stroke-width="4"/>';
      s += '<ellipse cx="32" cy="60" rx="16" ry="8" transform="rotate(-40 32 60)" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/>' +
        '<ellipse cx="' + (WW - 32) + '" cy="60" rx="16" ry="8" transform="rotate(40 ' + (WW - 32) + ' 60)" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/>' +
        '<ellipse cx="32" cy="' + (HH - 60) + '" rx="16" ry="8" transform="rotate(40 32 ' + (HH - 60) + ')" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/>' +
        '<ellipse cx="' + (WW - 32) + '" cy="' + (HH - 60) + '" rx="16" ry="8" transform="rotate(-40 ' + (WW - 32) + ' ' + (HH - 60) + ')" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/>';
      s += wFlower(46, 46, 1.5, '#ffd0dc', 0) + wFlower(WW - 46, 46, 1.3, '#ffffff', 18) + wFlower(46, HH - 46, 1.3, '#ffe38a', 36) + wFlower(WW - 46, HH - 46, 1.5, '#ffd0dc', 10) + wFlower(WW / 2, 30, 0.9, '#ffffff', 0) + wFlower(WW / 2, HH - 30, 0.9, '#ffd0dc', 22);
      return s;
    }
  });
  G.addFrame({
    id: 'fr_check', price: 40, n: N('체크 프레임', 'Check Frame', 'チェックフレーム', '格紋相框', 'Khung kẻ ô'),
    draw: function (WW, HH) {
      var s = '';
      function band(y, h) {
        var out = '<rect x="0" y="' + y + '" width="' + WW + '" height="' + h + '" fill="#fff7f2"/>';
        for (var x = 0; x < WW; x += 32) out += '<rect x="' + x + '" y="' + y + '" width="16" height="' + h + '" fill="#ffb3c6" opacity=".8"/>';
        for (var yy = y; yy < y + h; yy += 16) out += '<rect x="0" y="' + yy + '" width="' + WW + '" height="7" fill="#ffb3c6" opacity=".8"/>';
        out += '<rect x="0" y="' + (h === 30 && y === 0 ? h : y - 0) + '" width="' + WW + '" height="0" fill="none"/>';
        return out;
      }
      s += band(0, 30) + band(HH - 30, 30);
      s += '<rect x="0" y="0" width="30" height="' + HH + '" fill="#fff7f2"/>';
      for (var y = 0; y < HH; y += 32) s += '<rect x="0" y="' + y + '" width="30" height="16" fill="#ffb3c6" opacity=".8"/>';
      for (var x = 0; x < 30; x += 16) s += '<rect x="' + x + '" y="0" width="7" height="' + HH + '" fill="#ffb3c6" opacity=".8"/>';
      s += '<rect x="' + (WW - 30) + '" y="0" width="30" height="' + HH + '" fill="#fff7f2"/>';
      for (var y2 = 0; y2 < HH; y2 += 32) s += '<rect x="' + (WW - 30) + '" y="' + y2 + '" width="30" height="16" fill="#ffb3c6" opacity=".8"/>';
      for (var x2 = 0; x2 < 30; x2 += 16) s += '<rect x="' + (WW - 30 + x2) + '" y="0" width="7" height="' + HH + '" fill="#ffb3c6" opacity=".8"/>';
      s += '<rect x="24" y="24" width="' + (WW - 48) + '" height="' + (HH - 48) + '" rx="12" fill="none" stroke="#ffffff" stroke-width="6"/>';
      return s;
    }
  });
  G.addFrame({
    id: 'fr_birthday', price: 50, n: N('생일 프레임', 'Birthday Frame', 'お誕生日フレーム', '生日相框', 'Khung sinh nhật'),
    draw: function (WW, HH) {
      var s = '', cols = ['#ffb3c6', '#ffe38a', '#8ad0ff', '#a8e07f', '#c9b6f0', '#ff9fb6'];
      s += '<path d="M 0 16 Q ' + (WW / 2) + ' 48 ' + WW + ' 16" fill="none" stroke="' + K + '" stroke-width="4"/>';
      for (var i = 0; i < 12; i++) {
        var x = 10 + i * ((WW - 20) / 12);
        var y = 16 + 26 * Math.sin((x / WW) * Math.PI);
        s += '<path d="M ' + x + ' ' + y.toFixed(1) + ' L ' + (x + 34) + ' ' + (y + 4).toFixed(1) + ' L ' + (x + 17) + ' ' + (y + 32).toFixed(1) + ' Z" fill="' + cols[i % cols.length] + '" stroke="' + K + '" stroke-width="4" stroke-linejoin="round"/>';
      }
      s += '<rect x="10" y="10" width="' + (WW - 20) + '" height="' + (HH - 20) + '" rx="30" fill="none" stroke="#fff7f2" stroke-width="12"/>';
      [[30, HH - 34, '#ffb3c6'], [WW - 30, HH - 34, '#ffd35c'], [WW - 20, HH / 2, '#8ad0ff'], [24, HH / 2, '#a8e07f']].forEach(function (c, i) {
        s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="6" fill="' + c[2] + '" stroke="' + K + '" stroke-width="3"/><rect x="' + (c[0] - 8) + '" y="' + (c[1] + 4) + '" width="16" height="7" rx="3" fill="' + c[2] + '" stroke="' + K + '" stroke-width="3"/>';
      });
      return s;
    }
  });

  // ============================================================
  // 스티커 (9) — fx, fy = viewport 비율 위치, size(px, viewport 512 기준)
  // ============================================================
  G.STICKERS = [
    {
      id: 'st_watermelon', n: N('수박 조각', 'Watermelon', 'スイカ', '西瓜', 'Dưa hấu'), fx: 0.13, fy: 0.86, s: 0.95,
      draw: function () { return '<g transform="rotate(-18)"><path d="M -34 8 A 34 34 0 0 1 34 8 Z" fill="#7cc56a" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/><path d="M -26 8 A 26 26 0 0 1 26 8 Z" fill="#ea807e"/><path d="M -19 8 A 19 19 0 0 1 19 8 Z" fill="#f59593" opacity=".5"/><ellipse cx="-10" cy="-2" rx="4.5" ry="2.6" fill="' + BROWN + '"/><ellipse cx="6" cy="-6" rx="4.5" ry="2.6" fill="' + BROWN + '"/><ellipse cx="14" cy="2" rx="4.5" ry="2.6" fill="' + BROWN + '"/></g>'; }
    },
    {
      id: 'st_strawberry', n: N('딸기', 'Strawberry', 'いちご', '草莓', 'Dâu tây'), fx: 0.87, fy: 0.13, s: 0.95,
      draw: function () { return '<path d="M 0 30 C -26 16 -28 -16 0 -24 C 28 -16 26 16 0 30 Z" fill="#f2556f" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/><path d="M -20 -20 L -8 -14 L 0 -26 L 8 -14 L 20 -20 L 12 -8 L 0 -5 L -12 -8 Z" fill="#5aa84a" stroke="' + K + '" stroke-width="5" stroke-linejoin="round"/><circle cx="-8" cy="-2" r="2.4" fill="#ffe38a"/><circle cx="6" cy="2" r="2.4" fill="#ffe38a"/><circle cx="0" cy="14" r="2.4" fill="#ffe38a"/><circle cx="10" cy="-10" r="2.4" fill="#ffe38a"/>'; }
    },
    {
      id: 'st_heart', n: N('하트', 'Heart', 'ハート', '愛心', 'Trái tim'), fx: 0.88, fy: 0.85, s: 0.9,
      draw: function () { return wHeart(0, 0, 1.7, '#ff8fa8'); }
    },
    {
      id: 'st_star', n: N('별', 'Star', '星', '星星', 'Ngôi sao'), fx: 0.11, fy: 0.12, s: 0.9,
      draw: function () { return '<path d="M 0 -26 L 8 -9 L 26 -7 L 13 6 L 17 24 L 0 15 L -17 24 L -13 6 L -26 -7 L -8 -9 Z" fill="#ffd35c" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>'; }
    },
    {
      id: 'st_flower', n: N('꽃', 'Flower', 'お花', '小花', 'Bông hoa'), fx: 0.88, fy: 0.44, s: 0.85,
      draw: function () { return wFlower(0, 0, 2.0, '#ffd0dc', 0); }
    },
    {
      id: 'st_cloud', n: N('구름', 'Cloud', '雲', '雲朵', 'Đám mây'), fx: 0.13, fy: 0.42, s: 0.9,
      draw: function () { return wCloud(0, 0, 1.5); }
    },
    {
      id: 'st_ribbon', n: N('리본', 'Ribbon', 'リボン', '蝴蝶結', 'Nơ'), fx: 0.86, fy: 0.27, s: 0.7,
      draw: function () { return '<path d="M 0 0 C -8 -20 -40 -24 -42 -3 C -42 18 -9 20 0 0 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/><path d="M 0 0 C 8 -20 40 -24 42 -3 C 42 18 9 20 0 0 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/><circle cx="0" cy="0" r="9" fill="#ff9fb6" stroke="' + K + '" stroke-width="6"/>'; }
    },
    {
      id: 'st_sparkle', n: N('반짝이', 'Sparkles', 'きらきら', '閃光', 'Lấp lánh'), fx: 0.85, fy: 0.7, s: 0.8,
      draw: function () { return '<path d="M 0 -24 L 5 -5 L 24 0 L 5 5 L 0 24 L -5 5 L -24 0 L -5 -5 Z" fill="#fff3b0" stroke="#ffd35c" stroke-width="4" stroke-linejoin="round"/><path d="M 24 -22 L 27 -14 L 35 -11 L 27 -8 L 24 0 L 21 -8 L 13 -11 L 21 -14 Z" fill="#fff3b0" stroke="#ffd35c" stroke-width="3"/>'; }
    },
    {
      id: 'st_logo', n: N('FruitRabbit 로고', 'FruitRabbit Logo', 'FruitRabbit ロゴ', 'FruitRabbit 標誌', 'Logo FruitRabbit'), fx: 0.5, fy: 0.958, s: 1,
      draw: function () {
        return '<g transform="translate(0 0)"><rect x="-104" y="-21" width="208" height="38" rx="19" fill="rgba(255,255,255,.88)" stroke="#ffb3c6" stroke-width="4"/>' +
          '<g transform="translate(-82 -2) scale(.62)"><path d="M -34 8 A 34 34 0 0 1 34 8 Z" fill="#7cc56a" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/><path d="M -25 8 A 25 25 0 0 1 25 8 Z" fill="#ea807e"/><circle cx="-8" cy="-4" r="4" fill="' + BROWN + '"/><circle cx="8" cy="-4" r="4" fill="' + BROWN + '"/></g>' +
          '<text x="18" y="7" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="23" fill="#e0607f" letter-spacing="0.5">FruitRabbit</text></g>';
      }
    }
  ];

})();
