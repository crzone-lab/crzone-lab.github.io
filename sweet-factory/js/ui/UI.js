// FruitRabbit: Sweet Factory — DOM UI (chrome-gauge HUD · glass dock · codex · help · settings · offline · sticker gifts)
import {
  C, STAGES, FRUITS, FRUIT_IDS, DOCK, dockCost, factoryInfo, stageFruits, fruitInfo, formatNum,
  rabbitSrc, rabbitLabel, RABBITS, JELLY_CODEX, EXTRA_CODEX, STICKERS, stickerUnlockedCount,
  crewCount, crewMember, TIERS, eventInfo, pickTitleBg, pickTitleRabbits, loadRemix, saveRemix,
} from '../data/content.js?v=20261218f';
import { makeT, detectLang, normLang, LOCALES, LANG_LABEL, langLabel } from '../data/i18n.js?v=20261218f';
import { PhotoZone } from './PhotoZone.js?v=20261222pz';

const VERSION = '1.2.0';
const SCREENS = ['scr-title', 'scr-codex'];
const OVERLAYS = ['ov-help', 'ov-settings', 'ov-offline'];

export class UI {
  constructor(engine, view, sfx) {
    this.engine = engine;
    this.view = view;
    this.sfx = sfx;
    this.root = document.getElementById('stage');
    this.canvas = document.getElementById('field');
    this.lang = normLang(engine.save.settings.lang || detectLang());
    if (!LOCALES.includes(this.lang)) this.lang = 'en';
    this.t = makeT(this.lang);
    this.view.setT(this.t);
    this.photoZone = new PhotoZone(engine, sfx, this);
    this.toastTimer = null;
    this.bannerTimer = null;
    this.guideTimer = null;
    this.guideTimer2 = null;
    this.giftQueue = [];
    this.giftShowing = false;
    this.giftTimer = null;
    this.syncAcc = 0;
    this.lastCombo = 0;
    this.lastFever = false;
    this.lastDockKey = '';
  }

