import { createTranslator } from './i18n.js?v=20270102v13';
import { sound } from './audio.js?v=20270102v9';
import { PHOTO_STICKERS } from './data.js?v=20261229v7';
import { BridgeEcoGame } from './game.js?v=20270102v19';
import { NoblipsPhotoZone } from './photozone.js?v=20270102v2';

const SAVE_KEY = 'noblips_bridge_run_v1';
const AUTO_UNLOCK_SCORE = 500;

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
    stage: 1,
    coins: 40,
    score: 0,
    stageStickers: 0,
    weaponLv: 1,
    barrelLv: 1,
    noblopyLv: 1,
    autoUnlocked: false,
    autoMode: false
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

class BridgeRunApp {
  constructor() {
    this.state = loadState();
    this.t = createTranslator(() => this.state.lang);
    this.toastTimer = null;

    this.el = {
      coins: document.getElementById('hud-coins'),
      stage: document.getElementById('hud-stage'),
      score: document.getElementById('hud-score'),
      btnAuto: document.getElementById('btn-auto'),
      btnWeapon: document.getElementById('btn-upg-weapon'),
      btnBarrel: document.getElementById('btn-upg-barrel'),
      btnNoblopy: document.getElementById('btn-upg-noblopy'),
      spBtns: {
        barrel: document.getElementById('btn-sp-barrel'),
        bubble: document.getElementById('btn-sp-bubble'),
        bamboo: document.getElementById('btn-sp-bamboo')
      },
      spBadges: {
        barrel: document.getElementById('badge-sp-barrel'),
        bubble: document.getElementById('badge-sp-bubble'),
        bamboo: document.getElementById('badge-sp-bamboo')
      },
      spRings: {
        barrel: document.getElementById('ring-sp-barrel'),
        bubble: document.getElementById('ring-sp-bubble'),
        bamboo: document.getElementById('ring-sp-bamboo')
      },
      modalOverlay: document.getElementById('modal-overlay'),
      modalContent: document.getElementById('modal-content'),
      toast: document.getElementById('toast')
    };

    this.photoZone = new NoblipsPhotoZone({
      getState: () => this.state,
      onToast: (m) => this.showToast(m),
      t: this.t
    });

    this.game = new BridgeEcoGame({
      canvas: document.getElementById('bridge-canvas'),
      getState: () => this.state,
      onReward: (coins, pts) => this.handleReward(coins, pts),
      onStageClear: (stage) => this.handleStageClear(stage),
      onGameOver: () => this.handleGameOver(),
      onArsenalHud: (arsenal) => this.updateArsenalHud(arsenal),
      onToast: (m) => this.showToast(m),
      t: this.t
    });

    this.bindEvents();
    this.updateLabels();
    this.updateHud();
    this.updateArsenalHud({
      barrel: { count: 3, max: 9, frac: 0 },
      bubble: { count: 2, max: 9, frac: 0 },
      bamboo: { count: 2, max: 9, frac: 0 }
    });
  }

