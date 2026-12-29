import { createTranslator } from './i18n.js';
import { sound } from './audio.js';
import { SHOP_ZONES, CHAPTERS, FORTUNES, JOURNAL_BGS, EMO_LIST, PHOTO_STICKERS, getStageConfig } from './data.js';
import { HeartSortPuzzle } from './puzzle.js';
import { JournalManager, decodeLetterToken } from './journal.js';
import { HeartTalkSNS } from './sns.js';
import { HeartbearPhotoZone } from './photozone.js';

const SAVE_KEY = 'heartbear_love_shop_v1';

const SHOP_POSES = ['mail', 'love1', 'gift', 'flower', 'candy', 'music', 'bday', 'swing', 'travel'];

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'HB-';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function detectDeviceLang() {
  try {
    const langs = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en'];
    for (const raw of langs) {
      const code = String(raw || '').toLowerCase();
      if (code.startsWith('ko')) return 'ko';
      if (code.startsWith('zh')) return 'zh';
      if (code.startsWith('ja')) return 'ja';
      if (code.startsWith('vi')) return 'vi';
      if (code.startsWith('en')) return 'en';
    }
  } catch {}
  return 'en';
}

function defaultState() {
  const autoLang = detectDeviceLang();
  const defaultNicks = {
    ko: '하트베어 친구',
    zh: '心心熊好友',
    en: 'Heartbear Fan',
    ja: 'ハートベア友達',
    vi: 'Bạn Heartbear'
  };
  return {
    lang: autoLang,
    stage: 1,
    coins: 80,
    stars: 3,
    score: 0,
    feathers: 0,
    shopBg: 'bg01',
    shopPose: 'mail',
    shopZones: {}, // zoneId -> 'pink' | 'lavender' | 'cream'
    shopPlaced: [
      { id: 'gift', x: 20, y: 74 },
      { id: 'flower', x: 80, y: 74 }
    ],
    stickers: ['mail', 'love1', 'bluebear', 'gift'],
    claimedSets: [],
    lastFortuneDate: '',
    friendCode: generateCode(),
    nickname: defaultNicks[autoLang] || 'Heartbear Fan',
    friends: [],
    friendNames: {},
    chats: {},
    feed: [
      {
        id: 'welcome_hb',
        bgId: 'bg01',
        placed: [
          { id: 'mail', x: 74, y: 34, scale: 1 },
          { id: 'bluebear', x: 26, y: 66, scale: 0.95 }
        ],
        message: '어서 와! 하트베어 & 블루베어와 함께 사랑의 편지를 만들어 보자 💗💙',
        author: '하트베어 & 블루베어',
        authorCode: 'HEARTBEAR',
        createdAt: Date.now() - 60000,
        likes: ['HEARTBEAR'],
        comments: [{ author: '블루베어', text: '오늘도 문방구 예쁘게 꾸며줘! 💙', ts: Date.now() }]
      }
    ]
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

class HeartbearApp {
  constructor() {
    this.state = loadState();
    this.t = createTranslator(() => this.state.lang);
    this.activeTab = 'shop';
    this.shopDecorTab = 'bg'; // 'bg' | 'pose' | 'goods' | 'zones'
    this.toastTimer = null;

    this.el = {
      coins: document.getElementById('hud-coins'),
      stars: document.getElementById('hud-stars'),
      score: document.getElementById('hud-score'),
      btnTopReset: document.getElementById('btn-top-reset'),
      btnPhoto: document.getElementById('btn-photo'),
      btnSettings: document.getElementById('btn-settings'),
      viewShop: document.getElementById('view-shop'),
      viewPuzzle: document.getElementById('view-puzzle'),
      viewJournal: document.getElementById('view-journal'),
      viewSns: document.getElementById('view-sns'),
      puzzleBoard: document.getElementById('puzzle-board'),
      puzzleStageLabel: document.getElementById('puzzle-stage-label'),
      puzzleProgress: document.getElementById('puzzle-progress'),
      puzzleMoves: document.getElementById('puzzle-moves'),
      btnUndo: document.getElementById('btn-undo'),
      btnAddTray: document.getElementById('btn-add-tray'),
      btnMagic: document.getElementById('btn-magic'),
      btnRestart: document.getElementById('btn-restart'),
      undoBadge: document.getElementById('undo-badge'),
      modalOverlay: document.getElementById('modal-overlay'),
      modalContent: document.getElementById('modal-content'),
      toast: document.getElementById('toast'),
      snsBadge: document.getElementById('sns-badge')
    };

    this.photoZone = new HeartbearPhotoZone({
      getState: () => this.state,
      onToast: (msg) => this.showToast(msg),
      t: this.t
    });

    this.puzzle = new HeartSortPuzzle({
      container: this.el.puzzleBoard,
      onUpdateHud: (hud) => this.updatePuzzleHud(hud),
      onStageClear: (cfg, moves) => this.handleStageClear(cfg, moves),
      onSynergyBonus: (pts, coins) => {
        this.state.coins += coins;
        this.addScore(pts);
      },
      onToast: (msg) => this.showToast(msg),
      getState: () => this.state,
      spendCoins: (cost) => this.spendCoins(cost),
      t: this.t
    });

    this.journal = new JournalManager({
      state: this.state,
      saveState: () => this.saveState(),
      onPostLetter: (payload) => {
        this.addScore(40);
        this.sns.publishLetterPost(payload);
        this.switchTab('sns');
      },
      onToast: (msg) => this.showToast(msg),
      t: this.t,
      getLang: () => this.state.lang
    });

    this.sns = new HeartTalkSNS({
      state: this.state,
      saveState: () => this.saveState(),
      onCoinsChange: () => {
        this.addScore(30);
        this.saveState();
        this.updateHeaderHud();
      },
      onToast: (msg) => this.showToast(msg),
      onBadgeUpdate: (n) => {
        this.el.snsBadge.textContent = n > 0 ? String(n) : '';
        this.el.snsBadge.style.display = n > 0 ? 'inline-flex' : 'none';
      },
      t: this.t
    });

    this.bindGlobalEvents();
    this.checkIncomingLetterUrl();
    this.sns.initPeer();
    this.updateStaticLabels();
    this.updateHeaderHud();
    this.switchTab(this.activeTab);
  }

  saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch {}
  }

  addScore(points) {
    const prevUnlocked = Math.min(PHOTO_STICKERS.length, 1 + Math.floor((this.state.score || 0) / 100));
    this.state.score = (this.state.score || 0) + points;
    const nextUnlocked = Math.min(PHOTO_STICKERS.length, 1 + Math.floor(this.state.score / 100));
    this.saveState();
    this.updateHeaderHud();
    if (nextUnlocked > prevUnlocked) {
      sound.playSetComplete();
      this.showToast(`📸 포토존 새 하트베어 스티커 해금! (${nextUnlocked}/${PHOTO_STICKERS.length})`);
    }
  }

  spendCoins(cost) {
    if (this.state.coins < cost) return false;
    this.state.coins -= cost;
    this.saveState();
    this.updateHeaderHud();
    return true;
  }

  showToast(msg) {
    this.el.toast.textContent = msg;
    this.el.toast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.el.toast.classList.remove('show'), 2500);
  }

  bindGlobalEvents() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPop();
        this.switchTab(btn.dataset.tab);
      });
    });

    this.el.btnPhoto.addEventListener('click', () => this.photoZone.open());
    this.el.btnSettings.addEventListener('click', () => {
      sound.playPop();
      this.openSettingsModal();
    });
    this.el.btnTopReset.addEventListener('click', () => {
      sound.playPop();
      if (this.activeTab === 'puzzle') {
        this.puzzle.startStage(this.state.stage);
        this.showToast('🔄 현재 스테이지를 다시 시작했어요!');
      } else {
        this.switchTab('puzzle');
      }
    });

    this.el.btnUndo.addEventListener('click', () => this.puzzle.undo());
    this.el.btnAddTray.addEventListener('click', () => this.puzzle.addExtraTray());
    this.el.btnMagic.addEventListener('click', () => this.puzzle.magicSort());
    this.el.btnRestart.addEventListener('click', () => {
      sound.playPop();
      this.puzzle.startStage(this.state.stage);
    });

    const titleStart = document.getElementById('btn-title-start');
    const titleScreen = document.getElementById('title-screen');
    if (titleStart && titleScreen) {
      titleStart.addEventListener('click', () => {
        sound.playChime();
        titleScreen.classList.add('hide');
        setTimeout(() => titleScreen.classList.add('hidden'), 280);
      });
    }

    this.el.modalOverlay.addEventListener('click', (e) => {
      if (e.target === this.el.modalOverlay) this.closeModal();
    });
  }

  checkIncomingLetterUrl() {
    const params = new URLSearchParams(location.search);
    const token = params.get('letter');
    if (token) {
      const letter = decodeLetterToken(token);
      if (letter && letter.message) {
        this.sns.receiveOfflineLetter(letter);
        this.activeTab = 'sns';
        document.getElementById('title-screen')?.classList.add('hidden');
        history.replaceState({}, '', location.pathname);
      }
    }
    if (params.get('friend')) {
      this.activeTab = 'sns';
      document.getElementById('title-screen')?.classList.add('hidden');
    }
  }

  updateStaticLabels() {
    document.title = this.t('appTitle');
    const titleLogo = document.getElementById('title-logo-text');
    if (titleLogo) titleLogo.textContent = this.t('appTitle');
    document.querySelector('[data-tab="shop"] .nav-label').textContent = this.t('tabShop');
    document.querySelector('[data-tab="puzzle"] .nav-label').textContent = this.t('tabPuzzle');
    document.querySelector('[data-tab="journal"] .nav-label').textContent = this.t('tabJournal');
    document.querySelector('[data-tab="sns"] .nav-label').textContent = this.t('tabSns');
    document.getElementById('lbl-undo').textContent = this.t('undo');
    document.getElementById('lbl-tray').textContent = this.t('addTray');
    document.getElementById('lbl-magic').textContent = this.t('magicSort');
    document.getElementById('lbl-restart').textContent = this.t('restart');
  }

  updateHeaderHud() {
    this.el.coins.textContent = this.state.coins;
    this.el.stars.textContent = this.state.stars;
    this.el.score.textContent = this.state.score || 0;
  }

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('.nav-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
    ['shop', 'puzzle', 'journal', 'sns'].forEach((v) => {
      const el = document.getElementById(`view-${v}`);
      el.classList.toggle('active', v === tab);
    });
    this.renderActiveView();
  }

  renderActiveView() {
    if (this.activeTab === 'shop') this.renderShop();
    else if (this.activeTab === 'puzzle') this.puzzle.startStage(this.state.stage);
    else if (this.activeTab === 'journal') this.journal.render(this.el.viewJournal);
    else if (this.activeTab === 'sns') this.sns.render(this.el.viewSns);
  }

  getEmoFile(id) {
    const f = EMO_LIST.find((e) => e.id === id);
    return f ? f.file : './assets/emo/mail.png';
  }

  renderShop() {
    const lang = this.state.lang;
    const cfg = getStageConfig(this.state.stage);
    const chapter = CHAPTERS.find((c) => c.id === cfg.chapter) || CHAPTERS[0];
    const today = new Date().toISOString().slice(0, 10);
    const fortuneClaimed = this.state.lastFortuneDate === today;
    const bgObj = JOURNAL_BGS.find((b) => b.id === this.state.shopBg) || JOURNAL_BGS[0];
    const restoredCount = Object.keys(this.state.shopZones).length;
    const unlockedPz = this.photoZone.getUnlockedCount();

    const zonePositions = {
      shelf: 'left: 14%; top: 20%;',
      counter: 'right: 14%; top: 20%;',
      desk: 'left: 14%; bottom: 26%;',
      mailbox: 'right: 14%; bottom: 26%;',
      window: 'left: 50%; top: 14%; transform: translateX(-50%);'
    };

    const decorLvl = this.puzzle.getDecorLevel();
    const bonusLabels = {
      ko: [
        '✨ 꾸미기 Lv.0 · 방을 꾸미면 퍼즐 보너스 UP!',
        '✨ 꾸미기 Lv.1 · 3콤보 +35점 보너스!',
        '✨ 꾸미기 Lv.2 · 3콤보 +50점 보너스!',
        '✨ 꾸미기 Lv.3 · 무료 마법+1 & 3콤보 보너스!'
      ],
      zh: [
        '✨ 装扮 Lv.0 · 装扮小店获得拼图奖励！',
        '✨ 装扮 Lv.1 · 3连击 +35分奖励！',
        '✨ 装扮 Lv.2 · 3连击 +50分奖励！',
        '✨ 装扮 Lv.3 · 免费魔法+1 & 3连击奖励！'
      ],
      en: [
        '✨ Decor Lv.0 · Decorate for puzzle boosts!',
        '✨ Decor Lv.1 · 3-Combo +35 pts boost!',
        '✨ Decor Lv.2 · 3-Combo +50 pts boost!',
        '✨ Decor Lv.3 · Free Magic+1 & 3-Combo boost!'
      ],
      ja: [
        '✨ デコ Lv.0 · お店を飾ってパズル強化！',
        '✨ デコ Lv.1 · 3コンボ +35点ボーナス！',
        '✨ デコ Lv.2 · 3コンボ +50点ボーナス！',
        '✨ デコ Lv.3 · 無料魔法+1＆3コンボ強化！'
      ],
      vi: [
        '✨ Trang trí Lv.0 · Trang trí để tăng thưởng!',
        '✨ Trang trí Lv.1 · Combo 3 +35 điểm!',
        '✨ Trang trí Lv.2 · Combo 3 +50 điểm!',
        '✨ Trang trí Lv.3 · Miễn phí Phép+1 & Combo 3!'
      ]
    };
    const decorBonusText = (bonusLabels[lang] || bonusLabels.en)[decorLvl];

    let decorBodyHtml = '';
    if (this.shopDecorTab === 'bg') {
      decorBodyHtml = `
        <div class="bg-picker">
          ${JOURNAL_BGS.map(
            (b) => `
            <button type="button" class="bg-chip ${b.id === this.state.shopBg ? 'active' : ''}" data-shop-bg="${b.id}">
              <img src="${b.file}" alt="${b.name[lang] || b.name.ko}" />
              <span>${b.name[lang] || b.name.ko}</span>
            </button>`
          ).join('')}
        </div>`;
    } else if (this.shopDecorTab === 'pose') {
      decorBodyHtml = `
        <div class="sticker-tray">
          ${SHOP_POSES.map(
            (id) => `
            <button type="button" class="sticker-pick-btn ${this.state.shopPose === id ? 'active-pick' : ''}" data-shop-pose="${id}">
              <img src="${this.getEmoFile(id)}" alt="${id}" />
            </button>`
          ).join('')}
        </div>`;
    } else if (this.shopDecorTab === 'goods') {
      decorBodyHtml = `
        <div class="sticker-tray">
          ${this.state.stickers
            .map(
              (id) => `
            <button type="button" class="sticker-pick-btn" data-place-goods="${id}">
              <img src="${this.getEmoFile(id)}" alt="${id}" />
            </button>`
            )
            .join('')}
        </div>`;
    } else {
      decorBodyHtml = `
        <div class="zone-list">
          ${SHOP_ZONES.map((z) => {
            const cur = this.state.shopZones[z.id];
            return `
              <div class="zone-row">
                <div class="zone-info">
                  <span class="zone-icon">${z.icon}</span>
                  <div>
                    <strong>${z.name[lang] || z.name.ko}</strong>
                    <div class="zone-styles">
                      ${['pink', 'lavender', 'cream']
                        .map(
                          (st) => `
                        <button type="button" class="style-dot style-${st} ${cur === st ? 'active' : ''}"
                          data-zone="${z.id}" data-style="${st}" title="${st}"></button>`
                        )
                        .join('')}
                    </div>
                  </div>
                </div>
                <button type="button" class="${cur ? 'btn-soft small' : 'btn-primary small'}" data-build="${z.id}" data-cost="${z.cost}">
                  ${cur ? this.t('equipped') : this.t('buildBtn', { cost: z.cost })}
                </button>
              </div>
            `;
          }).join('')}
        </div>`;
    }

    this.el.viewShop.innerHTML = `
      <div class="shop-room-card glass-card">
        <div class="room-stage" id="room-stage" style="background-image:url('${bgObj.file}')">
          <div class="room-sign">${decorBonusText}</div>

          ${SHOP_ZONES.map((z) => {
            const st = this.state.shopZones[z.id];
            if (!st) return '';
            return `<div class="room-prop style-${st}" style="${zonePositions[z.id]}" title="${z.name[lang] || z.name.ko}">${z.icon}</div>`;
          }).join('')}

          <div class="room-placed-layer" id="room-placed-layer"></div>

          <div class="room-duo">
            <button type="button" class="mascot-btn" id="mascot-hb" aria-label="Heartbear">
              <img src="${this.getEmoFile(this.state.shopPose)}" alt="Heartbear" class="mascot-img" />
            </button>
            <button type="button" class="mascot-btn" id="mascot-bb" aria-label="Bluebear">
              <img src="./assets/emo/bluebear.png" alt="Bluebear" class="mascot-img bb-img" />
            </button>
          </div>
        </div>

        <div class="hero-cta-row">
          <button type="button" class="btn-primary big" id="btn-play-stage">
            💌 ${this.t('playStage', { n: this.state.stage })}
          </button>
        </div>

        <div class="quick-row">
          <button type="button" class="btn-soft small" id="btn-story">📖 ${this.t('storyRead')}</button>
          <button type="button" class="btn-soft small ${fortuneClaimed ? 'done' : ''}" id="btn-fortune">
            🪄 ${fortuneClaimed ? this.t('fortuneDone') : this.t('fortuneBtn')}
          </button>
        </div>
      </div>

      <section class="glass-card decor-panel">
        <div class="subtab-bar decor-tabs">
          <button type="button" class="subtab-btn ${this.shopDecorTab === 'bg' ? 'active' : ''}" data-dtab="bg">${this.t('dtabBg')}</button>
          <button type="button" class="subtab-btn ${this.shopDecorTab === 'pose' ? 'active' : ''}" data-dtab="pose">${this.t('dtabPose')}</button>
          <button type="button" class="subtab-btn ${this.shopDecorTab === 'goods' ? 'active' : ''}" data-dtab="goods">${this.t('dtabGoods')}</button>
          <button type="button" class="subtab-btn ${this.shopDecorTab === 'zones' ? 'active' : ''}" data-dtab="zones">${this.t('dtabZones')}</button>
        </div>
        <div class="decor-tab-body">${decorBodyHtml}</div>
      </section>
    `;

    this.renderShopPlacedGoods();

    this.el.viewShop.querySelectorAll('[data-dtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPop();
        this.shopDecorTab = btn.dataset.dtab;
        this.renderShop();
      });
    });

    this.el.viewShop.querySelector('#btn-play-stage').addEventListener('click', () => {
      sound.playChime();
      this.switchTab('puzzle');
    });

    const sayQuote = (who) => {
      sound.playPop();
      const quotes = FORTUNES[lang] || FORTUNES.ko;
      const pick = quotes[Math.floor(Math.random() * quotes.length)];
      this.showToast(`${who}: ${pick}`);
    };
    this.el.viewShop.querySelector('#mascot-hb').addEventListener('click', () => sayQuote('💗'));
    this.el.viewShop.querySelector('#mascot-bb').addEventListener('click', () => sayQuote('💙'));

    this.el.viewShop.querySelector('#btn-story').addEventListener('click', () => {
      sound.playPop();
      this.openStoryModal(chapter);
    });
    this.el.viewShop.querySelector('#btn-fortune').addEventListener('click', () => {
      sound.playChime();
      this.openFortuneModal(fortuneClaimed);
    });

    this.el.viewShop.querySelectorAll('[data-shop-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPop();
        this.state.shopBg = btn.dataset.shopBg;
        this.saveState();
        this.renderShop();
      });
    });

    this.el.viewShop.querySelectorAll('[data-shop-pose]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPick();
        this.state.shopPose = btn.dataset.shopPose;
        this.saveState();
        this.renderShop();
      });
    });

    this.el.viewShop.querySelectorAll('[data-place-goods]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPick();
        if (!Array.isArray(this.state.shopPlaced)) this.state.shopPlaced = [];
        if (this.state.shopPlaced.length >= 6) this.state.shopPlaced.shift();
        this.state.shopPlaced.push({
          id: btn.dataset.placeGoods,
          x: 16 + Math.round(Math.random() * 68),
          y: 28 + Math.round(Math.random() * 52)
        });
        this.saveState();
        this.renderShopPlacedGoods();
      });
    });

    this.el.viewShop.querySelectorAll('[data-build]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.build;
        const cost = Number(btn.dataset.cost);
        if (this.state.shopZones[id]) {
          const styles = ['pink', 'lavender', 'cream'];
          this.state.shopZones[id] = styles[(styles.indexOf(this.state.shopZones[id]) + 1) % styles.length];
          sound.playPop();
          this.saveState();
          this.renderShop();
          return;
        }
        if (this.state.stars < cost) {
          sound.playInvalid();
          this.showToast(this.t('toastNotEnoughStars'));
          return;
        }
        this.state.stars -= cost;
        this.state.shopZones[id] = 'pink';
        this.addScore(80);
        this.saveState();
        this.updateHeaderHud();
        sound.playSetComplete();
        this.renderShop();
      });
    });

    this.el.viewShop.querySelectorAll('[data-style]').forEach((dot) => {
      dot.addEventListener('click', () => {
        const id = dot.dataset.zone;
        if (!this.state.shopZones[id]) return;
        this.state.shopZones[id] = dot.dataset.style;
        sound.playPop();
        this.saveState();
        this.renderShop();
      });
    });
  }

  renderShopPlacedGoods() {
    const layer = document.getElementById('room-placed-layer');
    const stage = document.getElementById('room-stage');
    if (!layer || !stage) return;
    const items = this.state.shopPlaced || [];
    layer.innerHTML = items
      .map(
        (it, i) => `
      <div class="room-placed-item" data-ridx="${i}" style="left:${it.x}%; top:${it.y}%;">
        <img src="${this.getEmoFile(it.id)}" alt="${it.id}" draggable="false" />
        <button type="button" class="room-item-del" data-rdel="${i}">×</button>
      </div>
    `
      )
      .join('');

    layer.querySelectorAll('[data-rdel]').forEach((b) => {
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playPop();
        this.state.shopPlaced.splice(Number(b.dataset.rdel), 1);
        this.saveState();
        this.renderShopPlacedGoods();
      });
    });

    layer.querySelectorAll('.room-placed-item').forEach((el) => {
      const idx = Number(el.dataset.ridx);
      el.addEventListener('pointerdown', (e) => {
        if (e.target.classList.contains('room-item-del')) return;
        el.setPointerCapture(e.pointerId);
        const onMove = (ev) => {
          const rect = stage.getBoundingClientRect();
          const nx = Math.max(10, Math.min(90, ((ev.clientX - rect.left) / rect.width) * 100));
          const ny = Math.max(20, Math.min(86, ((ev.clientY - rect.top) / rect.height) * 100));
          this.state.shopPlaced[idx].x = Math.round(nx);
          this.state.shopPlaced[idx].y = Math.round(ny);
          el.style.left = `${this.state.shopPlaced[idx].x}%`;
          el.style.top = `${this.state.shopPlaced[idx].y}%`;
        };
        const onUp = () => {
          this.saveState();
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp);
        };
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);
      });
    });
  }

  openSettingsModal() {
    const lang = this.state.lang;
    this.openModal(`
      <div class="settings-modal">
        <img src="./assets/emo/love6two.png" class="modal-mascot" alt="Heartbear & Bluebear" />
        <h3>${this.t('settingsTitle')}</h3>
        <div class="settings-row col-row">
          <span>${this.t('langLabel')}</span>
          <div class="lang-pills">
            <button type="button" class="btn-soft small ${lang === 'ko' ? 'active-lang' : ''}" data-set-lang="ko">한국어</button>
            <button type="button" class="btn-soft small ${lang === 'zh' ? 'active-lang' : ''}" data-set-lang="zh">中文</button>
            <button type="button" class="btn-soft small ${lang === 'en' ? 'active-lang' : ''}" data-set-lang="en">EN</button>
            <button type="button" class="btn-soft small ${lang === 'ja' ? 'active-lang' : ''}" data-set-lang="ja">日本語</button>
            <button type="button" class="btn-soft small ${lang === 'vi' ? 'active-lang' : ''}" data-set-lang="vi">Tiếng Việt</button>
          </div>
        </div>
        <div class="settings-row">
          <span>${this.t('soundLabel')}</span>
          <button type="button" class="btn-soft small" id="m-toggle-sound">${sound.muted ? '🔇 OFF' : '🔊 ON'}</button>
        </div>
        <div class="settings-row">
          <span>${this.t('vibeLabel')}</span>
          <button type="button" class="btn-soft small" id="m-toggle-vibe">${sound.vibeEnabled ? '📳 ON' : '🔕 OFF'}</button>
        </div>
        <div class="settings-row">
          <span>${this.t('photoStickerLabel')}</span>
          <span class="pill-badge">${this.photoZone.getUnlockedCount()} / ${PHOTO_STICKERS.length}</span>
        </div>
        <div class="modal-actions" style="margin-top:14px">
          <button type="button" class="btn-ghost" id="m-reset-all">${this.t('resetAllBtn')}</button>
          <button type="button" class="btn-primary" id="m-close-set">${this.t('closeBtn')}</button>
        </div>
      </div>
    `);

    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.state.lang = btn.dataset.setLang;
        this.saveState();
        sound.playPop();
        this.updateStaticLabels();
        this.renderActiveView();
        this.openSettingsModal();
      });
    });

    document.getElementById('m-toggle-sound').addEventListener('click', () => {
      sound.toggleMute();
      this.openSettingsModal();
    });

    document.getElementById('m-toggle-vibe').addEventListener('click', () => {
      sound.toggleVibe();
      this.openSettingsModal();
    });

    document.getElementById('m-reset-all').addEventListener('click', () => {
      if (confirm('모든 게임 진행도와 꾸미기를 초기화할까요?')) {
        localStorage.removeItem(SAVE_KEY);
        location.reload();
      }
    });

    document.getElementById('m-close-set').addEventListener('click', () => this.closeModal());
  }

  updatePuzzleHud(hud) {
    this.el.puzzleStageLabel.textContent = this.t('stageLabel', { n: hud.stage });
    this.el.puzzleProgress.textContent = `💌 ${hud.sealed} / ${hud.total}`;
    this.el.puzzleMoves.textContent = this.t('moves', { n: hud.moves });
    this.el.undoBadge.textContent = hud.freeUndos > 0 ? `${hud.freeUndos}` : '15🪙';
    const magicCostEl = this.el.btnMagic?.querySelector('.booster-cost');
    if (magicCostEl) magicCostEl.textContent = hud.freeMagics > 0 ? 'FREE ✨' : '40🪙';
  }

  handleStageClear(cfg) {
    this.state.coins += cfg.rewardCoins;
    this.state.stars += cfg.rewardStars;
    this.addScore(150);
    const finishedStage = this.state.stage;
    if (this.state.stage < 30) this.state.stage++;

    if (finishedStage === 10 || finishedStage === 20 || finishedStage === 30) {
      this.state.feathers = Math.min(3, Math.max(this.state.feathers, finishedStage / 10));
    }

    let stickerDrop = null;
    if (finishedStage === 1 || finishedStage % 2 === 0) {
      stickerDrop = this.journal.unlockRandomSticker();
    }

    this.saveState();
    this.updateHeaderHud();

    this.openModal(`
      <div class="clear-modal">
        <img src="./assets/emo/love6two.png" class="modal-mascot" alt="Heartbear & Bluebear" />
        <h2>${this.t('stageClear')}</h2>
        <p>${this.t('stageClearSub')}</p>
        <div class="reward-pills">
          <span class="pill-badge">🪙 +${cfg.rewardCoins}</span>
          <span class="pill-badge">⭐ +${cfg.rewardStars}</span>
          <span class="pill-badge">🏆 +150</span>
        </div>
        ${
          stickerDrop
            ? `<div class="sticker-drop-box">
                <div class="drop-title">${this.t('stickerPackGot')}</div>
                <img src="${stickerDrop.file}" alt="sticker" />
              </div>`
            : ''
        }
        <div class="modal-actions">
          <button type="button" class="btn-primary" id="m-next">${this.t('nextStage')}</button>
          <button type="button" class="btn-soft" id="m-shop">${this.t('backShop')}</button>
        </div>
      </div>
    `);

    document.getElementById('m-next').addEventListener('click', () => {
      this.closeModal();
      this.puzzle.startStage(this.state.stage);
    });
    document.getElementById('m-shop').addEventListener('click', () => {
      this.closeModal();
      this.switchTab('shop');
    });
  }

  openStoryModal(chapter) {
    const lang = this.state.lang;
    const lines = chapter.lines[lang] || chapter.lines.ko;
    this.openModal(`
      <div class="story-modal">
        <span class="pill-badge">${this.t('chapterLabel', { c: chapter.id })}</span>
        <h3>${chapter.customer[lang] || chapter.customer.ko}</h3>
        <img src="${chapter.emo}" class="modal-mascot" alt="story" />
        <div class="story-lines">
          ${lines.map((l) => `<p>${l}</p>`).join('')}
        </div>
        <button type="button" class="btn-primary" id="m-story-go">${this.t('storyStart')}</button>
      </div>
    `);
    document.getElementById('m-story-go').addEventListener('click', () => {
      this.closeModal();
      this.switchTab('puzzle');
    });
  }

  openFortuneModal(alreadyClaimed) {
    const lang = this.state.lang;
    const list = FORTUNES[lang] || FORTUNES.ko;
    const daySeed = new Date().getDate();
    const quote = list[daySeed % list.length];
    this.openModal(`
      <div class="fortune-modal">
        <img src="./assets/emo/flower.png" class="modal-mascot" alt="fortune" />
        <h3>🪄 ${this.t('fortuneTitle')}</h3>
        <p class="fortune-quote">${quote}</p>
        <button type="button" class="btn-primary" id="m-fortune-claim">
          ${alreadyClaimed ? 'OK 💗' : this.t('fortuneClaim')}
        </button>
      </div>
    `);
    document.getElementById('m-fortune-claim').addEventListener('click', () => {
      if (!alreadyClaimed) {
        this.state.lastFortuneDate = new Date().toISOString().slice(0, 10);
        this.state.coins += 30;
        this.addScore(50);
        this.saveState();
        this.updateHeaderHud();
        sound.playSetComplete();
      }
      this.closeModal();
      this.renderShop();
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
  window.__hbApp = new HeartbearApp();
});
