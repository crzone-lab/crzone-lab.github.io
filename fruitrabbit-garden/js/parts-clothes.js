/* 과일토끼 꾸미기 가든 — 옷 파츠 (상의 16 · 하의 10 · 원피스 8 · 신발 8) */
(function () {
  'use strict';
  var G = window.G, K = G.K, W = G.W, BROWN = G.BROWN;
  var uid = G.uid, S = G.S, LN = G.LN, EL = G.EL, CI = G.CI;
  function N(ko, en, ja, zh, vi) { return { ko: ko, en: en, ja: ja, zh: zh, vi: vi }; }

  var TOP_BODY = 'M184 442 L184 484 C184 502 196 514 214 514 L298 514 C316 514 328 502 328 484 L328 442 L282 442 Q270 456 256 458 Q242 456 230 442 Z';

  // 소매 — 2026-12-22: 몸통 실루엣(184..328) 안쪽에 타이트하게 붙는 캡소매로 전면 교체.
  //   기존에는 양쪽으로 벌어진 소매가 몸통 밖으로 삐져나갔다. 이제는 몸통 테두리를 따라 안쪽으로만 감싼다.
  function sleeve(side, color, t, cuff, wB, wC) {
    var L = side === 'L';
    var d = L
      ? 'M 184 443 L 184 484 Q 184 495 196 500 Q 204 501 209 493 Q 201 478 202 449 Z'
      : 'M 328 443 L 328 484 Q 328 495 316 500 Q 308 501 303 493 Q 311 478 310 449 Z';
    var out = '<path d="' + d + '" fill="' + color + '" stroke="' + K + '" stroke-width="6.5" stroke-linejoin="round"/>';
    if (cuff) out += LN(L ? 'M 187 487 Q 197 497 208 493' : 'M 325 487 Q 315 497 304 493', 6, cuff);
    return out;
  }
  function sleevesBoth(color, t, cuff, wB, wC) { return sleeve('L', color, t, cuff, wB, wC) + sleeve('R', color, t, cuff, wB, wC); }
  // 짧은 퍼프 소매도 몸통 안쪽(187..223 / 289..325)에 작게 붙인다.
  function puffSleeve(side, color) {
    var cx = side === 'L' ? 203 : 309, cy = 470, rot = side === 'L' ? -8 : 8;
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="17" ry="24" transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')" fill="' + color + '" stroke="' + K + '" stroke-width="6.5"/>';
  }
  function topBody(fill, deco, sw) {
    var id = uid();
    return '<clipPath id="' + id + '"><path d="' + TOP_BODY + '"/></clipPath>' +
      '<path d="' + TOP_BODY + '" fill="' + fill + '"/>' +
      '<g clip-path="url(#' + id + ')">' + (deco || '') + '</g>' +
      '<path d="' + TOP_BODY + '" fill="none" stroke="' + K + '" stroke-width="' + (sw || 7) + '" stroke-linejoin="round"/>';
  }
  // 상의 몸통을 먼저 그린 뒤 소매를 위에 얹는다(소매가 몸통 안쪽에 딱 붙어 보이도록)
  function topWithSleeves(fill, deco, slv) {
    slv = slv || {};
    return topBody(fill, deco) + sleeve('L', slv.color || fill, slv.t, slv.cuff, slv.wB, slv.wC) + sleeve('R', slv.color || fill, slv.t, slv.cuff, slv.wB, slv.wC);
  }
  function miniBerry(cx, cy, s, col) {
    s = s || 1; col = col || '#f2556f';
    return '<g transform="translate(' + cx + ' ' + cy + ') scale(' + s + ')">' +
      '<path d="M 0 16 C -16 12 -16 -8 0 -12 C 16 -8 16 12 0 16 Z" fill="' + col + '" stroke="' + K + '" stroke-width="4.5" stroke-linejoin="round"/>' +
      '<path d="M -11 -12 L -3 -8 L 0 -16 L 3 -8 L 11 -12 L 5 -4 L 0 -2 L -5 -4 Z" fill="#5aa84a" stroke="' + K + '" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="-4" cy="2" r="1.8" fill="#ffe38a"/><circle cx="3" cy="6" r="1.8" fill="#ffe38a"/><circle cx="4" cy="-2" r="1.8" fill="#ffe38a"/>' +
      '</g>';
  }

  // ============================================================
  // 상의 (16)
  // ============================================================
  G.addPart({
    id: 'top_tshirt', cat: 'top', price: 0, n: N('기본 티셔츠', 'Basic Tee', 'ベーシックTシャツ', '基本T恤', 'Áo thun cơ bản'),
    draw: function () {
      var deco = '<rect x="170" y="500" width="175" height="16" fill="#ffb3c6"/>' + miniBerry(256, 478, 1.05) +
        '<path d="M 230 446 Q 256 466 282 446" fill="none" stroke="#ffb3c6" stroke-width="8" stroke-linecap="round"/>';
      return topWithSleeves('#ffffff', deco, { color: '#ffffff', t: 0.42, cuff: '#ffb3c6' });
    }
  });
  G.addPart({
    id: 'top_stripe', cat: 'top', price: 0, n: N('하늘 줄무늬 티', 'Sky Stripe Tee', 'スカイボーダーT', '天空條紋T', 'Áo sọc trời xanh'),
    draw: function () {
      var deco = '';
      for (var y = 446; y < 514; y += 24) deco += '<rect x="170" y="' + y + '" width="175" height="12" fill="#8ad0ff"/>';
      return topWithSleeves('#ffffff', deco, { color: '#8ad0ff', t: 0.42 });
    }
  });
  G.addPart({
    id: 'top_hoodie', cat: 'top', price: 0, n: N('노란 후디', 'Sunny Hoodie', 'きいろパーカー', '陽光連帽衫', 'Áo hoodie vàng'),
    draw: function () {
      var deco = '<rect x="228" y="486" width="56" height="28" rx="8" fill="#ffd35c" stroke="' + K + '" stroke-width="5"/>' +
        LN('M 244 458 L 242 484', 5) + LN('M 268 458 L 270 484', 5) + CI(242, 486, 4, '#ff8fa8') + CI(270, 486, 4, '#ff8fa8') +
        '<path d="M 226 470 Q 256 482 286 470" fill="none" stroke="#e8b93c" stroke-width="5"/>';
      return topWithSleeves('#ffd35c', deco, { color: '#ffd35c', t: 0.8, cuff: '#f2b93c' });
    }
  });
  G.addPart({
    id: 'top_blouse', cat: 'top', price: 0, n: N('레이스 블라우스', 'Lace Blouse', 'レースブラウス', '蕾絲襯衫', 'Áo sơ mi ren'),
    draw: function () {
      var deco = '<path d="M 248 458 L 256 474 L 264 458 Z" fill="#ffd9e6"/>';
      for (var y = 474; y < 512; y += 12) deco += CI(256, y, 3.5, '#ffb3c6');
      var out = topBody('#fff7fa', deco) + puffSleeve('L', '#fff7fa') + puffSleeve('R', '#fff7fa');
      // 피터팬 칼라 + 리본
      out += '<path d="M 226 444 Q 230 466 258 466 Q 254 448 240 442 Z" fill="#ffffff" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M 286 444 Q 282 466 254 466 Q 258 448 272 442 Z" fill="#ffffff" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M 256 468 C 246 456 232 458 236 470 C 240 480 252 476 256 468 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="5"/>' +
        '<path d="M 256 468 C 266 456 280 458 276 470 C 272 480 260 476 256 468 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="5"/>' + CI(256, 468, 6, '#ff9fb6', 4);
      return out;
    }
  });
  G.addPart({
    id: 'top_sweater', cat: 'top', price: 30, n: N('딸기 니트', 'Berry Knit Sweater', 'いちごニット', '草莓針織衫', 'Áo len dâu tây'),
    draw: function () {
      var deco = '';
      for (var x = 196; x < 330; x += 22) deco += '<rect x="' + x + '" y="440" width="5" height="80" fill="#ff9fb6" opacity=".55"/>';
      deco += '<rect x="170" y="500" width="175" height="16" fill="#ff93ae"/>';
      for (var xx = 186; xx < 330; xx += 12) deco += '<rect x="' + xx + '" y="500" width="4" height="16" fill="#ffd9e6" opacity=".8"/>';
      deco += miniBerry(256, 480, 1.25, '#f2556f');
      return topWithSleeves('#ffb3c6', deco, { color: '#ffb3c6', t: 0.82, cuff: '#ff93ae' });
    }
  });
  G.addPart({
    id: 'top_denim', cat: 'top', price: 40, n: N('데님 재킷', 'Denim Jacket', 'デニムジャケット', '牛仔外套', 'Áo khoác denim'),
    draw: function () {
      var deco = '<rect x="230" y="468" width="22" height="18" rx="3" fill="#93b8e4" stroke="#4f77a8" stroke-width="4"/>' +
        '<rect x="260" y="468" width="22" height="18" rx="3" fill="#93b8e4" stroke="#4f77a8" stroke-width="4"/>' +
        LN('M 256 458 L 256 514', 4, '#4f77a8') + CI(256, 472, 3.4, '#ffd35c', 3) + CI(256, 488, 3.4, '#ffd35c', 3) + CI(256, 504, 3.4, '#ffd35c', 3) +
        '<rect x="184" y="498" width="144" height="6" fill="#4f77a8" opacity=".7"/>';
      var out = topWithSleeves('#7fa8d9', deco, { color: '#7fa8d9', t: 0.82, cuff: '#5f88b8' });
      out += '<path d="M 222 442 L 244 442 L 256 462 L 236 460 Z" fill="#93b8e4" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M 290 442 L 268 442 L 256 462 L 276 460 Z" fill="#93b8e4" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>';
      return out;
    }
  });
  G.addPart({
    id: 'top_cardigan', cat: 'top', price: 40, n: N('라벤더 가디건', 'Lavender Cardigan', 'ラベンダーカーデ', '薰衣草開襟衫', 'Áo khoác tím oải hương'),
    draw: function () {
      var deco = '<path d="M 238 442 L 256 492 L 274 442 Z" fill="#ffffff"/>' +
        LN('M 256 492 L 256 514', 4, '#8c74c9') + CI(256, 478, 4, '#ffd35c', 3) + CI(256, 498, 4, '#ffd35c', 3) +
        '<rect x="196" y="486" width="26" height="18" rx="4" fill="#b9a2e8" stroke="#8c74c9" stroke-width="4"/>' +
        '<rect x="290" y="486" width="26" height="18" rx="4" fill="#b9a2e8" stroke="#8c74c9" stroke-width="4"/><rect x="170" y="504" width="175" height="12" fill="#b9a2e8"/>';
      return topWithSleeves('#c9b6f0', deco, { color: '#c9b6f0', t: 0.82, cuff: '#a48fd9' });
    }
  });
  G.addPart({
    id: 'top_sailor', cat: 'top', price: 40, n: N('세일러 상의', 'Sailor Top', 'セーラー服', '水手服上衣', 'Áo thủy thủ'),
    draw: function () {
      var deco = '';
      var out = topWithSleeves('#ffffff', deco, { color: '#ffffff', t: 0.82, cuff: '#3f5d9e' });
      out += '<path d="M 224 442 L 256 486 L 288 442 L 312 452 L 256 512 L 200 452 Z" fill="#3f5d9e" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        LN('M 214 456 L 256 500 L 298 456', 4, '#ffffff') +
        '<path d="M 256 484 C 244 470 228 472 232 486 C 236 498 250 494 256 484 Z" fill="#f2556f" stroke="' + K + '" stroke-width="5"/>' +
        '<path d="M 256 484 C 268 470 284 472 280 486 C 276 498 262 494 256 484 Z" fill="#f2556f" stroke="' + K + '" stroke-width="5"/>' + CI(256, 484, 6, '#f2556f', 4);
      return out;
    }
  });
  G.addPart({
    id: 'top_watermelon', cat: 'top', price: 50, n: N('수박 티셔츠', 'Watermelon Tee', 'スイカTシャツ', '西瓜T恤', 'Áo thun dưa hấu'),
    draw: function () {
      var deco = '<path d="M 214 500 A 42 42 0 0 0 298 500 Z" fill="#7cc56a" stroke="' + K + '" stroke-width="5"/>' +
        '<path d="M 222 500 A 34 34 0 0 0 290 500 Z" fill="#ea807e"/>' +
        '<circle cx="240" cy="486" r="3" fill="' + BROWN + '"/><circle cx="256" cy="480" r="3" fill="' + BROWN + '"/><circle cx="272" cy="486" r="3" fill="' + BROWN + '"/><circle cx="248" cy="496" r="3" fill="' + BROWN + '"/><circle cx="264" cy="496" r="3" fill="' + BROWN + '"/>' +
        '<path d="M 230 446 Q 256 466 282 446" fill="none" stroke="#ffb3c6" stroke-width="8" stroke-linecap="round"/>';
      return topWithSleeves('#ffffff', deco, { color: '#7cc56a', t: 0.42, cuff: '#5aa84a' });
    }
  });
  G.addPart({
    id: 'top_flower', cat: 'top', price: 50, n: N('꽃무늬 블라우스', 'Floral Blouse', '花柄ブラウス', '碎花襯衫', 'Áo hoa nhí'),
    draw: function () {
      var deco = '';
      var pts = [[206, 466], [240, 482], [276, 466], [306, 490], [222, 502], [266, 506], [292, 508], [250, 462]];
      pts.forEach(function (p, i) {
        deco += '<g transform="translate(' + p[0] + ' ' + p[1] + ')"><circle cx="0" cy="-5" r="4" fill="#ff9fb6"/><circle cx="5" cy="-2" r="4" fill="#ff9fb6"/><circle cx="3" cy="4" r="4" fill="#ff9fb6"/><circle cx="-3" cy="4" r="4" fill="#ff9fb6"/><circle cx="-5" cy="-2" r="4" fill="#ff9fb6"/><circle cx="0" cy="0" r="3" fill="#ffd35c"/></g>';
      });
      return topWithSleeves('#fff3e0', deco, { color: '#fff3e0', t: 0.6, cuff: '#ffd9c4' });
    }
  });
  G.addPart({
    id: 'top_overall', cat: 'top', price: 30, n: N('멜빵 상의', 'Overall Top', 'オーバーオール', '吊帶上衣', 'Áo yếm'),
    draw: function () {
      var deco = '';
      for (var y = 448; y < 514; y += 20) deco += '<rect x="170" y="' + y + '" width="175" height="8" fill="#ffe9a8"/>';
      var out = topBody('#fff3c4', deco);   // 멜빵 상의 = 민소매 실루엣
      out += '<path d="M 228 444 L 240 444 L 238 478 L 226 478 Z" fill="#7fa8d9" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M 284 444 L 272 444 L 274 478 L 286 478 Z" fill="#7fa8d9" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<rect x="224" y="472" width="64" height="44" rx="8" fill="#7fa8d9" stroke="' + K + '" stroke-width="7"/>' +
        CI(236, 478, 4.5, '#ffd35c', 3) + CI(276, 478, 4.5, '#ffd35c', 3) +
        '<rect x="243" y="486" width="26" height="18" rx="4" fill="none" stroke="#4f77a8" stroke-width="4"/>';
      return out;
    }
  });
  G.addPart({
    id: 'top_puffer', cat: 'top', price: 70, n: N('민트 패딩', 'Mint Puffer', 'ミントダウン', '薄荷羽絨服', 'Áo phao bạc hà'),
    draw: function () {
      var deco = '';
      for (var y = 464; y < 514; y += 22) deco += LN('M 180 ' + y + ' Q 256 ' + (y + 8) + ' 332 ' + y, 4, '#7fcfb3');
      deco += LN('M 256 458 L 256 514', 4, '#4f9d85') + miniBerry(300, 498, 0.8);
      var out = topBody('#a8e6cf', deco) + sleeve('L', '#a8e6cf', 0.8, '#8fd9be') + sleeve('R', '#a8e6cf', 0.8, '#8fd9be') +
        '<rect x="214" y="436" width="84" height="22" rx="11" fill="#a8e6cf" stroke="' + K + '" stroke-width="7"/>' +
        LN('M 222 447 L 290 447', 3, '#7fcfb3');
      return out;
    }
  });
  G.addPart({
    id: 'top_sport', cat: 'top', price: 50, n: N('스포티 후디', 'Sporty Hoodie', 'スポーティーパーカー', '運動連帽衫', 'Áo hoodie thể thao'),
    draw: function () {
      var deco = '<rect x="170" y="474" width="175" height="14" fill="#ffffff"/>' +
        '<rect x="170" y="500" width="175" height="14" fill="#6bb8f0"/>' +
        '<path d="M 256 462 L 263 478 L 280 480 L 266 490 L 270 506 L 256 497 L 242 506 L 246 490 L 232 480 L 249 478 Z" fill="#ffd35c" stroke="' + K + '" stroke-width="4" stroke-linejoin="round"/>' +
        LN('M 244 458 L 242 478', 5) + LN('M 268 458 L 270 478', 5);
      return topWithSleeves('#8ad0ff', deco, { color: '#8ad0ff', t: 0.46, cuff: '#3c8fd6' });
    }
  });
  G.addPart({
    id: 'top_lace', cat: 'top', price: 60, n: N('핑크 레이스 탑', 'Pink Lace Top', 'ピンクレーストップ', '粉紅蕾絲上衣', 'Áo ren hồng'),
    draw: function () {
      var deco = '';
      for (var x = 200; x < 330; x += 24) deco += '<circle cx="' + x + '" cy="' + 470 + '" r="4" fill="#ffffff"/>' + '<circle cx="' + (x + 12) + '" cy="' + 494 + '" r="4" fill="#ffffff"/>';
      deco += '<rect x="170" y="504" width="175" height="14" fill="#ffe9f0"/>';
      var out = topBody('#ffd9e6', deco) + puffSleeve('L', '#ffd9e6') + puffSleeve('R', '#ffd9e6');
      var neck = '';
      for (var i = 0; i < 7; i++) neck += '<circle cx="' + (214 + i * 14) + '" cy="' + (447 + (i === 0 || i === 6 ? 4 : i === 1 || i === 5 ? 8 : 11)) + '" r="9" fill="#ffffff" stroke="' + K + '" stroke-width="5"/>';
      out += '<g>' + neck + '</g>';
      return out;
    }
  });
  G.addPart({
    id: 'top_peach', cat: 'top', price: 60, n: N('복숭아 니트', 'Peach Knit', 'ももニット', '蜜桃針織衫', 'Áo len đào'),
    draw: function () {
      var deco = '<rect x="170" y="502" width="175" height="14" fill="#ffb08c"/>' +
        CI(256, 482, 24, '#ffb3a0', 6) + '<path d="M 256 460 C 248 472 248 492 256 504" fill="none" stroke="#e58f86" stroke-width="4" stroke-linecap="round"/>' +
        '<ellipse cx="272" cy="462" rx="13" ry="7" transform="rotate(-30 272 462)" fill="#7cc56a" stroke="' + K + '" stroke-width="4"/>' +
        '<ellipse cx="244" cy="484" rx="6" ry="4" fill="#fff" opacity=".5"/>';
      return topWithSleeves('#ffc4a3', deco, { color: '#ffc4a3', t: 0.82, cuff: '#ffb08c' });
    }
  });
  G.addPart({
    id: 'top_pajama', cat: 'top', price: 40, n: N('별빛 파자마', 'Starry Pajama', '星のパジャマ', '星空睡衣', 'Áo ngủ ngôi sao'),
    draw: function () {
      var deco = '';
      [[212, 470], [244, 486], [282, 472], [306, 500], [224, 504], [276, 504]].forEach(function (p) {
        deco += '<path d="M ' + p[0] + ' ' + (p[1] - 7) + ' L ' + (p[0] + 2.5) + ' ' + (p[1] - 2) + ' L ' + (p[0] + 8) + ' ' + p[1] + ' L ' + (p[0] + 2.5) + ' ' + (p[1] + 2) + ' L ' + p[0] + ' ' + (p[1] + 7) + ' L ' + (p[0] - 2.5) + ' ' + (p[1] + 2) + ' L ' + (p[0] - 8) + ' ' + p[1] + ' L ' + (p[0] - 2.5) + ' ' + (p[1] - 2) + ' Z" fill="#ffe38a"/>';
      });
      deco += '<path d="M 258 470 A 13 13 0 1 0 272 488 A 10 10 0 1 1 258 470 Z" fill="#ffe38a"/>';
      var out = topWithSleeves('#5b6bb5', deco, { color: '#5b6bb5', t: 0.82, cuff: '#ffffff' });
      out += '<path d="M 232 446 Q 256 462 280 446" fill="none" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>' + CI(256, 470, 4, '#ffffff', 3);
      return out;
    }
  });

  // ============================================================
  // 하의 (10)
  // ============================================================
  var PANTS = 'M188 498 L188 540 C188 549 196 553 208 553 L232 553 C240 553 244 548 244 540 L247 524 L265 524 L268 540 C268 548 272 553 280 553 L304 553 C316 553 324 549 324 540 L324 498 Z';
  function pants(fill, deco, sw) {
    var id = uid();
    return '<clipPath id="' + id + '"><path d="' + PANTS + '"/></clipPath>' +
      '<path d="' + PANTS + '" fill="' + fill + '"/>' +
      '<g clip-path="url(#' + id + ')">' + (deco || '') + '</g>' +
      '<path d="' + PANTS + '" fill="none" stroke="' + K + '" stroke-width="' + (sw || 7) + '" stroke-linejoin="round"/>';
  }
  function skirt(fill, flare, bottomY, deco, sw) {
    var d = 'M192 498 L320 498 L' + (256 + flare) + ' ' + bottomY + ' Q256 ' + (bottomY + 16) + ' ' + (256 - flare) + ' ' + bottomY + ' Z';
    var id = uid();
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>' +
      '<path d="' + d + '" fill="' + fill + '"/>' +
      '<g clip-path="url(#' + id + ')">' + (deco || '') + '</g>' +
      '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (sw || 7) + '" stroke-linejoin="round"/>';
  }

  G.addPart({
    id: 'bot_jeans', cat: 'bottom', price: 0, n: N('청바지', 'Blue Jeans', 'ジーンズ', '牛仔褲', 'Quần jeans'),
    draw: function () {
      var deco = LN('M 256 502 L 256 524', 4, '#4f77a8') + LN('M 190 512 Q 214 518 240 512', 4, '#4f77a8') + LN('M 322 512 Q 298 518 272 512', 4, '#4f77a8') +
        '<rect x="184" y="496" width="144" height="10" fill="#5f88b8"/>' +
        '<rect x="186" y="544" width="60" height="12" fill="#93b8e4"/><rect x="266" y="544" width="60" height="12" fill="#93b8e4"/>' + CI(256, 501, 3.5, '#ffd35c', 2.5);
      return pants('#7fa8d9', deco);
    }
  });
  G.addPart({
    id: 'bot_shorts', cat: 'bottom', price: 0, n: N('수박 반바지', 'Watermelon Shorts', 'スイカパンツ', '西瓜短褲', 'Quần short dưa hấu'),
    draw: function () {
      var d = 'M186 498 L186 530 Q186 544 202 544 L240 544 Q248 544 248 534 L250 522 L262 522 L264 534 Q264 544 272 544 L310 544 Q326 544 326 530 L326 498 Z';
      var id = uid();
      var deco = '<rect x="180" y="494" width="152" height="12" fill="#7cc56a"/>' +
        '<rect x="180" y="532" width="70" height="14" fill="#7cc56a"/><rect x="262" y="532" width="70" height="14" fill="#7cc56a"/>' +
        CI(214, 516, 3, BROWN) + CI(232, 520, 3, BROWN) + CI(206, 524, 3, BROWN) + CI(298, 516, 3, BROWN) + CI(280, 520, 3, BROWN) + CI(306, 524, 3, BROWN);
      return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath><path d="' + d + '" fill="#ea807e"/><g clip-path="url(#' + id + ')">' + deco + '</g><path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>';
    }
  });
  G.addPart({
    id: 'bot_skirt', cat: 'bottom', price: 0, n: N('플리츠 스커트', 'Pleated Skirt', 'プリーツスカート', '百褶裙', 'Váy xếp ly'),
    draw: function () {
      var deco = '';
      for (var x = 214; x <= 300; x += 21) deco += LN('M ' + x + ' 500 L ' + (256 + (x - 256) * 1.45) + ' 566', 4, '#ff93ae');
      deco += '<rect x="188" y="494" width="136" height="12" fill="#ff93ae"/>';
      return skirt('#ffb3c6', 100, 552, deco);
    }
  });
  G.addPart({
    id: 'bot_check', cat: 'bottom', price: 30, n: N('체크 스커트', 'Check Skirt', 'チェックスカート', '格紋裙', 'Váy kẻ ô'),
    draw: function () {
      var deco = '<rect x="180" y="494" width="160" height="12" fill="#e8b98a"/>';
      for (var x = 196; x < 380; x += 30) deco += '<rect x="' + x + '" y="490" width="10" height="90" fill="#e8b98a" opacity=".8"/>';
      for (var y = 508; y < 575; y += 24) deco += '<rect x="140" y="' + y + '" width="240" height="9" fill="#ff9fb6" opacity=".7"/>';
      deco += '<rect x="180" y="494" width="160" height="8" fill="#f7e3d4"/>';
      return skirt('#f7e3d4', 98, 552, deco);
    }
  });
  G.addPart({
    id: 'bot_tutu', cat: 'bottom', price: 60, n: N('발레 튀튀', 'Ballet Tutu', 'バレエチュチュ', '芭蕾紗裙', 'Váy ba lê'),
    draw: function () {
      var out = '';
      out += '<path d="M 176 520 Q 256 552 336 520 L 348 546 Q 256 584 164 546 Z" fill="#ffd0e0" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>';
      out += '<path d="M 186 506 Q 256 536 326 506 L 336 530 Q 256 562 176 530 Z" fill="#ffe6ef" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>';
      out += '<path d="M 192 498 L 320 498 L 332 520 Q 256 548 180 520 Z" fill="#ffb3c6" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>';
      out += '<rect x="192" y="494" width="128" height="12" rx="6" fill="#ffffff" stroke="' + K + '" stroke-width="6"/>';
      return out;
    }
  });
  G.addPart({
    id: 'bot_leggings', cat: 'bottom', price: 30, n: N('핑크 레깅스', 'Pink Leggings', 'ピンクレギンス', '粉紅內搭褲', 'Quần legging hồng'),
    draw: function () {
      return '<rect x="194" y="498" width="48" height="62" rx="20" fill="#ff9fb6" stroke="' + K + '" stroke-width="7"/>' +
        '<rect x="270" y="498" width="48" height="62" rx="20" fill="#ff9fb6" stroke="' + K + '" stroke-width="7"/>' +
        '<rect x="188" y="494" width="136" height="14" rx="7" fill="#ff8fa8" stroke="' + K + '" stroke-width="7"/>' + CI(256, 501, 4, '#ffffff', 2.5);
    }
  });
  G.addPart({
    id: 'bot_long_skirt', cat: 'bottom', price: 50, n: N('롱 스커트', 'Long Skirt', 'ロングスカート', '長裙', 'Váy dài'),
    draw: function () {
      var deco = '<rect x="180" y="494" width="160" height="12" fill="#ffd9c4"/>';
      for (var x = 228; x < 340; x += 26) deco += CI(x, 566, 4, '#ffd9c4');
      for (var i = 0; i < 6; i++) deco += CI(186 + i * 28, 560 - i * 1.5, 4, '#ffd9c4');
      return skirt('#fff3e0', 106, 562, deco);
    }
  });
  G.addPart({
    id: 'bot_cargo', cat: 'bottom', price: 50, n: N('베이지 카고 팬츠', 'Beige Cargo Pants', 'ベージュカーゴ', '卡其工裝褲', 'Quần cargo be'),
    draw: function () {
      var deco = '<rect x="180" y="494" width="160" height="12" fill="#c2ad86"/>' +
        '<rect x="192" y="518" width="26" height="22" rx="4" fill="#e6d6b6" stroke="' + K + '" stroke-width="4"/>' +
        '<rect x="294" y="518" width="26" height="22" rx="4" fill="#e6d6b6" stroke="' + K + '" stroke-width="4"/>' +
        LN('M 246 500 L 246 548', 3, '#c2ad86') + LN('M 266 500 L 266 548', 3, '#c2ad86');
      return pants('#d8c7a8', deco);
    }
  });
  G.addPart({
    id: 'bot_denim_skirt', cat: 'bottom', price: 40, n: N('데님 스커트', 'Denim Skirt', 'デニムスカート', '牛仔裙', 'Váy denim'),
    draw: function () {
      var deco = '<rect x="180" y="494" width="160" height="12" fill="#5f88b8"/>' +
        LN('M 256 505 L 256 566', 4, '#4f77a8') + LN('M 200 520 Q 216 510 232 520', 4, '#4f77a8') + LN('M 312 520 Q 296 510 280 520', 4, '#4f77a8') +
        '<rect x="160" y="552" width="200" height="8" fill="#93b8e4" opacity=".8"/>' + CI(256, 500, 4, '#ffd35c', 2.5);
      return skirt('#7fa8d9', 98, 556, deco);
    }
  });
  G.addPart({
    id: 'bot_stripe_pants', cat: 'bottom', price: 50, n: N('스트라이프 팬츠', 'Stripe Pants', 'ボーダーパンツ', '條紋長褲', 'Quần sọc'),
    draw: function () {
      var deco = '';
      for (var y = 502; y < 560; y += 18) deco += '<rect x="180" y="' + y + '" width="160" height="7" fill="#8ad0ff"/>';
      deco += '<rect x="180" y="494" width="160" height="12" fill="#5fb4ef"/>';
      return pants('#ffffff', deco);
    }
  });

  // ============================================================
  // 원피스 (8)
  // ============================================================
  function dressShape(fill, flare, bottomY, deco, sw) {
    var d = 'M184 442 L184 480 Q184 500 206 502 L' + (256 - flare) + ' ' + bottomY + ' Q256 ' + (bottomY + 16) + ' ' + (256 + flare) + ' ' + bottomY + ' L306 502 Q328 500 328 480 L328 442 L282 442 Q270 456 256 458 Q242 456 230 442 Z';
    var id = uid();
    return '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>' +
      '<path d="' + d + '" fill="' + fill + '"/>' +
      '<g clip-path="url(#' + id + ')">' + (deco || '') + '</g>' +
      '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="' + (sw || 7) + '" stroke-linejoin="round"/>';
  }

  G.addPart({
    id: 'dress_strawberry', cat: 'dress', price: 0, n: N('딸기 원피스', 'Strawberry Dress', 'いちごワンピース', '草莓洋裝', 'Váy dâu tây'),
    draw: function () {
      var deco = '<rect x="150" y="490" width="210" height="12" fill="#ffffff"/>';
      [[214, 520], [268, 522], [300, 546], [220, 552], [256, 546], [188, 540]].forEach(function (p) { deco += miniBerry(p[0], p[1], 0.8); });
      deco += '<rect x="150" y="558" width="220" height="14" fill="#ffffff"/>';
      var out = dressShape('#ffdfe6', 90, 554, deco) + puffSleeve('L', '#ffdfe6') + puffSleeve('R', '#ffdfe6');
      out += '<path d="M 226 444 Q 232 464 256 466 Q 280 464 286 444 Q 256 452 226 444 Z" fill="#ffffff" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>';
      return out;
    }
  });
  G.addPart({
    id: 'dress_summer', cat: 'dress', price: 40, n: N('노란 여름 원피스', 'Sunny Sundress', '黄色のサマーワンピ', '黃色夏日洋裝', 'Váy mùa hè vàng'),
    draw: function () {
      var deco = '';
      [[214, 470], [282, 474], [230, 500], [296, 506], [196, 524], [252, 530], [310, 540], [222, 548], [276, 556]].forEach(function (p) { deco += CI(p[0], p[1], 6, '#ffffff', 0, 'opacity=".95"'); });
      deco += '<rect x="150" y="500" width="210" height="10" fill="#ffffff"/><rect x="150" y="558" width="220" height="14" fill="#ffffff"/><rect x="150" y="558" width="220" height="4" fill="#ffb3c6"/>';
      return dressShape('#ffe38a', 92, 554, deco) + puffSleeve('L', '#ffe38a') + puffSleeve('R', '#ffe38a');
    }
  });
  G.addPart({
    id: 'dress_overall', cat: 'dress', price: 50, n: N('멜빵 원피스', 'Overall Dress', 'オーバーオールワンピ', '吊帶裙', 'Váy yếm'),
    draw: function () {
      var deco = '<rect x="188" y="470" width="136" height="14" fill="#4f77a8" opacity=".35"/>' + LN('M 256 502 L 256 566', 4, '#4f77a8') +
        '<rect x="150" y="552" width="220" height="12" fill="#93b8e4"/>' +
        '<rect x="236" y="516" width="40" height="32" rx="6" fill="#93b8e4" stroke="' + K + '" stroke-width="4"/>';
      var out = topBody('#fff3e0', '<rect x="170" y="452" width="175" height="8" fill="#ffe08a"/><rect x="170" y="468" width="175" height="8" fill="#ffe08a"/>');
      out += '<path d="M 228 442 L 240 442 L 238 480 L 226 480 Z" fill="#7fa8d9" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<path d="M 284 442 L 272 442 L 274 480 L 286 480 Z" fill="#7fa8d9" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        dressShape('#7fa8d9', 94, 556, deco);
      out += CI(234, 476, 4.5, '#ffd35c', 3) + CI(278, 476, 4.5, '#ffd35c', 3);
      return out;
    }
  });
  G.addPart({
    id: 'dress_watermelon', cat: 'dress', price: 60, n: N('수박 원피스', 'Watermelon Dress', 'スイカワンピース', '西瓜洋裝', 'Váy dưa hấu'),
    draw: function () {
      var deco = '<rect x="150" y="556" width="220" height="18" fill="#7cc56a"/><rect x="150" y="578" width="220" height="8" fill="#5aa84a"/>';
      [[212, 520, 20], [268, 524, -15], [300, 544, 25], [222, 550, -20], [256, 542, 10], [188, 544, -10]].forEach(function (s) {
        deco += '<ellipse cx="' + s[0] + '" cy="' + s[1] + '" rx="5.5" ry="3.2" transform="rotate(' + s[2] + ' ' + s[0] + ' ' + s[1] + ')" fill="' + BROWN + '"/>';
      });
      deco += '<rect x="150" y="494" width="220" height="12" fill="#ffb3c6"/>';
      var out = dressShape('#ea807e', 96, 558, deco) + sleeve('L', '#ea807e', 0.42, '#7cc56a') + sleeve('R', '#ea807e', 0.42, '#7cc56a');
      out += '<path d="M 226 444 Q 232 464 256 466 Q 280 464 286 444 Q 256 452 226 444 Z" fill="#ffffff" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>';
      return out;
    }
  });
  G.addPart({
    id: 'dress_cafe', cat: 'dress', price: 40, n: N('카페 앞치마 원피스', 'Café Apron Dress', 'カフェエプロンワンピ', '咖啡廳圍裙洋裝', 'Váy tạp dề quán cà phê'),
    draw: function () {
      var deco = '<rect x="150" y="498" width="220" height="10" fill="#8f5f3e"/>';
      // 카페 앞치마 원피스 — 민소매 + 목끈 스트랩 실루엣
      var out = dressShape('#b9825a', 94, 554, deco);
      out += LN('M 220 444 L 232 486 M 292 444 L 280 486', 9, '#fffaf0') + LN('M 220 444 L 232 486 M 292 444 L 280 486', 5, K);
      out += '<path d="M 224 496 L 288 496 L 294 542 Q 256 558 218 542 Z" fill="#fffaf0" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
        '<rect x="236" y="518" width="40" height="22" rx="5" fill="none" stroke="#e0cdb4" stroke-width="4"/>' +
        '<path d="M 256 496 C 246 484 230 486 234 498 C 238 508 250 504 256 496 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="5"/>' +
        '<path d="M 256 496 C 266 484 282 486 278 498 C 274 508 262 504 256 496 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="5"/>' + CI(256, 496, 6, '#ff9fb6', 4);
      return out;
    }
  });
  G.addPart({
    id: 'dress_white', cat: 'dress', price: 70, n: N('화이트 레이스 원피스', 'White Lace Dress', '白レースワンピース', '白色蕾絲洋裝', 'Váy ren trắng'),
    draw: function () {
      var deco = '';
      for (var y = 520; y < 570; y += 20) deco += LN('M 160 ' + y + ' Q 256 ' + (y + 14) + ' 352 ' + y, 4, '#eadfd6');
      for (var x = 180; x <= 332; x += 19) deco += CI(x, 566, 4, '#ffffff');
      deco += '<rect x="150" y="498" width="220" height="12" fill="#ffd9e6"/>';
      var out = dressShape('#fffaf5', 98, 558, deco) + puffSleeve('L', '#fffaf5') + puffSleeve('R', '#fffaf5');
      out += '<path d="M 256 500 C 244 486 226 488 230 502 C 234 514 248 508 256 500 Z" fill="#ffc0d3" stroke="' + K + '" stroke-width="5"/>' +
        '<path d="M 256 500 C 268 486 286 488 282 502 C 278 514 264 508 256 500 Z" fill="#ffc0d3" stroke="' + K + '" stroke-width="5"/>' + CI(256, 500, 6, '#ffc0d3', 4);
      return out;
    }
  });
  G.addPart({
    id: 'dress_cake', cat: 'dress', price: 80, n: N('케이크 드레스', 'Cake Dress', 'ケーキドレス', '蛋糕禮服', 'Váy bánh kem'),
    draw: function () {
      var deco = '<rect x="150" y="498" width="220" height="16" fill="#ff9fb6"/>' +
        '<path d="M 256 558 Q 300 540 352 560 L 352 590 L 160 590 Q 212 540 256 558 Z" fill="#ffe9d6"/>' +
        '<path d="M 150 520 Q 256 536 362 520 L 362 536 Q 256 552 150 536 Z" fill="#ffd0dc"/>' +
        '<rect x="150" y="560" width="220" height="16" fill="#ffb3c6"/>';
      [[206, 550], [256, 550], [306, 550]].forEach(function (p) { deco += miniBerry(p[0], p[1], 0.72); });
      return dressShape('#fff0e0', 104, 560, deco) + puffSleeve('L', '#fff0e0') + puffSleeve('R', '#fff0e0');
    }
  });
  G.addPart({
    id: 'dress_party', cat: 'dress', price: 100, n: N('파티 드레스', 'Party Gown', 'パーティードレス', '派對禮服', 'Váy dạ hội'),
    draw: function () {
      var deco = '<rect x="150" y="498" width="220" height="12" fill="#ffd35c"/>' +
        '<path d="M 160 590 L 352 590 L 352 552 Q 256 570 160 552 Z" fill="#d9c9f8" opacity=".9"/>' +
        '<path d="M 150 532 Q 256 548 362 532 L 362 544 Q 256 560 150 544 Z" fill="#e6dcff"/>';
      [[200, 520], [300, 524], [230, 556], [286, 558], [256, 540], [180, 566], [332, 566]].forEach(function (p) {
        deco += '<path d="M ' + p[0] + ' ' + (p[1] - 6) + ' L ' + (p[0] + 2) + ' ' + (p[1] - 1) + ' L ' + (p[0] + 7) + ' ' + p[1] + ' L ' + (p[0] + 2) + ' ' + (p[1] + 1) + ' L ' + p[0] + ' ' + (p[1] + 6) + ' L ' + (p[0] - 2) + ' ' + (p[1] + 1) + ' L ' + (p[0] - 7) + ' ' + p[1] + ' L ' + (p[0] - 2) + ' ' + (p[1] - 1) + ' Z" fill="#fff6c9"/>';
      });
      var out = dressShape('#c9b6f0', 110, 560, deco) + puffSleeve('L', '#c9b6f0') + puffSleeve('R', '#c9b6f0');
      out += '<path d="M 256 500 C 242 484 222 486 226 502 C 230 516 246 510 256 500 Z" fill="#ffd35c" stroke="' + K + '" stroke-width="5"/>' +
        '<path d="M 256 500 C 270 484 290 486 286 502 C 282 516 266 510 256 500 Z" fill="#ffd35c" stroke="' + K + '" stroke-width="5"/>' + CI(256, 500, 7, '#ffd35c', 4);
      return out;
    }
  });

  // ============================================================
  // 신발 (8) — 한 켤레를 종(FEET RIG)의 실제 두 발에 각각 맞춰 그린다 (v10)
  //   both(fn): fn(216) → 왼발(local 중심 216,568) · fn(296) → 오른발(296,568).
  //   G._feetRig 가 있으면 발별 변환(translate + scale)으로 각각 감싼다 — 발 높이·간격·크기가 종마다 달라서!
  // ============================================================
  function fmtN(n) { return String(Math.round(n * 1000) / 1000); }
  function footT(rig, localCx, footCx, footCy) {
    return 'translate(' + fmtN(footCx) + ' ' + fmtN(footCy) + ') scale(' + fmtN(rig.feet.k) + ') translate(' + (-localCx) + ' -568)';
  }
  function both(fn) {
    var rig = G._feetRig;
    if (!rig || !rig.feet) return fn(216) + fn(296);
    return '<g class="foot-l" transform="' + footT(rig, 216, rig.feet.lx, rig.feet.cyL) + '">' + fn(216) + '</g>' +
      '<g class="foot-r" transform="' + footT(rig, 296, rig.feet.rx, rig.feet.cyR) + '">' + fn(296) + '</g>';
  }
  G.footT = footT;
  G.addPart({
    id: 'shoes_sneaker', cat: 'shoes', price: 0, n: N('운동화', 'Sneakers', 'スニーカー', '運動鞋', 'Giày thể thao'),
    draw: function () {
      return both(function (cx) {
        return EL(cx, 568, 43, 27, '#ffffff', 8) + '<path d="M ' + (cx - 42) + ' 576 Q ' + cx + ' 596 ' + (cx + 42) + ' 576 L ' + (cx + 42) + ' 584 Q ' + cx + ' 602 ' + (cx - 42) + ' 584 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>' +
          LN('M ' + (cx - 14) + ' 552 L ' + (cx + 10) + ' 562', 5) + LN('M ' + (cx - 8) + ' 546 L ' + (cx + 16) + ' 556', 5) + CI(cx + 22, 568, 7, '#ffd35c', 4);
      });
    }
  });
  G.addPart({
    id: 'shoes_mary', cat: 'shoes', price: 0, n: N('메리제인', 'Mary Janes', 'メリージェーン', '瑪莉珍鞋', 'Giày Mary Jane'),
    draw: function () {
      return both(function (cx) {
        return EL(cx, 568, 42, 26, '#3d2c2c', 8) +
          LN('M ' + (cx - 26) + ' 552 Q ' + cx + ' 546 ' + (cx + 26) + ' 552', 8, '#3d2c2c') +
          '<path d="M ' + cx + ' 545 C ' + (cx - 8) + ' 538 ' + (cx - 18) + ' 540 ' + (cx - 16) + ' 548 C ' + (cx - 14) + ' 554 ' + (cx - 4) + ' 552 ' + cx + ' 545 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="4"/>' +
          '<path d="M ' + cx + ' 545 C ' + (cx + 8) + ' 538 ' + (cx + 18) + ' 540 ' + (cx + 16) + ' 548 C ' + (cx + 14) + ' 554 ' + (cx + 4) + ' 552 ' + cx + ' 545 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="4"/>' + CI(cx, 545, 4.5, '#ff9fb6', 3.5) +
          EL(cx - 12, 576, 8, 4, '#ffffff', 0, 'opacity=".35"');
      });
    }
  });
  G.addPart({
    id: 'shoes_boots', cat: 'shoes', price: 30, n: N('브라운 부츠', 'Brown Boots', 'ブラウンブーツ', '棕色短靴', 'Bốt nâu'),
    draw: function () {
      return both(function (cx) {
        return '<rect x="' + (cx - 32) + '" y="530" width="64" height="62" rx="22" fill="#b9825a" stroke="' + K + '" stroke-width="8"/>' +
          EL(cx, 570, 42, 26, '#b9825a', 8) +
          '<rect x="' + (cx - 36) + '" y="530" width="72" height="18" rx="9" fill="#e8bfa0" stroke="' + K + '" stroke-width="7"/>' +
          LN('M ' + (cx - 14) + ' 560 L ' + (cx + 2) + ' 560 M ' + (cx - 14) + ' 570 L ' + (cx + 2) + ' 570', 4, '#8f5f3e') + CI(cx + 16, 564, 4, '#ffd35c', 3);
      });
    }
  });
  G.addPart({
    id: 'shoes_rain', cat: 'shoes', price: 40, n: N('노란 장화', 'Yellow Rain Boots', '黄色い長靴', '黃色雨靴', 'Ủng đi mưa vàng'),
    draw: function () {
      return both(function (cx) {
        return '<rect x="' + (cx - 31) + '" y="522" width="62" height="68" rx="20" fill="#ffd35c" stroke="' + K + '" stroke-width="8"/>' +
          EL(cx, 572, 41, 24, '#ffd35c', 8) +
          '<rect x="' + (cx - 34) + '" y="518" width="68" height="16" rx="8" fill="#ffe999" stroke="' + K + '" stroke-width="7"/>' +
          CI(cx - 12, 552, 5, '#ffffff', 0, 'opacity=".8"') + CI(cx + 12, 568, 5, '#ffffff', 0, 'opacity=".8"') + CI(cx + 16, 544, 4, '#ffffff', 0, 'opacity=".8"') +
          '<path d="M ' + (cx - 40) + ' 580 Q ' + cx + ' 596 ' + (cx + 40) + ' 580 L ' + (cx + 40) + ' 586 Q ' + cx + ' 602 ' + (cx - 40) + ' 586 Z" fill="#e8a92c" stroke="' + K + '" stroke-width="6" stroke-linejoin="round"/>';
      });
    }
  });
  G.addPart({
    id: 'shoes_sandal', cat: 'shoes', price: 30, n: N('리본 샌들', 'Ribbon Sandals', 'リボンサンダル', '蝴蝶結涼鞋', 'Sandals nơ'),
    draw: function () {
      return both(function (cx) {
        return EL(cx, 576, 42, 20, '#f7e3d4', 8) +
          LN('M ' + (cx - 26) + ' 562 Q ' + cx + ' 544 ' + (cx + 26) + ' 562', 9, '#ff9fb6') +
          LN('M ' + (cx - 10) + ' 560 L ' + cx + ' 542', 7, '#ff9fb6') +
          '<path d="M ' + cx + ' 546 C ' + (cx - 9) + ' 538 ' + (cx - 20) + ' 541 ' + (cx - 18) + ' 549 C ' + (cx - 16) + ' 556 ' + (cx - 5) + ' 553 ' + cx + ' 546 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="4"/>' +
          '<path d="M ' + cx + ' 546 C ' + (cx + 9) + ' 538 ' + (cx + 20) + ' 541 ' + (cx + 18) + ' 549 C ' + (cx + 16) + ' 556 ' + (cx + 5) + ' 553 ' + cx + ' 546 Z" fill="#ff9fb6" stroke="' + K + '" stroke-width="4"/>';
      });
    }
  });
  G.addPart({
    id: 'shoes_slipper', cat: 'shoes', price: 30, n: N('토끼 슬리퍼', 'Bunny Slippers', 'うさぎスリッパ', '兔兔拖鞋', 'Dép thỏ'),
    draw: function () {
      return both(function (cx) {
        return EL(cx, 572, 42, 25, '#fff7fa', 8) +
          '<ellipse cx="' + (cx - 16) + '" cy="550" rx="9" ry="20" transform="rotate(-12 ' + (cx - 16) + ' 550)" fill="#fff7fa" stroke="' + K + '" stroke-width="7"/>' +
          '<ellipse cx="' + (cx + 16) + '" cy="550" rx="9" ry="20" transform="rotate(12 ' + (cx + 16) + ' 550)" fill="#fff7fa" stroke="' + K + '" stroke-width="7"/>' +
          '<ellipse cx="' + (cx - 16) + '" cy="552" rx="4" ry="12" transform="rotate(-12 ' + (cx - 16) + ' 552)" fill="#ffb3c6"/>' +
          '<ellipse cx="' + (cx + 16) + '" cy="552" rx="4" ry="12" transform="rotate(12 ' + (cx + 16) + ' 552)" fill="#ffb3c6"/>' +
          CI(cx - 12, 572, 4, BROWN) + CI(cx + 12, 572, 4, BROWN) + LN('M ' + (cx - 6) + ' 580 Q ' + cx + ' 586 ' + (cx + 6) + ' 580', 4, BROWN);
      });
    }
  });
  G.addPart({
    id: 'shoes_ballet', cat: 'shoes', price: 50, n: N('발레 슈즈', 'Ballet Shoes', 'バレエシューズ', '芭蕾舞鞋', 'Giày ba lê'),
    draw: function () {
      return both(function (cx) {
        return EL(cx, 570, 41, 24, '#ffc0d3', 8) +
          LN('M ' + (cx - 28) + ' 552 Q ' + cx + ' 540 ' + (cx + 28) + ' 552', 7, '#ff9fb6') +
          LN('M ' + (cx - 24) + ' 548 L ' + (cx - 30) + ' 530', 6, '#ff9fb6') + LN('M ' + (cx + 24) + ' 548 L ' + (cx + 30) + ' 530', 6, '#ff9fb6') +
          LN('M ' + (cx - 18) + ' 546 Q ' + cx + ' 540 ' + (cx + 18) + ' 546', 4, '#ff9fb6') +
          EL(cx - 10, 574, 7, 3.4, '#ffffff', 0, 'opacity=".5"');
      });
    }
  });
  G.addPart({
    id: 'shoes_winter', cat: 'shoes', price: 60, n: N('털 부츠', 'Fluffy Winter Boots', 'ファーブーツ', '毛絨雪靴', 'Bốt lông mùa đông'),
    draw: function () {
      return both(function (cx) {
        return '<rect x="' + (cx - 32) + '" y="532" width="64" height="60" rx="22" fill="#e8c4a8" stroke="' + K + '" stroke-width="8"/>' +
          EL(cx, 572, 42, 25, '#e8c4a8', 8) +
          CI(cx - 22, 532, 14, '#fff7fa', 7) + CI(cx, 528, 15, '#fff7fa', 7) + CI(cx + 22, 532, 14, '#fff7fa', 7) +
          LN('M ' + (cx - 30) + ' 582 Q ' + cx + ' 596 ' + (cx + 30) + ' 582', 5, '#b9825a') + CI(cx + 14, 560, 4, '#ff9fb6', 3);
      });
    }
  });

})();
