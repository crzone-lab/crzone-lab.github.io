/* 과일토끼 꾸미기 가든 — 추가 파츠 확장 세트 (+23: 모자 5 · 상의 4 · 하의 3 · 원피스 2 · 신발 2 · 액세서리 4 · 손소품 3) */
(function () {
  'use strict';
  var G = window.G, K = G.K, W = G.W, BROWN = G.BROWN;
  var uid = G.uid, LN = G.LN, EL = G.EL, CI = G.CI;
  function N(ko, en, ja, zh, vi) { return { ko: ko, en: en, ja: ja, zh: zh, vi: vi }; }

  var TOP_BODY = 'M184 442 L184 484 C184 502 196 514 214 514 L298 514 C316 514 328 502 328 484 L328 442 L282 442 Q270 456 256 458 Q242 456 230 442 Z';
  // 2026-12-22: 몸통 실루엣 안쪽에 타이트하게 붙는 캡소매(parts-clothes.js 와 동일 규칙)
  function sleeve(side, color, t, cuff) {
    var L = side === 'L';
    var d = L
      ? 'M 184 443 L 184 484 Q 184 495 196 500 Q 204 501 209 493 Q 201 478 202 449 Z'
      : 'M 328 443 L 328 484 Q 328 495 316 500 Q 308 501 303 493 Q 311 478 310 449 Z';
    var out = '<path d="' + d + '" fill="' + color + '" stroke="' + K + '" stroke-width="6.5" stroke-linejoin="round"/>';
    if (cuff) out += LN(L ? 'M 187 487 Q 197 497 208 493' : 'M 325 487 Q 315 497 304 493', 6, cuff);
    return out;
  }
  function topBody(fill, deco) {
    var id = uid();
    return '<clipPath id="' + id + '"><path d="' + TOP_BODY + '"/></clipPath>' +
      '<path d="' + TOP_BODY + '" fill="' + fill + '"/>' +
      '<g clip-path="url(#' + id + ')">' + (deco || '') + '</g>' +
      '<path d="' + TOP_BODY + '" fill="none" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>';
  }
  function topWithSleeves(fill, deco, slv) { return topBody(fill, deco) + sleeve('L', slv.color, slv.t, slv.cuff) + sleeve('R', slv.color, slv.t, slv.cuff); }
  function puffSleeve(side, color) {
    var cx = side === 'L' ? 203 : 309, cy = 470, rot = side === 'L' ? -8 : 8;
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="17" ry="24" transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')" fill="' + color + '" stroke="' + K + '" stroke-width="6.5"/>';
  }
  function bow(cx, cy, s, rot, fill, dark) {
    return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' +
      '<path d="M 0 0 C -10 -26 -52 -30 -54 -4 C -54 22 -12 26 0 0 Z" fill="' + fill + '" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
      '<path d="M 0 0 C 10 -26 52 -30 54 -4 C 54 22 12 26 0 0 Z" fill="' + fill + '" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
      '<path d="M -34 -6 C -30 -12 -22 -10 -18 -2 M 34 -6 C 30 -12 22 -10 18 -2" fill="none" stroke="' + (dark || '#e86f8d') + '" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="0" cy="0" r="12" fill="' + fill + '" stroke="' + K + '" stroke-width="7"/></g>';
  }
  function star(cx, cy, ro, ri, fill) {
    var pts = [], i, a;
    for (i = 0; i < 10; i++) { a = (Math.PI / 5) * i - Math.PI / 2; var r = i % 2 ? ri : ro; pts.push((cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1)); }
    return '<path d="M ' + pts.join(' L ') + ' Z" fill="' + fill + '"/>';
  }
  function pantsShape(d, fill, deco) {
    var id = uid();
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="' + fill + '"/><g clip-path="url(#' + id + ')">' + (deco || '') + '</g><path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>';
  }
  function skirtShape(fill, flare, bottomY, deco) {
    var d = 'M192 498 L320 498 L' + (256 + flare) + ' ' + bottomY + ' Q256 ' + (bottomY + 16) + ' ' + (256 - flare) + ' ' + bottomY + ' Z';
    return pantsShape(d, fill, deco);
  }
  function dressShape(fill, flare, bottomY, deco) {
    var d = 'M184 442 L184 480 Q184 500 206 502 L' + (256 - flare) + ' ' + bottomY + ' Q256 ' + (bottomY + 16) + ' ' + (256 + flare) + ' ' + bottomY + ' L306 502 Q328 500 328 480 L328 442 L282 442 Q270 456 256 458 Q242 456 230 442 Z';
    return pantsShape(d, fill, deco);
  }
  function bothShoes(fn) {
    var rig = G._feetRig;
    if (!rig || !rig.feet) return fn(216) + fn(296);
    return '<g class="foot-l" transform="' + G.footT(rig, 216, rig.feet.lx, rig.feet.cyL) + '">' + fn(216) + '</g>' +
      '<g class="foot-r" transform="' + G.footT(rig, 296, rig.feet.rx, rig.feet.cyR) + '">' + fn(296) + '</g>';
  }
  function held(inner) { return '<g transform="translate(374 490) rotate(6)">' + inner + '</g>'; }

  // ---------- 모자 (5) ----------
  G.addPart({
    id: 'hat_bow_blue', cat: 'hat', price: 0, n: N('하늘 리본', 'Sky Ribbon', 'そらいろリボン', '天空蝴蝶結', 'Nơ trời xanh'),
    draw: function () { return bow(334, 270, 0.82, 14, '#8ad0ff', '#5fb4ef'); }
  });
  G.addPart({
    id: 'hat_straw_pink', cat: 'hat', price: 30, n: N('분홍 밀짚모자', 'Pink Straw Hat', 'ピンク麦わら帽子', '粉紅草帽', 'Mũ rơm hồng'),
    draw: function () {
      return EL(256, 252, 152, 34, '#ffd9e6', 9) +
        '<path d="M 180 250 C 180 184 332 184 332 250 Z" fill="#ffc0d3" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>' +
        '<path d="M 183 236 C 220 250 292 250 329 236 L 331 252 C 292 266 220 266 181 252 Z" fill="#ffffff" stroke="' + K + '" stroke-width="7"/>' +
        bow(300, 240, 0.5, 15, '#ff8fa8', '#e0607f') + LN('M 150 252 Q 256 282 362 252', 4, '#f0b3c6');
    }
  });
  G.addPart({
    id: 'hat_antler', cat: 'hat', price: 50, n: N('사슴 뿔 머리띠', 'Antler Headband', 'しかのつのカチューシャ', '鹿角髮箍', 'Băng đô gạc nai'),
    draw: function () {
      var ant = '<path d="M 0 0 C -8 -34 -18 -56 -34 -76 M -10 -38 L -36 -46 M -18 -58 L -10 -84" fill="none" stroke="' + K + '" stroke-width="18" stroke-linecap="round"/>' +
        '<path d="M 0 0 C -8 -34 -18 -56 -34 -76 M -10 -38 L -36 -46 M -18 -58 L -10 -84" fill="none" stroke="#c99a6b" stroke-width="8" stroke-linecap="round"/>';
      return '<g transform="translate(196 244) rotate(-10)">' + ant + '</g><g transform="translate(316 244) scale(-1 1) rotate(-10)">' + ant + '</g>' +
        LN('M 140 286 Q 256 196 372 286', 12, '#c99a6b') + LN('M 140 286 Q 256 196 372 286', 3, '#a87b4e') +
        CI(156, 268, 6, '#ffb3c6', 3) + CI(356, 268, 6, '#ffb3c6', 3);
    }
  });
  G.addPart({
    id: 'hat_tiara', cat: 'hat', price: 60, n: N('공주 티아라', 'Princess Tiara', 'おひめさまのティアラ', '公主皇冠', 'Vương miện công chúa'),
    draw: function () {
      return '<path d="M 214 236 L 220 190 L 238 208 L 256 172 L 274 208 L 292 190 L 298 236 Q 256 250 214 236 Z" fill="#ffd35c" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>' +
        '<path d="M 214 226 Q 256 240 298 226" fill="none" stroke="' + K + '" stroke-width="6"/>' +
        CI(256, 196, 8, '#ff8fa8', 4) + CI(232, 214, 3.5, '#ffffff') + CI(256, 222, 4.5, '#8ad0ff', 3) + CI(280, 214, 3.5, '#ffffff') +
        CI(256, 164, 7, '#ffb347', 4) + CI(216, 184, 6, '#ffb347', 4) + CI(296, 184, 6, '#ffb347', 4) +
        CI(256, 130, 0, 'none');
    }
  });
  G.addPart({
    id: 'hat_beret_pink', cat: 'hat', price: 30, n: N('핑크 베레모', 'Pink Beret', 'ピンクベレー', '粉紅貝雷帽', 'Mũ nồi hồng'),
    draw: function () {
      return '<g transform="rotate(9 262 226)"><ellipse cx="262" cy="226" rx="106" ry="56" fill="#ffb3c6" stroke="' + K + '" stroke-width="9"/>' +
        '<path d="M 188 214 C 222 196 302 196 340 214" fill="none" stroke="#ff93ae" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M 260 172 L 256 156" stroke="' + K + '" stroke-width="8" stroke-linecap="round"/>' + CI(262, 236, 9, '#ffffff', 5) + '</g>';
    }
  });

  // ---------- 상의 (4) ----------
  G.addPart({
    id: 'top_tee_yellow', cat: 'top', price: 0, n: N('레몬 티셔츠', 'Lemon Tee', 'レモンTシャツ', '檸檬T恤', 'Áo thun chanh'),
    draw: function () {
      var deco = '<ellipse cx="256" cy="486" rx="24" ry="18" transform="rotate(-18 256 486)" fill="#ffe066" stroke="' + K + '" stroke-width="4"/>' +
        '<path d="M 236 480 L 276 492" stroke="#f2c94c" stroke-width="3.5"/>' +
        '<ellipse cx="282" cy="466" rx="11" ry="6" transform="rotate(-30 282 466)" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/>' +
        '<path d="M 230 446 Q 256 466 282 446" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round"/>';
      return topWithSleeves('#ffe38a', deco, { color: '#ffe38a', t: 0.42, cuff: '#ffd35c' });
    }
  });
  G.addPart({
    id: 'top_stripe_pink', cat: 'top', price: 20, n: N('핑크 줄무늬 티', 'Pink Stripe Tee', 'ピンクボーダーT', '粉紅條紋T', 'Áo sọc hồng'),
    draw: function () {
      var deco = '';
      for (var y = 446; y < 514; y += 24) deco += '<rect x="170" y="' + y + '" width="175" height="12" fill="#ffb3c6"/>';
      return topWithSleeves('#ffffff', deco, { color: '#ffb3c6', t: 0.42 });
    }
  });
  G.addPart({
    id: 'top_hoodie_mint', cat: 'top', price: 50, n: N('민트 후디', 'Mint Hoodie', 'ミントパーカー', '薄荷連帽衫', 'Áo hoodie bạc hà'),
    draw: function () {
      var deco = '<rect x="228" y="486" width="56" height="28" rx="8" fill="#a8e6cf" stroke="' + K + '" stroke-width="5"/>' +
        LN('M 244 458 L 242 484', 5) + LN('M 268 458 L 270 484', 5) + CI(242, 486, 4, '#ff8fa8') + CI(270, 486, 4, '#ff8fa8') +
        star(256, 472, 11, 4.6, '#ffffff');
      return topWithSleeves('#a8e6cf', deco, { color: '#a8e6cf', t: 0.8, cuff: '#83d4b6' });
    }
  });
  G.addPart({
    id: 'top_sweater_blue', cat: 'top', price: 40, n: N('구름 니트', 'Cloud Knit', 'くもニット', '雲朵針織衫', 'Áo len mây'),
    draw: function () {
      var deco = '';
      for (var x = 196; x < 330; x += 22) deco += '<rect x="' + x + '" y="440" width="5" height="80" fill="#6bb8f0" opacity=".45"/>';
      deco += '<rect x="170" y="502" width="175" height="14" fill="#6bb8f0"/>' +
        '<g fill="#ffffff" stroke="' + K + '" stroke-width="3.5"><circle cx="242" cy="484" r="11"/><circle cx="258" cy="476" r="14"/><circle cx="275" cy="485" r="11"/><rect x="236" y="482" width="46" height="12" rx="6"/></g>';
      return topWithSleeves('#8ad0ff', deco, { color: '#8ad0ff', t: 0.82, cuff: '#6bb8f0' });
    }
  });

  // ---------- 하의 (3) ----------
  G.addPart({
    id: 'bot_shorts_denim', cat: 'bottom', price: 0, n: N('데님 반바지', 'Denim Shorts', 'デニムショートパンツ', '牛仔短褲', 'Quần short denim'),
    draw: function () {
      var d = 'M186 498 L186 530 Q186 544 202 544 L240 544 Q248 544 248 534 L250 522 L262 522 L264 534 Q264 544 272 544 L310 544 Q326 544 326 530 L326 498 Z';
      var deco = '<rect x="180" y="494" width="152" height="12" fill="#5f88b8"/>' + LN('M 256 505 L 256 522', 4, '#4f77a8') +
        '<rect x="180" y="530" width="76" height="14" fill="#93b8e4"/><rect x="256" y="530" width="76" height="14" fill="#93b8e4"/>' + CI(256, 500, 3.5, '#ffd35c', 2.5);
      return pantsShape(d, '#7fa8d9', deco);
    }
  });
  G.addPart({
    id: 'bot_skirt_mint', cat: 'bottom', price: 30, n: N('민트 스커트', 'Mint Skirt', 'ミントスカート', '薄荷裙', 'Váy bạc hà'),
    draw: function () {
      var deco = '<rect x="180" y="494" width="160" height="12" fill="#83d4b6"/>';
      for (var x = 190; x < 340; x += 30) deco += CI(x, 548, 5, '#ffffff', 0, 'opacity=".9"');
      for (var x2 = 205; x2 < 330; x2 += 30) deco += CI(x2, 532, 4, '#ffffff', 0, 'opacity=".9"');
      return skirtShape('#a8e6cf', 100, 552, deco);
    }
  });
  G.addPart({
    id: 'bot_pleat_lav', cat: 'bottom', price: 40, n: N('라벤더 롱 스커트', 'Lavender Long Skirt', 'ラベンダーロングスカート', '薰衣草長裙', 'Váy dài oải hương'),
    draw: function () {
      var deco = '<rect x="180" y="494" width="160" height="12" fill="#a48fd9"/>';
      for (var x = 214; x <= 300; x += 21) deco += LN('M ' + x + ' 500 L ' + (256 + (x - 256) * 1.48) + ' 572', 4, '#a48fd9');
      deco += '<rect x="150" y="556" width="220" height="12" fill="#e6dcff"/>';
      return skirtShape('#c9b6f0', 104, 562, deco);
    }
  });

  // ---------- 원피스 (2) ----------
  G.addPart({
    id: 'dress_mint', cat: 'dress', price: 40, n: N('민트 여름 원피스', 'Mint Summer Dress', 'ミントサマーワンピ', '薄荷夏日洋裝', 'Váy hè bạc hà'),
    draw: function () {
      var deco = '<rect x="150" y="498" width="220" height="10" fill="#ffffff"/><rect x="150" y="558" width="220" height="14" fill="#ffffff"/>';
      [[214, 474], [282, 478], [230, 508], [296, 512], [196, 532], [252, 536], [312, 544], [222, 552], [276, 558]].forEach(function (p) { deco += CI(p[0], p[1], 6, '#ffffff', 0, 'opacity=".95"'); });
      var out = dressShape('#a8e6cf', 94, 556, deco) + puffSleeve('L', '#a8e6cf') + puffSleeve('R', '#a8e6cf');
      out += bow(256, 499, 0.42, 0, '#ffffff', '#d9f2e8');
      return out;
    }
  });
  G.addPart({
    id: 'dress_star', cat: 'dress', price: 70, n: N('별빛 드레스', 'Starlight Dress', '星空ドレス', '星光禮服', 'Váy ánh sao'),
    draw: function () {
      var deco = '<rect x="150" y="498" width="220" height="12" fill="#ffd35c"/>' +
        '<path d="M 160 590 L 352 590 L 352 552 Q 256 570 160 552 Z" fill="#7a78d1" opacity=".85"/>';
      [[210, 468], [284, 470], [244, 486], [300, 500], [192, 512], [256, 528], [312, 540], [222, 552], [278, 560]].forEach(function (p) { deco += star(p[0], p[1], 8, 3.4, '#ffe38a'); });
      var out = dressShape('#5b6bb5', 100, 560, deco) + sleeve('L', '#5b6bb5', 0.5, '#ffd35c') + sleeve('R', '#5b6bb5', 0.5, '#ffd35c');
      out += '<path d="M 226 444 Q 232 464 256 466 Q 280 464 286 444 Q 256 452 226 444 Z" fill="#ffd35c" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>';
      return out;
    }
  });

  // ---------- 신발 (2) ----------
  G.addPart({
    id: 'shoes_sneaker_blue', cat: 'shoes', price: 20, n: N('하늘 운동화', 'Sky Sneakers', 'そらいろスニーカー', '天空運動鞋', 'Giày thể thao xanh'),
    draw: function () {
      return bothShoes(function (cx) {
        return EL(cx, 568, 43, 27, '#8ad0ff', 8) +
          '<path d="M ' + (cx - 42) + ' 576 Q ' + cx + ' 596 ' + (cx + 42) + ' 576 L ' + (cx + 42) + ' 584 Q ' + cx + ' 602 ' + (cx - 42) + ' 584 Z" fill="#ffffff" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
          LN('M ' + (cx - 14) + ' 552 L ' + (cx + 10) + ' 562', 5) + LN('M ' + (cx - 8) + ' 546 L ' + (cx + 16) + ' 556', 5) + CI(cx + 22, 568, 7, '#ffd35c', 4);
      });
    }
  });
  G.addPart({
    id: 'shoes_mary_pink', cat: 'shoes', price: 20, n: N('핑크 메리제인', 'Pink Mary Janes', 'ピンクメリージェーン', '粉紅瑪莉珍鞋', 'Giày Mary Jane hồng'),
    draw: function () {
      return bothShoes(function (cx) {
        return EL(cx, 568, 42, 26, '#ff9fb6', 8) +
          LN('M ' + (cx - 26) + ' 552 Q ' + cx + ' 546 ' + (cx + 26) + ' 552', 8, '#ff9fb6') +
          '<path d="M ' + cx + ' 545 C ' + (cx - 8) + ' 538 ' + (cx - 18) + ' 540 ' + (cx - 16) + ' 548 C ' + (cx - 14) + ' 554 ' + (cx - 4) + ' 552 ' + cx + ' 545 Z" fill="#ffffff" stroke="' + K + '" stroke-width="4"/>' +
          '<path d="M ' + cx + ' 545 C ' + (cx + 8) + ' 538 ' + (cx + 18) + ' 540 ' + (cx + 16) + ' 548 C ' + (cx + 14) + ' 554 ' + (cx + 4) + ' 552 ' + cx + ' 545 Z" fill="#ffffff" stroke="' + K + '" stroke-width="4"/>' + CI(cx, 545, 4.5, '#ffffff', 3.5) +
          EL(cx - 12, 576, 8, 4, '#ffffff', 0, 'opacity=".45"');
      });
    }
  });

  // ---------- 액세서리 (4) ----------
  G.addPart({
    id: 'acc_glasses_gold', cat: 'acc', price: 30, n: N('골드 안경', 'Gold Glasses', 'ゴールドメガネ', '金框眼鏡', 'Kính gọng vàng'),
    draw: function (o, sp) {
      var tx = sp === 'dog' ? 143 : 117;
      return CI(-52, 0, 29, 'rgba(255,248,220,.28)', 0, 'stroke="#d9a12c" stroke-width="7"') +
        CI(52, 0, 29, 'rgba(255,248,220,.28)', 0, 'stroke="#d9a12c" stroke-width="7"') +
        LN('M -23 -5 Q 0 -14 23 -5', 7, '#d9a12c') + LN('M -81 -3 L ' + (-tx) + ' -9', 7, '#d9a12c') + LN('M 81 -3 L ' + tx + ' -9', 7, '#d9a12c') +
        LN('M -70 -16 L -60 -22', 4, '#ffffff', 'opacity=".85"');
    }
  });
  G.addPart({
    id: 'acc_scarf_mint', cat: 'acc', price: 20, n: N('민트 스카프', 'Mint Scarf', 'ミントスカーフ', '薄荷圍巾', 'Khăn bạc hà'),
    draw: function () {
      return '<path d="M 188 410 Q 256 454 324 410 L 324 436 Q 256 484 188 436 Z" fill="#a8e6cf" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M 282 452 L 308 448 L 312 498 Q 298 506 286 498 Z" fill="#a8e6cf" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        LN('M 198 426 Q 256 468 314 426', 4, '#83d4b6') + LN('M 290 470 L 308 468 M 292 482 L 309 480 M 294 494 L 310 492', 4, '#ffffff');
    }
  });
  G.addPart({
    id: 'acc_bag_mint', cat: 'acc', price: 30, n: N('민트 크로스백', 'Mint Cross Bag', 'ミントクロスバッグ', '薄荷斜背包', 'Túi đeo chéo bạc hà'),
    draw: function () {
      return LN('M 304 446 L 192 512', 10, '#b9825a') + LN('M 304 446 L 192 512', 4, '#e8bfa0') +
        '<rect x="162" y="502" width="66" height="48" rx="12" fill="#a8e6cf" stroke="' + K + '" stroke-width="7"/>' +
        '<path d="M 166 516 Q 195 530 224 516" fill="none" stroke="' + K + '" stroke-width="6"/>' + CI(195, 518, 5, '#ffffff', 4) +
        star(195, 536, 9, 4, '#ffffff');
    }
  });
  G.addPart({
    id: 'acc_bowtie_yellow', cat: 'acc', price: 0, n: N('노란 나비 리본', 'Yellow Bow Tie', 'きいろのボウタイ', '黃色蝴蝶領結', 'Nơ bướm vàng'),
    draw: function () {
      return '<path d="M 256 436 C 240 420 214 424 218 442 C 222 458 244 452 256 436 Z" fill="#ffd35c" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M 256 436 C 272 420 298 424 294 442 C 290 458 268 452 256 436 Z" fill="#ffd35c" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        CI(256, 436, 10, '#ffd35c', 6) + LN('M 226 436 L 244 435 M 268 435 L 286 436', 4, '#e8b93c');
    }
  });

  // ---------- 손소품 (3) ----------
  G.addPart({
    id: 'item_pear', cat: 'item', price: 30, n: N('배', 'Pear', 'なし', '梨子', 'Quả lê'),
    draw: function () {
      return held('<path d="M 0 -26 C 10 -26 14 -16 16 -4 C 28 4 30 24 0 30 C -30 24 -28 4 -16 -4 C -14 -16 -10 -26 0 -26 Z" fill="#c9e37a" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        LN('M 0 -26 Q 2 -34 6 -38', 6, '#8f5f3e') + '<ellipse cx="20" cy="-36" rx="13" ry="7" transform="rotate(-24 20 -36)" fill="#7cc56a" stroke="' + K + '" stroke-width="5"/>' +
        EL(-10, 8, 6, 10, '#ffffff', 0, 'opacity=".45" transform="rotate(20 -10 8)"'));
    }
  });
  G.addPart({
    id: 'item_cupcake', cat: 'item', price: 50, n: N('컵케이크', 'Cupcake', 'カップケーキ', '杯子蛋糕', 'Bánh cupcake'),
    draw: function () {
      return held('<path d="M -24 -2 L 24 -2 L 18 30 Q 0 36 -18 30 Z" fill="#ffd0dc" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        LN('M -12 -2 L -10 32 M 0 -2 L 0 34 M 12 -2 L 10 32', 4, '#ff9fb6') +
        '<path d="M -26 -2 Q -28 -24 -8 -24 Q -4 -40 12 -34 Q 28 -32 26 -10 Q 28 -2 20 -2 Z" fill="#fff7fa" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        CI(6, -36, 10, '#f2556f', 7) + CI(3, -39, 3, '#fff', 0, 'opacity=".7"') + LN('M 10 -44 L 14 -50', 5, '#5aa84a') +
        CI(-10, -14, 2.6, '#ff9fb6') + CI(8, -12, 2.6, '#ff9fb6') + CI(14, -20, 2.6, '#8ad0ff'));
    }
  });
  G.addPart({
    id: 'item_icecream', cat: 'item', price: 40, n: N('아이스크림', 'Ice Cream', 'アイスクリーム', '冰淇淋', 'Kem que'),
    draw: function () {
      return held('<path d="M -22 -10 L 22 -10 L 0 40 Z" fill="#f2c98a" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        LN('M -12 -2 L 10 20 M 0 2 L 14 16 M -10 10 L 6 26', 3.4, '#d9a05a') +
        CI(-10, -22, 16, '#ffd0dc', 8) + CI(12, -22, 16, '#a8e6cf', 8) + CI(0, -40, 17, '#fff3b0', 8) +
        CI(0, -56, 8, '#f2556f', 6) + CI(-4, -44, 4, '#ffffff', 0, 'opacity=".6"'));
    }
  });

})();
