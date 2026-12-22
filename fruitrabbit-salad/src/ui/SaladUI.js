// FruitRabbit Salad Brawl — Complete Interactive UI Controller
import {
  ING,
  RECIPES,
  HERO_CLASSES,
  HEROES,
  EFF,
  EFF_KEYS,
  TIER,
  CHAPTERS,
  BOWL_STAGES,
  ingPrice,
  heroImgUrl,
  formatNum,
} from '../data/saladData.js';
import { foodImgUrl } from '../data/foodArt.js';
import { SUPPORTED_LANGS, getT } from '../data/i18n.js';
import { PhotoZone } from './PhotoZone.js?v=20261222pz';

export class SaladUI {
  constructor(engine, sfx) {
    this.engine = engine;
    this.sfx = sfx;
    this.photoZone = new PhotoZone(engine, sfx);
    this.activeTab = 'bowl';
    this.codexFilter = 'all';
    this.heroFilter = 'all';
    this.toastTimer = null;
    this.dragState = null;
    this._kcalAnimId = null;
  }

  t(k) { return getT(this.engine.meta.lang || 'ko', k); }
  isKo() { return (this.engine.meta.lang || 'ko') === 'ko'; }
  label(obj) {
    const lang = this.engine.meta.lang || 'ko';
    return obj[lang] || (lang === 'ko' ? obj.ko : obj.en) || obj.ko;
  }

  init() {
    this._bindStaticButtons();
    this._renderLoginLangs();
    this._applyLocale();
    this.renderAll();

    this.engine.subscribe((evt, payload) => {
      if (evt === 'toast') this.showToast(this.t(payload));
      else if (evt === 'toast_raw') this.showToast(payload);
      else if (evt === 'board_changed' || evt === 'shop_changed' || evt === 'run_changed' || evt === 'round_cleared' || evt === 'full_refresh') {
        this.renderAll();
      } else if (evt === 'card_opened') {
        this._openAssemblyCard(payload);
      } else if (evt === 'battle_started') {
        document.getElementById('card-overlay')?.classList.add('hidden');
        this.renderAll();
      } else if (evt === 'run_ended') {
        this._openResultModal(payload);
      } else if (evt === 'meta_changed' || evt === 'hud_dirty') {
        this.syncLiveHud();
      }
    });
  }

