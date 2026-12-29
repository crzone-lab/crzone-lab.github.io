import { createTranslator } from './i18n.js';
import { sound } from './audio.js';
import { SHOP_ZONES, CHAPTERS, FORTUNES, getStageConfig } from './data.js';
import { HeartSortPuzzle } from './puzzle.js';
import { JournalManager, decodeLetterToken } from './journal.js';
import { HeartTalkSNS } from './sns.js';

const SAVE_KEY = 'heartbear_love_shop_v1';

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'HB-';
  for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function defaultState() {
  return {
    lang: 'ko',
    stage: 1,
    coins: 80,
    stars: 2,
    feathers: 0,
    shopZones: {}, // zoneId -> 'pink' | 'lavender' | 'cream'
    stickers: ['love1', 'mail', 'gift'],
    claimedSets: [],
    lastFortuneDate: '',
    friendCode: generateCode(),
    nickname: '하트베어 친구',
    friends: [],
    friendNames: {},
    chats: {},
    feed: [
      {
        id: 'welcome_hb',
        bgId: 'bg01',
        placed: [
          { id: 'mail', x: 75, y: 34, scale: 1 },
          { id: 'love1', x: 25, y: 66, scale: 0.95 }
        ],
        message: '어서 와! 사랑이 어려워질 땐 언제나 하트베어를 떠올려 줘 💗',
        author: '하트베어 (Angel of Love)',
        authorCode: 'HEARTBEAR',
        createdAt: Date.now() - 60000,
        likes: ['HEARTBEAR'],
        comments: [{ author: '하트 마우스', text: '오늘도 따뜻한 편지 많이 만들자! 💌', ts: Date.now() }]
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
    this.activeTab = 'shop'; // 'shop' | 'puzzle' | 'journal' | 'sns'
    this.toastTimer = null;

    this.el = {
      appTitle: document.getElementById('app-title'),
      coins: document.getElementById('hud-coins'),
      stars: document.getElementById('hud-stars'),
      btnLang: document.getElementById('btn-lang'),
      btnMute: document.getElementById('btn-mute'),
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

    this.puzzle = new HeartSortPuzzle({
      container: this.el.puzzleBoard,
      onUpdateHud: (hud) => this.updatePuzzleHud(hud),
      onStageClear: (cfg, moves) => this.handleStageClear(cfg, moves),
      onToast: (msg) => this.showToast(msg),
      getState: () => this.state,
      spendCoins: (cost) => this.spendCoins(cost),
      t: this.t
    });

    this.journal = new JournalManager({
      state: this.state,
      saveState: () => this.saveState(),
      onPostLetter: (payload) => {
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
    this.switchTab('shop');
  }

  saveState() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.state));
    } catch {}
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
    this.toastTimer = setTimeout(() => this.el.toast.classList.remove('show'), 2400);
  }

  bindGlobalEvents() {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPop();
        this.switchTab(btn.dataset.tab);
      });
    });

    this.el.btnLang.addEventListener('click', () => {
      const order = ['ko', 'zh', 'en'];
      const next = order[(order.indexOf(this.state.lang) + 1) % order.length];
      this.state.lang = next;
      this.saveState();
      sound.playPop();
      this.updateStaticLabels();
      this.renderActiveView();
    });

    this.el.btnMute.addEventListener('click', () => {
      const muted = sound.toggleMute();
      this.el.btnMute.textContent = muted ? '🔇' : '🔊';
    });
    this.el.btnMute.textContent = sound.muted ? '🔇' : '🔊';

    this.el.btnUndo.addEventListener('click', () => this.puzzle.undo());
    this.el.btnAddTray.addEventListener('click', () => this.puzzle.addExtraTray());
    this.el.btnMagic.addEventListener('click', () => this.puzzle.magicSort());
    this.el.btnRestart.addEventListener('click', () => {
      sound.playPop();
      this.puzzle.startStage(this.state.stage);
    });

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
        // Clean URL without reloading
        history.replaceState({}, '', location.pathname);
      }
    }
    if (params.get('friend')) {
      this.activeTab = 'sns';
    }
  }

  updateStaticLabels() {
    this.el.appTitle.textContent = this.t('appTitle');
    this.el.btnLang.textContent = this.state.lang === 'ko' ? 'KR' : this.state.lang === 'zh' ? '中文' : 'EN';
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

  renderShop() {
    const lang = this.state.lang;
    const cfg = getStageConfig(this.state.stage);
    const chapter = CHAPTERS.find((c) => c.id === cfg.chapter) || CHAPTERS[0];
    const today = new Date().toISOString().slice(0, 10);
    const fortuneClaimed = this.state.lastFortuneDate === today;

    const restoredCount = Object.keys(this.state.shopZones).length;
    const shopThemeClass = this.state.shopZones.shelf || 'pink';

    this.el.viewShop.innerHTML = `
      <div class="shop-hero glass-card theme-${shopThemeClass}">
        <div class="wing-bar-row">
          <span>🪽 ${this.t('wingProgress')}</span>
          <strong>${this.state.feathers} / 3</strong>
        </div>
        <div class="wing-track"><div class="wing-fill" style="width:${Math.min(100, (this.state.feathers / 3) * 100)}%"></div></div>

        <div class="shop-stage-scene">
          <div class="shop-decor-badges">
            ${SHOP_ZONES.map((z) => {
              const style = this.state.shopZones[z.id];
              return `<span class="decor-chip ${style ? 'built style-' + style : ''}" title="${z.name[lang] || z.name.ko}">${z.icon}</span>`;
            }).join('')}
          </div>
          <button type="button" class="mascot-btn" id="mascot-tap" aria-label="Heartbear">
            <img src="./assets/emo/mail.png" alt="Heartbear" class="mascot-img" />
          </button>
          <div class="shop-speech" id="shop-speech">
            ${chapter.lines[lang]?.[1] || chapter.lines.ko[1]}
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
        <div class="panel-head">
          <div>
            <h3>🏪 ${this.t('shopDecorTitle')} (${restoredCount}/${SHOP_ZONES.length})</h3>
            <p class="hint-text">${this.t('shopDecorSub')}</p>
          </div>
        </div>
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
        </div>
      </section>
    `;

    this.el.viewShop.querySelector('#btn-play-stage').addEventListener('click', () => {
      sound.playChime();
      this.switchTab('puzzle');
    });

    this.el.viewShop.querySelector('#mascot-tap').addEventListener('click', () => {
      sound.playPop();
      const quotes = FORTUNES[lang] || FORTUNES.ko;
      const pick = quotes[Math.floor(Math.random() * quotes.length)];
      this.el.viewShop.querySelector('#shop-speech').textContent = pick;
    });

    this.el.viewShop.querySelector('#btn-story').addEventListener('click', () => {
      sound.playPop();
      this.openStoryModal(chapter);
    });

    this.el.viewShop.querySelector('#btn-fortune').addEventListener('click', () => {
      sound.playChime();
      this.openFortuneModal(fortuneClaimed);
    });

    this.el.viewShop.querySelectorAll('[data-build]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.build;
        const cost = Number(btn.dataset.cost);
        if (this.state.shopZones[id]) {
          // Cycle style for free once restored
          const styles = ['pink', 'lavender', 'cream'];
          const next = styles[(styles.indexOf(this.state.shopZones[id]) + 1) % styles.length];
          this.state.shopZones[id] = next;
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

  updatePuzzleHud(hud) {
    this.el.puzzleStageLabel.textContent = this.t('stageLabel', { n: hud.stage });
    this.el.puzzleProgress.textContent = `💌 ${hud.sealed} / ${hud.total}`;
    this.el.puzzleMoves.textContent = this.t('moves', { n: hud.moves });
    this.el.undoBadge.textContent = hud.freeUndos > 0 ? `${hud.freeUndos}` : '15🪙';
  }

  handleStageClear(cfg) {
    this.state.coins += cfg.rewardCoins;
    this.state.stars += cfg.rewardStars;
    const finishedStage = this.state.stage;
    if (this.state.stage < 30) this.state.stage++;

    // Award angel wing feather on chapter finale (10, 20, 30)
    if (finishedStage === 10 || finishedStage === 20 || finishedStage === 30) {
      this.state.feathers = Math.min(3, Math.max(this.state.feathers, finishedStage / 10));
    }

    // Unlock a sticker every 2 stages (and stage 1)
    let stickerDrop = null;
    if (finishedStage === 1 || finishedStage % 2 === 0) {
      stickerDrop = this.journal.unlockRandomSticker();
    }

    this.saveState();
    this.updateHeaderHud();

    this.openModal(`
      <div class="clear-modal">
        <img src="./assets/emo/love1.png" class="modal-mascot" alt="Heartbear" />
        <h2>${this.t('stageClear')}</h2>
        <p>${this.t('stageClearSub')}</p>
        <div class="reward-pills">
          <span class="pill-badge">🪙 +${cfg.rewardCoins}</span>
          <span class="pill-badge">⭐ +${cfg.rewardStars}</span>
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
