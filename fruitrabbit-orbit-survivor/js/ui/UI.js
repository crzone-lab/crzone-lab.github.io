// FruitRabbit: Orbit Survivor — DOM UI (title · farm home · 100 stages · codex · shop · farm · cards · result)
import {
  FRUITS, FRUIT_BY_FILE, FAMILIES, CARDS, CARD_BY_ID, UPGRADES, IDLE, STAGES, CHAPTERS,
  GRADE_COST, GRADE_COLOR, GRADES, RARITY_COLOR, formatNum, statsOf, C,
} from '../data/fruits.js?v=1031';
import { makeT, detectLang, normLang, LOCALES, LANG_LABEL } from '../data/i18n.js?v=1031';
import { fruitName, cardName, cardDesc, chapterName as chapterLabel, gradeName } from '../data/i18n-content.js?v=1031';
import { PhotoZone } from './PhotoZone.js?v=20261222pz';

const VERSION = '1.0.31';
const CARD_EMOJI = {
  orbit_plus: '🪐', spin_up: '🌪', merge_shock: '⚡', crit: '🎯', sat_dmg: '🧃', sat_size: '🫧',
  knock: '🔨', acid_amp: '🟢', seed_multi: '🌱', spike_amp: '🌵', magnet: '🧲', core_hp: '🛡',
  juice_gain: '🍯', slow_aura: '🌫', shield_once: '🛡', freeze_start: '❄', stun_hit: '💫',
  overdrive_cd: '⏱', orbit_sync: '🔄', lucky_merge: '🍀', thorns: '🌵', boss_slayer: '🗡',
  bounty: '💎', last_stand: '🔥',
};

const UPGRADE_ICON = { core_hp: '🛡', base_spin: '🌀', start_slots: '🪐', idle_rate: '🍯' };
const UPGRADE_NAME = { core_hp: 'upg_core', base_spin: 'upg_spin', start_slots: 'upg_slots', idle_rate: 'upg_idle' };
const UPGRADE_DESC = { core_hp: 'upg_core_d', base_spin: 'upg_spin_d', start_slots: 'upg_slots_d', idle_rate: 'upg_idle_d' };
const STAGE_ICON = { fly: '🪰', rotapple: '🍎', mold: '🫠', beetle: '🪲', wasp: '🐝', jelly: '🍮' };

export class UI {
  constructor(engine, view, sfx) {
    this.engine = engine;
    this.view = view;
    this.sfx = sfx;
    this.root = document.getElementById('stage');
    this.canvas = document.getElementById('field');
    this.lang = normLang(engine.save.settings.lang || detectLang());
    this.t = makeT(this.lang);
    if (!LOCALES.includes(this.lang)) this.lang = 'en';
    this.viewStack = [];
    this.photoZone = new PhotoZone(engine, sfx, this);
    this.hudTraySig = '';
    this.bannerTimer = null;
    this.toastTimer = null;
    this.codexTab = 'all';
    try {
      const qs = new URLSearchParams(window.location.search);
      const ds = qs.get('stage');
      if (ds && STAGES.find((x) => x.id === ds)) this.demoStage = ds;
    } catch (e) { /* no URL support */ }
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
    this.engine.on('banner', (d) => this.showBanner(d));
    this.engine.on('cards', () => this.renderCards());
    this.engine.on('cards-closed', () => this.hide('ov-cards'));
    this.engine.on('result', (d) => this.renderResult(d));
    this.engine.on('toast', (d) => this.onEngineToast(d));

    this.applySettings();
    this.renderTitle();
    this.show('scr-title');
    this.syncDocLang();
    if (this.lang !== normLang(this.engine.save.settings.lang)) this.engine.setLang(this.lang);
  }

  syncDocLang() {
    try {
      document.documentElement.lang = this.lang === 'zh-TW' ? 'zh-Hant-TW' : this.lang;
      document.title = this.t('app_title') + ' — FruitRabbit: Orbit Survivor';
      this.localizeStaticHud();
    } catch (e) { /* ignore */ }
  }

  // HUD buttons live in index.html; keep their accessible names in the current language
  localizeStaticHud() {
    const map = { quit: this.t('quit_run'), pause: this.t('paused'), 'open-help': this.t('help_btn') };
    document.querySelectorAll('#hud [data-act]').forEach((b) => {
      const label = map[b.dataset.act];
      if (label) { b.setAttribute('aria-label', label); b.setAttribute('title', label); }
    });
  }

  resize() {
    const s = Math.min(window.innerWidth / 720, window.innerHeight / 1280);
    this.scale = s;
    this.root.style.transform = `translate(-50%, -50%) scale(${s})`;
  }

  applySettings() {
    this.sfx.enabled = !!this.engine.save.settings.sfx;
    this.sfx.hapticsEnabled = !!this.engine.save.settings.haptics;
  }

  relocalize(lang) {
    lang = normLang(lang);
    if (!LOCALES.includes(lang)) lang = 'en';
    this.lang = lang;
    this.t = makeT(lang);
    this.engine.setLang(lang);
    this.syncDocLang();
    this.localizeStaticHud();
    this.renderTitle();
    this.renderCurrent();
    if (!document.getElementById('ov-help').classList.contains('hidden')) this.renderHelp();
  }

