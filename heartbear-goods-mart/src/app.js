import { createTranslator } from './i18n.js';
import { sound } from './audio.js';
import { PHOTO_STICKERS } from './data.js';
import { HeartbearGoodsMartGame } from './game.js?v=20270102v4';
import { HeartbearPhotoZone } from './photozone.js';

const SAVE_KEY = 'heartbear_goods_mart_v1';

function detectDeviceLang() {
  try {
    const langs = navigator.languages?.length ? navigator.languages : [navigator.language || 'en'];
    for (const raw of langs) {
      const c = String(raw || '').toLowerCase();
      if (c.startsWith('ko')) return 'ko';
      if (c.startsWith('zh')) return 'zh';
      if (c.startsWith('ja')) return 'ja';
      if (c.startsWith('vi')) return 'vi';
      if (c.startsWith('en')) return 'en';
    }
  } catch {}
  return 'en';
}

function defaultState() {
  return {
    lang: detectDeviceLang(),
    branch: 1,
    coins: 25,
    score: 0,
    branchStickers: 0,
    speedLv: 1,
    staffLv: 1,
    valueLv: 1,
    unlocks: {},
    padPaid: {}
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw) };
  } catch {
    return defaultState();
  }
}

function fmt(n) {
  if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
  if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
  return String(Math.floor(n));
}

class GoodsMartApp {
  constructor() {
    this.state = loadState();
    this.t = createTranslator(() => this.state.lang);
    this.toastTimer = null;

    this.el = {
      coins: document.getElementById('hud-coins'),
      branch: document.getElementById('hud-branch'),
      score: document.getElementById('hud-score'),
      feverFill: document.getElementById('fever-fill'),
      feverText: document.getElementById('fever-text'),
      btnSpeed: document.getElementById('btn-upg-speed'),
      btnStaff: document.getElementById('btn-upg-staff'),
      btnValue: document.getElementById('btn-upg-value'),
      modalOverlay: document.getElementById('modal-overlay'),
      modalContent: document.getElementById('modal-content'),
      toast: document.getElementById('toast')
    };

    this.photoZone = new HeartbearPhotoZone({
      getState: () => this.state,
      onToast: (m) => this.showToast(m),
      t: this.t
    });

    this.game = new HeartbearGoodsMartGame({
      canvas: document.getElementById('mart-canvas'),
      getState: () => this.state,
      onCoinsChange: (delta) => this.handleCoinsChange(delta),
      onScoreAdd: (pts) => this.handleScoreAdd(pts),
      onFeverUpdate: (gauge, timer) => this.updateFeverBar(gauge, timer),
      onBranchClear: (branch) => this.handleBranchClear(branch),
      onSave: () => this.saveState(),
      onToast: (m) => this.showToast(m),
      t: this.t
    });

    this.bindEvents();
    this.updateLabels();
    this.updateHud();
  }

  saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch {}
  }

  showToast(msg) {
    this.el.toast.textContent = msg;
    this.el.toast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.el.toast.classList.remove('show'), 2300);
  }

  handleCoinsChange(delta) {
    this.state.coins = Math.max(0, this.state.coins + delta);
    this.updateHud();
    if (delta > 0) this.saveState();
  }

  handleScoreAdd(pts) {
    const prevPz = this.photoZone.getUnlockedCount();
    this.state.score = (this.state.score || 0) + pts;
    const nextPz = this.photoZone.getUnlockedCount();
    if (nextPz > prevPz) {
      sound.playUnlock();
      this.showToast(this.t('pzUnlockToast', { n: nextPz, total: PHOTO_STICKERS.length }));
    }
    this.updateHud();
  }

  updateFeverBar(gauge, timer) {
    if (timer > 0) {
      const pct = Math.min(100, (timer / 15) * 100);
      this.el.feverFill.style.width = `${pct}%`;
      this.el.feverFill.classList.add('active');
      this.el.feverText.textContent = `${this.t('feverReady')} ${Math.ceil(timer)}s`;
    } else {
      this.el.feverFill.style.width = `${Math.min(100, gauge)}%`;
      this.el.feverFill.classList.remove('active');
      this.el.feverText.textContent = this.t('feverBar');
    }
  }

  handleBranchClear(branchNum) {
    const bonus = 120 + branchNum * 60;
    this.state.coins += bonus;
    const prevUnlocked = this.photoZone.getUnlockedCount();
    this.state.branchStickers = (this.state.branchStickers || 0) + 1;
    const nowUnlocked = this.photoZone.getUnlockedCount();
    const giftIdx = prevUnlocked < PHOTO_STICKERS.length
      ? Math.min(PHOTO_STICKERS.length - 1, nowUnlocked - 1)
      : (branchNum % PHOTO_STICKERS.length);
    const giftSticker = PHOTO_STICKERS[giftIdx];

    this.state.branch = branchNum + 1;
    this.state.unlocks = {};
    this.state.padPaid = {};
    this.saveState();
    this.updateHud();

    const names = this.t('branchNames');
    const nextName = Array.isArray(names) ? names[(this.state.branch - 1) % names.length] : '';

    this.openModal(`
      <h3>${this.t('branchClear', { n: branchNum })}</h3>
      <div class="clear-bonus">🪙 +${bonus}</div>
      <div class="sticker-gift-box">
        <div class="sticker-gift-title">${this.t('stickerGiftTitle')}</div>
        <img src="${giftSticker.file}" class="sticker-gift-img" alt="${giftSticker.label}" />
        <div class="sticker-gift-meta">📸 ${nowUnlocked} / ${PHOTO_STICKERS.length}</div>
      </div>
      ${nextName ? `<p class="next-branch-name">${nextName}</p>` : ''}
      <button type="button" class="btn-primary big" id="m-next-branch">${this.t('nextBranchBtn')}</button>
    `);

    document.getElementById('m-next-branch').addEventListener('click', () => {
      this.closeModal();
      this.game.initBranch(this.state.branch);
    });
  }

  getCost(type) {
    if (type === 'speed') return Math.round(30 * Math.pow(1.45, this.state.speedLv - 1));
    if (type === 'staff') return Math.round(40 * Math.pow(1.48, this.state.staffLv - 1));
    return Math.round(45 * Math.pow(1.50, this.state.valueLv - 1));
  }

  buyUpgrade(type) {
    const cost = this.getCost(type);
    if (this.state.coins < cost) {
      sound.playOops();
      this.showToast(this.t('notEnoughCoins'));
      return;
    }
    this.state.coins -= cost;
    if (type === 'speed') this.state.speedLv++;
    else if (type === 'staff') this.state.staffLv++;
    else this.state.valueLv++;
    sound.playUnlock();
    this.saveState();
    this.updateHud();
  }

  bindEvents() {
    const titleScreen = document.getElementById('title-screen');
    document.getElementById('btn-title-start')?.addEventListener('click', () => {
      sound.playUnlock();
      titleScreen?.classList.add('hide');
      setTimeout(() => titleScreen?.classList.add('hidden'), 260);
      this.game.initBranch(this.state.branch);
    });

    document.getElementById('btn-top-reset')?.addEventListener('click', () => {
      sound.playPop();
      this.game.initBranch(this.state.branch);
    });

    document.getElementById('btn-photo')?.addEventListener('click', () => {
      this.game.pause();
      this.photoZone.open();
    });

    document.getElementById('close-photo-btn')?.addEventListener('click', () => {
      this.game.resume();
    });

    document.getElementById('btn-settings')?.addEventListener('click', () => {
      sound.playPop();
      this.game.pause();
      this.openSettings();
    });

    this.el.btnSpeed.addEventListener('click', () => this.buyUpgrade('speed'));
    this.el.btnStaff.addEventListener('click', () => this.buyUpgrade('staff'));
    this.el.btnValue.addEventListener('click', () => this.buyUpgrade('value'));

    this.el.modalOverlay.addEventListener('click', (e) => {
      if (e.target === this.el.modalOverlay) {
        this.closeModal();
        this.game.resume();
      }
    });
  }

  updateHud() {
    this.el.coins.textContent = fmt(this.state.coins);
    this.el.branch.textContent = this.t('branchLbl', { n: this.state.branch });
    this.el.score.textContent = fmt(this.state.score || 0);

    document.getElementById('lbl-upg-speed').textContent = `Lv.${this.state.speedLv}`;
    document.getElementById('cost-upg-speed').textContent = `🪙${fmt(this.getCost('speed'))}`;
    document.getElementById('lbl-upg-staff').textContent = `Lv.${this.state.staffLv}`;
    document.getElementById('cost-upg-staff').textContent = `🪙${fmt(this.getCost('staff'))}`;
    document.getElementById('lbl-upg-value').textContent = `Lv.${this.state.valueLv}`;
    document.getElementById('cost-upg-value').textContent = `🪙${fmt(this.getCost('value'))}`;
  }

  updateLabels() {
    document.title = this.t('appTitle');
    const sub = document.getElementById('title-sub-text');
    if (sub) sub.textContent = this.t('appTitle');
    const startBtn = document.getElementById('btn-title-start');
    if (startBtn) startBtn.textContent = this.t('startBtn');
    const hint = document.getElementById('drag-hint');
    if (hint) hint.textContent = this.t('dragHint');
    const pzTitle = document.querySelector('#photo-zone-screen .pz-title-wrap h2');
    if (pzTitle) pzTitle.textContent = this.t('pzTitle');
    const saveBtn = document.getElementById('save-photo-btn');
    if (saveBtn) saveBtn.textContent = this.t('pzSave');
    const retakeBtn = document.getElementById('retake-photo-btn');
    if (retakeBtn) retakeBtn.textContent = this.t('pzRetake');
  }

  openModal(html) {
    this.el.modalContent.innerHTML = html;
    this.el.modalOverlay.classList.add('open');
  }

  closeModal() {
    this.el.modalOverlay.classList.remove('open');
  }

  openSettings() {
    const langs = [
      { c: 'ko', l: '🇰🇷 한국어' },
      { c: 'zh', l: '🇨🇳 中文' },
      { c: 'en', l: '🇺🇸 English' },
      { c: 'ja', l: '🇯🇵 日本語' },
      { c: 'vi', l: '🇻🇳 Tiếng Việt' }
    ];
    this.openModal(`
      <h3>${this.t('settingsTitle')}</h3>
      <div class="set-row">
        <span>${this.t('langLabel')}</span>
        <div class="lang-grid">
          ${langs.map((x) => `<button type="button" class="lang-chip ${this.state.lang === x.c ? 'active' : ''}" data-lang="${x.c}">${x.l}</button>`).join('')}
        </div>
      </div>
      <div class="set-row">
        <span>${this.t('soundLabel')}</span>
        <button type="button" class="btn-soft" id="m-sound">${sound.muted ? 'OFF' : 'ON'}</button>
      </div>
      <div class="set-row">
        <span>${this.t('vibeLabel')}</span>
        <button type="button" class="btn-soft" id="m-vibe">${sound.vibe ? 'ON' : 'OFF'}</button>
      </div>
      <div class="set-row">
        <span>${this.t('photoStickerLabel')}</span>
        <strong>${this.photoZone.getUnlockedCount()} / ${PHOTO_STICKERS.length}</strong>
      </div>
      <div class="set-actions">
        <button type="button" class="btn-ghost" id="m-reset">${this.t('resetAllBtn')}</button>
        <button type="button" class="btn-primary" id="m-close">${this.t('closeBtn')}</button>
      </div>
    `);

    this.el.modalContent.querySelectorAll('.lang-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.lang = btn.dataset.lang;
        this.saveState();
        this.updateLabels();
        this.updateHud();
        this.openSettings();
      });
    });

    document.getElementById('m-sound').addEventListener('click', (e) => {
      e.target.textContent = sound.toggleMute() ? 'ON' : 'OFF';
    });
    document.getElementById('m-vibe').addEventListener('click', (e) => {
      e.target.textContent = sound.toggleVibe() ? 'ON' : 'OFF';
    });
    document.getElementById('m-reset').addEventListener('click', () => {
      if (!confirm(this.t('resetConfirm'))) return;
      const lang = this.state.lang;
      this.state = { ...defaultState(), lang };
      this.saveState();
      this.updateHud();
      this.closeModal();
      this.game.initBranch(1);
    });
    document.getElementById('m-close').addEventListener('click', () => {
      this.closeModal();
      this.game.resume();
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new GoodsMartApp();
});