  _bindStaticButtons() {
    document.getElementById('btn-start-game')?.addEventListener('click', () => {
      this.sfx.startBgmOnGesture();
      this.sfx.tap();
      document.getElementById('login-overlay')?.classList.add('hidden');
    });

    document.getElementById('btn-speed')?.addEventListener('click', () => this.engine.toggleSpeed());

    document.getElementById('btn-restart')?.addEventListener('click', () => {
      this.sfx.tap();
      if (confirm(this.t('restartConfirm'))) {
        this.engine.resetRun(this.engine.meta.chapter || 1);
      }
    });

    document.getElementById('btn-photo')?.addEventListener('click', () => this.photoZone.open());
    document.getElementById('btn-help')?.addEventListener('click', () => this._openHelpModal());
    document.getElementById('btn-settings')?.addEventListener('click', () => this._openSettingsModal());
    document.getElementById('modal-close')?.addEventListener('click', () => this._closeModal());
    document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') this._closeModal();
    });

    document.getElementById('btn-rotate')?.addEventListener('click', () => this.engine.rotateSelected());
    document.getElementById('btn-sell')?.addEventListener('click', () => {
      if (this.engine.run.selectedUid) this.engine.sellItem(this.engine.run.selectedUid);
    });

    document.getElementById('btn-ult')?.addEventListener('click', () => this.engine.castUltimate());
    document.getElementById('btn-auto-ult')?.addEventListener('click', () => {
      this.engine.meta.autoUlt = !this.engine.meta.autoUlt;
      this.engine.save();
      this.sfx.tap();
      this.syncLiveHud();
    });

    document.getElementById('btn-reroll')?.addEventListener('click', () => this.engine.rerollShop());
    document.getElementById('btn-assemble')?.addEventListener('click', () => this.engine.openAssemblyCard());
    document.getElementById('btn-start-battle')?.addEventListener('click', () => this.engine.startRoundBattle());
    document.getElementById('btn-card-save')?.addEventListener('click', () => this._exportCardPng());

    document.querySelectorAll('#bottom-nav .nav-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.tab;
        this.sfx.tap();
        if (tab === 'bowl') {
          this._closeModal();
          this._setActiveTab('bowl');
        } else if (tab === 'codex') {
          this._setActiveTab('codex');
          this._openCodexModal();
        } else if (tab === 'hero') {
          this._setActiveTab('hero');
          this._openHeroModal();
        } else if (tab === 'chapter') {
          this._setActiveTab('chapter');
          this._openChapterModal();
        }
      });
    });

    // Global pointer handlers for bowl & shop drag-and-drop
    window.addEventListener('pointermove', (e) => this._onDragMove(e));
    window.addEventListener('pointerup', (e) => this._onDragEnd(e));
    window.addEventListener('pointercancel', (e) => this._onDragEnd(e));
  }

  _setActiveTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('#bottom-nav .nav-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
  }

  _renderLoginLangs() {
    const wrap = document.getElementById('login-langs');
    if (!wrap) return;
    wrap.innerHTML = '';
    for (const l of SUPPORTED_LANGS) {
      const btn = document.createElement('button');
      btn.className = `lang-btn ${this.engine.meta.lang === l.code ? 'active' : ''}`;
      btn.textContent = l.label;
      btn.addEventListener('click', () => {
        this.engine.meta.lang = l.code;
        this.engine.meta.langUserChosen = true;
        this.engine.save();
        this.sfx.tap();
        this._renderLoginLangs();
        this._applyLocale();
        this.renderAll();
      });
      wrap.appendChild(btn);
    }
  }

  _applyLocale() {
    document.title = this.t('appTitle');
    const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    set('login-title', this.t('appTitle'));
    set('login-sub', this.t('loginSub'));
    set('btn-start-game', `🥗 ${this.t('loginStart')}`);
    set('btn-back-portal', `← ${this.t('backToPortal')}`);
    set('btn-assemble', this.t('assembleBtn'));
    set('btn-start-battle', this.t('startBattleBtn'));
    set('btn-card-save', this.t('cardShare'));
    set('ac-title', this.t('cardTitle'));
    set('nav-lbl-bowl', this.t('navBowl'));
    set('nav-lbl-codex', this.t('navCodex'));
    set('nav-lbl-hero', this.t('navHero'));
    set('nav-lbl-chapter', this.t('navChapter'));
    set('btn-rotate', this.t('rotateBtn'));
    set('btn-sell', this.t('sellBtn'));
  }

  showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
  }

  // --- Main Render ---
  renderAll() {
    const shell = document.getElementById('app-shell');
    const inBattle = this.engine.run.phase === 'battle';
    shell?.classList.toggle('in-battle', inBattle);
    document.getElementById('sel-bar')?.classList.toggle('hidden', inBattle);
    document.getElementById('ult-bar')?.classList.toggle('hidden', !inBattle);

    this.syncLiveHud();
    this._renderCalorieBar();
    this._renderBowl();
    this._renderShop();
  }

  syncLiveHud() {
    const r = this.engine.run;
    const m = this.engine.meta;
    if (!r) return;
    const rEl = document.getElementById('hud-round');
    if (rEl) {
      rEl.textContent = r.endless ? `♾️ R${r.round}` : `R ${r.round}/${r.maxRounds}`;
      rEl.classList.toggle('endless', !!r.endless);
    }
    document.getElementById('hud-hp').textContent = `❤️ ${Math.ceil(r.freshness)}`;
    document.getElementById('hud-gold').textContent = `🪙 ${r.gold}`;
    document.getElementById('hud-seeds').textContent = `🌱 ${formatNum(m.seeds)}`;

    // Show notification dot on 10-Chapter tab if Daily Check-in is unclaimed!
    const att = this.engine.getAttendanceStatus();
    const chTab = document.querySelector('#bottom-nav .nav-tab[data-tab="chapter"]');
    if (chTab) chTab.classList.toggle('has-dot', !att.claimedToday);

    const spBtn = document.getElementById('btn-speed');
    if (spBtn) {
      spBtn.textContent = `${r.speed}×`;
      spBtn.classList.toggle('fast', r.speed > 1);
    }

    const badge = document.getElementById('battle-badge');
    if (badge) {
      const chName = this.isKo() ? r.chapter.ko : `${this.t('chapterPrefix').replace('{n}', r.chapter.n)} ${r.chapter.en}`;
      badge.textContent = `${chName} · R${r.round}`;
    }

    const rrBtn = document.getElementById('btn-reroll');
    if (rrBtn) rrBtn.innerHTML = `${this.t('rerollBtn')} <span>🪙${this.engine.getRerollCost()}</span>`;

    // Ultimate bar
    const pct = Math.min(100, Math.round(r.ultGauge));
    const fill = document.getElementById('ult-fill');
    const lbl = document.getElementById('ult-label');
    const uBtn = document.getElementById('btn-ult');
    if (fill) fill.style.width = `${pct}%`;
    if (lbl) lbl.textContent = pct >= 100 ? this.t('ultReady') : `${this.t('ultCharge')} ${pct}%`;
    if (uBtn) {
      uBtn.disabled = pct < 100;
      uBtn.classList.toggle('ready', pct >= 100);
    }
    const autoBtn = document.getElementById('btn-auto-ult');
    if (autoBtn) {
      autoBtn.classList.toggle('active', !!m.autoUlt);
      autoBtn.textContent = `${this.t('autoUlt')} ${m.autoUlt ? 'ON' : 'OFF'}`;
    }
  }

  _renderCalorieBar() {
    const ev = this.engine.evaluateBowl();
    const kcalEl = document.getElementById('cal-kcal');
    const bandEl = document.getElementById('cal-band');
    const recEl = document.getElementById('cal-recipe-count');
    const needle = document.getElementById('cal-needle');

    if (kcalEl) kcalEl.textContent = `${ev.kcal} kcal${ev.fiveColor ? ' 🌈' : ''}`;
    if (bandEl) {
      bandEl.textContent = `${ev.band.badge} ${this.label(ev.band)}`;
      bandEl.style.background = ev.band.id === 'light' ? '#DCFCE7' : ev.band.id === 'balanced' ? '#FEF3C7' : '#FFE4E6';
      bandEl.style.color = ev.band.id === 'light' ? '#166534' : ev.band.id === 'balanced' ? '#92400E' : '#9F1239';
    }
    if (recEl) {
      const unlocked = Object.keys(this.engine.meta.codex).length;
      recEl.textContent = ev.fired.length > 0 ? `⭐ ${ev.fired.length} · 📖 ${unlocked}/52` : `📖 ${unlocked}/52`;
    }
    if (needle) {
      const pct = Math.min(98, Math.max(2, (ev.kcal / 800) * 100));
      needle.style.left = `${pct}%`;
    }
  }

  _renderBowl() {
    const r = this.engine.run;
    const grid = document.getElementById('bowl-grid');
    if (!grid) return;

    const ev = this.engine.evaluateBowl();
    grid.style.setProperty('--bw', r.w);
    grid.style.setProperty('--bh', r.h);
    grid.innerHTML = '';

    // Background grid cells
    for (let row = 0; row < r.h; row++) {
      for (let col = 0; col < r.w; col++) {
        const cell = document.createElement('div');
        cell.className = 'bowl-cell';
        cell.dataset.col = col;
        cell.dataset.row = row;
        cell.style.gridColumn = `${col + 1}`;
        cell.style.gridRow = `${row + 1}`;
        grid.appendChild(cell);
      }
    }

    // Placed ingredients
    for (const it of r.items) {
      const d = ING[it.id];
      if (!d) continue;
      const [iw, ih] = this.engine.getItemSize(it.id, it.rot);
      const aura = ev.perItemBuffs.get(it.uid)?.auraCount || 0;

      const el = document.createElement('div');
      el.className = `bowl-item grp-${d.group} tier-${it.tier} ${r.selectedUid === it.uid ? 'selected' : ''} ${aura > 0 ? 'has-aura' : ''}`;
      el.style.gridColumn = `${it.col + 1} / span ${iw}`;
      el.style.gridRow = `${it.row + 1} / span ${ih}`;
      el.dataset.uid = it.uid;
      el.innerHTML = `
        <span class="bi-tier">L${it.tier}</span>
        <img src="${foodImgUrl(it.id)}" alt="${this.label(d)}" draggable="false" />
        <span class="bi-kcal">${d.kcal}</span>
      `;

      el.addEventListener('pointerdown', (e) => {
        if (this.engine.run.phase !== 'prep') return;
        e.preventDefault();
        this.engine.run.selectedUid = it.uid;
        this._updateSelectedBar();
        this._startDrag({ type: 'board', uid: it.uid, ingId: it.id, startX: e.clientX, startY: e.clientY, moved: false });
      });

      grid.appendChild(el);
    }

    this._updateSelectedBar();
  }

  _updateSelectedBar() {
    const r = this.engine.run;
    const it = r.items.find((x) => x.uid === r.selectedUid);
    const info = document.getElementById('sel-info');
    const rotBtn = document.getElementById('btn-rotate');
    const sellBtn = document.getElementById('btn-sell');
    if (!it) {
      if (info) info.textContent = this.t('selHint');
      if (rotBtn) rotBtn.disabled = true;
      if (sellBtn) { sellBtn.disabled = true; sellBtn.textContent = this.t('sellBtn'); }
      return;
    }
    const d = ING[it.id];
    const tDef = TIER[it.tier];
    const refund = Math.max(1, Math.floor(ingPrice(it.id) * 0.5 * it.tier));
    const canRot = d.size[0] !== d.size[1];
    if (info) info.textContent = `${this.label(d)} · ${this.label(tDef)} (L${it.tier}) · ${d.kcal} kcal`;
    if (rotBtn) rotBtn.disabled = !canRot;
    if (sellBtn) {
      sellBtn.disabled = false;
      sellBtn.textContent = `${this.t('sellBtn')} +${refund}🪙`;
    }
    // Highlight selected element without full re-render
    document.querySelectorAll('.bowl-item').forEach((el) => {
      el.classList.toggle('selected', Number(el.dataset.uid) === r.selectedUid);
    });
  }

  _renderShop() {
    const wrap = document.getElementById('shop-slots');
    if (!wrap) return;
    wrap.innerHTML = '';

    for (const slot of this.engine.run.shop) {
      const d = ING[slot.id];
      if (!d) continue;
      const hint = !slot.bought ? this.engine.getShopRecipeHint(slot.id) : null;

      const card = document.createElement('div');
      card.className = `shop-card ${slot.bought ? 'bought' : ''} ${slot.locked ? 'locked' : ''} ${hint?.type === 'complete' ? 'hint-complete' : ''}`;
      card.innerHTML = `
        ${hint ? `<span class="sc-hint ${hint.type === 'near' ? 'near' : ''}">${hint.type === 'complete' ? this.t('recipeReady') : `${this.t('recipeNear')} ${hint.have}/${hint.total}`}</span>` : ''}
        <span class="sc-size">${d.size[0]}×${d.size[1]}</span>
        <button class="sc-lock" title="Lock">${slot.locked ? '🔒' : '🔓'}</button>
        <img class="sc-img" src="${foodImgUrl(slot.id)}" alt="${this.label(d)}" draggable="false" />
        <div class="sc-name">${this.label(d)}</div>
        <div class="sc-meta">${d.kcal} kcal</div>
        <div class="sc-price">🪙 ${slot.price}</div>
      `;

      card.querySelector('.sc-lock')?.addEventListener('pointerdown', (e) => e.stopPropagation());
      card.querySelector('.sc-lock')?.addEventListener('click', (e) => {
        e.stopPropagation();
        this.engine.toggleShopLock(slot.idx);
      });

      card.addEventListener('pointerdown', (e) => {
        if (slot.bought || this.engine.run.phase !== 'prep') return;
        e.preventDefault();
        this._startDrag({ type: 'shop', slotIdx: slot.idx, ingId: slot.id, startX: e.clientX, startY: e.clientY, moved: false });
      });

      wrap.appendChild(card);
    }
  }

  // --- Pointer Drag & Drop (Board Move/Merge/Swap + Shop Drag/Tap Buy) ---
  _startDrag(st) {
    this.dragState = st;
  }

  _onDragMove(e) {
    const st = this.dragState;
    if (!st) return;
    if (!st.moved && Math.hypot(e.clientX - st.startX, e.clientY - st.startY) > 8) {
      st.moved = true;
      const ghost = document.createElement('div');
      ghost.className = 'drag-ghost';
      ghost.innerHTML = `<img src="${foodImgUrl(st.ingId)}" alt="" />`;
      document.body.appendChild(ghost);
      st.ghost = ghost;
    }
    if (st.ghost) {
      st.ghost.style.left = `${e.clientX}px`;
      st.ghost.style.top = `${e.clientY}px`;
    }
  }

  _onDragEnd(e) {
    const st = this.dragState;
    if (!st) return;
    this.dragState = null;
    if (st.ghost) st.ghost.remove();

    if (!st.moved) {
      if (st.type === 'shop') {
        this.engine.buyShopSlot(st.slotIdx);
      }
      return;
    }

    // Locate target cell in #bowl-grid
    const grid = document.getElementById('bowl-grid');
    if (!grid) return;
    const rect = grid.getBoundingClientRect();
    const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (!inside) return;

    const col = Math.min(this.engine.run.w - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * this.engine.run.w)));
    const row = Math.min(this.engine.run.h - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * this.engine.run.h)));

    if (st.type === 'board') {
      this.engine.moveOrMergeItem(st.uid, col, row);
    } else if (st.type === 'shop') {
      this.engine.buyShopSlot(st.slotIdx, col, row);
    }
  }

  // --- Assembly Result Card + PNG Export ---
  _openAssemblyCard(card) {
    const overlay = document.getElementById('card-overlay');
    if (!overlay) return;
    overlay.classList.remove('hidden');

    document.getElementById('ac-round-tag').textContent = `R${this.engine.run.round}/${this.engine.run.maxRounds}`;
    document.getElementById('ac-density').textContent = `${card.density} kcal / 100g (${card.grams}g)`;
    const medalBg = document.getElementById('ac-medal-bg');
    if (medalBg) medalBg.src = `assets/card/kcal_badge_${card.band.id}.webp`;
    const bp = document.getElementById('ac-band-pill');
    bp.textContent = `${card.band.badge} ${this.label(card.band)}`;
    bp.style.background = card.band.id === 'light' ? '#DCFCE7' : card.band.id === 'balanced' ? '#FEF3C7' : '#FFE4E6';
    bp.style.color = card.band.id === 'light' ? '#166534' : card.band.id === 'balanced' ? '#92400E' : '#9F1239';
    document.getElementById('ac-band-bonus').textContent = this.isKo() ? card.band.bonusKo : card.band.bonusEn;

    const fiveEl = document.getElementById('ac-five-color');
    fiveEl.classList.toggle('hidden', !card.fiveColor);
    fiveEl.textContent = this.t('fiveColorOn');

    // 5 Efficacy Chips with custom icons
    const effWrap = document.getElementById('ac-eff-grid');
    effWrap.innerHTML = EFF_KEYS.map((k) => {
      const def = EFF[k];
      const cnt = card.counts[k] || 0;
      return `<div class="eff-chip"><img src="assets/card/eff_icon_${k}.webp" alt="${this.label(def)}" /><span>${this.label(def)}</span><b>${cnt}</b></div>`;
    }).join('');

    // Fired Recipes
    const recWrap = document.getElementById('ac-recipes');
    if (card.fired.length === 0) {
      recWrap.innerHTML = `<div class="ac-rec-item" style="background:#F8FAFC;border-color:#CBD5E1;color:#64748B">${this.t('cardNoRecipe')}</div>`;
    } else {
      recWrap.innerHTML = card.fired.map((r) => `
        <div class="ac-rec-item">
          <strong>⭐ ${this.label(r)} (${r.kcal} kcal)</strong>
          <div>${this.isKo() ? r.buff.descKo : r.buff.descEn}</div>
          ${this.isKo() ? `<div class="ac-rec-tip">💡 ${r.tip}</div>` : ''}
        </div>
      `).join('');
    }

    // Animated Calorie Count-up (0 -> card.kcal)
    cancelAnimationFrame(this._kcalAnimId);
    const numEl = document.getElementById('ac-kcal-num');
    const target = card.kcal;
    const t0 = performance.now();
    let lastTick = 0;
    const step = (now) => {
      const p = Math.min(1, (now - t0) / 550);
      const cur = Math.round(target * p);
      numEl.textContent = `${cur}`;
      if (now - lastTick > 70 && p < 1) {
        this.sfx.kcalTick(cur);
        lastTick = now;
      }
      if (p < 1) this._kcalAnimId = requestAnimationFrame(step);
    };
    this._kcalAnimId = requestAnimationFrame(step);
  }

  _exportCardPng() {
    const card = this.engine.run.cardData;
    if (!card) return;
    const c = document.createElement('canvas');
    c.width = 720; c.height = 900;
    const g = c.getContext('2d');
    g.fillStyle = '#FFFDF7';
    g.fillRect(0, 0, 720, 900);
    g.strokeStyle = '#2E7D47';
    g.lineWidth = 14;
    g.strokeRect(20, 20, 680, 860);

    g.fillStyle = '#245736';
    g.font = 'bold 34px sans-serif';
    g.textAlign = 'center';
    g.fillText('🥗 FruitRabbit Salad Brawl', 360, 88);

    g.fillStyle = '#166534';
    g.font = 'bold 76px sans-serif';
    g.fillText(`${card.kcal} kcal`, 360, 205);

    g.fillStyle = '#5C7364';
    g.font = 'bold 26px sans-serif';
    g.fillText(`${card.band.badge} ${this.label(card.band)} · ${card.density} kcal/100g`, 360, 260);

    // 5 Efficacy stats
    g.font = 'bold 24px sans-serif';
    EFF_KEYS.forEach((k, idx) => {
      const def = EFF[k];
      const x = 96 + idx * 132;
      g.fillStyle = '#ECFDF5';
      g.fillRect(x - 52, 310, 104, 100);
      g.fillStyle = '#245736';
      g.fillText(def.icon, x, 350);
      g.fillText(`${card.counts[k]}`, x, 392);
    });

    // Fired Recipes
    g.textAlign = 'left';
    g.fillStyle = '#9A3412';
    g.font = 'bold 26px sans-serif';
    g.fillText(`⭐ Recipes (${card.fired.length})`, 60, 480);
    card.fired.slice(0, 4).forEach((r, i) => {
      g.fillStyle = '#1F3528';
      g.font = 'bold 23px sans-serif';
      g.fillText(`• ${this.label(r)} (${r.kcal} kcal)`, 66, 526 + i * 68);
      g.fillStyle = '#6B7280';
      g.font = '19px sans-serif';
      g.fillText(`  ${r.tip}`, 66, 554 + i * 68);
    });

    g.textAlign = 'center';
    g.fillStyle = '#5C7364';
    g.font = '18px sans-serif';
    g.fillText('crzone-lab.github.io/fruitrabbit-salad', 360, 845);

    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `fruitrabbit-salad-${card.kcal}kcal.png`;
    a.click();
    this.sfx.recipe();
    this.showToast(this.t('cardSaved'));
  }

  // --- Modals (Codex 52, Heroes 51, Chapters 10, Help, Settings, Result) ---
  _openModal(title, html) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }

  _closeModal() {
    document.getElementById('modal-backdrop')?.classList.add('hidden');
    this._setActiveTab('bowl');
  }

  _openCodexModal() {
    const unlockedCount = Object.keys(this.engine.meta.codex).length;
    const filters = [
      { id: 'all', label: `${this.t('filterAll')} (${RECIPES.length})` },
      { id: 'light', label: this.t('filterLight') },
      { id: 'balanced', label: this.t('filterBal') },
      { id: 'heavy', label: this.t('filterHeavy') },
    ];
    const list = this.codexFilter === 'all' ? RECIPES : RECIPES.filter((r) => r.band === this.codexFilter);

    const html = `
      <div style="margin-bottom:8px;font-weight:900;color:#245736">📖 ${unlockedCount} / ${RECIPES.length} ${this.t('discovered')}</div>
      <div class="filter-row">
        ${filters.map((f) => `<button class="filter-btn ${this.codexFilter === f.id ? 'active' : ''}" data-cf="${f.id}">${f.label}</button>`).join('')}
      </div>
      ${list.map((r) => {
        const isOpen = !!this.engine.meta.codex[r.id];
        const ingNames = r.need.map((id) => ING[id] ? this.label(ING[id]) : id).join(' + ');
        return `
          <div class="codex-card ${isOpen ? 'unlocked' : ''}">
            <div class="codex-top">
              <span>${isOpen ? '⭐' : '🔒'} #${r.no} ${this.label(r)}</span>
              <span>${r.kcal} kcal</span>
            </div>
            <div class="codex-ing">${ingNames}</div>
            <div style="font-size:11px;color:#15803D;font-weight:800;margin-top:3px">${this.isKo() ? r.buff.descKo : r.buff.descEn}</div>
            ${isOpen && this.isKo() ? `<div style="font-size:10.5px;color:#9A3412;margin-top:2px">💡 ${r.tip}</div>` : ''}
          </div>
        `;
      }).join('')}
      <div class="codex-disc">${this.t('codexDisclaimer')}</div>
    `;
    this._openModal(this.t('codexTitle'), html);
    document.querySelectorAll('[data-cf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.codexFilter = btn.dataset.cf;
        this.sfx.tap();
        this._openCodexModal();
      });
    });
  }

  _openHeroModal() {
    const classes = ['all', 'tanker', 'striker', 'support', 'healer', 'speed'];
    const list = this.heroFilter === 'all' ? HEROES : HEROES.filter((h) => h.cls === this.heroFilter);

    const html = `
      <div class="filter-row">
        ${classes.map((c) => {
          const lbl = c === 'all' ? `${this.t('filterAll')} 51` : `${HERO_CLASSES[c].icon} ${this.label(HERO_CLASSES[c])}`;
          return `<button class="filter-btn ${this.heroFilter === c ? 'active' : ''}" data-hf="${c}">${lbl}</button>`;
        }).join('')}
      </div>
      <div class="hero-grid">
        ${list.map((h) => {
          const unlocked = this.engine.meta.unlockedHeroes.includes(h.id);
          const equipped = this.engine.meta.equipped === h.id;
          const lv = this.engine.meta.heroLv[h.id] || 1;
          const cost = unlocked ? (15 + lv * 10) : (h.grade === 'legend' ? 120 : h.grade === 'epic' ? 80 : h.grade === 'rare' ? 50 : 30);
          return `
            <div class="hero-card ${equipped ? 'equipped' : ''} ${!unlocked ? 'locked' : ''}">
              <img src="${heroImgUrl(h.file)}" alt="${this.label(h)}" />
              <div class="hc-name">${this.label(h)}</div>
              <div class="hc-meta"><img class="hc-cls-badge" src="assets/ui/badge_${h.cls}.webp" alt="" /> ${unlocked ? `Lv.${lv}` : h.grade.toUpperCase()}</div>
              ${unlocked
                ? `<button class="hc-btn" data-heq="${h.id}">${equipped ? this.t('current') : this.t('select')}</button>
                   <button class="hc-btn sub" data-hup="${h.id}">⬆️ 🌱${cost}</button>`
                : `<button class="hc-btn sub" data-hup="${h.id}">🔓 🌱${cost}</button>`
              }
            </div>
          `;
        }).join('')}
      </div>
    `;
    this._openModal(this.t('heroTitle'), html);
    document.querySelectorAll('[data-hf]').forEach((b) => b.addEventListener('click', () => {
      this.heroFilter = b.dataset.hf; this.sfx.tap(); this._openHeroModal();
    }));
    document.querySelectorAll('[data-heq]').forEach((b) => b.addEventListener('click', () => {
      this.engine.selectHero(b.dataset.heq); this._openHeroModal();
    }));
    document.querySelectorAll('[data-hup]').forEach((b) => b.addEventListener('click', () => {
      if (this.engine.unlockOrUpgradeHero(b.dataset.hup)) this._openHeroModal();
      else this.showToast(this.t('notEnoughCoins'));
    }));
  }

  _openChapterModal() {
    const att = this.engine.getAttendanceStatus();
    const feat = this.engine.getTodayFeaturedRecipe();
    const daily = this.engine.getTodayChallenge();
    const curBowl = this.engine.meta.bowlStart || 0;
    const bowlCosts = [1500, 6000, 20000];
    const nextDim = BOWL_STAGES[curBowl + 1];
    const featIng = feat.recipe.need.map((id) => ING[id] ? this.label(ING[id]) : id).join(' + ');

    const html = `
      <div class="checkin-box">
        <div style="font-weight:900;color:#166534;margin-bottom:6px">${this.t('checkinTitle')}</div>
        <div class="checkin-grid">
          ${att.rewards.map((rw) => {
            const done = rw.day < att.nextDay || (rw.day === att.nextDay && att.claimedToday);
            const cur = rw.day === att.nextDay && !att.claimedToday;
            return `<div class="checkin-day ${done ? 'done' : ''} ${cur ? 'cur' : ''}">
              <span>${this.t('checkinDay').replace('{n}', rw.day)}</span>
              <b>${done ? '✅' : rw.label}</b>
            </div>`;
          }).join('')}
        </div>
        ${att.claimedToday
          ? `<div style="font-size:11px;font-weight:800;color:#15803D;text-align:center;margin-top:6px">${this.t('checkinDone').replace('{n}', att.streak)}</div>`
          : `<button id="btn-claim-checkin" class="btn-primary-big" style="height:36px;font-size:12.5px;margin-top:8px">${this.t('checkinClaim')}</button>`}
      </div>

      <div class="featured-box">
        <div style="font-weight:900;color:#9A3412;margin-bottom:3px">${this.t('featuredTitle')}</div>
        <div style="font-size:12.5px;font-weight:900;color:#1F3528">🥗 ${this.label(feat.recipe)} (${feat.recipe.kcal} kcal)</div>
        <div style="font-size:10.5px;color:#7C2D12;margin-top:2px">${featIng}</div>
        <div style="font-size:11px;margin-top:4px;font-weight:800;color:#15803D">
          ${feat.done ? this.t('featuredDone') : '🎁 +35 🌱 · +10 🪙'}
        </div>
      </div>

      <div class="daily-box">
        <div style="font-weight:900;color:#92400E;margin-bottom:4px">${this.t('dailyTitle')}</div>
        <div style="font-size:12px;font-weight:800">${this.label(daily)}</div>
        <div style="font-size:11px;margin-top:4px;font-weight:800;color:#166534">
          ${daily.done ? this.t('dailyClaimed') : `🎁 +${daily.rewardSeeds} 🌱`}
        </div>
      </div>

      ${this.engine.meta.stats.bestEndlessRound > 0
        ? `<div style="text-align:center;font-size:11.5px;font-weight:900;color:#6D28D9;margin-bottom:8px">♾️ ${this.t('endlessBest').replace('{r}', this.engine.meta.stats.bestEndlessRound)}</div>`
        : ''}

      <div class="ch-card" style="background:#FFFBEB;border-color:#FCD34D">
        <div>
          <strong>🥣 ${this.t('bowlUpgrade')} (${BOWL_STAGES[curBowl].w}×${BOWL_STAGES[curBowl].h})</strong>
          <div style="font-size:10.5px;color:#92400E">🪙 ${formatNum(this.engine.meta.coins)}</div>
        </div>
        ${nextDim
          ? `<button class="mini-btn" id="btn-bowl-up">→ ${nextDim.w}×${nextDim.h} (🪙${formatNum(bowlCosts[curBowl])})</button>`
          : `<span style="font-weight:900;color:#15803D">MAX</span>`}
      </div>

      ${CHAPTERS.map((ch) => {
        const unlocked = this.engine.isChapterUnlocked(ch.n);
        const cleared = this.engine.meta.chaptersCleared.includes(ch.n);
        const active = this.engine.run.chapter.n === ch.n;
        return `
          <div class="ch-card ${active ? 'active' : ''}" style="${unlocked ? '' : 'opacity:0.55'}">
            <div>
              <strong>${this.isKo() ? ch.ko : `${this.t('chapterPrefix').replace('{n}', ch.n)} · ${ch.en}`} ${cleared ? '✅' : ''}</strong>
              <div style="font-size:10.5px;color:#5C7364">${this.isKo() ? ch.gimmickKo : ch.gimmickEn}</div>
            </div>
            ${unlocked
              ? `<button class="mini-btn" data-ch="${ch.n}">${active ? this.t('current') : this.t('select')}</button>`
              : `<span>🔒</span>`}
          </div>
        `;
      }).join('')}
    `;
    this._openModal(this.t('chapterTitle'), html);
    document.getElementById('btn-claim-checkin')?.addEventListener('click', () => {
      if (this.engine.claimAttendance()) this._openChapterModal();
    });
    document.getElementById('btn-bowl-up')?.addEventListener('click', () => {
      if (this.engine.upgradeStartingBowl()) this._openChapterModal();
      else this.showToast(this.t('notEnoughCoins'));
    });
    document.querySelectorAll('[data-ch]').forEach((b) => b.addEventListener('click', () => {
      this.engine.resetRun(Number(b.dataset.ch));
      this._closeModal();
    }));
  }

  _openHelpModal() {
    const steps = this.t('helpSteps') || [];
    const html = steps.map(([h, p]) => `<div class="help-step"><h4>${h}</h4><p>${p}</p></div>`).join('');
    this._openModal(this.t('helpTitle'), html);
  }

  _openSettingsModal() {
    const m = this.engine.meta;
    const html = `
      <div class="set-row"><span>${this.t('sound')}</span><button id="set-sfx" class="toggle-btn ${m.sound ? 'on' : ''}">${m.sound ? 'ON' : 'OFF'}</button></div>
      <div class="set-row"><span>${this.t('bgm')}</span><button id="set-bgm" class="toggle-btn ${m.bgm ? 'on' : ''}">${m.bgm ? 'ON' : 'OFF'}</button></div>
      <div class="set-row"><span>${this.t('haptics')}</span><button id="set-vib" class="toggle-btn ${m.vibrate ? 'on' : ''}">${m.vibrate ? 'ON' : 'OFF'}</button></div>
      <div style="margin:12px 0 6px;font-weight:900">${this.t('language')}</div>
      <div class="lang-row">
        ${SUPPORTED_LANGS.map((l) => `<button class="lang-btn ${m.lang === l.code ? 'active' : ''}" data-sl="${l.code}">${l.label}</button>`).join('')}
      </div>
      <button id="set-reset" class="mini-btn btn-danger" style="width:100%;margin-top:14px;height:36px">${this.t('resetSave')}</button>
    `;
    this._openModal(this.t('settingsTitle'), html);

    document.getElementById('set-sfx')?.addEventListener('click', () => {
      m.sound = !m.sound; this.sfx.enabled = m.sound; this.engine.save(); this._openSettingsModal();
    });
    document.getElementById('set-bgm')?.addEventListener('click', () => {
      m.bgm = !m.bgm; this.sfx.setBgm(m.bgm); this.engine.save(); this._openSettingsModal();
    });
    document.getElementById('set-vib')?.addEventListener('click', () => {
      m.vibrate = !m.vibrate; this.sfx.hapticsEnabled = m.vibrate; this.engine.save(); this._openSettingsModal();
    });
    document.querySelectorAll('[data-sl]').forEach((b) => b.addEventListener('click', () => {
      m.lang = b.dataset.sl; m.langUserChosen = true; this.engine.save();
      this._renderLoginLangs(); this._applyLocale(); this.renderAll(); this._openSettingsModal();
    }));
    document.getElementById('set-reset')?.addEventListener('click', () => {
      if (confirm(this.t('resetConfirm'))) { this.engine.resetSave(); this._closeModal(); }
    });
  }

  _openResultModal({ outcome, seedGain }) {
    const r = this.engine.run;
    const isWin = outcome === 'win';
    const html = `
      <div style="text-align:center;padding:8px 4px">
        <div style="font-size:44px">${isWin ? '🏆🥗' : '😢💧'}</div>
        <h3 style="margin:6px 0;color:#245736">${isWin ? this.t('winTitle') : this.t('loseTitle')}</h3>
        <div style="font-size:13px;font-weight:800;margin-bottom:12px">
          Score ${formatNum(r.score)} · 🪙 +${formatNum(r.roundCoinsEarned)} · 🌱 +${seedGain}
        </div>
        <div style="display:flex;flex-direction:column;gap:8px">
          ${!isWin && !r.revivedOnce ? `<button id="res-revive" class="btn-secondary">${this.t('reviveBtn')}</button>` : ''}
          ${isWin ? `<button id="res-endless" class="btn-endless">${this.t('endlessBtn')}</button>` : ''}
          ${isWin && r.chapter.n < 10 ? `<button id="res-next" class="btn-primary-big">${this.t('nextChBtn')}</button>` : ''}
          <button id="res-retry" class="btn-primary-big">${this.t('retryBtn')}</button>
        </div>
      </div>
    `;
    this._openModal(isWin ? this.t('winTitle') : this.t('loseTitle'), html);
    document.getElementById('res-revive')?.addEventListener('click', () => { this.engine.reviveRun(); this._closeModal(); });
    document.getElementById('res-endless')?.addEventListener('click', () => { this.engine.startEndless(); this._closeModal(); });
    document.getElementById('res-next')?.addEventListener('click', () => { this.engine.resetRun(r.chapter.n + 1); this._closeModal(); });
    document.getElementById('res-retry')?.addEventListener('click', () => { this.engine.resetRun(r.chapter.n); this._closeModal(); });
  }
}