  renderCurrent() {
    if (!document.getElementById('scr-title').classList.contains('hidden')) this.renderTitle();
    else if (!document.getElementById('scr-home').classList.contains('hidden')) this.renderHome();
    else if (!document.getElementById('scr-stages').classList.contains('hidden')) this.renderStages();
    else if (!document.getElementById('scr-codex').classList.contains('hidden')) this.renderCodex();
    else if (!document.getElementById('scr-shop').classList.contains('hidden')) this.renderShop();
    else if (!document.getElementById('scr-farm').classList.contains('hidden')) this.renderFarm();
    else if (!document.getElementById('scr-settings').classList.contains('hidden')) this.renderSettings();
  }

  // ---------- screens ----------
  show(id) {
    ['scr-title', 'scr-home', 'scr-stages', 'scr-codex', 'scr-shop', 'scr-farm', 'scr-settings'].forEach((s) => {
      const el = document.getElementById(s);
      if (el) el.classList.toggle('hidden', s !== id);
    });
    document.getElementById('hud').classList.add('hidden');
    ['ov-cards', 'ov-result', 'ov-pause', 'ov-help'].forEach((o) => document.getElementById(o).classList.add('hidden'));
  }

  showHud() {
    ['scr-title', 'scr-home', 'scr-stages', 'scr-codex', 'scr-shop', 'scr-farm', 'scr-settings'].forEach((s) => document.getElementById(s).classList.add('hidden'));
    document.getElementById('hud').classList.remove('hidden');
  }

  hide(id) { document.getElementById(id).classList.add('hidden'); }

  chapterName(st) {
    if (!st) return '';
    if (st.id === '∞' || st.mode === 'infinity') return this.t('infinity');
    return chapterLabel(st.chapter, st.chapterKo, st.chapterEn, this.lang);
  }

  rarityName(r) {
    return gradeName(r, this.lang);
  }

  // ---------- title ----------
  renderTitle() {
    const t = this.t;
    const el = document.getElementById('scr-title');
    const title = t('app_title');
    el.innerHTML = `
      <img class="title-logo" src="assets/store/logo.webp?v=2" alt="${title}" onerror="this.remove()">
      <div class="title-sub">${t('subtitle')}</div>
      <button class="tap-hint" data-act="to-home">${t('tap_start')}</button>
      <div class="lang-row">
        ${LOCALES.map((l) => `<button class="lang-chip ${l === this.lang ? 'active' : ''}" data-act="lang" data-arg="${l}">${LANG_LABEL[l]}</button>`).join('')}
      </div>
      <div class="version">${title} · v${VERSION} · CRZONE Creative<br>${t('title_meta')}</div>
    `;
  }

  // ---------- home ----------
  renderHome() {
    const t = this.t;
    const e = this.engine;
    const save = e.save;
    const nextId = this.demoStage || e.nextStageId();
    const next = STAGES.find((s) => s.id === nextId) || STAGES[0];
    const pending = e.idlePending();
    const el = document.getElementById('scr-home');
    el.innerHTML = `
      <div class="topbar">
        <span class="pill gold"><span class="coin-dot"></span>${formatNum(save.coins)}</span>
        <span class="pill gem"><span class="gem-dot"></span>${formatNum(save.gems)}</span>
        <div class="grow"></div>
        <button class="orb-hud-btn" data-act="open-photo" aria-label="${t('photoTitle')}" title="${t('photoTitle')}"><img src="assets/ui/photo.png" alt="${t('photoTitle')}" /></button>
        <button class="orb-hud-btn orb-hud-glyph" data-act="open-help" aria-label="${t('help_btn')}" title="${t('help_btn')}">?</button>
        <button class="orb-hud-btn" data-act="open-settings" aria-label="${t('settings')}" title="${t('settings')}"><img src="assets/ui/setting.png" alt="${t('settings')}" /></button>
      </div>
      <div class="home-hero">
        <img class="home-logo" src="assets/store/logo.webp?v=2" alt="${t('app_title')}" onerror="this.remove()">
        <div class="home-stage">${t('next_stage')} · ${nextId} ${this.chapterName(next)}</div>
      </div>
      <button class="play-big" data-act="play-next">${t('home_play')}<small>${nextId} · ${this.chapterName(next)} · ${this.stageWaveText(next)}</small></button>
      <div class="farm-strip" data-act="open-farm">
        <div class="fs-ico">🍹</div>
        <div class="fs-main">
          <b>${t('farm_pending')} ${formatNum(pending)}</b>
          <small>${e.idlePerHour().toFixed(1)} ${t('farm_per_hour')} · ${t('farm_cap')}</small>
        </div>
        <button class="btn small mint" data-act="claim" ${pending > 0 ? '' : 'disabled'}>${t('collect')}</button>
      </div>
      <div class="tiles">
        <button class="tile" data-act="open-stages"><span class="t-ico">🗺️</span><b>${t('stages')}</b><small>${e.clearedCount()} / 100</small></button>
        <button class="tile" data-act="open-codex"><span class="t-ico">📖</span><b>${t('codex')}</b><small>${e.codexCount()} / 51</small></button>
        <button class="tile" data-act="open-farm"><span class="t-ico">🧺</span><b>${t('farm')}</b><small>${t('upgrades_title')}</small></button>
        <button class="tile" data-act="open-shop"><span class="t-ico">🛒</span><b>${t('shop')}</b><small>${formatNum(save.gems)} 💎</small></button>
      </div>
      <div class="stats-row">
        <div class="stat"><b>${e.clearedCount()}</b><small>${t('cleared_n')}</small></div>
        <div class="stat"><b>${e.codexCount()}</b><small>${t('codex')}</small></div>
        <div class="stat"><b>${save.best || 0}</b><small>${t('best_score')}</small></div>
      </div>
      <div class="howto">
        <div class="howto-row"><span>🌀</span>${t('guide_spin')}</div>
        <div class="howto-row"><span>🔽</span>${t('guide_squeeze')}</div>
        <div class="howto-row"><span>✨</span>${t('guide_merge')}</div>
      </div>
      <div class="fam-row">
        ${['A', 'B', 'C', 'D', 'E'].map((f) => `<span class="fam-chip" style="background:${FAMILIES[f].color}22;border-color:${FAMILIES[f].color}"><b style="color:${FAMILIES[f].color}">${f}</b> ${t('family_' + f)}</span>`).join('')}
      </div>
      <a class="portal-link" href="../index.html">← ${t('portal_link')}</a>
    `;
  }