  updateArsenalHud(arsenal) {
    const circ = 163.36;
    for (const key of ['barrel', 'bubble', 'bamboo']) {
      const info = arsenal[key];
      const btn = this.el.spBtns[key];
      const badge = this.el.spBadges[key];
      const ring = this.el.spRings[key];
      if (!btn || !info) continue;
      if (badge) badge.textContent = String(info.count);
      btn.classList.toggle('ready', info.count > 0);
      btn.classList.toggle('empty', info.count <= 0);
      if (ring) {
        const frac = info.count >= info.max ? 1 : Math.max(0, Math.min(1, info.frac || 0));
        ring.style.strokeDashoffset = (circ * (1 - frac)).toFixed(2);
      }
    }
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

  handleReward(coins, pts) {
    this.state.coins = Math.max(0, this.state.coins + coins);
    const prevPz = this.photoZone.getUnlockedCount();
    this.state.score = Math.max(0, (this.state.score || 0) + pts);
    const nextPz = this.photoZone.getUnlockedCount();

    if (!this.state.autoUnlocked && this.state.score >= AUTO_UNLOCK_SCORE) {
      this.state.autoUnlocked = true;
      this.state.autoMode = true;
      sound.playFever();
      this.showToast(this.t('autoUnlocked'));
    } else if (nextPz > prevPz) {
      sound.playMerge();
      this.showToast(this.t('pzUnlockToast', { n: nextPz, total: PHOTO_STICKERS.length }));
    }
    this.updateHud();
  }

  handleStageClear(stageNum) {
    const bonus = 80 + stageNum * 35;
    this.state.coins += bonus;
    this.state.stage = stageNum + 1;
    // Gift 1 Noblips Photo Zone sticker on every stage clear!
    const prevUnlocked = this.photoZone.getUnlockedCount();
    this.state.stageStickers = (this.state.stageStickers || 0) + 1;
    const nowUnlocked = this.photoZone.getUnlockedCount();
    const giftIdx = prevUnlocked < PHOTO_STICKERS.length
      ? Math.min(PHOTO_STICKERS.length - 1, nowUnlocked - 1)
      : (stageNum % PHOTO_STICKERS.length);
    const giftSticker = PHOTO_STICKERS[giftIdx];
    const giftTitles = {
      ko: '🎁 노블립스 스티커 1장 선물!',
      zh: '🎁 赠送1张诺布利普斯贴纸!',
      en: '🎁 1 Noblips Sticker Gift!',
      ja: '🎁 ノブリップスステッカー1枚プレゼント!',
      vi: '🎁 Tặng 1 Sticker Noblips!'
    };
    const giftTitle = giftTitles[this.state.lang] || giftTitles.ko;

    this.saveState();
    this.updateHud();

    this.openModal(`
      <h3>${this.t('stageClear', { n: stageNum })}</h3>
      <div class="clear-bonus">🪙 +${bonus}</div>
      <div class="sticker-gift-box">
        <div class="sticker-gift-title">${giftTitle}</div>
        <img src="${giftSticker.file}" class="sticker-gift-img" alt="${giftSticker.label}" />
        <div class="sticker-gift-meta">📸 ${nowUnlocked} / ${PHOTO_STICKERS.length}</div>
      </div>
      <button type="button" class="btn-primary big" id="m-next-stage">${this.t('nextBtn')}</button>
    `);

    const goNext = () => {
      if (this._autoNextTimer) {
        clearTimeout(this._autoNextTimer);
        this._autoNextTimer = null;
      }
      this.closeModal();
      this.game.startStage(this.state.stage);
    };

    document.getElementById('m-next-stage').addEventListener('click', goNext);

    if (this.state.autoMode) {
      this._autoNextTimer = setTimeout(goNext, 2200);
    }
  }

  handleGameOver() {
    this.saveState();
    this.openModal(`
      <img src="./assets/chars/nb_shock.png" class="modal-mascot" alt="Retry" />
      <h3>${this.t('retryTitle')}</h3>
      <button type="button" class="btn-primary big" style="margin-top:12px" id="m-retry">${this.t('retryBtn')}</button>
    `);
    document.getElementById('m-retry').addEventListener('click', () => {
      this.closeModal();
      this.game.startStage(this.state.stage);
    });
  }

  getCost(type) {
    if (type === 'weapon') return Math.round(35 * Math.pow(1.45, this.state.weaponLv - 1));
    if (type === 'barrel') return Math.round(40 * Math.pow(1.45, this.state.barrelLv - 1));
    return Math.round(50 * Math.pow(1.5, this.state.noblopyLv - 1));
  }

  buyUpgrade(type) {
    const cost = this.getCost(type);
    if (this.state.coins < cost) {
      sound.playOops();
      this.showToast(this.t('notEnoughCoins'));
      return;
    }
    this.state.coins -= cost;
    if (type === 'weapon') this.state.weaponLv++;
    else if (type === 'barrel') this.state.barrelLv++;
    else this.state.noblopyLv++;
    sound.playMerge();
    this.saveState();
    this.updateHud();
  }

  bindEvents() {
    const titleScreen = document.getElementById('title-screen');
    document.getElementById('btn-title-start')?.addEventListener('click', () => {
      sound.playPerfectPop();
      titleScreen?.classList.add('hide');
      setTimeout(() => titleScreen?.classList.add('hidden'), 260);
      this.game.startStage(this.state.stage);
    });

    document.getElementById('btn-top-reset')?.addEventListener('click', () => {
      sound.playPop();
      this.game.startStage(this.state.stage);
    });

    document.getElementById('btn-photo')?.addEventListener('click', () => {
      this.game.pause();
      this.photoZone.open();
    });

    document.getElementById('close-photo-btn')?.addEventListener('click', () => {
      this.game.resume();
    });

    document.getElementById('btn-help')?.addEventListener('click', () => {
      sound.playPop();
      this.game.pause();
      this.openHelp();
    });

    document.getElementById('btn-settings')?.addEventListener('click', () => {
      sound.playPop();
      this.game.pause();
      this.openSettings();
    });

    this.el.btnAuto.addEventListener('click', () => {
      if (!this.state.autoUnlocked) {
        sound.playOops();
        this.showToast(this.t('autoLocked', { cur: this.state.score }));
        return;
      }
      this.state.autoMode = !this.state.autoMode;
      sound.playPop();
      this.saveState();
      this.updateHud();
    });

    this.el.btnWeapon.addEventListener('click', () => this.buyUpgrade('weapon'));
    this.el.btnBarrel.addEventListener('click', () => this.buyUpgrade('barrel'));
    this.el.btnNoblopy.addEventListener('click', () => this.buyUpgrade('noblopy'));

    for (const key of ['barrel', 'bubble', 'bamboo']) {
      this.el.spBtns[key]?.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        this.game.triggerSpecialWeapon(key);
      });
    }

