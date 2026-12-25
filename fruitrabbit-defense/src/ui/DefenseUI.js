// FruitRabbit Cafe Defense - DOM HUD, Modals, Login, Cards 3-Pick, MVP Result & 5-Language UI
import {
  RABBITS,
  RABBIT_MAP,
  CLASSES,
  GRADES,
  TIERS,
  PERKS,
  BRANCHES,
  DIFFICULTIES,
  rabbitImgUrl,
  formatNum,
} from '../data/defenseData.js?v=20261225gacha';
import { SUPPORTED_LANGS, getT } from '../data/i18n.js?v=20261225gacha';
import { PhotoZone } from './PhotoZone.js?v=20261225gacha';

export class DefenseUI {
  constructor(engine, sfx) {
    this.engine = engine;
    this.sfx = sfx;
    this.activeModal = null;
    this.selectedModeTab = engine.meta.mode || 0;
    this.toastTimer = null;
    this.fanfareTimer = null;
    this.summonFlashTimer = null;
    this.summonFlashFadeTimer = null;
    this._flashActive = false;
    this.photoZone = new PhotoZone(engine, sfx);

    this.el = {
      wave: document.getElementById('hud-wave'),
      fresh: document.getElementById('hud-fresh'),
      coins: document.getElementById('hud-coins'),
      seeds: document.getElementById('hud-seeds'),
      sun: document.getElementById('hud-sun'),
      slots: document.getElementById('hud-slots'),
      idle: document.getElementById('hud-idle'),
      speedBtn: document.getElementById('btn-speed'),
      restartBtn: document.getElementById('btn-restart'),
      photoBtn: document.getElementById('btn-photo'),
      helpBtn: document.getElementById('btn-help'),
      settingsBtn: document.getElementById('btn-settings'),
      synChips: document.getElementById('synergy-chips'),
      earlyBtn: document.getElementById('btn-early-wave'),
      bossBanner: document.getElementById('boss-banner'),
      synToast: document.getElementById('synergy-toast'),
      fanfareBanner: document.getElementById('fanfare-banner'),
      summonFlash: document.getElementById('summon-flash'),
      battleWrap: document.querySelector('.battle-wrap'),
      summonBtn: document.getElementById('btn-summon'),
      summonLbl: document.getElementById('lbl-summon'),
      summonCost: document.getElementById('lbl-summon-cost'),
      luckyBtn: document.getElementById('btn-lucky'),
      luckyLbl: document.getElementById('lbl-lucky'),
      feverBtn: document.getElementById('btn-fever'),
      feverLbl: document.getElementById('lbl-fever'),
      feverPct: document.getElementById('lbl-fever-pct'),
      trashBtn: document.getElementById('btn-trash'),
      toast: document.getElementById('toast'),
      loginOverlay: document.getElementById('login-overlay'),
      loginTitle: document.getElementById('login-title'),
      loginSub: document.getElementById('login-sub'),
      loginLangRow: document.getElementById('login-lang-row'),
      loginStartBtn: document.getElementById('btn-login-start'),
      loginHelpBtn: document.getElementById('btn-login-help'),
      portalBackLink: document.getElementById('link-portal-back'),
      modalBackdrop: document.getElementById('modal-backdrop'),
      modalTitle: document.getElementById('modal-title'),
      modalBody: document.getElementById('modal-body'),
      modalClose: document.getElementById('modal-close'),
    };
  }

  t(key) {
    return getT(this.engine.meta.lang || 'ko', key);
  }

  init() {
    this._bindEvents();
    this._bindEngine();
    this._applyI18n();
    this._renderLogin();
    this.syncHud();
  }

