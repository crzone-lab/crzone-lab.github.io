// FruitRabbit: Sky Angel — DOM UI (title · home · cloud garden · upgrades · codex · live dock · help · result)
import {
  C, ZONES, FACILITIES, UPGRADES, LIVE_UPGRADES, HELPERS, ANGELS, SKY_EVENTS, liveCost,
  zoneAt, tierAt, facilityCost, upgradeCost, formatNum, rabbitSrc, angelSrc,
} from '../data/content.js?v=20261212r';
import { makeT, detectLang, normLang, LOCALES, LANG_LABEL, langLabel } from '../data/i18n.js?v=20261212r';
import { PhotoZone } from './PhotoZone.js?v=20261222pz';

const VERSION = '1.2.1';
const SCREENS = ['scr-title', 'scr-home', 'scr-sanctuary', 'scr-upgrades', 'scr-codex'];
const OVERLAYS = ['ov-help', 'ov-settings', 'ov-result', 'ov-pause', 'ov-helper', 'ov-rest'];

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
    this.photoZone = new PhotoZone(engine, sfx, this);
    this.helperTarget = null;
    this.toastTimer = null;
    this.bannerTimer = null;
    this.eventTimer = null;
    this.giftQueue = [];
    this.giftShowing = false;
    this.giftTimer = null;
    this.syncAcc = 0;
    this.lastAuto = null;
  }

  // ---------- boot ----------
  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.root.addEventListener('click', (e) => {
      const el = e.target.closest('[data-act]');
      if (el) { this.act(el.dataset.act, el.dataset.arg, el, e); return; }
      if (e.target.closest('#scr-title')) this.act('to-home');
    });
    this.bindPointer();
    this.bindKeys();

    this.engine.on('result', (d) => this.showResult(d));
    this.engine.on('toast', (d) => {
      const key = typeof d === 'string' ? d : (d && d.key) || '';
      if (key) this.toast(this.t(key, d));
    });
    this.engine.on('zone', (d) => this.zoneBanner(d));
    this.engine.on('fever', () => this.pulseFever());
    this.engine.on('save-changed', () => this.refreshActiveScreen());
    this.engine.on('live-bought', () => this.syncLiveDock());
    this.engine.on('event', (d) => this.showEvent(d));
    this.engine.on('event-end', () => this.hideEvent());
    this.engine.on('rest', () => this.openRest());
    this.engine.on('revived', () => { this.closeOverlay('ov-rest'); this.toast(this.t('rest_sub')); });
    this.engine.on('auto-changed', () => this.syncAuto());
    this.engine.on('sticker-gift', (d) => this.queueStickerGift(d));

    this.applySettings();
    this.renderTitle();
    this.show('scr-title');
    this.syncDocLang();
    if (this.lang !== normLang(this.engine.save.settings.lang)) this.engine.setLang(this.lang);
  }

  syncDocLang() {
    document.documentElement.lang = this.lang === 'zh-TW' ? 'zh-Hant-TW' : this.lang;
    document.title = `${this.t('app_title')} — FruitRabbit: Sky Angel`;
    this.localizeStaticHud();
  }

  localizeStaticHud() {
    const map = { pause: this.t('paused'), 'open-photo': this.t('photoTitle'), 'open-help': this.t('help'), 'open-settings': this.t('settings') };
    document.querySelectorAll('#hud [data-act]').forEach((b) => {
      const label = map[b.dataset.act];
      if (label) { b.setAttribute('aria-label', label); b.setAttribute('title', label); }
    });
  }

  resize() {
    const s = Math.min(window.innerWidth / C.W, window.innerHeight / C.H);
    this.root.style.transform = `translate(-50%, -50%) scale(${s})`;
  }

  applySettings() {
    this.sfx.enabled = !!this.engine.save.settings.sfx;
    this.sfx.hapticsEnabled = !!this.engine.save.settings.haptics;
  }

  // ---------- input (2D relative drag: the rabbit follows your finger without hiding under it) ----------
  bindPointer() {
    const pt = (ev) => {
      const r = this.root.getBoundingClientRect();
      return {
        x: ((ev.clientX - r.left) / r.width) * C.W,
        y: ((ev.clientY - r.top) / r.height) * C.H,
      };
    };
    const down = (ev) => {
      if (!this.engine.run || this.engine.run.phase !== 'play' || this.engine.paused) return;
      if (ev.target.closest('button') || ev.target.closest('.overlay')) return;
      const p = pt(ev);
      this.engine.pointerDown(p.x, p.y);
    };
    const move = (ev) => {
      if (!this.engine.input.active) return;
      const p = pt(ev);
      this.engine.pointerDrag(p.x, p.y);
    };
    const up = () => { this.engine.pointerUp(); };
    this.canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  bindKeys() {
    const down = (ev) => {
      if (!this.engine.run) return;
      const k = ev.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A') this.engine.input.dirX = -1;
      else if (k === 'ArrowRight' || k === 'd' || k === 'D') this.engine.input.dirX = 1;
      else if (k === 'ArrowUp' || k === 'w' || k === 'W') this.engine.input.dirY = -1;
      else if (k === 'ArrowDown' || k === 's' || k === 'S') this.engine.input.dirY = 1;
      else if (k === ' ') { ev.preventDefault(); this.togglePause(); }
      else if (k === 'Escape') { this.togglePause(); }
    };
    const up = (ev) => {
      const k = ev.key;
      if (k === 'ArrowLeft' || k === 'a' || k === 'A' || k === 'ArrowRight' || k === 'd' || k === 'D') this.engine.input.dirX = 0;
      if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === 'ArrowDown' || k === 's' || k === 'S') this.engine.input.dirY = 0;
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
  }

  // ---------- navigation ----------
  show(id) {
    this.hideGuide();
    SCREENS.forEach((s) => { const el = document.getElementById(s); if (el) el.classList.toggle('hidden', s !== id); });
    OVERLAYS.forEach((o) => { const el = document.getElementById(o); if (el) el.classList.add('hidden'); });
    document.getElementById('hud').classList.add('hidden');
  }

  showHud() {
    this.hideBanner();
    SCREENS.forEach((s) => { const el = document.getElementById(s); if (el) el.classList.add('hidden'); });
    OVERLAYS.forEach((o) => { const el = document.getElementById(o); if (el) el.classList.add('hidden'); });
    document.getElementById('hud').classList.remove('hidden');
    this.renderLiveDock();
    this.syncHud();
  }

  openOverlay(id) { document.getElementById(id).classList.remove('hidden'); }
  closeOverlay(id) { document.getElementById(id).classList.add('hidden'); }

  act(act, arg, el) {
    const e = this.engine;
    switch (act) {
      case 'to-home':
        this.sfx.card();
        e.quitRun();
        this.renderHome();
        this.show('scr-home');
        break;
      case 'set-angel':
        if (e.setAngel(arg)) {
          this.sfx.card();
          document.querySelectorAll('.skin-chip').forEach((c) => {
            const on = c.dataset.arg === arg;
            c.classList.toggle('active', on);
            c.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          const hero = document.querySelector('.hero-angel');
          if (hero) hero.src = angelSrc(arg);
          this.toast(this.t('toast_angel'));
        }
        break;
      case 'start-run':
        this.sfx.card();
        e.startRun();
        this.showHud();
        this.hideBanner();
        this.showGuide(this.t(e.save.settings.auto !== false ? 'guide_auto' : 'guide_steer'));
        break;
      case 'toggle-auto': {
        const on = e.setAuto(!(e.save.settings.auto !== false));
        this.syncAuto();
        this.toast(this.t(on ? 'toast_auto_on' : 'toast_auto_off'));
        this.sfx.card();
        break;
      }
      case 'live-buy': {
        const before = e.save.gold;
        if (e.buyLive(arg)) {
          this.sfx.play('sfx_upgrade');
          this.sfx.vibrate('medium');
          this.toast(this.t(arg === 'wingman' ? 'toast_wingman' : 'toast_live'));
          if (e.run) e.burst(e.run.player.x, e.run.player.y, '#FFE28A', 14);
          this.refreshGold();
          this.syncLiveDock();
        } else {
          this.toast(this.t('not_enough'));
          if (el) { el.classList.remove('deny'); void el.offsetWidth; el.classList.add('deny'); }
          this.sfx.cushion(0.3);
          void before;
        }
        break;
      }
      case 'open-sanctuary':
        this.sfx.card(); this.renderSanctuary(); this.show('scr-sanctuary'); break;
      case 'open-upgrades':
        this.sfx.card(); this.renderUpgrades(); this.show('scr-upgrades'); break;
      case 'open-codex':
        this.sfx.card(); this.renderCodex(); this.show('scr-codex'); break;
      case 'open-photo':
        this.sfx.card();
        if (e.run) e.setPaused(true);
        this.photoZone.open();
        break;
      case 'open-help':
        this.sfx.card();
        if (e.run) e.setPaused(true);
        this.renderHelp(); this.openOverlay('ov-help');
        break;
      case 'open-settings':
        this.sfx.card();
        if (e.run) e.setPaused(true);
        this.renderSettings(); this.openOverlay('ov-settings');
        break;
      case 'close-overlay':
        this.sfx.card();
        this.closeOverlay(arg);
        if (arg === 'ov-settings' && e.run && e.run.phase === 'play') e.setPaused(false);
        if (arg === 'ov-help' && e.run && e.run.phase === 'play') e.setPaused(false);
        break;
      case 'collect-idle': {
        const got = e.collectIdle();
        if (got > 0) { this.sfx.play('sfx_coin'); this.toast(`+${formatNum(got)} 🪙`); }
        this.refreshActiveScreen();
        break;
      }
      case 'buy-facility':
        if (e.buyFacility(arg)) { this.sfx.play('sfx_upgrade'); this.toast(this.t('toast_facility')); this.renderSanctuary(); this.refreshGold(); }
        break;
      case 'buy-upgrade':
        if (e.buyUpgrade(arg)) { this.sfx.play('sfx_upgrade'); this.toast(this.t('toast_upgrade')); this.renderUpgrades(); this.refreshGold(); }
        break;
      case 'pick-helper':
        this.helperTarget = arg;
        this.renderHelperPicker();
        this.openOverlay('ov-helper');
        break;
      case 'helper-set': {
        const [fac, id] = String(arg).split('|');
        e.assignHelper(fac, id === '_none' ? null : id);
        this.closeOverlay('ov-helper');
        this.sfx.card();
        this.toast(this.t('toast_helper'));
        this.refreshActiveScreen();
        break;
      }
      case 'unlock-helper':
        if (e.unlockHelper(arg)) { this.sfx.play('sfx_upgrade'); this.toast(this.t('toast_unlock')); this.renderCodex(); this.refreshGold(); }
        break;
      case 'lang':
        this.relocalize(arg);
        break;
      case 'toggle-sfx':
        e.setSetting('sfx', !e.save.settings.sfx); this.applySettings(); this.renderSettings(); break;
      case 'toggle-haptics':
        e.setSetting('haptics', !e.save.settings.haptics); this.applySettings(); this.renderSettings(); break;
      case 'reset':
        if (window.confirm(this.t('reset_confirm'))) {
          e.resetSave();
          this.toast(this.t('reset_done'));
          e.quitRun();
          this.renderHome();
          this.show('scr-home');
          this.renderSettings();
        }
        break;
      case 'gift-ok':
        this.dismissStickerGift();
        break;
      case 'pause':
        this.togglePause();
        break;
      case 'resume':
        this.sfx.card();
        this.closeOverlay('ov-pause');
        this.engine.setPaused(false);
        break;
      case 'end-session':
        this.sfx.card();
        this.closeOverlay('ov-pause');
        this.closeOverlay('ov-rest');
        this.engine.setPaused(false);
        this.engine.endRun('quit');
        break;
      case 'restart':
        this.sfx.card();
        this.closeOverlay('ov-result');
        this.closeOverlay('ov-pause');
        this.closeOverlay('ov-rest');
        this.engine.startRun();
        this.showHud();
        break;
      case 'result-home':
        this.sfx.card();
        this.closeOverlay('ov-result');
        this.engine.quitRun();
        this.renderHome();
        this.show('scr-home');
        break;
      case 'double':
        this.sfx.cushion(0.4);
        this.toast(this.t('no_ads'));
        break;
      default:
        break;
    }
  }

  refreshActiveScreen() {
    if (!document.getElementById('scr-home').classList.contains('hidden')) this.renderHome();
    else if (!document.getElementById('scr-sanctuary').classList.contains('hidden')) this.renderSanctuary();
    else if (!document.getElementById('scr-upgrades').classList.contains('hidden')) this.renderUpgrades();
    else if (!document.getElementById('scr-codex').classList.contains('hidden')) this.renderCodex();
  }

  refreshGold() {
    const el = document.getElementById('hud-gold');
    if (el) el.textContent = formatNum(this.engine.save.gold);
  }

  togglePause() {
    if (!this.engine.run || (this.engine.run.phase !== 'play' && this.engine.run.phase !== 'rest')) return;
    if (this.engine.paused) {
      this.closeOverlay('ov-pause');
      this.engine.setPaused(false);
    } else {
      this.engine.setPaused(true);
      this.renderPause();
      this.openOverlay('ov-pause');
      this.sfx.card();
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
        <div class="sg-sub">${this.t('stickerGiftSub', { n: formatNum(d.dist) })}</div>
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

  zoneBanner(d) {
    const el = document.getElementById('zone-banner');
    if (!el) return;
    // a sky-event headline has priority; the stage banner waits for it
    const evBanner = document.getElementById('event-banner');
    if (evBanner && evBanner.classList.contains('show')) return;
    const z = d.zone || d;
    const tier = d.tier || 1;
    const tierTxt = tier > 1 ? `<span class="zb-tier">${this.t('tier_word', { n: tier })}</span>` : '';
    el.innerHTML = `${tierTxt}<span class="zb-k">${this.t('stage')} ${z.id}</span><b>${this.t(z.nameKey)}</b>`;
    el.classList.add('show');
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  showEvent(d) {
    const ev = SKY_EVENTS.find((x) => x.id === d.kind) || SKY_EVENTS[0];
    const chip = document.getElementById('event-chip');
    const banner = document.getElementById('event-banner');
    const zoneEl = document.getElementById('zone-banner');
    if (zoneEl) zoneEl.classList.remove('show');
    if (banner) {
      banner.innerHTML = `<span class="eb-ico">${ev.icon}</span><div><b>${this.t(ev.nameKey)}</b><small>${this.t(ev.subKey)}</small></div>`;
      banner.className = `event-banner show ${d.kind}`;
      clearTimeout(this.eventTimer);
      this.eventTimer = setTimeout(() => {
        banner.className = 'event-banner';
        // after the headline folds away the chip keeps the event visible for the rest of it
        if (chip && this.engine.run && this.engine.run.event && this.engine.run.event.active) {
          chip.className = `event-chip show ${d.kind}`;
          chip.innerHTML = `<span class="ec-ico">${ev.icon}</span><b>${this.t(ev.nameKey)}</b><small>${this.t(ev.subKey)}</small>`;
        }
      }, 2600);
    }
    this.pulseScreen(d.kind);
  }

  hideEvent() {
    const chip = document.getElementById('event-chip');
    if (chip) chip.className = 'event-chip';
    const banner = document.getElementById('event-banner');
    if (banner) banner.className = 'event-banner';
  }

  pulseScreen(kind) {
    const el = document.getElementById('stage');
    if (!el) return;
    el.classList.remove('fx-shower', 'fx-storm');
    void el.offsetWidth;
    el.classList.add(kind === 'shower' ? 'fx-shower' : 'fx-storm');
    setTimeout(() => el.classList.remove('fx-shower', 'fx-storm'), 900);
  }

  openRest() {
    this.renderRest();
    this.openOverlay('ov-rest');
    this.sfx.card();
  }

  showGuide(text) {
    const el = document.getElementById('hud-guide');
    if (!el) return;
    el.textContent = text || '';
    el.classList.remove('hidden', 'fade');
    clearTimeout(this.guideTimer);
    this.guideTimer = setTimeout(() => {
      el.classList.add('fade');
      this.guideTimer2 = setTimeout(() => el.classList.add('hidden'), 420);
    }, 4600);
  }

  hideGuide() {
    const el = document.getElementById('hud-guide');
    if (el) el.classList.add('hidden');
    clearTimeout(this.guideTimer);
    clearTimeout(this.guideTimer2);
  }

  hideBanner() {
    const el = document.getElementById('zone-banner');
    if (el) { el.classList.remove('show'); el.innerHTML = ''; }
    clearTimeout(this.bannerTimer);
    this.hideEvent();
  }

  pulseFever() {
    const el = document.getElementById('fever-shell');
    if (!el) return;
    el.classList.add('boom');
    setTimeout(() => el.classList.remove('boom'), 700);
  }

  // ---------- title ----------
  renderTitle() {
    const t = this.t;
    const el = document.getElementById('scr-title');
    el.innerHTML = `
      <div class="title-art">
        <img class="title-logo" src="assets/ui/title_logo.webp" alt="${t('app_title')}" onerror="this.remove()">
      </div>
      <div class="title-sub">${t('subtitle')}</div>
      <button class="tap-hint" data-act="to-home">${t('tap_start')}</button>
      <div class="lang-row">
        ${LOCALES.map((l) => `<button class="lang-chip ${l === this.lang ? 'active' : ''}" data-act="lang" data-arg="${l}">${langLabel(this.lang, l)}</button>`).join('')}
      </div>
      <div class="version">${t('app_title')} · v${VERSION} · CRZONE Creative<br>${t('title_meta')}</div>
    `;
  }

  // ---------- home ----------
  renderHome() {
    const t = this.t;
    const e = this.engine;
    const s = e.save;
    const pending = e.idlePending();
    const bestZone = zoneAt(s.bestAltitude);
    const bestTier = tierAt(s.bestAltitude);
    const el = document.getElementById('scr-home');
    el.innerHTML = `
      <div class="topbar">
        <span class="pill gold"><span class="coin-dot"></span><b id="home-gold">${formatNum(s.gold)}</b></span>
        <div class="grow"></div>
        <button class="orb-hud-btn" data-act="open-photo" aria-label="${t('photoTitle')}" title="${t('photoTitle')}"><img src="assets/ui/photo.png" alt="" /></button>
        <button class="orb-hud-btn orb-hud-glyph" data-act="open-help" aria-label="${t('help')}" title="${t('help')}">?</button>
        <button class="orb-hud-btn" data-act="open-settings" aria-label="${t('settings')}" title="${t('settings')}"><img src="assets/ui/setting.png" alt="" /></button>
      </div>

      <div class="home-hero">
        <img class="hero-angel" src="${angelSrc(e.angelId())}" alt="" onerror="this.remove()">
        <div class="hero-best"><span>${t('best_altitude')}</span><b>${formatNum(s.bestAltitude)}<small>m</small></b></div>
      </div>

      <div class="skin-row" role="group" aria-label="${t('skin_pick')}">
        ${ANGELS.map((a) => `
          <button class="skin-chip ${a.id === e.angelId() ? 'active' : ''}" data-act="set-angel" data-arg="${a.id}" aria-label="${t(a.nameKey)}" aria-pressed="${a.id === e.angelId()}">
            <img src="${a.src}" alt="" />
            <span>${t(a.nameKey)}</span>
          </button>`).join('')}
      </div>

      <button class="play-big" data-act="start-run">
        ${t('fly')}
        <small>${t('stage')} ${bestZone.id} · ${t(bestZone.nameKey)}${bestTier > 1 ? ` · ${t('tier_word', { n: bestTier })}` : ''} · ∞</small>
      </button>

      <div class="idle-strip" data-act="open-sanctuary">
        <div class="is-ico">☁️</div>
        <div class="is-main">
          <b>${t('sanctuary_pending')} ${formatNum(pending)}</b>
          <small>${formatNum(e.perHour())} ${t('per_hour')} · ${t('offline_cap')}</small>
        </div>
        <button class="btn small mint" data-act="collect-idle" ${pending > 0 ? '' : 'disabled'}>${t('collect')}</button>
      </div>

      <div class="tiles">
        <button class="tile" data-act="open-sanctuary">
          <span class="t-ico">☁️</span><b>${t('sanctuary')}</b>
          <small>${FACILITIES.filter((f) => (s.facilities[f.id] || 0) > 0).length} / 4 · Lv ${FACILITIES.reduce((a, f) => a + (s.facilities[f.id] || 0), 0)}</small>
        </button>
        <button class="tile" data-act="open-upgrades">
          <span class="t-ico">✨</span><b>${t('upgrades')}</b>
          <small>${Object.values(s.upgrades).reduce((a, b) => a + b, 0)} / ${UPGRADES.length * 20} · 🪽 Lv ${Object.values(s.live).reduce((a, b) => a + b, 0)}</small>
        </button>
        <button class="tile" data-act="open-codex">
          <span class="t-ico">🐰</span><b>${t('codex')}</b>
          <small>${Object.keys(s.helpers).length} / ${HELPERS.length}</small>
        </button>
        <button class="tile" data-act="open-settings">
          <span class="t-ico">⚙️</span><b>${t('settings')}</b>
          <small>${langLabel(this.lang, this.lang)}</small>
        </button>
      </div>

      <div class="zone-wrap">
        <div class="zone-head"><b>${t('stages_count', { n: ZONES.length })}</b><small>${t('best_altitude')} ${formatNum(s.bestAltitude)}m</small></div>
        <div class="zone-strip">
          ${ZONES.map((z) => `
            <div class="zone-chip ${s.bestAltitude >= z.from ? '' : 'locked'}">
              <img src="assets/bg/thumbs/${z.bg}.webp" alt="" loading="lazy" />
              <span>${z.id}. ${t(z.nameKey)}</span><b>${z.from}m</b>
            </div>`).join('')}
        </div>
      </div>

      <div class="stats-row">
        <div class="stat"><b>${formatNum(s.runs || 0)}</b><small>${t('runs_word')}</small></div>
        <div class="stat"><b>${formatNum(s.totalFruits || 0)}</b><small>${t('fruits_word')}</small></div>
        <div class="stat"><b>${formatNum(s.bestAltitude || 0)}m</b><small>${t('best_altitude')}</small></div>
      </div>

      <div class="howto">
        <div class="howto-row"><span>👆</span>${t('howto_1')}</div>
        <div class="howto-row"><span>🤖</span>${t('howto_2')}</div>
        <div class="howto-row"><span>🪽</span>${t('howto_3')}</div>
        <div class="howto-row"><span>🍓</span>${t('howto_4')}</div>
        <div class="howto-row"><span>☁️</span>${t('howto_5')}</div>
      </div>
      <a class="portal-link" href="../index.html">← ${t('portal_link')}</a>
    `;
  }

  // ---------- sanctuary ----------
  renderSanctuary() {
    const t = this.t;
    const e = this.engine;
    const s = e.save;
    const pending = e.idlePending();
    const el = document.getElementById('scr-sanctuary');
    const rows = FACILITIES.map((f) => {
      const lvl = s.facilities[f.id] || 0;
      const maxed = lvl >= f.max;
      const cost = facilityCost(f, lvl + 1);
      const inc = f.base * Math.max(1, lvl) * (1 + e.helperBonus(f.id) / 100) * e.goldMult();
      const helperId = s.assigned[f.id];
      const helper = helperId ? HELPERS.find((h) => h.id === helperId) : null;
      return `
        <div class="fac-row ${lvl ? '' : 'off'}">
          <div class="fr-art"><img src="assets/structure/${f.icon}.webp" alt="" loading="lazy" /></div>
          <div class="fr-main">
            <div class="fr-head"><b>${t('fac_' + f.id)}</b><span class="fr-lv">Lv ${lvl}${maxed ? ' · MAX' : ''}</span></div>
            <small>${t('fac_' + f.id + '_d')}</small>
            <div class="fr-inc">🪙 ${formatNum(inc)} <span>${t('per_hour')}</span></div>
            <div class="fr-helper">
              <button class="helper-chip ${helper ? '' : 'empty'}" data-act="pick-helper" data-arg="${f.id}">
                ${helper ? `<img src="${rabbitSrc(helper.file)}" alt="" /><span>${helper.name}<i>+${helper.bonus}%</i></span>` : `＋ ${t('helper')}`}
              </button>
              <button class="btn small ${maxed ? 'ghost' : 'lemon'}" data-act="buy-facility" data-arg="${f.id}" ${maxed ? 'disabled' : ''}>
                ${maxed ? t('max_lv') : `Lv ${lvl + 1} · ${formatNum(cost)}🪙`}
              </button>
            </div>
          </div>
        </div>`;
    }).join('');
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('sanctuary')}</div><div class="screen-sub">${t('per_hour')} ${formatNum(e.perHour())}</div></div>
        <span class="pill gold"><span class="coin-dot"></span><b id="san-gold">${formatNum(s.gold)}</b></span>
      </div>
      <div class="idle-card">
        <div class="ic-label">${t('sanctuary_pending')}</div>
        <div class="ic-amount">${formatNum(pending)}</div>
        <div class="ic-sub">${formatNum(e.perHour())} ${t('per_hour')} · ${t('offline_cap')}</div>
        <button class="btn primary" data-act="collect-idle" ${pending > 0 ? '' : 'disabled'}>${t('collect')}</button>
      </div>
      <div class="scroll-area">
        ${rows}
        <div class="hint-box">${t('help_6_b')}</div>
        <div style="height:18px"></div>
      </div>
    `;
  }

  renderHelperPicker() {
    const t = this.t;
    const e = this.engine;
    const fac = this.helperTarget;
    const list = HELPERS.filter((h) => e.save.helpers[h.id]);
    const cur = e.save.assigned[fac];
    const el = document.getElementById('ov-helper');
    el.innerHTML = `
      <div class="sheet">
        <div class="sheet-head">
          <b>${t('choose_helper')}</b>
          <button class="round-btn small" data-act="close-overlay" data-arg="ov-helper">✕</button>
        </div>
        <div class="helper-grid">
          <button class="helper-item ${cur ? '' : 'sel'}" data-act="helper-set" data-arg="${fac}|_none">
            <div class="hi-art none">✕</div><span>${t('no_helper')}</span>
          </button>
          ${list.map((h) => `
            <button class="helper-item ${cur === h.id ? 'sel' : ''}" data-act="helper-set" data-arg="${fac}|${h.id}">
              <img src="${rabbitSrc(h.file)}" alt="" loading="lazy" />
              <span>${h.name}</span><i>+${h.bonus}%</i>
            </button>`).join('')}
        </div>
      </div>
    `;
  }

  // ---------- upgrades ----------
  renderUpgrades() {
    const t = this.t;
    const e = this.engine;
    const s = e.save;
    const el = document.getElementById('scr-upgrades');
    const rows = UPGRADES.map((u) => {
      const lvl = s.upgrades[u.id] || 0;
      const maxed = lvl >= u.max;
      const cost = upgradeCost(u, lvl);
      return `
        <div class="upg-row">
          <div class="ur-ico">${u.icon}</div>
          <div class="ur-main">
            <div class="ur-head"><b>${t('upg_' + u.id)}</b><span class="ur-lv">Lv ${lvl}${maxed ? ' · MAX' : ''}</span></div>
            <small>${t('upg_' + u.id + '_d')}</small>
            <div class="ur-bar"><div style="width:${(lvl / u.max) * 100}%"></div></div>
          </div>
          <button class="btn small ${maxed ? 'ghost' : 'lemon'}" data-act="buy-upgrade" data-arg="${u.id}" ${maxed ? 'disabled' : ''}>
            ${maxed ? t('max_lv') : `${formatNum(cost)}🪙`}
          </button>
        </div>`;
    }).join('');
    const liveRows = LIVE_UPGRADES.map((u) => {
      const lvl = s.live[u.id] || 0;
      const maxed = lvl >= u.max;
      const cost = liveCost(u, lvl);
      return `
        <div class="upg-row live">
          <div class="ur-ico">${u.icon}</div>
          <div class="ur-main">
            <div class="ur-head"><b>${t(u.nameKey)}</b><span class="ur-lv">Lv ${lvl}${maxed ? ' · MAX' : ''}</span></div>
            <small>${t(u.descKey)}</small>
            <div class="ur-bar"><div style="width:${(lvl / u.max) * 100}%"></div></div>
          </div>
          <button class="btn small ${maxed ? 'ghost' : 'mint'}" data-act="live-buy" data-arg="${u.id}" ${maxed ? 'disabled' : ''}>
            ${maxed ? t('max_lv') : `${formatNum(cost)}🪙`}
          </button>
        </div>`;
    }).join('');
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('upgrades')}</div><div class="screen-sub">${t('fever')} ${e.feverSeconds().toFixed(1)}s · ♥ ${e.maxHearts()} · 👼 ${e.wingmanCount()}</div></div>
        <span class="pill gold"><span class="coin-dot"></span><b>${formatNum(s.gold)}</b></span>
      </div>
      <div class="scroll-area">
        <div class="list-title">${t('live_title')} <small>${t('live_hint')}</small></div>
        <div class="list">${liveRows}</div>
        <div class="list-title">${t('upgrades')}</div>
        <div class="list">${rows}</div>
        <div style="height:18px"></div>
      </div>
    `;
  }

  // ---------- codex ----------
  renderCodex() {
    const t = this.t;
    const e = this.engine;
    const s = e.save;
    const el = document.getElementById('scr-codex');
    const owned = Object.keys(s.helpers).length;
    const assignedMap = {};
    for (const k of Object.keys(s.assigned)) if (s.assigned[k]) assignedMap[s.assigned[k]] = k;
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('codex')}</div><div class="screen-sub">${t('helper')} ${owned} / ${HELPERS.length}</div></div>
        <span class="pill gold"><span class="coin-dot"></span><b>${formatNum(s.gold)}</b></span>
      </div>
      <div class="scroll-area">
        <div class="codex-grid">
          ${HELPERS.map((h) => {
            const has = !!s.helpers[h.id];
            const fac = assignedMap[h.id];
            const afford = s.gold >= h.cost;
            return `<button class="codex-item ${has ? '' : 'locked'} ${fac ? 'inuse' : ''}" data-act="${has ? 'open-sanctuary' : 'unlock-helper'}" data-arg="${has ? '' : h.id}">
              ${fac ? `<span class="cx-fac">${t('fac_' + fac)}</span>` : ''}
              ${has ? '' : `<span class="cx-lock">🔒</span>`}
              <img src="${rabbitSrc(h.file)}" alt="" loading="lazy" />
              <span class="cx-name">${h.name}</span>
              <span class="cx-lv">${has ? `+${h.bonus}%` : `<i class="${afford ? '' : 'poor'}">${formatNum(h.cost)}🪙</i>`}</span>
            </button>`;
          }).join('')}
        </div>
        <div class="hint-box">${t('help_6_b')}</div>
        <div style="height:18px"></div>
      </div>
    `;
  }

  // ---------- help ----------
  renderHelp() {
    const t = this.t;
    const el = document.getElementById('ov-help');
    const icons = ['👆', '🤖', '🍓', '⛈️', '👼', '🌍'];
    const steps = [1, 2, 3, 4, 5, 6].map((i) => `
      <div class="help-step">
        <div class="hs-ico">${icons[i - 1]}</div>
        <div class="hs-main"><b>${t('help_' + i + '_t')}</b><p>${t('help_' + i + '_b')}</p></div>
      </div>`).join('');
    el.innerHTML = `
      <div class="help-sheet">
        <div class="help-head">
          <div class="help-badge">?</div>
          <div class="help-head-txt"><b>${t('help_title')}</b><small>${t('help_sub')}</small></div>
          <button class="round-btn small" data-act="close-overlay" data-arg="ov-help">✕</button>
        </div>
        <div class="help-body">
          ${steps}
          <div class="help-pc">${t('help_pc')}</div>
        </div>
        <button class="btn primary" data-act="close-overlay" data-arg="ov-help">${t('help_ok')}</button>
      </div>
    `;
  }

  // ---------- settings ----------
  renderSettings() {
    const t = this.t;
    const s = this.engine.save;
    const el = document.getElementById('ov-settings');
    el.innerHTML = `
      <div class="sheet settings-sheet">
        <div class="sheet-head">
          <b>${t('settings')}</b>
          <button class="round-btn small" data-act="close-overlay" data-arg="ov-settings">✕</button>
        </div>
        <div class="setting-row">
          <div class="sr-main">🤖 ${t('auto_on')}</div>
          <button class="switch ${s.settings.auto !== false ? 'on' : ''}" data-act="toggle-auto" aria-label="${t('auto_on')}"></button>
        </div>
        <div class="setting-row">
          <div class="sr-main">🔊 ${t('sound')}</div>
          <button class="switch ${s.settings.sfx ? 'on' : ''}" data-act="toggle-sfx" aria-label="${t('sound')}"></button>
        </div>
        <div class="setting-row">
          <div class="sr-main">📳 ${t('haptics')}</div>
          <button class="switch ${s.settings.haptics ? 'on' : ''}" data-act="toggle-haptics" aria-label="${t('haptics')}"></button>
        </div>
        <div class="setting-block">
          <div class="sb-title">🌐 ${t('language')}</div>
          <div class="lang-grid">
            ${LOCALES.map((l) => `<button class="lang-chip ${l === this.lang ? 'active' : ''}" data-act="lang" data-arg="${l}">${langLabel(this.lang, l)}</button>`).join('')}
          </div>
        </div>
        <div class="setting-row danger-row">
          <div class="sr-main">🗑️ ${t('reset')}</div>
          <button class="btn small ghost" data-act="reset">${t('reset')}</button>
        </div>
        <div class="sb-meta">FruitRabbit: Sky Angel · v${VERSION} · CRZONE Creative</div>
        ${this.engine.run && (this.engine.run.phase === 'play' || this.engine.run.phase === 'rest')
          ? `<button class="btn primary" data-act="close-overlay" data-arg="ov-settings">${t('resume')}</button>` : ''}
      </div>
    `;
  }

  // ---------- pause ----------
  renderPause() {
    const t = this.t;
    const el = document.getElementById('ov-pause');
    el.innerHTML = `
      <div class="pause-card">
        <div class="pause-title">${t('paused')}</div>
        <button class="btn primary" data-act="resume">${t('resume')}</button>
        <button class="btn lemon" data-act="end-session">${t('end_flight')}</button>
        <button class="btn ghost" data-act="restart">${t('retry')}</button>
        <button class="btn ghost" data-act="result-home">${t('to_home')}</button>
      </div>
    `;
  }

  // ---------- rest (auto revive) ----------
  renderRest() {
    const t = this.t;
    const el = document.getElementById('ov-rest');
    el.innerHTML = `
      <div class="rest-card">
        <div class="rest-ico">☁️</div>
        <div class="rest-title">${t('rest_title')}</div>
        <div class="rest-sub">${t('rest_sub')}</div>
        <div class="rest-count" id="rest-count">${t('rest_soon', { n: C.REST_SEC })}</div>
        <div class="rest-actions">
          <button class="btn lemon" data-act="end-session">${t('end_flight')}</button>
          <button class="btn ghost" data-act="restart">${t('retry')}</button>
        </div>
      </div>
    `;
  }

  // ---------- live in-flight upgrade dock ----------
  renderLiveDock() {
    const t = this.t;
    const dock = document.getElementById('live-dock');
    if (!dock) return;
    dock.innerHTML = LIVE_UPGRADES.map((u) => `
      <button class="ld-btn" id="ld-${u.id}" data-act="live-buy" data-arg="${u.id}" aria-label="${t(u.nameKey)}">
        <span class="ld-ico">${u.icon}</span>
        <span class="ld-name">${t(u.nameKey)}</span>
        <span class="ld-lv">Lv 0</span>
        <span class="ld-cost"><span class="coin-dot"></span><b>0</b></span>
      </button>`).join('');
    this.syncLiveDock();
  }

  syncLiveDock() {
    const e = this.engine;
    for (const u of LIVE_UPGRADES) {
      const btn = document.getElementById('ld-' + u.id);
      if (!btn) continue;
      const lvl = e.liveLv(u.id);
      const maxed = lvl >= u.max;
      const cost = liveCost(u, lvl);
      const can = !maxed && e.save.gold >= cost;
      btn.classList.toggle('max', maxed);
      btn.classList.toggle('can', can);
      const lv = btn.querySelector('.ld-lv');
      if (lv) lv.textContent = maxed ? this.t('live_max') : `Lv ${lvl}`;
      const b = btn.querySelector('.ld-cost b');
      if (b) b.textContent = maxed ? '—' : formatNum(cost);
    }
  }

  // ---------- result ----------
  showResult(d) {
    const t = this.t;
    this.hideGuide();
    this.hideBanner();
    OVERLAYS.forEach((o) => { const el = document.getElementById(o); if (el) el.classList.add('hidden'); });
    const z = ZONES.find((x) => x.id === d.zoneId) || ZONES[0];
    const mm = Math.floor((d.time || 0) / 60);
    const ss = String((d.time || 0) % 60).padStart(2, '0');
    const el = document.getElementById('ov-result');
    el.innerHTML = `
      <div class="result-card">
        <div class="result-ico">🕊️</div>
        <div class="result-title">${t('result_end')}</div>
        <div class="result-zone">${t('stage')} ${z.id} · ${t(z.nameKey)}${d.tier > 1 ? ` · ${t('tier_word', { n: d.tier })}` : ''}</div>
        <div class="result-alt">${formatNum(d.alt)}<small>m</small></div>
        ${d.isBest ? `<div class="result-best">★ ${t('new_best')} ★</div>` : `<div class="result-best-quiet">${t('best_label')} ${formatNum(d.best)}m</div>`}
        <div class="result-lines">
          <div class="result-line"><span>${t('session_time')}</span><b>⏱ ${mm}:${ss}</b></div>
          <div class="result-line"><span>${t('fruits_caught')}</span><b>🍓 ${formatNum(d.fruits)}</b></div>
          <div class="result-line"><span>${t('gold_earned')}</span><b>🪙 ${formatNum(d.gold)}</b></div>
          <div class="result-line"><span>${t('combo')}</span><b>×${d.combo}</b></div>
        </div>
        <div class="result-actions">
          <button class="btn lemon" data-act="double">🎬 ${t('double_reward')}</button>
          <button class="btn primary" data-act="restart">${t('retry')}</button>
        </div>
        <button class="btn ghost wide" data-act="result-home">${t('to_home')}</button>
      </div>
    `;
    this.openOverlay('ov-result');
    document.getElementById('hud').classList.add('hidden');
    this.engine.quitRun();
    this.sfx.card();
  }

  syncAuto() {
    const pill = document.getElementById('auto-pill');
    if (!pill) return;
    const on = this.engine.save.settings.auto !== false;
    pill.textContent = on ? this.t('auto_on') : this.t('auto_off');
    pill.classList.toggle('off', !on);
  }

  // ---------- HUD ----------
  syncHud() {
    const r = this.engine.run;
    const e = this.engine;
    if (!r) return;
    const z = zoneAt(r.alt);
    const tier = r.tier || 1;
    const altEl = document.getElementById('hud-alt');
    if (altEl) altEl.innerHTML = `${formatNum(Math.round(r.alt))}<small>m</small>`;
    const zoneEl = document.getElementById('hud-zone');
    if (zoneEl) zoneEl.textContent = `${tier > 1 ? this.t('tier_word', { n: tier }) + ' · ' : ''}${this.t('stage')} ${z.id} · ${this.t(z.nameKey)}`;
    const goldEl = document.getElementById('hud-gold');
    if (goldEl) goldEl.textContent = formatNum(e.save.gold);
    const timeEl = document.getElementById('hud-time');
    if (timeEl) {
      const s = Math.floor(r.t);
      timeEl.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }
    const heartsEl = document.getElementById('hud-hearts');
    if (heartsEl) {
      const full = '♥'.repeat(Math.max(0, r.hearts));
      const empty = '♡'.repeat(Math.max(0, r.maxHearts - r.hearts));
      heartsEl.innerHTML = `<b>${full}</b>${empty}`;
      heartsEl.classList.toggle('low', r.hearts <= 1);
    }
    const comboEl = document.getElementById('hud-combo');
    if (comboEl) {
      comboEl.textContent = r.combo > 1 ? `×${r.combo} ${this.t('combo')}` : '';
      comboEl.classList.toggle('show', r.combo > 1);
    }
    const fever = r.feverT > 0 ? 100 : r.fever;
    const fill = document.getElementById('fever-fill');
    if (fill) fill.style.width = `${fever}%`;
    const shell = document.getElementById('fever-shell');
    if (shell) {
      shell.classList.toggle('on', r.feverT > 0);
      shell.classList.toggle('ready', r.feverT <= 0 && r.fever >= C.FEVER_MAX);
    }
    const feverLabel = document.getElementById('fever-label');
    if (feverLabel) {
      feverLabel.textContent = r.feverT > 0 ? `${this.t('fever_on')} ${r.feverT.toFixed(1)}s` : `${this.t('fever')} ${Math.round(r.fever)}%`;
    }
    this.syncAuto();
    this.syncLiveDock();
    const restCount = document.getElementById('rest-count');
    if (restCount && r.phase === 'rest') restCount.textContent = this.t('rest_soon', { n: Math.max(0, Math.ceil(r.restT)) });
  }

  // ---------- language ----------
  relocalize(lang) {
    lang = normLang(lang);
    if (!LOCALES.includes(lang)) lang = 'en';
    this.lang = lang;
    this.t = makeT(lang);
    this.engine.setLang(lang);
    this.syncDocLang();
    this.renderTitle();
    const active = SCREENS.find((s) => !document.getElementById(s).classList.contains('hidden'));
    if (active === 'scr-home') this.renderHome();
    else if (active === 'scr-sanctuary') this.renderSanctuary();
    else if (active === 'scr-upgrades') this.renderUpgrades();
    else if (active === 'scr-codex') this.renderCodex();
    if (!document.getElementById('ov-settings').classList.contains('hidden')) this.renderSettings();
    if (!document.getElementById('ov-help').classList.contains('hidden')) this.renderHelp();
    if (!document.getElementById('ov-helper').classList.contains('hidden')) this.renderHelperPicker();
    if (this.engine.run) { this.renderLiveDock(); this.syncHud(); }
    this.sfx.card();
  }
}