    this.el.modalOverlay.addEventListener('click', (e) => {
      if (e.target === this.el.modalOverlay) {
        this.closeModal();
        this.game.resume();
      }
    });
  }

  updateHud() {
    this.el.coins.textContent = fmt(this.state.coins);
    this.el.stage.textContent = this.t('stageLbl', { n: this.state.stage });
    this.el.score.textContent = fmt(this.state.score || 0);

    if (!this.state.autoUnlocked) {
      this.el.btnAuto.textContent = this.t('autoLocked', { cur: Math.min(AUTO_UNLOCK_SCORE, this.state.score) });
      this.el.btnAuto.classList.remove('active');
    } else {
      this.el.btnAuto.textContent = this.state.autoMode ? this.t('autoOn') : this.t('autoOff');
      this.el.btnAuto.classList.toggle('active', this.state.autoMode);
    }

    const tierIdx = Math.min(3, Math.floor((this.state.weaponLv - 1) / 2));
    const wpImgs = [
      './assets/props/wp_tumbler.svg',
      './assets/props/wp_ecobag.svg',
      './assets/props/wp_bubble.svg',
      './assets/props/wp_bamboo.svg'
    ];
    const wpImgEl = document.getElementById('img-upg-weapon');
    if (wpImgEl && wpImgEl.getAttribute('src') !== wpImgs[tierIdx]) {
      wpImgEl.src = wpImgs[tierIdx];
    }

    document.getElementById('lbl-upg-weapon').textContent = `Lv.${this.state.weaponLv}`;
    document.getElementById('cost-upg-weapon').textContent = `🪙${fmt(this.getCost('weapon'))}`;
    document.getElementById('lbl-upg-barrel').textContent = `Lv.${this.state.barrelLv}`;
    document.getElementById('cost-upg-barrel').textContent = `🪙${fmt(this.getCost('barrel'))}`;
    document.getElementById('lbl-upg-noblopy').textContent = `Lv.${this.state.noblopyLv}`;
    document.getElementById('cost-upg-noblopy').textContent = `🪙${fmt(this.getCost('noblopy'))}`;
  }

  updateLabels() {
    document.title = this.t('appTitle');
    const tSub = document.getElementById('title-sub-text');
    if (tSub) tSub.textContent = this.t('appTitle');
    const tBtn = document.getElementById('btn-title-start');
    if (tBtn) tBtn.textContent = this.t('startBtn');
    const hint = document.getElementById('drag-hint');
    if (hint) hint.textContent = this.t('dragHint');
    this.updateHud();
  }

  openHelp() {
    this.openModal(`
      <img src="./assets/chars/nb_head_run.png" class="modal-mascot" alt="Noblips" />
      <h3>${this.t('helpTitle')}</h3>
      <div class="help-intro-box">${this.t('helpIntro')}</div>
      <div class="help-guide-list">
        <div class="help-guide-item">
          <span class="help-guide-ico">👆</span>
          <div class="help-guide-txt"><b>${this.t('help1T')}</b>${this.t('help1D')}</div>
        </div>
        <div class="help-guide-item">
          <span class="help-guide-ico">🛢️</span>
          <div class="help-guide-txt"><b>${this.t('help2T')}</b>${this.t('help2D')}</div>
        </div>
        <div class="help-guide-item">
          <span class="help-guide-ico">⚡</span>
          <div class="help-guide-txt"><b>${this.t('help3T')}</b>${this.t('help3D')}</div>
        </div>
        <div class="help-guide-item">
          <span class="help-guide-ico">⬆️</span>
          <div class="help-guide-txt"><b>${this.t('help4T')}</b>${this.t('help4D')}</div>
        </div>
        <div class="help-guide-item">
          <span class="help-guide-ico">📸</span>
          <div class="help-guide-txt"><b>${this.t('help5T')}</b>${this.t('help5D')}</div>
        </div>
      </div>
      <button type="button" class="btn-primary big" id="m-help-close">${this.t('closeBtn')}</button>
    `);
    document.getElementById('m-help-close')?.addEventListener('click', () => {
      sound.playPop();
      this.closeModal();
      this.game.resume();
    });
  }

  openSettings() {
    const lang = this.state.lang;
    this.openModal(`
      <img src="./assets/chars/nb_chill.png" class="modal-mascot" alt="Noblips" />
      <h3>${this.t('settingsTitle')}</h3>
      <div class="settings-row col-row">
        <span>${this.t('langLabel')}</span>
        <div class="lang-pills">
          <button type="button" class="btn-soft small ${lang === 'ko' ? 'active-lang' : ''}" data-lang="ko">한국어</button>
          <button type="button" class="btn-soft small ${lang === 'zh' ? 'active-lang' : ''}" data-lang="zh">中文</button>
          <button type="button" class="btn-soft small ${lang === 'en' ? 'active-lang' : ''}" data-lang="en">EN</button>
          <button type="button" class="btn-soft small ${lang === 'ja' ? 'active-lang' : ''}" data-lang="ja">日本語</button>
          <button type="button" class="btn-soft small ${lang === 'vi' ? 'active-lang' : ''}" data-lang="vi">Tiếng Việt</button>
        </div>
      </div>
      <div class="settings-row">
        <span>${this.t('soundLabel')}</span>
        <button type="button" class="btn-soft small" id="m-sound">${sound.muted ? '🔇 OFF' : '🔊 ON'}</button>
      </div>
      <div class="settings-row">
        <span>${this.t('vibeLabel')}</span>
        <button type="button" class="btn-soft small" id="m-vibe">${sound.vibeEnabled ? '📳 ON' : '🔕 OFF'}</button>
      </div>
      <div class="settings-row">
        <span>${this.t('photoStickerLabel')}</span>
        <span class="pill-badge">${this.photoZone.getUnlockedCount()} / ${PHOTO_STICKERS.length}</span>
      </div>
      <div class="modal-actions" style="margin-top:14px">
        <button type="button" class="btn-ghost" id="m-reset">${this.t('resetAllBtn')}</button>
        <button type="button" class="btn-primary" id="m-close">${this.t('closeBtn')}</button>
      </div>
    `);

    document.querySelectorAll('[data-lang]').forEach((b) => {
      b.addEventListener('click', () => {
        this.state.lang = b.dataset.lang;
        this.saveState();
        sound.playPop();
        this.updateLabels();
        this.openSettings();
      });
    });
    document.getElementById('m-sound').addEventListener('click', () => { sound.toggleMute(); this.openSettings(); });
    document.getElementById('m-vibe').addEventListener('click', () => { sound.toggleVibe(); this.openSettings(); });
    document.getElementById('m-reset').addEventListener('click', () => {
      if (confirm(this.t('resetConfirm'))) { localStorage.removeItem(SAVE_KEY); location.reload(); }
    });
    document.getElementById('m-close').addEventListener('click', () => {
      this.closeModal();
      this.game.resume();
    });
  }

  openModal(html) {
    this.el.modalContent.innerHTML = html;
    this.el.modalOverlay.classList.add('open');
  }

  closeModal() {
    this.el.modalOverlay.classList.remove('open');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__nbBridge = new BridgeRunApp();
});
