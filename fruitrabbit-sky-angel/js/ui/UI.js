// FruitRabbit: Sky Angel — DOM UI (title · home · cloud garden · upgrades · codex · help · result)
import {
  C, ZONES, FACILITIES, UPGRADES, HELPERS, ANGELS, zoneAt, facilityCost, upgradeCost,
  formatNum, rabbitSrc, angelSrc,
} from '../data/content.js?v=20261212o';
import { makeT, detectLang, normLang, LOCALES, LANG_LABEL } from '../data/i18n.js?v=20261212o';
import { PhotoZone } from './PhotoZone.js?v=20261212o';

const VERSION = '1.0.0';
const SCREENS = ['scr-title', 'scr-home', 'scr-sanctuary', 'scr-upgrades', 'scr-codex'];
const OVERLAYS = ['ov-help', 'ov-settings', 'ov-result', 'ov-pause', 'ov-helper'];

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
    this.syncAcc = 0;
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
      if (key) this.toast(this.t(key));
    });
    this.engine.on('zone', (z) => this.zoneBanner(z));
    this.engine.on('fever', () => this.pulseFever());
    this.engine.on('save-changed', () => this.refreshActiveScreen());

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

  // ---------- input ----------
  bindPointer() {
    const toDesign = (ev) => {
      const r = this.root.getBoundingClientRect();
      return ((ev.clientX - r.left) / r.width) * C.W;
    };
    const down = (ev) => {
      if (!this.engine.run || this.engine.run.phase !== 'play' || this.engine.paused) return;
      if (ev.target.closest('button') || ev.target.closest('.overlay')) return;
      this.engine.input.active = true;
      this.engine.input.dir = 0;
      this.engine.input.targetX = toDesign(ev);
    };
    const move = (ev) => {
      if (!this.engine.input.active) return;
      this.engine.input.targetX = toDesign(ev);
    };
    const up = () => { this.engine.input.active = false; };
    this.canvas.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  }

  bindKeys() {
    const down = (ev) => {
      if (!this.engine.run) return;
      if (ev.key === 'ArrowLeft' || ev.key === 'a') { this.engine.input.dir = -1; this.engine.input.active = false; }
      else if (ev.key === 'ArrowRight' || ev.key === 'd') { this.engine.input.dir = 1; this.engine.input.active = false; }
      else if (ev.key === ' ') { ev.preventDefault(); this.togglePause(); }
      else if (ev.key === 'Escape') { this.togglePause(); }
    };
    const up = (ev) => {
      if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight' || ev.key === 'a' || ev.key === 'd') this.engine.input.dir = 0;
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
    this.syncHud();
  }

  openOverlay(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  closeOverlay(id) {
    document.getElementById(id).classList.add('hidden');
  }

  act(act, arg) {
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
        this.showGuide(this.t('guide_steer'));
        break;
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
      case 'pause':
        this.togglePause();
        break;
      case 'resume':
        this.sfx.card();
        this.closeOverlay('ov-pause');
        this.engine.setPaused(false);
        break;
      case 'restart':
        this.sfx.card();
        this.closeOverlay('ov-result');
        this.closeOverlay('ov-pause');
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
    if (!this.engine.run || this.engine.run.phase !== 'play') return;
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

  zoneBanner(z) {
    const el = document.getElementById('zone-banner');
    if (!el) return;
    el.innerHTML = `<span class="zb-k">${this.t('zone')} ${z.id}</span><b>${this.t(z.nameKey)}</b>`;
    el.classList.add('show');
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => el.classList.remove('show'), 2200);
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
    }, 4200);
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
        ${LOCALES.map((l) => `<button class="lang-chip ${l === this.lang ? 'active' : ''}" data-act="lang" data-arg="${l}">${LANG_LABEL[l]}</button>`).join('')}
      </div>
      <div class="version">${t('app_title')} · v${VERSION} · CRZONE Creative<br>${t('title_meta')}</div>
    `;
    requestAnimationFrame(() => this.fitTitle());
  }

  // keep the localized title on one line inside the plaque
  fitTitle() {
    const h1 = document.querySelector('.title-text h1');
    if (!h1) return;
    h1.style.whiteSpace = 'nowrap';
    h1.style.maxWidth = 'none';
    let size = 48;
    h1.style.fontSize = size + 'px';
    let guard = 0;
    while (h1.scrollWidth > 455 && size > 20 && guard++ < 24) {
      size -= 2;
      h1.style.fontSize = size + 'px';
    }
  }

  // ---------- home ----------
  renderHome() {
    const t = this.t;
    const e = this.engine;
    const s = e.save;
    const pending = e.idlePending();
    const el = document.getElementById('scr-home');
    el.innerHTML = `
      <div class="topbar">
        <span class="pill gold"><span class="coin-dot"></span><b id="home-gold">${formatNum(s.gold)}</b></span>
        <div class="grow"></div>
        <button class="round-btn icon-btn" data-act="open-photo" aria-label="${t('photoTitle')}" title="${t('photoTitle')}"><img src="assets/ui/photo.png" alt="" /></button>
        <button class="round-btn icon-btn help" data-act="open-help" aria-label="${t('help')}" title="${t('help')}">?</button>
        <button class="round-btn icon-btn gear" data-act="open-settings" aria-label="${t('settings')}" title="${t('settings')}">⚙</button>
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
        <small>${t('zone')} ${zoneAt(s.bestAltitude).id} · ${t(zoneAt(s.bestAltitude).nameKey)} · ${C.RUN_TIME}s</small>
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
          <small>${Object.values(s.upgrades).reduce((a, b) => a + b, 0)} / ${UPGRADES.length * 20}</small>
        </button>
        <button class="tile" data-act="open-codex">
          <span class="t-ico">🐰</span><b>${t('codex')}</b>
          <small>${Object.keys(s.helpers).length} / ${HELPERS.length}</small>
        </button>
        <button class="tile" data-act="open-settings">
          <span class="t-ico">⚙️</span><b>${t('settings')}</b>
          <small>${LANG_LABEL[this.lang]}</small>
        </button>
      </div>

      <div class="zone-strip">
        ${ZONES.map((z) => `
          <div class="zone-chip ${s.bestAltitude >= z.from ? '' : 'locked'}">
            <img src="assets/bg/${z.bg}.webp" alt="" loading="lazy" />
            <span>${t(z.nameKey)}</span><b>${z.from}m</b>
          </div>`).join('')}
      </div>

      <div class="stats-row">
        <div class="stat"><b>${formatNum(s.runs || 0)}</b><small>${t('runs_word')}</small></div>
        <div class="stat"><b>${formatNum(s.totalFruits || 0)}</b><small>${t('fruits_word')}</small></div>
        <div class="stat"><b>${formatNum(s.bestAltitude || 0)}m</b><small>${t('best_altitude')}</small></div>
      </div>

      <div class="howto">
        <div class="howto-row"><span>👈👉</span>${t('howto_1')}</div>
        <div class="howto-row"><span>🍓</span>${t('howto_2')}</div>
        <div class="howto-row"><span>⛈️</span>${t('howto_3')}</div>
        <div class="howto-row"><span>🪽</span>${t('howto_4')}</div>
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
        <button class="round-btn" data-act="to-home">◀</button>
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
        <div class="hint-box">${t('help_5_b')}</div>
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
    el.innerHTML = `
      <div class="topbar">
        <button class="round-btn" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('upgrades')}</div><div class="screen-sub">${t('fever')} ${e.feverSeconds().toFixed(1)}s · ♥ ${e.maxHearts()}</div></div>
        <span class="pill gold"><span class="coin-dot"></span><b>${formatNum(s.gold)}</b></span>
      </div>
      <div class="scroll-area">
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
        <button class="round-btn" data-act="to-home">◀</button>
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
        <div class="hint-box">${t('help_5_b')}</div>
        <div style="height:18px"></div>
      </div>
    `;
  }

  // ---------- help ----------
  renderHelp() {
    const t = this.t;
    const el = document.getElementById('ov-help');
    const steps = [1, 2, 3, 4, 5].map((i) => `
      <div class="help-step">
        <div class="hs-ico">${['👈👉', '🍓', '⛈️', '🪽', '☁️'][i - 1]}</div>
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
            ${LOCALES.map((l) => `<button class="lang-chip ${l === this.lang ? 'active' : ''}" data-act="lang" data-arg="${l}">${LANG_LABEL[l]}</button>`).join('')}
          </div>
        </div>
        <div class="setting-row danger-row">
          <div class="sr-main">🗑️ ${t('reset')}</div>
          <button class="btn small ghost" data-act="reset">${t('reset')}</button>
        </div>
        <div class="sb-meta">FruitRabbit: Sky Angel · v${VERSION} · CRZONE Creative</div>
        ${this.engine.run && this.engine.run.phase === 'play'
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
        <button class="btn ghost" data-act="restart">${t('retry')}</button>
        <button class="btn ghost" data-act="result-home">${t('to_home')}</button>
      </div>
    `;
  }

  // ---------- result ----------
  showResult(d) {
    const t = this.t;
    this.hideGuide();
    this.hideBanner();
    const el = document.getElementById('ov-result');
    el.innerHTML = `
      <div class="result-card">
        <div class="result-ico">${d.complete ? '🕊️' : '💫'}</div>
        <div class="result-title">${d.complete ? t('result_done') : t('result_fail')}</div>
        <div class="result-zone">${t('zone')} ${d.zoneId} · ${t(ZONES.find((z) => z.id === d.zoneId).nameKey)}</div>
        <div class="result-alt">${formatNum(d.alt)}<small>m</small></div>
        ${d.isBest ? `<div class="result-best">★ ${t('new_best')} ★</div>` : `<div class="result-best-quiet">${t('best_label')} ${formatNum(d.best)}m</div>`}
        <div class="result-lines">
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

  // ---------- HUD ----------
  syncHud() {
    const r = this.engine.run;
    const e = this.engine;
    if (!r) return;
    const z = zoneAt(r.alt);
    const altEl = document.getElementById('hud-alt');
    if (altEl) altEl.innerHTML = `${formatNum(Math.round(r.alt))}<small>m</small>`;
    const zoneEl = document.getElementById('hud-zone');
    if (zoneEl) zoneEl.textContent = `${this.t('zone')} ${z.id} · ${this.t(z.nameKey)}`;
    const goldEl = document.getElementById('hud-gold');
    if (goldEl) goldEl.textContent = formatNum(r.gold);
    const timeEl = document.getElementById('hud-time');
    if (timeEl) timeEl.textContent = `${Math.max(0, Math.ceil(C.RUN_TIME - r.t))}s`;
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
    this.sfx.card();
  }
}
