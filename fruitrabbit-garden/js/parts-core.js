/* 과일토끼 꾸미기 가든 — 파츠 코어 (3종 종 레이어 + 베이스 바디 + 귀 + 얼굴 + 모자)
   캐릭터 원화 기준
   - 과일토끼: attachments/2026-11-23/fruitrabbit-x-icon.png (승인 원본 수박토끼)
   - 과일강아지: attachments/2026-12-22/22-01~04 (망고·두리안·수박·자몽 2D 승인 원본)
   - 과일고양이: attachments/2026-12-22/과일 놀이터의 수박 고양이 4종 · 딸기 고양이의 과일 피크닉 · 아보카도 고양이의 포근한 과일 라운지 (봉제 레퍼런스)
   좌표계: scene 512 x 640 (4:5), 캐릭터 중심 x=256, 접지 y≈596
   레이어 구조: accBack → earsBack(토끼 귀) → body → earsMid(고양이/강아지 귀·이마) → bottom → shoes → top → dress
              → face(blush·eyes·mouth·수염) → hat → earsFront(모자 앞 귀) → acc → item */
(function () {
  'use strict';
  var G = window.G;
  var K = '#161616', W = '#ffffff', BROWN = '#6b2c2a', BLUSH = '#f4c0bd';
  var _uid = 0;
  function uid() { return 'gd' + (++_uid); }

  function S(d, fill, sw, extra) { return '<path d="' + d + '" fill="' + fill + '" stroke="' + K + '" stroke-width="' + (sw || 8) + '" stroke-linejoin="round" stroke-linecap="round" ' + (extra || '') + '/>'; }
  function LN(d, sw, stroke, extra) { return '<path d="' + d + '" fill="none" stroke="' + (stroke || K) + '" stroke-width="' + (sw || 8) + '" stroke-linecap="round" stroke-linejoin="round" ' + (extra || '') + '/>'; }
  function EL(cx, cy, rx, ry, fill, sw, extra) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" ' + (sw ? 'stroke="' + K + '" stroke-width="' + sw + '" ' : '') + (extra || '') + '/>'; }
  function CI(cx, cy, r, fill, sw, extra) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" ' + (sw ? 'stroke="' + K + '" stroke-width="' + sw + '" ' : '') + (extra || '') + '/>'; }

  G.uid = uid; G.S = S; G.LN = LN; G.EL = EL; G.CI = CI;
  G.K = K; G.W = W; G.BROWN = BROWN; G.BLUSH = BLUSH;

  // ---------- 캐릭터 리그 상수 (scene 좌표) ----------
  var HEAD = 'M256 222 C352 219 408 262 408 330 C408 400 352 442 256 442 C160 442 104 400 104 330 C104 262 160 225 256 222 Z';
  var EAR = 'M0 -192 C 26 -192 44 -170 44 -144 L 30 -8 Q 28 2 18 2 L -18 2 Q -28 2 -30 -8 L -44 -144 C -44 -170 -26 -192 0 -192 Z';
  G.HEAD = HEAD; G.EAR = EAR;

  // ---------- 파츠 레지스트리 ----------
  G.PARTS = {};
  G.CATS = ['ears', 'eyes', 'mouth', 'blush', 'hat', 'top', 'bottom', 'dress', 'shoes', 'acc', 'item'];
  G.byCat = {};
  G.CATS.forEach(function (c) { G.byCat[c] = []; });
  G.addPart = function (p) {
    p.price = p.price || 0;
    if (!p.sp) p.sp = 'all';
    G.PARTS[p.id] = p;
    G.byCat[p.cat].push(p);
    return p;
  };

  // 세 종 모두 열림 (원화 확보 완료). 귀·꼬리·얼굴 레이어만 종별로 분리, 체형·옷은 100% 공유.
  G.SPECIES = [
    { id: 'rabbit', key: 'sp_rabbit', open: true, glyph: '🐰' },
    { id: 'cat', key: 'sp_cat', open: true, glyph: '🐱' },
    { id: 'dog', key: 'sp_dog', open: true, glyph: '🐶' }
  ];
  G.DEFAULT_OUTFIT = {
    rabbit: { ears: 'ears_watermelon', eyes: 'eye_original', mouth: 'mouth_original', blush: 'blush_pink', hat: null, top: null, bottom: null, dress: null, shoes: null, acc: null, item: null, aears: null },
    cat: { ears: 'ears_cat_watermelon', eyes: 'eye_cat', mouth: 'mouth_cat', blush: 'blush_cat', hat: null, top: null, bottom: null, dress: null, shoes: null, acc: null, item: null, aears: null },
    dog: { ears: 'ears_dog_mango', eyes: 'eye_dog', mouth: 'mouth_dog', blush: 'blush_dog', hat: null, top: null, bottom: null, dress: null, shoes: null, acc: null, item: null, aears: null }
  };

  // ---------- 베이스 바디 (3종 공통 체형) ----------
  function commonBody(tailMarkup, feetMarkup, extraMarks) {
    return '' +
      '<ellipse cx="256" cy="596" rx="132" ry="14" fill="#5b3a3a" opacity=".16"/>' +
      tailMarkup +
      feetMarkup +
      // arms (behind torso): thick outline + white core
      LN('M190 464 L154 516', 46) + LN('M322 464 L358 516', 46) +
      LN('M190 464 L154 516', 28, W) + LN('M322 464 L358 516', 28, W) +
      (extraMarks || '') +
      // torso
      '<rect x="178" y="396" width="156" height="160" rx="62" fill="' + W + '" stroke="' + K + '" stroke-width="9"/>' +
      // head
      '<path d="' + HEAD + '" fill="' + W + '" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>';
  }
  // 과일토끼: 폭신 꼬리 + 타원 발
  function rabbitBody() {
    return commonBody(
      CI(338, 524, 22, W, 9),
      EL(216, 566, 38, 24, W, 9) + EL(296, 566, 38, 24, W, 9)
    );
  }
  // 과일고양이: 길게 휘는 꼬리 + 작은 발
  function catBody() {
    var tail = LN('M 320 546 C 372 558 406 528 402 494 C 399 472 380 468 370 482', 30) +
      LN('M 320 546 C 372 558 406 528 402 494 C 399 472 380 468 370 482', 14, W);
    return commonBody(
      tail,
      EL(220, 568, 32, 22, W, 9) + EL(292, 568, 32, 22, W, 9)
    );
  }
  // 과일강아지: 짧게 흔드는 꼬리 + 통통 발 (발가락 홈)
  function dogBody() {
    var tail = LN('M 322 534 C 352 530 368 512 370 490', 26) + LN('M 322 534 C 352 530 368 512 370 490', 12, W);
    var feet = EL(216, 568, 35, 23, W, 9) + EL(296, 568, 35, 23, W, 9) +
      LN('M 204 588 L 204 592 M 226 588 L 226 592', 4) + LN('M 286 588 L 286 592 M 308 588 L 308 592', 4);
    return commonBody(tail, feet);
  }

  G.SPECIES_DEF = {
    rabbit: { body: rabbitBody, faceExtra: function () { return ''; } },
    cat: { body: catBody, faceExtra: function () { return catWhiskers(); } },
    dog: { body: dogBody, faceExtra: function () { return ''; } }
  };
  G.baseBody = rabbitBody;

  // ---------- 최종 캐릭터 렌더 (레이어 순서 고정) ----------
  G.renderCharacter = function (outfit, species) {
    species = species || 'rabbit';
    var SP = G.SPECIES_DEF[species] || G.SPECIES_DEF.rabbit;
    function get(id) { return (id && G.PARTS[id]) ? G.PARTS[id] : null; }
    var ears = get(outfit.ears), eyes = get(outfit.eyes), mouth = get(outfit.mouth), blush = get(outfit.blush);
    var hat = get(outfit.hat), top = get(outfit.top), bottom = get(outfit.bottom), dress = get(outfit.dress);
    var shoes = get(outfit.shoes), acc = get(outfit.acc), item = get(outfit.item);
    var hideEars = !!(hat && hat.hidesEars);
    // 동물귀 전용 탭 (aears = {shape, theme}) — 종 기본 귀를 덮어쓰고 어느 종에나 적용
    var aears = outfit.aears || null, AS = null, AT = null;
    if (aears && G.aearShape) {
      AS = G.aearShape(aears.shape); AT = G.aearTheme(aears.theme);
      if (!AS) aears = null;
    }
    var useSpeciesEars = !hideEars && !aears;
    var s = '';
    // 1. 뒤 레이어 액세서리 (날개·망토·배낭)
    if (acc && acc.back) s += '<g class="l-acc-back">' + acc.drawBack(outfit, species) + '</g>';
    // 2. 귀(뒤) — 토끼 수박귀·동물귀(뒤 레이어)처럼 머리 뒤에 붙는 귀
    if (aears && AS.layer === 'back') s += '<g class="l-ear-back">' + AS.draw(AT) + '</g>';
    else if (useSpeciesEars && ears && !ears.front) s += '<g class="l-ear-back">' + ears.draw(outfit, species) + '</g>';
    // 3. 몸(바디) + 꼬리
    s += '<g class="l-body">' + SP.body() + '</g>';
    // 4. 귀(중간) — 고양이/강아지 귀·이마 무늬, 동물귀(앞 레이어)
    // 종 기본 귀(고양이·강아지)의 이마 무늬는 동물귀가 이마 패치까지 덮는 결합형 토끼귀일 때 숨긴다
    if (aears && ears && ears.markOnly && !(AS && AS.coversForehead)) s += '<g class="l-ear-mark">' + ears.markOnly() + '</g>';
    if (aears && AS.layer === 'front') s += '<g class="l-ear-mid">' + AS.draw(AT) + '</g>';
    else if (useSpeciesEars && ears && ears.front) s += '<g class="l-ear-mid">' + ears.draw(outfit, species) + '</g>';
    // 5. 옷: 하의 → 신발 → 상의 → 원피스
    if (bottom) s += '<g class="l-bottom">' + bottom.draw(outfit, species) + '</g>';
    if (shoes) s += '<g class="l-shoes">' + shoes.draw(outfit, species) + '</g>';
    if (top) s += '<g class="l-top">' + top.draw(outfit, species) + '</g>';
    if (dress) s += '<g class="l-dress">' + dress.draw(outfit, species) + '</g>';
    // 6. 얼굴: 볼터치 → 눈 → 입 → (고양이 수염)
    var face = '';
    if (blush) face += blush.draw(outfit, species);
    if (eyes) face += eyes.draw(outfit, species);
    if (mouth) face += mouth.draw(outfit, species);
    face += SP.faceExtra ? SP.faceExtra(outfit, species) : '';
    s += '<g class="l-face">' + face + '</g>';
    // 7. 모자/머리장식
    if (hat) s += '<g class="l-hat">' + hat.draw(outfit, species) + '</g>';
    // 8. 귀(앞) — 화관처럼 귀가 모자 앞으로 나오는 경우
    if (hat && hat.earsFront) {
      if (aears) s += '<g class="l-ear-front">' + AS.draw(AT) + '</g>';
      else if (useSpeciesEars && ears) s += '<g class="l-ear-front">' + ears.draw(outfit, species) + '</g>';
    }
    // 9. 앞 레이어 액세서리 (안경·목걸이·가방 등)
    if (acc && !acc.back) s += '<g class="l-acc">' + acc.draw(outfit, species) + '</g>';
    // 10. 손소품
    if (item) s += '<g class="l-item">' + item.draw(outfit, species) + '</g>';
    return s;
  };

  function N(ko, en, ja, zh, vi) { return { ko: ko, en: en, ja: ja, zh: zh, vi: vi }; }

  // ============================================================
  // 귀 — 과일토끼 (앞 레이어, 6) — 두 귀가 정수리 중앙에서 ┴ 모양으로 맞닿는 결합형
  // 승인 원본: attachments/2026-12-22/수박2-*.jpg (정면), 과일토끼-*.jpg (수박·딸기)
  // 모든 과일토끼는 같은 외형 폼(결합 귀 실루엣 + 이마 반달 과육 패치)을 쓰고,
  // 귀 안의 무늬·색만 과일마다 다르다.
  // ============================================================
  // 결합 토끼귀 유닛 로컬 좌표: (0,0) = 머리 정수리 중앙(씬 256,222). 위 = -y.
  // 실루엣(과육): 두 귀 + 이마 패치가 하나로 이어진 하트형. 위 가운데는 V자 홈.
  var BUNNY_SIL = 'M -55 6 C -65 -8 -74 -30 -79 -60 C -84 -88 -78 -110 -60 -117 C -42 -124 -22 -118 -10 -98 C -6 -90 -2 -84 0 -80 C 2 -84 6 -90 10 -98 C 22 -118 42 -124 60 -117 C 78 -110 84 -88 79 -60 C 74 -30 65 -8 55 6 C 42 20 20 26 0 26 C -20 26 -42 20 -55 6 Z';
  var BUNNY_OUT = 'M -55 6 C -65 -8 -74 -30 -79 -60 C -84 -88 -78 -110 -60 -117 C -42 -124 -22 -118 -10 -98 C -6 -90 -2 -84 0 -80 C 2 -84 6 -90 10 -98 C 22 -118 42 -124 60 -117 C 78 -110 84 -88 79 -60 C 74 -30 65 -8 55 6';
  var BUNNY_SEAM = 'M 0 -80 L 0 -11';
  var BUNNY_BAR = 'M -17 -11 L 17 -11';
  var BUNNY_EAR_T = 'translate(-40 6) rotate(-4)'; // 한쪽 귀 로컬(밑동 원점) → 유닛 좌표

  // opt: { fill, deco(한쪽 귀 로컬 장식), patch(이마 패치 장식: 유닛 좌표), over(클립 밖 덮개), sw }
  function bunnyEarsUnit(opt) {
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
  }
  G.bunnyEarsUnit = bunnyEarsUnit;
  // 한쪽 귀 로컬: 바깥 = -x, 안쪽 = +x (오른쪽 귀는 scale(-1 1)로 반전)
  // 바깥 곡선을 따라 깔리는 과일 껍질 띠 (안쪽 경계선)
  var RIND_BOUND = 'M 10 -136 C 0 -124 -10 -112 -16 -96 C -22 -76 -22 -52 -17 -30 C -12 -8 -2 16 4 40';
  function rindShape(outerFill, stripeFill, stripeW) {
    return '<path d="M 14 -140 L -70 -140 L -70 44 L 4 44 C -2 16 -12 -8 -17 -30 C -22 -52 -22 -76 -16 -96 C -10 -112 0 -124 10 -136 Z" fill="' + outerFill + '"/>' +
      (stripeFill ? '<path d="' + RIND_BOUND + '" fill="none" stroke="' + stripeFill + '" stroke-width="' + (stripeW || 6) + '" stroke-linecap="round"/>' : '');
  }
  // 딸기 꼭지 잎 (이마 패치 위로 덮이는 3갈래 잎)
  var STRAW_LEAF = 'M -68 6 C -60 24 -44 34 -26 30 C -30 42 -22 54 -8 44 C -4 60 2 70 8 56 C 22 66 34 54 24 42 C 44 34 60 24 68 6 C 40 -2 20 -5 0 -5 C -20 -5 -40 -2 -68 6 Z';
  G.STRAW_LEAF = STRAW_LEAF;
  function seeds(list, fill, rx, ry) {
    rx = rx || 6; ry = ry || 3.6; fill = fill || BROWN;
    return list.map(function (s) {
      return '<ellipse cx="' + s[0] + '" cy="' + s[1] + '" rx="' + rx + '" ry="' + ry + '" transform="rotate(' + s[2] + ' ' + s[0] + ' ' + s[1] + ')" fill="' + fill + '"/>';
    }).join('');
  }

  // 수박 귀 — 겉면 진초록→연두 껍질 띠, 붉은 과육, 갈색 씨 (원본 정면 그대로)
  function earWatermelon() {
    var sd = seeds([[8, -112, 15], [23, -104, -20], [-2, -98, 25], [14, -88, -10], [29, -82, -25], [2, -74, 20], [18, -66, -15], [32, -58, -20], [-6, -56, 30], [8, -46, 15], [24, -40, -25], [12, -28, 20], [28, -22, -15], [0, -16, 25]], BROWN, 5, 3.2);
    return bunnyEarsUnit({
      fill: '#ea807e',
      deco: rindShape('#377038', '#92b926', 6) + sd,
      patch: seeds([[-16, 15, 20], [2, 10, -15], [18, 15, 25]], BROWN, 5, 3.2)
    });
  }
  function earStrawberry() {
    var sd = seeds([[6, -108, 0], [22, -102, 20], [-2, -94, -10], [14, -86, 15], [30, -80, -15], [2, -74, 0], [20, -66, 20], [34, -58, -10], [-4, -56, 10], [10, -46, 10], [26, -40, -20], [0, -36, 0], [18, -26, 15]], '#ffe38a', 3.2, 4.2);
    return bunnyEarsUnit({
      fill: '#f2647a',
      deco: '<ellipse cx="12" cy="-70" rx="15" ry="42" fill="#ff8b9c" opacity=".55"/>' + sd,
      over: '<path d="' + STRAW_LEAF + '" fill="#7cc56a"/>'
    });
  }
  function earPeach() {
    return bunnyEarsUnit({
      fill: '#ffb3a7',
      deco: '<ellipse cx="12" cy="-64" rx="16" ry="44" fill="#ffd3c6" opacity=".75"/>' +
        '<path d="M 4 -112 C -8 -76 -6 -34 6 4" fill="none" stroke="#e58f86" stroke-width="5" stroke-linecap="round"/>',
      over: '<path d="M -2 -90 C -10 -104 -24 -108 -28 -100 C -20 -92 -10 -88 -2 -90 Z" fill="#7cc56a" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M 2 -90 C 10 -104 24 -108 28 -100 C 20 -92 10 -88 2 -90 Z" fill="#7cc56a" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>'
    });
  }
  function earLemon() {
    return bunnyEarsUnit({
      fill: '#ffe066',
      deco: rindShape('#fff3b0', '#f2c94c', 5) +
        '<ellipse cx="12" cy="-66" rx="18" ry="44" fill="#fff0a8"/>' +
        '<path d="M 10 -104 L 10 -26 M -4 -90 L 22 -90 M -6 -68 L 26 -68 M -2 -46 L 20 -46" stroke="#f2c94c" stroke-width="4" stroke-linecap="round" fill="none"/>' +
        seeds([[8, -80, 10], [18, -64, -10], [6, -44, 15], [16, -32, -5]], '#ffffff', 3.4, 4.8)
    });
  }
  function earKiwi() {
    return bunnyEarsUnit({
      fill: '#a8d96b',
      deco: rindShape('#a67c52', '#c9a06b', 5) +
        '<ellipse cx="12" cy="-62" rx="22" ry="44" fill="#cdeb8b"/>' +
        '<ellipse cx="12" cy="-62" rx="9" ry="22" fill="#f0fbd8"/>' +
        seeds([[-6, -100, 0], [30, -100, 0], [-8, -62, 0], [32, -62, 0], [-4, -26, 0], [28, -26, 0]], '#2c2c2c', 3, 4)
    });
  }
  function earGrape() {
    var g = '';
    [[8, -106, 14], [24, -94, 13], [0, -88, 12], [16, -72, 14], [30, -58, 11], [4, -56, 13], [18, -40, 12], [4, -24, 11]].forEach(function (c) {
      g += CI(c[0], c[1], c[2], (c[0] + c[1]) % 2 ? '#c9a6ec' : '#b48be0');
    });
    g += '<ellipse cx="4" cy="-104" rx="4" ry="7" fill="#f0e2ff" opacity=".8" transform="rotate(-20 4 -104)"/>';
    return bunnyEarsUnit({
      fill: '#b48be0', deco: g,
      over: '<path d="M -2 -90 C -10 -104 -24 -108 -28 -100 C -20 -92 -10 -88 -2 -90 Z" fill="#7cc56a" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M 2 -90 C 10 -104 24 -108 28 -100 C 20 -92 10 -88 2 -90 Z" fill="#7cc56a" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>'
    });
  }

  G.addPart({ id: 'ears_watermelon', cat: 'ears', sp: 'rabbit', front: true, price: 0, n: N('수박 귀', 'Watermelon Ears', 'スイカの耳', '西瓜耳朵', 'Tai dưa hấu'), draw: earWatermelon });
  G.addPart({ id: 'ears_strawberry', cat: 'ears', sp: 'rabbit', front: true, price: 30, n: N('딸기 귀', 'Strawberry Ears', 'いちごの耳', '草莓耳朵', 'Tai dâu tây'), draw: earStrawberry });
  G.addPart({ id: 'ears_peach', cat: 'ears', sp: 'rabbit', front: true, price: 30, n: N('복숭아 귀', 'Peach Ears', 'ももの耳', '水蜜桃耳朵', 'Tai đào'), draw: earPeach });
  G.addPart({ id: 'ears_lemon', cat: 'ears', sp: 'rabbit', front: true, price: 30, n: N('레몬 귀', 'Lemon Ears', 'レモンの耳', '檸檬耳朵', 'Tai chanh'), draw: earLemon });
  G.addPart({ id: 'ears_kiwi', cat: 'ears', sp: 'rabbit', front: true, price: 30, n: N('키위 귀', 'Kiwi Ears', 'キウイの耳', '奇異果耳朵', 'Tai kiwi'), draw: earKiwi });
  G.addPart({ id: 'ears_grape', cat: 'ears', sp: 'rabbit', front: true, price: 50, n: N('포도 귀', 'Grape Ears', 'ぶどうの耳', '葡萄耳朵', 'Tai nho'), draw: earGrape });

  // ============================================================
  // 과일고양이 — 뾰족 귀 + 이마 무늬 (앞 레이어) · w 입 · 둥근 눈 · 수염 3가닥
  // 승인 레퍼런스: 수박(빨간 수박+연두 테두리+씨 뾰족귀, 주황 이마 반원) /
  //              딸기(핑크빨강 딸기 뾰족귀+씨, 초록 꼭지 잎) / 아보카도(초록 테두리+연두 속살+갈색 씨)
  // ============================================================
  var CAT_EAR = 'M 122 288 L 144 166 Q 149 146 169 154 L 240 226 Z';

  function headClipDome(rx, ry, cy, fill) {
    var id = uid();
    return '<defs><clipPath id="' + id + '"><path d="' + HEAD + '"/></clipPath></defs>' +
      '<g clip-path="url(#' + id + ')">' + EL(256, cy || 230, rx, ry, fill) + '</g>';
  }

  function catEarArt(theme) {
    var id = uid();
    var inner = '';
    var deco = '';
    if (theme === 'watermelon') {
      inner = '<path d="' + CAT_EAR + '" fill="#f0552f"/>';
      deco = '<path d="M 130 286 L 148 170 Q 152 154 168 160" fill="none" stroke="#c9e24b" stroke-width="15" stroke-linecap="round"/>' +
        '<path d="M 130 286 L 148 170 Q 152 154 168 160" fill="none" stroke="#9fd13c" stroke-width="4" stroke-linecap="round"/>' +
        seeds([[170, 196, -20], [196, 206, 25], [162, 228, 15], [192, 240, -15], [212, 222, 30], [180, 262, 10], [212, 262, -20]], '#4a1f16', 4.6, 6.6);
    } else if (theme === 'strawberry') {
      inner = '<path d="' + CAT_EAR + '" fill="#f06a72"/>';
      deco = '<path d="M 130 286 L 148 170 Q 152 154 168 160" fill="none" stroke="#ff97a0" stroke-width="13" stroke-linecap="round" opacity=".7"/>' +
        seeds([[170, 196, -10], [196, 204, 20], [160, 226, 10], [190, 238, -10], [214, 224, 25], [178, 260, 0], [212, 260, -15]], '#7a2a30', 3.6, 5.4);
    } else { // avocado
      inner = '<path d="' + CAT_EAR + '" fill="#8fb84a"/>';
      deco = '<g transform="translate(186 224) scale(.68) translate(-186 -224)"><path d="' + CAT_EAR + '" fill="#f7e6a8"/></g>' +
        '<ellipse cx="176" cy="232" rx="17" ry="27" fill="#dd8a2c" stroke="' + K + '" stroke-width="0" transform="rotate(-14 176 232)"/>' +
        '<ellipse cx="170" cy="224" rx="5" ry="8" fill="#f7bf6a" opacity=".7" transform="rotate(-14 170 224)"/>';
    }
    return '<clipPath id="' + id + '"><path d="' + CAT_EAR + '"/></clipPath>' +
      inner +
      '<g clip-path="url(#' + id + ')">' + deco + '</g>' +
      '<path d="' + CAT_EAR + '" fill="none" stroke="' + K + '" stroke-width="8.5" stroke-linejoin="round"/>';
  }

  function catMark(theme) {
    if (theme === 'watermelon') return headClipDome(54, 32, 228, '#ee5a32');
    if (theme === 'avocado') return headClipDome(56, 32, 228, '#d98a2e');
    // strawberry: 초록 딸기 꼭지 잎 (3갈래)
    return '<path d="M 198 236 L 224 248 L 226 264 L 250 254 L 256 274 L 262 254 L 286 264 L 288 248 L 314 236 Q 256 210 198 236 Z" fill="#74c04a" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>';
  }
  function catEars(theme) {
    var art = catEarArt(theme);
    return '<g class="cat-ear-l">' + art + '</g><g transform="translate(512 0) scale(-1 1)">' + art + '</g>' + catMark(theme);
  }

  // 고양이 수염 3가닥 (양쪽) — 얼굴 레이어 마지막에 항상
  function catWhiskers() {
    var c = '#5c2a24', s = 5.5;
    return LN('M 136 370 L 88 361', s, c) + LN('M 134 384 L 82 384', s, c) + LN('M 136 398 L 88 407', s, c) +
      LN('M 376 370 L 424 361', s, c) + LN('M 378 384 L 430 384', s, c) + LN('M 376 398 L 424 407', s, c);
  }

  G.addPart({
    id: 'ears_cat_watermelon', cat: 'ears', sp: 'cat', front: true, price: 0, n: N('수박 고양이 귀', 'Watermelon Cat Ears', 'スイカねこの耳', '西瓜貓耳', 'Tai mèo dưa hấu'),
    draw: function () { return catEars('watermelon'); },
    markOnly: function () { return catMark('watermelon'); }
  });
  G.addPart({
    id: 'ears_cat_strawberry', cat: 'ears', sp: 'cat', front: true, price: 30, n: N('딸기 고양이 귀', 'Strawberry Cat Ears', 'いちごねこの耳', '草莓貓耳', 'Tai mèo dâu tây'),
    draw: function () { return catEars('strawberry'); },
    markOnly: function () { return catMark('strawberry'); }
  });
  G.addPart({
    id: 'ears_cat_avocado', cat: 'ears', sp: 'cat', front: true, price: 30, n: N('아보카도 고양이 귀', 'Avocado Cat Ears', 'アボカドねこの耳', '酪梨貓耳', 'Tai mèo bơ'),
    draw: function () { return catEars('avocado'); },
    markOnly: function () { return catMark('avocado'); }
  });

  G.addPart({
    id: 'eye_cat', cat: 'eyes', sp: 'cat', price: 0, n: N('고양이 기본 눈', 'Kitty Round Eyes', 'ねこのまる目', '貓咪圓眼', 'Mắt mèo tròn'),
    draw: function () {
      return CI(204, 342, 21, '#5b2e2a') + CI(308, 342, 21, '#5b2e2a') +
        CI(197, 334, 5.2, '#ffffff', 0, 'opacity=".85"') + CI(301, 334, 5.2, '#ffffff', 0, 'opacity=".85"') +
        CI(211, 351, 2.6, '#ffffff', 0, 'opacity=".6"') + CI(315, 351, 2.6, '#ffffff', 0, 'opacity=".6"');
    }
  });
  G.addPart({
    id: 'mouth_cat', cat: 'mouth', sp: 'cat', price: 0, n: N('고양이 입 ω', 'Kitty ω Mouth', 'ねこ口 ω', '貓貓嘴 ω', 'Miệng mèo ω'),
    draw: function () {
      return '<ellipse cx="256" cy="378" rx="4.6" ry="3.6" fill="' + BROWN + '"/>' +
        LN('M 242 384 Q 249 393 256 386 Q 263 393 270 384', 6, BROWN);
    }
  });
  G.addPart({
    id: 'blush_cat', cat: 'blush', sp: 'cat', price: 0, n: N('고양이 핑크 볼', 'Kitty Pink Cheeks', 'ねこのピンクほっぺ', '貓咪粉紅腮紅', 'Má mèo hồng'),
    draw: function () { return CI(162, 388, 28, '#f7c3c9', 0, 'opacity=".95"') + CI(350, 388, 28, '#f7c3c9', 0, 'opacity=".95"'); }
  });

  // ============================================================
  // 과일강아지 — 옆으로 축 처진 과일 단면 귀 + 이마 반원 + >< 눈 + 큰 코/입
  // 승인 원본 2D: 22-01 망고 · 22-02 두리안 · 22-03 수박 · 22-04 자몽
  // ============================================================
  var DOG_EAR = 'M 0 -60 C 30 -60 46 -34 46 -6 C 46 30 28 58 0 58 C -28 58 -46 30 -46 -6 C -46 -34 -30 -60 0 -60 Z';

  function dogEarArt(theme) {
    var id = uid();
    var base = '', deco = '', extras = '';
    if (theme === 'mango') {
      base = '#ffc72e';
      deco = '<g stroke="#f2a51e" stroke-width="4" stroke-linecap="round">' +
        '<path d="M -44 -34 L 44 34 M -30 -50 L 46 20 M -46 -16 L 30 48 M -48 4 L 12 56 M 8 -54 L 48 0 M -42 24 L -12 56"/></g>' +
        '<path d="M -6 -58 L 8 -68" stroke="#8f5f3e" stroke-width="9" stroke-linecap="round"/>' +
        '<path d="M 18 -60 C 34 -76 56 -74 60 -62 C 44 -56 30 -54 18 -60 Z" fill="#7cc56a" stroke="' + K + '" stroke-width="5" stroke-linejoin="round"/>' +
        '<path d="M 24 -62 L 50 -66" stroke="#5aa84a" stroke-width="3" fill="none"/>';
    } else if (theme === 'durian') {
      base = '#f7d95e';
      // spiky outer cones
      var sp = '';
      for (var i = 0; i < 20; i++) {
        var a = (i / 20) * Math.PI * 2;
        var x = Math.cos(a) * 46, y = Math.sin(a) * 58;
        sp += '<path d="M ' + (x - 8).toFixed(1) + ' ' + (y - 5).toFixed(1) + ' L ' + (Math.cos(a) * 62).toFixed(1) + ' ' + (Math.sin(a) * 74).toFixed(1) + ' L ' + (x + 8).toFixed(1) + ' ' + (y + 5).toFixed(1) + ' Z" fill="#e9c74e" stroke="' + K + '" stroke-width="4" stroke-linejoin="round"/>';
      }
      extras = sp;
      deco = '<ellipse cx="0" cy="-2" rx="31" ry="44" fill="#ffd23c" stroke="' + K + '" stroke-width="6"/>' +
        '<path d="M -16 -40 C -28 -18 -22 16 -6 40" fill="none" stroke="#fff3c4" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M 14 -40 C 26 -18 20 16 6 40" fill="none" stroke="#fff3c4" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M -4 -60 L 6 -70" stroke="#8f5f3e" stroke-width="8" stroke-linecap="round"/>';
    } else if (theme === 'watermelon') {
      base = '#f0552f';
      deco = '<path d="M -50 0 L -50 -66 L -26 -66 C -30 -40 -32 -14 -32 0 Z" fill="#c9e24b"/>' +
        '<path d="M -40 0 L -40 -66 L -32 -66 C -36 -40 -38 -14 -38 0 Z" fill="#9fd13c" opacity=".8"/>' +
        seeds([[-16, -34, 10], [8, -44, -20], [22, -18, 15], [-4, -10, -10], [26, 12, 20], [2, 18, -15], [-14, 32, 10], [20, 38, -20]], '#4a1f16', 4.4, 6.2);
    } else { // grapefruit
      base = '#ffe066';
      var seg = '';
      for (var j = 0; j < 8; j++) {
        var a2 = j * 45 * Math.PI / 180;
        seg += '<path d="M 0 0 L ' + (Math.cos(a2) * 42).toFixed(1) + ' ' + (Math.sin(a2) * 52).toFixed(1) + '" stroke="#fff3c4" stroke-width="4"/>';
      }
      deco = '<ellipse cx="0" cy="0" rx="37" ry="48" fill="#f47e7e"/>' + seg +
        '<path d="M 0 -10 L 4 -2 L 12 -2 L 6 3 L 8 11 L 0 6 L -8 11 L -6 3 L -12 -2 L -4 -2 Z" fill="#ffe066"/>';
    }
    return '<clipPath id="' + id + '"><path d="' + DOG_EAR + '"/></clipPath>' +
      extras +
      '<path d="' + DOG_EAR + '" fill="' + base + '"/>' +
      '<g clip-path="url(#' + id + ')">' + deco + '</g>' +
      '<path d="' + DOG_EAR + '" fill="none" stroke="' + K + '" stroke-width="8.5" stroke-linejoin="round"/>';
  }

  function dogMark(theme) {
    var markCol = { mango: '#ffd23c', durian: '#ffd84a', watermelon: '#f0552f', grapefruit: '#f47e7e' }[theme] || '#ffd23c';
    return headClipDome(64, 36, 228, markCol);
  }
  function dogEars(theme) {
    var art = dogEarArt(theme);
    return '<g transform="translate(138 324) rotate(-26)">' + art + '</g>' +
      '<g transform="translate(374 324) rotate(26)">' + art + '</g>' +
      dogMark(theme);
  }

  G.addPart({
    id: 'ears_dog_mango', cat: 'ears', sp: 'dog', front: true, price: 0, n: N('망고 강아지 귀', 'Mango Puppy Ears', 'マンゴーわんこの耳', '芒果狗狗耳', 'Tai cún xoài'),
    draw: function () { return dogEars('mango'); },
    markOnly: function () { return dogMark('mango'); }
  });
  G.addPart({
    id: 'ears_dog_durian', cat: 'ears', sp: 'dog', front: true, price: 30, n: N('두리안 강아지 귀', 'Durian Puppy Ears', 'ドリアンわんこの耳', '榴槤狗狗耳', 'Tai cún sầu riêng'),
    draw: function () { return dogEars('durian'); },
    markOnly: function () { return dogMark('durian'); }
  });
  G.addPart({
    id: 'ears_dog_watermelon', cat: 'ears', sp: 'dog', front: true, price: 30, n: N('수박 강아지 귀', 'Watermelon Puppy Ears', 'スイカわんこの耳', '西瓜狗狗耳', 'Tai cún dưa hấu'),
    draw: function () { return dogEars('watermelon'); },
    markOnly: function () { return dogMark('watermelon'); }
  });
  G.addPart({
    id: 'ears_dog_grapefruit', cat: 'ears', sp: 'dog', front: true, price: 40, n: N('자몽 강아지 귀', 'Grapefruit Puppy Ears', 'グレープフルーツわんこの耳', '葡萄柚狗狗耳', 'Tai cún bưởi đào'),
    draw: function () { return dogEars('grapefruit'); },
    markOnly: function () { return dogMark('grapefruit'); }
  });

  // 강아지 얼굴 기준선(공통 모자·립과 맞물리는 높이): 눈 y≈318 · 코 (256,346) · 입 (256,362~385) · 볼 (192·320, 366)
  function dogNose() {
    return '<ellipse cx="256" cy="346" rx="23" ry="17" fill="#7a4b26" stroke="' + K + '" stroke-width="5"/>' +
      '<ellipse cx="247" cy="339" rx="6.5" ry="3.6" fill="#a8744a" opacity=".8"/>';
  }
  function dogMouthStem() {
    return LN('M 256 362 L 256 374', 6, '#4a2c1c') + LN('M 256 374 Q 243 374 238 385', 6, '#4a2c1c') + LN('M 256 374 Q 269 374 274 385', 6, '#4a2c1c');
  }

  G.addPart({
    id: 'eye_dog', cat: 'eyes', sp: 'dog', price: 0, n: N('강아지 기본 눈 ><', 'Puppy Happy Eyes ><', 'わんこの >< 目', '狗狗笑眼 ><', 'Mắt cún >< (gốc)'),
    draw: function () { return LN('M 192 304 L 218 318 L 192 332', 8.5, '#4a2c1c') + LN('M 320 304 L 294 318 L 320 332', 8.5, '#4a2c1c'); }
  });
  G.addPart({
    id: 'eye_dog_round', cat: 'eyes', sp: 'dog', price: 30, n: N('강아지 동그란 눈', 'Puppy Round Eyes', 'わんこのまる目', '狗狗圓眼', 'Mắt cún tròn'),
    draw: function () {
      return CI(206, 318, 14, '#4a2c1c') + CI(306, 318, 14, '#4a2c1c') + CI(202, 313, 4.4, '#ffffff', 0, 'opacity=".85"') + CI(302, 313, 4.4, '#ffffff', 0, 'opacity=".85"');
    }
  });
  G.addPart({
    id: 'eye_dog_sparkle', cat: 'eyes', sp: 'dog', price: 30, n: N('강아지 반짝반짝 눈', 'Puppy Sparkle Eyes', 'わんこのきらきら目', '狗狗閃亮眼', 'Mắt cún long lanh'),
    draw: function () {
      return CI(206, 318, 16, '#4a2c1c') + CI(306, 318, 16, '#4a2c1c') + CI(200, 311, 5.8, '#ffffff', 0, 'opacity=".9"') + CI(300, 311, 5.8, '#ffffff', 0, 'opacity=".9"') + CI(211, 325, 2.8, '#ffffff', 0, 'opacity=".7"') + CI(311, 325, 2.8, '#ffffff', 0, 'opacity=".7"') +
        '<path d="M 336 288 L 339 296 L 347 299 L 339 302 L 336 310 L 333 302 L 325 299 L 333 296 Z" fill="#ffd35c"/>';
    }
  });
  G.addPart({
    id: 'eye_dog_heart', cat: 'eyes', sp: 'dog', price: 50, n: N('강아지 하트 눈', 'Puppy Heart Eyes', 'わんこのハート目', '狗狗愛心眼', 'Mắt cún trái tim'),
    draw: function () {
      function hp(cx, cy, s) { return '<path d="M ' + cx + ' ' + (cy + s) + ' C ' + (cx - s * 1.5) + ' ' + (cy - s * 0.1) + ' ' + (cx - s * 0.9) + ' ' + (cy - s * 1.2) + ' ' + cx + ' ' + (cy - s * 0.4) + ' C ' + (cx + s * 0.9) + ' ' + (cy - s * 1.2) + ' ' + (cx + s * 1.5) + ' ' + (cy - s * 0.1) + ' ' + cx + ' ' + (cy + s) + ' Z" fill="#e8567a" stroke="' + K + '" stroke-width="4" stroke-linejoin="round"/>'; }
      return hp(206, 317, 14) + hp(306, 317, 14);
    }
  });
  G.addPart({
    id: 'eye_dog_wink', cat: 'eyes', sp: 'dog', price: 30, n: N('강아지 윙크', 'Puppy Wink', 'わんこのウインク', '狗狗眨眼', 'Cún nháy mắt'),
    draw: function () { return LN('M 192 304 L 218 318 L 192 332', 8.5, '#4a2c1c') + CI(306, 318, 15, '#4a2c1c') + CI(302, 313, 4.6, '#ffffff', 0, 'opacity=".85"'); }
  });
  G.addPart({
    id: 'eye_dog_sleepy', cat: 'eyes', sp: 'dog', price: 30, n: N('강아지 졸린 눈', 'Puppy Sleepy Eyes', 'わんこのねむねむ目', '狗狗想睡眼', 'Cún buồn ngủ'),
    draw: function () {
      return LN('M 190 322 Q 206 310 222 322', 7, '#4a2c1c') + LN('M 290 322 Q 306 310 322 322', 7, '#4a2c1c') +
        LN('M 190 322 L 184 328 M 322 322 L 328 328', 5, '#4a2c1c') + '<text x="338" y="296" font-size="22" font-weight="900" fill="#8a7fd0" font-family="sans-serif">z</text>';
    }
  });

  G.addPart({
    id: 'mouth_dog', cat: 'mouth', sp: 'dog', price: 0, n: N('강아지 기본 코·입', 'Puppy Nose & Mouth', 'わんこの鼻と口', '狗狗鼻與嘴', 'Mũi và miệng cún'),
    draw: function () { return dogNose() + dogMouthStem(); }
  });
  G.addPart({
    id: 'mouth_dog_smile', cat: 'mouth', sp: 'dog', price: 20, n: N('강아지 미소', 'Puppy Smile', 'わんこのスマイル', '狗狗微笑', 'Cún mỉm cười'),
    draw: function () { return dogNose() + LN('M 256 362 L 256 370', 6, '#4a2c1c') + LN('M 236 380 Q 256 396 276 380', 6, '#4a2c1c'); }
  });
  G.addPart({
    id: 'mouth_dog_tongue', cat: 'mouth', sp: 'dog', price: 30, n: N('강아지 혀 내밀기', 'Puppy Tongue Out', 'わんこのてへぺろ', '狗狗吐舌頭', 'Cún lè lưỡi'),
    draw: function () {
      return dogNose() + dogMouthStem() +
        '<path d="M 248 382 Q 256 404 264 382 Z" fill="#f08a9b" stroke="' + K + '" stroke-width="5" stroke-linejoin="round"/>' +
        LN('M 256 387 L 256 396', 3, '#d9667a');
    }
  });
  G.addPart({
    id: 'mouth_dog_w', cat: 'mouth', sp: 'dog', price: 30, n: N('강아지 w 입', 'Puppy w Mouth', 'わんこの w 口', '狗狗 w 嘴', 'Miệng cún chữ w'),
    draw: function () { return dogNose() + LN('M 256 362 L 256 372', 6, '#4a2c1c') + LN('M 238 376 Q 247 388 256 380 Q 265 388 274 376', 6, '#4a2c1c'); }
  });

  var DOG_BLUSH_COL = { ears_dog_mango: '#f6c9c9', ears_dog_durian: '#cfe38a', ears_dog_watermelon: '#dbe37c', ears_dog_grapefruit: '#f6c9c9' };
  G.addPart({
    id: 'blush_dog', cat: 'blush', sp: 'dog', price: 0, n: N('강아지 테마 볼', 'Puppy Theme Cheeks', 'わんこのテーマほっぺ', '狗狗主題腮紅', 'Má cún theo chủ đề'),
    draw: function (outfit) {
      var c = DOG_BLUSH_COL[outfit && outfit.ears] || '#f6c9c9';
      return CI(192, 366, 17, c, 0, 'opacity=".95"') + CI(320, 366, 17, c, 0, 'opacity=".95"');
    }
  });
  G.addPart({
    id: 'blush_dog_pink', cat: 'blush', sp: 'dog', price: 20, n: N('강아지 핑크 볼', 'Puppy Pink Cheeks', 'わんこのピンクほっぺ', '狗狗粉紅腮紅', 'Má cún hồng'),
    draw: function () { return CI(192, 366, 17, '#f7c3c9', 0, 'opacity=".95"') + CI(320, 366, 17, '#f7c3c9', 0, 'opacity=".95"'); }
  });
  G.addPart({
    id: 'blush_dog_green', cat: 'blush', sp: 'dog', price: 20, n: N('강아지 연두 볼', 'Puppy Green Cheeks', 'わんこのみどりほっぺ', '狗狗嫩綠腮紅', 'Má cún xanh'),
    draw: function () { return CI(192, 366, 17, '#cfe38a', 0, 'opacity=".95"') + CI(320, 366, 17, '#cfe38a', 0, 'opacity=".95"'); }
  });
  G.addPart({
    id: 'blush_dog_none', cat: 'blush', sp: 'dog', price: 0, n: N('강아지 볼 없음', 'Puppy No Cheeks', 'わんこのほっぺなし', '狗狗不塗腮紅', 'Cún không má hồng'),
    draw: function () { return ''; }
  });

  // ============================================================
  // 공용 얼굴 — 눈 (10) / 입 (8) / 볼터치 (5)  (토끼·고양이 공용, 강아지는 전용 세트)
  // ============================================================
  var EY = 340, EYL = 204, EYR = 308;
  function brows(y1, y2, soft) {
    if (soft) {
      return LN('M 186 ' + (y1 + 6) + ' Q 204 ' + (y1 - 4) + ' 222 ' + (y1 + 3), 7, BROWN) + LN('M 290 ' + (y1 + 3) + ' Q 308 ' + (y1 - 4) + ' 326 ' + (y1 + 6), 7, BROWN);
    }
    return LN('M 186 ' + y1 + ' L 220 ' + y2, 8, BROWN) + LN('M 326 ' + y1 + ' L 292 ' + y2, 8, BROWN);
  }
  function dEye(cx, cy, r, fill) {
    return '<path d="M ' + (cx - r) + ' ' + cy + ' H ' + (cx + r) + ' A ' + r + ' ' + r + ' 0 0 1 ' + (cx - r) + ' ' + cy + ' Z" fill="' + (fill || BROWN) + '"/>';
  }
  function roundEye(cx, cy, r, fill) {
    return CI(cx, cy, r, fill || BROWN) + CI(cx - r * 0.32, cy - r * 0.34, r * 0.3, '#ffffff') + CI(cx + r * 0.22, cy + r * 0.26, r * 0.14, '#ffffff', 0, 'opacity=".75"');
  }
  function heartPath(cx, cy, s, fill) {
    var d = 'M ' + cx + ' ' + (cy + s * 0.9) + ' C ' + (cx - s * 1.5) + ' ' + (cy - s * 0.1) + ' ' + (cx - s * 0.9) + ' ' + (cy - s * 1.1) + ' ' + cx + ' ' + (cy - s * 0.35) + ' C ' + (cx + s * 0.9) + ' ' + (cy - s * 1.1) + ' ' + (cx + s * 1.5) + ' ' + (cy - s * 0.1) + ' ' + cx + ' ' + (cy + s * 0.9) + ' Z';
    return '<path d="' + d + '" fill="' + fill + '" stroke="' + K + '" stroke-width="5" stroke-linejoin="round"/>';
  }
  function starPath(cx, cy, ro, ri, n, rot) {
    var pts = [], i, a;
    for (i = 0; i < n * 2; i++) {
      a = (Math.PI / n) * i + (rot || 0) - Math.PI / 2;
      var r = i % 2 ? ri : ro;
      pts.push((cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1));
    }
    return 'M ' + pts.join(' L ') + ' Z';
  }
  function star(cx, cy, ro, ri, fill, sw, rot) {
    return '<path d="' + starPath(cx, cy, ro, ri, 5, rot || 0) + '" fill="' + fill + '" ' + (sw ? 'stroke="' + K + '" stroke-width="' + sw + '" stroke-linejoin="round"' : '') + '/>';
  }

  G.addPart({
    id: 'eye_original', cat: 'eyes', price: 0, n: N('기본 눈(원본)', 'Classic (Original)', '基本の目(オリジナル)', '經典(原版)', 'Mắt gốc (bản gốc)'),
    draw: function () { return brows(306, 318) + dEye(EYL, EY - 4, 19) + dEye(EYR, EY - 4, 19); }
  });
  G.addPart({
    id: 'eye_happy', cat: 'eyes', price: 0, n: N('웃는 눈', 'Happy Eyes', 'にっこり目', '笑眼', 'Mắt cười'),
    draw: function () { return LN('M 182 ' + (EY + 6) + ' Q 204 ' + (EY - 14) + ' 226 ' + (EY + 6), 8, BROWN) + LN('M 286 ' + (EY + 6) + ' Q 308 ' + (EY - 14) + ' 330 ' + (EY + 6), 8, BROWN); }
  });
  G.addPart({
    id: 'eye_sparkle', cat: 'eyes', price: 0, n: N('반짝반짝 눈', 'Sparkle Eyes', 'きらきら目', '閃亮眼', 'Mắt long lanh'),
    draw: function () { return brows(300, 306, true) + roundEye(EYL, EY, 19) + roundEye(EYR, EY, 19) + star(EYR + 24, EY - 22, 9, 3.6, '#ffd35c') + star(EYL - 26, EY + 16, 6, 2.4, '#ffd35c'); }
  });
  G.addPart({
    id: 'eye_round', cat: 'eyes', price: 30, n: N('동그란 눈', 'Round Eyes', 'まんまる目', '圓圓眼', 'Mắt tròn'),
    draw: function () { return brows(302, 304, true) + roundEye(EYL, EY + 2, 16) + roundEye(EYR, EY + 2, 16) + LN('M 184 ' + (EY - 18) + ' L 178 ' + (EY - 26), 6, BROWN) + LN('M 328 ' + (EY - 18) + ' L 334 ' + (EY - 26), 6, BROWN); }
  });
  G.addPart({
    id: 'eye_heart', cat: 'eyes', price: 50, n: N('하트 눈', 'Heart Eyes', 'ハート目', '愛心眼', 'Mắt trái tim'),
    draw: function () { return brows(300, 302, true) + heartPath(EYL, EY + 2, 17, '#e8567a') + heartPath(EYR, EY + 2, 17, '#e8567a') + CI(EYL - 6, EY - 4, 3.4, '#fff', 0, 'opacity=".85"') + CI(EYR - 6, EY - 4, 3.4, '#fff', 0, 'opacity=".85"'); }
  });
  G.addPart({
    id: 'eye_sleepy', cat: 'eyes', price: 30, n: N('졸린 눈', 'Sleepy Eyes', 'ねむねむ目', '想睡眼', 'Mắt buồn ngủ'),
    draw: function () { return brows(304, 310) + LN('M 182 ' + (EY - 2) + ' Q 204 ' + (EY + 12) + ' 224 ' + (EY - 2), 8, BROWN) + LN('M 288 ' + (EY - 2) + ' Q 308 ' + (EY + 12) + ' 328 ' + (EY - 2), 8, BROWN) + LN('M 180 ' + (EY + 4) + ' L 172 ' + (EY + 6), 6, BROWN) + LN('M 332 ' + (EY + 4) + ' L 340 ' + (EY + 6), 6, BROWN) + '<text x="342" y="298" font-size="24" font-weight="900" fill="#8a7fd0" font-family="sans-serif">z</text>'; }
  });
  G.addPart({
    id: 'eye_wink', cat: 'eyes', price: 30, n: N('윙크 눈', 'Wink Eyes', 'ウインク目', '眨眼', 'Mắt nháy'),
    draw: function () { return dEye(EYL, EY - 4, 19) + LN('M 286 ' + (EY + 4) + ' Q 308 ' + (EY - 14) + ' 330 ' + (EY + 4), 8, BROWN) + star(EYR + 26, EY - 26, 10, 4, '#ffd35c'); }
  });
  G.addPart({
    id: 'eye_star', cat: 'eyes', price: 50, n: N('별 눈', 'Star Eyes', '星の目', '星星眼', 'Mắt ngôi sao'),
    draw: function () { return brows(300, 302, true) + star(EYL, EY, 19, 8, '#ffc93c', 5) + star(EYR, EY, 19, 8, '#ffc93c', 5) + CI(EYL - 4, EY - 4, 3, '#fff', 0, 'opacity=".8"') + CI(EYR - 4, EY - 4, 3, '#fff', 0, 'opacity=".8"'); }
  });
  G.addPart({
    id: 'eye_teary', cat: 'eyes', price: 40, n: N('물방울 눈', 'Teary Eyes', 'うるうる目', '水汪汪眼', 'Mắt long lanh lệ'),
    draw: function () { return brows(298, 304, true) + roundEye(EYL, EY, 19) + roundEye(EYR, EY, 19) + CI(EYL + 6, EY + 6, 4.2, '#fff', 0, 'opacity=".9"') + '<path d="M 178 ' + (EY + 14) + ' Q 172 ' + (EY + 26) + ' 180 ' + (EY + 28) + ' Q 188 ' + (EY + 26) + ' 178 ' + (EY + 14) + ' Z" fill="#9fd8ff" stroke="' + K + '" stroke-width="4"/>'; }
  });
  G.addPart({
    id: 'eye_wow', cat: 'eyes', price: 30, n: N('놀란 눈', 'Wow Eyes', 'びっくり目', '驚訝眼', 'Mắt ngạc nhiên'),
    draw: function () { return LN('M 186 300 Q 204 292 220 300', 7, BROWN) + LN('M 292 300 Q 308 292 326 300', 7, BROWN) + EL(EYL, EY, 17, 20, '#fff', 6) + EL(EYR, EY, 17, 20, '#fff', 6) + CI(EYL, EY + 2, 7, BROWN) + CI(EYR, EY + 2, 7, BROWN) + CI(EYL - 2, EY, 2.2, '#fff') + CI(EYR - 2, EY, 2.2, '#fff'); }
  });

  // ---------- 입 (8) ----------
  var MY = 384;
  G.addPart({
    id: 'mouth_original', cat: 'mouth', price: 0, n: N('기본 입(원본)', 'Classic (Original)', '基本の口(オリジナル)', '經典(原版)', 'Miệng gốc (bản gốc)'),
    draw: function () { return LN('M 249 ' + (MY - 6) + ' L 263 ' + (MY + 5), 7, BROWN) + LN('M 263 ' + (MY - 6) + ' L 249 ' + (MY + 5), 7, BROWN); }
  });
  G.addPart({
    id: 'mouth_smile', cat: 'mouth', price: 0, n: N('미소', 'Smile', 'ほほえみ', '微笑', 'Mỉm cười'),
    draw: function () { return LN('M 242 ' + (MY - 2) + ' Q 256 ' + (MY + 11) + ' 270 ' + (MY - 2), 7, BROWN); }
  });
  G.addPart({
    id: 'mouth_open', cat: 'mouth', price: 0, n: N('활짝 웃음', 'Big Smile', 'にこにこ口', '開懷笑', 'Cười toe toét'),
    draw: function () { return '<path d="M 238 ' + (MY - 6) + ' Q 256 ' + (MY + 22) + ' 274 ' + (MY - 6) + ' Z" fill="' + BROWN + '"/><path d="M 248 ' + (MY + 6) + ' Q 256 ' + (MY + 15) + ' 264 ' + (MY + 6) + ' Z" fill="#f08a9b"/>'; }
  });
  G.addPart({
    id: 'mouth_w', cat: 'mouth', price: 30, n: N('고양이 입 ω', 'Kitty Mouth ω', 'ねこ口 ω', '貓貓嘴 ω', 'Miệng mèo ω'),
    draw: function () { return LN('M 240 ' + (MY - 2) + ' Q 248 ' + (MY + 9) + ' 256 ' + (MY) + ' Q 264 ' + (MY + 9) + ' 272 ' + (MY - 2), 7, BROWN); }
  });
  G.addPart({
    id: 'mouth_o', cat: 'mouth', price: 20, n: N('오므린 입', 'Tiny "o" Mouth', '小さな「お」口', '嘟嘟嘴 "o"', 'Miệng tròn "o"'),
    draw: function () { return EL(256, MY + 2, 8, 10, BROWN); }
  });
  G.addPart({
    id: 'mouth_pout', cat: 'mouth', price: 20, n: N('삐진 입', 'Pout', 'むくれ口', '嘟嘴', 'Miệng hờn dỗi'),
    draw: function () { return LN('M 245 ' + (MY + 6) + ' Q 256 ' + (MY - 4) + ' 267 ' + (MY + 6), 7, BROWN); }
  });
  G.addPart({
    id: 'mouth_tongue', cat: 'mouth', price: 30, n: N('혀 내밀기', 'Tongue Out', 'てへぺろ', '吐舌頭', 'Lè lưỡi'),
    draw: function () { return LN('M 242 ' + (MY - 3) + ' Q 256 ' + (MY + 8) + ' 270 ' + (MY - 3), 7, BROWN) + '<path d="M 250 ' + (MY + 3) + ' Q 256 ' + (MY + 18) + ' 262 ' + (MY + 3) + ' Z" fill="#f08a9b" stroke="' + BROWN + '" stroke-width="4" stroke-linejoin="round"/>'; }
  });
  G.addPart({
    id: 'mouth_munch', cat: 'mouth', price: 30, n: N('냠냠', 'Munch Munch', 'もぐもぐ', '嚼嚼', 'Nhai nhóp nhép'),
    draw: function () { return LN('M 240 ' + (MY + 2) + ' q 5 -7 10 0 q 5 7 10 0 q 5 -7 10 0', 7, BROWN) + CI(226, MY + 4, 6, '#ffd3c6', 0, 'opacity=".8"') + CI(286, MY + 4, 6, '#ffd3c6', 0, 'opacity=".8"'); }
  });

  // ---------- 볼터치 (5) ----------
  function blushBase(fill, op) {
    return CI(156, 388, 27, fill, 0, 'opacity="' + (op || 0.95) + '"') + CI(356, 388, 27, fill, 0, 'opacity="' + (op || 0.95) + '"');
  }
  G.addPart({
    id: 'blush_pink', cat: 'blush', price: 0, n: N('핑크 볼터치(원본)', 'Pink Blush (Original)', 'ピンクチーク(オリジナル)', '粉紅腮紅(原版)', 'Má hồng (bản gốc)'),
    draw: function () { return blushBase('#f4c0bd', 0.95); }
  });
  G.addPart({
    id: 'blush_peach', cat: 'blush', price: 0, n: N('복숭아 볼터치', 'Peach Blush', 'ももチーク', '蜜桃腮紅', 'Má đào'),
    draw: function () { return blushBase('#ffc4a3', 0.9) + CI(148, 380, 6, '#fff', 0, 'opacity=".55"') + CI(348, 380, 6, '#fff', 0, 'opacity=".55"'); }
  });
  G.addPart({
    id: 'blush_none', cat: 'blush', price: 0, n: N('볼터치 없음', 'No Blush', 'チークなし', '不塗腮紅', 'Không má hồng'),
    draw: function () { return ''; }
  });
  G.addPart({
    id: 'blush_star', cat: 'blush', price: 30, n: N('별 볼터치', 'Star Blush', '星チーク', '星星腮紅', 'Má ngôi sao'),
    draw: function () { return CI(156, 388, 26, '#f4c0bd', 0, 'opacity=".55"') + CI(356, 388, 26, '#f4c0bd', 0, 'opacity=".55"') + star(146, 388, 9, 4, '#f5a3b8') + star(166, 382, 6, 2.6, '#f5a3b8') + star(346, 388, 9, 4, '#f5a3b8') + star(366, 382, 6, 2.6, '#f5a3b8'); }
  });
  G.addPart({
    id: 'blush_heart', cat: 'blush', price: 30, n: N('하트 볼터치', 'Heart Blush', 'ハートチーク', '愛心腮紅', 'Má trái tim'),
    draw: function () { return CI(156, 388, 26, '#f4c0bd', 0, 'opacity=".6"') + CI(356, 388, 26, '#f4c0bd', 0, 'opacity=".6"') + heartPath(156, 390, 8, '#ee6f8f') + heartPath(356, 390, 8, '#ee6f8f'); }
  });

  // ============================================================
  // 모자/머리장식 (18) — 공용
  // ============================================================
  function bow(cx, cy, s, rot, fill, dark, sw) {
    sw = sw || 7; dark = dark || '#e86f8d';
    return '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + (rot || 0) + ') scale(' + s + ')">' +
      '<path d="M 0 0 C -10 -26 -52 -30 -54 -4 C -54 22 -12 26 0 0 Z" fill="' + fill + '" stroke="' + K + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<path d="M 0 0 C 10 -26 52 -30 54 -4 C 54 22 12 26 0 0 Z" fill="' + fill + '" stroke="' + K + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
      '<path d="M -34 -6 C -30 -12 -22 -10 -18 -2" fill="none" stroke="' + dark + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M 34 -6 C 30 -12 22 -10 18 -2" fill="none" stroke="' + dark + '" stroke-width="5" stroke-linecap="round"/>' +
      '<circle cx="0" cy="0" r="12" fill="' + fill + '" stroke="' + K + '" stroke-width="' + sw + '"/>' +
      '</g>';
  }
  function flower(cx, cy, s, petal, center, rot) {
    var out = '<g transform="translate(' + cx + ' ' + cy + ') rotate(' + (rot || 0) + ') scale(' + s + ')">';
    for (var i = 0; i < 5; i++) {
      var a = i * 72 * Math.PI / 180;
      out += '<ellipse cx="' + (Math.cos(a) * 15).toFixed(1) + '" cy="' + (Math.sin(a) * 15).toFixed(1) + '" rx="12" ry="9" transform="rotate(' + (i * 72) + ' ' + (Math.cos(a) * 15).toFixed(1) + ' ' + (Math.sin(a) * 15).toFixed(1) + ')" fill="' + petal + '" stroke="' + K + '" stroke-width="4.5"/>';
    }
    out += '<circle cx="0" cy="0" r="10" fill="' + center + '" stroke="' + K + '" stroke-width="4.5"/></g>';
    return out;
  }
  function leaf(x, y, rot, s, fill) {
    return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + (18 * (s || 1)) + '" ry="' + (9 * (s || 1)) + '" transform="rotate(' + rot + ' ' + x + ' ' + y + ')" fill="' + (fill || '#7cc56a') + '" stroke="' + K + '" stroke-width="5"/>';
  }

  G.addPart({
    id: 'hat_bow_pink', cat: 'hat', price: 0, n: N('핑크 리본', 'Pink Ribbon', 'ピンクリボン', '粉紅蝴蝶結', 'Nơ hồng'),
    draw: function () { return bow(338, 268, 0.82, 14, '#ff8fa8', '#e0607f', 8); }
  });
  G.addPart({
    id: 'hat_flower', cat: 'hat', price: 0, n: N('꽃 한 송이', 'Little Flower', 'お花', '小花', 'Bông hoa nhỏ'),
    draw: function () { return leaf(150, 262, -35, 0.9) + flower(172, 252, 0.95, '#ffffff', '#ffd35c', 0); }
  });
  G.addPart({
    id: 'hat_straw', cat: 'hat', price: 0, n: N('밀짚모자', 'Straw Hat', '麦わら帽子', '草帽', 'Mũ rơm'),
    draw: function () {
      return EL(256, 252, 152, 34, '#f2d48a', 9) +
        '<path d="M 180 250 C 180 184 332 184 332 250 Z" fill="#f7dfa0" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>' +
        '<path d="M 183 236 C 220 250 292 250 329 236 L 331 252 C 292 266 220 266 181 252 Z" fill="#ff8fa8" stroke="' + K + '" stroke-width="7"/>' +
        bow(300, 240, 0.5, 15, '#ff8fa8', '#e0607f', 8) +
        LN('M 150 252 Q 256 282 362 252', 4, '#d9b25f');
    }
  });
  G.addPart({
    id: 'hat_beret', cat: 'hat', price: 0, n: N('크림 베레모', 'Cream Beret', 'クリームベレー', '奶油貝雷帽', 'Mũ nồi kem'),
    draw: function () {
      return '<g transform="rotate(-9 250 226)"><ellipse cx="250" cy="226" rx="106" ry="56" fill="#f7e3d4" stroke="' + K + '" stroke-width="9"/>' +
        '<path d="M 176 214 C 210 196 290 196 328 214" fill="none" stroke="#e4c8b4" stroke-width="6" stroke-linecap="round"/>' +
        '<path d="M 248 172 L 252 156" stroke="' + K + '" stroke-width="8" stroke-linecap="round"/></g>';
    }
  });
  G.addPart({
    id: 'hat_wreath', cat: 'hat', price: 30, earsFront: true, n: N('꽃 화관', 'Flower Crown', '花かんむり', '花冠', 'Vòng hoa'),
    draw: function () {
      var out = LN('M 146 276 Q 256 196 366 276', 12, '#7cc56a') + LN('M 146 276 Q 256 196 366 276', 3, '#5aa84a');
      var fl = [[154, 262, '#ffd0dc', '#ffd35c'], [186, 236, '#ffffff', '#ffd35c'], [222, 216, '#ffb3c6', '#fff'], [256, 208, '#ffffff', '#ffd35c'], [290, 216, '#ffb3c6', '#fff'], [326, 236, '#ffffff', '#ffd35c'], [358, 262, '#ffd0dc', '#ffd35c']];
      fl.forEach(function (f, i) { out += leaf(f[0] - 14, f[1] + 8, 40, 0.7) + flower(f[0], f[1], 0.62, f[2], f[3], i * 22); });
      return out;
    }
  });
  G.addPart({
    id: 'hat_berry', cat: 'hat', price: 40, n: N('딸기 모자', 'Strawberry Hat', 'いちご帽子', '草莓帽', 'Mũ dâu tây'),
    draw: function () {
      var sd = '';
      [[206, 214], [236, 198], [268, 200], [296, 214], [222, 238], [256, 228], [288, 238], [240, 252], [272, 252]].forEach(function (p) {
        sd += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="3.6" ry="4.6" fill="#ffe38a" transform="rotate(14 ' + p[0] + ' ' + p[1] + ')"/>';
      });
      return '<path d="M 172 244 C 168 168 344 168 340 244 Q 256 272 172 244 Z" fill="#f2556f" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>' + sd +
        '<path d="M 228 186 L 206 164 L 240 172 L 256 152 L 272 172 L 306 164 L 284 186 L 256 196 Z" fill="#5aa84a" stroke="' + K + '" stroke-width="8" stroke-linejoin="round"/>' +
        '<path d="M 256 156 L 260 138" stroke="' + K + '" stroke-width="8" stroke-linecap="round"/>';
    }
  });
  G.addPart({
    id: 'hat_watermelon', cat: 'hat', price: 40, n: N('수박 모자', 'Watermelon Hat', 'スイカ帽子', '西瓜帽', 'Mũ dưa hấu'),
    draw: function () {
      var out = '<path d="M 168 246 C 168 170 344 170 344 246 Q 256 270 168 246 Z" fill="#ea807e" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>';
      [[216, 214], [244, 200], [272, 202], [300, 216], [228, 236], [256, 226], [284, 236], [250, 250], [270, 250]].forEach(function (p) {
        out += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="4.2" ry="6.2" fill="#6b2c2a" transform="rotate(16 ' + p[0] + ' ' + p[1] + ')"/>';
      });
      out += '<path d="M 168 246 Q 256 272 344 246" fill="none" stroke="' + K + '" stroke-width="8" stroke-linecap="round"/>';
      return out;
    }
  });
  G.addPart({
    id: 'hat_crown', cat: 'hat', price: 60, n: N('황금 왕관', 'Golden Crown', '金の王冠', '黃金王冠', 'Vương miện vàng'),
    draw: function () {
      return '<path d="M 196 236 L 188 164 L 222 194 L 256 144 L 290 194 L 324 164 L 316 236 Z" fill="#ffd35c" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>' +
        '<path d="M 196 220 L 316 220" stroke="' + K + '" stroke-width="7"/>' +
        CI(256, 166, 7, '#ff8fa8', 4) + CI(220, 186, 6, '#8ad0ff', 4) + CI(292, 186, 6, '#8ad0ff', 4) + CI(222, 208, 5, '#fff', 0) + CI(256, 208, 6, '#ff8fa8', 0) + CI(290, 208, 5, '#fff', 0) +
        CI(256, 138, 8, '#ffb347', 5) + CI(186, 158, 8, '#ffb347', 5) + CI(326, 158, 8, '#ffb347', 5);
    }
  });
  G.addPart({
    id: 'hat_nightcap', cat: 'hat', price: 30, n: N('별빛 밤모자', 'Starry Nightcap', '星のナイトキャップ', '星星睡帽', 'Mũ ngủ ngôi sao'),
    draw: function () {
      return '<path d="M 170 240 C 175 170 250 140 300 130 C 340 122 366 150 352 178 C 330 160 300 172 300 232 Z" fill="#7a78d1" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>' +
        star(250, 180, 11, 4.6, '#ffe38a') + star(300, 160, 7, 3, '#ffe38a') + star(222, 214, 6, 2.6, '#ffe38a') +
        EL(360, 172, 15, 15, '#ffffff', 7) +
        '<path d="M 170 242 Q 240 268 304 236 L 302 252 Q 240 284 172 256 Z" fill="#ffffff" stroke="' + K + '" stroke-width="7"/>';
    }
  });
  G.addPart({
    id: 'hat_bear', cat: 'hat', price: 80, hidesEars: true, n: N('곰돌이 후드', 'Bear Hood', 'くまフード', '小熊兜帽', 'Mũ mũ tai gấu'),
    draw: function () {
      return '<path d="M 104 300 C 96 200 176 172 256 172 C 336 172 416 200 408 300 C 390 232 330 210 256 210 C 182 210 122 232 104 300 Z" fill="#b9825a" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>' +
        CI(150, 206, 36, '#b9825a', 9) + CI(150, 208, 18, '#e8bfa0') +
        CI(362, 206, 36, '#b9825a', 9) + CI(362, 208, 18, '#e8bfa0') +
        LN('M 104 300 C 96 200 176 172 256 172 C 336 172 416 200 408 300', 9);
    }
  });
  G.addPart({
    id: 'hat_party', cat: 'hat', price: 30, n: N('파티 고깔', 'Party Hat', 'パーティーハット', '派對尖帽', 'Mũ tiệc'),
    draw: function () {
      var id = uid();
      var tri = 'M 256 118 L 214 248 Q 256 262 298 248 Z';
      return '<clipPath id="' + id + '"><path d="' + tri + '"/></clipPath>' +
        '<path d="' + tri + '" fill="#ffd35c"/>' +
        '<g clip-path="url(#' + id + ')"><path d="M 190 270 L 300 150 L 316 166 L 206 286 Z" fill="#ff8fa8"/><path d="M 150 236 L 260 116 L 276 132 L 166 252 Z" fill="#8ad0ff"/></g>' +
        '<path d="' + tri + '" fill="none" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>' +
        CI(256, 112, 16, '#ff8fa8', 8) +
        LN('M 214 248 Q 256 262 298 248', 8);
    }
  });
  G.addPart({
    id: 'hat_sprout', cat: 'hat', price: 20, n: N('새싹 모자', 'Sprout', '新芽', '小嫩芽', 'Mầm non'),
    draw: function () {
      return LN('M 256 222 C 254 208 256 198 260 188', 8, '#5aa84a') +
        '<path d="M 258 196 C 236 196 216 178 216 158 C 242 152 262 168 262 192 Z" fill="#8ed36b" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>' +
        '<path d="M 262 190 C 262 164 284 146 308 144 C 310 170 290 188 266 194 Z" fill="#a8e07f" stroke="' + K + '" stroke-width="7" stroke-linejoin="round"/>';
    }
  });
  G.addPart({
    id: 'hat_sun', cat: 'hat', price: 60, n: N('해바라기', 'Sunflower', 'ひまわり', '向日葵', 'Hoa hướng dương'),
    draw: function () {
      var out = leaf(150, 272, -30, 1.1, '#7cc56a') + leaf(188, 282, 20, 1.0, '#7cc56a');
      for (var i = 0; i < 12; i++) {
        var a = i * 30, rad = a * Math.PI / 180;
        var px = 196 + Math.cos(rad) * 56, py = 216 + Math.sin(rad) * 56;
        out += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="14" ry="9" transform="rotate(' + a + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')" fill="#ffd35c" stroke="' + K + '" stroke-width="5"/>';
      }
      out += CI(196, 216, 34, '#b9825a', 8);
      out += CI(186, 208, 3, '#7a5232') + CI(206, 206, 3, '#7a5232') + CI(196, 222, 3, '#7a5232') + CI(214, 220, 3, '#7a5232') + CI(182, 224, 3, '#7a5232');
      return out;
    }
  });
  G.addPart({
    id: 'hat_clip_cherry', cat: 'hat', price: 20, n: N('체리 머리핀', 'Cherry Clip', 'さくらんぼピン', '櫻桃髮夾', 'Kẹp anh đào'),
    draw: function () {
      return LN('M 296 274 C 306 252 322 236 338 224', 6, '#5aa84a') + LN('M 318 274 C 320 254 330 238 338 224', 6, '#5aa84a') +
        leaf(330, 230, -30, 0.8) +
        CI(294, 280, 17, '#f0455e', 8) + CI(320, 282, 17, '#f0455e', 8) +
        CI(288, 274, 4.5, '#fff', 0, 'opacity=".75"') + CI(314, 276, 4.5, '#fff', 0, 'opacity=".75"');
    }
  });
  G.addPart({
    id: 'hat_cloud', cat: 'hat', price: 50, n: N('구름 모자', 'Cloud Cap', 'くも帽子', '雲朵帽', 'Mũ mây'),
    draw: function () {
      return '<g fill="#ffffff" stroke="' + K + '" stroke-width="9" stroke-linejoin="round">' +
        '<path d="M 186 244 C 168 236 166 210 186 202 C 188 180 216 170 234 184 C 244 160 286 160 296 184 C 318 172 344 182 344 204 C 364 210 366 236 346 244 Q 266 262 186 244 Z"/>' +
        '</g>' + CI(230, 206, 3, '#8ad0ff') + CI(282, 206, 3, '#8ad0ff') +
        LN('M 244 222 Q 256 232 268 222', 6, '#8ad0ff');
    }
  });
  G.addPart({
    id: 'hat_leaf', cat: 'hat', price: 20, n: N('잎사귀 모자', 'Leaf Hat', '木の葉帽子', '葉子帽', 'Mũ lá cây'),
    draw: function () {
      return '<g transform="rotate(-14 256 210)"><path d="M 168 224 C 180 172 330 160 348 216 C 320 252 200 256 168 224 Z" fill="#8ed36b" stroke="' + K + '" stroke-width="9" stroke-linejoin="round"/>' +
        LN('M 180 224 Q 256 206 340 216', 5, '#5aa84a') + LN('M 226 214 L 238 194 M 268 210 L 280 188 M 304 212 L 316 196', 4, '#5aa84a') + '</g>';
    }
  });
  G.addPart({
    id: 'hat_headband', cat: 'hat', price: 30, n: N('리본 머리띠', 'Bow Headband', 'リボンヘアバンド', '蝴蝶結髮帶', 'Băng đô nơ'),
    draw: function () {
      return LN('M 140 292 Q 256 186 372 292', 16, '#ff8fa8') + LN('M 140 292 Q 256 186 372 292', 5, '#e0607f') +
        bow(362, 292, 0.62, 12, '#ff8fa8', '#e0607f', 8);
    }
  });
  G.addPart({
    id: 'hat_halo', cat: 'hat', price: 80, n: N('천사 고리', 'Angel Halo', '天使の輪', '天使光環', 'Vòng thiên thần'),
    draw: function () {
      return EL(256, 142, 54, 15, 'none', 0, 'stroke="#ffd35c" stroke-width="22" opacity=".25"') +
        EL(256, 142, 54, 15, 'none', 0, 'stroke="#ffd35c" stroke-width="11"') +
        EL(256, 142, 54, 15, 'none', 0, 'stroke="#fff6c9" stroke-width="4" opacity=".9"') +
        star(320, 128, 8, 3.4, '#ffd35c') + star(190, 134, 6, 2.6, '#ffd35c');
    }
  });

})();
