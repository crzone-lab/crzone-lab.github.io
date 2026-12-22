/* 과일토끼 꾸미기 가든 — 파츠 코어 (진짜 종이인형 Paper-Doll 레이어 '교체' 아키텍처)
   캐릭터는 종당 딱 1개 — 민무늬 베이스 투명 PNG 3장만 쓴다.
     rabbit_blank.png ← 수박2 원본 (외곽선·머리·몸·손·발 100% 유지, 귀/이마패치/눈/입/볼터치만 제거)
     dog_blank.png    ← 22-01 원본 (망고귀/노란 이마반원/눈/코/입/볼터치만 제거)
     cat_blank.png    ← 같은 굵은 검은 선화·순백 그림체로 제작 (귀·이마무늬·눈/코/입 없음)
   레이어 순서(겹침 금지·전부 선택한 것으로 '교체'):
     accBack → tail → body_blank → forehead_mark → ears(종 고정 과일귀) → bottom → shoes → top → dress
     → blush → eyes → nose_mouth → whiskers → hat → acc → item → custom_uploads
   좌표계: scene 512 x 640 (4:5), 캐릭터 중심 x=256, 접지 y≈594
   귀/이마패치/수염/꼬리는 각 종의 '원본 512 좌표계'로 그리고 <g transform="translate(ox oy) scale(s)">로 얹는다. */