  _bindEvents() {
    this.el.summonBtn.addEventListener('click', () => this.engine.summonUnit(false));
    this.el.luckyBtn.addEventListener('click', () => this.engine.luckySummon());
    this.el.feverBtn.addEventListener('click', () => this.engine.triggerFever());
    this.el.earlyBtn.addEventListener('click', () => this.engine.callNextWaveEarly());
    this.el.speedBtn.addEventListener('click', () => this.engine.toggleSpeed());
    this.el.restartBtn?.addEventListener('click', () => {
      this.sfx.tap();
      if (confirm(this.t('restartConfirm'))) {
        this.closeModal();
        this.engine.resetRun(this.engine.meta.branch || 0, this.engine.meta.mode || 0);
        this.engine.startPlay();
        this.syncHud();
      }
    });
    this.el.photoBtn.addEventListener('click', () => this.photoZone.open());
    this.el.helpBtn.addEventListener('click', () => this.openModal('help'));
    this.el.loginHelpBtn.addEventListener('click', () => this.openModal('help'));
    this.el.settingsBtn.addEventListener('click', () => this.openModal('settings'));

    this.el.trashBtn.addEventListener('click', () => {
      if (this.engine.run.selectedSlot !== null) {
        this.engine.trashSlot(this.engine.run.selectedSlot);
      } else {
        this.showToast(this.t('trashHint'), 1800);
      }
    });

    // Tap anywhere on the battlefield closes the summon reveal popup immediately (capture phase: does not block canvas input)
    this.el.battleWrap.addEventListener('pointerdown', () => {
      if (this._flashActive) this._hideSummonFlash(true);
    }, true);

    this.el.loginStartBtn.addEventListener('click', () => {
      this.sfx.startBgmOnGesture();
      this.sfx.summon();
      this.el.loginOverlay.classList.add('hidden');
      this.engine.startPlay();
      if (this.engine.pendingOffline) this.openModal('offline');
    });

    this.el.modalClose.addEventListener('click', () => {
      if (this.activeModal === 'cards') return; // must pick a card
      this.closeModal();
    });
    this.el.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.el.modalBackdrop && this.activeModal !== 'cards') this.closeModal();
    });

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        this.sfx.swap();
        if (tab === 'battle') this.closeModal();
        else this.openModal(tab);
      });
    });
  }

  _bindEngine() {
    this.engine.subscribe((evt, payload) => {
      if (evt === 'toast') this.showToast(this.t(payload), 2000);
      else if (evt === 'toast_raw') this.showToast(payload, 2000);
      else if (evt === 'boss_warning') {
        const lang = this.engine.meta.lang;
        this.el.bossBanner.textContent = `${this.t('bossWarn')} ${lang === 'ko' ? payload.ko : payload.en}`;
        this.el.bossBanner.classList.remove('hidden');
        setTimeout(() => this.el.bossBanner.classList.add('hidden'), 2600);
      } else if (evt === 'synergy_activated') {
        const lang = this.engine.meta.lang;
        this.el.synToast.textContent = `${this.t('synergyOn')} ${lang === 'ko' ? payload.ko : payload.en}`;
        this.el.synToast.classList.remove('hidden');
        setTimeout(() => this.el.synToast.classList.add('hidden'), 2400);
      } else if (evt === 'lucky_fanfare') {
        const fb = this.el.fanfareBanner;
        if (fb) {
          fb.innerHTML = `<div class="ff-title">${this.t('luckyFanfareTitle')} ×${payload.mult}</div>
            <div class="ff-sub">⭐ +${formatNum(payload.bonusScore)} · 🪙 +${formatNum(payload.bonusCoins)} · ☀️ +8</div>`;
          fb.classList.remove('hidden');
          clearTimeout(this.fanfareTimer);
          this.fanfareTimer = setTimeout(() => fb.classList.add('hidden'), 2400);
        }
      } else if (evt === 'cards_offered') {
        this.openModal('cards');
      } else if (evt === 'summon_result') {
        this._showSummonFlash(payload);
      } else if (evt === 'cards_closed' || evt === 'run_revived' || evt === 'offline_claimed' || evt === 'endless_started') {
        this.closeModal();
        this.syncHud();
      } else if (evt === 'run_ended') {
        this.openModal('result');
      } else if (evt === 'meta_changed') {
        if (this.activeModal) this._renderModal(this.activeModal);
        this.syncHud();
      } else if (evt === 'full_refresh') {
        this._hideSummonFlash(true);
        this.closeModal();
        this._applyI18n();
        this._renderLogin();
        this.syncHud();
      }
    });
  }

  _applyI18n() {
    const lang = this.engine.meta.lang || 'ko';
    document.documentElement.lang = lang;
    document.title = this.t('appTitle');
    document.querySelectorAll('[data-i18n]').forEach((n) => {
      n.textContent = this.t(n.dataset.i18n);
    });
    this.el.summonLbl.textContent = `🐰 ${this.t('summon')}`;
    this.el.luckyLbl.textContent = `🍀 ${this.t('lucky')}`;
    this.el.earlyBtn.textContent = `⏩ ${this.t('nextWave')}`;
    if (this.el.trashBtn) this.el.trashBtn.title = this.t('trashHint');
    if (this.el.restartBtn) this.el.restartBtn.title = this.t('retryBtn');
  }

  _renderLogin() {
    const s = this.engine.meta;
    this.el.loginTitle.textContent = this.t('appTitle');
    this.el.loginSub.textContent = this.t('loginSub');
    this.el.loginStartBtn.textContent = `▶ ${this.t('loginStart')}`;
    this.el.loginHelpBtn.textContent = `❓ ${this.t('helpTitle')}`;
    this.el.portalBackLink.textContent = `🏠 ${this.t('backToPortal')}`;

    this.el.loginLangRow.innerHTML = SUPPORTED_LANGS.map(
      (l) => `<button type="button" class="login-lang-btn ${s.lang === l.code ? 'active' : ''}" data-lang="${l.code}">${l.label}</button>`
    ).join('');
    this.el.loginLangRow.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        s.lang = btn.dataset.lang;
        s.langUserChosen = true;
        this.engine.save();
        this._applyI18n();
        this._renderLogin();
      });
    });
  }

  syncHud() {
    const r = this.engine.run;
    const m = this.engine.meta;
    if (!r) return;

    const modeBadge = r.branch.mode?.badge || '🌿';
    this.el.wave.textContent = r.endless
      ? `∞ W ${r.wave}`
      : `${modeBadge} W ${Math.max(1, r.wave)}/${r.maxWaves}`;
    const bgKey = `${r.branch.bg}|${r.branch.veil || ''}`;
    if (this.el.battleWrap && this._lastBg !== bgKey) {
      this._lastBg = bgKey;
      const veil = r.branch.veil || 'rgba(255, 250, 240, 0.42)';
      this.el.battleWrap.style.backgroundImage =
        `linear-gradient(180deg, ${veil}, ${veil}), url('${r.branch.bg}')`;
    }
    this.el.fresh.textContent = Math.max(0, Math.ceil(r.freshness));
    this.el.coins.textContent = formatNum(m.coins);
    this.el.seeds.textContent = formatNum(m.seeds);
    this.el.sun.textContent = Math.floor(r.sun);

    const maxS = this.engine.getMaxSlots();
    const used = r.field.slice(0, maxS).filter(Boolean).length;
    this.el.slots.textContent = `🐰 ${used}/${maxS}`;
    this.el.idle.textContent = `🪙 +${this.engine.getIdleCoinsPerSec().toFixed(1)}/s`;

    const cost = this.engine.getSummonCost();
    this.el.summonCost.textContent = `☀️ ${cost}`;

    this.el.speedBtn.textContent = `${r.speed}×`;
    this.el.speedBtn.classList.toggle('fast', r.speed === 2);

    const pct = Math.min(100, Math.floor(r.feverGauge));
    this.el.feverPct.textContent = r.feverTimer > 0 ? `${r.feverTimer.toFixed(1)}s` : `${pct}%`;
    this.el.feverLbl.textContent = pct >= 100 ? `🔥 ${this.t('feverReady')}` : `🔥 ${this.t('fever')}`;
    this.el.feverBtn.disabled = pct < 100 || r.feverTimer > 0;
    this.el.feverBtn.classList.toggle('ready', pct >= 100 && r.feverTimer <= 0);

    // Early wave call button
    const showEarly = !r.waveActive && !r.ended && !r.pendingCards && r.wave < r.maxWaves;
    this.el.earlyBtn.classList.toggle('hidden', !showEarly);

    // Active synergy chips
    if (r.activeSynergies.length) {
      const lang = m.lang;
      this.el.synChips.innerHTML = r.activeSynergies
        .map((s) => `<span class="syn-chip" style="background:${s.color};">${lang === 'ko' ? s.ko : s.en}</span>`)
        .join('');
    } else {
      this.el.synChips.innerHTML = `<span class="syn-empty">✨ ${this.t('synEmptyHint')}</span>`;
    }
  }

  showToast(msg, ms = 1800) {
    this.el.toast.textContent = msg;
    this.el.toast.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.el.toast.classList.add('hidden'), ms);
  }

  openModal(name) {
    this.activeModal = name;
    this.el.modalBackdrop.classList.remove('hidden');
    this.el.modalClose.classList.toggle('hidden', name === 'cards');
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
    this._renderModal(name);
  }

  closeModal() {
    this.activeModal = null;
    this.el.modalBackdrop.classList.add('hidden');
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === 'battle'));
  }

  _renderModal(name) {
    const body = this.el.modalBody;
    body.innerHTML = '';
    if (name === 'cards') this._buildCardsModal(body);
    else if (name === 'result') this._buildResultModal(body);
    else if (name === 'deck') this._buildDeckModal(body);
    else if (name === 'perks') this._buildPerksModal(body);
    else if (name === 'branches') this._buildBranchesModal(body);
    else if (name === 'offline') this._buildOfflineModal(body);
    else if (name === 'settings') this._buildSettingsModal(body);
    else if (name === 'help') this._buildHelpModal(body);
  }

  // Gacha grade reveal popup: portrait + name + big grade badge + role line
  _showSummonFlash(p) {
    const el = this.el.summonFlash;
    if (!el || !p) return;
    const def = RABBIT_MAP[p.key];
    if (!def) return;
    const lang = this.engine.meta.lang || 'ko';
    const g = GRADES[p.grade] || GRADES.common;
    const name = lang === 'ko' ? def.ko : def.en;
    const gradeName = this.t('grade_' + p.grade);
    const stars = '★'.repeat(g.stars || 1);
    const role = this.t('role_' + def.cls);
    const tierName = lang === 'ko' ? (TIERS[p.tier]?.ko || '') : (TIERS[p.tier]?.en || '');
    const tierChip = `T${p.tier}${tierName && tierName !== `T${p.tier}` ? ` ${tierName}` : ''}`;
    const head = p.lucky ? this.t('luckyReveal') : p.fromCard ? this.t('cardGiftReveal') : this.t('summonReveal');

    let confetti = '';
    if (p.grade === 'legend' || p.grade === 'epic') {
      const n = p.grade === 'legend' ? 16 : 8;
      const cols = p.grade === 'legend' ? ['#F59E0B', '#FCD34D', '#FDE68A', '#FB923C'] : ['#A855F7', '#C084FC', '#E9D5FF', '#7C3AED'];
      let pieces = '';
      for (let i = 0; i < n; i++) {
        const left = 6 + Math.random() * 88;
        const dur = 0.7 + Math.random() * 0.55;
        const delay = Math.random() * 0.16;
        pieces += `<i class="sg-confetti" style="left:${left.toFixed(1)}%;background:${cols[i % cols.length]};animation-duration:${dur.toFixed(2)}s;animation-delay:${delay.toFixed(2)}s;transform:rotate(${Math.round(Math.random() * 160)}deg)"></i>`;
      }
      confetti = `<div class="sg-confetti-layer">${pieces}</div>`;
    }

    clearTimeout(this.summonFlashTimer);
    clearTimeout(this.summonFlashFadeTimer);
    el.className = `summon-flash grade-${p.grade}`;
    el.innerHTML = `
      <div class="sg-rays"></div>
      ${confetti}
      <div class="sg-card g-${p.grade}">
        <div class="sg-head">${head}</div>
        <div class="sg-body">
          <div class="sg-portrait">
            <span class="sg-halo"></span>
            <img src="${rabbitImgUrl(p.key)}" alt="${name}" draggable="false" />
          </div>
          <div class="sg-info">
            <div class="sg-badge">${stars} ${gradeName}</div>
            <div class="sg-name">${name}</div>
            <div class="sg-role">${role}</div>
            <div class="sg-tier">${tierChip}</div>
          </div>
        </div>
      </div>`;
    this._flashActive = true;

    // Grade-scaled stinger + haptic (Lucky Roll already plays its own jackpot sound)
    if (!p.lucky) this.sfx.gradeReveal(p.grade);

    const holdMs = p.grade === 'legend' ? 1400 : p.grade === 'epic' ? 1350 : p.grade === 'rare' ? 1250 : 1150;
    this.summonFlashTimer = setTimeout(() => this._hideSummonFlash(false), holdMs);
  }

  _hideSummonFlash(instant = false) {
    const el = this.el.summonFlash;
    if (!el || !this._flashActive) return;
    this._flashActive = false;
    clearTimeout(this.summonFlashTimer);
    clearTimeout(this.summonFlashFadeTimer);
    if (instant) {
      el.classList.add('hidden');
      el.classList.remove('fade');
      return;
    }
    el.classList.add('fade');
    this.summonFlashFadeTimer = setTimeout(() => {
      el.classList.add('hidden');
      el.classList.remove('fade');
    }, 260);
  }

  _buildCardsModal(body) {
    this.el.modalTitle.textContent = `🃏 ${this.t('cardTitle')}`;
    const cards = this.engine.run.pendingCards || [];
    const lang = this.engine.meta.lang;
    const grid = document.createElement('div');
    grid.className = 'pick-cards-grid';
    cards.forEach((c) => {
      const btn = document.createElement('button');
      btn.className = 'pick-card';
      btn.innerHTML = `
        <span class="pick-card-ico">${c.icon}</span>
        <span class="pick-card-title">${lang === 'ko' ? c.ko : c.en}</span>
        <span class="pick-card-desc">${lang === 'ko' ? c.descKo : c.descEn}</span>
      `;
      btn.addEventListener('click', () => this.engine.chooseCard(c.id));
      grid.appendChild(btn);
    });
    body.appendChild(grid);
  }

  // Enhancement #5: Result Modal with Damage MVP Bar Chart + Revive Hook
  _buildResultModal(body) {
    const r = this.engine.run;
    const lang = this.engine.meta.lang;
    const isWin = r.ended === 'win';
    this.el.modalTitle.textContent = isWin ? this.t('winTitle') : this.t('loseTitle');

    const entries = Object.entries(r.dmgByKey).sort((a, b) => b[1] - a[1]).slice(0, 4);
    const totalDmg = entries.reduce((s, [, v]) => s + v, 0) || 1;

    const nextModeId = Math.min(DIFFICULTIES.length - 1, (r.modeId || 0) + 1);
    const hasNextMode = isWin && nextModeId > (r.modeId || 0);
    const nextDiff = DIFFICULTIES[nextModeId];

    body.innerHTML = `
      <div class="card-row" style="justify-content:space-around; text-align:center;">
        <div><div class="card-sub">WAVE</div><div class="card-title">${r.endless ? `∞ ${r.wave}` : `${r.wave}/${r.maxWaves}`}</div></div>
        <div><div class="card-sub">⭐ SCORE</div><div class="card-title">${formatNum(r.score || 0)}</div></div>
        <div><div class="card-sub">🪙</div><div class="card-title">+${formatNum(r.coinsEarned)}</div></div>
        <div><div class="card-sub">🌱</div><div class="card-title">+${formatNum(r.seedsEarned)}</div></div>
      </div>
      <div style="font-size:12px; font-weight:900; margin-top:4px;">🏆 ${this.t('mvpTitle')}</div>
      <div style="display:flex; flex-direction:column; gap:6px;">
        ${entries
          .map(([k, dmg]) => {
            const def = RABBIT_MAP[k];
            const pct = Math.round((dmg / totalDmg) * 100);
            return `
              <div class="mvp-row">
                <img src="${rabbitImgUrl(k)}" style="width:28px;height:28px;object-fit:contain;" />
                <span style="font-size:11px;font-weight:800;width:76px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${def ? (lang === 'ko' ? def.ko : def.en) : k}</span>
                <div class="mvp-bar-wrap"><div class="mvp-bar-fill" style="width:${pct}%"></div></div>
                <span style="font-size:11px;font-weight:900;width:34px;text-align:right;">${pct}%</span>
              </div>`;
          })
          .join('')}
      </div>
      <div style="display:flex; flex-wrap:wrap; gap:7px; margin-top:8px;">
        ${isWin ? `<button id="btn-endless" class="action-btn pink" style="flex:1 1 100%;padding:10px;">${this.t('endlessBtn')}</button>` : ''}
        ${hasNextMode ? `<button id="btn-next-mode" class="action-btn gold" style="flex:1;padding:10px;">${nextDiff.badge} ${this.t('nextModeBtn')}</button>` : ''}
        ${!isWin && !r.revivedOnce ? `<button id="btn-revive" class="action-btn pink" style="flex:1;padding:10px;">${this.t('reviveBtn')}</button>` : ''}
        <button id="btn-retry" class="action-btn" style="flex:1;padding:10px;">${this.t('retryBtn')}</button>
      </div>
    `;

    const endBtn = body.querySelector('#btn-endless');
    if (endBtn) endBtn.addEventListener('click', () => this.engine.continueEndless());
    const nextBtn = body.querySelector('#btn-next-mode');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        this.closeModal();
        this.engine.resetRun(r.branchId, nextModeId);
        this.engine.startPlay();
      });
    }
    const rev = body.querySelector('#btn-revive');
    if (rev) rev.addEventListener('click', () => this.engine.reviveRun());
    body.querySelector('#btn-retry').addEventListener('click', () => {
      this.closeModal();
      this.engine.resetRun(this.engine.meta.branch, this.engine.meta.mode || 0);
      this.engine.startPlay();
    });
  }

  _buildDeckModal(body) {
    const m = this.engine.meta;
    const lang = m.lang;
    this.el.modalTitle.textContent = `📖 ${this.t('navDeck')} (${m.unlockedRabbits.length}/51)`;

    const hint = document.createElement('div');
    hint.className = 'card-sub';
    hint.style.fontWeight = '800';
    hint.textContent = `${this.t('deckHint')} · Deck ${m.deck.length}/6`;
    body.appendChild(hint);

    const grid = document.createElement('div');
    grid.className = 'deck-grid';

    RABBITS.forEach((rb) => {
      const unlocked = m.unlockedRabbits.includes(rb.key);
      const inDeck = m.deck.includes(rb.key);
      const lv = m.rabbitLv[rb.key] || 1;
      const upCost = this.engine.getRabbitUpgradeCost(rb.key);
      const unlockCost = GRADES[rb.grade]?.unlockSeeds || 80;

      const cell = document.createElement('div');
      cell.className = `deck-cell ${inDeck ? 'in-deck' : ''} ${unlocked ? '' : 'locked'}`;
      cell.innerHTML = `
        <img src="${rabbitImgUrl(rb.key)}" alt="" loading="lazy" />
        <div class="grade-mini g-${rb.grade}">${'★'.repeat(GRADES[rb.grade]?.stars || 1)} ${this.t('grade_' + rb.grade)}</div>
        <div style="font-size:10.5px;font-weight:900;">${lang === 'ko' ? rb.ko : rb.en}</div>
        <div style="font-size:9px;color:${CLASSES[rb.cls].color};font-weight:800;">${lang === 'ko' ? CLASSES[rb.cls].ko : CLASSES[rb.cls].en} · Lv.${lv}</div>
        <div style="display:flex;gap:3px;width:100%;justify-content:center;margin-top:2px;">
          ${
            unlocked
              ? `<button class="action-btn ${inDeck ? 'pink' : 'gold'}" data-act="deck" style="padding:3px 6px;font-size:9.5px;">${inDeck ? 'ON' : 'OFF'}</button>
                 <button class="action-btn" data-act="up" ${m.coins >= upCost ? '' : 'disabled'} style="padding:3px 6px;font-size:9.5px;">🪙${formatNum(upCost)}</button>`
              : `<button class="action-btn gold" data-act="unlock" ${m.seeds >= unlockCost ? '' : 'disabled'} style="padding:3px 8px;font-size:9.5px;">🌱${unlockCost}</button>`
          }
        </div>
      `;

      cell.querySelectorAll('button').forEach((b) => {
        b.addEventListener('click', () => {
          if (b.dataset.act === 'deck') this.engine.toggleDeckRabbit(rb.key);
          else if (b.dataset.act === 'up') this.engine.upgradeRabbit(rb.key);
          else if (b.dataset.act === 'unlock') this.engine.unlockRabbit(rb.key);
        });
      });
      grid.appendChild(cell);
    });
    body.appendChild(grid);
  }

  _buildPerksModal(body) {
    const m = this.engine.meta;
    const lang = m.lang;
    this.el.modalTitle.textContent = `✨ ${this.t('perksTitle')}`;
    PERKS.forEach((p) => {
      const lv = m.perks[p.id] || 0;
      const isMax = lv >= p.max;
      const cost = Math.floor(p.cost * Math.pow(1.45, lv));
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div class="card-row-left">
          <img src="${p.prop}" class="card-avatar" alt="" />
          <div>
            <div class="card-title">${lang === 'ko' ? p.ko : p.en} <span style="color:#E09F1F;">Lv.${lv}/${p.max}</span></div>
            <div class="card-sub">${lang === 'ko' ? p.descKo : p.descEn}</div>
          </div>
        </div>
        <button class="action-btn" ${!isMax && m.coins >= cost ? '' : 'disabled'}>${isMax ? 'MAX' : `🪙${formatNum(cost)}`}</button>
      `;
      row.querySelector('button').addEventListener('click', () => this.engine.upgradePerk(p.id));
      body.appendChild(row);
    });
  }

  _buildBranchesModal(body) {
    const m = this.engine.meta;
    const lang = m.lang;
    const selMode = this.selectedModeTab ?? (m.mode || 0);
    const diff = DIFFICULTIES[selMode] || DIFFICULTIES[0];
    this.el.modalTitle.textContent = `🗺️ ${this.t('branchesTitle')}`;

    const hint = document.createElement('div');
    hint.className = 'card-sub';
    hint.style.fontWeight = '800';
    hint.textContent = this.t('modeHint');
    body.appendChild(hint);

    // 6-Mode Selector Bar (Normal / Hard / Night / Hell / Rainbow / Master)
    const modeBar = document.createElement('div');
    modeBar.className = 'mode-bar';
    DIFFICULTIES.forEach((d) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mode-pill ${selMode === d.id ? 'active' : ''}`;
      btn.innerHTML = `<span>${d.badge} ${this.t('mode_' + d.key)}</span><small>🪙×${d.rewardMult}</small>`;
      btn.addEventListener('click', () => {
        this.selectedModeTab = d.id;
        this.sfx.tap();
        this._renderModal('branches');
      });
      modeBar.appendChild(btn);
    });
    body.appendChild(modeBar);

    BRANCHES.forEach((b) => {
      const bm = m.branches[b.id];
      const modeUnlocked = bm.unlocked && (bm.maxMode || 0) >= selMode;
      const isCur = m.branch === b.id && (m.mode || 0) === selMode;
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div class="card-row-left">
          <img src="${b.bg}" style="width:48px;height:48px;border-radius:10px;object-fit:cover;" alt="" />
          <div>
            <div class="card-title">${diff.badge} ${lang === 'ko' ? b.ko : b.en}</div>
            <div class="card-sub">W ${bm.clearedWaves}/30${bm.bestEndless ? ` · ∞${bm.bestEndless}` : ''} · HP ×${b.hpMult * diff.hpMult} · 🪙×${diff.rewardMult}</div>
          </div>
        </div>
        <button class="action-btn ${isCur ? '' : 'gold'}" ${!modeUnlocked || isCur ? 'disabled' : ''}>
          ${isCur ? this.t('current') : modeUnlocked ? this.t('select') : '🔒'}
        </button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        if (!modeUnlocked || isCur) return;
        this.closeModal();
        this.engine.resetRun(b.id, selMode);
        this.engine.startPlay();
      });
      body.appendChild(row);
    });
  }

  _buildOfflineModal(body) {
    const off = this.engine.pendingOffline;
    if (!off) return;
    this.el.modalTitle.textContent = this.t('offlineTitle');
    body.innerHTML = `
      <div style="text-align:center; padding:8px;">
        <img src="assets/fruit/watermelon.png" style="width:68px;height:68px;" />
        <p style="font-size:12.5px;font-weight:700;margin:6px 0;">${this.t('offlineDesc')}</p>
        <div style="font-size:24px;font-weight:900;color:#D9820B;margin-bottom:12px;">🪙 +${formatNum(off.coins)}</div>
        <div style="display:flex;gap:8px;justify-content:center;">
          <button id="btn-off-1" class="action-btn">${this.t('claim')}</button>
          <button id="btn-off-2" class="action-btn pink">${this.t('claim2x')}</button>
        </div>
      </div>
    `;
    body.querySelector('#btn-off-1').addEventListener('click', () => this.engine.claimOffline(false));
    body.querySelector('#btn-off-2').addEventListener('click', () => this.engine.claimOffline(true));
  }

  _buildSettingsModal(body) {
    const m = this.engine.meta;
    this.el.modalTitle.textContent = `⚙️ ${this.t('settingsTitle')}`;
    body.innerHTML = `
      <div style="font-size:12px;font-weight:900;color:#8A6A52;">${this.t('language')}</div>
      <div class="lang-grid">
        ${SUPPORTED_LANGS.map((l) => `<button class="lang-pill ${m.lang === l.code ? 'active' : ''}" data-lang="${l.code}">${l.label}</button>`).join('')}
      </div>
      <div class="card-row"><div class="card-title">${this.t('sound')}</div><button id="s-sfx" class="action-btn">${m.sound ? 'ON 🔊' : 'OFF 🔇'}</button></div>
      <div class="card-row"><div class="card-title">${this.t('bgm')}</div><button id="s-bgm" class="action-btn">${m.bgm ? 'ON 🎵' : 'OFF 🔇'}</button></div>
      <div class="card-row"><div class="card-title">${this.t('haptics')}</div><button id="s-vib" class="action-btn">${m.vibrate ? 'ON 📳' : 'OFF 🔕'}</button></div>
      <div class="card-row"><div class="card-title">${this.t('resetSave')}</div><button id="s-rst" class="action-btn pink">${this.t('resetSave')}</button></div>
    `;
    body.querySelectorAll('.lang-pill').forEach((b) => {
      b.addEventListener('click', () => {
        m.lang = b.dataset.lang;
        m.langUserChosen = true;
        this.engine.save();
        this._applyI18n();
        this._renderLogin();
        this._renderModal('settings');
      });
    });
    body.querySelector('#s-sfx').addEventListener('click', () => { m.sound = !m.sound; this.sfx.enabled = m.sound; this.engine.save(); this._renderModal('settings'); });
    body.querySelector('#s-bgm').addEventListener('click', () => { m.bgm = !m.bgm; this.sfx.setBgm(m.bgm); this.engine.save(); this._renderModal('settings'); });
    body.querySelector('#s-vib').addEventListener('click', () => { m.vibrate = !m.vibrate; this.sfx.hapticsEnabled = m.vibrate; this.engine.save(); this._renderModal('settings'); });
    body.querySelector('#s-rst').addEventListener('click', () => { if (confirm(this.t('resetConfirm'))) this.engine.resetSave(); });
  }

  _buildHelpModal(body) {
    this.el.modalTitle.textContent = `❓ ${this.t('helpTitle')}`;
    const steps = this.t('helpSteps') || [];
    body.innerHTML = steps
      .map(
        ([title, desc]) => `
        <div class="card-row" style="flex-direction:column; align-items:flex-start; gap:3px;">
          <div class="card-title">${title}</div>
          <div class="card-sub" style="line-height:1.4;">${desc}</div>
        </div>`
      )
      .join('');
  }
}
