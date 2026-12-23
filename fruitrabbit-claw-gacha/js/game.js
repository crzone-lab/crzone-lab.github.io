/* FruitRabbit 3D Claw & Gacha — 게임 상태 · UI · 이벤트 */
(function () {
  'use strict';
  var T = window.THREE;
  var PL = window.CLAW_PLUSH;
  var I18N = window.CLAW_I18N;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  // ---------------------------------------------------------------- machine stats
  var MACHINE_COST = {
    mini: { ticket: 1, coins: 60 },
    standard: { ticket: 1, coins: 100 },
    jumbo: { ticket: 2, coins: 200 },
    gacha: { ticket: 1, coins: 100 }
  };
  var MACHINE_TYPEKEY = { mini: 't_mini', standard: 't_standard', jumbo: 't_jumbo', gacha: 't_gacha' };
  var MACHINE_NAMEKEY = { mini: 'm_mini', standard: 'm_standard', jumbo: 'm_jumbo', gacha: 'm_gacha' };
  var MACHINE_DESCKEY = { mini: 'd_mini', standard: 'd_standard', jumbo: 'd_jumbo', gacha: 'd_gacha' };
  var MACHINE_WEIGHT = { mini: 25, standard: 30, jumbo: 15, gacha: 30 };
  var RARITY_FRAG = { normal: 1, rare: 3, sr: 8, jackpot: 20 };
  var RARITY_KEY = { normal: 'r_normal', rare: 'r_rare', sr: 'r_sr', jackpot: 'r_jackpot' };
  var RARITY_ORDER = { normal: 0, rare: 1, sr: 2, jackpot: 3 };
  var SAVE_KEY = 'fruitrabbit-claw-gacha-v1';
  var CONSOLATION = { mini: 20, standard: 30, jumbo: 60 };
  var UPGRADE_LIST = [
    { id: 'base', key: 'upBase', descKey: 'upBaseDesc', cost: null },
    { id: 'wide', key: 'upWide', descKey: 'upWideDesc', cost: { frag: 20, coins: 300 } },
    { id: 'sticky', key: 'upSticky', descKey: 'upStickyDesc', cost: { frag: 30, coins: 600 } },
    { id: 'magnet', key: 'upMagnet', descKey: 'upMagnetDesc', cost: { frag: 40, coins: 900 } }
  ];
  var STICKER_FILES = [
    'sticker1.png', 'sticker2.png', 'sticker20.png', 'sticker21.png', 'sticker22.png', 'sticker23.png', 'sticker24.png',
    'sticker25.png', 'sticker14.png', 'sticker15.png', 'sticker16.png', 'sticker17.png', 'sticker18.png', 'sticker19.png',
    'sticker5.png', 'sticker6.png', 'sticker7.png', 'sticker8.png', 'sticker12.png', 'butterfly01.png', 'butterfly02.png'
  ].map(function (f, i) { return { src: 'assets/photozone/stickers/' + f, req: i * 8 }; });

  // ---------------------------------------------------------------- utils
  function dayKeyOf(ts) {
    var d = new Date(ts - 5 * 3600 * 1000);
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function dayIndexOf(ts) { return Math.floor((ts - 5 * 3600 * 1000) / 86400000); }
  function nextResetTs(now) {
    var d = new Date(now - 5 * 3600 * 1000);
    d.setHours(24, 0, 0, 0);
    return d.getTime() + 5 * 3600 * 1000;
  }
  function fmt(n) { n = Math.floor(n); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function hhmmss(ms) {
    var s = Math.max(0, Math.floor(ms / 1000));
    var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m + ':' + (sec < 10 ? '0' : '') + sec;
  }
  function detectLang() {
    var l = (navigator.language || 'ko').toLowerCase();
    if (l.indexOf('ko') === 0) return 'ko';
    if (l.indexOf('ja') === 0) return 'ja';
    if (l.indexOf('zh') === 0) return 'zh';
    if (l.indexOf('vi') === 0) return 'vi';
    if (l.indexOf('es') === 0) return 'es';
    if (l.indexOf('en') === 0) return 'en';
    return 'ko';
  }

  // ---------------------------------------------------------------- state
  var state = null;
  var engine = null;
  var pz = null;
  var capsuleShow = null;
  var lang = 'ko';
  var currentSheet = null;
  var busy = false;
  var lastHudStr = '';
  var shakeTimer = null;
  // v1.1: 조이스틱(터치) + 키보드(방향키/WASD) 입력을 합쳐 집게에 전달
  var joyVec = { x: 0, y: 0 }, keyVec = { x: 0, y: 0 }, keysDown = {};
  function applyStick() {
    if (!engine || !engine.setStick) return;
    engine.setStick(Math.max(-1, Math.min(1, joyVec.x + keyVec.x)), Math.max(-1, Math.min(1, joyVec.y + keyVec.y)));
  }

  function defaultState(now) {
    return {
      v: 1, coins: 300, tickets: 3, fragments: 0, rubies: 0, level: 1,
      collection: {}, discovered: {}, customIds: [], toysInMachine: [],
      upgrades: { wide: { owned: false }, sticky: { owned: false }, magnet: { owned: false } },
      equipped: { mini: 'base', standard: 'base', jumbo: 'base' },
      machine: 'standard', assigned: 'standard', lastSessionTs: 0,
      day: dayKeyOf(now), lastTs: now,
      pity: { rare: 0, jackpot: 0 }, failStreak: 0, gauge: 0,
      assignedFreeUsed: false, firstCapsule: false,
      stats: { pulls: 0, jackpots: 0 },
      settings: { sound: true, vib: true, quality: 'mid' },
      rerollFree: 1, consecutive: { machine: '', count: 0 },
      tutorialDone: false, dayIndex: dayIndexOf(now)
    };
  }
  function loadState() {
    var now = Date.now();
    var s = defaultState(now);
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        Object.keys(p).forEach(function (k) { if (k === 'settings' || k === 'upgrades' || k === 'equipped' || k === 'pity' || k === 'stats' || k === 'consecutive') { s[k] = Object.assign(s[k], p[k]); } else s[k] = p[k]; });
      }
    } catch (e) { /* ignore */ }
    return s;
  }
  function saveNow(ts) {
    if (!state) return;
    state.lastTs = ts || Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
  }

  // ---------------------------------------------------------------- i18n
  function t(key, params) {
    var d = I18N[lang] || I18N.ko;
    var s = (d[key] !== undefined ? d[key] : (I18N.ko[key] !== undefined ? I18N.ko[key] : key));
    if (params) {
      Object.keys(params).forEach(function (k) { s = s.replace('{' + k + '}', params[k]); });
    }
    return s;
  }
  function applyStaticI18n() {
    $$('[data-i18n]').forEach(function (el) {
      var k = el.getAttribute('data-i18n'); if (!k) return;
      el.textContent = t(k);
    });
    $$('[data-i18n-title]').forEach(function (el) { el.title = t(el.getAttribute('data-i18n-title')); });
    document.documentElement.lang = lang === 'zh' ? 'zh-Hant' : lang;
    document.title = t('appTitle');
  }
  function setLang(l) {
    if (I18N[l]) lang = l;
    state.lang = lang; saveNow();
    applyStaticI18n();
    updateHud(true); refreshMarquee();
    if (currentSheet) openSheet(currentSheet);
    if (pz && pz.isOpen()) pz.refreshLang();
  }

  // ---------------------------------------------------------------- jackpot day
  // 크레인 3종 → 실제 봉제인형(kind 'plush') 중 오늘의 대박, 캡슐 가차 → 아트토이 피규어(kind 'figure') 중 오늘의 대박
  function kindOfMachine(m) { return m === 'gacha' ? 'figure' : 'plush'; }
  function todayJackpotId(kind, ts) {
    var ids = PL.superRareIds(kind || 'plush');
    if (!ids.length) ids = PL.superRareIds();
    var di = dayIndexOf(ts || Date.now());
    return ids[((di * 7 + 3) % ids.length + ids.length) % ids.length];
  }
  function nextJackpotId(kind, ts) {
    var ids = PL.superRareIds(kind || 'plush');
    if (!ids.length) ids = PL.superRareIds();
    var di = dayIndexOf(ts || Date.now()) + 1;
    return ids[((di * 7 + 3) % ids.length + ids.length) % ids.length];
  }
  function jackpotItem(kind) { return PL.byId(todayJackpotId(kind || 'plush')); }

  // ---------------------------------------------------------------- derived stats
  function shelfScore() {
    var S = 0; var ids = Object.keys(state.discovered);
    for (var i = 0; i < ids.length; i++) {
      var id = ids[i]; var p = PL.pointsOf(id);
      var cnt = state.collection[id] || 0;
      S += p + Math.max(0, cnt - 1) * 1;
    }
    return S;
  }
  function level() { return Math.max(1, Math.min(10, state.level || 1)); }
  function coinsPerMin() { return (2 + 0.4 * shelfScore()) * (1 + 0.15 * (level() - 1)); }
  function offlineCapH() { return Math.min(8, 4 + 0.5 * (level() - 1)); }
  function levelUpCost() { var L = level(); return L >= 10 ? 0 : 250 * L * L; }
  function feverCount() {
    var base = 3 + Math.min(4, Math.floor(shelfScore() / 40) + Math.floor(level() / 3));
    if (state.machine === 'mini') base -= 1;
    if (state.machine === 'jumbo') base += 1;
    return Math.max(3, Math.min(7, base));
  }
  function unlockedStickers() { return Math.max(1, Math.min(STICKER_FILES.length, 1 + Math.floor(shelfScore() / 8))); }
  function customItems() {
    return state.customIds.map(function (id) { return PL.byId(id); }).filter(Boolean);
  }

  // ---------------------------------------------------------------- audio / haptics
  function sfxAllowed() { return state && state.settings.sound; }
  var SFX = window.ClawSfx;
  function sfx(name, a) {
    if (!SFX || !sfxAllowed()) return;
    try { SFX.resume(); if (SFX[name]) SFX[name](a); } catch (e) { /* ignore */ }
  }
  function vibe(p) { if (SFX && state.settings.vib) { try { SFX.vibrate(p); } catch (e) { /* ignore */ } } }

  // ---------------------------------------------------------------- toast / big text / confetti
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2400);
  }
  function bigText(text, cls, ms) {
    var el = $('#bigText'); if (!el) return;
    el.textContent = text; el.className = 'big-text show ' + (cls || '');
    clearTimeout(bigText._t); bigText._t = setTimeout(function () { el.className = 'big-text'; }, ms || 1200);
  }
  function confetti(n) {
    var box = $('#confetti'); if (!box) return;
    box.innerHTML = '';
    var colors = ['#ff3fa4', '#22e6ff', '#ffe066', '#b79cff', '#4fffd2', '#ff8a2b'];
    for (var i = 0; i < (n || 60); i++) {
      var s = document.createElement('i');
      s.style.left = (Math.random() * 100) + '%';
      s.style.background = colors[i % colors.length];
      s.style.animationDelay = (Math.random() * 0.4) + 's';
      s.style.transform = 'rotate(' + (Math.random() * 360) + 'deg)';
      s.style.width = (5 + Math.random() * 6) + 'px'; s.style.height = (8 + Math.random() * 8) + 'px';
      box.appendChild(s);
    }
    clearTimeout(confetti._t);
    confetti._t = setTimeout(function () { box.innerHTML = ''; }, 3200);
  }

  // ---------------------------------------------------------------- machine assignment
  function weightedPick(weights) {
    var keys = Object.keys(weights), sum = 0;
    keys.forEach(function (k) { sum += Math.max(0, weights[k]); });
    var r = Math.random() * sum;
    for (var i = 0; i < keys.length; i++) { r -= Math.max(0, weights[i]); if (r <= 0) return keys[i]; }
    return keys[keys.length - 1];
  }
  function assignMachine(initial) {
    var now = Date.now();
    var type;
    if (!state.tutorialDone) { type = 'standard'; state.tutorialDone = true; }
    else {
      var wts = Object.assign({}, MACHINE_WEIGHT);
      if (state.consecutive.count >= 3 && wts[state.consecutive.machine] !== undefined) wts[state.consecutive.machine] = 0;
      if (initial) wts[state.machine] = Math.max(0, wts[state.machine] * 0.3);
      type = weightedPick(wts);
    }
    state.assigned = type;
    if (state.consecutive.machine === type) state.consecutive.count++; else { state.consecutive.machine = type; state.consecutive.count = 1; }
    state.lastSessionTs = now;
    return type;
  }

  // ---------------------------------------------------------------- collection
  function addToCollection(id) {
    var it = PL.byId(id) || { id: id, rarity: 'normal', names: { ko: id } };
    var isNew = !state.discovered[id];
    if (isNew) state.discovered[id] = 1;
    state.collection[id] = (state.collection[id] || 0) + 1;
    var rarity = it.rarity || 'normal';
    var frag = isNew ? 0 : (RARITY_FRAG[rarity] || 1);
    state.fragments += frag;
    return { id: id, item: it, rarity: rarity, isNew: isNew, frag: frag, name: PL.name(it, lang) };
  }

  // ---------------------------------------------------------------- pay
  function playCost() { return MACHINE_COST[state.machine] || MACHINE_COST.standard; }
  function isFreePlay() {
    return state.machine === state.assigned && !state.assignedFreeUsed;
  }
  function canAfford() {
    if (isFreePlay()) return true;
    var c = playCost();
    return state.tickets >= c.ticket || Math.floor(state.coins) >= c.coins;
  }
  function payPlay() {
    if (isFreePlay()) { state.assignedFreeUsed = true; return 'free'; }
    var c = playCost();
    if (state.tickets >= c.ticket) { state.tickets -= c.ticket; return 'ticket'; }
    if (Math.floor(state.coins) >= c.coins) { state.coins -= c.coins; return 'coin'; }
    return null;
  }
  function dropCostText() {
    if (isFreePlay()) return t('free');
    var c = playCost();
    if (state.tickets >= c.ticket) return '🎫 ×' + c.ticket;
    return '🪙 ' + fmt(c.coins);
  }

  // ---------------------------------------------------------------- HUD
  function refreshMarquee() {
    if (!engine) return;
    var jp = jackpotItem(kindOfMachine(state.machine));
    engine.setMarquee('★ ' + t('jackpotLabel') + ' ★', PL.name(jp, lang) + '  ·  ' + t(MACHINE_NAMEKEY[state.machine]));
  }
  function updateHud(force) {
    if (!state) return;
    var jp = jackpotItem(kindOfMachine(state.machine));
    var jpName = PL.name(jp, lang);
    var left = nextResetTs(Date.now()) - Date.now();
    var str = [Math.floor(state.coins), state.tickets, state.fragments, state.machine, lang, state.gauge, Math.floor(level()), state.customIds.length, Math.floor(left / 1000)].join('|');
    if (!force && str === lastHudStr) return;
    lastHudStr = str;
    var eCoins = $('#hudCoins'), eT = $('#hudTickets'), eF = $('#hudFrags');
    if (eCoins) eCoins.textContent = fmt(state.coins);
    if (eT) eT.textContent = fmt(state.tickets);
    if (eF) eF.textContent = fmt(state.fragments);
    var jn = $('#jpName'), jt = $('#jpTimer'), ji = $('#jpIcon'), jl = $('#jpLabel');
    if (jn) jn.textContent = jpName;
    if (jl) jl.textContent = t('jackpotLabel');
    if (ji) { ji.src = jp.src; ji.alt = jpName; }
    if (jt) jt.textContent = hhmmss(left);
    var mn = $('#machineName'), mt = $('#machineType');
    if (mn) mn.textContent = t(MACHINE_NAMEKEY[state.machine]);
    if (mt) mt.textContent = t(MACHINE_TYPEKEY[state.machine]) + ' · ' + t('levelShort', { n: level() });
    var dc = $('#dropCost'); if (dc) dc.textContent = dropCostText();
    var cc = $('#crankCost'); if (cc) cc.textContent = dropCostText();
    var ab = $('#btnAuto');
    if (ab) ab.classList.toggle('hidden', state.gauge < 10);
    var gb = $('#gaugeFill'); if (gb) gb.style.width = Math.min(100, state.gauge * 10) + '%';
    var gl = $('#gaugeLabel'); if (gl) gl.textContent = t('gauge') + ' ' + Math.floor(state.gauge) + '/10';
    // machine chip badges
    var chip = $('#machineChip'); if (chip) chip.classList.toggle('assigned', state.machine === state.assigned);
    if (engine && engine.setDisplay) engine.setDisplay(state.tickets, state.pity.jackpot);
    var vl = $('#viewLabel'); if (vl && engine && engine._views) { var vn = engine._views()[engine.viewIdx]; if (vn) vl.textContent = t(vn.name === 'front' ? 'camFront' : vn.name === 'top' ? 'camTop' : 'camSide'); }
  }

  // v1.1 하강 중 STOP 버튼 라벨/상태 갱신 (120ms 틱)
  function refreshDropBtn() {
    if (!engine || !engine.crane) return;
    var dm = $('#dropMain'), db = $('#btnDrop'), dc = $('#dropCost');
    if (!dm || !db) return;
    var desc = engine.crane.state === 'descend';
    var want = desc ? t('stopGrab') : t('drop');
    if (dm.textContent !== want) dm.textContent = want;
    db.classList.toggle('stop-mode', desc);
    if (dc) dc.style.visibility = desc ? 'hidden' : '';
  }

  // ---------------------------------------------------------------- engine setup
  function initEngine() {
    engine = new window.ClawEngine($('#gl'));
    engine.onItemDropped = function (it) { /* handled by playCrane promise */ };
    window.__CLAW_GL_LOG__ = [];
    try {
      var gc = engine.renderer.getContext();
      gc.canvas.addEventListener('webglcontextlost', function (e) {
        e.preventDefault();
        window.__CLAW_GL_LOG__.push('lost@' + Date.now());
        console.warn('webglcontextlost');
      }, false);
      gc.canvas.addEventListener('webglcontextrestored', function () {
        window.__CLAW_GL_LOG__.push('restored@' + Date.now());
        console.warn('webglcontextrestored');
        try { buildMachineScene(); } catch (x) { /* ignore */ }
      }, false);
    } catch (e) { /* ignore */ }
  }

  function buildMachineScene() {
    var type = state.machine;
    engine.setUpgrade(state.equipped[type] || 'base');
    engine.buildMachine(type);
    engine.setUpgrade(state.equipped[type] || 'base');
    if (type !== 'gacha') {
      var jp = jackpotItem('plush');
      var useCustom = customItems().slice(0, 1);
      var entries = [];
      // 실제 봉제인형 132종 중 노멀+레어 풀에서 이번 라운드 인형 10~14종만 선택 (텍스처 lazy-load)
      var pool = PL.pool('normal', 'plush').concat(PL.pool('rare', 'plush'));
      if (!pool.length) pool = PL.classicAll().filter(function (it) { return it.rarity !== 'sr'; });
      var n = (engine.def.plushCount) - 1 - useCustom.length;
      var used = {};
      used[jp.id] = true;
      if (useCustom[0]) used[useCustom[0].id] = true;
      // 희귀도 분포: 노멀 다수 + 레어 약간
      for (var i = 0; i < n; i++) {
        var wantRare = Math.random() < 0.28;
        var cand = pool.filter(function (it) { return !used[it.id] && (wantRare ? it.rarity === 'rare' : it.rarity === 'normal'); });
        if (!cand.length) cand = pool.filter(function (it) { return !used[it.id]; });
        if (!cand.length) break;
        var pick = cand[Math.floor(Math.random() * cand.length)];
        used[pick.id] = true; entries.push({ item: pick, jackpot: false });
      }
      var jpEntry = { item: jp, jackpot: true };
      // 잭팟을 맨 앞에 넣어 field 배치 후 jackpotItem 지정
      entries.unshift(jpEntry);
      useCustom.forEach(function (c) { entries.push({ item: c, jackpot: false }); });
      engine.setField(entries);
    } else {
      // 가차: 캡슐 안에 내 토이가 섞이도록 (엔진 내부 draw에서 처리)
    }
    refreshMarquee();
    updateControlsVisibility();
    updateHud(true);
  }

  function updateControlsVisibility() {
    var gacha = state.machine === 'gacha';
    $('#craneCtrl').classList.toggle('hidden', gacha);
    $('#gachaCtrl').classList.toggle('hidden', !gacha);
  }

  function switchMachine(type) {
    if (!window.ClawEngine.DEFS[type]) return;
    state.machine = type;
    joyVec.x = joyVec.y = 0; keyVec.x = keyVec.y = 0; keysDown = {}; applyStick();
    if (state.consecutive.machine === type) state.consecutive.count++; else { state.consecutive.machine = type; state.consecutive.count = 1; }
    saveNow();
    buildMachineScene();
    refreshDropBtn();
    sfx('click');
    closeSheet();
  }

  // ---------------------------------------------------------------- crane play
  function handleStick(e) {
    // joystick
  }
  function canSteerNow() {
    if (!engine || !engine.crane) return false;
    if (state && state.machine === 'gacha') return false;
    if (!busy) return true;
    return engine.crane.state === 'descend'; // 하강 중 미세 보정 허용
  }
  function initJoystick() {
    var zone = $('#joyZone'), knob = $('#joyKnob'), base = $('#joyBase');
    if (!zone) return;
    var active = false, cid = null, cx = 0, cy = 0, R = 44;
    function setFrom(e) {
      var dx = e.clientX - cx, dy = e.clientY - cy;
      var d = Math.hypot(dx, dy); if (d > R) { dx = dx / d * R; dy = dy / d * R; }
      knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      joyVec.x = dx / R; joyVec.y = -dy / R; applyStick();
    }
    zone.addEventListener('pointerdown', function (e) {
      if (!canSteerNow()) return;
      active = true; cid = e.pointerId;
      try { zone.setPointerCapture(cid); } catch (x) { /* ignore */ }
      var r = base.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      R = Math.max(26, Math.round(r.width * 0.44)); // v1.3: 축소된 조이스틱 반지름에 맞춤
      setFrom(e); e.preventDefault(); sfx('click');
    });
    zone.addEventListener('pointermove', function (e) { if (active && e.pointerId === cid) { setFrom(e); e.preventDefault(); } });
    function end(e) {
      if (!active || (e.pointerId !== undefined && e.pointerId !== cid)) return;
      active = false; knob.style.transform = 'translate(0,0)'; joyVec.x = 0; joyVec.y = 0; applyStick();
    }
    zone.addEventListener('pointerup', end); zone.addEventListener('pointercancel', end); zone.addEventListener('lostpointercapture', end);
  }

  // v1.1 키보드 지원: 방향키·WASD 로 집게 이동, Space/Enter 로 뽑기·STOP & GRAB
  function initKeyboard() {
    function recomputeKeys() {
      var x = 0, y = 0;
      if (keysDown['ArrowLeft'] || keysDown['KeyA']) x -= 1;
      if (keysDown['ArrowRight'] || keysDown['KeyD']) x += 1;
      if (keysDown['ArrowUp'] || keysDown['KeyW']) y += 1;
      if (keysDown['ArrowDown'] || keysDown['KeyS']) y -= 1;
      keyVec.x = x; keyVec.y = y; applyStick();
    }
    document.addEventListener('keydown', function (e) {
      if (e.repeat) { if (e.code === 'Space' || e.code === 'Enter') e.preventDefault(); return; }
      var tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'Space' || e.code === 'Enter') {
        if (currentSheet || !$('#sheetOverlay').classList.contains('hidden')) return;
        e.preventDefault(); onDropPressed(); return;
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].indexOf(e.code) >= 0) {
        if (!canSteerNow()) return;
        keysDown[e.code] = true; recomputeKeys(); e.preventDefault();
      }
    });
    document.addEventListener('keyup', function (e) {
      if (keysDown[e.code]) { keysDown[e.code] = false; recomputeKeys(); }
    });
    window.addEventListener('blur', function () { keysDown = {}; keyVec.x = 0; keyVec.y = 0; applyStick(); });
  }

  function onDropPressed() {
    if (busy) {
      if (engine && engine.crane && engine.crane.state === 'descend' && engine.requestStopGrab()) {
        sfx('click'); refreshDropBtn();
      }
      return;
    }
    doCranePlay();
  }

  function shake(power) {
    var app = $('#app'); if (!app) return;
    app.classList.remove('shake'); void app.offsetWidth;
    app.style.setProperty('--shake', (power || 4) + 'px');
    app.classList.add('shake');
    clearTimeout(shakeTimer); shakeTimer = setTimeout(function () { app.classList.remove('shake'); }, 420);
  }

  async function doCranePlay() {
    if (busy) return;
    if (!engine.isCraneIdle()) return;
    if (!canAfford()) { toast(t('tNoTicket', { n: fmt(playCost().coins) })); sfx('error'); return; }
    var how = payPlay();
    if (how === 'free') toast(t('tFreeCoin'));
    busy = true;
    updateHud(true);
    try {
      var out = await engine.playCrane();
      await handleCraneOutcome(out);
    } catch (e) { console.error(e); }
    busy = false;
    updateHud(true);
  }

  async function handleCraneOutcome(out) {
    if (!out) return;
    var type = state.machine;
    if (out.success && out.item) {
      state.failStreak = 0; engine.setAssist(false);
      state.stats.pulls++;
      state.gauge = Math.min(10, state.gauge + (type === 'jumbo' ? 2 : 1));
      var res = addToCollection(out.item.id);
      engine.pulse('win');
      bigText(t('nice'), 'nice', 900);
      sfx('win', res.rarity);
      vibe([15, 20, 25]);
      var wasJackpot = !!out.item.jackpot;
      // 필드에 새 인형 보충
      respawnAfterPull(wasJackpot);
      saveNow(); updateHud(true);
      if (wasJackpot) {
        try { await runJackpotSequence(res); } catch (e) { console.error(e); busy = false; updateHud(true); }
      } else {
        showResult([res], { title: t('resTitle') });
      }
      if (state.gauge >= 10) toast(t('tGaugeFull'));
    } else {
      state.failStreak++;
      state.stats.pulls++;
      var coins = CONSOLATION[type] || 20;
      state.coins += coins;
      if (out.slipped) bigText(t('nearMiss'), 'near', 900);
      toast(out.slipped ? t('tSlip') : t('tFail', { n: coins }));
      sfx('fail');
      if (state.failStreak >= 3) { engine.setAssist(true); toast(t('tAssist')); }
      state.gauge = Math.min(10, state.gauge + 1);
      saveNow(); updateHud(true);
    }
  }

  function respawnAfterPull(wasJackpot) {
    if (state.machine === 'gacha') return;
    if (wasJackpot) {
      // 잭팟 인형은 피버가 끝난 뒤 다시 필드에
      pendingJackpotRespawn = true;
      return;
    }
    spawnRandomPlush();
  }
  var pendingJackpotRespawn = false;
  function spawnRandomPlush() {
    if (state.machine === 'gacha') return;
    var jp = jackpotItem('plush');
    var present = {}; engine.items.forEach(function (it) { if (!it.gone) present[it.id] = true; });
    var pool = PL.pool('normal', 'plush').concat(PL.pool('rare', 'plush')).filter(function (it) { return !present[it.id] && it.id !== jp.id; });
    if (!pool.length) return;
    var wantRare = Math.random() < 0.28;
    var list = pool.filter(function (it) { return wantRare ? it.rarity === 'rare' : it.rarity === 'normal'; });
    if (!list.length) list = pool;
    var pick = list[Math.floor(Math.random() * list.length)];
    engine.addItem(pick, {});
  }
  function respawnJackpot() {
    if (state.machine === 'gacha') { pendingJackpotRespawn = false; return; }
    var jp = jackpotItem('plush');
    var exists = engine.items.some(function (it) { return it.jackpot && !it.gone; });
    if (!exists) engine.addItem(jp, { jackpot: true });
    pendingJackpotRespawn = false;
  }

  // ---------------------------------------------------------------- fever draw
  function drawFromWeights(w) {
    var keys = Object.keys(w), sum = 0; keys.forEach(function (k) { sum += w[k]; });
    var r = Math.random() * sum;
    for (var i = 0; i < keys.length; i++) { r -= w[keys[i]]; if (r <= 0) return keys[i]; }
    return keys[0];
  }
  var FEVER_W = { normal: 62, rare: 27, sr: 9, jackpot: 2 };
  var AUTO_W = { normal: 64, rare: 26, sr: 8, jackpot: 2 };
  function drawDesign(rarity) {
    var kind = kindOfMachine(state.machine);
    if (rarity === 'jackpot') return jackpotItem(kind);
    if (rarity === 'rare' && kind === 'figure') {
      var mine = customItems();
      if (mine.length && Math.random() < 0.35) return mine[Math.floor(Math.random() * mine.length)];
    }
    var pool = PL.pool(rarity, kind);
    if (!pool.length) pool = PL.pool(rarity, kind === 'figure' ? 'plush' : 'figure');
    if (!pool.length) pool = PL.classicAll();
    return pool[Math.floor(Math.random() * pool.length)];
  }
  function drawFeverRarity(i, gotRareYet) {
    var r = drawFromWeights(FEVER_W);
    if (i === 2 && !gotRareYet && r === 'normal') r = 'rare';
    return r;
  }

  // ---------------------------------------------------------------- jackpot + auto fever
  var feverSkip = false;
  function showFeverBanner(n, i) {
    var el = $('#feverBanner'); if (!el) return;
    el.innerHTML = '<span>' + t('feverBanner', { n: n }) + '</span><b>' + (i || 0) + ' / ' + n + '</b><button id="btnSkipFever" class="skip-btn">' + t('feverSkip') + '</button>';
    el.classList.remove('hidden');
    var b = $('#btnSkipFever'); if (b) b.addEventListener('click', function () { feverSkip = true; });
  }
  function hideFeverBanner() { var el = $('#feverBanner'); if (el) el.classList.add('hidden'); }

  async function runJackpotSequence(firstResult) {
    state.stats.jackpots++;
    feverSkip = false;
    sfx('jackpot');
    engine.pulse('jackpot');
    engine.setFever(true);
    engine.slowTarget = 0.3;
    bigText(t('jackpotBanner'), 'jackpot', 1700);
    confetti(70);
    vibe([40, 30, 40, 30, 80]);
    shake(7);
    await sleep(520);
    engine.slowTarget = 1;
    await sleep(320);
    var n = feverCount();
    var results = [];
    if (firstResult) results.push(firstResult);
    showFeverBanner(n, 0);
    var gotRare = firstResult && (firstResult.rarity === 'rare' || firstResult.rarity === 'sr') ? true : false;
    var count = 0;
    for (var i = 0; i < n; i++) {
      if (feverSkip) break;
      var rarity = drawFeverRarity(i, gotRare);
      if (rarity !== 'normal') gotRare = true;
      var design = drawDesign(rarity);
      // 연출: 집게형은 오토 그랩, 가차는 캡슐 자동 배출
      if (state.machine === 'gacha') {
        await engine.spinCrank(1, 0.36);
        var cap = await engine.dropCapsule(rarity);
        await sleep(120);
        engine.closeUnbox();
      } else {
        var target = null;
        for (var k = 0; k < engine.items.length; k++) if (!engine.items[k].gone && !engine.items[k].attached && !engine.items[k].jackpot) { target = engine.items[k]; break; }
        if (!target) { for (var k2 = 0; k2 < engine.items.length; k2++) if (!engine.items[k2].gone && !engine.items[k2].attached) { target = engine.items[k2]; break; } }
        if (target) { await engine.autoCraneStep(target.id); spawnRandomPlush(); }
      }
      var res = addToCollection(design.id);
      results.push(res);
      count++;
      showFeverBanner(n, count);
      sfx('win', rarity);
      if (rarity === 'jackpot') { // 피버 중 대박 → +2 연장 (최대 7)
        var extra = Math.max(0, Math.min(7, n + 2) - n);
        n += extra; showFeverBanner(n, count);
        toast(t('tJackpot'));
      }
      updateHud(true);
    }
    hideFeverBanner();
    engine.setFever(false);
    engine.pulse('win');
    await sleep(260);
    if (pendingJackpotRespawn) respawnJackpot();
    saveNow(); updateHud(true);
    showResult(results, { title: t('feverTitle', { n: results.length - (firstResult ? 1 : 0) || results.length }), fever: true });
  }

  // ---------------------------------------------------------------- auto grab (gauge)
  async function doAutoGrab() {
    if (busy) return;
    if (state.gauge < 10) { toast(t('tGaugeFull')); return; }
    if (!canAfford() && false) return;
    state.gauge -= 10; busy = true; updateHud(true);
    try { await doAutoGrabBody(); } catch (e) { console.error(e); busy = false; updateHud(true); }
  }
  async function doAutoGrabBody() {
    var results = [], gotRare = false, hitJackpot = false;
    showFeverBanner(3, 0);
    for (var i = 0; i < 3; i++) {
      if (feverSkip) break;
      var rarity = drawFromWeights(AUTO_W);
      if (i === 2 && !gotRare && rarity === 'normal') rarity = 'rare';
      if (rarity !== 'normal') gotRare = true;
      var design = drawDesign(rarity);
      if (state.machine === 'gacha') {
        await engine.spinCrank(1, 0.36);
        await engine.dropCapsule(rarity); await sleep(120); engine.closeUnbox();
      } else {
        var target = null;
        for (var k = 0; k < engine.items.length; k++) if (!engine.items[k].gone && !engine.items[k].attached && !engine.items[k].jackpot) { target = engine.items[k]; break; }
        if (target) { await engine.autoCraneStep(target.id); spawnRandomPlush(); }
      }
      var res = addToCollection(design.id); results.push(res);
      if (rarity === 'jackpot') hitJackpot = true;
      showFeverBanner(3, i + 1);
      sfx('win', rarity); updateHud(true);
    }
    hideFeverBanner(); busy = false;
    saveNow(); updateHud(true);
    showResult(results, { title: t('auto') + ' ×3' });
  }

  // ---------------------------------------------------------------- gacha
  function drawCapsuleRarity() {
    var w = { normal: 68, rare: 22, sr: 8, jackpot: 2 };
    if (!state.firstCapsule) { w = { normal: 50, rare: 40, sr: 8, jackpot: 2 }; } // 하루 첫 캡슐 보정
    var p = state.pity;
    if (p.jackpot >= 40) return 'jackpot';
    if (p.rare >= 9) { // 레어 이상 확정: rare/sr/jackpot 비율 유지
      var w2 = { rare: w.rare, sr: w.sr, jackpot: w.jackpot };
      return drawFromWeights(w2);
    }
    return drawFromWeights(w);
  }
  function updatePity(rarity) {
    if (rarity === 'jackpot') { state.pity.jackpot = 0; state.pity.rare = 0; }
    else {
      state.pity.jackpot = (state.pity.jackpot || 0) + 1;
      if (rarity === 'normal') state.pity.rare = (state.pity.rare || 0) + 1; else state.pity.rare = 0;
    }
    state.firstCapsule = true;
  }

  async function playGachaUnbox(rarity, design) {
    // v1.2: 전용 고해상도 3D 캡슐 언박싱 (회전·바운스 → 상·하 돔 분리 → 피규어 등장)
    if (capsuleShow) {
      try {
        var p = capsuleShow.play({ rarity: rarity, item: design });
        engine.closeUnbox(); // 기계 수령함의 낙하 캡슐은 정리
        await p;
        return;
      } catch (e) { console.warn('capsule3d fail', e); try { capsuleShow.close(); } catch (x) { /* ignore */ } }
    }
    await engine.unbox(rarity, design);
  }

  async function doGachaPlay() {
    if (busy) return;
    if (!canAfford()) { toast(t('tNoTicket', { n: fmt(playCost().coins) })); sfx('error'); return; }
    busy = true;
    var how = payPlay(); if (how === 'free') toast(t('tFreeCoin'));
    updateHud(true);
    try {
      await engine.spinCrank(1, 0.78);
      var rarity = drawCapsuleRarity();
      updatePity(rarity);
      var design = drawDesign(rarity);
      await engine.dropCapsule(rarity);
      await playGachaUnbox(rarity, design);
      state.stats.pulls++;
      state.gauge = Math.min(10, state.gauge + 1);
      var res = addToCollection(design.id);
      saveNow(); updateHud(true);
      sfx('win', rarity); vibe([12, 18, 24]);
      showResult([res], { title: t('resTitle'), gacha: true, rarity: rarity });
    } catch (e) { console.error(e); busy = false; }
  }

  function initCrankDial() {
    var dial = $('#crankDial'); if (!dial) return;
    var active = false, cid = null, lastAng = null, acc = 0;
    function angOf(e) { var r = dial.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)); }
    dial.addEventListener('pointerdown', function (e) {
      if (busy || state.machine !== 'gacha') return;
      if (!canAfford()) { toast(t('tNoTicket', { n: fmt(playCost().coins) })); sfx('error'); return; }
      active = true; cid = e.pointerId; lastAng = angOf(e);
      try { dial.setPointerCapture(cid); } catch (x) { /* ignore */ }
      e.preventDefault();
    });
    dial.addEventListener('pointermove', function (e) {
      if (!active || e.pointerId !== cid) return;
      var a = angOf(e); var d = a - lastAng;
      if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2;
      lastAng = a;
      var deg = d * 180 / Math.PI;
      var done = engine.dragCrank(deg);
      var prog = engine.crankProgress();
      dial.style.setProperty('--prog', Math.round(prog * 360) + 'deg');
      if (Math.abs(deg) > 2) sfx('crank');
      if (done) {
        active = false; engine.consumeCrank(); dial.style.setProperty('--prog', '0deg');
        doGachaPlayFromCrank();
      }
      e.preventDefault();
    });
    function end() { active = false; lastAng = null; }
    dial.addEventListener('pointerup', end); dial.addEventListener('pointercancel', end); dial.addEventListener('lostpointercapture', end);
  }
  async function doGachaPlayFromCrank() {
    if (busy) return;
    if (!canAfford()) { toast(t('tNoTicket', { n: fmt(playCost().coins) })); return; }
    busy = true;
    var how = payPlay(); if (how === 'free') toast(t('tFreeCoin'));
    updateHud(true);
    try {
      var rarity = drawCapsuleRarity(); updatePity(rarity);
      var design = drawDesign(rarity);
      await engine.dropCapsule(rarity);
      await playGachaUnbox(rarity, design);
      state.stats.pulls++; state.gauge = Math.min(10, state.gauge + 1);
      var res = addToCollection(design.id);
      saveNow(); updateHud(true);
      sfx('win', rarity); vibe([12, 18, 24]);
      showResult([res], { title: t('resTitle'), gacha: true, rarity: rarity });
    } catch (e) { console.error(e); busy = false; }
  }

  // ---------------------------------------------------------------- result overlay
  function resultCardHtml(r) {
    var it = r.item || PL.byId(r.id);
    var rc = { normal: 'r-normal', rare: 'r-rare', sr: 'r-sr', jackpot: 'r-jackpot' }[r.rarity] || 'r-normal';
    return '<div class="res-card ' + rc + '">' +
      '<div class="res-img"><img src="' + it.src + '" alt=""></div>' +
      '<div class="res-rar">' + t(RARITY_KEY[r.rarity] || 'r_normal') + '</div>' +
      '<div class="res-name">' + PL.name(it, lang) + '</div>' +
      '<div class="res-tag">' + (r.isNew ? t('resNew') : t('resDup', { n: r.frag })) + '</div>' +
    '</div>';
  }
  function showResult(results, opts) {
    opts = opts || {};
    var ov = $('#resultOverlay'), box = $('#resultSheet');
    if (!ov || !box) return;
    results = results.slice().sort(function (a, b) { return (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0); });
    var cards = results.map(resultCardHtml).join('');
    var jackpotHit = results.some(function (r) { return r.rarity === 'jackpot'; });
    box.className = 'sheet result-sheet' + (jackpotHit ? ' has-jackpot' : '');
    box.innerHTML =
      '<div class="sheet-head"><h2>' + (opts.title || t('resTitle')) + '</h2><button class="x-btn" data-close-result>✕</button></div>' +
      '<div class="res-grid' + (results.length > 1 ? ' many' : '') + '">' + cards + '</div>' +
      '<div class="res-actions">' +
        '<button class="pill-btn primary" data-close-result>' + t('resClose') + '</button>' +
        '<button class="pill-btn" id="btnResShelf">' + t('resShelf') + '</button>' +
      '</div>';
    ov.classList.remove('hidden');
    $$('#resultSheet [data-close-result]').forEach(function (b) { b.addEventListener('click', closeResult); });
    var sb = $('#btnResShelf'); if (sb) sb.addEventListener('click', function () { closeResult(); openSheet('shelf'); });
    if (opts.gacha) { /* keep unbox visible behind */ }
  }
  function closeResult() {
    var ov = $('#resultOverlay'); if (ov) ov.classList.add('hidden');
    if (engine && engine.closeUnbox) engine.closeUnbox();
    if (capsuleShow) { try { capsuleShow.close(); } catch (e) { /* ignore */ } }
    busy = false;
    updateHud(true);
  }

  // ---------------------------------------------------------------- sheets
  var sheetOverlay = null, sheetBox = null;
  function openSheet(kind) {
    currentSheet = kind;
    var md = $('#menuDrawer'); if (md) md.classList.add('hidden');
    sheetOverlay.classList.remove('hidden');
    sheetBox.className = 'sheet sheet-' + kind;
    var html = '';
    if (kind === 'shelf') html = sheetShelf();
    else if (kind === 'upgrade') html = sheetUpgrade();
    else if (kind === 'toys') html = sheetToys();
    else if (kind === 'info') html = sheetInfo();
    else if (kind === 'help') html = sheetHelp();
    else if (kind === 'settings') html = sheetSettings();
    else if (kind === 'switch') html = sheetSwitch();
    sheetBox.innerHTML = html;
    bindSheet(kind);
    sheetBox.scrollTop = 0;
  }
  function closeSheet() {
    if (!sheetOverlay) return;
    sheetOverlay.classList.add('hidden'); currentSheet = null; sheetBox.innerHTML = '';
  }
  function sheetHead(title) {
    return '<div class="sheet-head"><h2>' + title + '</h2><button class="x-btn" data-close-sheet>✕</button></div>';
  }
  function shelfTile(it, isLocked) {
    var rc = { normal: 'r-normal', rare: 'r-rare', sr: 'r-sr', jackpot: 'r-jackpot' }[it.rarity] || 'r-normal';
    var cnt = state.collection[it.id] || 0;
    if (isLocked) {
      return '<div class="shelf-item locked ' + rc + '"><span class="shelf-q">?</span><span class="shelf-rar">' + t(RARITY_KEY[it.rarity] || 'r_normal') + '</span><b class="shelf-name">' + t('shLocked') + '</b></div>';
    }
    return '<div class="shelf-item ' + rc + '"><img loading="lazy" src="' + it.src + '" alt=""><span class="shelf-rar">' + t(RARITY_KEY[it.rarity] || 'r_normal') + '</span><b class="shelf-name">' + PL.name(it, lang) + '</b>' + (cnt > 1 ? '<em class="shelf-dup">' + t('shDup', { n: cnt }) + '</em>' : '') + '</div>';
  }
  function sheetShelf() {
    var plush = PL.plushAll(), figure = PL.figureAll(), classic = PL.classicAll();
    function owned(arr) { var n = 0; arr.forEach(function (it) { if (state.discovered[it.id]) n++; }); return n; }
    function sortDisc(arr) {
      return arr.slice().sort(function (a, b) {
        var da = state.discovered[a.id] ? 1 : 0, db = state.discovered[b.id] ? 1 : 0;
        if (da !== db) return db - da;
        return (RARITY_ORDER[b.rarity] || 0) - (RARITY_ORDER[a.rarity] || 0) || (state.collection[b.id] || 0) - (state.collection[a.id] || 0) || (a.order || 0) - (b.order || 0);
      });
    }
    var cellsP = sortDisc(plush).map(function (it) { return shelfTile(it, !state.discovered[it.id]); }).join('');
    var cellsF = sortDisc(figure).map(function (it) { return shelfTile(it, !state.discovered[it.id]); }).join('');
    var cellsC = sortDisc(classic).map(function (it) { return shelfTile(it, !state.discovered[it.id]); }).join('');
    var totalAll = plush.length + figure.length + classic.length;
    var ownedAll = owned(plush) + owned(figure) + owned(classic);
    var ids = Object.keys(state.collection);
    var lc = levelUpCost();
    return sheetHead(t('shTitle')) +
      '<div class="stat-grid">' +
        '<div class="stat"><small>' + t('shScore') + '</small><b>' + fmt(shelfScore()) + '</b></div>' +
        '<div class="stat"><small>' + t('shCodex') + ' · ' + t('shCollected').replace('{a}', ownedAll).replace('{b}', totalAll) + '</small><b>' + ownedAll + ' / ' + totalAll + '</b></div>' +
        '<div class="stat"><small>' + t('shLevel', { n: level() }) + ' · ' + t('shPerMin', { n: Math.round(coinsPerMin() * 10) / 10 }) + '</small><b>' + t('shStatsPulls', { n: state.stats.pulls }) + '</b></div>' +
        '<div class="stat"><small>' + t('shCap', { h: offlineCapH() }) + '</small><b>' + t('shStatsJackpots', { n: state.stats.jackpots }) + '</b></div>' +
      '</div>' +
      '<div class="gauge-row"><span>' + t('shGauge') + ' ' + Math.floor(state.gauge) + '/10</span><div class="gauge-bar"><div id="gaugeFill" class="gauge-fill" style="width:' + Math.min(100, state.gauge * 10) + '%"></div></div></div>' +
      '<div class="lvl-row">' +
        (level() < 10 ? '<button class="pill-btn primary" id="btnLevelUp">' + t('shLevelUp', { n: fmt(lc) }) + '</button>' : '<span class="max-chip">' + t('shMax') + '</span>') +
      '</div>' +
      (ids.length === 0 ? '<div class="empty-note">' + t('shEmpty') + '</div>' : '') +
      '<div class="shelf-sec"><h3>🧸 ' + t('shPlush') + ' <small>' + owned(plush) + ' / ' + plush.length + '</small></h3><div class="shelf-grid">' + cellsP + '</div></div>' +
      '<div class="shelf-sec"><h3>🎨 ' + t('shFigure') + ' <small>' + owned(figure) + ' / ' + figure.length + '</small></h3><div class="shelf-grid">' + cellsF + '</div></div>' +
      '<div class="shelf-sec"><h3>🐰 ' + t('shClassic') + ' <small>' + owned(classic) + ' / ' + classic.length + '</small></h3><div class="shelf-grid">' + cellsC + '</div></div>';
  }
  function sheetUpgrade() {
    var mtype = state.machine === 'gacha' ? null : state.machine;
    var eq = mtype ? (state.equipped[mtype] || 'base') : 'base';
    var rows = UPGRADE_LIST.map(function (u) {
      var owned = u.id === 'base' || (state.upgrades[u.id] && state.upgrades[u.id].owned);
      var equipped = eq === u.id;
      var btn = '';
      if (equipped) btn = '<span class="chip equipped">' + t('upEquipped') + '</span>';
      else if (owned) btn = '<button class="pill-btn primary" data-up-equip="' + u.id + '">' + t('upEquip') + '</button>';
      else btn = '<button class="pill-btn primary" data-up-buy="' + u.id + '">' + t('upUnlock') + '<small>' + t('upCost', { a: u.cost.frag, b: fmt(u.cost.coins) }) + '</small></button>';
      return '<div class="up-row' + (owned ? ' owned' : '') + '"><div class="up-ico">' + (u.id === 'base' ? '🕹️' : u.id === 'wide' ? '🖐️' : u.id === 'sticky' ? '🍯' : '🧲') + '</div>' +
        '<div class="up-info"><b>' + t(u.key) + '</b><small>' + t(u.descKey) + '</small></div>' + btn + '</div>';
    }).join('');
    return sheetHead(t('upTitle')) +
      '<div class="up-top"><span class="pill">🧩 ' + t('upFrag', { n: state.fragments }) + '</span><small>' + t('upPerMachine', { m: mtype ? t(MACHINE_TYPEKEY[mtype]) : t('t_gacha') }) + '</small></div>' +
      '<div class="up-list">' + rows + '</div>';
  }
  function sheetToys() {
    var list = customItems().map(function (it) {
      var inM = state.toysInMachine.indexOf(it.id) >= 0;
      return '<div class="toy-row"><div class="toy-thumb"><img src="' + it.src + '" alt=""></div><div class="toy-meta"><b>' + it.names.ko + '</b>' + (inM ? '<small class="in-machine">' + t('tyInMachine') + '</small>' : '') + '</div>' +
        '<button class="pill-btn" data-toy-use="' + it.id + '">' + t('tyUse') + '</button><button class="pill-btn danger" data-toy-del="' + it.id + '">' + t('tyDel') + '</button></div>';
    }).join('');
    return sheetHead(t('tyTitle')) +
      '<div class="toy-studio">' +
        '<div class="toy-preview checker" id="toyPreview"><span class="ph">🖼️</span></div>' +
        '<div class="toy-form">' +
          '<label class="file-btn">📷 ' + t('tyPick') + '<input id="toyFile" type="file" accept="image/*" hidden></label>' +
          '<label class="sens-row"><span>' + t('tySens') + '</span><input id="toySens" type="range" min="0.3" max="0.8" step="0.05" value="0.55"><b id="toySensVal">0.55</b></label>' +
          '<button class="pill-btn" id="btnToyRedo">' + t('tyRedo') + '</button>' +
          '<input id="toyName" class="text-input" type="text" maxlength="12" placeholder="' + t('tyNamePh') + '">' +
          '<button class="pill-btn primary" id="btnToySave">' + t('tySave') + '</button>' +
        '</div>' +
      '</div>' +
      '<p class="hint-p">' + t('tyHint') + '</p>' +
      '<div class="toy-list-h">' + t('tyList') + ' (' + customItems().length + '/12)</div>' +
      '<div class="toy-list">' + (list || '<div class="empty-note">' + t('tyEmpty') + '</div>') + '</div>';
  }
  function sheetInfo() {
    var p = state.pity;
    return sheetHead(t('inTitle')) +
      '<div class="info-block"><h3>' + t('inAssignT') + '</h3><p>' + t('inAssignB') + '</p></div>' +
      '<div class="info-block"><h3>' + t('inCapT') + '</h3><p>' + t('inCapB') + '</p></div>' +
      '<div class="info-block"><h3>' + t('inFeverT') + '</h3><p>' + t('inFeverB') + '</p></div>' +
      '<div class="info-block"><h3>' + t('inPityT') + '</h3><p>' + t('inPityB') + '</p><p class="pity-line">' + t('inPityCounter', { a: 10 - (p.rare || 0), b: 41 - (p.jackpot || 0) }) + '</p></div>' +
      '<div class="info-block"><h3>' + t('inCraneT') + '</h3><p>' + t('inCraneB') + '</p><p class="pity-line">' + t('inJpRate') + '</p></div>' +
      '<div class="info-block"><h3>' + t('inHonestT') + '</h3><p>' + t('inHonestB') + '</p></div>' +
      '<p class="hint-p">' + t('inDiff') + '</p>';
  }
  function sheetHelp() {
    function blk(ic, title, body) { return '<div class="help-block"><div class="help-ico">' + ic + '</div><div><h3>' + title + '</h3><p>' + body + '</p></div></div>'; }
    return sheetHead(t('hlTitle')) +
      blk('🕹️', t('hlCraneT'), t('hlCraneB')) +
      blk('🎰', t('hlGachaT'), t('hlGachaB')) +
      blk('🏆', t('hlJpT'), t('hlJpB')) +
      blk('🛒', t('hlIdleT'), t('hlIdleB')) +
      blk('🖼️', t('hlToyT'), t('hlToyB')) +
      '<p class="hint-p">' + t('hlBase') + '</p>';
  }
  function sheetSettings() {
    var langs = window.CLAW_LANGS.map(function (l) {
      return '<button class="lang-chip' + (l === lang ? ' active' : '') + '" data-lang="' + l + '">' + window.CLAW_LANG_NAMES[l] + '</button>';
    }).join('');
    var qs = ['high', 'mid', 'low'].map(function (q) {
      return '<button class="seg-btn' + (state.settings.quality === q ? ' active' : '') + '" data-quality="' + q + '">' + t(q === 'high' ? 'seQHigh' : q === 'mid' ? 'seQMid' : 'seQLow') + '</button>';
    }).join('');
    return sheetHead(t('seTitle')) +
      '<div class="set-row"><b>' + t('seLang') + '</b><div class="lang-grid">' + langs + '</div></div>' +
      '<div class="set-row"><span>' + t('seSound') + '</span><button class="toggle' + (state.settings.sound ? ' on' : '') + '" id="tgSound">' + (state.settings.sound ? t('on') : t('off')) + '</button></div>' +
      '<div class="set-row"><span>' + t('seVib') + '</span><button class="toggle' + (state.settings.vib ? ' on' : '') + '" id="tgVib">' + (state.settings.vib ? t('on') : t('off')) + '</button></div>' +
      '<div class="set-row"><span>' + t('seQuality') + '</span><div class="seg">' + qs + '</div></div>' +
      '<div class="set-row"><span>' + t('seReset') + '</span><button class="pill-btn danger" id="btnReset">' + t('seReset') + '</button></div>' +
      '<div class="set-foot"><button class="pill-btn primary" data-close-sheet>' + t('seDone') + '</button></div>';
  }
  function sheetSwitch() {
    var cards = ['mini', 'standard', 'jumbo', 'gacha'].map(function (m) {
      var c = MACHINE_COST[m];
      var cur = state.machine === m, assigned = state.assigned === m;
      return '<div class="m-card' + (cur ? ' current' : '') + '">' +
        '<div class="m-card-top"><b>' + t(MACHINE_NAMEKEY[m]) + '</b>' + (assigned ? '<span class="chip assigned">' + t('swAssigned') + '</span>' : '') + (cur ? '<span class="chip current">' + t('swNow') + '</span>' : '') + '</div>' +
        '<div class="m-card-type">' + t(MACHINE_TYPEKEY[m]) + '</div>' +
        '<div class="m-card-desc">' + t(MACHINE_DESCKEY[m]) + '</div>' +
        '<div class="m-card-foot"><span class="m-cost">🎫 ' + c.ticket + ' · 🪙 ' + fmt(c.coins) + '</span>' +
        (cur ? '' : '<button class="pill-btn primary" data-switch="' + m + '">' + t('swPick') + '</button>') + '</div></div>';
    }).join('');
    var reroll = state.rerollFree > 0
      ? '<button class="pill-btn primary" id="btnReroll">' + t('swReroll', { n: state.rerollFree }) + '</button>'
      : '<span class="chip">' + t('swReroll0') + '</span>';
    return sheetHead(t('swTitle')) + '<div class="reroll-row">' + reroll + '<small>' + t('swNote') + '</small></div><div class="m-cards">' + cards + '</div>';
  }

  // ---------------------------------------------------------------- sheet events
  function bindSheet(kind) {
    $$('[data-close-sheet]').forEach(function (b) { b.addEventListener('click', closeSheet); });
    if (kind === 'shelf') {
      var lu = $('#btnLevelUp');
      if (lu) lu.addEventListener('click', function () {
        var cost = levelUpCost(); if (cost <= 0) return;
        if (Math.floor(state.coins) < cost) { toast(t('tNeedMore')); sfx('error'); return; }
        state.coins -= cost; state.level = level() + 1; saveNow(); sfx('win', 'sr');
        toast(t('tLevelUp', { n: level() })); openSheet('shelf'); updateHud(true);
      });
    } else if (kind === 'upgrade') {
      $$('[data-up-buy]').forEach(function (b) { b.addEventListener('click', function () {
        var id = b.getAttribute('data-up-buy'); var u = UPGRADE_LIST.filter(function (x) { return x.id === id; })[0]; if (!u) return;
        if (state.fragments < u.cost.frag || Math.floor(state.coins) < u.cost.coins) { toast(t('tUpgradePoor', { a: u.cost.frag, b: fmt(u.cost.coins) })); sfx('error'); return; }
        state.fragments -= u.cost.frag; state.coins -= u.cost.coins; state.upgrades[id] = { owned: true };
        if (state.machine !== 'gacha') state.equipped[state.machine] = id;
        saveNow(); sfx('win', 'sr'); toast(t('tUpgradeBought', { name: t(u.key) }));
        applyUpgradeToEngine(); openSheet('upgrade'); updateHud(true);
      }); });
      $$('[data-up-equip]').forEach(function (b) { b.addEventListener('click', function () {
        var id = b.getAttribute('data-up-equip'); if (state.machine === 'gacha') return;
        state.equipped[state.machine] = id; saveNow(); sfx('click'); toast(t('tUpgradeEquipped', { name: t(UPGRADE_LIST.filter(function (x) { return x.id === id; })[0].key) }));
        applyUpgradeToEngine(); openSheet('upgrade'); updateHud(true);
      }); });
    } else if (kind === 'toys') {
      bindToys();
    } else if (kind === 'settings') {
      $$('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { var l = b.getAttribute('data-lang'); if (l === lang) return; setLang(l); sfx('click'); openSheet('settings'); toast(t('tLangChanged')); }); });
      var ts = $('#tgSound'); if (ts) ts.addEventListener('click', function () { state.settings.sound = !state.settings.sound; SFX.enabled = state.settings.sound; saveNow(); openSheet('settings'); if (state.settings.sound) sfx('click'); });
      var tv = $('#tgVib'); if (tv) tv.addEventListener('click', function () { state.settings.vib = !state.settings.vib; saveNow(); openSheet('settings'); vibe(20); });
      $$('[data-quality]').forEach(function (b) { b.addEventListener('click', function () { var q = b.getAttribute('data-quality'); state.settings.quality = q; engine.setQuality(q); saveNow(); openSheet('settings'); }); });
      var br = $('#btnReset'); var armed = false;
      if (br) br.addEventListener('click', function () {
        if (!armed) { armed = true; br.textContent = t('seResetConfirm'); setTimeout(function () { armed = false; if ($('#btnReset')) $('#btnReset').textContent = t('seReset'); }, 2600); return; }
        try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignore */ }
        location.reload();
      });
    } else if (kind === 'switch') {
      $$('[data-switch]').forEach(function (b) { b.addEventListener('click', function () { switchMachine(b.getAttribute('data-switch')); }); });
      var rr = $('#btnReroll'); if (rr) rr.addEventListener('click', function () {
        if (state.rerollFree <= 0) return;
        state.rerollFree--;
        var wts = Object.assign({}, MACHINE_WEIGHT); wts[state.machine] = 0;
        var pick = weightedPick(wts);
        state.assigned = pick;
        switchMachine(pick);
        toast(t('swAssigned') + ' → ' + t(MACHINE_TYPEKEY[pick]));
      });
    }
  }
  function applyUpgradeToEngine() {
    if (state.machine === 'gacha') return;
    engine.setUpgrade(state.equipped[state.machine] || 'base');
  }

  // ---------------------------------------------------------------- toys (upload studio)
  var toyWork = { srcImg: null, result: null, sens: 0.55, name: '' };
  var toyPreviewImg = null;

  function idbOpen() {
    return new Promise(function (res, rej) {
      try {
        var r = indexedDB.open('claw-gacha-toys', 1);
        r.onupgradeneeded = function () { try { r.result.createObjectStore('toys', { keyPath: 'id' }); } catch (e) { /* ignore */ } };
        r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); };
      } catch (e) { rej(e); }
    });
  }
  function idbOp(mode, fn) {
    return idbOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction('toys', mode), st = tx.objectStore('toys'), req = fn(st);
        req.onsuccess = function () { res(req.result); }; req.onerror = function () { rej(req.error); };
      });
    }).catch(function () { return null; });
  }
  var idbPut = function (toy) { return idbOp('readwrite', function (st) { return st.put(toy); }); };
  var idbAll = function () { return idbOp('readonly', function (st) { return st.getAll(); }).then(function (r) { return r || []; }); };
  var idbDel = function (id) { return idbOp('readwrite', function (st) { return st.delete(id); }); };

  function bindToys() {
    var fi = $('#toyFile'), sens = $('#toySens'), sensVal = $('#toySensVal'), redo = $('#btnToyRedo'), save = $('#btnToySave'), nameI = $('#toyName');
    var prev = $('#toyPreview');
    if (sens) sens.addEventListener('input', function () { toyWork.sens = parseFloat(sens.value); if (sensVal) sensVal.textContent = toyWork.sens.toFixed(2); });
    if (redo) redo.addEventListener('click', function () { runCutout(); });
    if (fi) fi.addEventListener('change', function () {
      var f = fi.files && fi.files[0]; if (!f) return;
      window.ClawUpload.fileToDataUrl(f).then(function (url) { return window.ClawUpload.loadImage(url); }).then(function (im) {
        toyWork.srcImg = im;
        if (nameI && !nameI.value) nameI.value = (f.name || '').replace(/\.[a-z0-9]+$/i, '').slice(0, 12) || 'my toy';
        runCutout();
      }).catch(function () { toast(t('tToyNoImg')); });
    });
    async function runCutout() {
      if (!toyWork.srcImg) { toast(t('tyPick')); return; }
      if (prev) prev.innerHTML = '<span class="ph">' + t('tyBusy') + '</span>';
      await sleep(30);
      try {
        var res = window.ClawUpload.process(toyWork.srcImg, { autoRemove: true, sens: toyWork.sens, maxDim: 560 });
        toyWork.result = res;
        if (prev) prev.innerHTML = '<img src="' + res.dataUrl + '" alt="">';
      } catch (e) { console.error(e); toast(t('tToyNoImg')); }
    }
    if (save) save.addEventListener('click', async function () {
      if (!toyWork.result) { toast(t('tyPick')); return; }
      var name = (nameI && nameI.value || '').trim().slice(0, 12);
      if (!name) { toast(t('tyNameReq')); nameI && nameI.focus(); return; }
      if (state.customIds.length >= 12) { toast(t('tToyLimit')); return; }
      var id = 'toy-' + Date.now();
      var toy = { id: id, name: name, dataUrl: toyWork.result.dataUrl, w: toyWork.result.w, h: toyWork.result.h, ts: Date.now() };
      await idbPut(toy);
      state.customIds.push(id); state.toysInMachine = [id].concat(state.toysInMachine.filter(function (x) { return x !== id; })).slice(0, 3);
      PL.addCustom(toy);
      saveNow(); sfx('win', 'rare'); toast(t('tToySaved', { name: name }));
      injectCustomToMachine(PL.byId(id));
      toyWork.result = null; toyWork.srcImg = null;
      openSheet('toys'); updateHud(true);
    });
    $$('[data-toy-use]').forEach(function (b) { b.addEventListener('click', function () {
      var id = b.getAttribute('data-toy-use'); var it = PL.byId(id); if (!it) return;
      state.toysInMachine = [id].concat(state.toysInMachine.filter(function (x) { return x !== id; })).slice(0, 3);
      saveNow(); injectCustomToMachine(it, true); toast(t('tToySaved', { name: it.names.ko })); openSheet('toys');
    }); });
    $$('[data-toy-del]').forEach(function (b) { b.addEventListener('click', async function () {
      var id = b.getAttribute('data-toy-del');
      await idbDel(id);
      state.customIds = state.customIds.filter(function (x) { return x !== id; });
      state.toysInMachine = state.toysInMachine.filter(function (x) { return x !== id; });
      PL.removeCustom(id); saveNow(); toast(t('tToyDeleted')); openSheet('toys'); updateHud(true);
    }); });
  }
  function injectCustomToMachine(it, force) {
    if (!it || !engine) return;
    if (state.machine === 'gacha') return; // 가차는 drawDesign 의 rare 풀에서 자동 등장
    if (!force) {
      // 이미 있으면 중복 투입 안 함
      if (engine.items.some(function (x) { return x.id === it.id && !x.gone; })) return;
      engine.addItem(it, {});
    } else {
      if (!engine.items.some(function (x) { return x.id === it.id && !x.gone; })) engine.addItem(it, {});
    }
  }

  // ---------------------------------------------------------------- offline / idle
  function applyOffline(now) {
    var elapsed = Math.max(0, now - (state.lastTs || now));
    if (elapsed < 60000) return;
    var capH = offlineCapH();
    var capped = Math.min(elapsed, capH * 3600000);
    var earned = capped / 60000 * coinsPerMin();
    var gaugeGain = Math.min(10 - state.gauge, Math.floor(elapsed / (45 * 60000)));
    var show = earned >= 5 || gaugeGain > 0;
    state.coins += earned;
    state.gauge = Math.min(10, state.gauge + Math.max(0, gaugeGain));
    state.lastTs = now;
    if (show) showOfflineModal(elapsed, earned, Math.max(0, gaugeGain));
  }
  function showOfflineModal(elapsed, earned, gaugeGain) {
    var ov = $('#offlineModal'); if (!ov) return;
    var min = Math.floor(elapsed / 60000), h = Math.floor(min / 60), m = min % 60;
    var timeStr = h > 0 ? t('offTimeH', { h: h, m: m }) : t('offTimeM', { m: m });
    ov.innerHTML = '<div class="off-card"><div class="off-emoji">🌙✨</div><h2>' + t('offTitle') + '</h2><p>' + t('offBody', { time: timeStr }) + '</p>' +
      '<div class="off-rewards"><span>🪙 ' + t('offCoins', { n: fmt(earned) }) + '</span>' + (gaugeGain > 0 ? '<span>⚡ ' + t('offGauge', { n: gaugeGain }) + '</span>' : '') + '</div>' +
      '<button class="pill-btn primary" id="btnOffClaim">' + t('offClaim') + '</button></div>';
    ov.classList.remove('hidden');
    var b = $('#btnOffClaim'); if (b) b.addEventListener('click', function () { ov.classList.add('hidden'); sfx('coin'); updateHud(true); });
  }

  // ---------------------------------------------------------------- init / bindings
  function initDom() {
    sheetOverlay = $('#sheetOverlay'); sheetBox = $('#sheet');

    var bh = $('#btnHelp'); if (bh) bh.addEventListener('click', function () { sfx('click'); openSheet('help'); });
    $('#btnSettings').addEventListener('click', function () { sfx('click'); openSheet('settings'); });
    $('#btnSwitch').addEventListener('click', function () { sfx('click'); openSheet('switch'); });
    $('#btnView').addEventListener('click', function () { var v = engine.cycleView(); sfx('click'); updateHud(true); });
    var jc = $('#jpChip'); if (jc) jc.addEventListener('click', function () { sfx('click'); openSheet('info'); });
    $('#btnPhoto').addEventListener('click', function () { openPhotoZone(); });
    $$('.drawer-btn').forEach(function (b) { b.addEventListener('click', function () { sfx('click'); openSheet(b.getAttribute('data-open')); }); });
    var menuBtn = $('#btnMenu'), menuDrawer = $('#menuDrawer');
    if (menuBtn && menuDrawer) {
      menuBtn.addEventListener('click', function (e) { e.stopPropagation(); sfx('click'); menuDrawer.classList.toggle('hidden'); });
      document.addEventListener('pointerdown', function (e) {
        if (menuDrawer.classList.contains('hidden')) return;
        if (e.target === menuBtn || menuBtn.contains(e.target) || menuDrawer.contains(e.target)) return;
        menuDrawer.classList.add('hidden');
      });
    }
    $('#btnDrop').addEventListener('click', onDropPressed);
    $('#btnAuto').addEventListener('click', function () { doAutoGrab(); });
    $('#btnCrank').addEventListener('click', function () { if (state.machine === 'gacha') doGachaPlay(); });
    sheetOverlay.addEventListener('click', function (e) { if (e.target === sheetOverlay) closeSheet(); });
    var resOv = $('#resultOverlay'); if (resOv) resOv.addEventListener('click', function (e) { if (e.target === resOv) closeResult(); });
    document.addEventListener('pointerdown', function once() { if (SFX) { SFX.init(); SFX.enabled = state.settings.sound; SFX.vibEnabled = state.settings.vib; } document.removeEventListener('pointerdown', once); }, { once: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { saveNow(); } else { lastHudStr = ''; updateHud(true); }
    });
    window.addEventListener('beforeunload', function () { saveNow(); });
  }

  function openPhotoZone() {
    if (!pz) return;
    pz.open();
  }

  function tickLoop() {
    // 120ms 틱: 값이 바뀔 때만 DOM 갱신
    if (!state) return;
    if (state.__hold) { return; } // timeWarp 직후 자리 비움 테스트용 저장 정지
    var now = Date.now();
    // 날짜 변경(05:00 리셋)
    var dk = dayKeyOf(now);
    if (dk !== state.day) {
      state.day = dk; state.tickets = Math.max(state.tickets, 3); state.rerollFree = 1; state.assignedFreeUsed = false; state.firstCapsule = false;
      saveNow();
    }
    // 방치 코인 누적 (초당)
    state.coins += coinsPerMin() / 60 * 0.12;
    saveNow(now);
    updateHud(false);
    refreshDropBtn();
  }

  function exposeDebug() {
    window.__claw = {
      state: state, engine: engine, t: t, get lang() { return lang; },
      save: saveNow, updateHud: updateHud, setLang: setLang, openSheet: openSheet, closeSheet: closeSheet,
      grant: function (c, tk, fr) { state.coins += c || 0; state.tickets += tk || 0; state.fragments += fr || 0; saveNow(); updateHud(true); },
      switchMachine: switchMachine,
      playCrane: doCranePlay, playGacha: doGachaPlay, autoGrab: doAutoGrab,
      todayJackpotId: todayJackpotId, jackpotItem: function (k) { return jackpotItem(k || kindOfMachine(state.machine)); }, shelfScore: shelfScore, feverCount: feverCount,
      poolCounts: function () { return PL.counts(); },
      unlockedStickers: unlockedStickers, coinsPerMin: coinsPerMin,
      alignToJackpot: function () { var ji = engine.jackpotItem; if (!ji) return null; engine.crane.gx = ji.x; engine.crane.gz = ji.z; return { x: ji.x, z: ji.z }; },
      alignTo: function (idx) { var it = engine.items.filter(function (x) { return !x.gone; })[idx || 0]; if (!it) return null; engine.crane.gx = it.x; engine.crane.gz = it.z; return { id: it.id, x: it.x, z: it.z }; },
      setView: function (n) { engine.setView(n); updateHud(true); },
      bigText: bigText, toast: toast, openPhotoZone: openPhotoZone,
      timeWarp: function (ms) { state.__hold = true; state.lastTs = Date.now() - ms; state.coins += 0.25; saveNow(Date.now() - ms); },
      pz: function () { return pz; },
      capsule3d: function () { return capsuleShow; },
      stopGrab: function () { return engine.requestStopGrab(); },
      isBusy: function () { return busy; }
    };
  }

  async function boot() {
    state = loadState();
    delete state.__hold;
    if (!state.lang) state.lang = detectLang();
    lang = I18N[state.lang] ? state.lang : detectLang();
    state.lang = lang;
    applyStaticI18n();
    // 기존 설정 반영
    if (SFX) { SFX.enabled = state.settings.sound; SFX.vibEnabled = state.settings.vib; }

    initEngine();
    engine.setQuality(state.settings.quality || 'mid');

    // 커스텀 토이 복원 (IndexedDB)
    try {
      var savedToys = await idbAll();
      (savedToys || []).forEach(function (toy) { if (state.customIds.indexOf(toy.id) >= 0) PL.addCustom(toy); });
    } catch (e) { /* ignore */ }

    // 랜덤 입장 배정: 30분 이상 비었거나 날짜가 바뀌면 새 세션
    var now = Date.now();
    var newSession = !state.lastSessionTs || (now - state.lastSessionTs > 30 * 60000) || !state.assigned;
    if (newSession) { state.machine = assignMachine(false); }
    else { state.machine = state.machine || state.assigned || 'standard'; }

    // 자리 비움 보상
    applyOffline(now);

    initDom();
    initJoystick();
    initKeyboard();
    initCrankDial();

    buildMachineScene();

    // 표준 포토존
    if (window.ClawPhotoZone) {
      pz = new window.ClawPhotoZone({
        getBackdrop: function () { return engine.captureDataURL(720, 1026); },
        getBackdropAsync: function (w, h, cb) { return engine.captureBackdropAsync(w, h, cb); },
        getUnlocked: unlockedStickers,
        getScore: shelfScore,
        stickers: STICKER_FILES,
        sfx: SFX,
        t: t, toast: toast, getLang: function () { return lang; }
      });
    }

    // v1.2: 3D 캡슐 언박싱 전용 스튜디오 씬
    if (window.ClawCapsule3D) {
      try { capsuleShow = new window.ClawCapsule3D(engine); } catch (e) { console.warn('capsule3d init fail', e); capsuleShow = null; }
    }

    exposeDebug();
    updateHud(true);

    // 로딩 숨김
    var ld = $('#loading'); if (ld) ld.classList.add('fade');
    setTimeout(function () { if (ld) ld.remove(); }, 500);

    setInterval(tickLoop, 120);
    // 첫 화면 진입 연출: 네온 부팅
    engine.pulse('win');
    setTimeout(function () { engine.pulse('win'); }, 300);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
