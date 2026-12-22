/* 과일토끼 꾸미기 가든 — 액세서리 (16) · 손소품 (12) */
(function () {
  'use strict';
  var G = window.G, K = G.K, W = G.W, BROWN = G.BROWN;
  var uid = G.uid, S = G.S, LN = G.LN, EL = G.EL, CI = G.CI;
  function N(ko, en, ja, zh, vi) { return { ko: ko, en: en, ja: ja, zh: zh, vi: vi }; }

  // 안경/선글라스 — 2026-12-22: 눈 좌표계(눈 중심 ±52, 0 · scale = eyeDx/52) 기준으로 전면 재배치.
  //   브리지가 각 종의 실제 눈 사이에 정확히 걸리고, 다리 끝은 종마다 머리 폭에 맞춘다(토끼·고양이 117 · 강아지 143).
  function templeX(species) { return species === 'dog' ? 143 : 117; }
  function glassesFrame(fill, strokeCol, sw, species) {
    var tx = templeX(species);
    return CI(-52, 0, 29, fill, 0, 'stroke="' + strokeCol + '" stroke-width="' + (sw || 7) + '"') +
      CI(52, 0, 29, fill, 0, 'stroke="' + strokeCol + '" stroke-width="' + (sw || 7) + '"') +
      LN('M -23 -5 Q 0 -14 23 -5', sw || 7, strokeCol) +
      LN('M -81 -3 L ' + (-tx) + ' -9', sw || 7, strokeCol) + LN('M 81 -3 L ' + tx + ' -9', sw || 7, strokeCol);
  }

  G.addPart({
    id: 'acc_glasses', cat: 'acc', price: 0, n: N('동글 안경', 'Round Glasses', 'まるメガネ', '圓框眼鏡', 'Kính tròn'),
    draw: function (o, sp) { return glassesFrame('rgba(255,255,255,.25)', '#4a3b3b', 7, sp) + LN('M -70 -16 L -60 -22', 4, '#ffffff', 'opacity=".8"'); }
  });
  G.addPart({
    id: 'acc_sunglasses', cat: 'acc', price: 30, n: N('선글라스', 'Sunglasses', 'サングラス', '太陽眼鏡', 'Kính râm'),
    draw: function (o, sp) {
      var tx = templeX(sp);
      return EL(-52, 0, 30, 25, '#3a3540', 7, 'opacity=".94"') + EL(52, 0, 30, 25, '#3a3540', 7, 'opacity=".94"') +
        LN('M -22 -6 Q 0 -15 22 -6', 7) + LN('M -82 -3 L ' + (-tx) + ' -9', 7) + LN('M 82 -3 L ' + tx + ' -9', 7) +
        LN('M -66 -12 L -50 -20', 5, '#ffffff', 'opacity=".55"') + LN('M 38 -12 L 54 -20', 5, '#ffffff', 'opacity=".55"');
    }
  });
  G.addPart({
    id: 'acc_glasses_flower', cat: 'acc', price: 40, n: N('꽃무늬 안경', 'Flower Glasses', 'お花メガネ', '花朵眼鏡', 'Kính hoa'),
    draw: function (o, sp) {
      var out = glassesFrame('rgba(255,243,246,.35)', '#e06a8a', 7, sp);
      out += '<g transform="translate(76 -26)">';
      for (var i = 0; i < 5; i++) {
        var a = i * 72 * Math.PI / 180;
        out += '<circle cx="' + (Math.cos(a) * 8).toFixed(1) + '" cy="' + (Math.sin(a) * 8).toFixed(1) + '" r="6" fill="#ffd0dc" stroke="' + K + '" stroke-width="3.5"/>';
      }
      out += '<circle cx="0" cy="0" r="5.5" fill="#ffd35c" stroke="' + K + '" stroke-width="3.5"/></g>';
      return out;
    }
  });
  // 스카프·목도리·목걸이 — 2026-12-22: 배(손 아래)에서 턱/목선 쪽으로 올려 목에 두른 모양으로 재배치.
  G.addPart({
    id: 'acc_scarf', cat: 'acc', price: 0, n: N('분홍 스카프', 'Pink Scarf', 'ピンクスカーフ', '粉紅圍巾', 'Khăn hồng'),
    draw: function () {
      return '<path d="M 188 410 Q 256 454 324 410 L 324 436 Q 256 484 188 436 Z" fill="#ffb3c6" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M 206 456 L 232 462 L 236 506 Q 222 514 208 506 Z" fill="#ffb3c6" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        LN('M 198 426 Q 256 468 314 426', 4, '#ff93ae') + LN('M 214 480 L 232 478', 4, '#ff93ae') + LN('M 215 493 L 233 491', 4, '#ff93ae');
    }
  });
  G.addPart({
    id: 'acc_muffler', cat: 'acc', price: 40, n: N('체크 목도리', 'Check Muffler', 'チェックマフラー', '格紋圍巾', 'Khăn kẻ ô'),
    draw: function () {
      var deco = '';
      for (var x = 196; x < 324; x += 22) deco += '<rect x="' + x + '" y="402" width="6" height="92" fill="#e8a92c" opacity=".8"/>';
      for (var y = 420; y < 490; y += 22) deco += '<rect x="184" y="' + y + '" width="144" height="6" fill="#f2556f" opacity=".7"/>';
      var id = uid();
      return '<defs><clipPath id="' + id + '"><path d="M 188 410 Q 256 454 324 410 L 324 440 Q 256 488 188 440 Z"/></clipPath></defs>' +
        '<path d="M 188 410 Q 256 454 324 410 L 324 440 Q 256 488 188 440 Z" fill="#f7e3d4"/>' +
        '<g clip-path="url(#' + id + ')">' + deco + '</g>' +
        '<path d="M 188 410 Q 256 454 324 410 L 324 440 Q 256 488 188 440 Z" fill="none" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M 282 452 L 310 448 L 314 498 Q 300 506 288 498 Z" fill="#f7e3d4" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        LN('M 292 468 L 310 466 M 293 480 L 311 478 M 295 492 L 312 490', 4, '#f2556f');
    }
  });
  G.addPart({
    id: 'acc_necklace', cat: 'acc', price: 40, n: N('하트 목걸이', 'Heart Necklace', 'ハートネックレス', '愛心項鍊', 'Dây chuyền trái tim'),
    draw: function () {
      return LN('M 214 418 Q 256 462 298 418', 5, '#ffd35c') +
        '<path d="M 256 464 C 242 452 226 454 230 468 C 234 480 248 474 256 464 Z" fill="#ff8fa8" stroke="' + K + '" stroke-width="5"/>' +
        '<path d="M 256 464 C 270 452 286 454 282 468 C 278 480 264 474 256 464 Z" fill="#ff8fa8" stroke="' + K + '" stroke-width="5"/>' +
        CI(256, 463, 9, '#ff8fa8', 5) + CI(252, 460, 3, '#fff', 0, 'opacity=".7"');
    }
  });
  G.addPart({
    id: 'acc_pearls', cat: 'acc', price: 50, n: N('진주 목걸이', 'Pearl Necklace', 'パールネックレス', '珍珠項鍊', 'Dây chuyền ngọc trai'),
    draw: function () {
      var out = '';
      var pts = [[214, 418], [224, 432], [238, 442], [250, 446], [262, 442], [276, 432], [298, 418]];
      pts.forEach(function (p) { out += CI(p[0], p[1], 7, '#fff7fa', 5) + CI(p[0] - 2, p[1] - 2, 2.2, '#ffffff'); });
      out += CI(256, 460, 9, '#fff7fa', 5) + CI(254, 458, 2.6, '#ffffff');
      return out;
    }
  });
  G.addPart({
    id: 'acc_bowtie', cat: 'acc', price: 0, n: N('나비 리본', 'Bow Tie', 'ボウタイ', '蝴蝶領結', 'Nơ bướm'),
    draw: function () {
      return '<path d="M 256 436 C 240 420 214 424 218 442 C 222 458 244 452 256 436 Z" fill="#f2556f" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M 256 436 C 272 420 298 424 294 442 C 290 458 268 452 256 436 Z" fill="#f2556f" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        CI(256, 436, 10, '#f2556f', 6);
    }
  });
  G.addPart({
    id: 'acc_bandana', cat: 'acc', price: 30, n: N('과일 반다나', 'Fruit Bandana', 'フルーツバンダナ', '水果領巾', 'Khăn bandana trái cây'),
    draw: function () {
      return '<path d="M 200 420 Q 256 444 312 420 L 256 484 Z" fill="#8ad0ff" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        CI(256, 446, 6, '#ffd35c') + CI(238, 436, 4, '#ff9fb6') + CI(276, 436, 4, '#ff9fb6') + CI(256, 466, 4, '#7cc56a');
    }
  });
  G.addPart({
    id: 'acc_bag', cat: 'acc', price: 50, n: N('크로스백', 'Cross Bag', 'クロスバッグ', '斜背包', 'Túi đeo chéo'),
    draw: function () {
      return LN('M 304 446 L 192 512', 10, '#b9825a') + LN('M 304 446 L 192 512', 4, '#e8bfa0') +
        '<rect x="162" y="502" width="66" height="48" rx="12" fill="#ff9fb6" stroke="' + K + '" stroke-width="7"/>' +
        '<path d="M 166 516 Q 195 530 224 516" fill="none" stroke="' + K + '" stroke-width="6"/>' + CI(195, 518, 5, '#ffd35c', 4) +
        '<path d="M 195 532 C 185 522 174 524 177 535 C 180 544 190 540 195 532 Z" fill="#f2556f"/><path d="M 195 532 C 205 522 216 524 213 535 C 210 544 200 540 195 532 Z" fill="#f2556f"/>' + CI(195, 532, 4.5, '#f2556f');
    }
  });
  G.addPart({
    id: 'acc_backpack', cat: 'acc', price: 40, back: true, n: N('딸기 배낭', 'Berry Backpack', 'いちごリュック', '草莓背包', 'Ba lô dâu tây'),
    drawBack: function () {
      return '<rect x="150" y="430" width="212" height="110" rx="46" fill="#f2556f" stroke="' + K + '" stroke-width="9"/>' +
        '<rect x="190" y="486" width="132" height="44" rx="18" fill="#ff8b9c" stroke="' + K + '" stroke-width="7"/>' +
        '<path d="M 236 430 L 220 408 L 244 416 L 256 398 L 268 416 L 292 408 L 276 430 Z" fill="#5aa84a" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>';
    },
    draw: function () {
      return '<path d="M 214 440 L 214 490 M 298 440 L 298 490" stroke="' + K + '" stroke-width="18" stroke-linecap="round"/>' +
        '<path d="M 214 440 L 214 490 M 298 440 L 298 490" stroke="#ff8b9c" stroke-width="8" stroke-linecap="round"/>';
    }
  });
  G.addPart({
    id: 'acc_wings_angel', cat: 'acc', price: 80, back: true, n: N('천사 날개', 'Angel Wings', '天使の翼', '天使翅膀', 'Cánh thiên thần'),
    drawBack: function () {
      var wing = 'M 214 430 C 150 360 58 366 50 430 C 46 468 80 486 104 470 C 78 482 64 462 74 446 C 96 456 130 476 160 500 C 176 510 200 500 214 486 Z';
      return '<g fill="#ffffff" stroke="#b9aee0" stroke-width="8" stroke-linejoin="round">' +
        '<path d="' + wing + '"/><path d="' + wing + '" transform="translate(512 0) scale(-1 1)"/></g>' +
        LN('M 196 448 C 160 420 112 410 80 424', 4, '#d6cdf2') + LN('M 196 468 C 164 448 126 442 96 448', 4, '#d6cdf2') +
        LN('M 316 448 C 352 420 400 410 432 424', 4, '#d6cdf2') + LN('M 316 468 C 348 448 386 442 416 448', 4, '#d6cdf2');
    },
    draw: function () { return ''; }
  });
  G.addPart({
    id: 'acc_wings_fairy', cat: 'acc', price: 80, back: true, n: N('요정 날개', 'Fairy Wings', 'ようせいの翼', '精靈翅膀', 'Cánh tiên'),
    drawBack: function () {
      var w = 'M 214 452 C 160 400 64 392 56 440 C 50 476 96 490 120 474 C 104 500 140 516 170 494 C 184 520 210 512 216 492 Z';
      return '<g opacity=".9"><path d="' + w + '" fill="#b8f0e0" stroke="#7fd0bd" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="' + w + '" transform="translate(512 0) scale(-1 1)" fill="#f7c9ec" stroke="#e39fd4" stroke-width="8" stroke-linejoin="round"/></g>' +
        CI(96, 432, 9, '#ffffff', 0, 'opacity=".8"') + CI(140, 470, 6, '#ffffff', 0, 'opacity=".8"') + CI(416, 432, 9, '#ffffff', 0, 'opacity=".8"') + CI(372, 470, 6, '#ffffff', 0, 'opacity=".8"');
    },
    draw: function () { return ''; }
  });
  G.addPart({
    id: 'acc_cape', cat: 'acc', price: 70, back: true, n: N('빨간 망토', 'Red Cape', '赤ずきんマント', '紅色斗篷', 'Áo choàng đỏ'),
    drawBack: function () {
      return '<path d="M 196 440 C 150 470 120 520 118 566 Q 256 596 394 566 C 392 520 362 470 316 440 Z" fill="#e8566c" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>' +
        LN('M 190 520 Q 256 544 322 520', 4, '#c23c52');
    },
    draw: function () {
      return '<path d="M 204 442 Q 256 468 308 442 L 300 462 Q 256 484 212 462 Z" fill="#e8566c" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' + CI(256, 464, 7, '#ffd35c', 5);
    }
  });
  G.addPart({
    id: 'acc_headphones', cat: 'acc', price: 50, n: N('오버이어 헤드폰', 'Headphones', 'ヘッドホン', '耳罩式耳機', 'Tai nghe'),
    draw: function () {
      return LN('M 118 330 C 118 200 394 200 394 330', 22) + LN('M 118 330 C 118 200 394 200 394 330', 10, '#ff8fa8') +
        '<rect x="88" y="316" width="46" height="70" rx="22" fill="#ff8fa8" stroke="' + K + '" stroke-width="8"/>' +
        '<rect x="378" y="316" width="46" height="70" rx="22" fill="#ff8fa8" stroke="' + K + '" stroke-width="8"/>' +
        LN('M 100 340 L 122 340 M 390 340 L 412 340', 4, '#e0607f') +
        CI(362, 274, 16, '#ffe38a', 6) + CI(354, 268, 3.5, '#fff', 0, 'opacity=".8"');
    }
  });
  G.addPart({
    id: 'acc_flowercorsage', cat: 'acc', price: 20, n: N('꽃 브로치', 'Flower Brooch', 'お花ブローチ', '花朵胸針', 'Trâm hoa'),
    draw: function () {
      var out = '<g transform="translate(304 478)">';
      for (var i = 0; i < 5; i++) {
        var a = i * 72 * Math.PI / 180;
        out += '<circle cx="' + (Math.cos(a) * 10).toFixed(1) + '" cy="' + (Math.sin(a) * 10).toFixed(1) + '" r="8" fill="#ffffff" stroke="' + K + '" stroke-width="4"/>';
      }
      out += '<circle cx="0" cy="0" r="7" fill="#ffd35c" stroke="' + K + '" stroke-width="4"/></g>' +
        '<ellipse cx="288" cy="488" rx="12" ry="6" transform="rotate(30 288 488)" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/>';
      return out;
    }
  });

  // ============================================================
  // 손소품 (12) — 오른손 (358,516) 위에 들려 있음
  // ============================================================
  function held(inner) { return '<g transform="translate(374 490) rotate(6)">' + inner + '</g>'; }

  G.addPart({
    id: 'item_watermelon', cat: 'item', price: 0, n: N('수박 조각', 'Watermelon Slice', 'スイカのスライス', '西瓜切片', 'Miếng dưa hấu'),
    draw: function () {
      return held('<g transform="rotate(-18)">' +
        '<path d="M -34 6 A 34 34 0 0 1 34 6 Z" fill="#7cc56a" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="M -26 6 A 26 26 0 0 1 26 6 Z" fill="#ea807e"/>' +
        '<path d="M -19 6 A 19 19 0 0 1 19 6 Z" fill="#f59593" opacity=".55"/>' +
        '<ellipse cx="-10" cy="-4" rx="4.5" ry="2.6" fill="' + BROWN + '"/><ellipse cx="6" cy="-8" rx="4.5" ry="2.6" fill="' + BROWN + '"/><ellipse cx="14" cy="0" rx="4.5" ry="2.6" fill="' + BROWN + '"/><ellipse cx="-2" cy="1" rx="4.5" ry="2.6" fill="' + BROWN + '"/>' +
        '</g>');
    }
  });
  G.addPart({
    id: 'item_strawberry', cat: 'item', price: 0, n: N('딸기', 'Strawberry', 'いちご', '草莓', 'Dâu tây'),
    draw: function () {
      return held('<path d="M 0 30 C -26 16 -28 -16 0 -24 C 28 -16 26 16 0 30 Z" fill="#f2556f" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="M -20 -20 L -8 -14 L 0 -26 L 8 -14 L 20 -20 L 12 -8 L 0 -5 L -12 -8 Z" fill="#5aa84a" stroke="' + K + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<circle cx="-8" cy="-2" r="2.4" fill="#ffe38a"/><circle cx="6" cy="2" r="2.4" fill="#ffe38a"/><circle cx="0" cy="14" r="2.4" fill="#ffe38a"/><circle cx="10" cy="-10" r="2.4" fill="#ffe38a"/><circle cx="-12" cy="10" r="2.4" fill="#ffe38a"/>');
    }
  });
  G.addPart({
    id: 'item_apple', cat: 'item', price: 0, n: N('사과', 'Apple', 'りんご', '蘋果', 'Quả táo'),
    draw: function () {
      return held('<path d="M 0 -16 C 12 -30 32 -20 28 4 C 26 22 12 30 0 24 C -12 30 -26 22 -28 4 C -32 -20 -12 -30 0 -16 Z" fill="#f0455e" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        LN('M 0 -16 Q 2 -26 6 -32', 6, '#8f5f3e') + '<ellipse cx="18" cy="-30" rx="12" ry="6.5" transform="rotate(-24 18 -30)" fill="#7cc56a" stroke="' + K + '" stroke-width="5"/>' +
        EL(-12, -2, 5, 9, '#ffffff', 0, 'transform="rotate(20 -12 -2)" opacity=".55"'));
    }
  });
  G.addPart({
    id: 'item_lemon', cat: 'item', price: 0, n: N('레몬', 'Lemon', 'レモン', '檸檬', 'Quả chanh'),
    draw: function () {
      return held('<g transform="rotate(-18)"><path d="M -34 0 C -34 -18 -18 -24 0 -24 C 18 -24 34 -18 34 0 C 34 18 18 24 0 24 C -18 24 -34 18 -34 0 Z" fill="#ffe066" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="M -28 0 Q 0 -6 28 0" fill="none" stroke="#f2c94c" stroke-width="4"/>' + EL(-12, -8, 8, 4, '#ffffff', 0, 'opacity=".6"') + '</g>' +
        '<ellipse cx="22" cy="-28" rx="13" ry="7" transform="rotate(-30 22 -28)" fill="#7cc56a" stroke="' + K + '" stroke-width="5"/>');
    }
  });
  G.addPart({
    id: 'item_kiwi', cat: 'item', price: 30, n: N('키위 반쪽', 'Kiwi Half', 'キウイ半分', '奇異果半顆', 'Nửa quả kiwi'),
    draw: function () {
      return held(CI(0, 4, 29, '#a67c52', 8) + CI(0, 4, 24, '#a8d96b') + CI(0, 4, 9, '#f0fbd8') +
        CI(0, -10, 2.4, '#2c2c2c') + CI(10, -4, 2.4, '#2c2c2c') + CI(10, 10, 2.4, '#2c2c2c') + CI(0, 18, 2.4, '#2c2c2c') + CI(-10, 10, 2.4, '#2c2c2c') + CI(-10, -4, 2.4, '#2c2c2c') +
        '<path d="M -16 -2 L -8 -8 M 16 -2 L 8 -8" stroke="#2c2c2c" stroke-width="2.4" stroke-linecap="round"/>');
    }
  });
  G.addPart({
    id: 'item_grape', cat: 'item', price: 30, n: N('포도 한 송이', 'Grapes', 'ぶどう', '葡萄', 'Chùm nho'),
    draw: function () {
      var out = held(LN('M 0 -22 Q 2 -34 10 -38', 6, '#8f5f3e') + '<ellipse cx="22" cy="-34" rx="13" ry="7" transform="rotate(-24 22 -34)" fill="#7cc56a" stroke="' + K + '" stroke-width="5"/>');
      var pts = [[-14, -16], [0, -18], [14, -16], [-20, -2], [-6, -4], [8, -4], [22, -2], [-14, 10], [0, 10], [14, 10], [-6, 22], [8, 22], [0, 34]];
      pts.forEach(function (p, i) { out += CI(p[0], p[1], 10, i % 2 ? '#a37bd0' : '#b48be0', 6) + CI(p[0] - 3, p[1] - 3, 2.6, '#e6d2ff'); });
      return out;
    }
  });
  G.addPart({
    id: 'item_peach', cat: 'item', price: 30, n: N('복숭아', 'Peach', 'もも', '水蜜桃', 'Quả đào'),
    draw: function () {
      return held('<path d="M 0 -14 C 14 -30 36 -18 30 6 C 26 24 12 30 0 24 C -12 30 -26 24 -30 6 C -36 -18 -14 -30 0 -14 Z" fill="#ffb3a7" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="M 0 -14 Q -8 6 0 24" fill="none" stroke="#e58f86" stroke-width="5" stroke-linecap="round"/>' +
        '<ellipse cx="20" cy="-30" rx="13" ry="7" transform="rotate(-28 20 -30)" fill="#7cc56a" stroke="' + K + '" stroke-width="5"/>' +
        '<ellipse cx="-12" cy="0" rx="6" ry="10" fill="#ffd9cf" opacity=".6"/>');
    }
  });
  G.addPart({
    id: 'item_cherry', cat: 'item', price: 30, n: N('체리 두 알', 'Cherries', 'さくらんぼ', '雙櫻桃', 'Hai quả anh đào'),
    draw: function () {
      return held(LN('M -16 6 C -14 -18 -4 -32 8 -38', 6, '#5aa84a') + LN('M 16 6 C 14 -16 10 -28 8 -38', 6, '#5aa84a') +
        '<ellipse cx="24" cy="-34" rx="13" ry="7" transform="rotate(-24 24 -34)" fill="#7cc56a" stroke="' + K + '" stroke-width="5"/>' +
        CI(-16, 16, 18, '#f0455e', 8) + CI(16, 16, 18, '#f0455e', 8) + CI(-22, 10, 4.5, '#fff', 0, 'opacity=".7"') + CI(10, 10, 4.5, '#fff', 0, 'opacity=".7"'));
    }
  });
  G.addPart({
    id: 'item_pineapple', cat: 'item', price: 50, n: N('파인애플', 'Pineapple', 'パイナップル', '鳳梨', 'Quả dứa'),
    draw: function () {
      var d = 'M -20 -8 L 20 -8 L 18 34 Q 0 42 -18 34 Z';
      var id = uid();
      return held('<defs><clipPath id="' + id + '"><path d="' + d + '"/></clipPath></defs>' +
        '<path d="' + d + '" fill="#ffc93c"/>' +
        '<g clip-path="url(#' + id + ')" stroke="#d9962c" stroke-width="3">' +
        '<path d="M -24 -10 L 8 40 M -14 -10 L 18 40 M -4 -10 L 26 36 M -20 0 L 0 40 M -20 14 L -10 40 M -20 28 L -18 38"/>' +
        '<path d="M 24 -10 L -8 40 M 14 -10 L -18 40 M 4 -10 L -26 36 M 20 0 L 0 40 M 20 14 L 10 40 M 20 28 L 18 38"/></g>' +
        '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="M -14 -8 L -20 -34 L -6 -22 L 0 -40 L 6 -22 L 20 -34 L 14 -8 Z" fill="#5aa84a" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>');
    }
  });
  G.addPart({
    id: 'item_orange', cat: 'item', price: 30, n: N('오렌지', 'Orange', 'オレンジ', '柳橙', 'Quả cam'),
    draw: function () {
      return held(CI(0, 2, 28, '#ffa73c', 8) +
        '<path d="M 0 -26 Q 0 2 0 30 M -26 2 Q 0 2 26 2 M -18 -16 Q 0 2 18 20 M 18 -16 Q 0 2 -18 20" fill="none" stroke="#e8862c" stroke-width="3" opacity=".8"/>' +
        EL(-11, -8, 7, 4, '#ffffff', 0, 'opacity=".55"') +
        '<ellipse cx="16" cy="-30" rx="13" ry="7" transform="rotate(-24 16 -30)" fill="#7cc56a" stroke="' + K + '" stroke-width="5"/>' + LN('M 0 -26 L 2 -34', 6, '#8f5f3e'));
    }
  });
  G.addPart({
    id: 'item_banana', cat: 'item', price: 30, n: N('바나나', 'Banana', 'バナナ', '香蕉', 'Quả chuối'),
    draw: function () {
      return held('<g transform="rotate(-14)"><path d="M -28 -18 C -30 12 -10 30 22 26 C 34 24 38 14 34 8 C 20 18 -2 14 -12 0 C -16 -8 -16 -14 -14 -20 Z" fill="#ffe066" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        LN('M -20 -14 Q -14 12 16 20', 4, '#f2c94c') + LN('M 32 12 L 38 8', 9, '#8f5f3e') + CI(-24, -20, 5, '#8f5f3e', 4) + '</g>');
    }
  });
  G.addPart({
    id: 'item_parfait', cat: 'item', price: 60, n: N('과일 파르페', 'Fruit Parfait', 'フルーツパフェ', '水果聖代', 'Ly kem trái cây'),
    draw: function () {
      return held('<path d="M -22 -12 L 22 -12 L 12 26 Q 0 32 -12 26 Z" fill="#fff7fa" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="M -19 -4 L 19 -4 L 16 8 Q 0 12 -16 8 Z" fill="#ffd0dc"/>' +
        '<path d="M -16 12 L 16 12 L 13 22 Q 0 28 -13 22 Z" fill="#ffe9a8"/>' +
        CI(0, -22, 16, '#fff7fa', 7) + CI(-10, -30, 10, '#ffb3c6', 6) + CI(10, -30, 10, '#ffd0dc', 6) +
        '<path d="M 0 -50 C -14 -38 -16 -24 0 -18 C 16 -24 14 -38 0 -50 Z" fill="#f2556f" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M -6 -48 L 0 -56 L 6 -48" fill="none" stroke="#5aa84a" stroke-width="6" stroke-linecap="round"/>' +
        LN('M 20 -34 L 34 -52', 7, '#ffd35c') + CI(36, -54, 6, '#ffd35c', 5) + LN('M -30 28 L 30 28', 8));
    }
  });

})();
