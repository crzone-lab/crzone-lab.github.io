/* 과일토끼 꾸미기 가든 — 파츠 코어 (실제 원본 PNG 캐릭터 + 리그 + 파츠)
   캐릭터 본체는 AI/SVG로 다시 그리지 않는다. 사용자가 준 실제 원본 이미지 픽셀 그대로(배경만 제거한 투명 PNG)를 쓴다.
   - 과일토끼(수박): attachments/2026-12-22/수박2-*.jpg 정면 → assets/characters/rabbit_watermelon.png (Flood-Fill)
   - 과일토끼 변주: fruitrabbit-sky-angel/assets/rabbits/*.webp 승인 투명 PNG → assets/characters/rabbit_*.png
   - 과일강아지: attachments/2026-12-22/22-01~04 (망고·두리안·수박·자몽) → dog_*.png (Flood-Fill)
   - 과일고양이: attachments/2026-12-22/봉제 시트 3장(수박·딸기·아보카도) → cat_*.png (rembg cutout)
   좌표계: scene 512 x 640 (4:5), 캐릭터 중심 x=256, 접지 y≈594
   레이어 구조: shadow → accBack → aearsBack → [실제 원본 PNG] → aearsFront → bottom → shoes → top → dress
              → face overlay(선택) → hat → acc → item */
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
    rabbit: { ears: 'ears_watermelon', eyes: 'eye_native', mouth: 'mouth_native', blush: 'blush_native', hat: null, top: null, bottom: null, dress: null, shoes: null, acc: null, item: null, aears: null },
    cat: { ears: 'ears_cat_watermelon', eyes: 'eye_native', mouth: 'mouth_native', blush: 'blush_native', hat: null, top: null, bottom: null, dress: null, shoes: null, acc: null, item: null, aears: null },
    dog: { ears: 'ears_dog_mango', eyes: 'eye_native', mouth: 'mouth_native', blush: 'blush_native', hat: null, top: null, bottom: null, dress: null, shoes: null, acc: null, item: null, aears: null }
  };

  // ============================================================
  // 실제 원본 캐릭터 PNG 리그 (scene 좌표, 512 x 640)
  //   rig = assets/characters/<key>.png 를 scene 의 (imgX, imgY, imgW, imgH) 에 그대로 얹고,
  //   머리/눈/입/볼/몸통/손/발 기준점으로 모자·옷·액세서리·손소품·표정 스티커를 맞춘다.
  // ============================================================
  var CHARS = {
    rabbit: {
      watermelon: { key:'rabbit_watermelon', imgX:82.8, imgY:99.4, imgW:345.4, imgH:494.6, headTop:225.4, headCy:356.7, headRx:173.2, headRy:128.1, eyeY:309.4, eyeDx:75.6, eyeR:14.7, mouthY:317.9, cheekY:382.9, cheekDx:110.2, torsoTop:477.4, torsoBot:587.7, torsoHalfW:83.0, handY:496.4, handDx:59.9, footY:577.2, footDx:31.5, footRx:25.2, handX:315.9, shadowRx:135.1 },
      strawberry: { key:'rabbit_strawberry', imgX:85.9, imgY:104.0, imgW:340.3, imgH:490.0, headTop:251.0, headCy:378.4, headRx:159.9, headRy:127.4, eyeY:344.1, eyeDx:68.1, eyeR:17.0, mouthY:373.5, cheekY:398.0, cheekDx:102.1, torsoTop:407.8, torsoBot:579.3, torsoHalfW:102.1, handY:456.8, handDx:115.7, footY:559.7, footDx:51.0, footRx:40.8, handX:371.7, shadowRx:124.7 },
      peach: { key:'rabbit_peach', imgX:35.1, imgY:104.0, imgW:441.8, imgH:490.0, headTop:251.0, headCy:378.4, headRx:207.6, headRy:127.4, eyeY:344.1, eyeDx:88.4, eyeR:22.1, mouthY:373.5, cheekY:398.0, cheekDx:132.5, torsoTop:407.8, torsoBot:579.3, torsoHalfW:132.5, handY:456.8, handDx:150.2, footY:559.7, footDx:66.3, footRx:53.0, handX:406.2, shadowRx:161.9 },
      lemon: { key:'rabbit_lemon', imgX:55.9, imgY:104.0, imgW:400.2, imgH:490.0, headTop:251.0, headCy:378.4, headRx:188.1, headRy:127.4, eyeY:344.1, eyeDx:80.0, eyeR:20.0, mouthY:373.5, cheekY:398.0, cheekDx:120.1, torsoTop:407.8, torsoBot:579.3, torsoHalfW:120.1, handY:456.8, handDx:136.1, footY:559.7, footDx:60.0, footRx:48.0, handX:392.1, shadowRx:146.7 },
      kiwi: { key:'rabbit_kiwi', imgX:82.0, imgY:104.0, imgW:348.0, imgH:490.0, headTop:251.0, headCy:378.4, headRx:163.6, headRy:127.4, eyeY:344.1, eyeDx:69.6, eyeR:17.4, mouthY:373.5, cheekY:398.0, cheekDx:104.4, torsoTop:407.8, torsoBot:579.3, torsoHalfW:104.4, handY:456.8, handDx:118.3, footY:559.7, footDx:52.2, footRx:41.8, handX:374.3, shadowRx:127.6 },
      grape: { key:'rabbit_grape', imgX:76.7, imgY:104.0, imgW:358.7, imgH:490.0, headTop:251.0, headCy:378.4, headRx:168.6, headRy:127.4, eyeY:344.1, eyeDx:71.7, eyeR:17.9, mouthY:373.5, cheekY:398.0, cheekDx:107.6, torsoTop:407.8, torsoBot:579.3, torsoHalfW:107.6, handY:456.8, handDx:122.0, footY:559.7, footDx:53.8, footRx:43.0, handX:378.0, shadowRx:131.5 },
      melon: { key:'rabbit_melon', imgX:86.9, imgY:104.0, imgW:338.3, imgH:490.0, headTop:251.0, headCy:378.4, headRx:159.0, headRy:127.4, eyeY:344.1, eyeDx:67.7, eyeR:16.9, mouthY:373.5, cheekY:398.0, cheekDx:101.5, torsoTop:407.8, torsoBot:579.3, torsoHalfW:101.5, handY:456.8, handDx:115.0, footY:559.7, footDx:50.7, footRx:40.6, handX:371.0, shadowRx:124.0 },
      mango: { key:'rabbit_mango', imgX:80.4, imgY:104.0, imgW:351.1, imgH:490.0, headTop:251.0, headCy:378.4, headRx:165.0, headRy:127.4, eyeY:344.1, eyeDx:70.2, eyeR:17.6, mouthY:373.5, cheekY:398.0, cheekDx:105.3, torsoTop:407.8, torsoBot:579.3, torsoHalfW:105.3, handY:456.8, handDx:119.4, footY:559.7, footDx:52.7, footRx:42.1, handX:375.4, shadowRx:128.7 },
      apple: { key:'rabbit_apple', imgX:80.6, imgY:104.0, imgW:350.9, imgH:490.0, headTop:251.0, headCy:378.4, headRx:164.9, headRy:127.4, eyeY:344.1, eyeDx:70.2, eyeR:17.5, mouthY:373.5, cheekY:398.0, cheekDx:105.3, torsoTop:407.8, torsoBot:579.3, torsoHalfW:105.3, handY:456.8, handDx:119.3, footY:559.7, footDx:52.6, footRx:42.1, handX:375.3, shadowRx:128.6 },
      durian: { key:'rabbit_durian', imgX:80.6, imgY:104.0, imgW:350.9, imgH:490.0, headTop:251.0, headCy:378.4, headRx:164.9, headRy:127.4, eyeY:344.1, eyeDx:70.2, eyeR:17.5, mouthY:373.5, cheekY:398.0, cheekDx:105.3, torsoTop:407.8, torsoBot:579.3, torsoHalfW:105.3, handY:456.8, handDx:119.3, footY:559.7, footDx:52.6, footRx:42.1, handX:375.3, shadowRx:128.6 },
      orange: { key:'rabbit_orange', imgX:37.2, imgY:104.0, imgW:437.5, imgH:490.0, headTop:251.0, headCy:378.4, headRx:205.6, headRy:127.4, eyeY:344.1, eyeDx:87.5, eyeR:21.9, mouthY:373.5, cheekY:398.0, cheekDx:131.2, torsoTop:407.8, torsoBot:579.3, torsoHalfW:131.2, handY:456.8, handDx:148.8, footY:559.7, footDx:65.6, footRx:52.5, handX:404.8, shadowRx:160.4 },
      pineapple: { key:'rabbit_pineapple', imgX:58.6, imgY:104.0, imgW:394.7, imgH:490.0, headTop:251.0, headCy:378.4, headRx:185.5, headRy:127.4, eyeY:344.1, eyeDx:78.9, eyeR:19.7, mouthY:373.5, cheekY:398.0, cheekDx:118.4, torsoTop:407.8, torsoBot:579.3, torsoHalfW:118.4, handY:456.8, handDx:134.2, footY:559.7, footDx:59.2, footRx:47.4, handX:390.2, shadowRx:144.7 },
    },
    dog: {
      mango: { key:'dog_mango', imgX:9.0, imgY:185, imgW:495.0, imgH:409.0, headTop:197.0, headCy:330.0, headRx:187.0, headRy:130.0, eyeY:266.0, eyeDx:68.0, eyeR:13.0, mouthY:303.0, cheekY:323.0, cheekDx:92.5, torsoTop:470.0, torsoBot:580.0, torsoHalfW:95.0, handY:465.0, handDx:69.0, footY:575.0, footDx:35.0, footRx:20.0, handX:325.0, shadowRx:145.9 },
      durian: { key:'dog_durian', imgX:9.0, imgY:185, imgW:495.0, imgH:409.0, headTop:197.0, headCy:330.0, headRx:187.0, headRy:130.0, eyeY:266.0, eyeDx:68.0, eyeR:13.0, mouthY:303.0, cheekY:323.0, cheekDx:92.5, torsoTop:470.0, torsoBot:580.0, torsoHalfW:95.0, handY:465.0, handDx:69.0, footY:575.0, footDx:35.0, footRx:20.0, handX:325.0, shadowRx:145.9 },
      watermelon: { key:'dog_watermelon', imgX:9.0, imgY:185, imgW:496.0, imgH:409.0, headTop:197.0, headCy:330.0, headRx:187.0, headRy:130.0, eyeY:266.0, eyeDx:68.0, eyeR:13.0, mouthY:303.0, cheekY:323.0, cheekDx:92.5, torsoTop:470.0, torsoBot:580.0, torsoHalfW:95.0, handY:465.0, handDx:69.0, footY:575.0, footDx:35.0, footRx:20.0, handX:325.0, shadowRx:145.9 },
      grapefruit: { key:'dog_grapefruit', imgX:31.9, imgY:204, imgW:472.0, imgH:390.0, headTop:215.4, headCy:342.3, headRx:178.3, headRy:124.0, eyeY:281.2, eyeDx:64.8, eyeR:12.4, mouthY:316.5, cheekY:335.6, cheekDx:88.2, torsoTop:475.8, torsoBot:580.7, torsoHalfW:90.6, handY:471.0, handDx:65.8, footY:575.9, footDx:33.4, footRx:19.1, handX:321.8, shadowRx:139.1 },
    },
    cat: {
      watermelon: { key:'cat_watermelon', imgX:41.8, imgY:93.4, imgW:394.4, imgH:500.6, headTop:152.9, headCy:261.6, headRx:153.0, headRy:116.5, eyeY:248.1, eyeDx:60.4, eyeR:11.0, mouthY:255.7, cheekY:276.1, cheekDx:83.3, torsoTop:369.6, torsoBot:454.6, torsoHalfW:55.2, handY:369.6, handDx:68.0, footY:581.2, footDx:51.0, footRx:68.0, handX:324.0, shadowRx:119.3 },
      strawberry: { key:'cat_strawberry', imgX:47.7, imgY:116.1, imgW:421.2, imgH:477.9, headTop:168.3, headCy:277.2, headRx:204.3, headRy:136.8, eyeY:245.7, eyeDx:81.0, eyeR:11.7, mouthY:252.9, cheekY:273.6, cheekDx:112.5, torsoTop:415.8, torsoBot:550.8, torsoHalfW:67.5, handY:438.3, handDx:103.5, footY:559.8, footDx:49.5, footRx:63.0, handX:359.5, shadowRx:159.4 },
      avocado: { key:'cat_avocado', imgX:71.5, imgY:87.3, imgW:373.5, imgH:506.7, headTop:126.0, headCy:234.0, headRx:183.6, headRy:135.0, eyeY:216.0, eyeDx:72.0, eyeR:11.7, mouthY:220.5, cheekY:252.0, cheekDx:100.8, torsoTop:378.0, torsoBot:549.0, torsoHalfW:72.0, handY:387.0, handDx:76.5, footY:553.5, footDx:49.5, footRx:63.0, handX:332.5, shadowRx:143.2 },
    },
  };

  // 이미지 키 → data URL (사진 저장·표준 포토존 캡처용; 시작 시 미리 불러온다)
  G.CHAR_BY_KEY = {};
  G.CHAR_KEYS = [];
  ['rabbit', 'dog', 'cat'].forEach(function (sp) {
    Object.keys(CHARS[sp]).forEach(function (v) {
      var rg = CHARS[sp][v]; rg.species = sp; rg.variant = v;
      G.CHAR_BY_KEY[rg.key] = rg; G.CHAR_KEYS.push(rg.key);
    });
  });
  G.CHARS = CHARS;
  G.CHAR_DEFAULT = { rabbit: 'watermelon', cat: 'watermelon', dog: 'mango' };
  G.charData = {};
  G.charSrc = function (key) { return G.charData[key] || ('assets/characters/' + key + '.png'); };
  var charWaiters = [];
  G.charsLoaded = function () { for (var i = 0; i < G.CHAR_KEYS.length; i++) if (!G.charData[G.CHAR_KEYS[i]]) return false; return true; };
  G.onCharsReady = function (fn) { if (G.charsLoaded()) fn(); else charWaiters.push(fn); };
  G.preloadChars = function (fn) {
    if (fn) charWaiters.push(fn);
    if (G.charsLoaded()) { var ws0 = charWaiters.splice(0); ws0.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } }); return; }
    var keys = G.CHAR_KEYS, left = keys.length;
    keys.forEach(function (key) {
      var url = 'assets/characters/' + key + '.png';
      function finish(data) {
        if (data) G.charData[key] = data;
        if (--left === 0) { var ws = charWaiters.splice(0); ws.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } }); }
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

  // ---------- 캐릭터 변형 선택 ('귀' 탭 = 같은 종의 실제 원본 캐릭터 교체) ----------
  G.charVariant = function (species, earId) {
    var sp = CHARS[species] ? species : 'rabbit';
    var p = earId && G.PARTS[earId];
    var rg = p && p.charKey && G.CHAR_BY_KEY[p.charKey];
    if (rg && rg.species === sp) return rg;
    return CHARS[sp][G.CHAR_DEFAULT[sp]];
  };

  // ---------- 파츠 → 리그 변환 (구 표준 좌표계 → 새 리그 좌표계) ----------
  function f3(n) { return String(Math.round(n * 1000) / 1000); }
  function xfHead(r) {
    // 모자·동물귀는 '머리 꼭대기(구 222)' 기준으로 앉히되, 이마가 얇은 친구는 눈을 덮지 않게 조금 올린다
    var k = r.headRx / 152;
    var anchorY = Math.min(r.headTop, r.eyeY - 18 - 64 * k);
    return 'translate(256 ' + f3(anchorY) + ') scale(' + f3(k) + ') translate(-256 -222)';
  }
  function xfEyes(p, r) {
    var dog = p.sp === 'dog', ay = dog ? 318 : 340, adx = dog ? 50 : 52;
    return 'translate(256 ' + r.eyeY + ') scale(' + f3(r.eyeDx / adx) + ') translate(-256 -' + ay + ')';
  }
  function xfMouth(p, r) {
    var ay = p.sp === 'dog' ? 364 : 384;
    return 'translate(256 ' + r.mouthY + ') scale(' + f3(r.eyeDx / 52) + ') translate(-256 -' + ay + ')';
  }
  function xfBlush(p, r) {
    var dog = p.sp === 'dog', ay = dog ? 366 : 388, adx = dog ? 64 : 100;
    return 'translate(256 ' + r.cheekY + ') scale(' + f3(r.cheekDx / adx) + ') translate(-256 -' + ay + ')';
  }
  function xfTorso(r) {
    return 'translate(256 ' + r.torsoTop + ') scale(' + f3(r.torsoHalfW / 78) + ' ' + f3((r.torsoBot - r.torsoTop) / 114) + ') translate(-256 -442)';
  }
  function xfFeet(r) { return 'translate(256 ' + r.footY + ') scale(' + f3(r.footDx / 40) + ') translate(-256 -568)'; }
  function xfHand(r) { var k = 0.95; return 'translate(' + f3(r.handX + 16 * k) + ' ' + f3(r.handY - 26 * k) + ') scale(' + k + ') translate(-374 -490)'; }
  function xfAcc(p, r) {
    if (/glasses/.test(p.id)) return xfEyes(p, r);
    if (/headphone/.test(p.id)) return xfHead(r);
    return xfTorso(r);
  }
  G.xfHead = xfHead; G.xfEyes = xfEyes; G.xfMouth = xfMouth; G.xfBlush = xfBlush; G.xfTorso = xfTorso; G.xfFeet = xfFeet; G.xfHand = xfHand; G.xfAcc = xfAcc;

  // 실제 원본 PNG 마크업 (씬 좌표계)
  G.charImage = function (rig) {
    return '<image class="char-png" href="' + G.charSrc(rig.key) + '" x="' + rig.imgX + '" y="' + rig.imgY + '" width="' + rig.imgW + '" height="' + rig.imgH + '" preserveAspectRatio="none"/>';
  };

  // ---------- 최종 캐릭터 렌더 (레이어 순서 고정) ----------
  G.renderCharacter = function (outfit, species) {
    outfit = outfit || {};
    species = species || 'rabbit';
    var rig = G.charVariant(species, outfit.ears);
    function get(id) { return (id && G.PARTS[id]) ? G.PARTS[id] : null; }
    var eyes = get(outfit.eyes), mouth = get(outfit.mouth), blush = get(outfit.blush);
    var hat = get(outfit.hat), top = get(outfit.top), bottom = get(outfit.bottom), dress = get(outfit.dress);
    var shoes = get(outfit.shoes), acc = get(outfit.acc), item = get(outfit.item);
    var aears = outfit.aears || null, AS = null, AT = null;
    if (aears && G.aearShape) {
      AS = G.aearShape(aears.shape); AT = G.aearTheme(aears.theme);
      if (!AS) aears = null;
    }
    var s = '';
    // 0. 바닥 그림자
    s += '<ellipse class="char-shadow" cx="256" cy="597" rx="' + rig.shadowRx + '" ry="13" fill="#5b3a3a" opacity=".15"/>';
    // 1. 뒤 액세서리 (날개·망토·배낭)
    if (acc && acc.back) s += '<g class="l-acc-back" transform="' + xfTorso(rig) + '">' + acc.drawBack(outfit, species) + '</g>';
    // 2. 동물귀 (뒤 레이어)
    if (aears && AS.layer === 'back') s += '<g class="l-ear-back" transform="' + xfHead(rig) + '">' + AS.draw(AT) + '</g>';
    // 3. 실제 원본 캐릭터 PNG (배경만 제거한 픽셀 그대로)
    s += '<g class="l-char-png">' + G.charImage(rig) + '</g>';
    // 4. 동물귀 (앞 레이어)
    if (aears && AS.layer === 'front') s += '<g class="l-ear-front" transform="' + xfHead(rig) + '">' + AS.draw(AT) + '</g>';
    // 5. 옷: 하의 → 신발 → 상의 → 원피스
    if (bottom) s += '<g class="l-bottom" transform="' + xfTorso(rig) + '">' + bottom.draw(outfit, species) + '</g>';
    if (shoes) s += '<g class="l-shoes" transform="' + xfFeet(rig) + '">' + shoes.draw(outfit, species) + '</g>';
    if (top) s += '<g class="l-top" transform="' + xfTorso(rig) + '">' + top.draw(outfit, species) + '</g>';
    if (dress) s += '<g class="l-dress" transform="' + xfTorso(rig) + '">' + dress.draw(outfit, species) + '</g>';
    // 6. 표정 스티커 (기본은 원본 얼굴 유지 — native 파츠는 아무것도 그리지 않는다)
    if (blush && !blush.native) s += '<g class="l-blush" transform="' + xfBlush(blush, rig) + '">' + blush.draw(outfit, species) + '</g>';
    if (eyes && !eyes.native) s += '<g class="l-eyes" transform="' + xfEyes(eyes, rig) + '">' + eyes.draw(outfit, species) + '</g>';
    if (mouth && !mouth.native) s += '<g class="l-mouth" transform="' + xfMouth(mouth, rig) + '">' + mouth.draw(outfit, species) + '</g>';
    // 7. 모자/머리장식
    if (hat) s += '<g class="l-hat" transform="' + xfHead(rig) + '">' + hat.draw(outfit, species) + '</g>';
    // 8. 앞 액세서리
    if (acc && !acc.back) s += '<g class="l-acc" transform="' + xfAcc(acc, rig) + '">' + acc.draw(outfit, species) + '</g>';
    // 9. 손소품
    if (item) s += '<g class="l-item" transform="' + xfHand(rig) + '">' + item.draw(outfit, species) + '</g>';
    return s;
  };

  function N(ko, en, ja, zh, vi) { return { ko: ko, en: en, ja: ja, zh: zh, vi: vi }; }

  // ============================================================
  // 동물귀(aears) 전용 도형 헬퍼 — '토끼귀' 모양 유닛 (과일 테마 색·무늬를 입혀 쓴다)
  //   ※ 종 기본 '귀' 탭은 아래 EAR_DEFS의 실제 원본 캐릭터 PNG 교체를 사용한다.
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
  // ============================================================
  // '귀' 탭 = 같은 종의 실제 원본 캐릭터 PNG 교체 (수박·딸기·복숭아·레몬·키위·포도·멜론·망고·…)
  //   draw() 는 비워 두고 charKey 로 실제 원본 이미지를 고른다.
  // ============================================================
  var EAR_DEFS = {
    rabbit: [
      { v: 'watermelon', id: 'ears_watermelon', price: 0, n: N('수박 토끼', 'Watermelon Rabbit', 'スイカのうさぎ', '西瓜兔兔', 'Thỏ dưa hấu') },
      { v: 'strawberry', id: 'ears_strawberry', price: 30, n: N('딸기 토끼', 'Strawberry Rabbit', 'いちごのうさぎ', '草莓兔兔', 'Thỏ dâu tây') },
      { v: 'peach', id: 'ears_peach', price: 30, n: N('복숭아 토끼', 'Peach Rabbit', 'もものうさぎ', '蜜桃兔兔', 'Thỏ đào') },
      { v: 'lemon', id: 'ears_lemon', price: 30, n: N('레몬 토끼', 'Lemon Rabbit', 'レモンのうさぎ', '檸檬兔兔', 'Thỏ chanh') },
      { v: 'kiwi', id: 'ears_kiwi', price: 30, n: N('키위 토끼', 'Kiwi Rabbit', 'キウイのうさぎ', '奇異果兔兔', 'Thỏ kiwi') },
      { v: 'grape', id: 'ears_grape', price: 50, n: N('포도 토끼', 'Grape Rabbit', 'ぶどうのうさぎ', '葡萄兔兔', 'Thỏ nho') },
      { v: 'melon', id: 'ears_melon', price: 40, n: N('멜론 토끼', 'Melon Rabbit', 'メロンのうさぎ', '哈密瓜兔兔', 'Thỏ dưa lưới') },
      { v: 'mango', id: 'ears_mango', price: 40, n: N('망고 토끼', 'Mango Rabbit', 'マンゴーのうさぎ', '芒果兔兔', 'Thỏ xoài') },
      { v: 'apple', id: 'ears_apple', price: 40, n: N('사과 토끼', 'Apple Rabbit', 'りんごのうさぎ', '蘋果兔兔', 'Thỏ táo') },
      { v: 'durian', id: 'ears_durian', price: 40, n: N('두리안 토끼', 'Durian Rabbit', 'ドリアンのうさぎ', '榴槤兔兔', 'Thỏ sầu riêng') },
      { v: 'orange', id: 'ears_orange', price: 40, n: N('오렌지 토끼', 'Orange Rabbit', 'オレンジのうさぎ', '橘子兔兔', 'Thỏ cam') },
      { v: 'pineapple', id: 'ears_pineapple', price: 50, n: N('파인애플 토끼', 'Pineapple Rabbit', 'パイナップルのうさぎ', '鳳梨兔兔', 'Thỏ dứa') }
    ],
    cat: [
      { v: 'watermelon', id: 'ears_cat_watermelon', price: 0, n: N('수박 고양이', 'Watermelon Cat', 'スイカねこ', '西瓜貓咪', 'Mèo dưa hấu') },
      { v: 'strawberry', id: 'ears_cat_strawberry', price: 30, n: N('딸기 고양이', 'Strawberry Cat', 'いちごねこ', '草莓貓咪', 'Mèo dâu tây') },
      { v: 'avocado', id: 'ears_cat_avocado', price: 30, n: N('아보카도 고양이', 'Avocado Cat', 'アボカドねこ', '酪梨貓咪', 'Mèo bơ') }
    ],
    dog: [
      { v: 'mango', id: 'ears_dog_mango', price: 0, n: N('망고 강아지', 'Mango Puppy', 'マンゴーわんこ', '芒果狗狗', 'Cún xoài') },
      { v: 'durian', id: 'ears_dog_durian', price: 30, n: N('두리안 강아지', 'Durian Puppy', 'ドリアンわんこ', '榴槤狗狗', 'Cún sầu riêng') },
      { v: 'watermelon', id: 'ears_dog_watermelon', price: 30, n: N('수박 강아지', 'Watermelon Puppy', 'スイカわんこ', '西瓜狗狗', 'Cún dưa hấu') },
      { v: 'grapefruit', id: 'ears_dog_grapefruit', price: 40, n: N('자몽 강아지', 'Grapefruit Puppy', 'グレープフルーツわんこ', '葡萄柚狗狗', 'Cún bưởi đào') }
    ]
  };
  Object.keys(EAR_DEFS).forEach(function (sp) {
    EAR_DEFS[sp].forEach(function (d) {
      var rg = CHARS[sp][d.v];
      G.addPart({ id: d.id, cat: 'ears', sp: sp, price: d.price, charKey: rg.key, n: d.n, draw: function () { return ''; } });
    });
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
    id: 'eye_original', cat: 'eyes', price: 0, n: N('기본 눈', 'Classic Round Eyes', '基本の目', '經典圓眼', 'Mắt cơ bản'),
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
    id: 'mouth_original', cat: 'mouth', price: 0, n: N('× 입', 'X Mouth', '× の口', '× 嘴', 'Miệng ×'),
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
    id: 'blush_pink', cat: 'blush', price: 0, n: N('핑크 볼터치', 'Pink Blush', 'ピンクチーク', '粉紅腮紅', 'Má hồng'),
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

  // ============================================================
  // 원본 얼굴 유지(기본값) — 눈/입/볼터치 탭은 '원할 때만' 스티커처럼 얹는다
  // ============================================================
  G.addPart({
    id: 'eye_native', cat: 'eyes', sp: 'all', price: 0, native: true,
    n: N('원본 눈 (그대로)', 'Original Eyes (Keep)', '元の目 (そのまま)', '原版眼睛 (保留)', 'Mắt gốc (giữ nguyên)'),
    draw: function () { return ''; }
  });
  G.addPart({
    id: 'mouth_native', cat: 'mouth', sp: 'all', price: 0, native: true,
    n: N('원본 입 (그대로)', 'Original Mouth (Keep)', '元の口 (そのまま)', '原版嘴巴 (保留)', 'Miệng gốc (giữ nguyên)'),
    draw: function () { return ''; }
  });
  G.addPart({
    id: 'blush_native', cat: 'blush', sp: 'all', price: 0, native: true,
    n: N('원본 볼터치 (그대로)', 'Original Blush (Keep)', '元のチーク (そのまま)', '原版腮紅 (保留)', 'Má hồng gốc (giữ nguyên)'),
    draw: function () { return ''; }
  });
  [['eyes', 'eye_native'], ['mouth', 'mouth_native'], ['blush', 'blush_native']].forEach(function (pair) {
    var arr = G.byCat[pair[0]], i = arr.indexOf(G.PARTS[pair[1]]);
    if (i > 0) { arr.splice(i, 1); arr.unshift(G.PARTS[pair[1]]); }
  });

})();