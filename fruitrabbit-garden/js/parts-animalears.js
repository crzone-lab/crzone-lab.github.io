/* 과일토끼 꾸미기 가든 — 동물귀 전용 탭 (FRUITMALS-01~03 시트 재가공)
   동물귀 모양 10종 × 과일 테마 11종 — 과일토끼·과일고양이·과일강아지 어느 친구에게나 자유롭게 교체 */
(function () {
  'use strict';
  var G = window.G, K = G.K;
  var uid = G.uid, CI = G.CI;
  function N(ko, en, ja, zh, vi) { return { ko: ko, en: en, ja: ja, zh: zh, vi: vi }; }

  // ---------- 과일 테마 11종 (FRUITMALS 시트의 색·패턴 참고) ----------
  G.AEAR_THEMES = [
    { id: 'watermelon', price: 0, fill: '#ea807e', inner: '#f5a3a0', dark: '#377038', stripe: '#92b926', seed: '#6b2c2a', n: N('수박', 'Watermelon', 'スイカ', '西瓜', 'Dưa hấu') },
    { id: 'strawberry', price: 0, fill: '#f2647a', inner: '#ff9aa8', dark: '#d94a63', stripe: '#ffb3c0', seed: '#ffe38a', n: N('딸기', 'Strawberry', 'いちご', '草莓', 'Dâu tây') },
    { id: 'lemon', price: 0, fill: '#ffe066', inner: '#fff3b0', dark: '#f2c94c', stripe: '#fff7d6', seed: '#f2c94c', n: N('레몬', 'Lemon', 'レモン', '檸檬', 'Chanh') },
    { id: 'apple', price: 20, fill: '#f0455e', inner: '#ff8b9c', dark: '#c9304a', stripe: '#ffb3b8', seed: '#ffe38a', n: N('사과', 'Apple', 'りんご', '蘋果', 'Táo') },
    { id: 'melon', price: 30, fill: '#c9e37a', inner: '#e6f5b0', dark: '#8fbf4a', stripe: '#a8cc5a', seed: '#f7e9a0', n: N('멜론', 'Melon', 'メロン', '哈密瓜', 'Dưa lưới') },
    { id: 'kiwi', price: 30, fill: '#a8d96b', inner: '#f0fbd8', dark: '#6ea042', stripe: '#8fc457', seed: '#2c2c2c', n: N('키위', 'Kiwi', 'キウイ', '奇異果', 'Kiwi') },
    { id: 'mango', price: 30, fill: '#ffc72e', inner: '#ffe38a', dark: '#f2a51e', stripe: '#e8961a', seed: '#a86a12', n: N('망고', 'Mango', 'マンゴー', '芒果', 'Xoài') },
    { id: 'peach', price: 30, fill: '#ffb3a7', inner: '#ffd9cf', dark: '#e58f86', stripe: '#ff8f86', seed: '#e58f86', n: N('복숭아', 'Peach', 'もも', '水蜜桃', 'Đào') },
    { id: 'avocado', price: 40, fill: '#8fb84a', inner: '#f7e6a8', dark: '#5f8a2e', stripe: '#6fa03a', seed: '#dd8a2c', n: N('아보카도', 'Avocado', 'アボカド', '酪梨', 'Bơ') },
    { id: 'pineapple', price: 40, fill: '#ffc93c', inner: '#ffe08a', dark: '#d9962c', stripe: '#c9881f', seed: '#8f5f1e', n: N('파인애플', 'Pineapple', 'パイナップル', '鳳梨', 'Dứa') },
    { id: 'grapefruit', price: 40, fill: '#ffe066', inner: '#f47e7e', dark: '#e8b93c', stripe: '#fff3c4', seed: '#fff3c4', n: N('자몽', 'Grapefruit', 'グレープフルーツ', '葡萄柚', 'Bưởi đào') },
    { id: 'orange', price: 30, fill: '#ffa73c', inner: '#ffd08a', dark: '#e8862c', stripe: '#fff3c4', seed: '#fff3c4', n: N('오렌지', 'Orange', 'オレンジ', '柳橙', 'Cam') }
  ];
  G.aearTheme = function (id) {
    for (var i = 0; i < G.AEAR_THEMES.length; i++) if (G.AEAR_THEMES[i].id === id) return G.AEAR_THEMES[i];
    return G.AEAR_THEMES[0];
  };

  // ---------- 패턴 헬퍼 ----------
  function circ(cx, cy, r) {
    return 'M ' + (cx - r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 1 0 ' + (cx + r) + ' ' + cy + ' A ' + r + ' ' + r + ' 0 1 0 ' + (cx - r) + ' ' + cy + ' Z';
  }
  function dots(bb, n, fill, rx, ry, seed, xMin) {
    var out = '', s = seed || 5, lo = xMin || 0.3;
    function rnd() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
    for (var i = 0; i < n; i++) {
      var px = bb.x + bb.w * (lo + (1 - lo - 0.08) * rnd());
      var py = bb.y + bb.h * (0.08 + 0.84 * rnd());
      var a = Math.round(rnd() * 120 - 60);
      out += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" transform="rotate(' + a + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')" fill="' + fill + '"/>';
    }
    return out;
  }
  // 과일 패턴 (로컬 bbox 기준, 왼쪽 = 바깥쪽 → 수박 껍질이 바깥에 오도록)
  function aearDeco(th, bb, style) {
    var x = bb.x, y = bb.y, w = bb.w, h = bb.h, id = th.id;
    var k = style === 'round' ? Math.min(w, h) / 110 : Math.min(w, h) / 100;
    var s = '', i, j, a, px, py, gx, gy;
    if (id === 'watermelon') {
      s += '<rect x="' + x + '" y="' + y + '" width="' + (w * 0.22) + '" height="' + h + '" fill="' + th.dark + '"/>';
      s += '<rect x="' + (x + w * 0.22) + '" y="' + y + '" width="' + (w * 0.075) + '" height="' + h + '" fill="' + th.stripe + '"/>';
      s += dots(bb, style === 'round' ? 4 : 8, th.seed, 5.2 * k, 3.2 * k, 7, 0.34);
    } else if (id === 'strawberry') {
      s += '<rect x="' + x + '" y="' + y + '" width="' + (w * 0.14) + '" height="' + h + '" fill="' + th.stripe + '"/>';
      s += dots(bb, style === 'round' ? 5 : 10, th.seed, 3.4 * k, 4.4 * k, 11, 0.2);
    } else if (id === 'lemon') {
      s += '<rect x="' + x + '" y="' + y + '" width="' + (w * 0.2) + '" height="' + h + '" fill="' + th.inner + '"/>';
      s += '<rect x="' + (x + w * 0.2) + '" y="' + y + '" width="' + (w * 0.05) + '" height="' + h + '" fill="' + th.dark + '"/>';
      s += '<ellipse cx="' + (x + w * 0.58) + '" cy="' + (y + h * 0.52) + '" rx="' + (w * 0.28) + '" ry="' + (h * 0.42) + '" fill="#fff0a8"/>';
      s += '<path d="M ' + (x + w * 0.58) + ' ' + (y + h * 0.14) + ' L ' + (x + w * 0.58) + ' ' + (y + h * 0.9) + ' M ' + (x + w * 0.42) + ' ' + (y + h * 0.3) + ' L ' + (x + w * 0.72) + ' ' + (y + h * 0.3) + ' M ' + (x + w * 0.4) + ' ' + (y + h * 0.52) + ' L ' + (x + w * 0.76) + ' ' + (y + h * 0.52) + ' M ' + (x + w * 0.44) + ' ' + (y + h * 0.74) + ' L ' + (x + w * 0.72) + ' ' + (y + h * 0.74) + '" stroke="' + th.dark + '" stroke-width="' + (3.4 * k).toFixed(1) + '" stroke-linecap="round" fill="none"/>';
      s += dots(bb, 3, '#ffffff', 3.2 * k, 4.6 * k, 3, 0.5);
    } else if (id === 'apple') {
      s += '<ellipse cx="' + (x + w * 0.36) + '" cy="' + (y + h * 0.34) + '" rx="' + (w * 0.16) + '" ry="' + (h * 0.16) + '" fill="' + th.inner + '" opacity=".65"/>';
      s += dots(bb, 3, th.seed, 3.2 * k, 3.2 * k, 5, 0.5);
    } else if (id === 'melon') {
      for (i = 1; i < 5; i++) s += '<path d="M ' + (x + w * i / 5) + ' ' + y + ' L ' + (x + w * i / 5 + (i % 2 ? w * 0.1 : -w * 0.1)) + ' ' + (y + h) + '" stroke="' + th.stripe + '" stroke-width="' + (3.2 * k).toFixed(1) + '" fill="none" opacity=".85"/>';
      s += dots(bb, 3, th.seed, 3 * k, 3 * k, 8, 0.3);
    } else if (id === 'kiwi') {
      gx = x + w * 0.56; gy = y + h * 0.58;
      s += '<ellipse cx="' + gx + '" cy="' + gy + '" rx="' + (w * 0.3) + '" ry="' + (h * 0.34) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 8; j++) {
        a = j / 8 * Math.PI * 2;
        s += '<ellipse cx="' + (gx + Math.cos(a) * w * 0.14).toFixed(1) + '" cy="' + (gy + Math.sin(a) * h * 0.16).toFixed(1) + '" rx="' + (2.6 * k).toFixed(1) + '" ry="' + (3.4 * k).toFixed(1) + '" fill="' + th.seed + '"/>';
      }
    } else if (id === 'mango' || id === 'pineapple') {
      for (i = -2; i <= 2; i++) {
        s += '<path d="M ' + (x + w * i * 0.25) + ' ' + y + ' L ' + (x + w * (i * 0.25 + 0.5)) + ' ' + (y + h) + '" stroke="' + th.dark + '" stroke-width="' + (3 * k).toFixed(1) + '" opacity=".75"/>';
        s += '<path d="M ' + (x + w * (i * 0.25 + 0.5)) + ' ' + y + ' L ' + (x + w * i * 0.25) + ' ' + (y + h) + '" stroke="' + th.dark + '" stroke-width="' + (3 * k).toFixed(1) + '" opacity=".75"/>';
      }
      if (id === 'pineapple') s += dots(bb, 4, th.seed, 3 * k, 3 * k, 13, 0.2);
    } else if (id === 'peach') {
      s += '<ellipse cx="' + (x + w * 0.36) + '" cy="' + (y + h * 0.36) + '" rx="' + (w * 0.18) + '" ry="' + (h * 0.18) + '" fill="' + th.inner + '" opacity=".7"/>';
      s += '<path d="M ' + (x + w * 0.5) + ' ' + y + ' C ' + (x + w * 0.38) + ' ' + (y + h * 0.35) + ' ' + (x + w * 0.4) + ' ' + (y + h * 0.65) + ' ' + (x + w * 0.52) + ' ' + (y + h) + '" fill="none" stroke="' + th.dark + '" stroke-width="' + (3.6 * k).toFixed(1) + '" stroke-linecap="round"/>';
    } else if (id === 'avocado') {
      s += '<ellipse cx="' + (x + w * 0.56) + '" cy="' + (y + h * 0.56) + '" rx="' + (w * 0.32) + '" ry="' + (h * 0.36) + '" fill="' + th.inner + '"/>';
      s += '<ellipse cx="' + (x + w * 0.56) + '" cy="' + (y + h * 0.62) + '" rx="' + (w * 0.17) + '" ry="' + (h * 0.2) + '" fill="' + th.seed + '" stroke="' + K + '" stroke-width="' + (2.6 * k).toFixed(1) + '"/>';
    } else { // grapefruit
      gx = x + w * 0.56; gy = y + h * 0.55;
      s += '<ellipse cx="' + gx + '" cy="' + gy + '" rx="' + (w * 0.36) + '" ry="' + (h * 0.4) + '" fill="' + th.inner + '"/>';
      for (j = 0; j < 8; j++) {
        a = j / 8 * Math.PI * 2;
        s += '<path d="M ' + gx + ' ' + gy + ' L ' + (gx + Math.cos(a) * w * 0.34).toFixed(1) + ' ' + (gy + Math.sin(a) * h * 0.38).toFixed(1) + '" stroke="' + th.stripe + '" stroke-width="' + (3.2 * k).toFixed(1) + '"/>';
      }
      s += '<circle cx="' + gx + '" cy="' + gy + '" r="' + (7 * k).toFixed(1) + '" fill="' + th.fill + '" stroke="' + th.dark + '" stroke-width="' + (2.4 * k).toFixed(1) + '"/>';
    }
    return s;
  }
  function earArt(path, bb, th, style, extra) {
    var id = uid();
    return '<clipPath id="' + id + '"><path d="' + path + '"/></clipPath>' +
      '<path d="' + path + '" fill="' + th.fill + '"/>' +
      '<g clip-path="url(#' + id + ')">' + aearDeco(th, bb, style) + (extra || '') + '</g>' +
      '<path d="' + path + '" fill="none" stroke="' + K + '" stroke-width="8.5" stroke-linejoin="round"/>';
  }
  function mirror(inner) { return '<g transform="translate(' + inner + ')"/>'; }
  function rightOf(inner) { return '<g transform="translate(512 0) scale(-1 1)">' + inner + '</g>'; }

  // ---------- 동물귀 모양 10종 ----------
  G.AEAR_SHAPES = [
    {
      id: 'bunny', layer: 'front', coversForehead: true, freeTheme: 'watermelon',
      n: N('토끼귀', 'Bunny Ears', 'うさぎの耳', '兔兔耳', 'Tai thỏ'),
      draw: function (th) {
        // 과일토끼 기본 귀와 같은 결합형(┴ 접합 + 이마 패치) 유닛 사용
        var deco = aearDeco(th, { x: -38, y: -124, w: 80, h: 130 }, 'slice');
        var patch = dots({ x: -44, y: 2, w: 88, h: 24 }, 3, th.seed, 4.2, 2.6, 9, 0.12);
        var over = th.id === 'strawberry' ? '<path d="' + G.STRAW_LEAF + '" fill="#7cc56a"/>' : '';
        return G.bunnyEarsUnit({ fill: th.fill, deco: deco, patch: patch, over: over });
      }
    },
    {
      id: 'elephant', layer: 'back', freeTheme: 'watermelon',
      n: N('코끼리귀', 'Elephant Ears', 'ぞうの耳', '大象耳', 'Tai voi'),
      draw: function (th) {
        var p = 'M 0 0 C -40 -52 -120 -34 -128 40 C -134 108 -64 140 -2 104 Z';
        var art = earArt(p, { x: -132, y: -54, w: 134, h: 194 }, th, 'slice');
        return '<g transform="translate(154 264)">' + art + '</g>' + rightOf('<g transform="translate(154 264)">' + art + '</g>');
      }
    },
    {
      id: 'bear', layer: 'back', freeTheme: 'mango',
      n: N('곰귀', 'Bear Ears', 'くまの耳', '小熊耳', 'Tai gấu'),
      draw: function (th) {
        var p = circ(0, 0, 44);
        var art = earArt(p, { x: -44, y: -44, w: 88, h: 88 }, th, 'round', CI(0, 0, 21, th.inner, 0, 'opacity=".6"'));
        return '<g transform="translate(180 238)">' + art + '</g><g transform="translate(332 238)">' + art + '</g>';
      }
    },
    {
      id: 'monkey', layer: 'back', freeTheme: 'strawberry',
      n: N('원숭이귀', 'Monkey Ears', 'さるの耳', '猴子耳', 'Tai khỉ'),
      draw: function (th) {
        var p = circ(0, 0, 46);
        var art = earArt(p, { x: -46, y: -46, w: 92, h: 92 }, th, 'round', CI(0, 0, 25, th.inner, 0, 'opacity=".65"'));
        return '<g transform="translate(104 318)">' + art + '</g><g transform="translate(408 318)">' + art + '</g>';
      }
    },
    {
      id: 'pig', layer: 'back', freeTheme: 'peach',
      n: N('돼지귀', 'Pig Ears', 'ぶたの耳', '小豬耳', 'Tai heo'),
      draw: function (th) {
        var p = 'M 0 0 C -30 -10 -50 -34 -40 -62 C -34 -76 -16 -74 -4 -56 C 10 -36 14 -14 14 0 Z';
        var art = earArt(p, { x: -50, y: -78, w: 66, h: 80 }, th, 'slice');
        var left = '<g transform="translate(208 246) rotate(-6)">' + art + '</g>';
        return left + rightOf(left);
      }
    },
    {
      id: 'dog', layer: 'front', freeTheme: 'mango',
      n: N('강아지귀', 'Puppy Ears', 'わんこの耳', '狗狗耳', 'Tai cún'),
      draw: function (th) {
        var p = 'M 0 -60 C 30 -60 46 -34 46 -6 C 46 30 28 58 0 58 C -28 58 -46 30 -46 -6 C -46 -34 -30 -60 0 -60 Z';
        var art = earArt(p, { x: -46, y: -60, w: 92, h: 118 }, th, 'slice');
        return '<g transform="translate(148 322) rotate(-24)">' + art + '</g><g transform="translate(364 322) rotate(24)">' + art + '</g>';
      }
    },
    {
      id: 'donkey', layer: 'back', freeTheme: 'lemon',
      n: N('당나귀귀', 'Donkey Ears', 'ろばの耳', '驢子耳', 'Tai lừa'),
      draw: function (th) {
        var p = 'M -26 0 C -32 -62 -22 -138 0 -184 C 22 -138 32 -62 26 0 Z';
        var art = earArt(p, { x: -30, y: -184, w: 60, h: 184 }, th, 'slice');
        var left = '<g transform="translate(212 252) rotate(-14)">' + art + '</g>';
        return left + rightOf(left);
      }
    },
    {
      id: 'fox', layer: 'back', freeTheme: 'apple',
      n: N('여우귀', 'Fox Ears', 'きつねの耳', '狐狸耳', 'Tai cáo'),
      draw: function (th) {
        var p = 'M -36 0 L -28 -72 C -24 -102 -10 -122 0 -134 C 12 -120 28 -100 32 -72 L 36 0 Z';
        var inner = '<path d="M -19 -6 L -13 -66 C -11 -86 -2 -102 0 -110 C 6 -98 15 -82 17 -66 L 21 -6 Z" fill="' + th.inner + '" opacity=".8"/>';
        var art = earArt(p, { x: -36, y: -134, w: 72, h: 134 }, th, 'slice', inner);
        var left = '<g transform="translate(206 250) rotate(-12)">' + art + '</g>';
        return left + rightOf(left);
      }
    },
    {
      id: 'cat', layer: 'front', freeTheme: 'strawberry',
      n: N('고양이귀', 'Kitty Ears', 'ねこの耳', '貓咪耳', 'Tai mèo'),
      draw: function (th) {
        var p = 'M 122 288 L 144 166 Q 149 146 169 154 L 240 226 Z';
        var inner = '<g transform="translate(182 224) scale(.62) translate(-182 -224)"><path d="' + p + '" fill="' + th.inner + '" opacity=".8"/></g>';
        var art = earArt(p, { x: 122, y: 146, w: 118, h: 142 }, th, 'slice', inner);
        var left = '<g>' + art + '</g>';
        return left + rightOf(left);
      }
    },
    {
      id: 'mouse', layer: 'back', freeTheme: 'kiwi',
      n: N('생쥐귀', 'Mouse Ears', 'ねずみの耳', '老鼠耳', 'Tai chuột'),
      draw: function (th) {
        var p = circ(0, 0, 58);
        var art = earArt(p, { x: -58, y: -58, w: 116, h: 116 }, th, 'round', CI(0, 0, 33, th.inner, 0, 'opacity=".6"'));
        return '<g transform="translate(150 236)">' + art + '</g><g transform="translate(362 236)">' + art + '</g>';
      }
    }
  ];
  G.aearShape = function (id) {
    for (var i = 0; i < G.AEAR_SHAPES.length; i++) if (G.AEAR_SHAPES[i].id === id) return G.AEAR_SHAPES[i];
    return G.AEAR_SHAPES[0];
  };
  // 원형 테마 스와치 (아이템 카드/해금 모달용)
  G.aearThemeBadge = function (th, r) {
    r = r || 42;
    return earArt(circ(0, 0, r), { x: -r, y: -r, w: r * 2, h: r * 2 }, th, 'round');
  };
  // 해금 키
  G.aearThemeKey = function (id) { return 'aear_theme_' + id; };

})();
