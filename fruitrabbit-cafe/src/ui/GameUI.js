// FruitRabbit Cafe Tycoon - Interactive UI, Animations & Modals
import {
  FAMILIES,
  STATIONS,
  BRANCHES,
  MANAGERS,
  ALBA_TIERS,
  GUEST_RABBITS,
  IAP_PRODUCTS,
  formatNumber,
} from '../data/gameData.js';
import {
  SUPPORTED_LANGS,
  EXTRA_NAMES,
  getT,
  getFamilyName,
  getTierName,
  getStationName,
  getBranchText,
  getManagerText,
  getAlbaName,
  getIapName,
  getMissionTitle,
} from '../data/i18n.js?v=20261221-iap-guard';
import { ORB_RECIPES, getLocalizedOrbRecipe } from '../data/orbRecipes.js';
import { INTERIOR_MILESTONES, COSTUMES, EVENT_MILESTONES } from '../data/v11Data.js';
import { renderItemVisual } from './ItemArt.js';
import { assetRegistry } from './AssetRegistry.js';
import { PhotoZone } from './PhotoZone.js?v=20261222pz';

export class GameUI {
  constructor(engine, sfx, bridge = null) {
    this.engine = engine;
    this.sfx = sfx;
    this.bridge = bridge;
    this.photoZone = new PhotoZone(engine, sfx);
    this.activeModal = null;
    this.recipeSubTab = 'merge'; // 'merge' | 'health'
    this.managerSubTab = 'managers'; // 'managers' | 'costumes'
    this.selectedHealthRecipeId = null;
    this.toastTimer = null;
    this.pointerDrag = null;
    this.ftueHandEl = null;

    // Cache DOM refs
    this.el = {
      coins: document.getElementById('hud-coins'),
      cps: document.getElementById('hud-cps'),
      gems: document.getElementById('hud-gems'),
      stars: document.getElementById('hud-stars'),
      branchBadge: document.getElementById('btn-branch-badge'),
      photoBtn: document.getElementById('btn-photo'),
      helpBtn: document.getElementById('btn-help'),
      settingsBtn: document.getElementById('btn-settings'),
      missionBar: document.getElementById('mission-bar'),
      missionTag: document.getElementById('mission-tag'),
      missionTitle: document.getElementById('mission-title'),
      missionProg: document.getElementById('mission-prog'),
      missionClaimBtn: document.getElementById('btn-claim-mission'),
      storeView: document.getElementById('store-view'),
      popularIcon: document.getElementById('popular-icon'),
      popularLabel: document.getElementById('popular-label'),
      popularName: document.getElementById('popular-name'),
      eventPill: document.getElementById('btn-event-pill'),
      boostPills: document.getElementById('boost-pills'),
      cafePropsLayer: document.getElementById('cafe-props-layer'),
      stationsGrid: document.getElementById('stations-grid'),
      customerLane: document.getElementById('customer-lane'),
      fxLayer: document.getElementById('fx-layer'),
      mergeSection: document.getElementById('merge-section'),
      comboBarFill: document.getElementById('combo-bar-fill'),
      comboText: document.getElementById('combo-text'),
      deliverBtn: document.getElementById('btn-deliver'),
      deliverLabel: document.getElementById('btn-deliver-label'),
      harvestBtn: document.getElementById('btn-harvest'),
      harvestLabel: document.getElementById('btn-harvest-label'),
      harvestCd: document.getElementById('harvest-cd'),
      mergeBoard: document.getElementById('merge-board'),
      badgeRecipes: document.getElementById('badge-recipes'),
      badgeManagers: document.getElementById('badge-managers'),
      toast: document.getElementById('toast'),
      modalBackdrop: document.getElementById('modal-backdrop'),
      modalTitle: document.getElementById('modal-title'),
      modalBody: document.getElementById('modal-body'),
      modalClose: document.getElementById('modal-close'),
      loginOverlay: document.getElementById('login-overlay'),
      loginSub: document.getElementById('login-sub'),
      loginLangRow: document.getElementById('login-lang-row'),
      loginNickname: document.getElementById('login-nickname'),
      loginStartBtn: document.getElementById('btn-login-start'),
      loginHelpBtn: document.getElementById('btn-login-help'),
      portalBackLink: document.getElementById('link-portal-back'),
    };
  }

  t(key, ...args) {
    return getT(this.engine.state.lang || 'ko', key, ...args);
  }

  init() {
    this._bindStaticEvents();
    this._bindEngineEvents();
    this._renderAll();
    this._renderLoginScreen();
    this._startGuestRabbitSpawner();
  }