  stageWaveText(st) {
    if (!st) return '';
    const n = st.waveCount || (st.waves ? st.waves.length : 4);
    return `${this.t('play_wave')} ${n}${st.boss ? ' · 👑' : ''}`;
  }

  // ---------- stages ----------
  renderStages() {
    const t = this.t;
    const e = this.engine;
    const el = document.getElementById('scr-stages');
    const BOSS_ICON = { queen: 'assets/boss/boss_queen.webp', crown: 'assets/boss/boss_crown.webp', eater: 'assets/boss/boss_eater.png' };
    const CROWN_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 8.4l4.3 2.7L12 3.6l5.2 7.5 4.3-2.7-1.9 11.1H4.4L2.5 8.4z" fill="#F7C244" stroke="#C98A18" stroke-width="1.1" stroke-linejoin="round"/><circle cx="12" cy="9.6" r="1.7" fill="#FFF3C4"/></svg>';
    const rows = CHAPTERS.map((ch) => {
      const list = STAGES.filter((s) => s.chapter === ch.chapter);
      const unlockedAny = list.some((s) => e.stageUnlocked(s.id));
      const boss = list.find((s) => s.boss);
      const bgFile = ch.bg || `bg_branch${ch.chapter}.webp`;
      const cleared = list.filter((s) => e.starsOf(s.id) > 0).length;
      const art = `<div class="chapter-art" aria-hidden="true"><img src="assets/bg/${bgFile}?v=1031" alt="" loading="lazy" decoding="async" /></div>`;
      const chName = chapterLabel(ch.chapter, ch.ko, ch.en, this.lang);
      const chSub = this.lang === 'en' ? '' : ch.en;
      return `
        <div class="chapter ${unlockedAny ? '' : 'ch-locked'}" id="ch-${ch.chapter}" data-ch="${ch.chapter}">
          ${art}
          <div class="chapter-head">
            <b>${ch.chapter}. ${chName}</b>
            ${chSub ? `<span class="ch-en">${chSub}</span>` : ''}
            ${unlockedAny ? '' : '<span class="ch-lock">🔒</span>'}
            <span class="ch-progress">${cleared}/${list.length}</span>
            <span class="ch-boss">${boss ? CROWN_SVG + t('boss') : ''}</span>
          </div>
          <div class="stage-grid">
            ${list.map((s) => {
              const unlocked = e.stageUnlocked(s.id);
              const stars = e.starsOf(s.id);
              const cls = ['stage-btn', s.boss ? 'boss-stage' : '', !unlocked ? 'locked' : '', stars > 0 ? 'cleared' : ''].join(' ');
              const starTxt = stars > 0 ? '★'.repeat(stars) + '☆'.repeat(3 - stars) : '';
              if (s.boss) {
                const ico = BOSS_ICON[s.bossType] || BOSS_ICON.queen;
                return `<button class="${cls}" data-act="${unlocked ? 'start-stage' : 'locked-stage'}" data-arg="${s.id}" aria-label="${ch.chapter}-${s.stage} ${t('boss')}">
                  <span class="boss-crown">${CROWN_SVG}</span>
                  <img class="boss-ico" src="${ico}" alt="" loading="lazy" decoding="async" />
                  <span class="boss-num">${s.stage}</span>
                  <span class="st-stars">${starTxt}</span>
                </button>`;
              }
              return `<button class="${cls}" data-act="${unlocked ? 'start-stage' : 'locked-stage'}" data-arg="${s.id}">
                <b>${s.stage}</b>
                <span class="st-stars">${starTxt}</span>
              </button>`;
            }).join('')}
          </div>
        </div>`;
    }).join('');
    const infLocked = !e.infinityUnlocked();
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('select_stage')}</div><div class="screen-sub">${e.clearedCount()} / 100 · ★ ${Object.values(e.save.stars).reduce((a, b) => a + b, 0)}</div></div>
        <span class="pill gold"><span class="coin-dot"></span>${formatNum(e.save.coins)}</span>
      </div>
      <div class="chapter-tabs">
        ${CHAPTERS.map((c) => `<button class="ch-chip ${e.stageUnlocked(STAGES.find((s) => s.chapter === c.chapter).id) ? '' : 'off'}" data-act="chapter-jump" data-arg="${c.chapter}">${c.chapter}</button>`).join('')}
      </div>
      <div class="scroll-area">${rows}
        <button class="stage-btn infinity ${infLocked ? 'locked' : ''}" data-act="${infLocked ? 'locked-infinity' : 'start-infinity'}">
          <b>♾️ ${t('infinity')}</b>
          <small>${infLocked ? t('infinity_locked') : t('best_score') + ' ' + (e.save.best || 0)}</small>
        </button>
        <div style="height:20px"></div>
      </div>
    `;
  }

  // ---------- codex ----------
  renderCodex() {
    const t = this.t;
    const e = this.engine;
    const el = document.getElementById('scr-codex');
    const families = ['all', 'A', 'B', 'C', 'D', 'E'];
    const list = FRUITS.filter((f) => this.codexTab === 'all' || f.family === this.codexTab);
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('codex_title')}</div><div class="screen-sub">${e.codexCount()} / 51 · ${t('codex_sub')}</div></div>
      </div>
      <div class="tabs">
        ${families.map((f) => `<button class="tab ${f === this.codexTab ? 'active' : ''}" data-act="codex-tab" data-arg="${f}">${f === 'all' ? t('all_filter') : f + ' · ' + t('family_' + f)}</button>`).join('')}
      </div>
      <div class="scroll-area">
        <div class="codex-grid">
          ${list.map((f) => {
            const owned = !!e.save.codex[f.file];
            const cost = GRADE_COST[f.grade] || 400;
            return `<button class="codex-item ${owned ? '' : 'locked'}" data-act="codex-item" data-arg="${f.file}">
              <span class="cx-grade" style="background:${GRADE_COLOR[f.grade]}"></span>
              ${owned ? '' : '<span class="cx-lock">🔒</span>'}
              <img src="assets/rabbits/${encodeURIComponent(f.file)}.webp" alt="">
              <span class="cx-name">${fruitName(f, this.lang)}</span>
              <span class="cx-meta" style="color:${GRADE_COLOR[f.grade]}">${f.family} · ${this.familyName(f.family)}</span>
              <span class="cx-lv">${owned ? 'Lv1 ' + Math.round(statsOf(f, 1).dmg) : cost + ' 🪙'}</span>
            </button>`;
          }).join('')}
        </div>
        <div style="height:20px"></div>
      </div>
    `;
  }

  familyName(f) {
    const fam = FAMILIES[f];
    const label = this.t('family_' + f);
    if (label && label !== 'family_' + f) return label;
    if (!fam) return f;
    return this.lang === 'ko' ? fam.ko : fam.en;
  }

  // ---------- shop ----------
  renderShop() {
    const t = this.t;
    const e = this.engine;
    const el = document.getElementById('scr-shop');
    const items = [
      { id: 'no_ads', ico: '🚫', name: t('shop_no_ads'), desc: t('shop_no_ads_d'), price: '₩4,400' },
      { id: 'starter', ico: '🎁', name: t('shop_starter'), desc: t('shop_starter_d'), price: '₩7,700' },
      { id: 'gems_small', ico: '💎', name: t('shop_gems') + ' 120', desc: t('shop_gems_d'), price: '₩2,200' },
      { id: 'gems_large', ico: '💠', name: t('shop_gems') + ' 700', desc: t('shop_gems_large_d'), price: '₩11,000' },
    ];
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('shop_title')}</div><div class="screen-sub">${t('shop_sub')}</div></div>
        <span class="pill gem"><span class="gem-dot"></span>${formatNum(e.save.gems)}</span>
      </div>
      <div class="scroll-area">
        <div class="list">
          ${items.map((it) => `<div class="shop-item">
            <div class="si-ico">${it.ico}</div>
            <div class="si-main"><b>${it.name}</b><small>${it.desc}</small><div class="si-price">${it.price}</div></div>
            <button class="btn small lemon" data-act="buy" data-arg="${it.id}">${t('buy')}</button>
          </div>`).join('')}
        </div>
        <div class="card-panel" style="margin-top:16px">
          <b style="font-size:22px">💎 → 🪙</b>
          <div style="font-size:17px;color:var(--ink-2);font-weight:700;margin:6px 0 10px">${t('shop_exchange_d')}</div>
          <button class="btn small ice" data-act="gems-to-coins">5 💎 → 500 🪙</button>
        </div>
      </div>
    `;
  }

  // ---------- farm ----------
  renderFarm() {
    const t = this.t;
    const e = this.engine;
    const el = document.getElementById('scr-farm');
    const pending = e.idlePending();
    const perHour = e.idlePerHour();
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('farm_title')}</div><div class="screen-sub">${t('farm_cap')} · ${perHour.toFixed(1)} ${t('farm_per_hour')}</div></div>
        <span class="pill gold"><span class="coin-dot"></span>${formatNum(e.save.coins)}</span>
      </div>
      <div class="farm-card">
        <div class="fc-amount">${formatNum(pending)}</div>
        <div class="fc-label">${t('farm_pending')}</div>
        <button class="btn primary" style="margin-top:14px;min-width:260px" data-act="claim" ${pending > 0 ? '' : 'disabled'}>${t('collect')}</button>
      </div>
      <div class="screen-sub" style="margin:18px 0 8px;font-weight:900;color:var(--ink)">${t('upgrades_title')}</div>
      <div class="scroll-area">
        ${UPGRADES.map((u) => {
          const lv = e.save.upg[u.key] || 0;
          const cost = e.upgradeCost(u.key);
          const maxed = !isFinite(cost);
          const afford = !maxed && e.save.coins >= cost;
          return `<div class="upg-row">
            <div class="ur-ico">${UPGRADE_ICON[u.key]}</div>
            <div class="ur-main">
              <b>${t(UPGRADE_NAME[u.key])} <span class="ur-lv">Lv ${lv}/${u.maxLv}</span></b>
              <small>${t(UPGRADE_DESC[u.key])}</small>
              <div class="bar"><div style="width:${(lv / u.maxLv) * 100}%"></div></div>
            </div>
            <button class="btn small ${afford ? 'mint' : 'ghost'}" data-act="upgrade" data-arg="${u.key}" ${maxed ? 'disabled' : ''}>
              ${maxed ? t('max_lv') : cost + ' 🪙'}
            </button>
          </div>`;
        }).join('')}
        <div style="height:20px"></div>
      </div>
    `;
  }

  // ---------- settings ----------
  renderSettings() {
    const t = this.t;
    const s = this.engine.save.settings;
    const el = document.getElementById('scr-settings');
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('settings_title')}</div></div>
      </div>
      <div class="list">
        <div class="setting-row">
          <div class="sr-main">🔊 ${t('settings_sound')}</div>
          <button class="switch ${s.sfx ? 'on' : ''}" data-act="toggle" data-arg="sfx"></button>
        </div>
        <div class="setting-row">
          <div class="sr-main">📳 ${t('settings_haptics')}</div>
          <button class="switch ${s.haptics ? 'on' : ''}" data-act="toggle" data-arg="haptics"></button>
        </div>
        <div class="setting-row" style="flex-direction:column;align-items:flex-start;gap:10px">
          <div class="sr-main">🌐 ${t('settings_lang')}</div>
          <div class="lang-row" style="margin:0;justify-content:flex-start">
            ${LOCALES.map((l) => `<button class="lang-chip ${l === this.lang ? 'active' : ''}" data-act="lang" data-arg="${l}">${LANG_LABEL[l]}</button>`).join('')}
          </div>
        </div>
        <div class="setting-row">
          <div class="sr-main">🗑 ${t('settings_reset')}</div>
          <button class="btn small ghost" data-act="reset">${t('reset')}</button>
        </div>
        <div class="card-panel" style="text-align:center;font-size:17px;color:var(--ink-2);font-weight:700;line-height:1.5">
          ${t('app_title')} v${VERSION}<br>CRZONE Creative · <a href="../privacy.html" style="color:var(--straw)">Privacy</a>
        </div>
      </div>
      <button class="btn primary" style="margin-top:auto" data-act="to-home">${t('close')}</button>
    `;
  }

  // ---------- actions ----------
  act(action, arg, el, ev) {
    const e = this.engine;
    switch (action) {
      case 'to-home':
        if (e.run && !e.finished()) { e.quitRun(); }
        this.renderHome(); this.show('scr-home'); break;
      case 'open-stages': this.renderStages(); this.show('scr-stages'); break;
      case 'open-codex': this.renderCodex(); this.show('scr-codex'); break;
      case 'open-shop': this.renderShop(); this.show('scr-shop'); break;
      case 'open-farm': this.renderFarm(); this.show('scr-farm'); break;
      case 'open-settings': this.renderSettings(); this.show('scr-settings'); break;
      case 'open-photo': this.photoZone.open(); break;
      case 'open-help': this.openHelp(); break;
      case 'close-help': this.closeHelp(); break;
      case 'play-next': this.startStage(this.demoStage || e.nextStageId()); break;
      case 'start-stage': this.startStage(arg); break;
      case 'start-infinity': this.startStage(null, 'infinity'); break;
      case 'locked-stage': this.toast(this.t('stage_locked_toast')); break;
      case 'locked-infinity': this.toast(this.t('infinity_locked')); break;
      case 'lang': this.relocalize(arg); break;
      case 'toggle': {
        const key = arg;
        e.save.settings[key] = !e.save.settings[key];
        e.persist();
        this.applySettings();
        this.renderSettings();
        break;
      }
      case 'reset':
        if (this._resetAsk) {
          e.resetSave(); this._resetAsk = false; this.toast(this.t('reset_done'));
          this.renderSettings();
        } else {
          this._resetAsk = true;
          this.toast(this.t('reset_confirm'));
        }
        break;
      case 'claim': {
        const got = e.claimIdle();
        if (got > 0) { this.toast('+' + formatNum(got) + ' 🪙'); this.sfx.play('sfx_coin'); }
        else this.toast(this.t('collect_soon'));
        this.renderCurrent();
        break;
      }
      case 'upgrade': {
        if (e.buyUpgrade(arg)) { this.renderFarm(); }
        else this.toast(this.t('not_enough'));
        break;
      }
      case 'chapter-jump': {
        const target = document.getElementById('ch-' + arg);
        const area = document.querySelector('#scr-stages .scroll-area');
        if (target && area) area.scrollTop = Math.max(0, target.offsetTop - area.offsetTop - 4);
        break;
      }
      case 'codex-tab': this.codexTab = arg; this.renderCodex(); break;
      case 'codex-item': {
        const f = FRUIT_BY_FILE[arg];
        if (!f) break;
        if (e.save.codex[arg]) { this.toast(`${fruitName(f, this.lang)} · ${this.familyName(f.family)}`); break; }
        if (e.unlockFruit(arg)) { this.toast(this.t('unlocked_toast')); this.renderCodex(); }
        else this.toast(this.t('not_enough'));
        break;
      }
      case 'buy': this.toast(this.t('web_only')); break;
      case 'gems-to-coins': {
        if (e.save.gems >= 5) { e.save.gems -= 5; e.save.coins += 500; e.persist(); this.toast('+500 🪙'); this.renderShop(); }
        else this.toast(this.t('not_enough'));
        break;
      }
      // --- in-run ---
      case 'quit':
        this.engine.setPaused(true);
        this.renderPause(true);
        document.getElementById('ov-pause').classList.remove('hidden');
        break;
      case 'pause':
        this.engine.setPaused(true);
        this.renderPause(false);
        document.getElementById('ov-pause').classList.remove('hidden');
        break;
      case 'resume':
        this.engine.setPaused(false);
        document.getElementById('ov-pause').classList.add('hidden');
        break;
      case 'pause-quit':
        this.engine.setPaused(false);
        e.quitRun();
        document.getElementById('ov-pause').classList.add('hidden');
        this.renderHome(); this.show('scr-home');
        break;
      case 'pause-retry': {
        const id = e.run ? e.run.stageId : e.nextStageId();
        const mode = e.run ? e.run.mode : 'stage';
        this.engine.setPaused(false);
        document.getElementById('ov-pause').classList.add('hidden');
        this.startStage(id, mode);
        break;
      }
      case 'speed': {
        const sp = e.toggleSpeed();
        document.getElementById('btn-speed').textContent = '×' + sp;
        break;
      }
      case 'vortex': {
        if (!e.useVortex()) this.toast(this.t('vortex_wait'));
        break;
      }
      case 'insert': {
        const res = e.insertFruit(arg);
        if (!res.ok) this.toast(res.reason === 'coins' ? this.t('not_enough') : res.reason === 'full' ? this.t('slots_full') : this.t('toast_slot'));
        this.syncHud(true);
        break;
      }
      // --- cards ---
      case 'pick': this.engine.chooseCard(arg); break;
      case 'reroll': {
        if (!this.engine.rerollCards(false)) this.toast(this.t('collect_soon'));
        break;
      }
      case 'reroll-ad': this.toast(this.t('ad_na')); break;
      case 'skip': this.engine.skipCards(); break;
      // --- result ---
      case 'next-stage': {
        const id = this._nextStage || e.nextStageId();
        this.startStage(id);
        break;
      }
      case 'retry': {
        const id = this._lastStage || e.nextStageId();
        this.startStage(id, this._lastMode || 'stage');
        break;
      }
      case 'result-home':
        this.renderHome(); this.show('scr-home'); break;
      default: break;
    }
  }

  startStage(id, mode) {
    mode = mode || 'stage';
    this._lastStage = id || '∞';
    this._lastMode = mode;
    this.engine.startRun(id, mode);
    this.showHud();
    this.hudTraySig = '';
    const r = this.engine.run;
    r.guideArrows = r.stage.id === '1-1';
    // next stage for the result button
    const idx = STAGES.findIndex((s) => s.id === r.stageId);
    this._nextStage = idx >= 0 && idx + 1 < STAGES.length ? STAGES[idx + 1].id : null;
    document.getElementById('btn-speed').textContent = '×1';
    const vlbl = document.getElementById('vortex-lbl');
    if (vlbl) vlbl.textContent = this.t('play_special');
    const guide = document.getElementById('guide');
    clearTimeout(this._guideTimer);
    if (r.stage.id === '1-1') { guide.textContent = this.t('guide_spin') + '  ·  ' + this.t('guide_squeeze'); guide.classList.remove('hidden'); }
    else if (r.stage.id === '1-2') { guide.textContent = this.t('guide_merge'); guide.classList.remove('hidden'); }
    else guide.classList.add('hidden');
    if (!guide.classList.contains('hidden')) this._guideTimer = setTimeout(() => guide.classList.add('hidden'), 9000);
    this.view.imgStats && (window.__ORBIT_IMG_STATS__ = this.view.imgStats);
    this.syncHud(true);
  }

  // ---------- pointer (orbit control) ----------
  bindPointer() {
    const cv = this.canvas;
    const toDesign = (ev) => {
      const rect = cv.getBoundingClientRect();
      return {
        x: ((ev.clientX - rect.left) / rect.width) * 720,
        y: ((ev.clientY - rect.top) / rect.height) * 1280,
      };
    };
    const down = (ev) => {
      if (!this.engine.run || this.engine.run.phase === 'card') return;
      const p = toDesign(ev);
      this.engine.pointerDown(p.x, p.y);
      cv.setPointerCapture && cv.setPointerCapture(ev.pointerId);
    };
    const move = (ev) => {
      if (!this.engine.run) return;
      const p = toDesign(ev);
      this.engine.pointerMove(p.x, p.y);
    };
    const up = () => this.engine.pointerUp();
    cv.addEventListener('pointerdown', down);
    cv.addEventListener('pointermove', move);
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('pointerleave', up);
  }

  // ---------- HUD ----------
  syncHud(force) {
    const e = this.engine;
    const r = e.run;
    if (!r) return;
    const t = this.t;
    document.getElementById('hud-stage').textContent = r.mode === 'infinity' ? '∞' : r.stageId;
    document.getElementById('hud-chapter').textContent = r.mode === 'infinity' ? t('infinity') : this.chapterName(r.stage);
    document.getElementById('hud-coins').textContent = formatNum(r.wallet);
    const waveText = r.mode === 'infinity' ? `${r.waveIndex + 1}` : `${Math.min(r.waveIndex + 1, r.waveTotal)} / ${r.waveTotal}`;
    document.getElementById('hud-wave').textContent = `${t('play_wave')} ${waveText}`;
    const pct = Math.max(0, r.hp / r.maxHp);
    const fill = document.getElementById('core-fill');
    fill.style.width = (pct * 100).toFixed(1) + '%';
    fill.style.background = pct > 0.6 ? 'linear-gradient(90deg,#BEE7C7,#9CCB3B)' : pct > 0.3 ? 'linear-gradient(90deg,#FFE58E,#F7D046)' : 'linear-gradient(90deg,#F98E8E,#F26D6D)';
    document.getElementById('core-pct').textContent = Math.round(pct * 100) + '%';
    document.getElementById('core-label').textContent = t('core_word');
    // wave dots
    const dots = document.getElementById('wave-dots');
    if (force || dots.dataset.n !== String(r.waveTotal)) {
      dots.dataset.n = String(r.waveTotal);
      dots.innerHTML = Array.from({ length: Math.min(5, r.waveTotal || 5) }, () => '<i></i>').join('');
    }
    const onIdx = Math.min(4, r.mode === 'infinity' ? 0 : r.waveIndex);
    Array.from(dots.children).forEach((d, i) => d.classList.toggle('on', i <= onIdx));
    // vortex
    const vbtn = document.getElementById('btn-vortex');
    const cdMax = e.vortexCdMax();
    const cd = r.vortexCd;
    if (cd <= 0) {
      vbtn.classList.add('ready'); vbtn.classList.remove('charging');
      document.getElementById('vortex-cd').textContent = '';
    } else {
      vbtn.classList.remove('ready'); vbtn.classList.add('charging');
      document.getElementById('vortex-cd').textContent = Math.ceil(cd);
    }
    // tray
    const sig = r.tray.join('|') + ':' + (30 + 15 * r.insertCount) + ':' + (r.units.length >= e.maxSlots());
    if (force || sig !== this.hudTraySig) {
      this.hudTraySig = sig;
      const cost = 30 + 15 * r.insertCount;
      const full = r.units.length >= e.maxSlots();
      document.getElementById('tray').innerHTML = r.tray.map((f) => `
        <button class="tray-chip" data-act="insert" data-arg="${f}" ${full ? 'disabled' : ''}>
          <img src="assets/rabbits/${encodeURIComponent(f)}.webp" alt="">
          <span class="tc-cost">${cost} 🪙</span>
        </button>`).join('');
    }
  }

  showBanner(d) {
    const el = document.getElementById('wave-banner');
    if (!el) return;
    const t = this.t;
    let txt;
    if (d.clear) txt = '✨ ' + (t('toast_wave_clear'));
    else if (d.boss) txt = '👑 ' + t('boss') + ' · ' + t('wave_incoming') + ' ' + d.wave;
    else if (d.total === 1 || d.total == null) txt = t('wave_incoming') + ' ' + d.wave;
    else txt = t('wave_incoming') + ' ' + Math.min(d.wave, d.total) + ' / ' + d.total;
    el.textContent = txt;
    el.classList.toggle('boss', !!d.boss);
    el.classList.add('show');
    clearTimeout(this.bannerTimer);
    this.bannerTimer = setTimeout(() => el.classList.remove('show'), 1500);
  }

  toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove('show'), 1600);
  }

  onEngineToast(d) {
    if (d.type === 'levelup') this.toast(this.t('toast_levelup'));
    else if (d.type === 'merge') this.toast(this.t('toast_merge'));
    else if (d.type === 'blend') this.toast('🌈 ' + this.t('toast_levelup'));
  }

  // ---------- help ----------
  openHelp() {
    const e = this.engine;
    this._helpWasPlaying = !!(e.run && !e.run.paused);
    if (this._helpWasPlaying) e.setPaused(true);
    this.renderHelp();
    document.getElementById('ov-help').classList.remove('hidden');
  }

  closeHelp() {
    document.getElementById('ov-help').classList.add('hidden');
    if (this._helpWasPlaying) { this._helpWasPlaying = false; this.engine.setPaused(false); }
  }

  renderHelp() {
    const t = this.t;
    const el = document.getElementById('ov-help');
    if (!el) return;
    const steps = t('help_steps') || [];
    const ICONS = ['🌀', '🔀', '🃏', '🌪'];
    const TINT = ['#E4F0FB', '#FFE8ED', '#FFF4D8', '#E8F5E4'];
    const stepsHtml = steps.map((s, i) => `
      <div class="help-step">
        <div class="hs-ico" style="background:${TINT[i] || TINT[0]}">${ICONS[i] || '✨'}</div>
        <div class="hs-main">
          <b>${s[0]}</b>
          <p>${s[1]}</p>
          ${i === 0 ? `<span class="hs-pc">${t('help_pc')}</span>` : ''}
        </div>
      </div>`).join('');
    el.innerHTML = `
      <div class="help-sheet">
        <div class="help-head">
          <div class="help-badge">?</div>
          <div class="help-head-txt">
            <b>${t('help_title')}</b>
            <small>${t('help_sub')}</small>
          </div>
          <button class="round-btn small help-x" data-act="close-help" aria-label="${t('close')}">✕</button>
        </div>
        <div class="help-body">
          ${stepsHtml}
          <div class="help-fam-box">
            <div class="help-fam-title">${t('help_families')}</div>
            <div class="help-fam">
              ${['A', 'B', 'C', 'D', 'E'].map((f) => `<span class="help-fam-chip" style="background:${FAMILIES[f].color}22;border-color:${FAMILIES[f].color}"><b style="color:${FAMILIES[f].color}">${f}</b> ${this.familyName(f)}</span>`).join('')}
            </div>
          </div>
          <div class="help-tip">${t('help_tip')}</div>
        </div>
        <button class="btn primary help-ok" data-act="close-help">${t('help_close')}</button>
      </div>
    `;
  }

  // ---------- cards ----------
  renderCards() {
    const r = this.engine.run;
    if (!r) return;
    const g = document.getElementById('guide');
    if (g) g.classList.add('hidden');
    const t = this.t;
    const el = document.getElementById('ov-cards');
    el.classList.remove('hidden');
    el.innerHTML = `
      <div class="ov-title">${t('cards_title')}</div>
      <div class="ov-sub">${t('cards_sub')}</div>
      <div class="card-row">
        ${r.cardOffer.map((c) => `
          <button class="upg-card" style="border-left-color:${RARITY_COLOR[c.rarity] || '#ccc'}" data-act="pick" data-arg="${c.id}">
            <span class="uc-ico">${CARD_EMOJI[c.id] || '✨'}</span>
            <span class="uc-main">
              <span class="uc-rarity" style="color:${RARITY_COLOR[c.rarity] || '#888'}">${this.rarityName(c.rarity)} · ${(r.cards[c.id] || 0)}/${c.stack}</span>
              <b>${cardName(c, this.lang)}</b>
              <small>${cardDesc(c, this.lang)}</small>
            </span>
          </button>`).join('')}
      </div>
      <div class="ov-actions">
        <button class="btn small ghost" data-act="reroll" ${r.freeRerollUsed ? 'disabled' : ''}>🔄 ${t('reroll_free')}</button>
        <button class="btn small ghost" data-act="skip">${t('skip')}</button>
      </div>
    `;
  }

  // ---------- pause ----------
  renderPause(fromBack) {
    const t = this.t;
    const el = document.getElementById('ov-pause');
    const r = this.engine.run || { waveIndex: 0, hp: 0, maxHp: 1 };
    const pct = Math.round((r.hp / r.maxHp) * 100);
    el.innerHTML = `
      <div class="ov-title">${fromBack ? t('quit_run') : t('paused')}</div>
      <div class="card-panel" style="width:100%;text-align:center">
        <div style="font-size:20px;font-weight:800">${t('play_wave')} ${(r.waveIndex || 0) + 1} · ${t('core_word')} ${pct}%</div>
      </div>
      <div class="ov-actions" style="flex-direction:column">
        <button class="btn primary" data-act="resume">${t('resume')}</button>
        <button class="btn ghost" data-act="pause-retry">${t('restart')}</button>
        <button class="btn ghost" data-act="pause-quit">${t('quit_run')}</button>
      </div>
    `;
  }

  // ---------- result ----------
  renderResult(d) {
    const t = this.t;
    const e = this.engine;
    const el = document.getElementById('ov-result');
    el.classList.remove('hidden');
    el.classList.add('dark');
    const banner = document.getElementById('wave-banner');
    if (banner) banner.classList.remove('show');
    const guide = document.getElementById('guide');
    if (guide) guide.classList.add('hidden');
    const starHtml = d.win
      ? [0, 1, 2].map((i) => `<span class="${i < d.stars ? '' : 'off'}">★</span>`).join('')
      : '<span class="off">★</span><span class="off">★</span><span class="off">★</span>';
    const nextId = this._nextStage;
    el.innerHTML = `
      <div class="ov-title">${d.win ? t('result_clear') : t('result_fail')}</div>
      <div class="result-card">
        <div class="result-stars">${starHtml}</div>
        <div class="result-line"><span>${t('result_coins')}</span><b class="result-big">+${formatNum(d.base + d.runCoins)}</b></div>
        ${d.gems > 0 ? `<div class="result-line"><span>${t('result_gems')}</span><b>+${formatNum(d.gems)} 💎</b></div>` : ''}
        <div class="result-line"><span>${t('kill_count')}</span><b>${d.kills}</b></div>
        <div class="result-line"><span>${t('combo_merge')}</span><b>${d.merges}</b></div>
        <div class="result-line"><span>${t('core_word')}</span><b>${Math.round(d.pct * 100)}%</b></div>
        ${d.mode === 'infinity' ? `<div class="result-line"><span>${t('score')}</span><b>${d.score}${d.score >= d.best ? ' 🏆' : ''}</b></div>` : ''}
      </div>
      <div class="ov-actions" style="flex-direction:column">
        ${d.win && d.mode !== 'infinity' && nextId ? `<button class="btn primary" data-act="next-stage">${t('next')} · ${nextId}</button>` : ''}
        ${d.mode === 'infinity' ? `<button class="btn primary" data-act="retry">${t('retry')}</button>` : ''}
        ${!d.win ? `<button class="btn primary" data-act="retry">${t('retry')}</button>` : ''}
        <button class="btn ghost" data-act="result-home">${t('to_home')}</button>
      </div>
    `;
  }
}
