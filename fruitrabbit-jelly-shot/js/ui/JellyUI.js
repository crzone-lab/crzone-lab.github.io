// FruitRabbit Jelly Shot — Complete DOM UI Controller (Lobby, 100 Stages, Play HUD, Codex 51 + Recipes 12, Shop 10, Upgrades, PhotoZone)
import { C, UPGRADES, JUICE_SHOPS, formatNum } from '../data/constants.js';
import { FRUITS, FRUIT_MAP, GRADES, rabbitImgUrl } from '../data/fruits.js';
import { FAMILIES } from '../data/families.js';
import { RECIPES, recipeKey } from '../data/recipes.js';
import { STAGES, BRANCHES } from '../data/stages.js';
import { SUPPORTED_LANGS } from '../data/i18n.js';
import { PhotoZone } from './PhotoZone.js?v=20261222pz';

export class JellyUI {
  constructor(engine, tableView, sfx) {
    this.engine = engine;
    this.view = tableView;
    this.sfx = sfx;
    this.photoZone = new PhotoZone(engine, sfx);
    this.toastTimer = null;
    this.codexTab = 'A';
    this.dragging = false;
  }

  t(k) { return this.engine.t(k); }
  isKo() { return this.engine.isKo(); }
  label(obj) { return this.isKo() ? obj.ko : (obj.en || obj.ko); }

  init() {
    this._bindStatic();
    this._renderLangButtons();
    this._applyLocale();
    this.syncLobby();

    this.engine.subscribe((evt, payload) => {
      if (evt === 'toast') this.showToast(this.t(payload));
      else if (evt === 'toast_raw') this.showToast(payload);
      else if (evt === 'stage_started') {
        this._showScreen('play');
        this.syncPlayHud();
      } else if (evt === 'hud_dirty') {
        this.syncPlayHud();
      } else if (evt === 'pocket_fanfare') {
        this._showScoreFanfare(payload);
      } else if (evt === 'meta_changed' || evt === 'full_refresh') {
        this.syncLobby();
        this.syncPlayHud();
      } else if (evt === 'stage_ended') {
        this._openResultModal(payload);
      }
    });
  }

