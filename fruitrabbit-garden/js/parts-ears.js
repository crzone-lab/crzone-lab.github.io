/* 과일토끼 꾸미기 가든 — 과일 테마 14종 + 종 기본 과일귀(토끼·고양이·강아지) + 이마 무늬 + 고양이 꼬리·수염
   ※ '귀' 탭 = 현재 종의 기본 귀 형태(토끼=┴ 완전 접합 / 고양이=뾰족 삼각귀 / 강아지=처진 과일 단면귀)를
      과일 테마 14종(수박·딸기·복숭아·레몬·키위·포도·멜론·망고·사과·두리안·아보카도·파인애플·자몽·오렌지)로
      '완전 교체'한다. 기존 귀가 남아 겹치는 일은 없다. (원본 512 좌표계 → G.xfOrig 로 scene 에 얹음) */
(function () {
  'use strict';
  var G = window.G, K = G.K;
  var uid = G.uid, LN = G.LN;
  function f(n) { return String(Math.round(n * 100) / 100); }
  function N(ko, en, ja, zh, vi) { return { ko: ko, en: en, ja: ja, zh: zh, vi: vi }; }

  // ---------- 과일 테마 14종 ----------
  G.FRUIT_THEMES = [
    { id: 'watermelon', price: 0, fill: '#ed7a7a', inner: '#f7a5a5', dark: '#3f7a2a', stripe: '#96bd40', seed: '#6b2c2a', patch: '#ed7a7a', n: N('수박', 'Watermelon', 'スイカ', '西瓜', 'Dưa hấu') },
    { id: 'strawberry', price: 0, fill: '#f2647a', inner: '#ff9aa8', dark: '#c9304a', stripe: '#ffb3c0', seed: '#ffe38a', patch: '#f2647a', n: N('딸기', 'Strawberry', 'いちご', '草莓', 'Dâu tây') },
    { id: 'peach', price: 0, fill: '#ffb3a7', inner: '#ffd9cf', dark: '#e58f86', stripe: '#ff8f86', seed: '#e58f86', patch: '#ffc4b2', n: N('복숭아', 'Peach', 'もも', '水蜜桃', 'Đào') },
    { id: 'lemon', price: 0, fill: '#ffe066', inner: '#fff3b0', dark: '#f2c94c', stripe: '#fff7d6', seed: '#f2c94c', patch: '#ffe980', n: N('레몬', 'Lemon', 'レモン', '檸檬', 'Chanh') },
    { id: 'apple', price: 20, fill: '#f0455e', inner: '#ff8b9c', dark: '#c9304a', stripe: '#ffb3b8', seed: '#ffe38a', patch: '#f8687c', n: N('사과', 'Apple', 'りんご', '蘋果', 'Táo') },
    { id: 'melon', price: 30, fill: '#c9e37a', inner: '#e6f5b0', dark: '#8fbf4a', stripe: '#a8cc5a', seed: '#f7e9a0', patch: '#d9ec95', n: N('멜론', 'Melon', 'メロン', '哈密瓜', 'Dưa lưới') },
    { id: 'kiwi', price: 30, fill: '#a8d96b', inner: '#f0fbd8', dark: '#6ea042', stripe: '#8fc457', seed: '#2c2c2c', patch: '#b7e07a', n: N('키위', 'Kiwi', 'キウイ', '奇異果', 'Kiwi') },
    { id: 'mango', price: 30, fill: '#ffd417', inner: '#ffe680', dark: '#ff9a1f', stripe: '#e8961a', seed: '#a86a12', patch: '#ffd417', n: N('망고', 'Mango', 'マンゴー', '芒果', 'Xoài') },
    { id: 'orange', price: 30, fill: '#ffa73c', inner: '#ffd08a', dark: '#e8862c', stripe: '#fff3c4', seed: '#fff3c4', patch: '#ffb75c', n: N('오렌지', 'Orange', 'オレンジ', '柳橙', 'Cam') },
    { id: 'avocado', price: 40, fill: '#8fb84a', inner: '#f7e6a8', dark: '#5f8a2e', stripe: '#6fa03a', seed: '#dd8a2c', patch: '#b9d36a', n: N('아보카도', 'Avocado', 'アボカド', '酪梨', 'Bơ') },
    { id: 'pineapple', price: 40, fill: '#ffc93c', inner: '#ffe08a', dark: '#d9962c', stripe: '#c9881f', seed: '#8f5f1e', patch: '#ffd35c', n: N('파인애플', 'Pineapple', 'パイナップル', '鳳梨', 'Dứa') },
    { id: 'grapefruit', price: 40, fill: '#f47e7e', inner: '#ffb3a8', dark: '#e8b93c', stripe: '#fff3c4', seed: '#ffe0c4', patch: '#f89a8a', n: N('자몽', 'Grapefruit', 'グレープフルーツ', '葡萄柚', 'Bưởi đào') },
    { id: 'grape', price: 50, fill: '#a98be0', inner: '#d3c2f5', dark: '#6a4aad', stripe: '#8e6fd0', seed: '#4f3690', patch: '#b89ce8', n: N('포도', 'Grape', 'ぶどう', '葡萄', 'Nho') },
    { id: 'durian', price: 50, fill: '#f7e06a', inner: '#fff3b4', dark: '#8a8a2c', stripe: '#b8b44a', seed: '#6f6f22', patch: '#f2dc7b', n: N('두리안', 'Durian', 'ドリアン', '榴槤', 'Sầu riêng') }
  ];
  G.fruitTheme = function (id) {
    for (var i = 0; i < G.FRUIT_THEMES.length; i++) if (G.FRUIT_THEMES[i].id === id) return G.FRUIT_THEMES[i];
    return G.FRUIT_THEMES[0];
  };
  // 동물귀(parts-animalears.js)도 같은 테마 팔레트를 쓴다 (fill·inner·dark·stripe·seed)
  G.AEAR_THEMES = G.FRUIT_THEMES;

  // ---------- 동물귀 '토끼귀' 모양 유닛 (parts-animalears.js 에서 사용) ----------
  var BUNNY_SIL = 'M -55 6 C -65 -8 -74 -30 -79 -60 C -84 -88 -78 -110 -60 -117 C -42 -124 -22 -118 -10 -98 C -6 -90 -2 -84 0 -80 C 2 -84 6 -90 10 -98 C 22 -118 42 -124 60 -117 C 78 -110 84 -88 79 -60 C 74 -30 65 -8 55 6 C 42 20 20 26 0 26 C -20 26 -42 20 -55 6 Z';
  var BUNNY_OUT = 'M -55 6 C -65 -8 -74 -30 -79 -60 C -84 -88 -78 -110 -60 -117 C -42 -124 -22 -118 -10 -98 C -6 -90 -2 -84 0 -80 C 2 -84 6 -90 10 -98 C 22 -118 42 -124 60 -117 C 78 -110 84 -88 79 -60 C 74 -30 65 -8 55 6';
  var BUNNY_SEAM = 'M 0 -80 L 0 -11';
  var BUNNY_BAR = 'M -17 -11 L 17 -11';
  var BUNNY_EAR_T = 'translate(-40 6) rotate(-4)';
  G.bunnyEarsUnit = function (opt) {
    var id = uid(), sw = opt.sw || 9;
    var ear = '<g transform="' + BUNNY_EAR_T + '">' + (opt.deco || '') + '</g>';
    return '<g transform="translate(256 222)">' +
      '<clipPath id="' + id + '"><path d="' + BUNNY_SIL + '"/></clipPath>' +
      '<g clip-path="url(#' + id + ')">' +
        '<path d="' + BUNNY_SIL + '" fill="' + opt.fill + '"/>' +
        ear + '<g transform="scale(-1 1)">' + ear + '</g>' +
        (opt.patch || '') +
      '</g>' +
      (opt.over || '') +
      '<path d="' + BUNNY_OUT + '" fill="none" stroke="' + K + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="' + BUNNY_SEAM + '" fill="none" stroke="' + K + '" stroke-width="' + sw + '" stroke-linecap="round"/>' +
      '<path d="' + BUNNY_BAR + '" fill="none" stroke="' + K + '" stroke-width="' + sw + '" stroke-linecap="round"/>' +
      '</g>';
  };
  G.STRAW_LEAF = 'M -68 6 C -60 24 -44 34 -26 30 C -30 42 -22 54 -8 44 C -4 60 2 70 8 56 C 22 66 34 54 24 42 C 44 34 60 24 68 6 C 40 -2 20 -5 0 -5 C -20 -5 -40 -2 -68 6 Z';

  // ---------- 패턴 헬퍼 ----------
  function rng(seed) { var s = seed || 5; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }
  function dots(bb, n, fill, rx, ry, seed, xMin) {
    var out = '', rnd = rng(seed), lo = xMin || 0.15;
    for (var i = 0; i < n; i++) {
      var px = bb.x + bb.w * (lo + (1 - lo - 0.08) * rnd());
      var py = bb.y + bb.h * (0.08 + 0.84 * rnd());
      var a = Math.round(rnd() * 120 - 60);
      out += '<ellipse cx="' + f(px) + '" cy="' + f(py) + '" rx="' + f(rx) + '" ry="' + f(ry) + '" transform="rotate(' + a + ' ' + f(px) + ' ' + f(py) + ')" fill="' + fill + '"/>';
    }
    return out;
  }
  // 한쪽 귀(또는 이마 패치) 영역 bb 안에 과일 무늬를 그린다. bb = {x,y,w,h}
  function fruitDeco(th, bb, seed) {
    var x = bb.x, y = bb.y, w = bb.w, h = bb.h, id = th.id, s = '', i, j, a, gx, gy;
    var k = Math.min(w, h) / 100;
    if (id === 'watermelon') {
      s += dots(bb, Math.max(4, Math.round(w * h / 900)), th.seed, 5.6 * k, 3.6 * k, seed || 7, 0.12);
    } else if (id === 'strawberry') {
      s += dots(bb, Math.max(5, Math.round(w * h / 700)), th.seed, 3.4 * k, 4.4 * k, (seed || 11) + 2, 0.12);
      s += '<ellipse cx="' + f(x + w * 0.34) + '" cy="' + f(y + h * 0.35) + '" rx="' + f(w * 0.13) + '" ry="' + f(h * 0.14) + '" fill="' + th.inner + '" opacity=".55"/>';
    } else if (id === 'lemon') {
      gx = x + w * 0.54; gy = y + h * 0.52;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.32) + '" ry="' + f(h * 0.4) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 6; j++) {
        a = j / 6 * Math.PI * 2 + 0.4;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.3) + ' ' + f(gy + Math.sin(a) * h * 0.38) + '" stroke="' + th.dark + '" stroke-width="' + f(2.8 * k) + '" stroke-linecap="round"/>';
      }
      s += dots(bb, 3, '#ffffff', 3 * k, 4 * k, 3, 0.55);
    } else if (id === 'apple') {
      s += '<ellipse cx="' + f(x + w * 0.38) + '" cy="' + f(y + h * 0.34) + '" rx="' + f(w * 0.15) + '" ry="' + f(h * 0.17) + '" fill="' + th.inner + '" opacity=".7"/>';
      s += dots(bb, 3, th.seed, 3 * k, 4 * k, (seed || 5) + 1, 0.45);
    } else if (id === 'melon') {
      for (i = 1; i < 5; i++) s += '<path d="M ' + f(x + w * i / 5) + ' ' + y + ' L ' + f(x + w * i / 5 + (i % 2 ? w * 0.12 : -w * 0.12)) + ' ' + (y + h) + '" stroke="' + th.stripe + '" stroke-width="' + f(3.2 * k) + '" fill="none" opacity=".85"/>';
      for (i = 0; i < 3; i++) s += '<path d="M ' + x + ' ' + f(y + h * (0.25 + i * 0.25)) + ' Q ' + f(x + w / 2) + ' ' + f(y + h * (0.12 + i * 0.25)) + ' ' + (x + w) + ' ' + f(y + h * (0.25 + i * 0.25)) + '" stroke="' + th.stripe + '" stroke-width="' + f(2.6 * k) + '" fill="none" opacity=".7"/>';
      s += dots(bb, 3, th.inner, 3 * k, 3 * k, 8, 0.3);
    } else if (id === 'kiwi') {
      gx = x + w * 0.54; gy = y + h * 0.56;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.32) + '" ry="' + f(h * 0.36) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 10; j++) {
        a = j / 10 * Math.PI * 2;
        s += '<ellipse cx="' + f(gx + Math.cos(a) * w * 0.17) + '" cy="' + f(gy + Math.sin(a) * h * 0.2) + '" rx="' + f(2.6 * k) + '" ry="' + f(3.4 * k) + '" fill="' + th.seed + '"/>';
      }
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.08) + '" ry="' + f(h * 0.09) + '" fill="#f7f7e0"/>';
    } else if (id === 'mango' || id === 'pineapple') {
      for (i = -2; i <= 2; i++) {
        s += '<path d="M ' + f(x + w * i * 0.24) + ' ' + y + ' L ' + f(x + w * (i * 0.24 + 0.5)) + ' ' + (y + h) + '" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '" opacity=".8"/>';
        s += '<path d="M ' + f(x + w * (i * 0.24 + 0.5)) + ' ' + y + ' L ' + f(x + w * i * 0.24) + ' ' + (y + h) + '" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '" opacity=".8"/>';
      }
      if (id === 'pineapple') s += dots(bb, 4, th.seed, 3 * k, 3 * k, 13, 0.2);
    } else if (id === 'peach') {
      s += '<ellipse cx="' + f(x + w * 0.36) + '" cy="' + f(y + h * 0.36) + '" rx="' + f(w * 0.16) + '" ry="' + f(h * 0.16) + '" fill="' + th.inner + '" opacity=".7"/>';
      s += '<path d="M ' + f(x + w * 0.52) + ' ' + y + ' C ' + f(x + w * 0.4) + ' ' + f(y + h * 0.35) + ' ' + f(x + w * 0.42) + ' ' + f(y + h * 0.65) + ' ' + f(x + w * 0.54) + ' ' + (y + h) + '" fill="none" stroke="' + th.dark + '" stroke-width="' + f(3.4 * k) + '" stroke-linecap="round"/>';
      s += dots(bb, 3, '#ffffff', 3 * k, 3 * k, 4, 0.55);
    } else if (id === 'avocado') {
      s += '<ellipse cx="' + f(x + w * 0.56) + '" cy="' + f(y + h * 0.56) + '" rx="' + f(w * 0.32) + '" ry="' + f(h * 0.36) + '" fill="' + th.inner + '"/>';
      s += '<ellipse cx="' + f(x + w * 0.56) + '" cy="' + f(y + h * 0.62) + '" rx="' + f(w * 0.16) + '" ry="' + f(h * 0.2) + '" fill="' + th.seed + '" stroke="#8a5218" stroke-width="' + f(2.6 * k) + '"/>';
      s += '<ellipse cx="' + f(x + w * 0.5) + '" cy="' + f(y + h * 0.54) + '" rx="' + f(w * 0.05) + '" ry="' + f(h * 0.06) + '" fill="#ffffff" opacity=".5"/>';
    } else if (id === 'grapefruit') {
      gx = x + w * 0.56; gy = y + h * 0.55;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.34) + '" ry="' + f(h * 0.38) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 8; j++) {
        a = j / 8 * Math.PI * 2;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.32) + ' ' + f(gy + Math.sin(a) * h * 0.36) + '" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(7 * k) + '" fill="' + th.fill + '" stroke="' + th.dark + '" stroke-width="' + f(2.4 * k) + '"/>';
    } else if (id === 'orange') {
      gx = x + w * 0.54; gy = y + h * 0.55;
      s += '<ellipse cx="' + f(gx) + '" cy="' + f(gy) + '" rx="' + f(w * 0.34) + '" ry="' + f(h * 0.38) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 6; j++) {
        a = j / 6 * Math.PI * 2;
        s += '<path d="M ' + f(gx) + ' ' + f(gy) + ' L ' + f(gx + Math.cos(a) * w * 0.32) + ' ' + f(gy + Math.sin(a) * h * 0.36) + '" stroke="' + th.dark + '" stroke-width="' + f(2.8 * k) + '" opacity=".7"/>';
      }
      s += '<circle cx="' + f(gx) + '" cy="' + f(gy) + '" r="' + f(6 * k) + '" fill="#fff3d0"/>';
    } else if (id === 'grape') {
      for (i = 0; i < 9; i++) {
        s += '<circle cx="' + f(x + w * (0.25 + (i % 3) * 0.26)) + '" cy="' + f(y + h * (0.2 + Math.floor(i / 3) * 0.25)) + '" r="' + f(Math.min(w, h) * 0.115) + '" fill="' + th.stripe + '" opacity=".85"/>';
        s += '<circle cx="' + f(x + w * (0.25 + (i % 3) * 0.26) - Math.min(w, h) * 0.03) + '" cy="' + f(y + h * (0.2 + Math.floor(i / 3) * 0.25) - Math.min(w, h) * 0.04) + '" r="' + f(Math.min(w, h) * 0.035) + '" fill="#ffffff" opacity=".45"/>';
      }
    } else if (id === 'durian') {
      for (i = 0; i < 5; i++) {
        var yy = y + h * (0.1 + i * 0.2);
        var d = '';
        for (j = 0; j <= 8; j++) d += (j ? ' L ' : 'M ') + f(x + w * j / 8) + ' ' + f(yy + (j % 2 ? h * 0.06 : 0));
        s += '<path d="' + d + '" fill="none" stroke="' + th.stripe + '" stroke-width="' + f(3 * k) + '" stroke-linejoin="round"/>';
      }
      s += dots(bb, 3, th.seed, 3 * k, 3 * k, 17, 0.3);
    }
    return s;
  }
  G.fruitDeco = fruitDeco;

  function dotsAt(list, fill, rx, ry) {
    return list.map(function (p) {
      return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + (p[2] || 0) + ' ' + p[0] + ' ' + p[1] + ')" fill="' + fill + '"/>';
    }).join('');
  }
  // 수박 토끼귀 씨앗 위치 (수박2 원본 배치)
  var RAB_SEEDS = [[216, 52, -20], [212, 75, 15], [213, 97, -10], [220, 118, 20], [240, 58, -30], [247, 84, 10], [231, 104, -18], [236, 122, 12], [252, 72, 25], [244, 112, -12],
    [321, 55, 20], [324, 78, -15], [322, 100, 10], [313, 120, -20], [301, 68, 30], [306, 88, -10], [300, 107, 18], [290, 121, -14], [286, 70, -22], [291, 98, 14]];

  // ============================================================
  // 1) 과일토끼 — ┴ 완전 접합 토끼귀 + 이마 반달 패치 (수박2 원본 실루엣 그대로)
  // ============================================================
  var RAB_EAR_SIL = 'M 204 138 C 190 112 181 82 183 56 C 185 34 201 17 224 16 C 247 15 261 34 266 58 C 272 33 287 15 309 15 C 331 15 347 33 351 56 C 354 84 343 116 331 138 Z';
  var RAB_EAR_LINE = 'M 204 138 C 190 112 181 82 183 56 C 185 34 201 17 224 16 C 247 15 261 34 266 58 C 272 33 287 15 309 15 C 331 15 347 33 351 56 C 354 84 343 116 331 138';
  var RAB_PATCH = 'M 201 118 L 201 137 C 203 150 213 158 226 163 C 240 169 252 171 267 171 C 282 171 296 168 310 162 C 324 155 333 146 334 134 L 334 118 Z';

  function rabbitEars(th) {
    var id = uid();
    var s = '<defs><clipPath id="' + id + '"><path d="' + RAB_EAR_SIL + '"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + ')">';
    s += '<rect x="170" y="6" width="200" height="140" fill="' + th.fill + '"/>';
    // 껍질 띠 (바깥 곡선을 따라)
    s += LN('M 205 140 C 192 112 184 82 187 57 C 190 38 204 24 224 22', 15, th.dark);
    s += LN('M 330 140 C 343 112 351 82 348 57 C 345 38 331 24 311 22', 15, th.dark);
    s += LN('M 196 140 C 187 112 180 82 182 57 C 184 40 194 30 206 26', 4.5, th.stripe);
    s += LN('M 339 140 C 348 112 355 82 353 57 C 351 40 341 30 329 26', 4.5, th.stripe);
    // 무늬
    if (th.id === 'watermelon') {
      s += dotsAt(RAB_SEEDS, th.seed, 5.6, 3.4);
    } else if (th.id === 'mango' || th.id === 'pineapple') {
      s += fruitDeco(th, { x: 186, y: 18, w: 80, h: 118 }, 21) + fruitDeco(th, { x: 268, y: 16, w: 80, h: 118 }, 33);
    } else if (th.id === 'strawberry') {
      s += dotsAt(RAB_SEEDS, th.seed, 3.6, 4.6);
    } else {
      s += fruitDeco(th, { x: 186, y: 18, w: 80, h: 118 }, 21) + fruitDeco(th, { x: 268, y: 16, w: 80, h: 118 }, 33);
    }
    s += '</g>';
    // 가운데 기둥(┴) + 외곽선
    s += LN('M 266 58 L 266 124', 9.5, K) + LN('M 249 127 L 283 127', 9.5, K);
    s += LN(RAB_EAR_LINE, 9.5, K);
    return s;
  }
  function rabbitForehead(th) {
    var id = uid();
    var s = '<defs><clipPath id="' + id + '"><path d="' + RAB_PATCH + '"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + ')"><rect x="196" y="114" width="142" height="62" fill="' + th.patch + '"/>';
    if (th.id === 'watermelon') {
      s += dotsAt([[239, 153, -30], [283, 148, 24], [262, 163, 0]], th.seed, 5.4, 3.2);
    } else if (th.id === 'strawberry') {
      s += dotsAt([[228, 150, -20], [252, 160, 10], [280, 155, 25], [300, 146, -10]], th.seed, 3.4, 4.2);
    } else {
      s += fruitDeco(th, { x: 205, y: 132, w: 126, h: 40 }, 9);
    }
    s += '</g>';
    return s;
  }

  // ============================================================
  // 2) 과일강아지 — 처진 과일 단면귀 (22-01~04 원본 4장 실측 그대로) + 노란 이마 반원
  //    실측(512 원본 좌표, 22-01~04 평균):
  //      · 타원 중심 (84, 210) [오른쪽 귀는 머리 축 x=255 대칭 → 426]
  //      · 반장축(세로) 82.5 × 반단축(가로) 56.3 — 타원 각도 30° (위쪽이 머리 안쪽으로 기울고 아래로 갈수록 바깥으로 벌어지는 처진 귀)
  //      · 검은 외곽선은 두께 ~9, 바깥쪽 곡선(타원 파라미터 φ 30°→275°, 시계방향)에만 둥근 캡으로.
  //        얼굴 안쪽으로 닿는 변(φ 275°→30°, 위-안쪽)은 외곽선 없이 과육이 그대로 열려 있다.
  //      · 아랫-안쪽 끝 캡 ≈ (107,274), 위(머리 부착) 캡 ≈ (128,136) — 원본과 동일
  // ============================================================
  var DOG_EAR_CX = 84, DOG_EAR_CY = 210, DOG_EAR_A = 82.5, DOG_EAR_B = 56.3, DOG_EAR_ROT = 30;
  function dogEarOne(th) {
    var id = uid(), CX = DOG_EAR_CX, CY = DOG_EAR_CY, A = DOG_EAR_A, B = DOG_EAR_B;
    var isMango = (th.id === 'mango');
    var s = '<defs><clipPath id="' + id + '"><ellipse cx="' + CX + '" cy="' + CY + '" rx="' + B + '" ry="' + A + '"/></clipPath></defs>';
    s += '<g transform="rotate(' + DOG_EAR_ROT + ' ' + CX + ' ' + CY + ')">';
    s += '<g clip-path="url(#' + id + ')">';
    s += '<rect x="' + f(CX - 70) + '" y="' + f(CY - 90) + '" width="140" height="184" fill="' + th.dark + '"/>';
    // 망고(22-01)는 껍질(주황) 띠가 위-안쪽(머리 부착 쪽)에, 나머지 과일은 바깥쪽에 돈다
    if (isMango) s += '<ellipse cx="' + f(CX - 6) + '" cy="' + f(CY + 8) + '" rx="' + f(B - 2) + '" ry="' + f(A - 6) + '" fill="' + th.fill + '"/>';
    else s += '<ellipse cx="' + f(CX + 10) + '" cy="' + CY + '" rx="' + f(B - 4) + '" ry="' + f(A - 4) + '" fill="' + th.fill + '"/>';
    s += fruitDeco(th, { x: CX - 52, y: CY - 82, w: 112, h: 164 }, 15);
    if (isMango) {
      // 원본 22-01 망고 잎(위쪽 가로로 누운 잎 + 짧은 줄기): 타원 중심 기준 로컬 좌표
      s += '<g transform="translate(' + CX + ' ' + CY + ')">' +
        '<path d="M -49 -26 C -45 -46 -28 -60 -18 -73 C -2 -79 8 -79 13 -77 C 10 -68 0 -61 -9 -58 C -22 -49 -36 -38 -49 -26 Z" fill="#7fb13a" stroke="#5a8a26" stroke-width="3.5" stroke-linejoin="round"/>' +
        '<path d="M 6 -70 C 12 -66 16 -62 17 -58 M 2 -74 C 4 -80 6 -83 8 -85" fill="none" stroke="#5a8a26" stroke-width="4" stroke-linecap="round"/></g>';
    } else if (th.id === 'strawberry') {
      s += '<path d="M 66 142 C 84 122 118 122 138 136 C 114 150 86 152 66 142 Z" fill="#5aa84a" stroke="#3f8a34" stroke-width="4"/>';
    } else if (th.id === 'watermelon') {
      // 껍질 띠(연초록) 바깥쪽
      s += '<path d="M 70 126 C 30 160 14 230 34 286 C 22 230 36 160 78 140 Z" fill="' + th.stripe + '"/>';
    }
    s += '</g>';
    // 바깥쪽 곡선 외곽선 — 타원보다 4.6 바깥 궤적을 두께 9.2 로, φ 30°→275° (시계방향, round cap)
    var RXO = B + 4.6, RYO = A + 4.6;
    var a0 = 30 * Math.PI / 180, a1 = 275 * Math.PI / 180;
    var p0x = f(CX + RXO * Math.cos(a0)), p0y = f(CY + RYO * Math.sin(a0));
    var p1x = f(CX + RXO * Math.cos(a1)), p1y = f(CY + RYO * Math.sin(a1));
    s += '<path d="M ' + p0x + ' ' + p0y + ' A ' + f(RXO) + ' ' + f(RYO) + ' 0 1 1 ' + p1x + ' ' + p1y + '" fill="none" stroke="' + K + '" stroke-width="9.2" stroke-linecap="round"/>';
    s += '</g>';
    return s;
  }
  function dogEars(th) {
    var one = dogEarOne(th);
    // 머리 타원 중심이 x=255 이므로 대칭축도 510 (512-84=428 이 아니라 426 — 원본 실측 423.8 에 맞춤)
    return one + '<g transform="translate(510 0) scale(-1 1)">' + one + '</g>';
  }
  function dogForehead(th) {
    var id = uid(), id2 = uid();
    // 머리 타원(255,233.78,190.78,152.96) 안쪽으로 클립 후, 머리 호를 다시 덮어 선명하게
    var s = '<defs><clipPath id="' + id + '"><ellipse cx="255" cy="233.78" rx="186.5" ry="149"/></clipPath>' +
      '<clipPath id="' + id2 + '"><rect x="180" y="70" width="150" height="70"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + ')"><g clip-path="url(#' + id2 + ')"><ellipse cx="255" cy="86" rx="70" ry="45" fill="' + th.patch + '"/></g></g>';
    // 머리 윗 호 덧그리기 (원본처럼 패치 위로 검은 호가 지나간다)
    var d = '';
    for (var i = 0; i <= 40; i++) {
      var a = (-159 + (137.5 * i / 40)) * Math.PI / 180;
      d += (i ? ' L ' : 'M ') + f(255 + 190.78 * Math.cos(a)) + ' ' + f(233.78 + 152.96 * Math.sin(a));
    }
    s += LN(d, 9.6, K);
    return s;
  }

  // ============================================================
  // 3) 과일고양이 (2026-12-22 원본 3장 기준 재제작)
  //    머리 타원: cx 256, cy 262, rx 166, ry 130 (넓고 빵빵한 만두형)
  //    부드러운 둥근 삼각귀가 양쪽으로 적당히 벌어지고, 귀 밑변은 머리 타원 호를 그대로 따라간다.
  // ============================================================
  var CAT_EAR_LINE = 'M 110 198 L 129 102 Q 136 74 160 82 Q 182 90 203 140';
  var CAT_EAR_ARC = 'A 166 130 0 0 0 110 198';
  var CAT_EAR_SIL = CAT_EAR_LINE + ' ' + CAT_EAR_ARC + ' Z';
  function catEarOne(th) {
    var id = uid();
    var s = '<defs><clipPath id="' + id + '"><path d="' + CAT_EAR_SIL + '"/></clipPath></defs>';
    s += '<g clip-path="url(#' + id + ')">';
    s += '<rect x="90" y="70" width="130" height="130" fill="' + th.fill + '"/>';
    // 바깥쪽 껍질 띠 (수박=연두 테두리, 아보카도=초록 테두리 등)
    s += LN('M 116 200 L 136 102 Q 142 84 159 88', 15, th.dark);
    s += LN('M 122 200 L 142 106 Q 147 94 158 93', 4.5, th.stripe);
    s += fruitDeco(th, { x: 122, y: 84, w: 80, h: 112 }, 27);
    s += '</g>';
    s += LN(CAT_EAR_LINE, 9.5, K);
    return s;
  }
  function catEars(th) {
    var one = catEarOne(th);
    return one + '<g transform="translate(512 0) scale(-1 1)">' + one + '</g>';
  }
  function catForehead(th) {
    var id = uid();
    var s = '<defs><clipPath id="' + id + '"><ellipse cx="256" cy="262" rx="163" ry="127"/></clipPath></defs>';
    if (th.id === 'strawberry') {
      // 딸기 고양이: 초록 꼭지 잎 패치
      s += '<g clip-path="url(#' + id + ')"><g transform="translate(256 130) scale(.94)"><path d="' + G.STRAW_LEAF + '" fill="#7cc56a" stroke="#4f9a3f" stroke-width="3"/></g></g>';
    } else {
      // 수박=주황/빨강 이마 반원 · 아보카도=갈색 이마 반원 · 그 외=테마 patch
      var pc = (th.id === 'watermelon') ? '#ff7b45' : (th.id === 'avocado' ? '#d0812a' : th.patch);
      s += '<g clip-path="url(#' + id + ')"><ellipse cx="256" cy="136" rx="54" ry="46" fill="' + pc + '"/>' +
        (th.id === 'watermelon' ? '<path d="M 232 142 q 8 -6 14 0 M 264 142 q 8 -6 14 0" stroke="#c9304a" stroke-width="4" fill="none" stroke-linecap="round"/>' : '') +
        '</g>';
    }
    // 머리 윗 호
    var d = '';
    for (var i = 0; i <= 40; i++) {
      var a = (-125 + (70 * i / 40)) * Math.PI / 180;
      d += (i ? ' L ' : 'M ') + f(256 + 166 * Math.cos(a)) + ' ' + f(262 + 130 * Math.sin(a));
    }
    s += LN(d, 9.6, K);
    return s;
  }
  // 수염 3가닥 (고양이 전용 레이어) — 넓은 볼 바깥 곡선을 따라 위/가운데/아래로 짧고 또렷하게
  G.whiskersSVG = function () {
    var c = '#4b1f16', sw = 5.6;
    return LN('M 126 262 L 74 252', sw, c) + LN('M 122 284 L 66 283', sw, c) + LN('M 126 306 L 74 314', sw, c) +
      LN('M 386 262 L 438 252', sw, c) + LN('M 390 284 L 446 283', sw, c) + LN('M 386 306 L 438 314', sw, c);
  };
  // 꼬리 — 원본 고양이 레퍼런스는 정면에서 꼬리가 보이지 않는다 (긴 꼬리 제거)
  G.catTailSVG = function () { return ''; };

  // ---------- 종별 기본 귀·이마 무늬 ----------
  G.fruitEarsSVG = function (species, th) {
    if (species === 'cat') return catEars(th);
    if (species === 'dog') return dogEars(th);
    return rabbitEars(th);
  };
  G.foreheadMarkSVG = function (species, th) {
    if (species === 'cat') return catForehead(th);
    if (species === 'dog') return dogForehead(th);
    return rabbitForehead(th);
  };

  // ============================================================
  // '귀' 탭 파츠 등록 — 3종 × 14종 과일 테마 (같은 종의 기본 귀 형태를 과일 무늬로 완전 교체)
  // ============================================================
  var SP_SUF = {
    rabbit: { ko: '토끼귀', en: 'Bunny Ears', ja: 'うさぎの耳', zh: '兔兔耳', vi: 'Tai thỏ' },
    cat: { ko: '고양이귀', en: 'Kitty Ears', ja: 'ねこの耳', zh: '貓咪耳', vi: 'Tai mèo' },
    dog: { ko: '강아지귀', en: 'Puppy Ears', ja: 'わんこの耳', zh: '狗狗耳', vi: 'Tai cún' }
  };
  ['rabbit', 'cat', 'dog'].forEach(function (sp) {
    var sf = SP_SUF[sp], tag = sp.charAt(0);
    G.FRUIT_THEMES.forEach(function (th) {
      G.addPart({
        id: 'ears_' + tag + '_' + th.id, cat: 'ears', sp: sp, price: th.price, theme: th.id,
        n: N(th.n.ko + ' ' + sf.ko, th.n.en + ' ' + sf.en, th.n.ja + 'の' + sf.ja, th.n.zh + sf.zh, sf.vi + ' ' + th.n.vi),
        draw: function () { return G.fruitEarsSVG(sp, th); }
      });
    });
  });

})();
