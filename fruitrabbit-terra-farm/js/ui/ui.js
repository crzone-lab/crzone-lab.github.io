// FruitRabbit: Terra Farm — 화면·HUD·모달
import { makeT, detectLang, LOCALES, LANG_LABEL, TUTORIAL, normLang } from '../data/i18n.js?v=1.2.4';
import { CONTENT } from '../data/content.js?v=1.2.4';
import { LEVELS, LEVEL_BY_ID, fruitName, FRUIT_BY_FILE } from '../core/game.js?v=1.2.4';
import { W, CELL, LOCK_Y } from '../core/burrow.js?v=1.2.4';

const VERSION = '1.2.4';

// 설정(⚙) 아이콘 — 폰트 글리프 대신 SVG로 그려 어떤 기기에서든 원형에 꽉 차게
const GEAR_SVG = '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">'
  + '<mask id="fr-gear-hole"><rect width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="13" fill="#000"/></mask>'
  + '<g fill="currentColor" mask="url(#fr-gear-hole)"><g transform="translate(50 50)"><circle r="29"/>'
  + [0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="-7.5" y="-48" width="15" height="22" rx="3.5" transform="rotate(${a})"/>`).join('')
  + '</g></g></svg>';
const CMAP = { ko: 'ko', en: 'en', ja: 'ja', 'zh-TW': 'zh', vi: 'vi' };

export class UI {
  constructor(game, view, sfx, photo) {
    this.game = game;
    this.view = view;
    this.sfx = sfx;
    this.photo = photo;
    this.root = document.getElementById('stage');
    this.lang = normLang(game.save.settings.lang) || normLang(detectLang());
    if (!LOCALES.includes(this.lang)) this.lang = 'en';
    this.t = makeT(this.lang);
    this.demoStage = null;
    this.armed = false;
    this.toastT = 0;
    this.pointer = { down: false, x: 0, y: 0 };
    this.lastHud = 0;
    this.helpFromPlay = false;
    this.tutStep = 0;
  }

  lk() { return CMAP[this.lang] || 'en'; }

  init() {
    this.game.save.settings.lang = this.lang;
    document.documentElement.lang = this.lang;
    this.renderTitle();
    this.show('scr-title');
    this.bindGlobal();
    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => setTimeout(() => this.resize(), 120));
    this.game.onEvent = (e) => this.onGameEvent(e);
  }

  resize() {
    const s = Math.min(window.innerWidth / 720, window.innerHeight / 1280);
    this.root.style.transform = `translate(-50%, -50%) scale(${s})`;
  }

  // ───────────────────────────────────────── 화면 전환
  screens() { return ['scr-title', 'scr-home', 'scr-stages', 'scr-codex', 'scr-greenhouse', 'scr-settings']; }

  show(id) {
    for (const s of this.screens()) {
      const el = document.getElementById(s);
      if (el) el.classList.toggle('hidden', s !== id);
    }
    document.getElementById('hud').classList.toggle('hidden', id !== 'play');
    document.getElementById('dock').classList.toggle('hidden', id !== 'play');
    this.curScreen = id;
  }

  setLang(lang) {
    this.lang = LOCALES.includes(lang) ? lang : 'en';
    this.t = makeT(this.lang);
    this.game.setLang(this.lang);
    document.documentElement.lang = this.lang;
    if (this.curScreen === 'scr-settings') this.renderSettings();
    else if (this.curScreen === 'scr-home') this.renderHome();
    else if (this.curScreen === 'scr-codex') this.renderCodex();
    else if (this.curScreen === 'scr-stages') this.renderStages();
    else if (this.curScreen === 'scr-greenhouse') this.renderGreenhouse();
    else if (this.curScreen === 'scr-title') this.renderTitle();
    if (this.curScreen === 'play') this.syncHud(true);
    if (this.helpFromPlay) this.openHelp(true);
  }

  chapterName(n) {
    const ch = CONTENT.chapters[n - 1] || CONTENT.chapters[0];
    return ch[this.lk()] || ch.en;
  }

  fname(file) { return fruitName(file, this.lk()); }

  // ───────────────────────────────────────── 타이틀
  renderTitle() {
    const t = this.t;
    const el = document.getElementById('scr-title');
    el.innerHTML = `
      <img class="title-logo" src="assets/store/logo.webp" alt="${t('app_title')}" onerror="this.style.display='none'" />
      <div class="title-name">${t('app_title')}<small>FruitRabbit: Terra Farm</small></div>
      <div class="title-sub">${t('app_sub')}</div>
      <div class="tap-hint">${t('tap_start')}</div>
      <div class="title-meta">${t('title_meta')}</div>
      <a class="title-portal" href="../index.html">← ${t('portal')}</a>
    `;
    if (!el.dataset.bound) {
      el.dataset.bound = '1';
      el.addEventListener('click', () => {
      if (el.dataset.leaving) return;
      el.dataset.leaving = '1';
      this.sfx.card();
      this.renderHome();
      this.show('scr-home');
      setTimeout(() => { delete el.dataset.leaving; }, 400);
      });
    }
  }

  // ───────────────────────────────────────── 홈
  renderHome() {
    const t = this.t;
    const g = this.game;
    const save = g.save;
    const nextId = g.nextStageId();
    const next = LEVEL_BY_ID[nextId];
    const pending = Math.floor(g.idlePending());
    const el = document.getElementById('scr-home');
    el.innerHTML = `
      <div class="topbar">
        <span class="pill gold"><span class="coin-dot"></span>${save.coins}</span>
        <span class="pill gem"><span class="gem-dot"></span>${save.gems}</span>
        <div class="grow"></div>
        <button class="orb-hud-btn" data-act="open-photo" aria-label="${t('photoTitle')}" title="${t('photoTitle')}"><img src="assets/ui/photo.png" alt="" onerror="this.replaceWith(document.createTextNode('📷'))" /></button>
        <button class="orb-hud-btn orb-hud-glyph" data-act="open-help" aria-label="${t('help')}" title="${t('help')}">?</button>
        <button class="orb-hud-btn" data-act="open-settings" aria-label="${t('settings')}" title="${t('settings')}"><img src="assets/ui/setting.png" alt="" /></button>
      </div>
      <div class="scroll">
        <div class="home-hero">
          <img class="home-logo" src="assets/store/logo.webp" alt="${t('app_title')}" onerror="this.remove()" />
          <div class="home-hero-txt">
            <div class="home-title">${t('app_title')}</div>
            <div class="home-hero-sub">${t('app_sub')}</div>
          </div>
        </div>
        <button class="btn play" data-act="play-next">${t('play')} <small>${nextId} · ${this.chapterName(next.ch)}</small></button>
        <div class="strip">
          <div class="ico">🧃</div>
          <div class="grow">
            <b>${t('gh_pending')} ${pending}</b>
            <small>${g.juicePerHour().toFixed(1)} ${t('gh_per_hour')} · ${t('gh_cap')}</small>
          </div>
          <button class="btn sm mint" data-act="claim" ${pending > 0 ? '' : 'disabled'}>${t('collect')}</button>
        </div>
        <div class="tiles">
          <button class="tile" data-act="open-stages"><span class="t-ico">🗺️</span><b>${t('stages')}</b><small>${g.clearedCount()} / 100</small></button>
          <button class="tile" data-act="open-codex"><span class="t-ico">📖</span><b>${t('codex')}</b><small>${g.speciesCount()} / 51</small></button>
          <button class="tile" data-act="open-greenhouse"><span class="t-ico">🪴</span><b>${t('greenhouse')}</b><small>${g.residentRabbits()} / ${g.slots()} ${t('gh_slots')}</small></button>
          <button class="tile" data-act="open-help"><span class="t-ico">❓</span><b>${t('help')}</b><small>${t('help_sub')}</small></button>
        </div>
        <button class="gh-banner" data-act="open-greenhouse">
          <img src="assets/bg/greenhouse.webp" alt="" onerror="this.style.display='none'" />
          <span class="ghb-chip">🪴 ${t('greenhouse')} ${g.residentRabbits()}/${g.slots()} · ${g.juicePerHour().toFixed(1)} ${t('gh_per_hour')}</span>
        </button>
        <div class="howto">
          <div class="howto-row"><span>👆</span>${TUTORIAL[this.lang][0][0]}</div>
          <div class="howto-row"><span>💧</span>${TUTORIAL[this.lang][1][0]}</div>
          <div class="howto-row"><span>🐰</span>${TUTORIAL[this.lang][2][0]}</div>
        </div>
        <div class="fluid-chips">
          ${[['#4092E8', t('hud_water')], ['#E8AC2C', t('fluid_honey')], ['#F492D6', t('fluid_soda')], ['#9CE24A', t('fluid_acid')], ['#FC6024', t('fluid_lava')]]
            .map(([c, n]) => `<span class="fchip"><i style="background:${c}"></i>${n}</span>`).join('')}
        </div>
        <a class="portal-link" href="../index.html">← ${t('portal')}</a>
      </div>
    `;
  }

  // ───────────────────────────────────────── 지층 선택
  renderStages() {
    const t = this.t;
    const g = this.game;
    const el = document.getElementById('scr-stages');
    const cards = CONTENT.chapters.map((ch) => {
      const list = LEVELS.filter((l) => l.ch === ch.n);
      const cleared = list.filter((l) => g.starsOf(l.id) > 0).length;
      const stars = list.reduce((a, l) => a + g.starsOf(l.id), 0);
      const btns = list.map((lv) => {
        const unlocked = g.stageUnlocked(lv.id);
        const st = g.starsOf(lv.id);
        const boss = lv.idx === 10;
        const cls = ['stage-btn', boss ? 'boss' : '', unlocked ? '' : 'locked', st > 0 ? 'cleared' : ''].join(' ');
        const starTxt = st > 0 ? '★'.repeat(st) : '☆☆☆';
        return `<button class="${cls}" data-act="${unlocked ? 'start-stage' : 'locked-stage'}" data-arg="${lv.id}">
          ${boss ? '<span class="crown">👑</span>' : ''}
          <b>${lv.idx}</b><span class="st-stars">${starTxt}</span>
        </button>`;
      }).join('');
      return `<div class="chapter-card">
        <div class="chapter-art"><img src="assets/bg/strata_${ch.n}.webp" alt="" loading="lazy" onerror="this.style.display='none'" /></div>
        <div class="chapter-body">
          <div class="chapter-head">
            <span class="chapter-num">${ch.n}</span>
            <div class="chapter-name">${ch[this.lk()] || ch.en}${this.lang === 'en' ? '' : `<small>${ch.en}</small>`}</div>
            <div class="chapter-stars">★ ${stars} · ${cleared}/10</div>
          </div>
          <div class="stage-grid">${btns}</div>
        </div>
      </div>`;
    }).join('');
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('select_stage')}</div>
          <div class="screen-sub">${g.clearedCount()} / 100 · ★ ${g.totalStars()} / 300</div></div>
      </div>
      <div class="scroll">${cards}</div>
    `;
  }

  // ───────────────────────────────────────── 도감
  renderCodex() {
    const t = this.t;
    const g = this.game;
    const el = document.getElementById('scr-codex');
    const fams = ['all', 'A', 'B', 'C', 'D', 'E'];
    if (!this.codexFilter) this.codexFilter = 'all';
    const chips = fams.map((f) => {
      const on = this.codexFilter === f;
      const col = f === 'all' ? '#6B5B50' : CONTENT.families[f].color;
      const label = f === 'all' ? t('all_filter') : `${f} · ${CONTENT.families[f][this.lk()]}`;
      return `<button class="chip ${on ? 'on' : ''}" data-act="codex-filter" data-arg="${f}" style="border-color:${col};color:${col};background:${on ? col + '22' : '#fff'}">${label}</button>`;
    }).join('');
    const list = CONTENT.fruits.filter((f) => this.codexFilter === 'all' || f.fam === this.codexFilter);
    const cells = list.map((f) => {
      const have = g.save.species.includes(f.file);
      return `<div class="fruit-cell grade-${f.grade} ${have ? '' : 'locked'}">
        <img src="assets/rabbits/${encodeURIComponent(f.file)}.webp" alt="" loading="lazy" />
        <b>${have ? (f[this.lk()] || f.en) : '?'}</b>
        <small>${have ? t('grade_' + f.grade) : '???'}</small>
      </div>`;
    }).join('');
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('codex_title')}</div>
          <div class="screen-sub">${g.speciesCount()} / 51 · ${t('codex_sub')}</div></div>
      </div>
      <div class="fam-row">${chips}</div>
      <div class="scroll"><div class="codex-grid">${cells}</div></div>
    `;
  }

  // ───────────────────────────────────────── 온실
  renderGreenhouse() {
    const t = this.t;
    const g = this.game;
    const el = document.getElementById('scr-greenhouse');
    const pending = Math.floor(g.idlePending());
    const rabbits = g.save.species.map((s) => `<img src="assets/rabbits/${encodeURIComponent(s)}.webp" alt="${this.fname(s)}" loading="lazy" />`).join('')
      || `<span class="empty">${t('gh_empty')}</span>`;
    const ICON = { sunroof: '🌞', sprinkler: '💦', fertilizer: '🌟', shovel: '🪏' };
    const upgs = CONTENT.upgrades.map((u) => {
      const lv = g.save.upgrades[u.key] || 0;
      const cost = g.upgradeCost(u.key);
      const bars = Array.from({ length: u.maxLv }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('');
      const descKey = 'desc_' + this.lk();
      return `<div class="upg-row">
        <div class="upg-ico">${ICON[u.key] || '✨'}</div>
        <div class="upg-main">
          <b>${u[this.lk()] || u.en} <span style="font-size:15px;color:#8A7563">Lv ${lv}/${u.maxLv}</span></b>
          <small>${u[descKey] || u.desc_en}</small>
          <div class="lvbar">${bars}</div>
        </div>
        <button class="btn sm gold" data-act="buy-upg" data-arg="${u.key}" ${cost == null ? 'disabled' : ''}>${cost == null ? t('max_lv') : cost}</button>
      </div>`;
    }).join('');
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('greenhouse_title')}</div>
          <div class="screen-sub">${t('greenhouse_sub')}</div></div>
        <span class="pill gold"><span class="coin-dot"></span>${g.save.coins}</span>
      </div>
      <div class="scroll">
        <div class="gh-hero">
          <div class="gh-stats">
            <div class="gh-stat"><b>${g.juicePerHour().toFixed(1)}</b><small>${t('gh_per_hour')}</small></div>
            <div class="gh-stat"><b>${g.residentRabbits()} / ${g.slots()}</b><small>${t('gh_slots')}</small></div>
            <div class="gh-stat"><b>${pending}</b><small>${t('gh_pending')}</small></div>
          </div>
          <button class="btn sm mint" style="margin-top:10px;width:100%" data-act="claim" ${pending > 0 ? '' : 'disabled'}>${t('collect')} (${t('gh_cap')})</button>
        </div>
        <div class="gh-rabbits">${rabbits}</div>
        <div class="screen-title" style="font-size:24px;margin:6px 0 10px">${t('upgrades_title')}</div>
        ${upgs}
      </div>
    `;
  }

  // ───────────────────────────────────────── 설정
  renderSettings() {
    const t = this.t;
    const g = this.game;
    const s = g.save.settings;
    const el = document.getElementById('scr-settings');
    const langs = LOCALES.map((l) => `<button class="lang-btn ${l === this.lang ? 'on' : ''}" data-act="set-lang" data-arg="${l}">${LANG_LABEL[l]}</button>`).join('');
    el.innerHTML = `
      <div class="topbar">
        <button class="orb-hud-btn orb-hud-glyph orb-hud-small" data-act="to-home">◀</button>
        <div class="grow"><div class="screen-title">${t('settings_title')}</div></div>
      </div>
      <div class="scroll">
        <div class="srow"><span class="s-ico">🔊</span><div class="s-main">${t('settings_sound')}</div>
          <button class="switch ${s.sfx ? 'on' : ''}" data-act="toggle-sfx"></button></div>
        <div class="srow"><span class="s-ico">📳</span><div class="s-main">${t('settings_haptics')}</div>
          <button class="switch ${s.haptics ? 'on' : ''}" data-act="toggle-haptics"></button></div>
        <div class="srow" style="flex-direction:column;align-items:stretch;gap:10px">
          <div class="row"><span class="s-ico">🌐</span><div class="s-main">${t('settings_lang')}</div></div>
          <div class="lang-list">${langs}</div>
        </div>
        <div class="srow"><span class="s-ico">🗑</span><div class="s-main">${t('settings_reset')}</div>
          <button class="btn sm" data-act="reset-save">${t('settings_reset')}</button></div>
        <div class="help-pc">${t('version_word')} ${VERSION} · CRZONE Creative</div>
      </div>
    `;
  }

  // ───────────────────────────────────────── 도움말
  openHelp(fromPlay = false) {
    const t = this.t;
    const e = this.game;
    if (fromPlay && e.stage && e.stage.state !== 'clear' && e.stage.state !== 'fail') {
      this.wasPaused = false;
      e.paused = true;
    }
    this.helpFromPlay = fromPlay;
    const steps = t('help_steps');
    const el = document.getElementById('ov-help');
    const fluids = [
      ['#4092E8', t('fluid_water_d')], ['#E8AC2C', t('fluid_honey_d')],
      ['#F492D6', t('fluid_soda_d')], ['#9CE24A', t('fluid_acid_d')], ['#FC6024', t('fluid_lava_d')],
    ];
    el.innerHTML = `
      <div class="sheet">
        <div style="display:flex;align-items:flex-start;gap:10px">
          <div class="grow"><div class="sheet-title">${t('help')}</div><div class="sheet-sub">${t('help_sub')}</div></div>
          <button class="rb sheet-x" data-act="close-help">✕</button>
        </div>
        <div class="scroll">
          ${steps.map((s, i) => `<div class="help-step"><div class="help-num">${i + 1}</div><div><b>${s[0]}</b><p>${s[1]}</p></div></div>`).join('')}
          <div class="legend">
            <div style="grid-column:1/-1;font-size:17px;font-weight:900;margin-top:6px">${t('help_legend')}</div>
            ${fluids.map(([c, d]) => `<div class="legend-row"><span class="fluid-dot" style="background:${c}"></span><span>${d}</span></div>`).join('')}
          </div>
          <div class="help-pc">${t('help_pc')}</div>
        </div>
        <div class="result-btns"><button class="btn play" style="font-size:24px;padding:14px" data-act="close-help">${t('help_close')}</button></div>
      </div>
    `;
    el.classList.remove('hidden');
  }

  closeHelp() {
    document.getElementById('ov-help').classList.add('hidden');
    if (this.helpFromPlay && this.game.stage) {
      this.game.paused = false;
      this.helpFromPlay = false;
    }
  }

  // ───────────────────────────────────────── 튜토리얼
  showTutorial() {
    const steps = TUTORIAL[this.lang] || TUTORIAL.en;
    this.tutStep = 0;
    const el = document.getElementById('ov-tut');
    const draw = () => {
      const s = steps[this.tutStep];
      el.innerHTML = `<div class="sheet" style="text-align:center">
        <div class="sheet-title" style="font-size:26px">${s[0]}</div>
        <p style="font-size:19px;font-weight:700;color:#7A6353;margin:12px 0 6px;line-height:1.5">${s[1]}</p>
        <div class="row" style="justify-content:center;gap:6px;margin:10px 0 4px">
          ${steps.map((_, i) => `<span style="width:9px;height:9px;border-radius:50%;background:${i === this.tutStep ? '#6FA84F' : 'rgba(74,58,46,0.2)'}"></span>`).join('')}
        </div>
        <button class="btn play" style="font-size:23px;padding:13px;margin-top:8px" data-act="tut-next">${this.tutStep < steps.length - 1 ? this.t('next') : this.t('help_close')}</button>
      </div>`;
      el.classList.remove('hidden');
      el.querySelector('[data-act="tut-next"]').addEventListener('click', () => {
        this.sfx.card();
        if (this.tutStep < steps.length - 1) { this.tutStep++; draw(); }
        else {
          el.classList.add('hidden');
          this.game.save.seenTutorial = true;
          this.game.persist();
        }
      });
    };
    draw();
  }

  // ───────────────────────────────────────── 플레이
  startStage(id) {
    const g = this.game;
    const stage = g.startStage(id);
    if (!stage) return;
    this.demoStage = id;
    stage.view = this.view;
    this.view.lastSeedState.clear();
    this.view.flyers.length = 0;
    this.view.particles.length = 0;
    g.paused = false;
    this.armed = false;
    document.getElementById('ov-result').classList.add('hidden');
    document.getElementById('ov-pause').classList.add('hidden');
    this.show('play');
    this.syncHud(true);
    const lv = stage.level;
    if (lv.d === 1 && !g.save.seenTutorial) setTimeout(() => this.showTutorial(), 700);
    // 물은 이제 플레이어가 💧 버튼으로 보낸다 — 처음 한 번만 안내
    if (!this.pourHintShown) {
      this.pourHintShown = true;
      setTimeout(() => { if (this.curScreen === 'play') this.toast(this.t('t_pour_hint')); }, 1400);
    }
    this.sfx.card();
  }

  syncHud(force = false) {
    const st = this.game.stage;
    if (!st) return;
    const t = this.t;
    const lv = st.level;
    const set = (id, v) => { const el = document.getElementById(id); if (el && el.textContent !== v) el.textContent = v; };
    set('hud-stage', lv.id + (lv.idx === 10 ? ' 👑' : ''));
    set('hud-chapter', this.chapterName(lv.ch));
    set('lbl-water', t('hud_water'));
    set('lbl-dig', t('hud_dig'));
    // 물 버튼: 탱크에 남은 물을 보여 주고, 다 쓰면 1회용 +8L 리필을 안내한다.
    const tank = st.tankLiters();
    set('lbl-refill', tank > 0.05 ? tank.toFixed(1) + 'L' : (st.refilled ? '0L' : '+8L'));
    const wl = Math.max(0, st.waterLeft);
    const wmax = Math.max(0.5, st.startTotal);
    const dw = st.burrow.budget, dmax = Math.max(1, st.digBudgetMax || lv.budget);
    set('val-water', wl.toFixed(1) + 'L');
    set('val-dig', String(dw));
    const fw = document.getElementById('fill-water');
    if (fw) fw.style.width = Math.max(0, Math.min(100, (wl / wmax) * 100)) + '%';
    const fd = document.getElementById('fill-dig');
    if (fd) fd.style.width = Math.max(0, Math.min(100, (dw / dmax) * 100)) + '%';
    document.getElementById('g-dig').classList.toggle('low', dw / dmax < 0.2);
    const left = st.remainingSeeds;
    set('dock-seeds', `${st.bloomed} / ${st.seeds.length}`);
    set('dock-label', t('hud_seeds') + (left ? '' : ' ✓'));
    const ab = document.getElementById('btn-ability');
    if (ab) {
      ab.querySelector('#ability-cnt').textContent = String(st.charges);
      ab.querySelector('#lbl-ability').textContent = st.abilityFam + ' · ' + t('family_word');
      ab.disabled = st.charges <= 0;
      ab.classList.toggle('armed', this.armed);
    }
    const rf = document.getElementById('btn-refill');
    if (rf) {
      rf.disabled = tank <= 0.05 && st.refilled;
      rf.classList.toggle('pouring', !!st.burrow.pourOn);
    }
  }

  toast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.remove('on'), 2200);
  }

  onGameEvent(e) {
    if (e.type === 'clear') {
      this.renderResult(true);
      this.sfx.win();
    } else if (e.type === 'fail') {
      this.renderResult(false);
      this.sfx.fail();
    } else if (e.type === 'hint') {
      this.toast(this.t(e.key));
    }
  }

  renderResult(ok) {
    const t = this.t;
    const st = this.game.stage;
    if (!st) return;
    const el = document.getElementById('ov-result');
    const stars = st.stars;
    const lv = st.level;
    const used = st.waterUsed;
    const dug = st.burrow.dugCells;
    const newRabbits = st.newSpecies || [];
    const reasonMsg = ok ? t('clear')
      : st.failReason === 'shovel' ? t('fail_shovel')
        : st.failReason === 'water' ? t('fail_water')
          : t('fail_seed');
    el.innerHTML = `
      <div class="sheet">
        <div style="text-align:center;font-size:36px;font-weight:900;color:${ok ? '#4E8C3E' : '#C25A46'}">
          ${reasonMsg}
        </div>
        <div style="text-align:center;font-size:17px;font-weight:800;color:#8A7563">${lv.id} · ${this.chapterName(lv.ch)}</div>
        ${ok ? '' : `<div class="result-hint">${t('fail_hint')}</div>`}
        <div class="result-stars">
          ${[1, 2, 3].map((i) => `<span class="${ok && stars >= i ? 'on' : ''}">★</span>`).join('')}
        </div>
        <div class="result-rows">
          <div class="result-row"><span>${t('star_cond2')}</span><b>${ok && stars >= 2 ? '✓' : '—'} ${used.toFixed(1)}L / ${lv.s2}L</b></div>
          <div class="result-row"><span>${t('star_cond3')}</span><b>${ok && stars >= 3 ? '✓' : '—'} ${dug} / ${st.neatCells || lv.s3}</b></div>
          ${ok ? `<div class="result-row"><span>${t('coins')}</span><b>+${st.rewardCoins || 0}${st.rewardGems ? ` · 💎+${st.rewardGems}` : ''}</b></div>` : ''}
        </div>
        ${newRabbits.length ? `<div class="result-new"><img src="assets/rabbits/${encodeURIComponent(newRabbits[0])}.webp" alt="" onerror="this.style.display='none'" />${t('new_rabbit')} ${this.fname(newRabbits[0])}</div>` : ''}
        <div class="result-btns">
          <button class="btn" data-act="retry">🔄 ${t('retry')}</button>
          ${ok ? `<button class="btn play" style="font-size:24px;padding:16px" data-act="next-stage">${t('next')} ▶</button>` : ''}
          <button class="btn" data-act="to-stages">🗺️ ${t('stages')}</button>
        </div>
      </div>
    `;
    el.classList.remove('hidden');
  }

  openPhoto() {
    const st = this.game.stage;
    const playing = this.curScreen === 'play' && st && st.state !== 'clear' && st.state !== 'fail';
    this.photoFromPlay = !!playing;
    if (playing) this.game.paused = true;
    this.photo.open();
  }

  /** 포토존을 닫으면 인게임이면 자동으로 게임 재개 */
  onPhotoClosed() {
    if (!this.photoFromPlay) return;
    this.photoFromPlay = false;
    const st = this.game.stage;
    if (st && st.state !== 'clear' && st.state !== 'fail') this.game.paused = false;
    else document.getElementById('ov-pause').classList.add('hidden');
  }

  openPause() {
    const t = this.t;
    this.game.paused = true;
    const el = document.getElementById('ov-pause');
    el.innerHTML = `<div class="sheet">
      <div class="sheet-title">${t('pause')}</div>
      <div class="sheet-sub">${this.game.stage ? this.game.stage.level.id : ''} · ${this.game.stage ? this.chapterName(this.game.stage.level.ch) : ''}</div>
      <div class="result-btns" style="flex-direction:column">
        <button class="btn play" style="font-size:24px;padding:15px" data-act="resume">${t('resume')}</button>
        <button class="btn" data-act="retry">🔄 ${t('retry')}</button>
        <button class="btn" data-act="to-stages">🗺️ ${t('quit')}</button>
      </div>
    </div>`;
    el.classList.remove('hidden');
  }

  // ───────────────────────────────────────── 입력
  bindGlobal() {
    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      const arg = btn.dataset.arg;
      if (act === 'tut-next') return;
      e.preventDefault();
      this.handle(act, arg, btn);
    });

    const stage = this.root;
    const toLocal = (ev) => {
      const r = stage.getBoundingClientRect();
      return { x: ((ev.clientX - r.left) / r.width) * 720, y: ((ev.clientY - r.top) / r.height) * 1280 };
    };
    let last = null;
    const inField = (p) => p.y > 320 && p.y < 1184 && p.x > 0 && p.x < 720;

    stage.addEventListener('pointerdown', (ev) => {
      if (this.curScreen !== 'play' || this.game.paused) return;
      const p = toLocal(ev);
      if (!inField(p)) return;
      if (ev.target.closest('.sheet, .overlay, #dock, .hud-top')) return;
      if (this.armed) { this.useAbilityAt(p); return; }
      try { stage.setPointerCapture?.(ev.pointerId); } catch (e) { /* 무시 */ }
      last = p;
      this.pointer.down = true;
      const n = this.game.stage.digAt(p.x, p.y);
      if (n > 0) this.view.addDust(p.x, p.y, 5);
      this.sfx.tick();
    }, { passive: true });

    stage.addEventListener('pointermove', (ev) => {
      if (!this.pointer.down || this.curScreen !== 'play' || this.game.paused) return;
      const p = toLocal(ev);
      if (!last) { last = p; return; }
      if (!inField(p) && !inField(last)) { last = p; return; }
      const n = this.game.stage.digLine(last.x, last.y, p.x, p.y);
      if (n > 0) { this.view.addDust(p.x, p.y, 4); this.sfx.tick(); }
      last = p;
    }, { passive: true });

    const up = () => { this.pointer.down = false; last = null; };
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', up);
    stage.addEventListener('pointerleave', up);

    // 물 버튼: 누르고 있으면 계속, 탭하면 4L가 한꺼번에 쏟아진다.
    const rfBtn = document.getElementById('btn-refill');
    if (rfBtn) {
      const pourStart = () => {
        if (this.curScreen !== 'play' || this.game.paused || !this.game.stage) return;
        if (this.game.stage.startPour()) this.syncHud(true);
      };
      const pourStop = () => {
        if (!this.game.stage) return;
        this.game.stage.stopPour();
        this.syncHud(true);
      };
      rfBtn.addEventListener('pointerdown', pourStart, { passive: true });
      rfBtn.addEventListener('pointerup', pourStop);
      rfBtn.addEventListener('pointercancel', pourStop);
      rfBtn.addEventListener('pointerleave', pourStop);
    }

    window.addEventListener('keydown', (ev) => {
      if (this.curScreen !== 'play') return;
      if (ev.key === 'Escape') {
        if (!document.getElementById('ov-help').classList.contains('hidden')) this.closeHelp();
        else if (this.game.paused) this.resume();
        else this.openPause();
      }
      if (ev.key === ' ') {
        ev.preventDefault();
        if (this.game.stage) this.useAbilityAt({ x: 360, y: 640 });
      }
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.curScreen === 'play' && this.game.stage) {
        this.game.paused = true;
        this.openPause();
      }
    });
  }

  useAbilityAt(p) {
    const st = this.game.stage;
    this.armed = false;
    if (!st) return;
    if (st.charges <= 0) { this.toast(this.t('t_ability_empty')); return; }
    const ok = st.useAbility(p.x, p.y);
    if (ok) {
      this.sfx.card();
      this.toast(this.t('t_ability_' + st.abilityFam));
      this.view.addDust(p.x, p.y, 14, 1);
    }
    this.syncHud(true);
  }

  resume() {
    this.game.paused = false;
    document.getElementById('ov-pause').classList.add('hidden');
  }

  handle(act, arg, btn) {
    const g = this.game;
    const t = this.t;
    switch (act) {
      case 'to-home': this.renderHome(); this.show('scr-home'); this.sfx.card(); break;
      case 'open-stages': this.renderStages(); this.show('scr-stages'); this.sfx.card(); break;
      case 'open-codex': this.renderCodex(); this.show('scr-codex'); this.sfx.card(); break;
      case 'open-greenhouse': this.renderGreenhouse(); this.show('scr-greenhouse'); this.sfx.card(); break;
      case 'open-settings': this.renderSettings(); this.show('scr-settings'); this.sfx.card(); break;
      case 'open-help': this.openHelp(this.curScreen === 'play'); break;
      case 'close-help': this.closeHelp(); break;
      case 'open-photo': this.openPhoto(); break;
      case 'codex-filter': this.codexFilter = arg; this.renderCodex(); this.sfx.card(); break;
      case 'play-next': this.startStage(g.nextStageId()); break;
      case 'start-stage': this.demoStage = arg; this.startStage(arg); break;
      case 'locked-stage': this.toast(t('stage_locked_toast')); break;
      case 'claim': {
        const coins = g.collectIdle();
        if (coins > 0) { this.toast(t('collected') + ' +' + coins); this.sfx.coin(); }
        else this.toast(t('collect_empty'));
        if (this.curScreen === 'scr-home') this.renderHome();
        else if (this.curScreen === 'scr-greenhouse') this.renderGreenhouse();
        break;
      }
      case 'buy-upg': {
        const r = g.buyUpgrade(arg);
        if (r === 'ok') this.sfx.coin();
        else if (r === 'coins') this.toast(t('need_coins'));
        else this.toast(t('upg_done'));
        this.renderGreenhouse();
        break;
      }
      case 'toggle-sfx': g.save.settings.sfx = !g.save.settings.sfx; this.sfx.enabled = g.save.settings.sfx; g.persist(); this.renderSettings(); break;
      case 'toggle-haptics': g.save.settings.haptics = !g.save.settings.haptics; this.sfx.hapticsEnabled = g.save.settings.haptics; g.persist(); this.renderSettings(); break;
      case 'set-lang': this.setLang(arg); break;
      case 'reset-save':
        if (btn.dataset.armed === '1') {
          g.resetSave();
          this.renderSettings();
          this.toast(t('reset_done'));
        } else {
          btn.dataset.armed = '1';
          btn.textContent = '⚠ ' + t('reset_confirm');
          setTimeout(() => { btn.dataset.armed = '0'; if (this.curScreen === 'scr-settings') this.renderSettings(); }, 4000);
        }
        break;
      case 'pause': this.openPause(); break;
      case 'resume': this.resume(); break;
      case 'retry': {
        const id = g.stage ? g.stage.level.id : g.nextStageId();
        this.startStage(id);
        break;
      }
      case 'next-stage': {
        const cur = g.stage ? g.stage.level.d : 1;
        const nxt = LEVELS[Math.min(LEVELS.length - 1, cur)];
        this.startStage(nxt.id);
        break;
      }
      case 'to-stages': {
        g.paused = false;
        document.getElementById('ov-result').classList.add('hidden');
        document.getElementById('ov-pause').classList.add('hidden');
        this.renderStages();
        this.show('scr-stages');
        break;
      }
      case 'quit': this.openPause(); break;
      case 'ability': {
        if (!g.stage) break;
        this.armed = !this.armed;
        this.syncHud(true);
        if (this.armed) this.toast(t('t_tap_dig'));
        break;
      }
      case 'refill': {
        // 물 버튼: 탭 한 번에 4L를 시원하게 방류(탱크가 비었으면 1회용 8L 리필)
        if (!g.stage) break;
        const st = g.stage;
        const before = st.tankLiters();
        const poured = st.pourBurst(4);
        if (poured > 0) {
          this.toast(before <= 0.05 ? t('t_refill') : t('t_pour'));
          this.sfx.tick();
        } else {
          this.toast(t('t_tank_empty'));
        }
        this.syncHud(true);
        break;
      }
      default: break;
    }
  }
}