  // ---------- boot ----------
  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 120));
    if (window.visualViewport) window.visualViewport.addEventListener('resize', () => this.resize());
    this.root.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]');
      if (!el) return;
      this.act(el.dataset.act, el.dataset.arg, el, e);
    });
    this.bindPointer();
    this.bindKeys();

    const eng = this.engine;
    eng.on('expanded', (d) => { this.stageBanner(d); this.toast(this.t('toast_expand')); });
    eng.on('upgraded', (d) => { if (d.id === 'belt' || d.id === 'value') this.toast(this.t('toast_upgrade')); });
    eng.on('crew-new', () => this.toast(this.t('toast_crew')));
    eng.on('fever', () => { this.toast(this.t('toast_fever')); });
    eng.on('fever-end', () => {});
    eng.on('combo-milestone', (d) => { this.toast(`${this.t('combo_bonus')} ×${d.combo}  +${formatNum(d.bonus)}`); });
    eng.on('sticker-gift', (d) => this.queueStickerGift(d));
    eng.on('offline', (d) => this.showOffline(d));
    eng.on('toast', (d) => { if (d && d.key) this.toast(this.t(d.key, d)); });
    eng.on('offline-collected', (d) => { if (d && d.amount > 0) this.toast(`+${formatNum(d.amount)} 🪙`); });
    eng.on('event-start', (d) => {
      const def = d && d.def ? d.def : eventInfo(d && d.type);
      if (!def) return;
      this.hideGuide();
      const ico = def.icon ? def.icon + ' ' : '';
      this.toast(`${ico}${this.t(def.nameKey)} — ${this.t(def.descKey)}`);
    });

    this.applySettings();
    this.renderTitle();
    this.show('scr-title');
    this.syncDocLang();
    if (this.lang !== normLang(eng.save.settings.lang)) eng.setLang(this.lang);
  }

  t_(k, p) { return this.t(k, p); }

  syncDocLang() {
    document.documentElement.lang = this.lang === 'zh-TW' ? 'zh-Hant-TW' : this.lang;
    const at = this.t('app_title'), suffix = 'FruitRabbit: Sweet Factory';
    document.title = at === suffix ? suffix : `${at} — ${suffix}`;
    this.localizeStaticHud();
  }

  localizeStaticHud() {
    const map = { 'open-photo': this.t('photoTitle'), 'open-help': this.t('help'), 'open-settings': this.t('settings'), 'open-codex': this.t('codex') };
    document.querySelectorAll('#hud [data-act]').forEach((b) => {
      const label = map[b.dataset.act];
      if (label) { b.setAttribute('aria-label', label); b.setAttribute('title', label); }
    });
  }

  resize() {
    // Full-bleed stage on every phone: the 720-wide design always spans the screen width, and its height
    // stretches with the device ratio (taller than 9:16 -> extra sky/factory band, no letterbox). Wider
    // viewports (tablets / desktop) stretch horizontally instead, keeping the 720×1280 play scene centered.
    const vw = Math.max(1, window.innerWidth);
    const vh = Math.max(1, window.innerHeight);
    const ratio = vw / vh;
    const base = C.W / C.H;
    let sw = C.W, sh = C.H;
    if (ratio < base) sh = C.W * vh / vw;
    else if (ratio > base) sw = C.H * vw / vh;
    const s = vw / sw; // == vh / sh  → exact full-screen fit from 0,0
    this.root.style.width = sw + 'px';
    this.root.style.height = sh + 'px';
    this.root.style.transform = `scale(${s})`;
    // real safe-area insets are CSS px on the viewport; convert them into stage logical units
    // (the stage is scaled by s, so an unscaled env() value would shrink by s).
    let st = 0, sr = 0, sb = 0, sl = 0;
    const probe = document.getElementById('safe-probe');
    if (probe) {
      const cs = getComputedStyle(probe);
      st = parseFloat(cs.paddingTop) || 0; sr = parseFloat(cs.paddingRight) || 0;
      sb = parseFloat(cs.paddingBottom) || 0; sl = parseFloat(cs.paddingLeft) || 0;
    }
    this.root.style.setProperty('--safe-top', (st / s) + 'px');
    this.root.style.setProperty('--safe-right', (sr / s) + 'px');
    this.root.style.setProperty('--safe-bot', (sb / s) + 'px');
    this.root.style.setProperty('--safe-left', (sl / s) + 'px');
    this.sw = sw; this.sh = sh; this.scale = s;
    this.canvas.width = Math.max(1, Math.round(sw));
    this.canvas.height = Math.max(1, Math.round(sh));
    this.view.setLayout(this.canvas.width, this.canvas.height);
  }

  applySettings() {
    this.sfx.enabled = !!this.engine.save.settings.sfx;
    this.sfx.hapticsEnabled = !!this.engine.save.settings.haptics;
  }

  // ---------- pointer: tap or drag a belt jelly into its fruit jar ----------
  bindPointer() {
    const pt = (ev) => {
      const r = this.root.getBoundingClientRect();
      const sx = ((ev.clientX - r.left) / r.width) * (this.sw || C.W);
      const sy = ((ev.clientY - r.top) / r.height) * (this.sh || C.H);
      return { x: sx - (this.view.ox || 0), y: sy - (this.view.oy || 0) };
    };
    const down = (ev) => {
      if (ev.target.closest('button') || ev.target.closest('.overlay') || ev.target.closest('.screen')) return;
      const p = pt(ev);
      const hit = this.engine.pointerDown(p.x, p.y);
      if (hit) { ev.preventDefault(); this.sfx.play('sfx_tap'); }
    };
    const move = (ev) => {
      if (!this.engine.input.active) return;
      const p = pt(ev);
      this.engine.pointerDrag(p.x, p.y);
    };
    const up = (ev) => {
      if (!this.engine.input.active) return;
      const p = pt(ev);
      this.engine.pointerUp(p.x, p.y);
    };
    this.canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  bindKeys() {
    window.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') {
        const open = OVERLAYS.find((o) => !document.getElementById(o).classList.contains('hidden'));
        if (open) { this.closeOverlay(open); return; }
        if (!document.getElementById('scr-codex').classList.contains('hidden')) { this.act('close-codex'); return; }
      }
      if (document.getElementById('hud').classList.contains('hidden')) return;
      const idx = ['1', '2', '3', '4'].indexOf(ev.key);
      if (idx >= 0) {
        const id = DOCK[idx] && DOCK[idx].id;
        if (id) this.act('dock-buy', id, document.getElementById('dock-' + id));
      }
    });
  }

  // ---------- navigation ----------
  show(id) {
    SCREENS.forEach((s) => { const el = document.getElementById(s); if (el) el.classList.toggle('hidden', s !== id); });
    OVERLAYS.forEach((o) => { const el = document.getElementById(o); if (el) el.classList.add('hidden'); });
    document.getElementById('hud').classList.add('hidden');
    if (this.engine) this.engine.playing = id !== 'scr-title';
  }

  showHud() {
    SCREENS.forEach((s) => { const el = document.getElementById(s); if (el) el.classList.add('hidden'); });
    OVERLAYS.forEach((o) => { const el = document.getElementById(o); if (el) el.classList.add('hidden'); });
    document.getElementById('hud').classList.remove('hidden');
    this.engine.playing = true;
    this.renderDock();
    this.syncHud();
    if (this.engine.save.totalTaps < 3) this.showGuide(`${this.t('guide_tap')}`, 6200);
  }

  openOverlay(id) { document.getElementById(id).classList.remove('hidden'); }
  closeOverlay(id) { document.getElementById(id).classList.add('hidden'); }

  act(act, arg, el) {
    const e = this.engine;
    switch (act) {
      case 'start':
        this.sfx.card();
        this.engine.playing = true;
        this.engine.startSession();
        this.showHud();
        this.sessionBanner();
        this.sfx.play('sfx_upgrade');
        break;
      case 'to-title':
        this.sfx.card();
        this.renderTitle();
        this.show('scr-title');
        break;
      case 'open-photo':
        this.sfx.card();
        this.photoZone.open();
        break;
      case 'open-help':
        this.sfx.card();
        this.renderHelp();
        this.openOverlay('ov-help');
        break;
      case 'open-settings':
        this.sfx.card();
        this.renderSettings();
        this.openOverlay('ov-settings');
        break;
      case 'close-overlay':
        this.sfx.card();
        this.closeOverlay(arg);
        break;
      case 'dock-buy': {
        const before = e.save.gold;
        const ok = e.buy(arg);
        if (ok) {
          if (e.run) { /* no run state in this game */ }
          this.syncHud();
        } else if (el) {
          el.classList.remove('deny'); void el.offsetWidth; el.classList.add('deny');
        }
        void before;
        break;
      }
      case 'open-codex':
        this.sfx.card();
        this.renderCodex();
        this.show('scr-codex');
        break;
      case 'close-codex':
        this.sfx.card();
        this.showHud();
        break;
      case 'collect-offline': {
        const got = e.collectOffline();
        if (got > 0) { this.sfx.play('sfx_coin'); this.sfx.play('sfx_gold'); }
        this.closeOverlay('ov-offline');
        this.syncHud();
        break;
      }
      case 'gift-ok':
        this.dismissStickerGift();
        break;
      case 'lang':
        this.relocalize(arg);
        break;
      case 'toggle-sfx':
        e.setSetting('sfx', !e.save.settings.sfx); this.applySettings(); this.renderSettings(); this.sfx.card();
        break;
      case 'toggle-haptics':
        e.setSetting('haptics', !e.save.settings.haptics); this.applySettings(); this.renderSettings(); this.sfx.card();
        break;
      case 'reset':
        if (window.confirm(this.t('reset_confirm'))) {
          e.resetSave();
          this.view.bgKey = null; this.view.prevBgKey = null; this.view.bgFadeLocal = 0;
          this.closeOverlay('ov-settings');
          this.toast(this.t('reset_done'));
          this.renderTitle();
          this.show('scr-title');
        }
        break;
      default:
        break;
    }
  }

  // ---------- shared bits ----------
  toast(text) {
    const el = document.getElementById('toast');
    if (!el || !text) return;
    el.textContent = text;
    el.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove('show'), 1900);
  }

  showGuide(text, ms) {
    const el = document.getElementById('hud-guide');
    if (!el) return;
    el.textContent = text || '';
    el.classList.remove('hidden', 'fade');
    clearTimeout(this.guideTimer); clearTimeout(this.guideTimer2);
    this.guideTimer = setTimeout(() => {
      el.classList.add('fade');
      this.guideTimer2 = setTimeout(() => el.classList.add('hidden'), 420);
    }, ms || 4600);
  }

  hideGuide() {
    const el = document.getElementById('hud-guide');
    if (el) el.classList.add('hidden');
    clearTimeout(this.guideTimer); clearTimeout(this.guideTimer2);
  }

  // ---------- sticker gift popup ----------
  queueStickerGift(d) {
    if (!d) return;
    this.giftQueue.push(d);
    if (!this.giftShowing) this.showNextGift();
  }
  showNextGift() {
    const el = document.getElementById('sticker-gift');
    const d = this.giftQueue.shift();
    if (!el || !d) { this.giftShowing = false; return; }
    this.giftShowing = true;
    el.innerHTML = `
      <div class="sg-card">
        <div class="sg-rays"></div>
        <div class="sg-title">🎁 ${this.t('stickerGift')}</div>
        <div class="sg-art"><img src="${d.src}" alt="${this.t(d.nameKey)}" /></div>
        <div class="sg-name">${this.t(d.nameKey)}</div>
        <div class="sg-sub">${this.t('stickerGiftSub', { n: formatNum(d.need) })}</div>
        <div class="sg-hint">${this.t('stickerGiftHint')}</div>
        <button type="button" class="sg-ok" data-act="gift-ok">${this.t('stickerGiftOk')}</button>
      </div>`;
    el.classList.add('show');
    clearTimeout(this.giftTimer);
    this.giftTimer = setTimeout(() => this.dismissStickerGift(), 3800);
  }
  dismissStickerGift() {
    clearTimeout(this.giftTimer);
    const el = document.getElementById('sticker-gift');
    if (!el) { this.giftShowing = false; return; }
    el.classList.remove('show');
    if (!this.giftQueue.length) { this.giftShowing = false; return; }
    this.giftTimer = setTimeout(() => this.showNextGift(), 420);
  }

  // ---------- stage banner ----------
  stageBanner(d) {
    const el = document.getElementById('stage-banner');
    if (!el) return;
    const inf = this.engine.info();
    el.classList.remove('session');
    const tierTxt = d.tier > 1 ? `<span class="sb-tier">${this.t('tier_word', { n: d.tier })}</span>` : '';
    el.innerHTML = `
      ${tierTxt}
      <span class="sb-k">${this.t('factory_lv_line', { n: d.lv })}</span>
      <b>${this.t(inf.stage.nameKey)}</b>
      <span class="sb-b">+${formatNum(d.bonus)} 🪙</span>`;
    el.classList.add('show');
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => el.classList.remove('show'), 2800);
  }

  // ---------- new-session banner (every start rolls a new shop theme / fruit line / rabbit crew) ----------
  sessionBanner() {
    const el = document.getElementById('stage-banner');
    if (!el) return;
    const e = this.engine;
    const inf = e.info();
    const fruits = e.sessionFruits().map((f) => this.t('fruit_' + f)).join(' · ');
    el.classList.add('session');
    el.innerHTML = `
      <span class="sb-k">${this.t('session_open')}</span>
      <b>${this.t(inf.stage.nameKey)}</b>
      <span class="sb-b">${fruits}</span>`;
    el.classList.add('show');
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => el.classList.remove('show'), 3400);
  }

  // ---------- offline modal ----------
  showOffline(d) {
    if (!d || !d.amount) return;
    const h = Math.floor(d.sec / 3600);
    const m = Math.floor((d.sec % 3600) / 60);
    const el = document.getElementById('ov-offline');
    el.innerHTML = `
      <div class="chrome-frame offline-frame">
        <div class="inner offline-card">
          <div class="off-ico"><img src="assets/jelly/gold_jelly.webp" alt="" /></div>
          <div class="off-title">${this.t('offline_title')}</div>
          <div class="off-sub">${this.t('offline_sub')}</div>
          <div class="off-amount">+${formatNum(d.amount)}<small>🪙</small></div>
          <div class="off-meta">${this.t('offline_time', { h, m })} · ${this.t('offline_rate', { n: formatNum(this.engine.idlePerSec()) })}</div>
          <button class="btn neon gold" data-act="collect-offline">🪙 ${this.t('offline_ok')}</button>
        </div>
      </div>`;
    this.openOverlay('ov-offline');
    this.sfx.play('sfx_gold');
  }

  // ---------- title ----------
  renderTitle(keepRoll) {
    const t = this.t;
    const el = document.getElementById('scr-title');
    // every title visit rolls a different bright shop backdrop & a fresh ring of 8 original FruitRabbits
    const remix = loadRemix();
    let bg, rabbits;
    if (keepRoll && this.titlePick) {
      bg = this.titlePick.bg; rabbits = this.titlePick.rabbits;
    } else {
      bg = pickTitleBg(remix.titleBg);
      rabbits = pickTitleRabbits(remix.titleRabbits);
      saveRemix({ titleBg: bg, titleRabbits: rabbits.slice() });
      this.titlePick = { bg, rabbits };
    }
    if (el.dataset.titleBg !== bg || !keepRoll) el.style.setProperty('--title-bg', `url("../assets/bg/${bg}.webp")`);
    el.dataset.titleBg = bg;
    const stars = [[17, 22, '#FFE066', '0s', 16], [80, 10, '#FFFFFF', '0.6s', 13], [7, 50, '#FF9ED0', '1.1s', 14], [90, 42, '#FFE066', '0.3s', 12], [12, 74, '#FFFFFF', '1.4s', 13], [86, 76, '#FF9ED0', '0.8s', 15], [50, 2, '#FFE066', '1.8s', 13], [34, 90, '#FFFFFF', '0.2s', 12], [66, 92, '#FFE066', '1.0s', 14], [26, 6, '#FF9ED0', '2.2s', 11], [72, 4, '#FFFFFF', '1.6s', 11]];
    el.innerHTML = `
      <div class="title-glow"></div>
      <div class="title-hero">
        <div class="title-sparkles" aria-hidden="true">
          ${stars.map(([x, y, c, d, s]) => `<i style="left:${x}%;top:${y}%;background:${c};--d:${d};width:${s}px;height:${s}px"></i>`).join('')}
        </div>
        <img class="title-logo" src="assets/ui/title_logo.webp" alt="${t('app_title')}" />
        ${rabbits.map((f, i) => `<img class="title-rabbit tr-${i}" src="${rabbitSrc(f)}" alt="" aria-hidden="true" data-rabbit="${f}" />`).join('')}
      </div>
      <div class="title-sub">${t('subtitle')}</div>
      <button class="start-btn" data-act="start">${t('tap_start')}</button>
      <div class="lang-row">
        ${LOCALES.map((l) => `<button class="lang-chip ${l === this.lang ? 'active' : ''}" data-act="lang" data-arg="${l}">${langLabel(this.lang, l)}</button>`).join('')}
      </div>
      <div class="version">${t('app_title')} · v${VERSION} · CRZONE Creative<br>${t('title_meta')}</div>
    `;
  }

  // ---------- HUD ----------
  renderDock() {
    const t = this.t;
    const dock = document.getElementById('live-dock');
    if (!dock) return;
    dock.innerHTML = DOCK.map((d) => `
      <button class="dock-btn" id="dock-${d.id}" data-act="dock-buy" data-arg="${d.id}" title="${t(d.descKey)}">
        <img class="dk-ico" src="${d.icon}" alt="" />
        <span class="dk-name">${t(d.nameKey)}</span>
        <span class="dk-lv" id="dk-lv-${d.id}">Lv 0</span>
        <span class="dk-cost"><i class="coin-dot"></i><b id="dk-cost-${d.id}">0</b></span>
      </button>`).join('');
    this.lastDockKey = '';
    this.syncDock();
  }

  syncDock() {
    const e = this.engine;
    const gold = e.save.gold;
    for (const d of DOCK) {
      const btn = document.getElementById('dock-' + d.id);
      if (!btn) continue;
      let lvl, maxed = false, cost;
      if (d.id === 'expand') { lvl = e.save.lv; cost = dockCost('expand', lvl); }
      else { lvl = e.save.upg[d.id] || 0; maxed = lvl >= d.max; cost = dockCost(d.id, lvl); }
      const can = !maxed && gold >= cost;
      btn.classList.toggle('max', maxed);
      btn.classList.toggle('can', can);
      const lvEl = document.getElementById('dk-lv-' + d.id);
      if (lvEl) lvEl.textContent = maxed ? this.t('max_lv') : `Lv ${lvl}`;
      const costEl = document.getElementById('dk-cost-' + d.id);
      if (costEl) costEl.textContent = maxed ? '—' : formatNum(cost);
    }
  }

  syncHud() {
    const e = this.engine;
    const s = e.save;
    const inf = e.info();
    const goldEl = document.getElementById('hud-gold');
    if (goldEl) goldEl.textContent = formatNum(s.gold);
    const fEl = document.getElementById('hud-factory');
    if (fEl) fEl.textContent = (inf.tier > 1 ? `${this.t('tier_word', { n: inf.tier })} · ` : '') + this.t('factory_lv_line', { n: s.lv });
    const stEl = document.getElementById('hud-stage');
    if (stEl) stEl.textContent = this.t(inf.stage.nameKey);
    const idleEl = document.getElementById('hud-idle');
    if (idleEl) idleEl.textContent = `+${formatNum(e.idlePerSec())}${this.t('per_sec')}`;
    const idleLbl = document.getElementById('hud-idle-label');
    if (idleLbl) idleLbl.textContent = this.t('idle_rate');
    const codexEl = document.getElementById('hud-codex-label');
    if (codexEl) codexEl.textContent = `${this.t('codex')} ${this.jellyFound()}/${JELLY_CODEX.length + EXTRA_CODEX.length}`;

    // combo badge
    const comboEl = document.getElementById('hud-combo');
    if (comboEl) {
      if (e.combo >= 2) {
        comboEl.textContent = `×${e.combo} ${this.t('combo')}`;
        comboEl.classList.add('show');
        if (e.combo !== this.lastCombo) {
          comboEl.classList.remove('pop'); void comboEl.offsetWidth; comboEl.classList.add('pop');
        }
      } else comboEl.classList.remove('show');
      this.lastCombo = e.combo;
    }

    // glass-tube fever gauge
    const pct = e.feverT > 0 ? 100 : e.feverGauge;
    const liquid = document.getElementById('fever-liquid');
    if (liquid) liquid.style.width = `${pct}%`;
    const tube = document.getElementById('fever-tube');
    const on = e.feverT > 0;
    if (tube) { tube.classList.toggle('fever-on', on); tube.classList.toggle('ready', !on && e.feverGauge >= 100); }
    const fl = document.getElementById('fever-label');
    if (fl) fl.textContent = on ? `${this.t('fever_on')} ${e.feverT.toFixed(1)}s` : `${this.t('fever')} ${Math.round(e.feverGauge)}%`;
    const fx = document.getElementById('fever-x2');
    if (fx) fx.textContent = on ? `⚡ ${this.t('x2')}` : '';

    // Sweet Challenge mini-event chip (name + countdown + draining bar)
    const evEl = document.getElementById('event-chip');
    if (evEl) {
      const ev = e.event ? eventInfo(e.event.type) : null;
      if (ev && e.playing) {
        evEl.classList.remove('hidden');
        evEl.dataset.type = ev.id;
        const evIco = document.getElementById('event-ico');
        if (evIco) evIco.textContent = ev.icon || '✨';
        const evName = document.getElementById('event-name');
        if (evName) evName.textContent = this.t(ev.nameKey);
        const evTime = document.getElementById('event-time');
        if (evTime) evTime.textContent = `${Math.max(0, Math.ceil(e.event.t))}s`;
        const evBar = document.getElementById('event-bar');
        if (evBar) evBar.style.width = `${Math.max(0, Math.min(100, (e.event.t / e.event.dur) * 100))}%`;
      } else {
        evEl.classList.add('hidden');
      }
    }

    // first-time guide fade
    if (s.totalTaps >= 4) this.hideGuide();

    this.syncDock();
  }

  jellyFound() {
    const d = this.engine.save.discovered || {};
    let n = 0;
    for (const it of JELLY_CODEX) if (d[it.id]) n++;
    for (const it of EXTRA_CODEX) if (d[it.id]) n++;
    return n;
  }
  crewFound() {
    const cs = this.engine.save.crewSeen || {};
    let n = 0;
    for (const f of RABBITS) if (cs[f]) n++;
    return n;
  }

  // ---------- codex ----------
  renderCodex() {
    const t = this.t;
    const e = this.engine;
    const s = e.save;
    const disc = s.discovered || {};
    const seen = s.crewSeen || {};
    const el = document.getElementById('scr-codex');
    const jellyItems = [
      ...JELLY_CODEX.map((it) => ({ ...it, label: `${t(it.fruitKey)} ${t(it.nameKey)}` })),
      ...EXTRA_CODEX.map((it) => ({ ...it, label: t(it.nameKey) })),
    ];
    el.innerHTML = `
      <div class="codex-top">
        <button class="chrome-round" data-act="close-codex" aria-label="${t('back')}">◀</button>
        <div class="codex-head">
          <div class="cx-title">${t('codex_title')}</div>
          <div class="cx-sub">${t('codex_jelly_progress', { n: this.jellyFound() })} · ${t('codex_crew_progress', { n: this.crewFound() })}</div>
        </div>
        <div class="chrome-pill mini"><i class="coin-dot"></i><b>${formatNum(s.gold)}</b></div>
      </div>
      <div class="scroll-area">
        <div class="sec-head"><b>${t('codex_jelly_sec')}</b><small>${t('codex_jelly_progress', { n: this.jellyFound() })}</small></div>
        <div class="jelly-grid">
          ${jellyItems.map((it) => {
            const has = !!disc[it.id];
            return `<div class="jelly-card ${has ? '' : 'locked'}">
              <img src="${it.src}" alt="" loading="lazy" />
              <span class="jc-name">${has ? it.label : '???'}</span>
            </div>`;
          }).join('')}
        </div>
        <div class="hint-box">💡 ${t('codex_jelly_hint')}</div>

        <div class="sec-head"><b>${t('codex_crew_sec')}</b><small>${t('codex_crew_progress', { n: this.crewFound() })}</small></div>
        <div class="crew-grid">
          ${RABBITS.map((f) => {
            const has = !!seen[f];
            return `<div class="crew-card ${has ? '' : 'locked'}">
              <img src="${rabbitSrc(f)}" alt="" loading="lazy" />
              <span class="cc-name">${has ? rabbitLabel(f) : '???'}</span>
            </div>`;
          }).join('')}
        </div>
        <div class="hint-box">💡 ${t('codex_crew_hint')}</div>

        <div class="sec-head"><b>${t('codex_stats')}</b></div>
        <div class="stats-grid">
          <div class="stat-box"><small>${t('total_jelly')}</small><b>${formatNum(s.totalJelly)}</b></div>
          <div class="stat-box"><small>${t('merges')}</small><b>${formatNum(s.merges)}</b></div>
          <div class="stat-box"><small>${t('jackpots')}</small><b>${formatNum(s.jackpots)}</b></div>
          <div class="stat-box"><small>${t('best_combo')}</small><b>×${formatNum(s.bestCombo)}</b></div>
          <div class="stat-box"><small>${t('factories_done')}</small><b>${formatNum(s.lv - 1)}</b></div>
          <div class="stat-box"><small>${t('idle_rate')}</small><b>+${formatNum(e.idlePerSec())}${t('per_sec')}</b></div>
        </div>
        <div style="height:20px"></div>
      </div>
    `;
  }

  // ---------- help ----------
  renderHelp() {
    const t = this.t;
    const el = document.getElementById('ov-help');
    const icons = ['👆', '💞', '⚡', '🐰', '🎛️', '📦'];
    const steps = [1, 2, 3, 4, 5, 6].map((i) => `
      <div class="help-step">
        <div class="hs-ico">${icons[i - 1]}</div>
        <div class="hs-main"><b>${t('help_' + i + '_t')}</b><p>${t('help_' + i + '_b')}</p></div>
      </div>`).join('');
    el.innerHTML = `
      <div class="chrome-frame help-frame">
        <div class="inner help-sheet">
          <div class="help-head">
            <div class="help-badge">?</div>
            <div class="help-head-txt"><b>${t('help_title')}</b><small>${t('help_sub')}</small></div>
            <button class="chrome-round small" data-act="close-overlay" data-arg="ov-help">✕</button>
          </div>
          <div class="help-body">
            ${steps}
            <div class="help-pc">${t('help_pc')}</div>
          </div>
          <button class="btn neon cyan" data-act="close-overlay" data-arg="ov-help">${t('help_ok')}</button>
        </div>
      </div>`;
  }

  // ---------- settings ----------
  renderSettings() {
    const t = this.t;
    const s = this.engine.save;
    const el = document.getElementById('ov-settings');
    el.innerHTML = `
      <div class="chrome-frame settings-frame">
        <div class="inner settings-sheet">
          <div class="sheet-head">
            <b>${t('settings')}</b>
            <button class="chrome-round small" data-act="close-overlay" data-arg="ov-settings">✕</button>
          </div>
          <div class="setting-row">
            <div class="sr-main">🔊 ${t('sound')}</div>
            <button class="switch ${s.settings.sfx ? 'on' : ''}" data-act="toggle-sfx" aria-label="${t('sound')}" aria-pressed="${s.settings.sfx ? 'true' : 'false'}"></button>
          </div>
          <div class="setting-row">
            <div class="sr-main">📳 ${t('haptics')}</div>
            <button class="switch ${s.settings.haptics ? 'on' : ''}" data-act="toggle-haptics" aria-label="${t('haptics')}" aria-pressed="${s.settings.haptics ? 'true' : 'false'}"></button>
          </div>
          <div class="setting-block">
            <div class="sb-title">🌐 ${t('language')}</div>
            <div class="lang-grid">
              ${LOCALES.map((l) => `<button class="lang-chip ${l === this.lang ? 'active' : ''}" data-act="lang" data-arg="${l}">${langLabel(this.lang, l)}</button>`).join('')}
            </div>
          </div>
          <div class="setting-row danger-row">
            <div class="sr-main">🗑️ ${t('reset')}</div>
            <button class="btn small danger" data-act="reset">${t('reset')}</button>
          </div>
          <div class="sb-meta">FruitRabbit: Sweet Factory · v${VERSION} · CRZONE Creative</div>
        </div>
      </div>`;
  }

  // ---------- language ----------
  relocalize(lang) {
    lang = normLang(lang);
    if (!LOCALES.includes(lang)) lang = 'en';
    this.lang = lang;
    this.t = makeT(lang);
    this.view.setT(this.t);
    this.engine.setLang(lang);
    this.syncDocLang();
    const titleVisible = !document.getElementById('scr-title').classList.contains('hidden');
    const codexVisible = !document.getElementById('scr-codex').classList.contains('hidden');
    if (titleVisible) this.renderTitle(true);
    if (codexVisible) this.renderCodex();
    if (!document.getElementById('ov-settings').classList.contains('hidden')) this.renderSettings();
    if (!document.getElementById('ov-help').classList.contains('hidden')) this.renderHelp();
    if (!document.getElementById('ov-offline').classList.contains('hidden') && this.engine.offline) this.showOffline(this.engine.offline);
    this.renderDock();
    this.syncHud();
    // clear stale opacity-hidden texts rendered in the previous language
    const banner = document.getElementById('stage-banner');
    if (banner && !banner.classList.contains('show')) banner.innerHTML = '';
    const toast = document.getElementById('toast');
    if (toast && !toast.classList.contains('show')) toast.textContent = '';
    const combo = document.getElementById('hud-combo');
    if (combo && !combo.classList.contains('show')) combo.textContent = '';
    this.sfx.card();
  }
}