(function () {
  'use strict';
  var G = window.G;
  var K = '#161616', W = '#ffffff', BROWN = '#6b2c2a', BLUSH = '#f4c0bd';
  var _uid = 0;
  function uid() { return 'gd' + (++_uid); }
  function f(n) { return String(Math.round(n * 1000) / 1000); }

  function S(d, fill, sw, extra) { return '<path d="' + d + '" fill="' + fill + '" stroke="' + K + '" stroke-width="' + (sw || 8) + '" stroke-linejoin="round" stroke-linecap="round" ' + (extra || '') + '/>'; }
  function LN(d, sw, stroke, extra) { return '<path d="' + d + '" fill="none" stroke="' + (stroke || K) + '" stroke-width="' + (sw || 8) + '" stroke-linecap="round" stroke-linejoin="round" ' + (extra || '') + '/>'; }
  function EL(cx, cy, rx, ry, fill, sw, extra) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + fill + '" ' + (sw ? 'stroke="' + K + '" stroke-width="' + sw + '" ' : '') + (extra || '') + '/>'; }
  function CI(cx, cy, r, fill, sw, extra) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + fill + '" ' + (sw ? 'stroke="' + K + '" stroke-width="' + sw + '" ' : '') + (extra || '') + '/>'; }

  G.uid = uid; G.S = S; G.LN = LN; G.EL = EL; G.CI = CI;
  G.K = K; G.W = W; G.BROWN = BROWN; G.BLUSH = BLUSH;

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

  // 세 종 모두 열림 — 종당 캐릭터 1개(민무늬 베이스), 귀·이마무늬·수염·꼬리만 종별로 교체
  G.SPECIES = [
    { id: 'rabbit', key: 'sp_rabbit', open: true, glyph: '🐰' },
    { id: 'cat', key: 'sp_cat', open: true, glyph: '🐱' },
    { id: 'dog', key: 'sp_dog', open: true, glyph: '🐶' }
  ];

  // ============================================================
  // 민무늬 베이스 리그 (원본 512 좌표계 + scene 매핑)
  //   scene = (ox + s*origX, oy + s*origY)  /  종 중심 orig x = cx → scene 256
  //   crop = [x0, y0, w, h] (assets/characters/<key>.png 픽셀 크롭 영역, 원본 512 좌표)
  // ============================================================
  var S_OUT = 0.95, OY = 132.3;
  G.BASE = {
    rabbit: {
      key: 'rabbit_blank', s: S_OUT, ox: 256 - S_OUT * 262.04, oy: OY, crop: [95, 117, 333, 372],
      cx: 262.04, cy: 259.23, rx: 160.56, ry: 134.77, earTop: 15,
      eyeY: 207, eyeDx: 70, mouthY: 216, cheekY: 290, cheekDx: 105,
      torsoTop: 392, torsoBot: 456, torsoHalfW: 74,
      handX: 319, handY: 392, footY: 466, footDx: 30, shadowRx: 140,
      // v10 신발 피팅 — rabbit_blank.png 실측: 왼발 bump x 223..253(중심 238.5, 바닥 y 486) · 오른발 bump x 291..315(중심 303, 바닥 474).
      feet: { lx: 238.5, rx: 303, bottomL: 486, bottomR: 474, k: 0.41 }
    },
    dog: {
      key: 'dog_blank', s: S_OUT, ox: 256 - S_OUT * 255.0, oy: OY, crop: [57, 74, 396, 413],
      cx: 255.0, cy: 233.78, rx: 190.78, ry: 152.96, earTop: 122,
      eyeY: 159, eyeDx: 68, mouthY: 181, cheekY: 215, cheekDx: 92,
      torsoTop: 390, torsoBot: 452, torsoHalfW: 84,
      handX: 320, handY: 360, footY: 456, footDx: 40, shadowRx: 150,
      // v10 신발 피팅 — dog_blank.png 실측: 왼발 x 211..246(중심 228.5, 바닥 484) · 오른발 x 299..325(중심 312, 바닥 468).
      feet: { lx: 228.5, rx: 312, bottomL: 484, bottomR: 468, k: 0.45 }
    },
    cat: {
      // 2026-12-22 원본 3장(수박/딸기/아보카도 고양이) 기준 재제작: 가로로 넓고 빵빵한 만두형 머리 + 짧은 몸통
      key: 'cat_blank', s: S_OUT, ox: 256 - S_OUT * 256.0, oy: OY, crop: [83, 124, 346, 372],
      cx: 256.0, cy: 262.0, rx: 166.0, ry: 130.0, earTop: 92,
      eyeY: 224, eyeDx: 72, mouthY: 236, cheekY: 256, cheekDx: 90,
      torsoTop: 388, torsoBot: 458, torsoHalfW: 74,
      handX: 309, handY: 396, footY: 466, footDx: 33, shadowRx: 148,
      // v10 신발 피팅 — cat_blank.png 실측: 왼발 x 224..263(중심 243.5, 바닥 494) · 오른발 x 286..324(중심 305, 바닥 487).
      feet: { lx: 243.5, rx: 305, bottomL: 494, bottomR: 487, k: 0.53 }
    }
  };
  G.CHAR_KEYS = ['rabbit_blank', 'dog_blank', 'cat_blank'];
  G.charData = {};
  G.charSrc = function (key) { return G.charData[key] || ('assets/characters/' + key + '.png'); };
  G.charsLoaded = function () { for (var i = 0; i < G.CHAR_KEYS.length; i++) if (!G.charData[G.CHAR_KEYS[i]]) return false; return true; };
  var charWaiters = [];
  G.onCharsReady = function (fn) { if (G.charsLoaded()) fn(); else charWaiters.push(fn); };
  G.preloadChars = function (fn) {
    if (fn) charWaiters.push(fn);
    if (G.charsLoaded()) { var ws0 = charWaiters.splice(0); ws0.forEach(function (f2) { try { f2(); } catch (e) { } }); return; }
    var keys = G.CHAR_KEYS, left = keys.length;
    keys.forEach(function (key) {
      var url = 'assets/characters/' + key + '.png';
      function finish(data) {
        if (data) G.charData[key] = data;
        if (--left === 0) { var ws = charWaiters.splice(0); ws.forEach(function (f2) { try { f2(); } catch (e) { } }); }
      }
      try {
        fetch(url).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.blob(); }).then(function (blob) {
          var fr = new FileReader();
          fr.onload = function () { finish(String(fr.result)); };
          fr.onerror = function () { finish(null); };
          fr.readAsDataURL(blob);
        }).catch(function () { finish(null); });
      } catch (e) { finish(null); }
    });
  };

  // 원본 512 좌표 → scene 좌표 변환
  G.sx = function (b, x) { return b.ox + b.s * x; };
  G.sy = function (b, y) { return b.oy + b.s * y; };
  G.xfOrig = function (b) { return 'translate(' + f(b.ox) + ' ' + f(b.oy) + ') scale(' + f(b.s) + ')'; };

  // 베이스 리그(scene 좌표)
  G.sceneRig = function (species) {
    var b = G.BASE[species] || G.BASE.rabbit;
    var sx = function (x) { return b.ox + b.s * x; }, sy = function (y) { return b.oy + b.s * y; };
    return {
      species: species, key: b.key, b: b,
      imgX: sx(b.crop[0]), imgY: sy(b.crop[1]), imgW: b.s * b.crop[2], imgH: b.s * b.crop[3],
      headCx: 256, headCy: sy(b.cy), headRx: b.s * b.rx, headRy: b.s * b.ry,
      headTop: sy(b.cy - b.ry),
      eyeY: sy(b.eyeY), eyeDx: b.s * b.eyeDx, mouthY: sy(b.mouthY), cheekY: sy(b.cheekY), cheekDx: b.s * b.cheekDx,
      torsoTop: sy(b.torsoTop), torsoBot: sy(b.torsoBot), torsoHalfW: b.s * b.torsoHalfW,
      handX: sx(b.handX), handY: sy(b.handY), footY: sy(b.footY), footDx: b.s * b.footDx, shadowRx: b.s * b.shadowRx,
      earTop: sy(b.earTop),
      // v10 신발 피팅: 발별 실제 중심·바닥(scene 좌표) + 신발 스케일 k (신발 로컬 216/296, 568 기준)
      feet: (function () {
        var ft = b.feet || { lx: b.cx, rx: b.cx, bottomL: b.footY, bottomR: b.footY, k: 0.45 };
        var k = ft.k, bottomL = sy(ft.bottomL), bottomR = sy(ft.bottomR);
        // 신발 그림의 로컬 최하단 기준 y=600 → 발바닥에 살짝(+1.5) 걸치게 중심 y 역산
        return {
          lx: sx(ft.lx), rx: sx(ft.rx), bottomL: bottomL, bottomR: bottomR, k: k,
          cyL: bottomL + 1.5 - (600 - 568) * k, cyR: bottomR + 1.5 - (600 - 568) * k,
          halfW: 46 * k
        };
      })()
    };
  };

  // ---------- 파츠 → 리그 변환 (구 표준 좌표계 → 새 리그 좌표계) ----------
  G.headAnchor = function (r) {
    var k = r.headRx / 152;
    var anchorY = Math.min(r.headTop, r.eyeY - 18 - 64 * k);
    return { k: k, anchorY: anchorY };
  };
  function xfHead(r) {
    var ha = G.headAnchor(r);
    return 'translate(256 ' + f(ha.anchorY) + ') scale(' + f(ha.k) + ') translate(-256 -222)';
  }
  function xfEyes(r) { return 'translate(256 ' + f(r.eyeY) + ') scale(' + f(r.eyeDx / 52) + ')'; }
  function xfMouth(r) { return 'translate(256 ' + f(r.mouthY) + ') scale(' + f(r.eyeDx / 52) + ')'; }
  function xfBlush(r) { return 'translate(256 ' + f(r.cheekY) + ') scale(' + f(r.cheekDx / 100) + ')'; }
  // ---------- 볼터치 클리핑 — 캐릭터 베이스의 '검은 외곽선 안쪽 흰 영역' 마스크(G.BLUSH_CLIP, 512 원본 좌표계)로 자른다
  //   무대 DOM·포토존 캔버스 내보내기·표준 포토존(720×1026)·파츠 썸네일 모두 이 헬퍼 하나를 쓴다 → 어디서나 동일하게 클리핑
  function blushClipId(sp) { return 'blushclip-' + sp; }
  G.blushMarkup = function (rig, inner) {
    var sp = rig.species, d = (G.BLUSH_CLIP || {})[sp];
    if (!d) return '<g class="l-blush" transform="' + xfBlush(rig) + '">' + inner + '</g>';
    var id = blushClipId(sp);
    return '<defs><clipPath id="' + id + '"><path d="' + d + '" transform="' + G.xfOrig(rig.b) + '"/></clipPath></defs>' +
      '<g class="l-blush-clip" clip-path="url(#' + id + ')"><g class="l-blush" transform="' + xfBlush(rig) + '">' + inner + '</g></g>';
  };
  function xfTorso(r) { return 'translate(256 ' + f(r.torsoTop) + ') scale(' + f(r.torsoHalfW / 78) + ' ' + f((r.torsoBot - r.torsoTop) / 114) + ') translate(-256 -442)'; }
  // v10 신발 피팅 — 3종 캐릭터의 실제 두 발(위치·바닥 높이·크기가 종마다 다름: 토끼 왼발 238.5/486·오른발 303/474, 고양이 243.5/494·305/487, 강아지 228.5/484·312/468)에
  //   신발 한 켤레를 각각 맞춰 그린다. parts-clothes/parts-more 의 both(fn) 가 G._feetRig 를 보고 좌/우 발을 각자의 변환으로 감싼다.
  function xfFeet(r) {
    // (레거시 단일 변환) 좌우 발 중간 지점 기준 — 실제 렌더는 G.shoesMarkup() 이 발별 변환을 적용한다.
    var ft = r.feet || { lx: 256 - r.footDx, rx: 256 + r.footDx, cyL: r.footY, cyR: r.footY, k: r.footDx / 40 };
    var mx = (ft.lx + ft.rx) / 2, my = (ft.cyL + ft.cyR) / 2;
    return 'translate(' + f(mx) + ' ' + f(my) + ') scale(' + f(ft.k) + ') translate(-256 -568)';
  }
  // 신발 파츠 드로잉을 현재 발 리그(G._feetRig) 기준으로 감싼다 — 렌더·썸네일 공용
  G.shoesMarkup = function (part, outfit, rig, cls) {
    if (!part || !part.draw) return '';
    var prev = G._feetRig;
    G._feetRig = rig;
    var raw;
    try { raw = part.draw(outfit, rig.species); } finally { G._feetRig = prev; }
    return '<g class="' + (cls || 'l-shoes') + '">' + raw + '</g>';
  };
  function xfHand(r) { var k = 0.95; return 'translate(' + f(r.handX + 16 * k) + ' ' + f(r.handY - 26 * k) + ') scale(' + f(k) + ') translate(-374 -490)'; }
  function xfAcc(p, r) {
    if (/glasses/.test(p.id)) return xfEyes(r);
    if (/headphone/.test(p.id)) return xfHead(r);
    return xfTorso(r);
  }
  G.xfHead = xfHead; G.xfEyes = xfEyes; G.xfMouth = xfMouth; G.xfBlush = xfBlush; G.xfTorso = xfTorso; G.xfFeet = xfFeet; G.xfHand = xfHand; G.xfAcc = xfAcc;

  // 민무늬 베이스 이미지 마크업 (씬 좌표계)
  G.charImage = function (rig) {
    return '<image class="char-png" href="' + G.charSrc(rig.key) + '" x="' + f(rig.imgX) + '" y="' + f(rig.imgY) + '" width="' + f(rig.imgW) + '" height="' + f(rig.imgH) + '" preserveAspectRatio="none"/>';
  };

  // 앞으로 모은 두 손(민무늬 베이스의 손 루프) 위치 — 원본 512 좌표계 [cx, cy, rx, ry, rot]
  // 옷(상의·원피스)을 그린 뒤 이 영역만 베이스에서 다시 잘라 얹어 '손이 옷 앞쪽으로 올라온' 것처럼 보이게 한다.
  G.PAWS = {
    rabbit: [[206.3, 403.5, 27.5, 22.5, 127.6], [318.8, 390.9, 27.5, 22.5, 52.3]],
    dog: [[180.6, 360.9, 33.5, 27.0, 127.0], [319.6, 356.2, 33.5, 27.0, 52.8]],
    cat: [[204.0, 402.0, 27.0, 22.0, 127.6], [309.0, 396.0, 27.0, 22.0, 52.4]]
  };
  function pawsOverlay(rig) {
    var pws = G.PAWS[rig.species];
    if (!pws) return '';
    var cid = uid(), b = rig.b;
    var clips = '<clipPath id="' + cid + '">' + pws.map(function (p) {
      return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="' + p[2] + '" ry="' + p[3] + '" transform="rotate(' + p[4] + ' ' + p[0] + ' ' + p[1] + ')"/>';
    }).join('') + '</clipPath>';
    return '<g class="l-hands" transform="' + G.xfOrig(b) + '">' + clips + '<g clip-path="url(#' + cid + ')">' +
      '<image href="' + G.charSrc(rig.key) + '" x="' + b.crop[0] + '" y="' + b.crop[1] + '" width="' + b.crop[2] + '" height="' + b.crop[3] + '" preserveAspectRatio="none"/></g></g>';
  }

  // ---------- 기본 아웃핏 (종당 1종 — 민무늬 베이스 + 기본 귀/이마무늬/눈/코입/볼) ----------
  //  귀 탭은 종 고정 귀 모양 × 과일 무늬 60종. 타 동물 귀(동물귀)는 제거되어 outfit.aears 를 쓰지 않는다.
  G.DEFAULT_OUTFIT = {
    rabbit: { ears: 'ears_r_watermelon', eyes: 'eye_r_happy', mouth: 'mouth_r_w', blush: 'blush_r_pink', hat: null, top: null, bottom: null, dress: null, shoes: null, acc: null, item: null },
    cat: { ears: 'ears_c_watermelon', eyes: 'eye_c_round', mouth: 'mouth_c_w', blush: 'blush_c_pink', hat: null, top: null, bottom: null, dress: null, shoes: null, acc: null, item: null },
    dog: { ears: 'ears_d_mango', eyes: 'eye_d_happy', mouth: 'mouth_d_nose', blush: 'blush_d_pink', hat: null, top: null, bottom: null, dress: null, shoes: null, acc: null, item: null }
  };

  // ---------- 최종 캐릭터 렌더 (레이어 순서 고정 — 모든 레이어는 교체) ----------
  G.renderCharacter = function (outfit, species) {
    outfit = outfit || {};
    species = (G.BASE[species]) ? species : 'rabbit';
    var rig = G.sceneRig(species), b = rig.b;
    function get(id) { return (id && G.PARTS[id]) ? G.PARTS[id] : null; }
    var earsPart = get(outfit.ears), eyes = get(outfit.eyes), mouth = get(outfit.mouth), blush = get(outfit.blush);
    var hat = get(outfit.hat), top = get(outfit.top), bottom = get(outfit.bottom), dress = get(outfit.dress);
    var shoes = get(outfit.shoes), acc = get(outfit.acc), item = get(outfit.item);
    // 종 고정 과일귀 — 선택한 과일 테마(60종)로 귀 안쪽 무늬·이마 패치만 교체한다 (귀 모양은 종별 고정)
    var themeId = (earsPart && earsPart.theme) ? earsPart.theme : null;
    var theme = themeId && G.fruitTheme ? G.fruitTheme(themeId) : null;

    var s = '';
    // 0. 바닥 그림자
    s += '<ellipse class="char-shadow" cx="256" cy="597" rx="' + f(rig.shadowRx) + '" ry="13" fill="#5b3a3a" opacity=".15"/>';
    // 1. 뒤 액세서리 (날개·망토·배낭)
    if (acc && acc.back) s += '<g class="l-acc-back" transform="' + xfTorso(rig) + '">' + acc.drawBack(outfit, species) + '</g>';
    // 2. 꼬리 (고양이 — 바디 뒤 레이어, 정면 꼬리 없음)
    if (species === 'cat' && G.catTailSVG) s += '<g class="l-tail" transform="' + G.xfOrig(b) + '">' + G.catTailSVG() + '</g>';
    // 3. 민무늬 베이스 (종당 1개)
    s += '<g class="l-body-blank">' + G.charImage(rig) + '</g>';
    if (theme) {
      // 4. 이마 무늬 (반달 패치/꼭지 — 과일 테마에 따라 교체)
      s += '<g class="l-forehead" transform="' + G.xfOrig(b) + '">' + G.foreheadMarkSVG(species, theme) + '</g>';
      // 5. 종 고정 과일귀 (귀 안쪽 과일 무늬만 교체) — 바깥 래퍼(.l-ears-sway)가 귀 밑동(bbox 하단 중앙)을 축으로 살랑거린다
      s += '<g class="l-ears-sway"><g class="l-ears" transform="' + G.xfOrig(b) + '">' + G.fruitEarsSVG(species, theme) + '</g></g>';
    }
    // 7. 옷: 하의 → 신발 → 상의 → 원피스
    if (bottom) s += '<g class="l-bottom" transform="' + xfTorso(rig) + '">' + bottom.draw(outfit, species) + '</g>';
    if (shoes) s += G.shoesMarkup(shoes, outfit, rig, 'l-shoes');
    if (top) s += '<g class="l-top" transform="' + xfTorso(rig) + '">' + top.draw(outfit, species) + '</g>';
    if (dress) s += '<g class="l-dress" transform="' + xfTorso(rig) + '">' + dress.draw(outfit, species) + '</g>';
    // 7-b. 앞으로 모은 두 손을 옷 위로 (손이 옷 앞쪽에 귀엽게 올라온 밀착 실루엣) — 상의·원피스·하의가 있을 때만
    if (top || dress || bottom) s += pawsOverlay(rig);
    // 8. 얼굴: 볼터치 → 눈 → 코·입 (민무늬 베이스 위에 그리므로 이중 눈/입 0건)
    if (blush) s += G.blushMarkup(rig, blush.draw(outfit, species));
    if (eyes) s += '<g class="l-eyes" transform="' + xfEyes(rig) + '">' + eyes.draw(outfit, species) + '</g>';
    if (mouth) s += '<g class="l-mouth" transform="' + xfMouth(rig) + '">' + mouth.draw(outfit, species) + '</g>';
    // 9. 수염 (고양이)
    if (species === 'cat' && G.whiskersSVG) s += '<g class="l-whiskers" transform="' + G.xfOrig(b) + '">' + G.whiskersSVG() + '</g>';
    // 10. 모자/머리장식 → 앞 액세서리 → 손소품
    if (hat) s += '<g class="l-hat" transform="' + xfHead(rig) + '">' + hat.draw(outfit, species) + '</g>';
    if (acc && !acc.back) s += '<g class="l-acc" transform="' + xfAcc(acc, rig) + '">' + acc.draw(outfit, species) + '</g>';
    if (item) s += '<g class="l-item" transform="' + xfHand(rig) + '">' + item.draw(outfit, species) + '</g>';
    return s;
  };

  function N(ko, en, ja, zh, vi) { return { ko: ko, en: en, ja: ja, zh: zh, vi: vi }; }
  G.N = N;

  // ============================================================
  // 얼굴 파츠 — 로컬 좌표계 (교체 전용, 민무늬 베이스 위에 그린다)
  //   eyes : 눈 중심 (±52, 0)     → xfEyes : translate(256, eyeY) scale(eyeDx/52)
  //   mouth: 코·입 중심 (0, 0)     → xfMouth: translate(256, mouthY) scale(eyeDx/52)
  //   blush: 볼 중심 (±100, 0)     → xfBlush: translate(256, cheekY) scale(cheekDx/100)
  // ============================================================
  function brows(y1, y2, soft) {
    if (soft) return LN('M -70 ' + (y1 + 6) + ' Q -52 ' + (y1 - 4) + ' -34 ' + (y1 + 3), 7, BROWN) + LN('M 34 ' + (y1 + 3) + ' Q 52 ' + (y1 - 4) + ' 70 ' + (y1 + 6), 7, BROWN);
    return LN('M -70 ' + y1 + ' L -36 ' + y2, 8, BROWN) + LN('M 70 ' + y1 + ' L 36 ' + y2, 8, BROWN);
  }
  function dEye(cx, cy, r, fill) { return '<path d="M ' + (cx - r) + ' ' + cy + ' H ' + (cx + r) + ' A ' + r + ' ' + r + ' 0 0 1 ' + (cx - r) + ' ' + cy + ' Z" fill="' + (fill || BROWN) + '"/>'; }
  function roundEye(cx, cy, r, fill) { return CI(cx, cy, r, fill || BROWN) + CI(cx - r * 0.32, cy - r * 0.34, r * 0.3, '#ffffff') + CI(cx + r * 0.22, cy + r * 0.26, r * 0.14, '#ffffff', 0, 'opacity=".75"'); }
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
  function both(fn) { return fn(-100) + fn(100); }

  // ---------- 눈 (기본 + 교체 세트) ----------
  // 과일토끼 기본: 원본 수박2의 갈색 >< 웃는 눈
  G.addPart({
    id: 'eye_r_happy', cat: 'eyes', sp: 'rabbit', price: 0, n: N('과일토끼 기본 눈 ><', 'Rabbit Happy Eyes ><', 'うさぎの >< 目', '兔兔笑眼 ><', 'Mắt thỏ gốc ><'),
    draw: function () { return LN('M -80 -12 L -50 1 L -78 14', 9.5, '#602020') + LN('M 80 -12 L 50 1 L 78 14', 9.5, '#602020'); }
  });
  // 과일강아지 기본: 원본 22-01의 >< 웃는 눈 (가로로 더 길고 납작)
  G.addPart({
    id: 'eye_d_happy', cat: 'eyes', sp: 'dog', price: 0, n: N('강아지 기본 눈 ><', 'Puppy Happy Eyes ><', 'わんこの >< 目', '狗狗笑眼 ><', 'Mắt cún gốc ><'),
    draw: function () { return LN('M -76 -13 L -46 -2 L -74 12', 9, '#5e3410') + LN('M 76 -13 L 46 -2 L 74 12', 9, '#5e3410'); }
  });
  // 과일고양이 기본: 하이라이트 없는 깔끔한 단색 짙은 갈색(#4b1f16) 둥근 점 눈 (원본 레퍼런스 그대로)
  G.addPart({
    id: 'eye_c_round', cat: 'eyes', sp: 'cat', price: 0, n: N('고양이 점 눈', 'Kitty Dot Eyes', 'ねこの点目', '貓咪點點眼', 'Mắt chấm mèo'),
    draw: function () { return CI(-52, 0, 15.5, '#4b1f16') + CI(52, 0, 15.5, '#4b1f16'); }
  });
  // 공용 눈 (모든 종 교체 가능)
  G.addPart({
    id: 'eye_original', cat: 'eyes', price: 0, n: N('기본 동그란 눈', 'Classic Round Eyes', '基本の目', '經典圓眼', 'Mắt cơ bản'),
    draw: function () { return brows(-34, -22) + dEye(-52, -4, 19) + dEye(52, -4, 19); }
  });
  G.addPart({
    id: 'eye_happy', cat: 'eyes', price: 0, n: N('웃는 눈', 'Happy Eyes', 'にっこり目', '笑眼', 'Mắt cười'),
    draw: function () { return LN('M -74 6 Q -52 -14 -30 6', 8, BROWN) + LN('M 30 6 Q 52 -14 74 6', 8, BROWN); }
  });
  G.addPart({
    id: 'eye_sparkle', cat: 'eyes', price: 0, n: N('반짝반짝 눈', 'Sparkle Eyes', 'きらきら目', '閃亮眼', 'Mắt long lanh'),
    draw: function () { return brows(-40, -34, true) + roundEye(-52, 0, 19) + roundEye(52, 0, 19) + star(76, -22, 9, 3.6, '#ffd35c') + star(-78, 16, 6, 2.4, '#ffd35c'); }
  });
  G.addPart({
    id: 'eye_round', cat: 'eyes', price: 30, n: N('동그란 눈', 'Round Eyes', 'まんまる目', '圓圓眼', 'Mắt tròn'),
    draw: function () { return brows(-38, -36, true) + roundEye(-52, 2, 16) + roundEye(52, 2, 16) + LN('M -72 -18 L -78 -26', 6, BROWN) + LN('M 72 -18 L 78 -26', 6, BROWN); }
  });
  G.addPart({
    id: 'eye_heart', cat: 'eyes', price: 50, n: N('하트 눈', 'Heart Eyes', 'ハート目', '愛心眼', 'Mắt trái tim'),
    draw: function () { return brows(-40, -38, true) + heartPath(-52, 2, 17, '#e8567a') + heartPath(52, 2, 17, '#e8567a') + CI(-58, -4, 3.4, '#fff', 0, 'opacity=".85"') + CI(46, -4, 3.4, '#fff', 0, 'opacity=".85"'); }
  });
  G.addPart({
    id: 'eye_sleepy', cat: 'eyes', price: 30, n: N('졸린 눈', 'Sleepy Eyes', 'ねむねむ目', '想睡眼', 'Mắt buồn ngủ'),
    draw: function () { return brows(-36, -30) + LN('M -74 -2 Q -52 12 -32 -2', 8, BROWN) + LN('M 32 -2 Q 52 12 72 -2', 8, BROWN) + LN('M -76 4 L -84 6', 6, BROWN) + LN('M 76 4 L 84 6', 6, BROWN) + '<text x="86" y="-42" font-size="24" font-weight="900" fill="#8a7fd0" font-family="sans-serif">z</text>'; }
  });
  G.addPart({
    id: 'eye_wink', cat: 'eyes', price: 30, n: N('윙크 눈', 'Wink Eyes', 'ウインク目', '眨眼', 'Mắt nháy'),
    draw: function () { return dEye(-52, -4, 19) + LN('M 30 4 Q 52 -14 74 4', 8, BROWN) + star(78, -26, 10, 4, '#ffd35c'); }
  });
  G.addPart({
    id: 'eye_star', cat: 'eyes', price: 50, n: N('별 눈', 'Star Eyes', '星の目', '星星眼', 'Mắt ngôi sao'),
    draw: function () { return brows(-40, -38, true) + star(-52, 0, 19, 8, '#ffc93c', 5) + star(52, 0, 19, 8, '#ffc93c', 5) + CI(-56, -4, 3, '#fff', 0, 'opacity=".8"') + CI(48, -4, 3, '#fff', 0, 'opacity=".8"'); }
  });
  G.addPart({
    id: 'eye_teary', cat: 'eyes', price: 40, n: N('물방울 눈', 'Teary Eyes', 'うるうる目', '水汪汪眼', 'Mắt long lanh lệ'),
    draw: function () { return brows(-42, -36, true) + roundEye(-52, 0, 19) + roundEye(52, 0, 19) + CI(-46, 6, 4.2, '#fff', 0, 'opacity=".9"') + '<path d="M -78 14 Q -84 26 -76 28 Q -68 26 -78 14 Z" fill="#9fd8ff" stroke="' + K + '" stroke-width="4"/>'; }
  });
  G.addPart({
    id: 'eye_wow', cat: 'eyes', price: 30, n: N('놀란 눈', 'Wow Eyes', 'びっくり目', '驚訝眼', 'Mắt ngạc nhiên'),
    draw: function () { return LN('M -70 -40 Q -52 -48 -36 -40', 7, BROWN) + LN('M 36 -40 Q 52 -48 70 -40', 7, BROWN) + EL(-52, 0, 17, 20, '#fff', 6) + EL(52, 0, 17, 20, '#fff', 6) + CI(-52, 2, 7, BROWN) + CI(52, 2, 7, BROWN) + CI(-54, 0, 2.2, '#fff') + CI(50, 0, 2.2, '#fff'); }
  });

  // ---------- 코·입 (기본 + 교체 세트) ----------
  // 과일토끼 기본: 원본 수박2의 갈색 w 입
  G.addPart({
    id: 'mouth_r_w', cat: 'mouth', sp: 'rabbit', price: 0, n: N('과일토끼 기본 입 w', 'Rabbit w Mouth', 'うさぎの w 口', '兔兔 w 嘴', 'Miệng thỏ w'),
    draw: function () { return LN('M -16 -3 C -14 5 -6 6 -2 0 C 0 -3 1 -5 2 -5 C 3 -5 4 -3 6 0 C 10 6 18 5 20 -3', 6.5, '#602020'); }
  });
  // 과일강아지 기본: 원본 22-01의 갈색 큰 코 + 세로선 + w 입
  G.addPart({
    id: 'mouth_d_nose', cat: 'mouth', sp: 'dog', price: 0, n: N('강아지 기본 코·입', 'Puppy Nose & Mouth', 'わんこの鼻と口', '狗狗鼻與嘴', 'Mũi và miệng cún'),
    draw: function () {
      return '<ellipse cx="0" cy="-4" rx="23" ry="18" fill="#613601" stroke="#613601" stroke-width="2"/>' +
        LN('M 0 14 L 0 26', 7, '#613601') + LN('M -14 33 Q 0 26 14 33', 7, '#613601');
    }
  });
  // 과일고양이 기본: 코 세로선 없는 작고 둥근 w 입 (가운데 미세한 점/역삼각만) — 원본 레퍼런스 그대로
  G.addPart({
    id: 'mouth_c_w', cat: 'mouth', sp: 'cat', price: 0, n: N('고양이 w 입', 'Kitty w Mouth', 'ねこの w 口', '貓咪 w 嘴', 'Miệng mèo w'),
    draw: function () {
      return '<path d="M -6.5 -9.5 Q 0 -15 6.5 -9.5 Q 2.5 -5.5 0 -5.5 Q -2.5 -5.5 -6.5 -9.5 Z" fill="#5a2a1e"/>' +
        LN('M -16.5 0 Q -8.5 12 0 2.5 Q 8.5 12 16.5 0', 6.4, '#5a2a1e');
    }
  });
  // 공용 입
  G.addPart({
    id: 'mouth_smile', cat: 'mouth', price: 0, n: N('미소', 'Smile', 'ほほえみ', '微笑', 'Mỉm cười'),
    draw: function () { return LN('M -14 -2 Q 0 11 14 -2', 7, BROWN); }
  });
  G.addPart({
    id: 'mouth_open', cat: 'mouth', price: 0, n: N('활짝 웃음', 'Big Smile', 'にこにこ口', '開懷笑', 'Cười toe toét'),
    draw: function () { return '<path d="M -18 -6 Q 0 22 18 -6 Z" fill="' + BROWN + '"/><path d="M -8 6 Q 0 15 8 6 Z" fill="#f08a9b"/>'; }
  });
  G.addPart({
    id: 'mouth_w', cat: 'mouth', price: 30, n: N('고양이 입 ω', 'Kitty Mouth ω', 'ねこ口 ω', '貓貓嘴 ω', 'Miệng mèo ω'),
    draw: function () { return LN('M -16 -2 Q -8 9 0 0 Q 8 9 16 -2', 7, BROWN); }
  });
  G.addPart({
    id: 'mouth_x', cat: 'mouth', price: 0, n: N('× 입', 'X Mouth', '× の口', '× 嘴', 'Miệng ×'),
    draw: function () { return LN('M -7 -6 L 7 5', 7, BROWN) + LN('M 7 -6 L -7 5', 7, BROWN); }
  });
  G.addPart({
    id: 'mouth_o', cat: 'mouth', price: 20, n: N('오므린 입', 'Tiny "o" Mouth', '小さな「お」口', '嘟嘟嘴 "o"', 'Miệng tròn "o"'),
    draw: function () { return EL(0, 2, 8, 10, BROWN); }
  });
  G.addPart({
    id: 'mouth_pout', cat: 'mouth', price: 20, n: N('삐진 입', 'Pout', 'むくれ口', '嘟嘴', 'Miệng hờn dỗi'),
    draw: function () { return LN('M -11 6 Q 0 -4 11 6', 7, BROWN); }
  });
  G.addPart({
    id: 'mouth_tongue', cat: 'mouth', price: 30, n: N('혀 내밀기', 'Tongue Out', 'てへぺろ', '吐舌頭', 'Lè lưỡi'),
    draw: function () { return LN('M -14 -3 Q 0 8 14 -3', 7, BROWN) + '<path d="M -6 3 Q 0 18 6 3 Z" fill="#f08a9b" stroke="' + BROWN + '" stroke-width="4" stroke-linejoin="round"/>'; }
  });
  G.addPart({
    id: 'mouth_munch', cat: 'mouth', price: 30, n: N('냠냠', 'Munch Munch', 'もぐもぐ', '嚼嚼', 'Nhai nhóp nhép'),
    draw: function () { return LN('M -16 2 q 5 -7 10 0 q 5 7 10 0 q 5 -7 10 0', 7, BROWN) + CI(-30, 4, 6, '#ffd3c6', 0, 'opacity=".8"') + CI(30, 4, 6, '#ffd3c6', 0, 'opacity=".8"'); }
  });
  // 강아지 코·입 변주 (큰 갈색 코 유지)
  function dogNose() { return '<ellipse cx="0" cy="-4" rx="23" ry="18" fill="#613601" stroke="#613601" stroke-width="2"/>'; }
  G.addPart({
    id: 'mouth_d_smile', cat: 'mouth', sp: 'dog', price: 20, n: N('강아지 미소', 'Puppy Smile', 'わんこのスマイル', '狗狗微笑', 'Cún mỉm cười'),
    draw: function () { return dogNose() + LN('M 0 13 L 0 21', 6, '#4a2c1c') + LN('M -20 31 Q 0 47 20 31', 6, '#4a2c1c'); }
  });
  G.addPart({
    id: 'mouth_d_tongue', cat: 'mouth', sp: 'dog', price: 30, n: N('강아지 혀 내밀기', 'Puppy Tongue Out', 'わんこのてへぺろ', '狗狗吐舌頭', 'Cún lè lưỡi'),
    draw: function () { return dogNose() + LN('M 0 13 L 0 25', 7, '#613601') + LN('M -14 32 Q 0 25 14 32', 7, '#613601') + '<path d="M -8 32 Q 0 52 8 32 Z" fill="#f08a9b" stroke="' + K + '" stroke-width="5" stroke-linejoin="round"/>'; }
  });
  G.addPart({
    id: 'mouth_d_w', cat: 'mouth', sp: 'dog', price: 30, n: N('강아지 w 입', 'Puppy w Mouth', 'わんこの w 口', '狗狗 w 嘴', 'Miệng cún chữ w'),
    draw: function () { return dogNose() + LN('M 0 13 L 0 22', 6, '#4a2c1c') + LN('M -18 26 Q -9 38 0 30 Q 9 38 18 26', 6, '#4a2c1c'); }
  });

  // ---------- 볼터치 (기본 + 교체 세트 + 색상 변경) ----------
  // 사용자가 고른 볼터치 색(outfit.blushColor)이 있으면 모든 볼터치 파츠의 기본 볼 색을 그 색으로 덮어쓴다.
  function blushCol(outfit, def) { return (outfit && typeof outfit.blushColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(outfit.blushColor)) ? outfit.blushColor : def; }
  G.blushCol = blushCol;
  G.BLUSH_COLORS = [
    { key: 'pink', hex: '#f7bdbb' }, { key: 'peach', hex: '#ffc4a3' }, { key: 'coral', hex: '#ff9a8b' }, { key: 'berry', hex: '#f26d7d' },
    { key: 'lavender', hex: '#cdb8f0' }, { key: 'sky', hex: '#a9d5f5' }, { key: 'mint', hex: '#a8e6cf' }, { key: 'lemon', hex: '#ffe98a' },
    { key: 'apricot', hex: '#ffd3b0' }, { key: 'green', hex: '#c7e889' }
  ];
  function blushBase(fill, op, rx, ry) {
    rx = rx || 27; ry = ry || 27;
    return CI(-100, 0, rx, fill, 0, 'opacity="' + (op || 0.95) + '"') + CI(100, 0, rx, fill, 0, 'opacity="' + (op || 0.95) + '"');
  }
  // 과일토끼 기본: 원본 수박2 실측 그대로 — 양 볼 원(왼 cx 133.89, cy 289.85, r 72.42 / 오른 cx 388.56, cy 300.21, r 72.35, 색 #f7bdbb)을
  //   블러시 로컬 좌표(볼 중심 ±100, y0=원본 y290)로 변환: 왼 (-122.06, 0) r 68.98 · 오른 (120.47, 9.68) r 68.91. 바깥쪽은 G.blushMarkup 클립이 외곽선 안쪽으로 자른다.
  G.addPart({
    id: 'blush_r_pink', cat: 'blush', sp: 'rabbit', price: 0, n: N('과일토끼 핑크 볼', 'Rabbit Pink Cheeks', 'うさぎのピンクほっぺ', '兔兔粉紅腮紅', 'Má thỏ hồng'),
    draw: function (o) { var c = blushCol(o, '#f7bdbb'); return CI(-122.06, 0, 68.98, c) + CI(120.47, 9.68, 68.91, c); }
  });
  // 과일강아지 기본: 원본 22-01의 연핑크 볼
  G.addPart({
    id: 'blush_d_pink', cat: 'blush', sp: 'dog', price: 0, n: N('강아지 핑크 볼', 'Puppy Pink Cheeks', 'わんこのピンクほっぺ', '狗狗粉紅腮紅', 'Má cún hồng'),
    draw: function (o) { var c = blushCol(o, '#fbd9d3'); return EL(-100, 0, 26, 26, c, 0, 'opacity=".95"') + EL(100, 0, 26, 26, c, 0, 'opacity=".95"'); }
  });
  // 과일고양이 기본: 눈 바깥 아래쪽의 크고 둥근 연핑크 타원 볼 (원본 레퍼런스 그대로)
  G.addPart({
    id: 'blush_c_pink', cat: 'blush', sp: 'cat', price: 0, n: N('고양이 핑크 볼', 'Kitty Pink Cheeks', 'ねこのピンクほっぺ', '貓咪粉紅腮紅', 'Má mèo hồng'),
    draw: function (o) { var c = blushCol(o, '#f7c3c9'); return EL(-100, 0, 31, 26, c, 0, 'opacity=".95"') + EL(100, 0, 31, 26, c, 0, 'opacity=".95"'); }
  });
  G.addPart({
    id: 'blush_pink', cat: 'blush', price: 0, n: N('핑크 볼터치', 'Pink Blush', 'ピンクチーク', '粉紅腮紅', 'Má hồng'),
    draw: function (o) { return blushBase(blushCol(o, '#f4c0bd'), 0.95); }
  });
  G.addPart({
    id: 'blush_peach', cat: 'blush', price: 0, n: N('복숭아 볼터치', 'Peach Blush', 'ももチーク', '蜜桃腮紅', 'Má đào'),
    draw: function (o) { return blushBase(blushCol(o, '#ffc4a3'), 0.9) + CI(-104, -6, 6, '#fff', 0, 'opacity=".55"') + CI(96, -6, 6, '#fff', 0, 'opacity=".55"'); }
  });
  G.addPart({
    id: 'blush_none', cat: 'blush', price: 0, n: N('없음 (✕ 빼기)', 'None (✕ Remove)', 'なし (✕ 消す)', '無 (✕ 移除)', 'Không (✕ bỏ)'),
    draw: function () { return ''; }
  });
  G.addPart({
    id: 'blush_star', cat: 'blush', price: 30, n: N('별 볼터치', 'Star Blush', '星チーク', '星星腮紅', 'Má ngôi sao'),
    draw: function (o) { var c = blushCol(o, '#f4c0bd'); return CI(-100, 0, 26, c, 0, 'opacity=".55"') + CI(100, 0, 26, c, 0, 'opacity=".55"') + star(-106, 0, 9, 4, '#f5a3b8') + star(-90, -6, 6, 2.6, '#f5a3b8') + star(94, 0, 9, 4, '#f5a3b8') + star(110, -6, 6, 2.6, '#f5a3b8'); }
  });
  G.addPart({
    id: 'blush_heart', cat: 'blush', price: 30, n: N('하트 볼터치', 'Heart Blush', 'ハートチーク', '愛心腮紅', 'Má trái tim'),
    draw: function (o) { var c = blushCol(o, '#f4c0bd'); return CI(-100, 0, 26, c, 0, 'opacity=".6"') + CI(100, 0, 26, c, 0, 'opacity=".6"') + heartPath(-100, 2, 8, '#ee6f8f') + heartPath(100, 2, 8, '#ee6f8f'); }
  });

  // ============================================================
  // 모자/머리장식 (공용 — 구 좌표계, xfHead 로 머리 위에 얹는다)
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
  G.bow = bow; G.flower = flower; G.leaf = leaf;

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
      fl.forEach(function (f2, i) { out += leaf(f2[0] - 14, f2[1] + 8, 40, 0.7) + flower(f2[0], f2[1], 0.62, f2[2], f2[3], i * 22); });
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
