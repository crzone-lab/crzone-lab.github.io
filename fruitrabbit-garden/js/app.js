/* 과일토끼 꾸미기 가든 — 앱 상태 · 렌더 · 미션 · 포토존 저장 · 3종(토끼/고양이/강아지) · 동물귀 · 내 그림 업로드 */
(function () {
  'use strict';
  var G = window.G;
  var LS_KEY = 'fruitrabbit-garden-v3';
  var $ = function (s) { return document.querySelector(s); };
  var scene = $('#scene');

  // ---------------------------------------------------------------- utils
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dateStr(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function todayStr() { return dateStr(new Date()); }
  function yesterdayStr() { var d = new Date(); d.setDate(d.getDate() - 1); return dateStr(d); }
  function T(key, vars) { return G.t(state.lang, key, vars); }
  function shufflePick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var ATTEND_REWARDS = [20, 20, 30, 30, 40, 40, 80];
  var MISSIONS = [
    { key: 'dress', icon: '👗', nameKey: 'm_dress', reward: 30 },
    { key: 'garden', icon: '🌿', nameKey: 'm_garden', reward: 30 },
    { key: 'photo', icon: '📸', nameKey: 'm_photo', reward: 40 }
  ];
  var UI_CATS = ['ears', 'aears', 'eyes', 'mouth', 'blush', 'hat', 'top', 'bottom', 'dress', 'shoes', 'acc', 'item', 'myart'];
  var MAX_CUSTOM = 12;

  function freshDaily() { return { date: todayStr(), p: { dress: false, garden: false, photo: false }, c: { dress: false, garden: false, photo: false } }; }
  function cloneOutfit(o) { return JSON.parse(JSON.stringify(o)); }

  // ---------------------------------------------------------------- state
  var state = {
    v: 5, lang: 'ko', coins: 150, muted: false, species: 'rabbit',
    outfits: { rabbit: cloneOutfit(G.DEFAULT_OUTFIT.rabbit), cat: cloneOutfit(G.DEFAULT_OUTFIT.cat), dog: cloneOutfit(G.DEFAULT_OUTFIT.dog) },
    bg: 'bg_terrace', props: [], selProp: null,
    customAssets: {}, customBg: null,
    photo: { ratio: '45', frame: 'fr_fruit', stickers: { st_watermelon: true, st_strawberry: true, st_logo: true }, date: true },
    unlocked: {}, daily: freshDaily(), attendance: { last: '', streak: 0 },
    tab: 'dress', cat: 'ears', pendingBounce: false
  };
  var pendingUpload = null; // { name, origUrl, origW, origH, img, opts:{autoRemove,sens}, showOrig, processed }
  var quotaWarned = false;

  function ensureDaily() {
    var today = todayStr();
    if (!state.daily || state.daily.date !== today) state.daily = freshDaily();
  }
  function isUnlocked(id) { return !!state.unlocked[id]; }
  function currentOutfit() { return state.outfits[state.species]; }
  function outfitOf(sp) { return state.outfits[sp] || G.DEFAULT_OUTFIT[sp]; }

  // ---------------------------------------------------------------- persistence
  function savePayload(includeCustom) {
    var payload = {
      v: 5, lang: state.lang, coins: state.coins, muted: state.muted, species: state.species,
      outfits: state.outfits, bg: state.bg, photo: state.photo,
      unlocked: state.unlocked, daily: state.daily, attendance: state.attendance
    };
    if (includeCustom) {
      payload.props = state.props;
      payload.customAssets = state.customAssets;
      payload.customBg = state.customBg;
    } else {
      payload.props = state.props.filter(function (p) { return !p.custom; });
      payload.customAssets = {}; payload.customBg = null;
    }
    return JSON.stringify(payload);
  }
  function save() {
    try { localStorage.setItem(LS_KEY, savePayload(true)); return true; }
    catch (e) {
      // 용량 초과 등: 커스텀 그림은 메모리에만 유지하고 나머지 상태는 저장
      try { localStorage.setItem(LS_KEY, savePayload(false)); } catch (e2) { /* ignore */ }
      if (!quotaWarned) { quotaWarned = true; try { toast(T('myart_quota')); } catch (e3) { } }
      return false;
    }
  }
  function load() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(LS_KEY) || localStorage.getItem('fruitrabbit-garden-v2') || '{}') || {}; } catch (e) { saved = {}; }
    if (saved.lang && G.UI[saved.lang]) state.lang = saved.lang;
    if (typeof saved.coins === 'number' && isFinite(saved.coins)) state.coins = saved.coins;
    state.muted = !!saved.muted;
    if (saved.species && G.SPECIES.some(function (s) { return s.id === saved.species; })) state.species = saved.species;
    var defs = G.DEFAULT_OUTFIT;
    state.outfits = {
      rabbit: Object.assign(cloneOutfit(defs.rabbit), saved.outfits && saved.outfits.rabbit),
      cat: Object.assign(cloneOutfit(defs.cat), saved.outfits && saved.outfits.cat),
      dog: Object.assign(cloneOutfit(defs.dog), saved.outfits && saved.outfits.dog)
    };
    state.unlocked = saved.unlocked || {};
    // 무료 아이템·동물귀 모양·무료 테마 항상 해금
    Object.keys(G.PARTS).forEach(function (id) { if ((G.PARTS[id].price || 0) === 0) state.unlocked[id] = true; });
    (G.AEAR_SHAPES || []).forEach(function (sh) { state.unlocked['aear_shape_' + sh.id] = true; });
    (G.AEAR_THEMES || []).forEach(function (th) { if (th.price === 0) state.unlocked['aear_theme_' + th.id] = true; });
    // 표준 포토존 스티커: 첫 1종(무료)은 항상 활성화
    (G.PZ_STICKERS || []).forEach(function (st) { if (st.price === 0) state.unlocked[st.key] = true; });
    if (saved.bg && G.PARTS[saved.bg]) state.bg = saved.bg;
    state.customAssets = saved.customAssets || {};
    state.customBg = saved.customBg || null;
    state.props = Array.isArray(saved.props) ? saved.props.filter(function (p) { return p && (p.custom ? state.customAssets[p.custom] : G.PARTS[p.id]); }) : [];
    if (saved.photo) state.photo = Object.assign(state.photo, saved.photo, { stickers: Object.assign({ st_watermelon: true, st_strawberry: true, st_logo: true }, saved.photo.stickers || {}) });
    state.daily = saved.daily || freshDaily();
    state.attendance = saved.attendance || { last: '', streak: 0 };
    ensureDaily();
    // 종별 아웃핏 유효성 보정 (v5: 종이인형 레이어 교체 — 종당 민무늬 베이스 1개 + 기본 귀/이마무늬/눈/코입/볼)
    ['rabbit', 'cat', 'dog'].forEach(function (sp) {
      var o = state.outfits[sp], def = G.DEFAULT_OUTFIT[sp];
      if (!o.aears || !o.aears.shape || !G.aearShape || !G.AEAR_THEMES.some(function (t) { return t.id === o.aears.theme; })) o.aears = null;
      ['ears', 'eyes', 'mouth', 'blush', 'hat', 'top', 'bottom', 'dress', 'shoes', 'acc', 'item'].forEach(function (k) {
        var id = o[k];
        if (k === 'hat' || k === 'top' || k === 'bottom' || k === 'dress' || k === 'shoes' || k === 'acc' || k === 'item') { if (id && !G.PARTS[id]) o[k] = null; return; }
        if (k === 'blush' && id === 'none') return;   // 'none' = 볼터치 없음
        var p = id && G.PARTS[id];
        var ok = p && (p.sp === 'all' || p.sp === sp);
        if (!ok) o[k] = def[k];
      });
      ['ears', 'eyes', 'mouth', 'blush'].forEach(function (k) { if (k === 'blush' && o[k] === 'none') return; if (!state.unlocked[o[k]]) o[k] = def[k]; });
      if (typeof o.blushColor !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(o.blushColor)) delete o.blushColor;
    });
  }

  // ---------------------------------------------------------------- audio (Web Audio synth)
  var actx = null;
  function ensureAudio() {
    if (state.muted) return null;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  function tone(freq, t0, dur, type, vol) {
    var ctx = ensureAudio(); if (!ctx) return;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    var now = ctx.currentTime + (t0 || 0);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(vol || 0.12, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + (dur || 0.15));
    o.connect(g).connect(ctx.destination);
    o.start(now); o.stop(now + (dur || 0.15) + 0.03);
  }
  function noise(t0, dur, vol) {
    var ctx = ensureAudio(); if (!ctx) return;
    var len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = ctx.createBufferSource(), g = ctx.createGain();
    src.buffer = buf; g.gain.value = vol || 0.15;
    src.connect(g).connect(ctx.destination);
    src.start(ctx.currentTime + (t0 || 0));
  }
  var sfx = {
    click: function () { tone(660, 0, 0.07, 'sine', 0.07); },
    pop: function () { tone(520, 0, 0.08, 'sine', 0.1); tone(780, 0.05, 0.1, 'sine', 0.08); },
    equip: function () { tone(523, 0, 0.1, 'triangle', 0.11); tone(659, 0.07, 0.1, 'triangle', 0.11); tone(880, 0.14, 0.16, 'triangle', 0.1); },
    coin: function () { tone(988, 0, 0.09, 'square', 0.05); tone(1319, 0.08, 0.2, 'square', 0.05); },
    unlock: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.07, 0.16, 'triangle', 0.11); }); },
    camera: function () { noise(0, 0.08, 0.18); tone(1200, 0.02, 0.05, 'square', 0.06); noise(0.12, 0.05, 0.1); },
    success: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.08, 0.2, 'sine', 0.09); }); }
  };

  // ---------------------------------------------------------------- scene rendering

  function propTransform(p) {
    var tr = 'translate(' + p.x + ' ' + p.y + ')';
    if (p.rot) tr += ' rotate(' + p.rot + ')';
    return tr + ' scale(' + (p.s * (p.flip ? -1 : 1)).toFixed(3) + ' ' + p.s.toFixed(3) + ')';
  }
  function customSize(a) {
    var sz = 180, maxD = Math.max(a.w, a.h) || 1;
    return { w: sz * a.w / maxD, h: sz * a.h / maxD };
  }
  function propSVG(p) {
    var sel = state.selProp === p.uid ? ' sel' : '';
    if (p.custom) {
      var a = state.customAssets[p.custom]; if (!a) return '';
      var d = customSize(a);
      return '<g class="prop custom-prop' + sel + '" data-pid="' + p.uid + '" transform="' + propTransform(p) + '" style="cursor:grab">' +
        '<image href="' + a.src + '" x="' + (-d.w / 2).toFixed(1) + '" y="' + (-d.h / 2).toFixed(1) + '" width="' + d.w.toFixed(1) + '" height="' + d.h.toFixed(1) + '" preserveAspectRatio="xMidYMid meet"/></g>';
    }
    var def = G.PARTS[p.id]; if (!def) return '';
    return '<g class="prop' + sel + '" data-pid="' + p.uid + '" transform="' + propTransform(p) + '" style="cursor:grab">' + def.draw() + '</g>';
  }
  function customBgSVG() {
    var cb = state.customBg; if (!cb || !cb.on) return '';
    var a = state.customAssets[cb.asset]; if (!a) return '';
    var par = cb.fit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice';
    var s = '';
    if (cb.fit === 'contain') s += '<rect width="512" height="640" fill="#fff3f7"/>';
    s += '<image href="' + a.src + '" x="0" y="0" width="512" height="640" preserveAspectRatio="' + par + '"/>';
    var br = typeof cb.bright === 'number' ? cb.bright : 1;
    if (br < 1) s += '<rect width="512" height="640" fill="#3a2a35" opacity="' + ((1 - br) * 0.85).toFixed(3) + '"/>';
    if (br > 1) s += '<rect width="512" height="640" fill="#ffffff" opacity="' + ((br - 1) * 0.7).toFixed(3) + '"/>';
    var pa = typeof cb.pastel === 'number' ? cb.pastel : 0;
    if (pa > 0) s += '<rect width="512" height="640" fill="#fff0f6" opacity="' + (pa * 0.85).toFixed(3) + '"/>';
    return s;
  }
  function sceneLayers() {
    var s = '';
    var cbg = customBgSVG();
    if (cbg) s += '<g class="l-bg">' + cbg + '</g>';
    else { var bg = G.PARTS[state.bg]; if (bg && bg.draw) s += '<g class="l-bg">' + bg.draw() + '</g>'; }
    var back = state.props.filter(function (p) { return !p.front; }).slice().sort(function (a, b) { return a.y - b.y; });
    var front = state.props.filter(function (p) { return p.front; }).slice().sort(function (a, b) { return a.y - b.y; });
    back.forEach(function (p) { s += propSVG(p); });
    s += '<g class="l-char' + (state.pendingBounce ? ' bounce' : '') + '">' + G.renderCharacter(currentOutfit(), state.species) + '</g>';
    front.forEach(function (p) { s += propSVG(p); });
    return s;
  }
  function frameSVG(WW, HH) {
    var fr = G.PARTS[state.photo.frame];
    return fr && fr.draw ? fr.draw(WW, HH) : '';
  }
  function stickersSVG(WW, HH) {
    var s = '';
    G.STICKERS.forEach(function (st) {
      if (!state.photo.stickers[st.id]) return;
      s += '<g transform="translate(' + (st.fx * WW).toFixed(1) + ' ' + (st.fy * HH).toFixed(1) + ') scale(' + st.s + ')">' + st.draw() + '</g>';
    });
    if (state.photo.date) {
      var d = new Date(), txt = d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
      s += '<g transform="translate(' + (WW - 18) + ' ' + (HH - 26) + ')"><rect x="-100" y="-15" width="100" height="28" rx="14" fill="rgba(255,255,255,.9)" stroke="#ffb3c6" stroke-width="3"/><text x="-50" y="4" text-anchor="middle" font-family="sans-serif" font-weight="800" font-size="13.5" fill="#c2587a">' + txt + '</text></g>';
    }
    return s;
  }
  function overlaySVG(WW, HH) {
    return '<g class="ov-frame">' + frameSVG(WW, HH) + '</g><g class="ov-stickers">' + stickersSVG(WW, HH) + '</g>';
  }
  function renderScene() {
    var inPhoto = state.tab === 'photo';
    var sq = inPhoto && state.photo.ratio === '11';
    var WW = 512, HH = sq ? 512 : 640;
    scene.setAttribute('viewBox', sq ? '0 64 512 512' : '0 0 512 640');
    var card = $('#stageCard'); if (card) card.classList.toggle('square', sq);
    var inner = sq ? '<g transform="translate(0 -64)">' + sceneLayers() + '</g>' : sceneLayers();
    if (inPhoto) inner += overlaySVG(WW, HH);
    scene.innerHTML = inner;
    state.pendingBounce = false;
    var lbl = $('#stageLabel');
    if (lbl) {
      lbl.style.display = inPhoto ? 'none' : 'block';
      var sp = G.SPECIES.filter(function (x) { return x.id === state.species; })[0];
      lbl.textContent = (sp ? sp.glyph + ' ' : '') + T('today_' + state.species) + (inPhoto ? ' · ' + (sq ? T('ratio_11') : T('ratio_45')) : '');
    }
  }

  // ---------------------------------------------------------------- thumbnails
  // ---- 실제 원본 PNG 캐릭터 썸네일 (파츠 카드·해금 모달) ----
  function currentRig() { return G.sceneRig(state.species); }
  function zoneVB(cat, p, r) {
    var cx = 256;
    if (cat === 'ears') { var ew = r.headRx * 2 + 44, top = Math.min(r.earTop, r.headTop) - 8, bot = r.headCy + r.headRy + 8; return [cx - ew / 2, top, ew, bot - top]; }
    if (cat === 'hat') { var w = r.headRx * 2 + 70; return [(cx - w / 2), r.headTop - w * 0.42, w, w]; }
    if (cat === 'eyes' || cat === 'mouth' || cat === 'blush' || (cat === 'acc' && /glasses/.test(p.id))) { var fw = (cat === 'acc' && /glasses/.test(p.id)) ? (r.eyeDx / 52) * 250 + 10 : r.eyeDx * 2 + 130; return [cx - fw / 2, r.eyeY - fw * 0.42, fw, fw]; }
    if (cat === 'acc' && /headphone/.test(p.id)) { var hw = r.headRx * 2 + 60; return [cx - hw / 2, r.headTop - hw * 0.34, hw, hw]; }
    if (cat === 'top' || cat === 'bottom' || cat === 'dress' || cat === 'acc') { var tw = Math.max(r.torsoHalfW * 2 + 110, 240); return [cx - tw / 2, r.torsoTop - tw * 0.5, tw, tw]; }
    if (cat === 'shoes') { var sw = r.footDx * 2 + 130; return [cx - sw / 2, r.footY - sw * 0.5, sw, sw]; }
    if (cat === 'item') { var iw = 170; return [r.handX - iw * 0.55, r.handY - iw * 0.65, iw, iw]; }
    var w2 = r.headRx * 2 + 60; return [cx - w2 / 2, r.headTop - w2 * 0.2, w2, w2];
  }
  function partMarkupFor(p, rig, outfit, sp) {
    var species = sp || state.species;
    if (p.cat === 'ears') return '<g transform="' + G.xfOrig(rig.b) + '">' + G.foreheadMarkSVG(rig.species, G.fruitTheme(p.theme)) + G.fruitEarsSVG(rig.species, G.fruitTheme(p.theme)) + '</g>';
    if (p.cat === 'eyes') return '<g transform="' + G.xfEyes(rig) + '">' + p.draw(outfit, species) + '</g>';
    if (p.cat === 'mouth') return '<g transform="' + G.xfMouth(rig) + '">' + p.draw(outfit, species) + '</g>';
    if (p.cat === 'blush') return '<g transform="' + G.xfBlush(rig) + '">' + p.draw(outfit, species) + '</g>';
    if (p.cat === 'hat') return '<g transform="' + G.xfHead(rig) + '">' + p.draw(outfit, species) + '</g>';
    if (p.cat === 'top' || p.cat === 'bottom' || p.cat === 'dress') return '<g transform="' + G.xfTorso(rig) + '">' + p.draw(outfit, species) + '</g>';
    if (p.cat === 'shoes') return '<g transform="' + G.xfFeet(rig) + '">' + p.draw(outfit, species) + '</g>';
    if (p.cat === 'acc') return '<g transform="' + G.xfAcc(p, rig) + '">' + p.draw(outfit, species) + '</g>';
    if (p.cat === 'item') return '<g transform="' + G.xfHand(rig) + '">' + p.draw(outfit, species) + '</g>';
    if (p.cat === 'aears') return '<g transform="' + G.xfHead(rig) + '">' + p.draw() + '</g>';
    return '';
  }
  function thumbSVG(p) {
    if (p.cat === 'aear_theme') return '<svg viewBox="-52 -52 104 104" preserveAspectRatio="xMidYMid meet">' + p.draw() + '</svg>';
    var rig = currentRig(), outfit = currentOutfit();
    var vb = zoneVB(p.cat, p, rig);
    if (p.cat === 'ears') {
      var def = G.DEFAULT_OUTFIT[rig.species];
      var tmp = { ears: p.id, eyes: def.eyes, mouth: def.mouth, blush: def.blush, aears: null };
      return '<svg viewBox="' + vb.join(' ') + '" preserveAspectRatio="xMidYMid meet">' + G.charImage(rig) + partMarkupFor(p, rig, tmp, rig.species) +
        '<g transform="' + G.xfBlush(rig) + '">' + G.PARTS[def.blush].draw(tmp, rig.species) + '</g>' +
        '<g transform="' + G.xfEyes(rig) + '">' + G.PARTS[def.eyes].draw(tmp, rig.species) + '</g>' +
        '<g transform="' + G.xfMouth(rig) + '">' + G.PARTS[def.mouth].draw(tmp, rig.species) + '</g></svg>';
    }
    return '<svg viewBox="' + vb.join(' ') + '" preserveAspectRatio="xMidYMid meet">' + G.charImage(rig) + partMarkupFor(p, rig, outfit) + '</svg>';
  }
  function bgThumb(b) { return '<svg viewBox="0 0 512 640" preserveAspectRatio="xMidYMid slice">' + b.draw() + '</svg>'; }
  function propThumb(p) { return '<svg viewBox="-100 -215 200 225" preserveAspectRatio="xMidYMid meet">' + p.draw() + '</svg>'; }
  function frameThumb(f) {
    return '<svg viewBox="0 0 512 640" preserveAspectRatio="xMidYMid meet"><rect width="512" height="640" fill="#ffe9f0"/><circle cx="420" cy="200" r="70" fill="#fff3b0" opacity=".7"/><ellipse cx="256" cy="600" rx="150" ry="18" fill="#ffd0dc"/>' + G.charImage(currentRig()) + f.draw(512, 640) + '</svg>';
  }

  // ---------------------------------------------------------------- header / i18n
  function applyI18n() {
    document.documentElement.lang = state.lang === 'zh' ? 'zh-Hant' : state.lang;
    document.title = T('title');
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = T(el.getAttribute('data-i18n')); });
    var lg = G.LANGS.filter(function (l) { return l.code === state.lang; })[0];
    if (lg) { var ll = $('#langLabel'); if (ll) ll.textContent = lg.short; }
  }
  function renderHeader() {
    $('#coinVal').textContent = state.coins;
    $('#soundBtn').textContent = state.muted ? '🔇' : '🔊';
    applyI18n();
  }

  // ---------------------------------------------------------------- panel: dress
  function itemsFor(cat) {
    var sp = state.species;
    var list = G.byCat[cat].filter(function (p) { return p.sp === 'all' || p.sp === sp; });
    // 볼터치 탭: 첫 번째 칸은 '없음 (✕ 빼기)'
    if (cat === 'blush') list = list.slice().sort(function (a, b) { return (a.id === 'blush_none' ? 0 : 1) - (b.id === 'blush_none' ? 0 : 1); });
    return list;
  }
  function catLabel(c) {
    if (c === 'aears') return '🐾 ' + T('cat_aears');
    if (c === 'myart') return '🖼️ ' + T('myart_tab');
    if (c === 'item') return T('cat_item');
    return T('cat_' + c);
  }
  function itemCard(p, selectedId) {
    var un = isUnlocked(p.id), sel = selectedId === p.id || (p.id === 'blush_none' && selectedId === 'none');
    var name = G.pn(p, state.lang);
    var foot = un ? (p.price ? '✓' : T('free')) : '🍓 ' + p.price;
    return '<button class="item-card' + (sel ? ' selected' : '') + (un ? '' : ' locked') + '" data-id="' + p.id + '" title="' + name + '">' +
      (sel ? '<span class="sel-badge">✓</span>' : '') +
      '<div class="item-thumb">' + thumbSVG(p) + '</div>' +
      '<div class="item-name">' + name + '</div>' +
      '<div class="item-foot">' + foot + '</div></button>';
  }
  // 볼터치 색상 스와치 팔레트(10색) + 커스텀 컬러 피커 — 볼터치 탭 그리드 위에 표시
  function renderBlushColorBlock(outfit) {
    var cur = (outfit && outfit.blushColor) || '';
    var cols = G.BLUSH_COLORS || [];
    var isPreset = cols.some(function (c) { return c.hex === cur; });
    var html = '<div class="block blush-color-block"><div class="block-title">' + T('blush_color_title') + ' <span class="mini-hint">' + T('blush_color_hint') + '</span></div><div class="blush-swatches">';
    cols.forEach(function (c) {
      html += '<button class="blush-sw' + (cur === c.hex ? ' active' : '') + '" data-blushcolor="' + c.hex + '" title="' + T('blush_c_' + c.key) + '" style="background:' + c.hex + '"></button>';
    });
    html += '<label class="blush-sw blush-custom' + (cur && !isPreset ? ' active' : '') + '" title="' + T('blush_color_custom') + '">' +
      '<input type="color" id="blushColorPicker" value="' + (cur || '#f6b8b8') + '"><span>🎨</span></label>';
    html += '</div>';
    if (cur) html += '<button class="btn-ghost sm blush-reset" data-blushcolor="reset">↺ ' + T('blush_color_reset') + '</button>';
    html += '</div>';
    return html;
  }
  function renderDressPanel() {
    var outfit = currentOutfit();
    var html = '';
    // 친구(종) 선택 — 3종 모두 오픈
    html += '<div class="block"><div class="block-title">' + T('species_title') + '</div><div class="species-row">';
    G.SPECIES.forEach(function (sp) {
      var active = state.species === sp.id;
      var sr = G.sceneRig(sp.id), sTop = Math.min(sr.earTop, sr.headTop) - 6;
      var mini = '<svg class="species-thumb" viewBox="' + [256 - sr.headRx - 36, sTop, (sr.headRx + 36) * 2, 602 - sTop].join(' ') + '" preserveAspectRatio="xMidYMid meet">' + G.renderCharacter(outfitOf(sp.id), sp.id) + '</svg>';
      html += '<button class="species-card' + (active ? ' active' : '') + '" data-species="' + sp.id + '">' + mini +
        '<span class="species-name">' + sp.glyph + ' ' + T(sp.key) + '</span>' +
        '<span class="species-tag">' + (active ? T('selected') : '　') + '</span></button>';
    });
    html += '</div></div>';
    // 카테고리 칩 (동물귀 · 내 그림 포함 — 항상 표시)
    html += '<div class="cat-chips">';
    UI_CATS.forEach(function (c) {
      html += '<button class="cat-chip' + (state.cat === c ? ' active' : '') + (c === 'myart' ? ' chip-myart' : '') + '" data-cat="' + c + '">' + catLabel(c) + '</button>';
    });
    html += '</div>';
    if (state.cat === 'aears') return html + renderAnimalEarsPanel();
    if (state.cat === 'myart') return html + renderMyArtPanel();
    // 볼터치 색상 팔레트(볼터치 탭일 때만)
    if (state.cat === 'blush') html += renderBlushColorBlock(outfit);
    // 아이템 그리드
    var list = itemsFor(state.cat);
    html += '<div class="item-grid">';
    list.forEach(function (p) { html += itemCard(p, outfit[state.cat]); });
    html += '</div>';
    return html;
  }

  // 동물귀 전용 탭 — 모양 10종 × 과일 테마 12종
  function renderAnimalEarsPanel() {
    var o = currentOutfit(), a = o.aears || null;
    var rig = currentRig();
    var ha = G.headAnchor(rig);
    var eTop = Math.min(rig.headTop, ha.anchorY - 125 * ha.k) - 8;
    var eBot = rig.headCy + rig.headRy + 8;
    var eW = rig.headRx * 2 + 70;
    var earVB = [256 - eW / 2, eTop, eW, eBot - eTop].join(' ');
    var html = '';
    html += '<div class="block"><div class="block-title">' + T('aear_shape_title') + ' <span class="mini-hint">' + T('aear_hint') + '</span></div><div class="aear-grid">';
    G.AEAR_SHAPES.forEach(function (sh) {
      var active = !!(a && a.shape === sh.id);
      var th = G.aearTheme(a ? a.theme : sh.freeTheme);
      // 카드 썸네일: 종 기본 과일귀·이마무늬를 완전히 뺀 민무늬 베이스 + 선택한 동물귀 하나만 (겹침 0건)
      var tmp = { ears: null, eyes: o.eyes, mouth: o.mouth, blush: o.blush, hat: null, top: null, bottom: null, dress: null, shoes: null, acc: null, item: null, aears: { shape: sh.id, theme: th.id } };
      html += '<button class="aear-card item-card' + (active ? ' selected' : '') + '" data-aeshape="' + sh.id + '" title="' + G.pn(sh, state.lang) + '">' +
        (active ? '<span class="sel-badge">✓</span>' : '') +
        '<div class="item-thumb aear-thumb"><svg viewBox="' + earVB + '" preserveAspectRatio="xMidYMid meet">' + G.renderCharacter(tmp, state.species) + '</svg></div>' +
        '<div class="item-name">' + G.pn(sh, state.lang) + '</div>' +
        '<div class="item-foot">' + T('free') + '</div></button>';
    });
    html += '</div></div>';
    html += '<div class="block"><div class="block-title">' + T('aear_theme_title') + '</div><div class="theme-grid">';
    G.AEAR_THEMES.forEach(function (th) {
      var un = isUnlocked('aear_theme_' + th.id), active = !!(a && a.theme === th.id);
      html += '<button class="theme-card item-card' + (active ? ' selected' : '') + (un ? '' : ' locked') + '" data-aetheme="' + th.id + '" title="' + G.pn(th, state.lang) + '">' +
        (active ? '<span class="sel-badge">✓</span>' : '') +
        '<div class="item-thumb theme-thumb"><svg viewBox="-52 -52 104 104">' + G.aearThemeBadge(th, 42) + '</svg></div>' +
        '<div class="item-name">' + G.pn(th, state.lang) + '</div>' +
        '<div class="item-foot">' + (un ? (th.price ? '✓' : T('free')) : '🍓 ' + th.price) + '</div></button>';
    });
    html += '</div>';
    if (a) html += '<button class="btn-ghost aear-clear" data-aeclear="1">↩ ' + T('aear_reset') + '</button>';
    else html += '<p class="mini-hint center">' + T('aear_pick_hint') + '</p>';
    html += '</div>';
    return html;
  }

  // 내 그림 올리기 탭
  function renderMyArtPanel() {
    var html = '';
    html += '<div class="block"><div class="block-title">' + T('myart_title') + ' <span class="mini-hint">' + T('myart_hint') + '</span></div>' +
      '<label class="upload-drop" for="fileInput">' +
      '<input type="file" id="fileInput" accept="image/png,image/jpeg,image/webp" hidden>' +
      '<span class="up-ic">🖼️</span><b>' + T('myart_drop') + '</b><small>' + T('myart_drop_sub') + '</small></label></div>';

    if (pendingUpload) {
      var pu = pendingUpload, pr = pu.processed;
      var info = pr.hadAlpha ? T('myart_info_alpha', { w: pr.w, h: pr.h }) : (pu.opts.autoRemove ? T('myart_info_cut', { w: pr.w, h: pr.h }) : T('myart_info_nocut', { w: pr.w, h: pr.h }));
      html += '<div class="block pending-box">' +
        '<div class="block-title">' + esc(pu.name) + '</div>' +
        '<div class="up-preview checker"><img id="upPreviewImg" src="' + (pu.showOrig ? pu.origUrl : pr.dataUrl) + '" alt="preview"></div>' +
        '<div class="up-info" id="upInfo">' + info + '</div>' +
        '<label class="switch-row"><input type="checkbox" id="autoRemove"' + (pu.opts.autoRemove ? ' checked' : '') + '><span>' + T('myart_auto') + '</span></label>' +
        '<label class="slider-row"><span>' + T('myart_sens') + '</span><input type="range" id="sensRange" min="0.2" max="1" step="0.02" value="' + pu.opts.sens + '"><b id="sensVal">' + Math.round(pu.opts.sens * 100) + '%</b></label>' +
        '<div class="row-between"><label class="switch-row"><input type="checkbox" id="previewOrig"' + (pu.showOrig ? ' checked' : '') + '><span>' + T('myart_show_orig') + '</span></label>' +
        '<button class="btn-ghost sm" id="saveCutPng">💾 ' + T('myart_cut_save') + '</button></div>' +
        '<div class="seg-row up-commit"><button class="btn-primary" data-upload-mode="layer">✨ ' + T('myart_mode_layer') + '</button>' +
        '<button class="btn-ghost" data-upload-mode="bg">🌅 ' + T('myart_mode_bg') + '</button></div>' +
        '</div>';
    }

    // 업로드한 내 그림 라이브러리
    var ids = Object.keys(state.customAssets);
    html += '<div class="block"><div class="block-title">' + T('myart_lib_title') + ' <span class="mini-hint">' + ids.length + ' / ' + MAX_CUSTOM + '</span></div>';
    if (!ids.length) html += '<p class="mini-hint center">' + T('myart_none') + '</p>';
    else {
      html += '<div class="myart-list">';
      ids.slice().reverse().forEach(function (id) {
        var a = state.customAssets[id];
        html += '<div class="myart-item"><div class="myart-thumb checker"><img src="' + a.src + '" alt=""></div>' +
          '<div class="myart-meta"><b>' + esc(a.name || 'art') + '</b><small>' + a.w + '×' + a.h + '</small></div>' +
          '<div class="myart-acts"><button class="chip-toggle" data-asset-layer="' + id + '">✨ ' + T('myart_use_layer') + '</button>' +
          '<button class="chip-toggle" data-asset-bg="' + id + '">🌅 ' + T('myart_use_bg') + '</button>' +
          '<button class="chip-toggle" data-asset-del="' + id + '">✕</button></div></div>';
      });
      html += '</div>';
    }
    html += '</div>';

    // 내 배경 설정
    if (state.customBg && state.customBg.on && state.customAssets[state.customBg.asset]) {
      var cb = state.customBg;
      html += '<div class="block"><div class="block-title">' + T('myart_bg_title') + '</div>' +
        '<div class="seg-row"><button class="ratio-btn' + (cb.fit === 'cover' ? ' active' : '') + '" data-bgfit="cover">' + T('myart_fit_cover') + '</button>' +
        '<button class="ratio-btn' + (cb.fit === 'contain' ? ' active' : '') + '" data-bgfit="contain">' + T('myart_fit_contain') + '</button></div>' +
        '<label class="slider-row"><span>' + T('myart_bright') + '</span><input type="range" id="bgBright" min="0.6" max="1.3" step="0.02" value="' + cb.bright + '"><b id="bgBrightVal">' + Math.round(cb.bright * 100) + '%</b></label>' +
        '<label class="slider-row"><span>' + T('myart_pastel') + '</span><input type="range" id="bgPastel" min="0" max="0.8" step="0.02" value="' + cb.pastel + '"><b id="bgPastelVal">' + Math.round(cb.pastel * 100) + '%</b></label>' +
        '<div class="chip-wrap"><button class="chip-toggle" data-cpbg="off">↩ ' + T('myart_bg_off') + '</button></div></div>';
    }

    // 선택한 내 그림(소품) 조절
    var sp = state.props.filter(function (x) { return x.uid === state.selProp && x.custom; })[0];
    if (sp && state.customAssets[sp.custom]) {
      var sa = state.customAssets[sp.custom];
      html += '<div class="block"><div class="block-title">' + T('myart_selected') + ': ' + esc(sa.name || 'art') + '</div>' +
        '<label class="slider-row"><span>' + T('myart_size') + '</span><input type="range" id="cpScale" min="0.2" max="3" step="0.02" value="' + sp.s + '"><b id="cpScaleVal">' + Math.round(sp.s * 100) + '%</b></label>' +
        '<label class="slider-row"><span>' + T('myart_rot') + '</span><input type="range" id="cpRot" min="-180" max="180" step="1" value="' + (sp.rot || 0) + '"><b id="cpRotVal">' + Math.round(sp.rot || 0) + '°</b></label>' +
        '<div class="chip-wrap"><button class="chip-toggle" data-cp="flip">' + T('prop_flip') + '</button>' +
        '<button class="chip-toggle" data-cp="layer">' + (sp.front ? '⬇︎ ' + T('prop_to_back') : '⬆︎ ' + T('prop_to_front')) + '</button>' +
        '<button class="chip-toggle" data-cp="remove">✕ ' + T('prop_remove') + '</button></div>' +
        '<p class="mini-hint">' + T('myart_drag_hint') + '</p></div>';
    }
    return html;
  }

  // ---------------------------------------------------------------- panel: garden
  function renderGardenPanel() {
    var html = '';
    html += '<div class="block"><div class="block-title">' + T('garden_bg_title') + '</div><div class="bg-grid">';
    if (state.customBg && state.customBg.on && state.customAssets[state.customBg.asset]) {
      html += '<button class="bg-card item-card mybg-card" data-bgcustom="1"><span class="sel-badge">✓</span><div class="bg-thumb checker"><img src="' + state.customAssets[state.customBg.asset].src + '" alt=""></div><div class="item-name">' + T('myart_bg_title') + '</div><div class="item-foot">✓</div></button>';
    }
    G.BGS.forEach(function (b) {
      var un = isUnlocked(b.id), sel = state.bg === b.id && !(state.customBg && state.customBg.on);
      html += '<button class="bg-card item-card' + (sel ? ' selected' : '') + (un ? '' : ' locked') + '" data-bg="' + b.id + '">' +
        (sel ? '<span class="sel-badge">✓</span>' : '') +
        '<div class="bg-thumb">' + bgThumb(b) + '</div>' +
        '<div class="item-name">' + G.pn(b, state.lang) + '</div>' +
        '<div class="item-foot">' + (un ? (b.price ? '✓' : T('free')) : '🍓 ' + b.price) + '</div></button>';
    });
    html += '</div></div>';
    html += '<div class="block"><div class="block-title">' + T('garden_prop_title') + ' <span class="mini-hint">' + T('garden_hint') + '</span></div><div class="prop-grid">';
    G.PROPS.forEach(function (p) {
      var un = isUnlocked(p.id);
      html += '<button class="prop-card item-card' + (un ? '' : ' locked') + '" data-prop="' + p.id + '" title="' + G.pn(p, state.lang) + '">' +
        '<div class="item-thumb">' + propThumb(p) + '</div>' +
        '<div class="item-name">' + G.pn(p, state.lang) + '</div>' +
        '<div class="item-foot">' + (un ? '＋' : '🍓 ' + p.price) + '</div></button>';
    });
    html += '</div></div>';
    return html;
  }

  // ---------------------------------------------------------------- panel: photo
  function renderPhotoPanel() {
    var ph = state.photo;
    var html = '';
    html += '<div class="block"><div class="block-title">' + T('photo_ratio') + '</div><div class="seg-row">' +
      '<button class="ratio-btn' + (ph.ratio === '45' ? ' active' : '') + '" data-ratio="45">🖼 ' + T('ratio_45') + '</button>' +
      '<button class="ratio-btn' + (ph.ratio === '11' ? ' active' : '') + '" data-ratio="11">🙂 ' + T('ratio_11') + '</button></div>' +
      '<p class="mini-hint center">' + T('photo_tip') + '</p></div>';
    html += '<div class="block"><div class="block-title">' + T('photo_frame') + '</div><div class="frame-grid">';
    G.FRAMES.forEach(function (f) {
      var un = isUnlocked(f.id), sel = ph.frame === f.id;
      html += '<button class="frame-card item-card' + (sel ? ' selected' : '') + (un ? '' : ' locked') + '" data-frame="' + f.id + '">' +
        (sel ? '<span class="sel-badge">✓</span>' : '') +
        '<div class="item-thumb">' + frameThumb(f) + '</div>' +
        '<div class="item-name">' + G.pn(f, state.lang) + '</div>' +
        '<div class="item-foot">' + (un ? (f.price ? '✓' : T('free')) : '🍓 ' + f.price) + '</div></button>';
    });
    html += '</div></div>';
    html += '<div class="block"><div class="block-title">' + T('photo_stickers') + '</div><div class="chip-wrap">';
    G.STICKERS.forEach(function (st) {
      var on = !!ph.stickers[st.id];
      html += '<button class="chip-toggle' + (on ? ' on' : '') + '" data-sticker="' + st.id + '">' + (on ? '✓ ' : '＋ ') + G.pn(st, state.lang) + '</button>';
    });
    html += '</div><label class="switch-row"><input type="checkbox" id="dateToggle"' + (ph.date ? ' checked' : '') + '><span>' + T('photo_date') + '</span></label></div>';
    html += '<button class="btn-primary big" id="savePhoto">📸 ' + T('photo_save') + ' <span class="btn-sub">' + (ph.ratio === '11' ? T('photo_note_sq') : T('photo_note')) + '</span></button>';
    return html;
  }

  // ---------------------------------------------------------------- panel: mission
  function attDoneDays() {
    var today = todayStr(), y = yesterdayStr(), a = state.attendance;
    if (a.last === today) return ((a.streak - 1) % 7) + 1;
    if (a.last === y) return a.streak % 7;
    return 0;
  }
  function aearCollectibles() {
    var arr = [];
    (G.AEAR_SHAPES || []).forEach(function (s) { arr.push({ id: 'aear_shape_' + s.id, price: 0 }); });
    (G.AEAR_THEMES || []).forEach(function (t) { arr.push({ id: 'aear_theme_' + t.id, price: t.price }); });
    return arr;
  }
  function collectionList() {
    var arr = [];
    G.CATS.forEach(function (c) { arr = arr.concat(G.byCat[c]); });
    return arr.concat(G.BGS, G.PROPS, G.FRAMES, aearCollectibles());
  }
  function renderMissionPanel() {
    ensureDaily();
    var html = '';
    html += '<div class="block"><div class="block-title">' + T('mission_title') + ' <span class="mini-hint">' + T('mission_sub') + '</span></div>';
    MISSIONS.forEach(function (m) {
      var done = state.daily.p[m.key], claimed = state.daily.c[m.key];
      html += '<div class="mission-card' + (done ? ' done' : '') + '">' +
        '<div class="m-ic">' + m.icon + '</div>' +
        '<div class="m-body"><div class="m-name">' + T(m.nameKey) + '</div>' +
        '<div class="m-reward">🍓 ' + T('reward') + ' +' + m.reward + '</div></div>' +
        (claimed ? '<span class="m-state claimed">✓ ' + T('claimed') + '</span>'
          : done ? '<button class="btn-primary sm" data-claim="' + m.key + '">' + T('claim') + '</button>'
            : '<span class="m-state">…</span>') +
        '</div>';
    });
    html += '</div>';
    // 출석
    var dd = attDoneDays(), checkedToday = state.attendance.last === todayStr();
    html += '<div class="block"><div class="block-title">' + T('attend_title') + ' <span class="mini-hint">' + T('attend_sub') + '</span></div><div class="attend-strip">';
    for (var i = 0; i < 7; i++) {
      var doneDay = i < dd, isToday = (i === dd) && !checkedToday;
      html += '<div class="attend-day' + (doneDay ? ' done' : '') + (isToday ? ' today' : '') + '">' +
        '<div class="ad-coin">' + (doneDay ? '✓' : '🍓') + '</div>' +
        '<div class="ad-n">' + T('day_n', { n: i + 1 }) + '</div>' +
        '<div class="ad-r">+' + ATTEND_REWARDS[i] + '</div></div>';
    }
    html += '</div>';
    if (checkedToday) html += '<div class="attend-done">✅ ' + T('attend_done') + ' · ' + T('streak_n', { n: state.attendance.streak }) + '</div>';
    else html += '<button class="btn-primary big" id="attendBtn">🎁 ' + T('attend_btn') + ' <span class="btn-sub">+' + ATTEND_REWARDS[dd % 7] + ' 🍓</span></button>';
    html += '</div>';
    // 도감 컬렉션
    var all = collectionList(), got = all.filter(function (p) { return isUnlocked(p.id); }).length;
    var pct = all.length ? Math.round(got / all.length * 100) : 0;
    html += '<div class="block"><div class="block-title">' + T('collection_title') + '</div>' +
      '<div class="coll-head"><span>' + T('collection_sub', { a: got, b: all.length }) + '</span><b>' + pct + '%</b></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>';
    var groups = [
      { key: 'parts_group', list: [].concat.apply([], G.CATS.map(function (c) { return G.byCat[c]; })) },
      { key: 'cat_aears', list: aearCollectibles() },
      { key: 'cat_bg', list: G.BGS },
      { key: 'cat_prop', list: G.PROPS },
      { key: 'cat_frame', list: G.FRAMES }
    ];
    groups.forEach(function (gr) {
      var g2 = gr.list.filter(function (p) { return isUnlocked(p.id); }).length;
      var pc = gr.list.length ? Math.round(g2 / gr.list.length * 100) : 0;
      html += '<div class="coll-row"><span class="coll-name">' + T(gr.key) + '</span><div class="bar small"><i style="width:' + pc + '%"></i></div><span class="coll-num">' + g2 + '/' + gr.list.length + '</span></div>';
    });
    html += '</div>';
    return html;
  }

  function renderPanel() {
    var panel = $('#panel');
    var html = '';
    if (state.tab === 'dress') html = renderDressPanel();
    else if (state.tab === 'garden') html = renderGardenPanel();
    else if (state.tab === 'photo') html = renderPhotoPanel();
    else html = renderMissionPanel();
    panel.innerHTML = html;
    panel.scrollTop = 0;
    document.querySelectorAll('#tabbar button').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === state.tab);
    });
    var mdot = $('#tabbar [data-tab="mission"] .dot');
    if (mdot) {
      var hasAtt = state.attendance.last !== todayStr();
      var hasClaim = MISSIONS.some(function (m) { return state.daily.p[m.key] && !state.daily.c[m.key]; });
      mdot.style.display = (hasAtt || hasClaim) ? 'block' : 'none';
    }
  }
  function renderAll() {
    ensureDaily();
    renderHeader(); renderScene(); renderPanel(); renderPropToolbar();
  }

  // ---------------------------------------------------------------- prop toolbar
  function renderPropToolbar() {
    var bar = $('#propToolbar');
    var p = state.props.filter(function (x) { return x.uid === state.selProp; })[0];
    if (!p || state.tab === 'photo') { bar.classList.remove('show'); return; }
    var name = '';
    if (p.custom) { var a = state.customAssets[p.custom]; name = a ? (a.name || T('myart_tab')) : ''; }
    else { var def = G.PARTS[p.id]; name = def ? G.pn(def, state.lang) : ''; }
    var rotBtns = p.custom ? '<button data-pact="rotL" title="-15°">↺</button><button data-pact="rotR" title="+15°">↻</button>' : '';
    bar.innerHTML = '<span class="pt-name">' + esc(name) + '</span>' +
      '<button data-pact="minus" title="' + T('prop_size_down') + '">−</button>' +
      '<button data-pact="plus" title="' + T('prop_size_up') + '">＋</button>' + rotBtns +
      '<button data-pact="flip" title="' + T('prop_flip') + '">⇄</button>' +
      '<button data-pact="layer" title="' + (p.front ? T('prop_to_back') : T('prop_to_front')) + '">' + (p.front ? '⬇︎' : '⬆︎') + '</button>' +
      '<button data-pact="remove" title="' + T('prop_remove') + '">✕</button>';
    bar.classList.add('show');
  }

  // ---------------------------------------------------------------- fx / toast / modal
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }
  function spawnFx(kind) {
    var layer = $('#fx'); if (!layer) return;
    var glyphs = kind === 'coin' ? ['🍓', '✨', '🍓'] : ['💗', '✨', '⭐', '💕', '🌸'];
    for (var i = 0; i < 10; i++) {
      var s = document.createElement('span');
      s.className = 'fx-p'; s.textContent = glyphs[i % glyphs.length];
      var a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
      s.style.setProperty('--dx', (Math.cos(a) * d).toFixed(0) + 'px');
      s.style.setProperty('--dy', (Math.sin(a) * d - 40).toFixed(0) + 'px');
      s.style.setProperty('--rot', (Math.random() * 80 - 40).toFixed(0) + 'deg');
      s.style.animationDelay = (Math.random() * 0.12).toFixed(2) + 's';
      layer.appendChild(s);
      setTimeout(function (el) { return function () { el.remove(); }; }(s), 1200);
    }
  }
  function openModal(html, actions) {
    var m = $('#modal');
    $('#modalCard').innerHTML = html + '<div class="modal-actions">' +
      actions.map(function (a, i) { return '<button class="' + (a.primary ? 'btn-primary' : 'btn-ghost') + '" data-mact="' + i + '"' + (a.disabled ? ' disabled' : '') + '>' + a.label + '</button>'; }).join('') + '</div>';
    m.classList.remove('hidden');
    m.onclick = function (e) {
      if (e.target === m) { closeModal(); return; }
      var b = e.target.closest('[data-mact]'); if (!b) return;
      var a = actions[Number(b.getAttribute('data-mact'))];
      closeModal();
      if (a && a.onClick) a.onClick();
    };
  }
  function closeModal() { $('#modal').classList.add('hidden'); }

  // ---------------------------------------------------------------- actions
  function addCoins(n, silent) {
    state.coins += n; save(); renderHeader();
    var chip = $('#coinChip'); chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('pop');
    if (!silent) spawnFx('coin');
  }
  function markMission(key) {
    ensureDaily();
    if (!state.daily.p[key]) { state.daily.p[key] = true; save(); }
    if (state.tab === 'mission' || state.tab === 'photo') renderPanel();
  }
  function equipPart(part, opts) {
    var o = currentOutfit();
    var cat = part.cat;
    var isCore = (cat === 'ears' || cat === 'eyes' || cat === 'mouth' || cat === 'blush');
    if (o[cat] === part.id && !isCore) o[cat] = null;
    else {
      o[cat] = part.id;
      if (cat === 'ears') o.aears = null; // 종 기본 과일귀로 교체 → 동물귀는 완전히 사라짐(겹침 0)
      if (cat === 'dress') { o.top = null; o.bottom = null; }
      if (cat === 'top' || cat === 'bottom') { if (o[cat]) o.dress = null; }
    }
    state.pendingBounce = true;
    markMission('dress');
    if (!opts || !opts.silent) { sfx.equip(); if (!isCore) spawnFx('heart'); }
    save();
    renderScene(); renderPanel();
  }
  // 볼터치 없음 — outfit.blush = 'none' (토끼·고양이·강아지 모두)
  function setNoBlush() {
    var o = currentOutfit();
    o.blush = 'none';
    state.pendingBounce = true;
    markMission('dress'); sfx.pop(); save();
    renderScene(); renderPanel();
  }
  // 볼터치 색상 변경 — outfit.blushColor (무대·썸네일·포토존 저장·localStorage 전부 반영)
  function setBlushColor(hex) {
    var o = currentOutfit();
    if (hex === 'reset' || !hex) { delete o.blushColor; }
    else if (/^#[0-9a-fA-F]{6}$/.test(hex)) {
      o.blushColor = hex;
      // 볼터치를 빼 둔 상태에서 색을 고르면 종 기본 볼터치로 살려 준다
      if (!o.blush || o.blush === 'none' || o.blush === 'blush_none') o.blush = G.DEFAULT_OUTFIT[state.species].blush;
    } else return;
    state.pendingBounce = true;
    markMission('dress'); sfx.equip(); save();
    renderScene(); renderPanel();
  }
  function openUnlock(part, after) {
    var name = G.pn(part, state.lang);
    var enough = state.coins >= part.price;
    var thumb;
    if (part.cat === 'bg') thumb = bgThumb(part);
    else if (part.cat === 'prop') thumb = propThumb(part);
    else if (part.cat === 'frame') thumb = frameThumb(part);
    else if (part.cat === 'pzsticker') thumb = '<img src="' + part.src + '" alt="" style="width:100%;height:100%;object-fit:contain">';
    else thumb = thumbSVG(part);
    var html = '<div class="unlock-thumb"' + (part.cat === 'bg' || part.cat === 'frame' ? ' style="aspect-ratio:4/5"' : '') + '>' + thumb + '</div>' +
      '<h3>' + T('unlock_title') + '</h3>' +
      '<div class="unlock-name">' + name + '</div>' +
      '<div class="unlock-price">🍓 ' + part.price + '</div>' +
      '<p class="unlock-ask">' + (enough ? T('unlock_ask', { name: name, price: part.price }) : T('not_enough', { n: part.price })) + '</p>' +
      '<div class="unlock-wallet">🍓 ' + state.coins + '</div>';
    openModal(html, [
      { label: T('cancel') },
      {
        label: T('unlock_btn'), primary: true, disabled: !enough,
        onClick: function () {
          if (state.coins < part.price) { toast(T('toast_no_coins')); return; }
          state.coins -= part.price;
          state.unlocked[part.id] = true; save(); renderHeader();
          sfx.unlock(); spawnFx('coin'); toast(T('unlocked_toast', { name: name }));
          if (after) after();
        }
      }
    ]);
  }
  function onItemClick(id) {
    var p = G.PARTS[id]; if (!p) return;
    if (!isUnlocked(id)) { openUnlock(p, function () { equipPart(p, { silent: false }); renderAll(); }); return; }
    if (id === 'blush_none') { if (!state.muted) sfx.click(); setNoBlush(); return; }
    equipPart(p);
    if (!state.muted) sfx.click();
  }

  // ---- 동물귀 ----
  function afterEarChange(msg) {
    state.pendingBounce = true;
    markMission('dress'); sfx.equip(); spawnFx('heart');
    save(); renderScene(); renderPanel();
    if (msg) toast(msg);
  }
  function setAnimalEarShape(id) {
    var sh = G.aearShape(id); if (!sh) return;
    var o = currentOutfit();
    var th = (o.aears && o.aears.theme) || sh.freeTheme || 'watermelon';
    if (!isUnlocked('aear_theme_' + th)) th = 'watermelon';
    o.aears = { shape: id, theme: th };
    afterEarChange(T('aear_on_toast', { name: G.pn(sh, state.lang) }));
  }
  function applyAnimalTheme(id) {
    var o = currentOutfit();
    var shape = (o.aears && o.aears.shape) || 'bunny';
    o.aears = { shape: shape, theme: id };
    afterEarChange(T('aear_on_toast', { name: G.pn(G.aearTheme(id), state.lang) }));
  }
  function setAnimalEarTheme(id) {
    var th = G.aearTheme(id); if (!th) return;
    var key = 'aear_theme_' + id;
    if (!isUnlocked(key)) {
      var part = { id: key, cat: 'aear_theme', price: th.price, n: th.n, draw: function () { return G.aearThemeBadge(th, 42); } };
      openUnlock(part, function () { applyAnimalTheme(id); renderAll(); });
      return;
    }
    applyAnimalTheme(id);
  }
  function clearAnimalEars() { var o = currentOutfit(); o.aears = null; afterEarChange(T('aear_reset')); }

  function switchSpecies(sp) {
    if (state.species === sp) return;
    state.species = sp; state.selProp = null;
    state.pendingBounce = true;
    sfx.pop(); spawnFx('heart');
    save(); renderScene(); renderPanel(); renderPropToolbar(); renderHeader();
  }
  function selectBg(id) {
    var b = G.PARTS[id]; if (!b) return;
    if (!isUnlocked(id)) { openUnlock(b, function () { state.bg = id; if (state.customBg) state.customBg.on = false; sfx.equip(); save(); renderAll(); }); return; }
    state.bg = id; if (state.customBg) state.customBg.on = false;
    sfx.equip(); save(); renderScene(); renderPanel();
  }
  function clickPropCard(id) {
    var p = G.PARTS[id]; if (!p) return;
    if (!isUnlocked(id)) { openUnlock(p, function () { addPropToGarden(id); renderAll(); }); return; }
    addPropToGarden(id);
  }
  function addPropToGarden(id) {
    var n = state.props.length;
    var sideX = (n % 2 === 0) ? 108 : 404;
    var p = { uid: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 999), id: id, x: sideX + Math.round(Math.random() * 36 - 18), y: 600, s: 0.95, rot: 0, flip: n % 2 === 1, front: false };
    state.props.push(p); state.selProp = p.uid;
    state.pendingBounce = false;
    markMission('garden'); sfx.pop();
    var def = G.PARTS[id];
    toast(T('prop_added_toast', { name: G.pn(def, state.lang) }));
    save(); renderScene(); renderPropToolbar();
    if (state.tab === 'dress') renderPanel();
  }
  function onFrameClick(id) {
    var f = G.PARTS[id]; if (!f) return;
    if (!isUnlocked(id)) { openUnlock(f, function () { state.photo.frame = id; sfx.equip(); save(); renderScene(); renderPanel(); }); return; }
    state.photo.frame = id; sfx.equip(); save(); renderScene(); renderPanel();
  }
  function toggleSticker(id) {
    state.photo.stickers[id] = !state.photo.stickers[id];
    sfx.click(); save(); renderScene(); renderPanel();
  }
  function claimMission(key) {
    var m = MISSIONS.filter(function (x) { return x.key === key; })[0]; if (!m) return;
    if (!state.daily.p[key] || state.daily.c[key]) return;
    state.daily.c[key] = true;
    addCoins(m.reward); sfx.coin(); toast(T('toast_coin', { n: m.reward }));
    save(); renderScene(); renderPanel();
  }
  function claimAttendance() {
    var today = todayStr();
    if (state.attendance.last === today) return;
    var y = yesterdayStr();
    var streak = (state.attendance.last === y) ? state.attendance.streak + 1 : 1;
    var idx = (streak - 1) % 7;
    var reward = ATTEND_REWARDS[idx];
    state.attendance = { last: today, streak: streak };
    addCoins(reward); sfx.unlock(); toast(T('toast_coin', { n: reward }) + ' ' + T('streak_n', { n: streak }));
    save(); renderScene(); renderPanel();
  }
  function randomOutfit() {
    var o = currentOutfit();
    function pick(cat) { var l = itemsFor(cat).filter(function (p) { return isUnlocked(p.id) && p.id !== 'blush_none'; }); return l.length ? shufflePick(l).id : null; }
    o.ears = pick('ears') || o.ears;
    o.eyes = pick('eyes') || o.eyes;
    o.mouth = pick('mouth') || o.mouth;
    o.blush = pick('blush') || o.blush;
    o.shoes = Math.random() < 0.8 ? pick('shoes') : null;
    o.hat = Math.random() < 0.8 ? pick('hat') : null;
    o.acc = Math.random() < 0.55 ? pick('acc') : null;
    o.item = Math.random() < 0.6 ? pick('item') : null;
    if (Math.random() < 0.45) { o.dress = pick('dress'); o.top = null; o.bottom = null; }
    else { o.dress = null; o.top = Math.random() < 0.85 ? pick('top') : null; o.bottom = Math.random() < 0.9 ? pick('bottom') : null; }
    if (Math.random() < 0.32 && G.AEAR_THEMES) {
      var themes = G.AEAR_THEMES.filter(function (t) { return isUnlocked('aear_theme_' + t.id); });
      if (themes.length) o.aears = { shape: shufflePick(G.AEAR_SHAPES).id, theme: shufflePick(themes).id };
    } else o.aears = null;
    state.pendingBounce = true; markMission('dress');
    sfx.equip(); spawnFx('heart'); toast(T('random_done'));
    save(); renderScene(); renderPanel();
  }
  function resetOutfit() {
    var sp = state.species;
    state.outfits[sp] = cloneOutfit(G.DEFAULT_OUTFIT[sp]);
    state.pendingBounce = true;
    sfx.pop(); toast(T('reset_done'));
    save(); renderScene(); renderPanel();
  }

  // ---------------------------------------------------------------- photo export
  function buildPhotoSVG() {
    var sq = state.photo.ratio === '11';
    var HH = sq ? 512 : 640;
    var vb = sq ? '0 64 512 512' : '0 0 512 640';
    var body = (sq ? '<g transform="translate(0 -64)">' : '<g>') + sceneLayers() + '</g>' + overlaySVG(512, HH);
    return '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="' + HH + '" viewBox="' + vb + '">' + body + '</svg>';
  }
  function savePhoto() {
    if (!G.charsLoaded()) { G.onCharsReady(function () { savePhoto(); }); return; }
    var btn = $('#savePhoto'); if (btn) { btn.disabled = true; btn.textContent = '⏳ ' + T('photo_saving'); }
    var sq = state.photo.ratio === '11';
    var outW = 1080, outH = sq ? 1080 : 1350;
    var svgStr = buildPhotoSVG();
    var url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
    var img = new Image();
    img.onload = function () {
      try {
        var cv = document.createElement('canvas'); cv.width = outW; cv.height = outH;
        var ctx = cv.getContext('2d');
        ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, outW, outH);
        ctx.drawImage(img, 0, 0, outW, outH);
        cv.toBlob(function (blob) {
          if (!blob) { photoFail(); return; }
          var name = 'fruitrabbit-garden-' + dateStr(new Date()).replace(/-/g, '') + (sq ? '-square' : '') + '.png';
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = name;
          document.body.appendChild(a); a.click();
          setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
          if (!state.muted) { sfx.camera(); setTimeout(function () { sfx.success(); }, 180); }
          spawnFx('heart');
          toast(T('photo_saved') + ' · ' + (sq ? T('photo_note_sq') : T('photo_note')));
          markMission('photo');
          save(); renderScene(); renderPanel();
        }, 'image/png');
      } catch (e) { photoFail(); }
    };
    img.onerror = photoFail;
    img.src = url;
    function photoFail() {
      toast('⚠️ ' + T('photo_save') + ' ✕');
      var b = $('#savePhoto'); if (b) { b.disabled = false; b.innerHTML = '📸 ' + T('photo_save'); }
    }
  }

  // ---------------------------------------------------------------- custom upload (내 그림)
  function processPending() {
    if (!pendingUpload) return;
    try {
      pendingUpload.processed = G.Upload.process(pendingUpload.img, { autoRemove: pendingUpload.opts.autoRemove, sens: pendingUpload.opts.sens, maxDim: 560 });
    } catch (e) {
      toast(T('myart_read_fail'));
      pendingUpload = null;
    }
  }
  function updatePendingPreviewDom() {
    if (!pendingUpload || !pendingUpload.processed) return;
    var img = $('#upPreviewImg'), info = $('#upInfo');
    var pr = pendingUpload.processed, pu = pendingUpload;
    if (img) img.src = pu.showOrig ? pu.origUrl : pr.dataUrl;
    if (info) info.textContent = pr.hadAlpha ? T('myart_info_alpha', { w: pr.w, h: pr.h }) : (pu.opts.autoRemove ? T('myart_info_cut', { w: pr.w, h: pr.h }) : T('myart_info_nocut', { w: pr.w, h: pr.h }));
  }
  var sensTimer = null;
  function handleFile(file) {
    if (!file) return;
    if (!/^image\//.test(file.type)) { toast(T('myart_read_fail')); return; }
    G.Upload.fileToDataUrl(file).then(function (url) {
      return G.Upload.loadImage(url).then(function (im) {
        pendingUpload = {
          name: (file.name || 'my-art').replace(/\.[^.]+$/, '').slice(0, 24),
          origUrl: url, origW: im.naturalWidth, origH: im.naturalHeight, img: im,
          opts: { autoRemove: true, sens: 0.55 }, showOrig: false, processed: null
        };
        processPending();
        if (pendingUpload) {
          sfx.pop(); renderPanel();
          setTimeout(function () { var pb = document.querySelector('.pending-box'); if (pb && pb.scrollIntoView) pb.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60);
        }
      });
    }).catch(function () { toast(T('myart_read_fail')); });
  }  function commitUpload(mode) {
    if (!pendingUpload || !pendingUpload.processed) return;
    var assets = state.customAssets;
    if (Object.keys(assets).length >= MAX_CUSTOM) { toast(T('myart_limit')); return; }
    var pr = pendingUpload.processed;
    var id = 'c' + Date.now().toString(36) + Math.floor(Math.random() * 90 + 10);
    assets[id] = { src: pr.dataUrl, w: pr.w, h: pr.h, name: pendingUpload.name };
    if (mode === 'layer') {
      var p = { uid: 'p' + Date.now().toString(36), custom: id, x: 256, y: 330, s: 1, rot: 0, flip: false, front: true };
      state.props.push(p); state.selProp = p.uid;
      state.pendingBounce = false;
      markMission('dress'); sfx.unlock(); spawnFx('heart');
      toast(T('myart_added'));
    } else {
      state.customBg = { asset: id, fit: 'cover', bright: 1, pastel: 0.18, on: true };
      markMission('garden'); sfx.equip();
      toast(T('myart_bg_set'));
    }
    pendingUpload = null;
    save(); renderScene(); renderPanel(); renderPropToolbar();
  }
  function addAssetToCanvas(id) {
    var a = state.customAssets[id]; if (!a) return;
    var p = { uid: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 90), custom: id, x: 256, y: 330, s: 1, rot: 0, flip: false, front: true };
    state.props.push(p); state.selProp = p.uid;
    markMission('dress'); sfx.pop(); toast(T('myart_added'));
    save(); renderScene(); renderPanel(); renderPropToolbar();
  }
  function setAssetAsBg(id) {
    if (!state.customAssets[id]) return;
    state.customBg = { asset: id, fit: 'cover', bright: 1, pastel: 0.18, on: true };
    markMission('garden'); sfx.equip(); toast(T('myart_bg_set'));
    save(); renderScene(); renderPanel(); renderPropToolbar();
  }
  function deleteAsset(id) {
    delete state.customAssets[id];
    state.props = state.props.filter(function (p) { return p.custom !== id; });
    if (state.customBg && state.customBg.asset === id) state.customBg = null;
    if (state.selProp && !state.props.some(function (p) { return p.uid === state.selProp; })) state.selProp = null;
    sfx.click(); save(); renderScene(); renderPanel(); renderPropToolbar();
  }
  function downloadCutPng() {
    if (!pendingUpload || !pendingUpload.processed) return;
    var a = document.createElement('a');
    a.href = pendingUpload.processed.dataUrl;
    a.download = (pendingUpload.name || 'my-art') + '-cutout.png';
    document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); }, 500);
    toast(T('myart_saved_png'));
    sfx.click();
  }

  // ---------------------------------------------------------------- drag & drop props
  var drag = null;
  function svgPoint(e) {
    var pt = scene.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    var m = scene.getScreenCTM(); if (!m) return { x: 0, y: 0 };
    var p = pt.matrixTransform(m.inverse()); return { x: p.x, y: p.y };
  }
  function bindScene() {
    scene.addEventListener('pointerdown', function (e) {
      var g = e.target.closest ? e.target.closest('.prop') : null;
      if (g) {
        var uid = g.getAttribute('data-pid');
        state.selProp = uid; renderPropToolbar();
        scene.querySelectorAll('.prop').forEach(function (el) { el.classList.toggle('sel', el.getAttribute('data-pid') === uid); });
        if (state.tab === 'dress' && state.cat === 'myart') renderPanel();
        var p = state.props.filter(function (x) { return x.uid === uid; })[0]; if (!p) return;
        var pt = svgPoint(e);
        drag = { uid: uid, dx: p.x - pt.x, dy: p.y - pt.y, el: g, moved: false };
        try { g.setPointerCapture(e.pointerId); } catch (err) { }
        e.preventDefault();
      } else if (state.selProp) {
        state.selProp = null; renderPropToolbar();
        scene.querySelectorAll('.prop').forEach(function (el) { el.classList.remove('sel'); });
        if (state.tab === 'dress' && state.cat === 'myart') renderPanel();
      }
    });
    scene.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var pt = svgPoint(e);
      var p = state.props.filter(function (x) { return x.uid === drag.uid; })[0]; if (!p) return;
      p.x = Math.max(16, Math.min(496, Math.round(pt.x + drag.dx)));
      p.y = Math.max(40, Math.min(624, Math.round(pt.y + drag.dy)));
      drag.el.setAttribute('transform', propTransform(p));
      drag.moved = true;
    });
    function endDrag() {
      if (!drag) return;
      var moved = drag.moved, uid = drag.uid; drag = null;
      if (moved) {
        var p = state.props.filter(function (x) { return x.uid === uid; })[0];
        if (p) {
          if (!p.custom) markMission('garden'); else markMission('dress');
          save(); renderScene(); renderPropToolbar();
        }
      }
    }
    scene.addEventListener('pointerup', endDrag);
    scene.addEventListener('pointercancel', endDrag);
  }

  // ---------------------------------------------------------------- UI events
  var livePropId = null;
  function bindUI() {
    $('#tabbar').addEventListener('click', function (e) {
      var b = e.target.closest('[data-tab]'); if (!b) return;
      state.tab = b.getAttribute('data-tab');
      if (state.tab === 'photo') state.selProp = null;
      sfx.click(); renderScene(); renderPanel(); renderPropToolbar();
    });
    $('#panel').addEventListener('click', function (e) {
      var el;
      if ((el = e.target.closest('[data-species]'))) { switchSpecies(el.getAttribute('data-species')); return; }
      if ((el = e.target.closest('[data-cat]'))) { state.cat = el.getAttribute('data-cat'); sfx.click(); renderPanel(); return; }
      if ((el = e.target.closest('.item-card[data-id]'))) { onItemClick(el.getAttribute('data-id')); return; }
      if ((el = e.target.closest('[data-blushcolor]'))) { setBlushColor(el.getAttribute('data-blushcolor')); return; }
      if ((el = e.target.closest('[data-aeshape]'))) { setAnimalEarShape(el.getAttribute('data-aeshape')); return; }
      if ((el = e.target.closest('[data-aetheme]'))) { setAnimalEarTheme(el.getAttribute('data-aetheme')); return; }
      if (e.target.closest('[data-aeclear]')) { clearAnimalEars(); return; }
      if ((el = e.target.closest('[data-bg]'))) { selectBg(el.getAttribute('data-bg')); return; }
      if (e.target.closest('[data-bgcustom]')) { if (state.customBg) state.customBg.on = true; sfx.equip(); save(); renderScene(); renderPanel(); return; }
      if ((el = e.target.closest('[data-prop]'))) { clickPropCard(el.getAttribute('data-prop')); return; }
      if ((el = e.target.closest('[data-frame]'))) { onFrameClick(el.getAttribute('data-frame')); return; }
      if ((el = e.target.closest('[data-sticker]'))) { toggleSticker(el.getAttribute('data-sticker')); return; }
      if ((el = e.target.closest('[data-claim]'))) { claimMission(el.getAttribute('data-claim')); return; }
      if ((el = e.target.closest('[data-ratio]'))) { state.photo.ratio = el.getAttribute('data-ratio'); sfx.click(); save(); renderScene(); renderPanel(); return; }
      if (e.target.closest('#attendBtn')) { claimAttendance(); return; }
      if (e.target.closest('#savePhoto')) { savePhoto(); return; }
      // ---- 내 그림 ----
      if ((el = e.target.closest('[data-upload-mode]'))) { commitUpload(el.getAttribute('data-upload-mode')); return; }
      if (e.target.closest('#saveCutPng')) { downloadCutPng(); return; }
      if ((el = e.target.closest('[data-asset-layer]'))) { addAssetToCanvas(el.getAttribute('data-asset-layer')); return; }
      if ((el = e.target.closest('[data-asset-bg]'))) { setAssetAsBg(el.getAttribute('data-asset-bg')); return; }
      if ((el = e.target.closest('[data-asset-del]'))) { deleteAsset(el.getAttribute('data-asset-del')); return; }
      if ((el = e.target.closest('[data-bgfit]'))) { if (state.customBg) { state.customBg.fit = el.getAttribute('data-bgfit'); sfx.click(); save(); renderScene(); renderPanel(); } return; }
      if (e.target.closest('[data-cpbg="off"]')) { state.customBg = null; sfx.click(); save(); renderScene(); renderPanel(); return; }
      if ((el = e.target.closest('[data-cp]'))) {
        var sp = state.props.filter(function (x) { return x.uid === state.selProp; })[0]; if (!sp) return;
        var act = el.getAttribute('data-cp');
        if (act === 'flip') sp.flip = !sp.flip;
        else if (act === 'layer') sp.front = !sp.front;
        else if (act === 'remove') { state.props = state.props.filter(function (x) { return x.uid !== sp.uid; }); state.selProp = null; }
        sfx.click(); save(); renderScene(); renderPropToolbar(); renderPanel(); return;
      }
    });
    $('#panel').addEventListener('change', function (e) {
      var t = e.target; if (!t) return;
      if (t.id === 'dateToggle') { state.photo.date = t.checked; sfx.click(); save(); renderScene(); return; }
      if (t.id === 'blushColorPicker') { setBlushColor(String(t.value || '').toLowerCase()); return; }
      if (t.id === 'fileInput') { handleFile(t.files && t.files[0]); return; }      if (t.id === 'autoRemove' && pendingUpload) { pendingUpload.opts.autoRemove = t.checked; processPending(); if (pendingUpload) renderPanel(); return; }
      if (t.id === 'previewOrig' && pendingUpload) { pendingUpload.showOrig = t.checked; updatePendingPreviewDom(); return; }
      if (t.id === 'sensRange' && pendingUpload) { pendingUpload.opts.sens = Number(t.value); processPending(); updatePendingPreviewDom(); return; }
      if (t.id === 'cpScale' || t.id === 'cpRot' || t.id === 'bgBright' || t.id === 'bgPastel') { save(); return; }
    });
    $('#panel').addEventListener('input', function (e) {
      var t = e.target; if (!t) return;
      if (t.id === 'sensRange' && pendingUpload) {
        pendingUpload.opts.sens = Number(t.value);
        var sv = $('#sensVal'); if (sv) sv.textContent = Math.round(pendingUpload.opts.sens * 100) + '%';
        clearTimeout(sensTimer);
        sensTimer = setTimeout(function () {
          if (!pendingUpload) return;
          processPending(); updatePendingPreviewDom();
        }, 180);
        return;
      }
      if (t.id === 'cpScale' || t.id === 'cpRot') {
        var sp = state.props.filter(function (x) { return x.uid === state.selProp; })[0]; if (!sp) return;
        if (t.id === 'cpScale') { sp.s = Number(t.value); var v = $('#cpScaleVal'); if (v) v.textContent = Math.round(sp.s * 100) + '%'; }
        else { sp.rot = Number(t.value); var v2 = $('#cpRotVal'); if (v2) v2.textContent = Math.round(sp.rot) + '°'; }
        var g = scene.querySelector('.prop.sel'); if (g) g.setAttribute('transform', propTransform(sp));
        return;
      }
      if (t.id === 'bgBright' || t.id === 'bgPastel') {
        if (!state.customBg) return;
        if (t.id === 'bgBright') { state.customBg.bright = Number(t.value); var bb = $('#bgBrightVal'); if (bb) bb.textContent = Math.round(state.customBg.bright * 100) + '%'; }
        else { state.customBg.pastel = Number(t.value); var bp = $('#bgPastelVal'); if (bp) bp.textContent = Math.round(state.customBg.pastel * 100) + '%'; }
        renderScene();
        return;
      }
    });
    $('#propToolbar').addEventListener('click', function (e) {
      var b = e.target.closest('[data-pact]'); if (!b) return;
      var p = state.props.filter(function (x) { return x.uid === state.selProp; })[0]; if (!p) return;
      var act = b.getAttribute('data-pact');
      var minS = p.custom ? 0.2 : 0.5, maxS = p.custom ? 3 : 1.6;
      if (act === 'minus') p.s = Math.max(minS, +(p.s - 0.1).toFixed(2));
      else if (act === 'plus') p.s = Math.min(maxS, +(p.s + 0.1).toFixed(2));
      else if (act === 'rotL') p.rot = Math.round(((p.rot || 0) - 15 + 540) % 360 - 180);
      else if (act === 'rotR') p.rot = Math.round(((p.rot || 0) + 15 + 540) % 360 - 180);
      else if (act === 'flip') p.flip = !p.flip;
      else if (act === 'layer') p.front = !p.front;
      else if (act === 'remove') { state.props = state.props.filter(function (x) { return x.uid !== p.uid; }); state.selProp = null; }
      sfx.click(); save(); renderScene(); renderPropToolbar();
      if (state.tab === 'dress' && state.cat === 'myart') renderPanel();
    });
    $('#btnRandom').addEventListener('click', randomOutfit);
    $('#btnReset').addEventListener('click', resetOutfit);
    $('#btnPhotoJump').addEventListener('click', function () { state.tab = 'photo'; sfx.click(); renderScene(); renderPanel(); renderPropToolbar(); });
    $('#soundBtn').addEventListener('click', function () { state.muted = !state.muted; save(); renderHeader(); if (!state.muted) sfx.click(); });
    // 표준 포토존 (헤더 📷 아이콘) — 카메라/앨범/가든 배경 + 과일토끼 스티커 21종(1종 무료·나머지 코인 해금)
    var pb = $('#photoBtn');
    if (pb) pb.addEventListener('click', function () {
      if (!G.PhotoZone) return;
      sfx.click();
      G.PhotoZone.open({
        t: T,
        sfx: {
          click: function () { sfx.click(); },
          pop: function () { sfx.pop(); },
          success: function () { sfx.success(); }
        },
        isMuted: function () { return state.muted; },
        getBg: function () {
          var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="512" height="640" viewBox="0 0 512 640"><g>' + sceneLayers() + '</g></svg>';
          return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
        },
        isUnlocked: function (key) { return !!state.unlocked[key]; },
        requestUnlock: function (st, done) {
          var nm = T(st.nameKey);
          var part = { id: st.key, cat: 'pzsticker', price: st.price, src: st.src, n: { ko: nm, en: nm, ja: nm, zh: nm, vi: nm } };
          openUnlock(part, function () { if (done) done(); });
        }
      });
    });
    $('#langBtn').addEventListener('click', function () {
      var html = '<h3>🌐 Language</h3><div class="lang-list">' +
        G.LANGS.map(function (l) { return '<button class="lang-item' + (l.code === state.lang ? ' active' : '') + '" data-lang="' + l.code + '">' + l.label + '</button>'; }).join('') + '</div>';
      openModal(html, [{ label: T('close') }]);
      $('#modalCard').querySelectorAll('[data-lang]').forEach(function (b) {
        b.addEventListener('click', function () { state.lang = b.getAttribute('data-lang'); save(); closeModal(); sfx.click(); renderAll(); });
      });
    });
    $('#helpBtn').addEventListener('click', function () {
      var body = (G.UI[state.lang].help_body || G.UI.ko.help_body).map(function (l) { return '<li>' + l + '</li>'; }).join('');
      openModal('<h3>💡 ' + T('help_title') + '</h3><ul class="help-list">' + body + '</ul>', [{ label: T('close'), primary: true }]);
    });
    $('#modal').addEventListener('click', function (e) { if (e.target === $('#modal')) closeModal(); });
    bindScene();
  }

  // ---------------------------------------------------------------- init
  load();
  bindUI();
  renderAll();
  if (G.preloadChars) G.preloadChars(function () { renderScene(); if (state.tab === 'dress') renderPanel(); });
  try {
    if (!localStorage.getItem(LS_KEY + '-seen')) {
      localStorage.setItem(LS_KEY + '-seen', '1');
      setTimeout(function () { $('#helpBtn').click(); }, 400);
    }
  } catch (e) { }
})();