  _renderLoginScreen() {
    if (!this.el.loginOverlay) return;
    const s = this.engine.state;
    this.el.loginSub.textContent = this.t('loginSub');
    this.el.loginNickname.placeholder = this.t('loginPlaceholder');
    if (s.nickname) this.el.loginNickname.value = s.nickname;
    this.el.loginStartBtn.textContent = `▶ ${this.t('loginStart')}`;
    if (this.el.loginHelpBtn) this.el.loginHelpBtn.textContent = `❓ ${this.t('helpBtn')}`;
    this.el.portalBackLink.textContent = `🏠 ${this.t('backToPortal')}`;

    this.el.loginLangRow.innerHTML = SUPPORTED_LANGS.map(
      (l) =>
        `<button type="button" class="login-lang-btn ${s.lang === l.code ? 'active' : ''}" data-lang="${l.code}">${l.label}</button>`
    ).join('');
    this.el.loginLangRow.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        s.lang = btn.dataset.lang;
        s.langUserChosen = true;
        this.engine.save();
        this._renderAll();
        this._renderLoginScreen();
      });
    });
  }

  _enterCafeFromLogin() {
    const nick = (this.el.loginNickname?.value || '').trim();
    if (nick) {
      this.engine.state.nickname = nick;
      this.engine.save();
    }
    this.sfx.startBgmOnGesture();
    this.sfx.unlock();
    if (this.el.loginOverlay) this.el.loginOverlay.classList.add('hidden');
    this._updateFtueGuide();

    if (this.engine.pendingOffline) {
      this.openModal('offline');
    } else if (this.engine.state.stats.merges === 0) {
      this.showToast(this.t('ftueWelcome'), 4500);
    }
  }

  _bindStaticEvents() {
    this.el.harvestBtn.addEventListener('click', () => {
      this.engine.spawnItem(true);
    });

    if (this.el.loginStartBtn) {
      this.el.loginStartBtn.addEventListener('click', () => this._enterCafeFromLogin());
    }
    if (this.el.loginNickname) {
      this.el.loginNickname.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') this._enterCafeFromLogin();
      });
    }

    this.el.deliverBtn.addEventListener('click', () => {
      if (this.engine.selectedTile !== null) {
        this.engine.deliverTile(this.engine.selectedTile);
      }
    });

    this.el.missionClaimBtn.addEventListener('click', () => {
      this.engine.claimMission();
    });

    this.el.branchBadge.addEventListener('click', () => this.openModal('branches'));
    if (this.el.photoBtn) this.el.photoBtn.addEventListener('click', () => { this.sfx.tap(); this.photoZone.open(); });
    if (this.el.helpBtn) this.el.helpBtn.addEventListener('click', () => this.openModal('help'));
    if (this.el.loginHelpBtn) this.el.loginHelpBtn.addEventListener('click', () => this.openModal('help'));
    this.el.settingsBtn.addEventListener('click', () => this.openModal('settings'));
    if (this.el.eventPill) {
      this.el.eventPill.addEventListener('click', () => this.openModal('event'));
    }

    this.el.modalClose.addEventListener('click', () => this.closeModal());
    this.el.modalBackdrop.addEventListener('click', (e) => {
      if (e.target === this.el.modalBackdrop) this.closeModal();
    });

    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        this.sfx.tap();
        if (tab === 'cafe') {
          this.closeModal();
        } else {
          this.openModal(tab);
        }
      });
    });
  }

  _bindEngineEvents() {
    this.engine.subscribe((event, payload) => {
      switch (event) {
        case 'tick':
          this._renderHUD();
          this._renderMissionBar();
          this._renderStationAffordability();
          this._renderComboAndBoosts();
          break;
        case 'board_spawn':
        case 'board_changed':
        case 'board_expanded':
        case 'tile_selected':
        case 'hint_updated':
          this._renderBoard();
          this._renderDeliverButton();
          break;
        case 'merge_done':
          this._renderBoard(payload.toIdx);
          this._renderDeliverButton();
          this._renderMissionBar();
          this._spawnMergeSparkle(payload.toIdx);
          this._spawnBoardFloatPop(payload.toIdx, `+🪙${formatNumber(payload.sparkCoins)}`);
          break;
        case 'lucky_opened':
          this._renderBoard(payload.idx);
          this.showToast(`🎁 +🪙${formatNumber(payload.bonusCoins)}  +💎${payload.bonusGems}`, 2200);
          break;
        case 'fever_started':
          this.showToast(`🔥 ${this.t('feverTitle')}`, 2500);
          this._renderComboAndBoosts();
          break;
        case 'item_delivered':
          this._animateParabolicDelivery(payload.idx, payload.item, payload.reward, payload.isPopular);
          this._renderBoard();
          this._renderDeliverButton();
          this._renderPopularMenu();
          break;
        case 'popular_changed':
          this._renderPopularMenu();
          this._renderBoard();
          break;
        case 'station_upgraded':
          this._renderStations();
          this._triggerStaffCelebration(payload.stationIdx);
          this._renderMissionBar();
          break;
        case 'recipe_discovered': {
          const fam = FAMILIES.find((f) => f.id === payload.familyId);
          const label = fam ? getTierName(fam, payload.tier, this.engine.state.lang) : '';
          this.showToast(`📖 NEW! ${label}`, 2200);
          this._renderBadges();
          break;
        }
        case 'health_recipe_unlocked': {
          const loc = getLocalizedOrbRecipe(payload.id, this.engine.state.lang);
          if (loc) this.showToast(`🥤 +💎5 ${loc.name} (+1%)`, 2400);
          this._renderBadges();
          break;
        }
        case 'mission_claimed':
          this.showToast(`🎉 +💎${payload.rewardGems}  +🪙${formatNumber(payload.rewardCoins)}  +🐰5`, 2400);
          this._renderMissionBar();
          this._renderBadges();
          break;
        case 'offline_ready':
          this.openModal('offline');
          break;
        case 'offline_claimed':
          this.closeModal();
          this.showToast(`🪙 +${formatNumber(payload.coins)}`, 2200);
          break;
        case 'manager_upgraded':
        case 'alba_hired':
        case 'costume_updated':
        case 'event_claimed':
        case 'boost_activated':
        case 'iap_purchased':
        case 'branch_changed':
        case 'branch_unlocked':
        case 'prestige_claimed':
          this._renderAll();
          if (this.activeModal) this._renderModalContent(this.activeModal);
          break;
        case 'toast':
          this.showToast(this.t(payload), 2000);
          break;
        case 'toast_raw':
          this.showToast(payload, 2000);
          break;
        case 'sticker_unlocked':
          this.showToast(`📷 ${this.t('photoStickerUnlocked').replace('{n}', payload.count)}`, 2600);
          break;
        case 'full_refresh':
          this.closeModal();
          this._renderAll();
          break;
      }
    });
  }

  _renderAll() {
    this._applyI18n();
    this._applyBranchBackground();
    this._renderHUD();
    this._renderMissionBar();
    this._renderPopularMenu();
    this._renderStations();
    this._renderBoard();
    this._renderDeliverButton();
    this._renderComboAndBoosts();
    this._renderBadges();
    this._updateFtueGuide();
  }

  _applyBranchBackground() {
    const branchId = this.engine.state.currentBranch || 0;
    const customBg = assetRegistry.getBranchBg(branchId);
    const bgUrl = customBg || 'assets/bg/bg_branch1.svg';
    this.el.storeView.style.backgroundImage = `url('${bgUrl}')`;
    this._renderCafeProps();
    this._applyOptionalUiIcons();
  }

  _applyOptionalUiIcons() {
    const slots = [
      { id: 'ico-deliver', keys: ['ui_ic_deliver', 'ui_ic_menu'], cls: 'btn-ic-sm' },
      { id: 'ico-nav-store', keys: ['ui_ic_store'], cls: 'nav-ico-img' },
      { id: 'ico-nav-recipes', keys: ['ui_ic_recipe', 'ui_ic_book'], cls: 'nav-ico-img' },
      { id: 'ico-nav-branches', keys: ['ui_ic_branch', 'ui_ic_map'], cls: 'nav-ico-img' },
    ];
    for (const s of slots) {
      const src = s.keys.map((k) => assetRegistry.getUiArt(k)).find(Boolean);
      const el = document.getElementById(s.id);
      if (src && el) {
        el.innerHTML = `<img src="${src}" alt="" class="${s.cls}" />`;
      }
    }
  }

  _renderCafeProps() {
    if (!this.el.cafePropsLayer) return;
    const totalLv = this.engine.getTotalStationLevel();
    const props = [
      { key: 'prop_blossom_branch', cls: 'blossom', minLv: 0 },
      { key: 'prop_hanging_lamp', cls: 'lamp', minLv: 0 },
      { key: 'prop_plant_pot', cls: 'plant', minLv: 0 },
      { key: 'prop_menu_board', cls: 'menuboard', minLv: 5 },
      { key: 'prop_a_board', cls: 'aboard', minLv: 15 },
      { key: 'prop_neon_fruit', cls: 'neon', minLv: 25 },
      { key: 'prop_gold_garland', cls: 'garland', minLv: 35 },
      { key: 'prop_vip_chandelier', cls: 'chandelier', minLv: 50 },
      { key: 'prop_flower_arch', cls: 'flowerarch', minLv: 70 },
      { key: 'prop_dessert_tower', cls: 'desserttower', minLv: 90 },
      { key: 'prop_carpet_royal', cls: 'carpet', minLv: 120 },
    ];
    this.el.cafePropsLayer.innerHTML = props
      .filter((p) => totalLv >= p.minLv)
      .map((p) => {
        const src = assetRegistry.getProp(p.key);
        return src ? `<img src="${src}" class="cafe-prop ${p.cls}" alt="" draggable="false" />` : '';
      })
      .join('');
  }

  _applyI18n() {
    const lang = this.engine.state.lang || 'ko';
    document.documentElement.lang = lang;
    document.title = this.t('appTitle');
    this.el.branchBadge.title = this.t('branchesTitle');
    if (this.el.photoBtn) this.el.photoBtn.title = this.t('photoTitle');
    if (this.el.helpBtn) this.el.helpBtn.title = this.t('helpBtn');
    this.el.settingsBtn.title = this.t('settingsTitle');
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      node.textContent = this.t(node.dataset.i18n);
    });
    this.el.harvestLabel.textContent = this.t('harvest');
    this.el.missionTag.textContent = this.t('missionLabel');
    this.el.missionClaimBtn.textContent = this.t('claim');
  }

  _renderHUD() {
    const s = this.engine.state;
    const cps = this.engine.getTotalIncomePerSec();
    this.el.coins.textContent = formatNumber(s.coins);
    this.el.cps.textContent = `+${formatNumber(cps)}${this.t('perSec')}`;
    this.el.gems.textContent = formatNumber(s.gems);
    this.el.stars.textContent = formatNumber(s.prestigeStars);

    const b = BRANCHES[s.currentBranch];
    this.el.branchBadge.textContent = this.t('branchShort', b.id + 1);

    // Harvest cooldown indicator
    const cdLeft = Math.max(0, 1200 - (Date.now() - this.engine.lastHarvestTime));
    this.el.harvestCd.textContent = cdLeft > 0 ? `${(cdLeft / 1000).toFixed(1)}s` : '';
  }

  _renderMissionBar() {
    const cur = this.engine.getCurrentMission();
    if (!cur) {
      this.el.missionBar.classList.remove('ready');
      this.el.missionTitle.textContent = this.t('allMissionsDone');
      this.el.missionProg.textContent = '✨';
      this.el.missionClaimBtn.classList.add('hidden');
      return;
    }
    const lang = this.engine.state.lang;
    this.el.missionTitle.textContent = getMissionTitle(cur, lang);
    this.el.missionProg.textContent = `${cur.progress}/${cur.target}`;
    if (cur.completed) {
      this.el.missionBar.classList.add('ready');
      this.el.missionClaimBtn.classList.remove('hidden');
      this.el.missionProg.classList.add('hidden');
    } else {
      this.el.missionBar.classList.remove('ready');
      this.el.missionClaimBtn.classList.add('hidden');
      this.el.missionProg.classList.remove('hidden');
    }
  }

  _renderPopularMenu() {
    const pop = this.engine.state.popularMenu;
    if (!pop) return;
    const fam = FAMILIES.find((f) => f.id === pop.family) || FAMILIES[0];
    this.el.popularIcon.innerHTML = renderItemVisual({ family: pop.family, tier: pop.tier });
    this.el.popularLabel.textContent = `${this.t('popularLabel')} ×${pop.mult}`;
    this.el.popularName.textContent = getTierName(fam, pop.tier, this.engine.state.lang);
  }

  _renderStations() {
    const levels = this.engine.getStationLevels();
    const lang = this.engine.state.lang;
    this.el.stationsGrid.innerHTML = '';

    // Progressive reveal: show all unlocked stations + ONLY the next 1 locked station!
    // Keeps the cozy cafe background wide open and makes every unlock feel rewarding.
    const nextLockedIdx = levels.findIndex((lv) => (lv || 0) === 0);

    STATIONS.forEach((st, idx) => {
      const lv = levels[idx] || 0;
      const isHiddenFuture = lv === 0 && nextLockedIdx !== -1 && idx > nextLockedIdx;
      const cost = this.engine.getStationCost(idx);
      const canAfford = this.engine.state.coins >= cost;
      const card = document.createElement('div');
      card.className = `station-card ${lv === 0 ? 'locked' : ''} ${canAfford ? 'can-afford' : ''} ${isHiddenFuture ? 'hidden-future' : ''}`;
      card.dataset.stationIdx = idx;
      card.title = getStationName(st, lang);

      const propArt = assetRegistry.getStationPropArt(st.id);
      const eqCostume = COSTUMES.find((c) => c.id === this.engine.state.equippedCostume);
      let costumeHtml = '';
      if (lv > 0 && eqCostume) {
        const customHat = assetRegistry.getCostumeArt(eqCostume.id);
        costumeHtml = `<div class="staff-costume-overlay">${
          customHat ? `<img src="${customHat}" alt="" draggable="false" />` : eqCostume.svgFallback
        }</div>`;
      }
      card.innerHTML = `
        <div class="station-staff-wrap">
          ${propArt && lv > 0 ? `<img src="${propArt}" alt="" class="station-prop-bg" draggable="false" />` : ''}
          ${costumeHtml}
          <img src="${st.rabbitImg}" alt="${st.nameEn}" class="station-staff-img" draggable="false" />
          ${lv > 0 ? `<span class="station-lv-badge">Lv.${lv}</span>` : ''}
        </div>
        <div class="station-btn">${lv === 0 ? `🔒 ${formatNumber(cost)}` : `⬆ ${formatNumber(cost)}`}</div>
      `;

      card.addEventListener('click', () => {
        if (!isHiddenFuture) this.engine.upgradeStation(idx);
      });

      this.el.stationsGrid.appendChild(card);
    });
  }

  _renderStationAffordability() {
    const coins = this.engine.state.coins;
    const cards = this.el.stationsGrid.children;
    for (let i = 0; i < cards.length; i++) {
      const cost = this.engine.getStationCost(i);
      cards[i].classList.toggle('can-afford', coins >= cost);
    }
  }

  _triggerStaffCelebration(stationIdx) {
    const card = this.el.stationsGrid.children[stationIdx];
    if (!card) return;
    card.classList.remove('hop');
    void card.offsetWidth;
    card.classList.add('hop');

    const ringSrc = assetRegistry.getFxArt('fx_levelup_ring');
    if (ringSrc) {
      const ring = document.createElement('img');
      ring.src = ringSrc;
      ring.className = 'fx-levelup-ring';
      card.appendChild(ring);
      setTimeout(() => ring.remove(), 620);
    }

    const st = STATIONS[stationIdx];
    const lang = this.engine.state.lang;
    const quotes =
      lang === 'ko'
        ? st.quoteKo
        : lang === 'en'
          ? st.quoteEn
          : EXTRA_NAMES.quotes[lang] || st.quoteEn;
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    const bubble = document.createElement('div');
    bubble.className = 'speech-bubble';
    bubble.textContent = quote;
    card.appendChild(bubble);
    setTimeout(() => bubble.remove(), 1650);
  }

  _renderBoard(popIdx = null) {
    const board = this.engine.state.board;
    const pop = this.engine.state.popularMenu;
    const hint = this.engine.hintPair;
    this.el.mergeBoard.classList.toggle('rows-7', this.engine.state.boardRows >= 7);
    this.el.mergeBoard.innerHTML = '';

    board.forEach((item, idx) => {
      const tile = document.createElement('div');
      tile.className = 'tile';
      tile.dataset.idx = idx;

      if (this.engine.selectedTile === idx) tile.classList.add('selected');
      if (popIdx === idx) tile.classList.add('merge-pop');
      if (hint && (hint[0] === idx || hint[1] === idx)) tile.classList.add('hint-wiggle');

      if (item) {
        if (pop && !item.isLuckyGift && pop.family === item.family && pop.tier === item.tier) {
          tile.classList.add('popular-match');
        }
        tile.innerHTML = `
          ${renderItemVisual(item)}
          ${
            item.isLuckyGift
              ? `<span class="tier-badge tier-high">GIFT</span>`
              : `<span class="tier-badge ${item.tier >= 5 ? 'tier-high' : ''}">L${item.tier}</span>`
          }
        `;
        tile.draggable = !item.isLuckyGift;
      }

      // Unified Touch + Mouse Pointer Drag & Tap handler
      tile.addEventListener('pointerdown', (e) => {
        if (e.button && e.button !== 0) return;
        const startX = e.clientX;
        const startY = e.clientY;
        const hasDraggableItem = !!(item && !item.isLuckyGift);
        let dragging = false;
        let ghost = null;
        let hoveredEl = null;

        const onMove = (ev) => {
          if (!hasDraggableItem) return;
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!dragging && Math.hypot(dx, dy) > 10) {
            dragging = true;
            tile.classList.add('drag-origin');
            ghost = document.createElement('div');
            ghost.className = 'drag-ghost';
            ghost.innerHTML = renderItemVisual(item);
            document.body.appendChild(ghost);
          }
          if (dragging && ghost) {
            ghost.style.left = `${ev.clientX}px`;
            ghost.style.top = `${ev.clientY}px`;
            const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.tile');
            if (hoveredEl && hoveredEl !== el) hoveredEl.classList.remove('drag-over');
            hoveredEl = el && el !== tile ? el : null;
            if (hoveredEl) hoveredEl.classList.add('drag-over');
          }
        };

        const onUp = (ev) => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          tile.classList.remove('drag-origin');
          if (hoveredEl) hoveredEl.classList.remove('drag-over');
          if (ghost) ghost.remove();

          if (dragging) {
            const dropEl = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.tile');
            if (dropEl && dropEl.dataset.idx !== undefined) {
              const targetIdx = Number(dropEl.dataset.idx);
              if (!Number.isNaN(targetIdx) && targetIdx !== idx) {
                this.engine.dragDropTile(idx, targetIdx);
              }
            }
          } else {
            this.engine.tapTile(idx);
          }
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });

      this.el.mergeBoard.appendChild(tile);
    });
    this._updateFtueGuide();
  }

  // 90s FTUE Guide Hand (automatically disappears after first delivery)
  _updateFtueGuide() {
    const loginVisible = this.el.loginOverlay && !this.el.loginOverlay.classList.contains('hidden');
    if (loginVisible || this.activeModal || this.engine.state.stats.deliveries >= 1) {
      if (this.ftueHandEl) {
        this.ftueHandEl.remove();
        this.ftueHandEl = null;
      }
      return;
    }

    let targetEl = null;
    const st0Lv = this.engine.getStationLevels()[0] || 0;
    if (st0Lv < 2 && this.engine.state.coins >= this.engine.getStationCost(0)) {
      targetEl = this.el.stationsGrid.children[0];
    } else if (this.engine.state.stats.merges < 1) {
      const pair = this.engine.findValidMergePair(1);
      if (pair) {
        const pick = this.engine.selectedTile === pair[0] ? pair[1] : pair[0];
        targetEl = this.el.mergeBoard.children[pick];
      }
    } else if (this.engine.state.stats.deliveries < 1) {
      const l2Idx = this.engine.state.board.findIndex((it) => it && !it.isLuckyGift && it.tier >= 2);
      if (l2Idx >= 0) {
        targetEl =
          this.engine.selectedTile === l2Idx
            ? this.el.deliverBtn
            : this.el.mergeBoard.children[l2Idx];
      }
    }

    if (!targetEl) {
      if (this.ftueHandEl) {
        this.ftueHandEl.remove();
        this.ftueHandEl = null;
      }
      return;
    }

    if (!this.ftueHandEl) {
      this.ftueHandEl = document.createElement('div');
      this.ftueHandEl.className = 'ftue-hand';
      const touchSrc = assetRegistry.getUiArt('ui_ic_touch');
      this.ftueHandEl.innerHTML = touchSrc ? `<img src="${touchSrc}" alt="" />` : '👆';
      document.body.appendChild(this.ftueHandEl);
    }
    const r = targetEl.getBoundingClientRect();
    this.ftueHandEl.style.left = `${r.left + r.width * 0.78}px`;
    this.ftueHandEl.style.top = `${r.top + r.height * 0.88}px`;
  }

  _renderDeliverButton() {
    const sel = this.engine.selectedTile;
    const item = sel !== null ? this.engine.state.board[sel] : null;
    if (item && !item.isLuckyGift && item.tier >= 2) {
      const val = this.engine.getDeliveryValue(item);
      this.el.deliverBtn.disabled = false;
      this.el.deliverLabel.textContent = `${this.t('deliver')} +${formatNumber(val)}`;
    } else {
      this.el.deliverBtn.disabled = true;
      this.el.deliverLabel.textContent = this.t('deliver');
    }
  }

  _renderComboAndBoosts() {
    const now = Date.now();
    const isFever = this.engine.isFeverActive();
    this.el.mergeSection.classList.toggle('fever', isFever);

    if (isFever) {
      const leftSec = Math.max(0, (this.engine.state.feverEndsAt - now) / 1000);
      this.el.comboBarFill.style.width = `${Math.min(100, (leftSec / 10) * 100)}%`;
      this.el.comboText.textContent = `🔥 FEVER ×2 (${leftSec.toFixed(1)}s)`;
    } else {
      const c = this.engine.state.comboCount;
      this.el.comboBarFill.style.width = `${Math.min(100, (c / 5) * 100)}%`;
      this.el.comboText.textContent =
        c > 0 ? `✨ ${this.t('combo')} ${c}/5` : `${this.t('combo')} 0/5`;
    }

    // Active Boost Pills
    let pillsHtml = '';
    if (isFever) {
      const s = Math.ceil((this.engine.state.feverEndsAt - now) / 1000);
      pillsHtml += `<div class="boost-pill">🔥 FEVER ×2 · ${s}s</div>`;
    }
    if (this.engine.isIncomeBoostActive()) {
      const s = Math.ceil((this.engine.state.incomeBoostEndsAt - now) / 1000);
      pillsHtml += `<div class="boost-pill">⚡ RUSH ×2 · ${s}s</div>`;
    }
    this.el.boostPills.innerHTML = pillsHtml;

    // 48H Mini Event Pill
    if (this.el.eventPill) {
      const ev = this.engine.getActiveEvent();
      const hrs = Math.floor(ev.remainingSec / 3600);
      const mins = Math.floor((ev.remainingSec % 3600) / 60);
      const hasClaimable = EVENT_MILESTONES.some(
        (m) => ev.points >= m.reqPoints && !ev.claimedSteps.includes(m.step)
      );
      this.el.eventPill.textContent = `${ev.theme.icon} ${hrs}h${String(mins).padStart(2, '0')}m`;
      this.el.eventPill.classList.toggle('has-reward', hasClaimable);
    }
  }

  _renderBadges() {
    const discoveredCount = Object.keys(this.engine.state.discovered).length;
    this.el.badgeRecipes.textContent = `${discoveredCount}/32`;

    const canUpgradeAnyMgr = MANAGERS.some(
      (m) =>
        (this.engine.state.managers[m.id]?.shards || 0) >= 20 &&
        (this.engine.state.managers[m.id]?.level || 0) < m.maxLevel
    );
    this.el.badgeManagers.classList.toggle('hidden', !canUpgradeAnyMgr);
  }

  // --- Enhancement #1: Parabolic Delivery Flight from Board to Store ---
  _animateParabolicDelivery(tileIdx, item, reward, isPopular) {
    const tileEl = this.el.mergeBoard.children[tileIdx];
    const storeRect = this.el.storeView.getBoundingClientRect();
    if (!tileEl) return;

    const startRect = tileEl.getBoundingClientRect();
    const flyer = document.createElement('div');
    flyer.className = 'flying-delivery';
    flyer.innerHTML = renderItemVisual(item);
    flyer.style.left = `${startRect.left + startRect.width / 2 - 23}px`;
    flyer.style.top = `${startRect.top + startRect.height / 2 - 23}px`;
    document.body.appendChild(flyer);

    // Target station matching family
    const targetStationIdx = Math.max(
      0,
      STATIONS.findIndex((s) => s.family === item.family)
    );
    const targetCard = this.el.stationsGrid.children[targetStationIdx];
    const targetRect = targetCard ? targetCard.getBoundingClientRect() : storeRect;

    requestAnimationFrame(() => {
      flyer.style.left = `${targetRect.left + targetRect.width / 2 - 23}px`;
      flyer.style.top = `${targetRect.top + targetRect.height / 2 - 23}px`;
      flyer.style.transform = 'scale(1.25)';
    });

    setTimeout(() => {
      flyer.remove();
      this._triggerStaffCelebration(targetStationIdx);
      const pop = document.createElement('div');
      pop.className = `float-pop ${isPopular ? 'popular' : ''}`;
      pop.textContent = isPopular
        ? `🌟 ×3 +🪙${formatNumber(reward)} +💎3!`
        : `+🪙${formatNumber(reward)}`;
      pop.style.left = `${targetRect.left - storeRect.left + targetRect.width / 2}px`;
      pop.style.top = `${Math.max(36, targetRect.top - storeRect.top)}px`;
      this.el.fxLayer.appendChild(pop);
      setTimeout(() => pop.remove(), 1050);
    }, 450);
  }

  _spawnMergeSparkle(tileIdx) {
    const src = assetRegistry.getFxArt('fx_sparkle');
    const tileEl = this.el.mergeBoard.children[tileIdx];
    if (!src || !tileEl) return;
    const rect = tileEl.getBoundingClientRect();
    const img = document.createElement('img');
    img.src = src;
    img.className = 'fx-sparkle-burst';
    img.style.left = `${rect.left + rect.width / 2}px`;
    img.style.top = `${rect.top + rect.height / 2}px`;
    document.body.appendChild(img);
    setTimeout(() => img.remove(), 480);
  }

  _spawnBoardFloatPop(tileIdx, text) {
    const tileEl = this.el.mergeBoard.children[tileIdx];
    if (!tileEl) return;
    const rect = tileEl.getBoundingClientRect();
    const storeRect = this.el.storeView.getBoundingClientRect();
    const pop = document.createElement('div');
    pop.className = 'float-pop';
    pop.textContent = text;
    pop.style.left = `${rect.left - storeRect.left + rect.width / 2}px`;
    pop.style.top = `${storeRect.height - 16}px`;
    this.el.fxLayer.appendChild(pop);
    setTimeout(() => pop.remove(), 900);
  }

  // --- Enhancement #3: Walking Fruit Rabbit Customers ---
  _startGuestRabbitSpawner() {
    const spawnGuest = () => {
      if (this.el.customerLane.children.length >= 4) return;
      const imgSrc = GUEST_RABBITS[Math.floor(Math.random() * GUEST_RABBITS.length)];
      const fromLeft = Math.random() < 0.5;
      const guest = document.createElement('div');
      guest.className = 'guest-rabbit';
      guest.style.left = fromLeft ? '-38px' : 'calc(100% + 10px)';
      guest.innerHTML = `<img src="${imgSrc}" alt="guest" draggable="false" />`;
      this.el.customerLane.appendChild(guest);

      const stopX = 14 + Math.random() * 70;
      requestAnimationFrame(() => {
        guest.style.left = `${stopX}%`;
      });

      // Pause briefly, emit happy heart, then walk out
      setTimeout(() => {
        const heart = document.createElement('div');
        heart.className = 'guest-heart';
        heart.textContent = Math.random() < 0.5 ? '💖' : '✨';
        guest.appendChild(heart);
      }, 4200);

      setTimeout(() => {
        guest.style.left = fromLeft ? 'calc(100% + 40px)' : '-44px';
      }, 6200);

      setTimeout(() => guest.remove(), 10800);
    };

    spawnGuest();
    setInterval(spawnGuest, 3200);
  }

  showToast(message, durationMs = 2000) {
    this.el.toast.textContent = message;
    this.el.toast.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.el.toast.classList.add('hidden');
    }, durationMs);
  }

  // --- Modals ---
  openModal(name) {
    this.activeModal = name;
    this.el.modalBackdrop.classList.remove('hidden');
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === name);
    });
    this._renderModalContent(name);
  }

  closeModal() {
    this.activeModal = null;
    this.el.modalBackdrop.classList.add('hidden');
    document.querySelectorAll('.nav-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === 'cafe');
    });
  }

  _renderModalContent(name) {
    const body = this.el.modalBody;
    body.innerHTML = '';

    if (name === 'recipes') this._buildRecipesModal(body);
    else if (name === 'managers') this._buildManagersModal(body);
    else if (name === 'shop') this._buildShopModal(body);
    else if (name === 'branches') this._buildBranchesModal(body);
    else if (name === 'event') this._buildEventModal(body);
    else if (name === 'help') this._buildHelpModal(body);
    else if (name === 'offline') this._buildOfflineModal(body);
    else if (name === 'settings') this._buildSettingsModal(body);
  }

  _buildRecipesModal(body) {
    const lang = this.engine.state.lang;
    const unlockedHealth = this.engine.state.unlockedHealthRecipes || [1, 2];
    const healthTabLabels = {
      ko: [`머지 메뉴 (32)`, `건강 비법서 (${unlockedHealth.length}/52)`],
      en: [`Merge (32)`, `Health Juices (${unlockedHealth.length}/52)`],
      ja: [`マージ (32)`, `健康ジュース (${unlockedHealth.length}/52)`],
      zh: [`合成菜单 (32)`, `健康果汁 (${unlockedHealth.length}/52)`],
      vi: [`Ghép món (32)`, `Nước ép khỏe (${unlockedHealth.length}/52)`],
    };
    const [tab1, tab2] = healthTabLabels[lang] || healthTabLabels.en;

    this.el.modalTitle.textContent = this.t('recipeTitle');

    // If viewing a specific Health Juice Recipe detail card
    if (this.selectedHealthRecipeId) {
      const r = getLocalizedOrbRecipe(this.selectedHealthRecipeId, lang);
      const backLabel = { ko: '← 목록으로', en: '← Back', ja: '← 戻る', zh: '← 返回列表', vi: '← Quay lại' }[lang] || '← Back';
      const ingLabel = { ko: '재료', en: 'Ingredients', ja: '材料', zh: '材料', vi: 'Nguyên liệu' }[lang] || 'Ingredients';
      const nutLabel = { ko: '영양소', en: 'Nutrition', ja: '栄養素', zh: '营养成分', vi: 'Dinh dưỡng' }[lang] || 'Nutrition';

      body.innerHTML = `
        <button id="btn-health-back" class="action-pill-btn" style="align-self:flex-start;">${backLabel}</button>
        <div class="health-detail-box">
          <div style="font-size:32px; text-align:center;">${r.emoji}</div>
          <div style="font-size:16px; font-weight:900; text-align:center;">${r.name}</div>
          <span class="health-detail-tag">${r.category}</span>
          <div style="font-size:13px; font-weight:800; color:#458E5E;">${r.benefitTitle}</div>
          <div class="card-sub"><strong>${ingLabel}:</strong> ${r.ingredients}</div>
          <div class="card-sub"><strong>${nutLabel}:</strong> ${r.nutrition}</div>
          <p class="health-detail-desc">${r.description}</p>
        </div>
      `;
      body.querySelector('#btn-health-back').addEventListener('click', () => {
        this.selectedHealthRecipeId = null;
        this._renderModalContent('recipes');
      });
      return;
    }

    // 2-Tab Bar
    const tabBar = document.createElement('div');
    tabBar.className = 'subtab-bar';
    tabBar.innerHTML = `
      <button class="subtab-btn ${this.recipeSubTab === 'merge' ? 'active' : ''}" data-sub="merge">${tab1}</button>
      <button class="subtab-btn ${this.recipeSubTab === 'health' ? 'active' : ''}" data-sub="health">${tab2}</button>
    `;
    tabBar.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.recipeSubTab = btn.dataset.sub;
        this._renderModalContent('recipes');
      });
    });
    body.appendChild(tabBar);

    if (this.recipeSubTab === 'health') {
      const bonusBanner = document.createElement('div');
      bonusBanner.className = 'card-sub';
      bonusBanner.style.cssText = 'text-align:center; font-weight:800; color:#458E5E; padding:2px 0;';
      bonusBanner.textContent = `${this.t('recipeBonus')}: +${unlockedHealth.length}% (${unlockedHealth.length}/${ORB_RECIPES.length})`;
      body.appendChild(bonusBanner);

      const lockedHint = { ko: '매장 수입 +1%', en: '+1% Cafe Income', ja: 'カフェ収入 +1%', zh: '门店收益 +1%', vi: 'Thu nhập quán +1%' }[lang] || '+1% Cafe Income';
      ORB_RECIPES.forEach((raw) => {
        const isUnlocked = unlockedHealth.includes(raw.id);
        const r = getLocalizedOrbRecipe(raw.id, lang);
        const card = document.createElement('div');
        card.className = `health-recipe-card ${isUnlocked ? '' : 'locked'}`;
        card.innerHTML = `
          <span class="health-emoji">${isUnlocked ? r.emoji : '🔒'}</span>
          <div style="min-width:0; flex:1;">
            <div class="card-title">${isUnlocked ? r.name : `#${raw.id} ???`}</div>
            <div class="card-sub">${isUnlocked ? r.benefitTitle : lockedHint}</div>
          </div>
          ${isUnlocked ? '<span style="font-size:12px; font-weight:900; color:#C8A46A;">›</span>' : ''}
        `;
        if (isUnlocked) {
          card.addEventListener('click', () => {
            this.selectedHealthRecipeId = raw.id;
            this._renderModalContent('recipes');
          });
        }
        body.appendChild(card);
      });
      return;
    }

    FAMILIES.forEach((fam, fIdx) => {
      const multPct = Math.round((this.engine.getRecipeIncomeMultiplier(fam.id) - 1) * 100);
      const block = document.createElement('div');
      block.className = 'recipe-family-block';
      block.innerHTML = `
        <div class="recipe-family-head">
          <span>${getFamilyName(fam, lang)}</span>
          <span style="color:#62B57D;">${this.t('recipeBonus')} +${multPct}%</span>
        </div>
        <div class="recipe-grid-8">
          ${fam.tiers
            .map((t) => {
              const found = !!this.engine.state.discovered[`${fam.id}_${t.level}`];
              return `
                <div class="recipe-slot ${found ? '' : 'unknown'}" data-health-id="${fIdx * 8 + t.level}">
                  <div class="recipe-slot-art">${renderItemVisual({ family: fam.id, tier: t.level })}</div>
                  <div class="recipe-slot-name">${found ? getTierName(fam, t.level, lang) : `L${t.level} ???`}</div>
                </div>`;
            })
            .join('')}
        </div>
      `;
      block.querySelectorAll('.recipe-slot:not(.unknown)').forEach((slot) => {
        slot.style.cursor = 'pointer';
        slot.addEventListener('click', () => {
          this.selectedHealthRecipeId = Number(slot.dataset.healthId) || 1;
          this._renderModalContent('recipes');
        });
      });
      body.appendChild(block);
    });
  }

  _buildManagersModal(body) {
    this.el.modalTitle.textContent = this.t('managersTitle');
    const lang = this.engine.state.lang;
    const subLabels = {
      ko: ['매니저 & 알바', '코스튬 (모자)', '인테리어'],
      en: ['Managers', 'Costumes', 'Interior'],
      ja: ['スタッフ', 'コスチューム', 'インテリア'],
      zh: ['店长与兼职', '装扮帽子', '门店装修'],
      vi: ['Quản lý', 'Trang phục', 'Nội thất'],
    }[lang] || ['Managers', 'Costumes', 'Interior'];

    const tabBar = document.createElement('div');
    tabBar.className = 'subtab-bar';
    tabBar.style.gridTemplateColumns = 'repeat(3, 1fr)';
    tabBar.innerHTML = `
      <button class="subtab-btn ${this.managerSubTab === 'managers' ? 'active' : ''}" data-sub="managers">${subLabels[0]}</button>
      <button class="subtab-btn ${this.managerSubTab === 'costumes' ? 'active' : ''}" data-sub="costumes">${subLabels[1]}</button>
      <button class="subtab-btn ${this.managerSubTab === 'interior' ? 'active' : ''}" data-sub="interior">${subLabels[2]}</button>
    `;
    tabBar.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.managerSubTab = btn.dataset.sub;
        this._renderModalContent('managers');
      });
    });
    body.appendChild(tabBar);

    if (this.managerSubTab === 'costumes') {
      const owned = this.engine.state.ownedCostumes || [];
      const eq = this.engine.state.equippedCostume;
      const incomeBonusFmt = {
        ko: (p) => `매장 수입 +${p}%`,
        en: (p) => `+${p}% Cafe Income`,
        ja: (p) => `カフェ収入 +${p}%`,
        zh: (p) => `门店收益 +${p}%`,
        vi: (p) => `Thu nhập quán +${p}%`,
      }[lang] || ((p) => `+${p}% Cafe Income`);

      COSTUMES.forEach((c) => {
        const isOwned = owned.includes(c.id);
        const isEq = eq === c.id;
        const customHat = assetRegistry.getCostumeArt(c.id);
        const canBuy = !isOwned && !c.eventExclusive && this.engine.state.gems >= c.costGems;
        const btnTxt = isEq
          ? { ko: '착용 중', en: 'Equipped', ja: '着用中', zh: '已佩戴', vi: 'Đang đội' }[lang] || 'Equipped'
          : isOwned
            ? { ko: '착용', en: 'Equip', ja: '着用', zh: '佩戴', vi: 'Đội' }[lang] || 'Equip'
            : c.eventExclusive
              ? { ko: '이벤트 한정', en: 'Event Only', ja: 'イベント', zh: '活动限定', vi: 'Sự kiện' }[lang] || 'Event'
              : `💎 ${c.costGems}`;

        const row = document.createElement('div');
        row.className = 'card-row';
        row.innerHTML = `
          <div class="card-row-left">
            <div style="width:42px;height:36px;display:grid;place-items:center;">
              ${customHat ? `<img src="${customHat}" style="max-width:100%;max-height:100%;" />` : c.svgFallback}
            </div>
            <div>
              <div class="card-title">${c.name[lang] || c.name.en}</div>
              <div class="card-sub">${incomeBonusFmt(c.bonusPct)}</div>
            </div>
          </div>
          <button class="action-pill-btn ${isEq ? 'pink' : isOwned ? '' : 'gold'}" ${isOwned || canBuy ? '' : 'disabled'}>${btnTxt}</button>
        `;
        row.querySelector('button').addEventListener('click', () => this.engine.buyOrEquipCostume(c.id));
        body.appendChild(row);
      });
      return;
    }

    if (this.managerSubTab === 'interior') {
      const totalLv = this.engine.getTotalStationLevel();
      const curMs = this.engine.getInteriorMilestone();
      const stLabels = {
        ko: { total: '코너 합계', active: '적용 중', done: '달성' },
        en: { total: 'Total Station', active: 'ACTIVE', done: 'DONE' },
        ja: { total: 'コーナー合計', active: '適用中', done: '達成' },
        zh: { total: '摊位总等级', active: '生效中', done: '已达成' },
        vi: { total: 'Tổng cấp quầy', active: 'ĐANG BẬT', done: 'XONG' },
      }[lang] || { total: 'Total Station', active: 'ACTIVE', done: 'DONE' };

      INTERIOR_MILESTONES.forEach((m) => {
        const unlocked = totalLv >= m.reqTotalLv;
        const propSrc = assetRegistry.getProp(m.propKey);
        const lockSrc = assetRegistry.getUiArt('ui_ic_lock');
        const row = document.createElement('div');
        row.className = 'card-row';
        row.style.opacity = unlocked ? '1' : '0.82';
        row.innerHTML = `
          <div class="card-row-left">
            <div class="interior-thumb ${unlocked ? '' : 'locked'}">
              ${propSrc ? `<img src="${propSrc}" alt="" />` : `<span style="font-size:20px;">${unlocked ? '✨' : '🔒'}</span>`}
              ${!unlocked ? `<span class="interior-lock-badge">${lockSrc ? `<img src="${lockSrc}" alt="" />` : '🔒'}</span>` : ''}
            </div>
            <div>
              <div class="card-title">Lv.${m.tier} · ${m.name[lang] || m.name.en}</div>
              <div class="card-sub">${stLabels.total} Lv.${totalLv}/${m.reqTotalLv} · +${m.bonusPct}%</div>
            </div>
          </div>
          <span style="font-size:11px;font-weight:900;color:${unlocked ? '#458E5E' : '#9A856F'};">
            ${curMs.tier === m.tier ? stLabels.active : unlocked ? stLabels.done : `Lv.${m.reqTotalLv}`}
          </span>
        `;
        body.appendChild(row);
      });
      return;
    }

    MANAGERS.forEach((m) => {
      const st = this.engine.state.managers[m.id] || { level: 0, shards: 0 };
      const isMax = st.level >= m.maxLevel;
      const canUp = !isMax && st.shards >= 20;
      const mTxt = getManagerText(m, lang);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div class="card-row-left">
          <img src="${m.rabbitImg}" class="card-avatar" />
          <div>
            <div class="card-title">${mTxt.name} <span style="color:#E09F1F;">Lv.${st.level}</span></div>
            <div class="card-sub">${mTxt.desc}</div>
            <div class="card-sub">${this.t('shards')}: ${st.shards}/20</div>
          </div>
        </div>
        <button class="action-pill-btn" ${canUp ? '' : 'disabled'}>${isMax ? this.t('maxLv') : this.t('upgrade')}</button>
      `;
      row.querySelector('button').addEventListener('click', () => this.engine.upgradeManager(m.id));
      body.appendChild(row);
    });

    const albaHead = document.createElement('div');
    albaHead.className = 'section-label';
    albaHead.textContent = this.t('albaTitle');
    body.appendChild(albaHead);

    ALBA_TIERS.forEach((a) => {
      const owned = this.engine.state.albaLevel >= a.level;
      const canBuy = !owned && this.engine.state.gems >= a.costGems;
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div class="card-row-left">
          <div>
            <div class="card-title">${getAlbaName(a, lang)}</div>
            <div class="card-sub">💎 ${a.costGems}</div>
          </div>
        </div>
        <button class="action-pill-btn gold" ${canBuy ? '' : 'disabled'}>${owned ? this.t('hired') : this.t('hire')}</button>
      `;
      row.querySelector('button').addEventListener('click', () => this.engine.buyAlba(a.level));
      body.appendChild(row);
    });
  }

  _buildShopModal(body) {
    this.el.modalTitle.textContent = this.t('navShop');
    const lang = this.engine.state.lang;

    const bHead = document.createElement('div');
    bHead.className = 'section-label';
    bHead.textContent = this.t('boostTitle');
    body.appendChild(bHead);

    const boosts = [
      { kind: 'fever', uiKey: 'ui_ic_booster', icon: '🔥', title: this.t('boostFever') },
      { kind: 'income', uiKey: 'ui_ic_speedup', icon: '⚡', title: this.t('boostIncome') },
      { kind: 'gems', uiKey: 'ui_ic_gem', icon: '💎', title: this.t('boostGems') },
      { kind: 'shards', uiKey: 'ui_ic_shard', icon: '🐰', title: this.t('boostShards') },
    ];
    boosts.forEach((b) => {
      const left = this.engine.getRemainingRewardedAds(b.kind);
      const icSrc = assetRegistry.getUiArt(b.uiKey);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div class="card-row-left">
          ${icSrc ? `<img src="${icSrc}" class="inline-ui-ic" alt="" />` : `<span style="font-size:24px;">${b.icon}</span>`}
          <div>
            <div class="card-title">${b.title}</div>
            <div class="card-sub">${this.t('dailyLeft', left)}</div>
          </div>
        </div>
        <button class="action-pill-btn pink" ${left > 0 ? '' : 'disabled'}>${this.t('watchAd')}</button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        this.engine.activateRewardedBoost(b.kind);
        this.closeModal();
      });
      body.appendChild(row);
    });

    const expRow = document.createElement('div');
    expRow.className = 'card-row';
    const expanded = this.engine.state.boardRows >= 7;
    expRow.innerHTML = `
      <div class="card-row-left">
        <span style="font-size:24px;">🧩</span>
        <div>
          <div class="card-title">${this.t('expandBoard')}</div>
          <div class="card-sub">💎 500</div>
        </div>
      </div>
      <button class="action-pill-btn gold" ${!expanded && this.engine.state.gems >= 500 ? '' : 'disabled'}>
        ${expanded ? 'MAX' : '💎500'}
      </button>
    `;
    expRow.querySelector('button').addEventListener('click', () => this.engine.expandBoard());
    body.appendChild(expRow);

    const iHead = document.createElement('div');
    iHead.className = 'section-label';
    iHead.textContent = this.t('iapHeader');
    body.appendChild(iHead);

    IAP_PRODUCTS.forEach((p) => {
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div class="card-row-left">
          <div>
            <div class="card-title">${getIapName(p, lang)}</div>
            <div class="card-sub">SKU: ${p.id}</div>
          </div>
        </div>
        <button class="action-pill-btn">${lang === 'ko' ? p.priceKo : p.priceEn}</button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        this.engine.purchaseIAP(p.id, (res) => {
          if (res && res.success) {
            this.showToast(`💎 ${getIapName(p, lang)} +${p.gems}💎`, 2200);
          } else if (res && res.unavailable) {
            this.showToast(this.t('iapSoon'), 2600);
          }
        });
      });
      body.appendChild(row);
    });
  }

  _buildBranchesModal(body) {
    this.el.modalTitle.textContent = this.t('branchesTitle');
    const lang = this.engine.state.lang;

    BRANCHES.forEach((b) => {
      const unlocked = this.engine.state.unlockedBranches.includes(b.id);
      const isCur = this.engine.state.currentBranch === b.id;
      const canUnlock = this.engine.canUnlockBranch(b.id);
      const bTxt = getBranchText(b, lang);
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div class="card-row-left">
          <div>
            <div class="card-title">${bTxt.name}</div>
            <div class="card-sub">${bTxt.sub}</div>
            ${
              !unlocked
                ? `<div class="card-sub">${this.t(
                    'reqLine',
                    formatNumber(b.reqCoins),
                    this.engine.getDiscoveredSignatureCount(),
                    b.reqSignatures,
                    this.engine.getActiveManagerCount(),
                    b.reqManagers
                  )}</div>`
                : ''
            }
          </div>
        </div>
        <button class="action-pill-btn ${isCur ? '' : 'gold'}" ${isCur || (!unlocked && !canUnlock) ? 'disabled' : ''}>
          ${isCur ? this.t('currentBranch') : unlocked ? this.t('moveBranch') : this.t('unlock')}
        </button>
      `;
      row.querySelector('button').addEventListener('click', () => {
        this.engine.selectOrUnlockBranch(b.id);
      });
      body.appendChild(row);
    });

    const prestigeTitle = {
      ko: '프레스티지 스타',
      en: 'Prestige Stars',
      ja: 'プレステージスター',
      zh: '声望星',
      vi: 'Sao Danh Vọng',
    }[lang] || 'Prestige Stars';
    const pendingStars = this.engine.getPendingPrestigeStars();
    const pRow = document.createElement('div');
    pRow.className = 'card-row';
    pRow.innerHTML = `
      <div class="card-row-left">
        <div>
          <div class="card-title">⭐ ${prestigeTitle} (${this.engine.state.prestigeStars})</div>
          <div class="card-sub">${this.t('prestigeSub', this.engine.state.prestigeStars * 2, pendingStars)}</div>
        </div>
      </div>
      <button class="action-pill-btn pink" ${pendingStars > 0 ? '' : 'disabled'}>${this.t('prestigeBtn')}</button>
    `;
    pRow.querySelector('button').addEventListener('click', () => this.engine.claimPrestige());
    body.appendChild(pRow);
  }

  _buildEventModal(body) {
    const lang = this.engine.state.lang;
    const ev = this.engine.getActiveEvent();
    const hrs = Math.floor(ev.remainingSec / 3600);
    const mins = Math.floor((ev.remainingSec % 3600) / 60);
    this.el.modalTitle.textContent = `${ev.theme.icon} ${ev.theme.name[lang] || ev.theme.name.en}`;

    const bannerArt = assetRegistry.getEventArt(ev.theme.bannerKey);
    if (bannerArt) {
      const img = document.createElement('img');
      img.src = bannerArt;
      img.className = 'event-banner-img';
      body.appendChild(img);
    }

    const head = document.createElement('div');
    head.className = 'card-row';
    head.style.flexDirection = 'column';
    head.style.alignItems = 'flex-start';
    head.innerHTML = `
      <div class="card-title">⏱️ ${hrs}h ${mins}m · ⭐ ${ev.points} pt</div>
      <div class="card-sub">${ev.theme.desc[lang] || ev.theme.desc.en}</div>
    `;
    body.appendChild(head);

    const evLbl = {
      ko: { step: '단계', done: '완료', hat: '봄꽃 화관!' },
      en: { step: 'Step', done: 'DONE', hat: 'Blossom Hat!' },
      ja: { step: 'ステップ', done: '完了', hat: '花かんむり!' },
      zh: { step: '阶段', done: '已领', hat: '樱花花环!' },
      vi: { step: 'Mốc', done: 'XONG', hat: 'Vòng Hoa!' },
    }[lang] || { step: 'Step', done: 'DONE', hat: 'Blossom Hat!' };

    EVENT_MILESTONES.forEach((ms) => {
      const claimed = ev.claimedSteps.includes(ms.step);
      const ready = !claimed && ev.points >= ms.reqPoints;
      const row = document.createElement('div');
      row.className = 'card-row';
      row.innerHTML = `
        <div class="card-row-left">
          <span style="font-size:20px;">${claimed ? '✅' : ms.rewardCostume ? '🌸' : '🎁'}</span>
          <div>
            <div class="card-title">${evLbl.step} ${ms.step} (${Math.min(ev.points, ms.reqPoints)}/${ms.reqPoints} pt)</div>
            <div class="card-sub">💎+${ms.rewardGems} · 🐰+${ms.rewardShards}${ms.rewardCostume ? ` · 🌸 ${evLbl.hat}` : ''}</div>
          </div>
        </div>
        <button class="action-pill-btn ${ready ? 'pink' : ''}" ${ready ? '' : 'disabled'}>
          ${claimed ? evLbl.done : this.t('claim')}
        </button>
      `;
      row.querySelector('button').addEventListener('click', () => this.engine.claimEventMilestone(ms.step));
      body.appendChild(row);
    });
  }

  _buildHelpModal(body) {
    this.el.modalTitle.textContent = `❓ ${this.t('helpTitle')}`;
    const steps = [
      { img: 'assets/rabbits/watermelon.png', title: this.t('helpStep1Title'), desc: this.t('helpStep1Desc') },
      { img: 'assets/item/item_cut_watermelon.webp', title: this.t('helpStep2Title'), desc: this.t('helpStep2Desc') },
      { img: 'assets/ui/ui_ic_booster.webp', title: this.t('helpStep3Title'), desc: this.t('helpStep3Desc') },
      { img: 'assets/costume/hat_chef.webp', title: this.t('helpStep4Title'), desc: this.t('helpStep4Desc') },
    ];
    body.innerHTML =
      steps
        .map(
          (st) => `
        <div class="help-step-card">
          <div class="help-step-art"><img src="${st.img}" alt="" /></div>
          <div>
            <div class="help-step-title">${st.title}</div>
            <div class="help-step-desc">${st.desc}</div>
          </div>
        </div>`
        )
        .join('') +
      `<button id="btn-help-ok" class="login-start-btn" style="margin-top:4px;">${this.t('helpOk')}</button>`;
    body.querySelector('#btn-help-ok').addEventListener('click', () => this.closeModal());
  }

  _buildOfflineModal(body) {
    this.el.modalTitle.textContent = this.t('offlineTitle');
    const off = this.engine.pendingOffline;
    if (!off) return;
    const mins = Math.max(1, Math.floor(off.seconds / 60));
    body.innerHTML = `
      <div style="text-align:center; padding:8px 4px;">
        <img src="assets/rabbits/watermelon.png" style="width:72px;height:72px;" />
        <p style="margin:6px 0; font-size:13px; font-weight:700;">${this.t('offlineDesc')}</p>
        <div style="font-size:12px; color:#8A6A52; margin-bottom:8px;">${this.t('offlineTime', mins)}</div>
        <div style="font-size:26px; font-weight:900; color:#D9820B; margin-bottom:14px;">+${formatNumber(off.coins)} C</div>
        <div style="display:flex; gap:8px; justify-content:center;">
          <button id="btn-off-1x" class="action-pill-btn">${this.t('offlineClaim')}</button>
          <button id="btn-off-2x" class="action-pill-btn pink" ${this.engine.getRemainingRewardedAds('offline_2x') > 0 ? '' : 'disabled'}>
            ${this.t('offlineClaim2x')} (${this.engine.getRemainingRewardedAds('offline_2x')}/3)
          </button>
        </div>
      </div>
    `;
    body.querySelector('#btn-off-1x').addEventListener('click', () => this.engine.claimOffline(false));
    body.querySelector('#btn-off-2x').addEventListener('click', () => this.engine.claimOffline(true));
  }

  _buildSettingsModal(body) {
    this.el.modalTitle.textContent = this.t('settingsTitle');
    const s = this.engine.state;
    const o2oLive = !!(this.bridge && this.bridge.remoteFlags && this.bridge.remoteFlags.o2o);
    const todayCodeDemo = this.engine.getTodayStoreCode('HCM1');
    const coupons = s.coupons || [];

    body.innerHTML = `
      <div class="section-label">${this.t('language')}</div>
      <div class="lang-grid">
        ${SUPPORTED_LANGS.map(
          (l) =>
            `<button class="lang-pill ${s.lang === l.code ? 'active' : ''}" data-lang="${l.code}">${l.label}</button>`
        ).join('')}
      </div>
      <div class="card-row">
        <div class="card-title">${this.t('sound')}</div>
        <button id="btn-toggle-sfx" class="action-pill-btn">${s.soundOn ? 'ON 🔊' : 'OFF 🔇'}</button>
      </div>
      <div class="card-row">
        <div class="card-title">${this.t('bgm')}</div>
        <button id="btn-toggle-bgm" class="action-pill-btn">${s.bgmOn !== false ? 'ON 🎵' : 'OFF 🔇'}</button>
      </div>
      <div class="card-row">
        <div class="card-title">${this.t('haptics')}</div>
        <button id="btn-toggle-haptics" class="action-pill-btn">${s.hapticsOn !== false ? 'ON 📳' : 'OFF 🔕'}</button>
      </div>
      <div class="section-label">${this.t('o2oPreview')}</div>
      <div class="o2o-notice-box">${this.t('o2oComingSoon')}</div>
      <div class="o2o-code-box">${coupons[0] ? coupons[0].code : this.engine.generateO2OCoupon('C')}</div>
      <div class="o2o-input-row">
        <input id="input-store-code" class="o2o-input" placeholder="${todayCodeDemo}" />
        <button id="btn-redeem-code" class="action-pill-btn gold">${this.t('storeCodeBtn')}</button>
      </div>
      <div class="card-sub" style="padding:0 4px;">${this.t('storeCodeHint', todayCodeDemo)}</div>
      <div class="card-row">
        <div class="card-title">❓ ${this.t('helpBtn')}</div>
        <button id="btn-open-help" class="action-pill-btn gold">${this.t('helpBtn')}</button>
      </div>
      <div class="card-row">
        <div class="card-title">${this.t('resetSave')}</div>
        <button id="btn-reset-save" class="action-pill-btn pink">${this.t('resetSave')}</button>
      </div>
    `;

    body.querySelectorAll('.lang-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        s.lang = btn.dataset.lang;
        s.langUserChosen = true;
        this.engine.save();
        this._renderAll();
        this._renderModalContent('settings');
      });
    });
    body.querySelector('#btn-toggle-sfx').addEventListener('click', () => {
      s.soundOn = !s.soundOn;
      this.sfx.enabled = s.soundOn;
      this.engine.save();
      this._renderModalContent('settings');
    });
    body.querySelector('#btn-toggle-bgm').addEventListener('click', () => {
      s.bgmOn = s.bgmOn === false ? true : false;
      this.sfx.setBgmEnabled(s.bgmOn);
      this.engine.save();
      this._renderModalContent('settings');
    });
    body.querySelector('#btn-toggle-haptics').addEventListener('click', () => {
      s.hapticsOn = s.hapticsOn === false ? true : false;
      this.sfx.hapticsEnabled = s.hapticsOn;
      if (s.hapticsOn) this.sfx.vibrate(20);
      this.engine.save();
      this._renderModalContent('settings');
    });
    body.querySelector('#btn-redeem-code').addEventListener('click', () => {
      const val = body.querySelector('#input-store-code').value;
      const res = this.engine.redeemStoreCode(val);
      if (res.ok) {
        this.showToast(this.t('storeCodeSuccess'), 2400);
        this._renderHUD();
      } else if (res.reason === 'already_claimed') {
        this.showToast(this.t('storeCodeDup'), 2000);
      } else {
        this.showToast(this.t('storeCodeInvalid'), 2000);
      }
    });
    body.querySelector('#btn-open-help').addEventListener('click', () => {
      this.openModal('help');
    });
    body.querySelector('#btn-reset-save').addEventListener('click', () => {
      if (confirm(this.t('resetConfirm'))) {
        this.engine.resetSave();
      }
    });
  }
}