  _bindStatic() {
    // Lobby
    document.getElementById('btn-lobby-play')?.addEventListener('click', () => {
      this.sfx.card();
      const p = this.engine.save.progress;
      this.engine.startStage(`${p.branch}-${p.stage}`);
    });
    document.getElementById('btn-lobby-stages')?.addEventListener('click', () => this._openStagesModal());
    document.getElementById('btn-lobby-codex')?.addEventListener('click', () => this._openCodexModal());
    document.getElementById('btn-lobby-shop')?.addEventListener('click', () => this._openShopModal());
    document.getElementById('btn-lobby-upgrade')?.addEventListener('click', () => this._openUpgradeModal());
    document.getElementById('btn-lobby-daily')?.addEventListener('click', () => {
      this.sfx.card();
      this.engine.startDailyBoss();
    });
    document.getElementById('btn-lobby-endless')?.addEventListener('click', () => {
      this.sfx.card();
      this.engine.startEndless();
    });

    // Top icons (shared across lobby & play)
    document.getElementById('btn-photo')?.addEventListener('click', () => this.photoZone.open());
    document.getElementById('btn-help')?.addEventListener('click', () => this._openHelpModal());
    document.getElementById('btn-settings')?.addEventListener('click', () => this._openSettingsModal());
    document.getElementById('btn-play-home')?.addEventListener('click', () => {
      this.sfx.card();
      this._showScreen('lobby');
      this.syncLobby();
    });
    document.getElementById('btn-play-restart')?.addEventListener('click', () => {
      this.sfx.card();
      const st = this.engine.state.stage;
      if (st.isDailyBoss) this.engine.startDailyBoss();
      else if (st.isEndless) this.engine.startEndless();
      else this.engine.startStage(st.id);
    });

    // Play actions
    document.getElementById('btn-reroll')?.addEventListener('click', () => this.engine.rerollTray());
    document.getElementById('btn-rush')?.addEventListener('click', () => this.engine.activateRush());
    document.getElementById('btn-clear-old')?.addEventListener('click', () => this.engine.clearOldestLv1());

    // Modal close
    document.getElementById('modal-close')?.addEventListener('click', () => this._closeModal());
    document.getElementById('modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') this._closeModal();
    });

    // Canvas Sling Pointer Controls + Turbo Finish tap
    const cv = document.getElementById('table-canvas');
    cv?.addEventListener('pointerdown', (e) => {
      const s = this.engine.state;
      if (!s) return;
      if (s.phase === 'FLYING') {
        this.engine.triggerTurbo();
        return;
      }
      if (s.phase !== 'LOADED' && s.phase !== 'PULLING') return;
      const pt = this.view.toDesign(e.clientX, e.clientY);
      // Allow pulling from lower sling area or anywhere on felt if loaded
      if (pt.y >= 880 || Math.hypot(pt.x - C.LAUNCH.x, pt.y - C.LAUNCH.y) < 160) {
        this.dragging = true;
        cv.setPointerCapture?.(e.pointerId);
        this.engine.updatePull(pt.x, pt.y);
      }
    });
    cv?.addEventListener('pointermove', (e) => {
      if (!this.dragging) return;
      const pt = this.view.toDesign(e.clientX, e.clientY);
      this.engine.updatePull(pt.x, pt.y);
    });
    const endPull = () => {
      if (!this.dragging) return;
      this.dragging = false;
      this.engine.releasePull();
    };
    cv?.addEventListener('pointerup', endPull);
    cv?.addEventListener('pointercancel', endPull);
  }

  _showScreen(name) {
    document.getElementById('lobby-screen')?.classList.toggle('hidden', name !== 'lobby');
    document.getElementById('play-screen')?.classList.toggle('hidden', name !== 'play');
  }

  _renderLangButtons() {
    const wrap = document.getElementById('lobby-langs');
    if (!wrap) return;
    wrap.innerHTML = SUPPORTED_LANGS.map((l) => `
      <button class="lang-pill ${this.engine.save.settings.lang === l.code ? 'active' : ''}" data-lang="${l.code}">${l.label}</button>
    `).join('');
    wrap.querySelectorAll('[data-lang]').forEach((b) => b.addEventListener('click', () => {
      this.engine.save.settings.lang = b.dataset.lang;
      this.engine.save.settings.langChosen = true;
      this.engine.persist();
      this.sfx.card();
      this._renderLangButtons();
      this._applyLocale();
      this.syncLobby();
      this.syncPlayHud();
    }));
  }

  _applyLocale() {
    document.title = this.t('appTitle');
    const set = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
    set('lobby-title', this.t('appTitle'));
    set('lobby-sub', this.t('loginSub'));
    set('btn-lobby-play', `🎱 ${this.t('btn_play')}`);
    set('btn-back-portal', `← ${this.t('back_portal')}`);
    set('lbl-stages', this.t('btn_stage'));
    set('lbl-codex', this.t('btn_codex'));
    set('lbl-shop', this.t('btn_shop'));
    set('lbl-upgrade', this.t('btn_upgrade'));
    set('lbl-daily', this.t('btn_daily'));
    set('lbl-endless', this.t('btn_endless'));
    set('btn-reroll', this.t('btn_reroll'));
    set('btn-rush', this.t('rush_btn'));
    set('turbo-pill', this.t('turbo_hint'));
  }

  showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => el.classList.add('hidden'), 2200);
  }

  _showScoreFanfare({ scoreGain, coinGain, combo, bounces = 0, bankMul = 1, orderDone }) {
    const wrap = document.getElementById('canvas-wrap');
    if (!wrap) return;
    const old = wrap.querySelector('.fanfare-pop');
    if (old) old.remove();
    const pop = document.createElement('div');
    pop.className = `fanfare-pop ${orderDone ? 'big' : ''}`;
    const comboTxt = combo > 1 ? ` · COMBO ×${combo}` : '';
    const bankTxt = bounces >= 1 ? ` · 🏦 ${bounces} ${this.t('bank_label')} ×${bankMul}` : '';
    const title = orderDone ? `🎉 ${this.t('order_done')}` : '✨ POCKET!';
    pop.innerHTML = `<div class="fp-title">${title}${comboTxt}${bankTxt}</div><div class="fp-score">+${scoreGain} PTS · +${coinGain}🪙</div>`;
    wrap.appendChild(pop);
    setTimeout(() => pop.remove(), 1150);
  }

  syncLobby() {
    const sv = this.engine.save;
    document.getElementById('lobby-coins').textContent = `🪙 ${formatNum(sv.coins)}`;
    document.getElementById('lobby-gems').textContent = `💎 ${formatNum(sv.gems)}`;
    document.getElementById('lobby-stage-tag').textContent = `Stage ${sv.progress.branch}-${sv.progress.stage}`;

    const { pending, ratePerHour } = this.engine.getPendingShopCoins();
    const shopBadge = document.getElementById('shop-pending-badge');
    if (shopBadge) {
      shopBadge.textContent = pending > 0 ? `+${formatNum(pending)}🪙` : `+${ratePerHour}/h`;
    }

    const att = this.engine.getAttendanceStatus();
    document.getElementById('btn-lobby-shop')?.classList.toggle('has-dot', !att.claimedToday);
  }

  syncPlayHud() {
    const s = this.engine.state;
    if (!s) return;

    const stLabel = s.stage.isDailyBoss ? 'BOSS' : s.stage.isEndless ? `♾️ R${s.stage.endlessRound}` : `Stage ${s.stage.id}`;
    document.getElementById('hud-stage').textContent = stLabel;
    document.getElementById('hud-coins').textContent = `🪙 ${formatNum(this.engine.save.coins)}`;
    document.getElementById('hud-shots').textContent = `🎱 ${s.shotsLeft}`;

    // Orders Rail
    const ordWrap = document.getElementById('orders-rail');
    if (ordWrap) {
      ordWrap.innerHTML = s.orders.map((o) => {
        const f = FRUIT_MAP[o.fruit];
        const done = o.done >= o.qty;
        return `
          <div class="order-card ${done ? 'done' : ''}">
            <span class="oc-rabbit lv${o.lv}"><img src="${rabbitImgUrl(o.fruit)}" alt="${f ? this.label(f) : o.fruit}" /></span>
            <div class="oc-meta">
              <span class="oc-lv">Lv${o.lv}</span>
              <span class="oc-qty">${o.done}/${o.qty}</span>
            </div>
            ${done ? '<span class="oc-check">✅</span>' : ''}
          </div>
        `;
      }).join('');
    }

    // Mix Gauge & Rush Button
    const mixFill = document.getElementById('mix-fill');
    const mixPct = s.rushTimer > 0 ? Math.round((s.rushTimer / C.RUSH_SEC) * 100) : Math.round(s.mix);
    if (mixFill) mixFill.style.width = `${mixPct}%`;
    const rushBtn = document.getElementById('btn-rush');
    if (rushBtn) {
      const ready = s.mix >= 100 && s.rushTimer <= 0;
      rushBtn.disabled = !ready;
      rushBtn.classList.toggle('ready', ready);
      rushBtn.textContent = s.rushTimer > 0 ? `⚡ ${s.rushTimer.toFixed(1)}s` : `${this.t('rush_btn')} ${Math.round(s.mix)}%`;
    }

    // Tray 3 Cards
    const trayEl = document.getElementById('tray-cards');
    if (trayEl) {
      trayEl.innerHTML = s.tray.map((fruit, idx) => {
        const sel = !s.loadedFromFridge && s.selectedTrayIdx === idx;
        return `
          <button class="tray-card ${sel ? 'selected' : ''}" data-tray="${idx}">
            <img src="${rabbitImgUrl(fruit)}" alt="" />
          </button>
        `;
      }).join('');
      trayEl.querySelectorAll('[data-tray]').forEach((b) => {
        b.addEventListener('click', () => this.engine.selectTrayCard(Number(b.dataset.tray)));
      });
    }

    // Fridge 3 Slots
    const frEl = document.getElementById('fridge-slots');
    if (frEl) {
      frEl.innerHTML = [0, 1, 2].map((i) => {
        const fruit = s.fridge[i];
        return fruit
          ? `<button class="fridge-slot filled" data-fridge="${i}"><img src="${rabbitImgUrl(fruit)}" alt="" /></button>`
          : `<span class="fridge-slot empty">❄️</span>`;
      }).join('');
      frEl.querySelectorAll('[data-fridge]').forEach((b) => {
        b.addEventListener('click', () => this.engine.selectFridgeCard(Number(b.dataset.fridge)));
      });
    }

    const rr = document.getElementById('btn-reroll');
    if (rr) rr.disabled = s.rerolledOnce || s.deck.length === 0 || (s.phase !== 'IDLE' && s.phase !== 'LOADED');

    const fullCount = s.balls.filter((b) => !b.dead).length;
    document.getElementById('btn-clear-old')?.classList.toggle('hidden', fullCount < C.CAPACITY - 1);
    document.getElementById('turbo-pill')?.classList.toggle('hidden', s.phase !== 'FLYING' || s.flyTime < 1.2 || s.turbo);
  }

  // --- Modals ---
  _openModal(title, html) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-backdrop').classList.remove('hidden');
  }
  _closeModal() {
    document.getElementById('modal-backdrop')?.classList.add('hidden');
  }

  _openStagesModal() {
    const sv = this.engine.save;
    const html = BRANCHES.map((b) => {
      const list = STAGES.filter((s) => s.branch === b.n);
      return `
        <div class="branch-block">
          <div class="branch-head">${b.n}. ${this.label(b)}</div>
          <div class="stage-grid">
            ${list.map((st) => {
              const unlocked = st.branch < sv.progress.branch || (st.branch === sv.progress.branch && st.stage <= sv.progress.stage);
              const stars = sv.progress.stars[st.id] || 0;
              return `
                <button class="stage-node ${unlocked ? '' : 'locked'} ${stars > 0 ? 'cleared' : ''}" data-sid="${st.id}" ${unlocked ? '' : 'disabled'}>
                  <b>${st.id}</b>
                  <span>${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</span>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');
    this._openModal(this.t('stage_title'), html);
    document.querySelectorAll('[data-sid]').forEach((b) => b.addEventListener('click', () => {
      this._closeModal();
      this.engine.startStage(b.dataset.sid);
    }));
  }

  _openCodexModal() {
    const sv = this.engine.save;
    const tabs = ['A', 'B', 'C', 'D', 'E', 'recipes'];
    const list = FRUITS.filter((f) => f.family === this.codexTab);

    const html = `
      <div class="filter-row">
        ${tabs.map((tb) => {
          const lbl = tb === 'recipes' ? '🧪 12' : `${tb} · ${this.label(FAMILIES[tb])}`;
          return `<button class="filter-btn ${this.codexTab === tb ? 'active' : ''}" data-ct="${tb}">${lbl}</button>`;
        }).join('')}
      </div>
      ${this.codexTab === 'recipes'
        ? RECIPES.map((r) => {
            const cur = sv.recipeCount[recipeKey(r.a, r.b)] || 0;
            const done = cur >= r.need;
            const fa = FRUIT_MAP[r.a], fb = FRUIT_MAP[r.b];
            return `
              <div class="recipe-row ${done ? 'done' : ''}">
                <div class="rr-icons">
                  <img src="${rabbitImgUrl(r.a)}" alt="" /><span>+</span><img src="${rabbitImgUrl(r.b)}" alt="" />
                </div>
                <div style="flex:1">
                  <strong>${this.label(r)}</strong>
                  <div style="font-size:11px;color:#A7F3D0">${this.isKo() ? r.effKo : r.effEn}</div>
                  <div style="font-size:10px;color:#CBD5E1">${fa ? this.label(fa) : r.a} + ${fb ? this.label(fb) : r.b} (${Math.min(cur, r.need)}/${r.need})</div>
                </div>
                <span>${done ? '✅' : '🔒'}</span>
              </div>
            `;
          }).join('')
        : `<div style="font-size:11.5px;color:#A5F3FC;margin-bottom:8px">${this.isKo() ? FAMILIES[this.codexTab].descKo : FAMILIES[this.codexTab].descEn}</div>
           <div class="codex-grid">
            ${list.map((f) => {
              const unlocked = sv.unlocked.includes(f.file);
              const cost = GRADES[f.grade].unlockCost;
              const lv3 = sv.codex[f.file]?.lv3;
              return `
                <div class="codex-card ${unlocked ? '' : 'locked'}">
                  <img src="${rabbitImgUrl(f.file)}" alt="${this.label(f)}" />
                  <div class="cc-name">${this.label(f)}</div>
                  <div class="cc-meta">${this.label(GRADES[f.grade])} ${lv3 ? '🏅Lv3' : ''}</div>
                  ${unlocked ? `<span class="cc-ok">✅</span>` : `<button class="cc-buy" data-uf="${f.file}">🔓 🪙${cost}</button>`}
                </div>
              `;
            }).join('')}
          </div>`
      }
    `;
    this._openModal(this.t('codex_title'), html);
    document.querySelectorAll('[data-ct]').forEach((b) => b.addEventListener('click', () => {
      this.codexTab = b.dataset.ct; this.sfx.card(); this._openCodexModal();
    }));
    document.querySelectorAll('[data-uf]').forEach((b) => b.addEventListener('click', () => {
      if (this.engine.unlockFruit(b.dataset.uf)) this._openCodexModal();
      else this.showToast(`🪙 ${this.t('hud_coin')}!`);
    }));
  }

  _openUpgradeModal() {
    const html = Object.values(UPGRADES).map((u) => {
      const lv = this.engine.save.upg[u.id] || 1;
      const cost = this.engine.getUpgradeCost(u.id);
      return `
        <div class="upg-row">
          <div>
            <strong>${this.label(u)}</strong>
            <div style="font-size:11px;color:#A5F3FC">Lv.${lv} / 10</div>
          </div>
          ${lv >= 10
            ? `<span class="cc-ok">${this.t('upgrade_max')}</span>`
            : `<button class="btn-neon-sm" data-upg="${u.id}">⬆️ 🪙${formatNum(cost)}</button>`}
        </div>
      `;
    }).join('');
    this._openModal(this.t('upgrade_title'), html);
    document.querySelectorAll('[data-upg]').forEach((b) => b.addEventListener('click', () => {
      if (this.engine.buyUpgrade(b.dataset.upg)) this._openUpgradeModal();
      else this.showToast(`🪙 ${this.t('hud_coin')}!`);
    }));
  }

  _openShopModal() {
    const att = this.engine.getAttendanceStatus();
    const feat = this.engine.getTodayFeaturedFruit();
    const { pending, ratePerHour } = this.engine.getPendingShopCoins();

    const html = `
      <div class="checkin-box">
        <div style="font-weight:900;color:#5EEAD4;margin-bottom:6px">${this.t('checkin_title')}</div>
        <div class="checkin-grid">
          ${att.rewards.map((rw) => {
            const done = rw.day < att.nextDay || (rw.day === att.nextDay && att.claimedToday);
            const cur = rw.day === att.nextDay && !att.claimedToday;
            return `<div class="checkin-day ${done ? 'done' : ''} ${cur ? 'cur' : ''}"><span>D${rw.day}</span><b>${done ? '✅' : rw.label}</b></div>`;
          }).join('')}
        </div>
        ${att.claimedToday
          ? `<div style="font-size:11px;color:#A7F3D0;text-align:center;margin-top:6px">${this.t('checkin_done').replace('{n}', att.streak)}</div>`
          : `<button id="btn-claim-att" class="btn-neon" style="width:100%;margin-top:8px">${this.t('checkin_claim')}</button>`}
      </div>

      <div class="featured-box">
        <div style="font-weight:900;color:#FDE047;margin-bottom:4px">${this.t('featured_title')}</div>
        <div style="display:flex;align-items:center;gap:8px">
          <img src="${rabbitImgUrl(feat.fruit.file)}" style="width:38px;height:38px;object-fit:contain" alt="" />
          <div>
            <strong>${this.label(feat.fruit)}</strong>
            <div style="font-size:11px;color:#FDE047">${feat.done ? this.t('featured_done') : '🎁 +250 🪙 · +3 💎'}</div>
          </div>
        </div>
      </div>

      <div class="shop-collect-bar">
        <div><strong>+${ratePerHour} 🪙 / h</strong> (Max 8h)</div>
        <button id="btn-shop-collect" class="btn-neon-sm">${this.t('shop_collect')} +${formatNum(pending)}🪙</button>
      </div>

      ${JUICE_SHOPS.map((sh) => {
        const owned = this.engine.save.shop.owned.includes(sh.branch);
        const lv = this.engine.save.shop.lv[String(sh.branch)] || 1;
        const cost = Math.round(sh.upgBase * Math.pow(1.9, lv - 1));
        const rate = Math.round(sh.base * Math.pow(1.35, lv - 1));
        return `
          <div class="upg-row" style="${owned ? '' : 'opacity:0.5'}">
            <div>
              <strong>${sh.branch}. ${this.label(sh)}</strong>
              <div style="font-size:11px;color:#A5F3FC">${owned ? `Lv.${lv}/5 · +${rate}🪙/h` : `🔒 Stage ${sh.unlockBranch}-10`}</div>
            </div>
            ${owned && lv < 5 ? `<button class="btn-neon-sm" data-shup="${sh.branch}">⬆️ 🪙${formatNum(cost)}</button>` : (owned ? '<span>MAX</span>' : '<span>🔒</span>')}
          </div>
        `;
      }).join('')}
    `;
    this._openModal(this.t('shop_title'), html);
    document.getElementById('btn-claim-att')?.addEventListener('click', () => {
      if (this.engine.claimAttendance()) this._openShopModal();
    });
    document.getElementById('btn-shop-collect')?.addEventListener('click', () => {
      const gained = this.engine.collectShopCoins();
      if (gained > 0) this.showToast(`💰 +${formatNum(gained)}🪙`);
      this._openShopModal();
    });
    document.querySelectorAll('[data-shup]').forEach((b) => b.addEventListener('click', () => {
      if (this.engine.upgradeShop(Number(b.dataset.shup))) this._openShopModal();
      else this.showToast(`🪙 ${this.t('hud_coin')}!`);
    }));
  }

  _openHelpModal() {
    const steps = this.t('help_steps') || [];
    const html = steps.map(([h, p]) => `<div class="help-step"><h4>${h}</h4><p>${p}</p></div>`).join('');
    this._openModal(this.t('help_title'), html);
  }

  _openSettingsModal() {
    const s = this.engine.save.settings;
    const html = `
      <div class="set-row"><span>${this.t('settings_sound')}</span><button id="set-sfx" class="toggle-btn ${s.sound ? 'on' : ''}">${s.sound ? 'ON' : 'OFF'}</button></div>
      <div class="set-row"><span>${this.t('settings_haptic')}</span><button id="set-vib" class="toggle-btn ${s.haptic ? 'on' : ''}">${s.haptic ? 'ON' : 'OFF'}</button></div>
      <div style="margin:12px 0 6px;font-weight:900">${this.t('settings_lang')}</div>
      <div class="lang-row">
        ${SUPPORTED_LANGS.map((l) => `<button class="lang-pill ${s.lang === l.code ? 'active' : ''}" data-sl="${l.code}">${l.label}</button>`).join('')}
      </div>
      <button id="set-reset" class="btn-danger-full" style="margin-top:14px">${this.t('reset_save')}</button>
    `;
    this._openModal(this.t('settings_title'), html);
    document.getElementById('set-sfx')?.addEventListener('click', () => {
      s.sound = !s.sound; this.sfx.enabled = s.sound; this.engine.persist(); this._openSettingsModal();
    });
    document.getElementById('set-vib')?.addEventListener('click', () => {
      s.haptic = !s.haptic; this.sfx.hapticsEnabled = s.haptic; this.engine.persist(); this._openSettingsModal();
    });
    document.querySelectorAll('[data-sl]').forEach((b) => b.addEventListener('click', () => {
      s.lang = b.dataset.sl; s.langChosen = true; this.engine.persist();
      this._renderLangButtons(); this._applyLocale(); this.syncLobby(); this.syncPlayHud(); this._openSettingsModal();
    }));
    document.getElementById('set-reset')?.addEventListener('click', () => {
      if (confirm(this.t('reset_confirm'))) { this.engine.resetAllSave(); this._closeModal(); this._showScreen('lobby'); }
    });
  }

  _openResultModal({ outcome, stars = 0, bonusCoin = 0, perfect = false }) {
    const isClear = outcome === 'clear';
    const st = this.engine.state.stage;
    const html = `
      <div style="text-align:center;padding:8px 4px">
        <div style="font-size:44px">${isClear ? '🏆🎱' : '😢💧'}</div>
        <h3 style="margin:6px 0">${isClear ? this.t('clear_title') : this.t('fail_title')}</h3>
        ${isClear ? `<div style="font-size:26px;color:#FDE047;margin-bottom:6px">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
          <div style="font-size:13px;font-weight:800;margin-bottom:12px">+${formatNum(bonusCoin)} 🪙 ${perfect ? '· 💎 Perfect!' : ''}</div>` : ''}
        <div style="display:flex;flex-direction:column;gap:8px">
          ${isClear && !st.isDailyBoss && !st.isEndless ? `<button id="res-next" class="btn-neon">${this.t('btn_next')}</button>` : ''}
          <button id="res-retry" class="btn-neon-sub">${this.t('btn_retry')}</button>
          <button id="res-home" class="btn-neon-sub">${this.t('btn_home')}</button>
        </div>
      </div>
    `;
    this._openModal(isClear ? this.t('clear_title') : this.t('fail_title'), html);
    document.getElementById('res-next')?.addEventListener('click', () => {
      this._closeModal();
      const nb = st.stage >= 10 ? Math.min(10, st.branch + 1) : st.branch;
      const ns = st.stage >= 10 ? (st.branch >= 10 ? 10 : 1) : st.stage + 1;
      this.engine.startStage(`${nb}-${ns}`);
    });
    document.getElementById('res-retry')?.addEventListener('click', () => {
      this._closeModal();
      if (st.isDailyBoss) this.engine.startDailyBoss();
      else if (st.isEndless) this.engine.startEndless();
      else this.engine.startStage(st.id);
    });
    document.getElementById('res-home')?.addEventListener('click', () => {
      this._closeModal();
      this._showScreen('lobby');
      this.syncLobby();
    });
  }
}
