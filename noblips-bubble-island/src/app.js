import { createTranslator } from './i18n.js';
import { sound } from './audio.js';
import { NOBLIPS_EVOS, PHOTO_STICKERS, YES_PROMPTS } from './data.js';
import { NoblipsPhotoZone } from './photozone.js';

const SAVE_KEY = 'noblips_bubble_island_v1';
const MAX_ISLAND = 16;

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
    coins: 50,
    score: 0,
    bubbleLv: 1,
    poolLv: 1,
    autoLv: 1,
    summons: 0,
    missionStep: 1, // 1:blow, 2:summon, 3:merge, 4:pool, 5:upgrade, 6+:evo goal
    discovered: [1],
    island: [
      { uid: 'u1', lv: 1, x: 26, y: 42 },
      { uid: 'u2', lv: 1, x: 74, y: 44 },
      { uid: 'u3', lv: 2, x: 50, y: 68 }
    ],
    lastSaved: Date.now()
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

class NoblipsApp {
  constructor() {
    this.state = loadState();
    this.t = createTranslator(() => this.state.lang);
    this.toastTimer = null;

    // Bubble hold-to-blow state
    this.blowing = false;
    this.blowPct = 0;
    this.targetScale = 1.0; // Randomizes 0.72 ~ 1.32 after every pop!
    this.blowRaf = null;
    this.lastBlowTs = 0;

    // Fever state
    this.feverUntil = 0;
    this.yesPromptOpen = false;
    this.nextYesAt = Date.now() + 26000;

    this.el = {
      coins: document.getElementById('hud-coins'),
      cps: document.getElementById('hud-cps'),
      score: document.getElementById('hud-score'),
      islandLayer: document.getElementById('island-chars'),
      chiefImg: document.getElementById('chief-img'),
      bubbleOrb: document.getElementById('bubble-orb'),
      bubbleRing: document.getElementById('bubble-ring'),
      btnBlow: document.getElementById('btn-blow'),
      btnSummon: document.getElementById('btn-summon'),
      summonCost: document.getElementById('summon-cost'),
      btnMerge: document.getElementById('btn-merge'),
      btnUpgrade: document.getElementById('btn-upgrade'),
      btnDex: document.getElementById('btn-dex'),
      yesBanner: document.getElementById('yes-banner'),
      yesPromptText: document.getElementById('yes-prompt-text'),
      btnYesAccept: document.getElementById('btn-yes-accept'),
      feverBar: document.getElementById('fever-bar'),
      modalOverlay: document.getElementById('modal-overlay'),
      modalContent: document.getElementById('modal-content'),
      toast: document.getElementById('toast')
    };

    this.photoZone = new NoblipsPhotoZone({
      getState: () => this.state,
      onToast: (m) => this.showToast(m),
      t: this.t
    });

    this.bindEvents();
    this.updateLabels();
    this.renderIsland();
    this.updateHud();
    this.checkOfflineEarnings();
    this.startLoop();
  }

  saveState() {
    this.state.lastSaved = Date.now();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.state)); } catch {}
  }

  getCps() {
    let base = 0;
    for (const c of this.state.island) {
      const def = NOBLIPS_EVOS[c.lv - 1] || NOBLIPS_EVOS[0];
      base += def.cps;
    }
    const poolBonus = this.state.poolLv * 4;
    const autoMult = 1 + (this.state.autoLv - 1) * 0.25;
    const feverMult = this.isFever() ? 3 : 1;
    return Math.round((base + poolBonus) * autoMult * feverMult);
  }

  isFever() {
    return Date.now() < this.feverUntil;
  }

  getSummonCost() {
    return Math.round(18 * Math.pow(1.18, Math.min(35, this.state.summons)));
  }

  addScore(pts) {
    const prev = Math.min(PHOTO_STICKERS.length, 1 + Math.floor((this.state.score || 0) / 100));
    this.state.score = (this.state.score || 0) + pts;
    const next = Math.min(PHOTO_STICKERS.length, 1 + Math.floor(this.state.score / 100));
    if (next > prev) {
      sound.playMerge();
      this.showToast(this.t('pzUnlockToast', { n: next, total: PHOTO_STICKERS.length }));
    }
  }

  showToast(msg) {
    this.el.toast.textContent = msg;
    this.el.toast.classList.add('show');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.el.toast.classList.remove('show'), 2300);
  }

  spawnFloatText(text, x, y, color = '#E0528D') {
    const d = document.createElement('div');
    d.className = 'float-pop';
    d.textContent = text;
    d.style.left = `${x}px`;
    d.style.top = `${y}px`;
    d.style.color = color;
    document.body.appendChild(d);
    setTimeout(() => d.remove(), 820);
  }

  bindEvents() {
    // Title Start
    const titleStart = document.getElementById('btn-title-start');
    const titleScreen = document.getElementById('title-screen');
    titleStart?.addEventListener('click', () => {
      sound.playPerfectPop();
      titleScreen?.classList.add('hide');
      setTimeout(() => titleScreen?.classList.add('hidden'), 280);
    });

    // Top HUD
    document.getElementById('btn-photo')?.addEventListener('click', () => this.photoZone.open());
    document.getElementById('btn-settings')?.addEventListener('click', () => { sound.playPop(); this.openSettings(); });
    document.getElementById('btn-top-reset')?.addEventListener('click', () => {
      sound.playPop();
      this.autoMerge();
    });

    // Hold-to-blow Bubble Button (also works on Chief Noblips!)
    const startBlow = (e) => {
      e.preventDefault();
      if (this.blowing) return;
      this.blowing = true;
      this.blowPct = 8;
      this.lastBlowTs = performance.now();
      this.el.btnBlow.classList.add('holding');
      this.el.btnBlow.textContent = this.t('releaseNow');
      this.el.chiefImg.src = './assets/chars/nb_heart_eyes.png';
      sound.playPop();
      this.tickBlow();
    };
    const endBlow = (e) => {
      if (!this.blowing) return;
      e.preventDefault();
      this.finishBlow();
    };

    [this.el.btnBlow, this.el.chiefImg].forEach((target) => {
      target.addEventListener('pointerdown', startBlow);
    });
    window.addEventListener('pointerup', endBlow);
    window.addEventListener('pointercancel', endBlow);

    // Action buttons
    this.el.btnSummon.addEventListener('click', () => this.summonNoblips(false));
    this.el.btnMerge.addEventListener('click', () => this.autoMerge());
    this.el.btnUpgrade.addEventListener('click', () => { sound.playPop(); this.openUpgrades(); });
    this.el.btnDex.addEventListener('click', () => { sound.playPop(); this.openDex(); });

    // Noblopy pool taps
    document.querySelectorAll('.pool-noblopy').forEach((np) => {
      np.addEventListener('click', (e) => {
        sound.playSplash();
        np.classList.remove('splash-jump');
        void np.offsetWidth;
        np.classList.add('splash-jump');
        const bonus = (8 + this.state.poolLv * 6) * (this.isFever() ? 3 : 1);
        this.state.coins += bonus;
        this.addScore(10);
        this.spawnFloatText(`💦 +${fmt(bonus)}`, e.clientX, e.clientY - 12, '#3B82F6');
        this.completeMission(4);
        this.updateHud();
      });
    });

    // YES! Fever button
    this.el.btnYesAccept.addEventListener('click', () => this.activateYesFever());

    this.el.modalOverlay.addEventListener('click', (e) => {
      if (e.target === this.el.modalOverlay) this.closeModal();
    });
  }

  randomizeChiefSize() {
    // Randomly vary between small (0.72) and huge (1.30) each round!
    const presets = [0.72, 0.85, 1.0, 1.15, 1.3];
    this.targetScale = presets[Math.floor(Math.random() * presets.length)];
    const spot = document.querySelector('.chief-spot');
    if (spot) {
      spot.style.transform = `translateX(-50%) scale(${this.targetScale})`;
    }
  }

  tickBlow() {
    if (!this.blowing) return;
    const now = performance.now();
    const dt = (now - this.lastBlowTs) / 1000;
    this.lastBlowTs = now;
    // Scale inflation speed gently so small rings need a quick tap-hold and big rings need a longer hold
    const speed = 78 / Math.sqrt(this.targetScale);
    this.blowPct += dt * speed;

    if (this.blowPct >= 108) {
      this.finishBlow(true);
      return;
    }

    const scale = 0.22 + (this.blowPct / 100) * 0.92;
    this.el.bubbleOrb.style.opacity = '1';
    this.el.bubbleOrb.style.transform = `translate(-50%, -50%) scale(${scale})`;
    const inSweet = this.blowPct >= 68 && this.blowPct <= 95;
    this.el.bubbleRing.classList.toggle('sweet', inSweet);
    this.el.bubbleOrb.classList.toggle('sweet', inSweet);

    this.blowRaf = requestAnimationFrame(() => this.tickBlow());
  }

  finishBlow(overblown = false) {
    this.blowing = false;
    cancelAnimationFrame(this.blowRaf);
    this.el.btnBlow.classList.remove('holding');
    this.el.btnBlow.textContent = this.t('holdBubble');
    this.el.bubbleOrb.style.opacity = '0';
    this.el.bubbleOrb.style.transform = 'translate(-50%, -50%) scale(0.1)';
    this.el.bubbleRing.classList.remove('sweet');
    this.el.bubbleOrb.classList.remove('sweet');

    const rect = this.el.chiefImg.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + 14;
    const baseGain = (10 + this.state.bubbleLv * 8) * (this.isFever() ? 3 : 1);

    if (overblown) {
      sound.playOops();
      this.el.chiefImg.src = './assets/chars/nb_shock.png';
      this.state.coins += Math.round(baseGain * 0.4);
      this.spawnFloatText(this.t('oopsPop'), cx, cy, '#7A7D80');
      setTimeout(() => { if (!this.blowing) this.el.chiefImg.src = './assets/chars/nb_cheer.png'; }, 700);
    } else if (this.blowPct >= 68 && this.blowPct <= 95) {
      sound.playPerfectPop();
      this.el.chiefImg.src = './assets/chars/nb_gift_pop.png';
      const gain = baseGain * 3;
      this.state.coins += gain;
      this.addScore(35);
      this.spawnFloatText(`${this.t('perfectPop')} +${fmt(gain)}`, cx, cy, '#E0528D');
      if (this.state.island.length < MAX_ISLAND) {
        this.summonNoblips(true);
      }
      setTimeout(() => { if (!this.blowing) this.el.chiefImg.src = './assets/chars/nb_cheer.png'; }, 600);
    } else {
      sound.playPop();
      this.el.chiefImg.src = './assets/chars/nb_cheer.png';
      const gain = Math.max(5, Math.round(baseGain * (this.blowPct / 80)));
      this.state.coins += gain;
      this.addScore(10);
      this.spawnFloatText(`🫧 +${fmt(gain)}`, cx, cy, '#F278A8');
    }

    // Randomize Chief Noblips & dashed ring size for the next round!
    this.randomizeChiefSize();
    this.completeMission(1);
    this.saveState();
    this.updateHud();
  }

  summonNoblips(isFree = false) {
    if (this.state.island.length >= MAX_ISLAND) {
      if (!isFree) {
        sound.playOops();
        this.showToast(this.t('islandFull'));
      }
      return;
    }
    const cost = this.getSummonCost();
    if (!isFree) {
      if (this.state.coins < cost) {
        sound.playOops();
        this.showToast(this.t('notEnoughCoins'));
        return;
      }
      this.state.coins -= cost;
      this.state.summons++;
    }
    const startLv = this.state.bubbleLv >= 5 ? 2 : 1;
    this.state.island.push({
      uid: `u_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      lv: startLv,
      x: 14 + Math.round(Math.random() * 72),
      y: 22 + Math.round(Math.random() * 58)
    });
    if (!this.state.discovered.includes(startLv)) this.state.discovered.push(startLv);
    this.addScore(15);
    sound.playPop();
    if (!isFree) this.completeMission(2);
    this.saveState();
    this.renderIsland();
    this.updateHud();
  }

  mergePair(idxA, idxB) {
    const a = this.state.island[idxA];
    const b = this.state.island[idxB];
    if (!a || !b || a.lv !== b.lv || a.lv >= NOBLIPS_EVOS.length) return false;
    const nextLv = a.lv + 1;
    a.lv = nextLv;
    this.state.island.splice(idxB, 1);

    sound.playMerge();
    this.addScore(45 * nextLv);
    const def = NOBLIPS_EVOS[nextLv - 1];
    if (!this.state.discovered.includes(nextLv)) {
      this.state.discovered.push(nextLv);
      this.showToast(this.t('newEvoToast', { name: def.name[this.state.lang] || def.name.en }));
    }
    this.completeMission(3);
    this.saveState();
    this.renderIsland();
    this.updateHud();
    return true;
  }

  autoMerge() {
    for (let i = 0; i < this.state.island.length; i++) {
      for (let j = i + 1; j < this.state.island.length; j++) {
        if (this.state.island[i].lv === this.state.island[j].lv && this.state.island[i].lv < NOBLIPS_EVOS.length) {
          this.mergePair(i, j);
          return;
        }
      }
    }
    sound.playOops();
    this.showToast(this.t('noMergeHint'));
  }

  renderIsland() {
    this.el.islandLayer.innerHTML = this.state.island
      .map((c, idx) => {
        const def = NOBLIPS_EVOS[c.lv - 1] || NOBLIPS_EVOS[0];
        return `
          <div class="island-char ${this.isFever() ? 'fever-dance' : ''}" data-idx="${idx}" data-lv="${c.lv}"
            style="left:${c.x}%; top:${c.y}%; animation-delay:${(idx % 5) * 0.18}s;">
            <img src="${def.img}" alt="${def.id}" draggable="false" />
            <span class="char-lv-tag">Lv.${c.lv}</span>
          </div>`;
      })
      .join('');

    // Enable drag-to-move & drag-to-merge right on the cloud island!
    const layer = this.el.islandLayer;
    layer.querySelectorAll('.island-char').forEach((el) => {
      const idx = Number(el.dataset.idx);
      const myLv = Number(el.dataset.lv);
      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        el.setPointerCapture(e.pointerId);
        el.classList.add('dragging');

        // Highlight matching merge targets
        layer.querySelectorAll('.island-char').forEach((other) => {
          if (other !== el && Number(other.dataset.lv) === myLv && myLv < NOBLIPS_EVOS.length) {
            other.classList.add('merge-target');
          }
        });

        const onMove = (ev) => {
          const rect = layer.getBoundingClientRect();
          const nx = Math.max(8, Math.min(92, ((ev.clientX - rect.left) / rect.width) * 100));
          const ny = Math.max(14, Math.min(86, ((ev.clientY - rect.top) / rect.height) * 100));
          el.style.left = `${nx}%`;
          el.style.top = `${ny}%`;
          this.state.island[idx].x = Math.round(nx);
          this.state.island[idx].y = Math.round(ny);
        };

        const onUp = () => {
          el.classList.remove('dragging');
          layer.querySelectorAll('.merge-target').forEach((o) => o.classList.remove('merge-target'));
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp);

          // Check distance to any same-level Noblips for instant merge!
          const cur = this.state.island[idx];
          for (let j = 0; j < this.state.island.length; j++) {
            if (j === idx) continue;
            const other = this.state.island[j];
            if (other.lv === cur.lv && Math.hypot(other.x - cur.x, other.y - cur.y) < 16) {
              this.mergePair(idx, j);
              return;
            }
          }
          this.saveState();
        };

        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);
      });
    });
  }

  activateYesFever() {
    this.yesPromptOpen = false;
    this.el.yesBanner.classList.add('hidden');
    this.feverUntil = Date.now() + 10000;
    this.nextYesAt = Date.now() + 34000;
    sound.playFever();
    this.addScore(50);
    this.showToast(this.t('feverActive'));
    this.renderIsland();
    this.updateHud();
  }

  startLoop() {
    // 1-second idle income & YES! fever check
    setInterval(() => {
      const cps = this.getCps();
      this.state.coins += cps;

      // Fever bar countdown
      if (this.isFever()) {
        const rem = Math.ceil((this.feverUntil - Date.now()) / 1000);
        this.el.feverBar.textContent = `${this.t('feverActive')} (${rem}s)`;
        this.el.feverBar.classList.remove('hidden');
      } else {
        if (!this.el.feverBar.classList.contains('hidden')) {
          this.el.feverBar.classList.add('hidden');
          this.renderIsland();
        }
        // Trigger silly YES! favor pop-up
        if (!this.yesPromptOpen && Date.now() >= this.nextYesAt) {
          this.yesPromptOpen = true;
          const list = YES_PROMPTS[this.state.lang] || YES_PROMPTS.en;
          this.el.yesPromptText.textContent = list[Math.floor(Math.random() * list.length)];
          this.el.yesBanner.classList.remove('hidden');
          sound.playPop();
        }
      }

      // Gentle random wander for one character every 2s so the island feels super alive!
      if (this.state.island.length > 0 && Math.random() < 0.55) {
        const idx = Math.floor(Math.random() * this.state.island.length);
        const ch = this.state.island[idx];
        const el = this.el.islandLayer.querySelector(`[data-idx="${idx}"]`);
        if (el && !el.classList.contains('dragging')) {
          ch.x = Math.max(12, Math.min(88, ch.x + (Math.random() - 0.5) * 16));
          ch.y = Math.max(18, Math.min(82, ch.y + (Math.random() - 0.5) * 14));
          el.style.left = `${Math.round(ch.x)}%`;
          el.style.top = `${Math.round(ch.y)}%`;
        }
      }

      this.updateHud();
    }, 1000);

    // Periodic save every 10s
    setInterval(() => this.saveState(), 10000);
  }

  checkOfflineEarnings() {
    const elapsedSec = Math.min(8 * 3600, Math.floor((Date.now() - (this.state.lastSaved || Date.now())) / 1000));
    if (elapsedSec >= 60) {
      const earned = Math.round(this.getCps() * elapsedSec * 0.5);
      if (earned > 0) {
        this.openModal(`
          <img src="./assets/chars/nb_onsen.png" class="modal-mascot" alt="Noblips" />
          <h3>${this.t('offlineTitle')}</h3>
          <div class="offline-amt">🪙 +${fmt(earned)}</div>
          <button type="button" class="btn-primary big" id="m-claim-off">${this.t('offlineClaim')}</button>
        `);
        document.getElementById('m-claim-off').addEventListener('click', () => {
          this.state.coins += earned;
          this.saveState();
          this.updateHud();
          sound.playPerfectPop();
          this.closeModal();
        });
      }
    }
  }

  updateHud() {
    this.el.coins.textContent = fmt(this.state.coins);
    this.el.cps.textContent = `${fmt(this.getCps())}${this.t('cpsUnit')}`;
    this.el.score.textContent = fmt(this.state.score || 0);
    this.el.summonCost.textContent = `🪙${fmt(this.getSummonCost())}`;
    this.updateMissionBar();
  }

  hasMergeablePair() {
    for (let i = 0; i < this.state.island.length; i++) {
      for (let j = i + 1; j < this.state.island.length; j++) {
        if (this.state.island[i].lv === this.state.island[j].lv && this.state.island[i].lv < NOBLIPS_EVOS.length) {
          return true;
        }
      }
    }
    return false;
  }

  completeMission(step) {
    if ((this.state.missionStep || 1) !== step) return;
    const reward = step <= 5 ? step * 40 + 10 : 250;
    this.state.coins += reward;
    this.addScore(30);
    this.state.missionStep = step + 1;
    sound.playMerge();
    this.showToast(this.t('mClear', { r: reward }));
    this.saveState();
    this.updateHud();
  }

  updateMissionBar() {
    const step = this.state.missionStep || 1;
    const txtEl = document.getElementById('mission-text');
    const rewEl = document.getElementById('mission-reward');
    if (!txtEl || !rewEl) return;

    // Clear previous pulsing guides
    [this.el.btnBlow, this.el.btnSummon, this.el.btnMerge, this.el.btnUpgrade].forEach((b) =>
      b?.classList.remove('pulse-guide')
    );

    const canMerge = this.hasMergeablePair();
    if (canMerge) this.el.btnMerge.classList.add('has-merge');
    else this.el.btnMerge.classList.remove('has-merge');

    if (step === 1) {
      txtEl.textContent = this.t('m1');
      rewEl.textContent = '🪙+50';
      this.el.btnBlow.classList.add('pulse-guide');
    } else if (step === 2) {
      txtEl.textContent = this.t('m2');
      rewEl.textContent = '🪙+90';
      this.el.btnSummon.classList.add('pulse-guide');
    } else if (step === 3) {
      txtEl.textContent = this.t('m3');
      rewEl.textContent = '🪙+130';
      if (canMerge) this.el.btnMerge.classList.add('pulse-guide');
      else this.el.btnSummon.classList.add('pulse-guide');
    } else if (step === 4) {
      txtEl.textContent = this.t('m4');
      rewEl.textContent = '🪙+170';
    } else if (step === 5) {
      txtEl.textContent = this.t('m5');
      rewEl.textContent = '🪙+210';
      this.el.btnUpgrade.classList.add('pulse-guide');
    } else {
      const targetLv = Math.min(NOBLIPS_EVOS.length, Math.max(4, Math.max(...this.state.discovered) + 1));
      txtEl.textContent = this.t('mNext', { lv: targetLv });
      rewEl.textContent = '🏆+100';
      if (canMerge) this.el.btnMerge.classList.add('pulse-guide');
    }
  }

  updateLabels() {
    document.title = this.t('appTitle');
    const tLogo = document.getElementById('title-sub-text');
    if (tLogo) tLogo.textContent = this.t('appTitle');
    const tStart = document.getElementById('btn-title-start');
    if (tStart) tStart.textContent = this.t('startBtn');
    if (!this.blowing) this.el.btnBlow.textContent = this.t('holdBubble');
    document.getElementById('lbl-summon').textContent = this.t('summonBtn');
    document.getElementById('lbl-merge').textContent = this.t('mergeBtn');
    document.getElementById('lbl-upgrade').textContent = this.t('upgradeBtn');
    document.getElementById('lbl-dex').textContent = this.t('dexBtn');
    document.getElementById('yes-title-lbl').textContent = this.t('yesFeverTitle');
    this.el.btnYesAccept.textContent = this.t('yesBtn');
  }

  openUpgrades() {
    const bCost = Math.round(40 * Math.pow(1.55, this.state.bubbleLv - 1));
    const pCost = Math.round(60 * Math.pow(1.6, this.state.poolLv - 1));
    const aCost = Math.round(80 * Math.pow(1.65, this.state.autoLv - 1));

    this.openModal(`
      <img src="./assets/chars/nb_bday.png" class="modal-mascot" alt="Upgrade" />
      <h3>✨ ${this.t('upgradeBtn')}</h3>
      <div class="upg-list">
        <div class="upg-row">
          <span>${this.t('upgBubble', { lv: this.state.bubbleLv })}</span>
          <button type="button" class="btn-primary small" data-upg="bubble" data-cost="${bCost}">🪙 ${fmt(bCost)}</button>
        </div>
        <div class="upg-row">
          <span>${this.t('upgPool', { lv: this.state.poolLv })}</span>
          <button type="button" class="btn-primary small" data-upg="pool" data-cost="${pCost}">🪙 ${fmt(pCost)}</button>
        </div>
        <div class="upg-row">
          <span>${this.t('upgAuto', { lv: this.state.autoLv })}</span>
          <button type="button" class="btn-primary small" data-upg="auto" data-cost="${aCost}">🪙 ${fmt(aCost)}</button>
        </div>
      </div>
      <button type="button" class="btn-soft big" style="margin-top:12px" id="m-close-upg">${this.t('closeBtn')}</button>
    `);

    document.querySelectorAll('[data-upg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cost = Number(btn.dataset.cost);
        if (this.state.coins < cost) {
          sound.playOops();
          this.showToast(this.t('notEnoughCoins'));
          return;
        }
        this.state.coins -= cost;
        const type = btn.dataset.upg;
        if (type === 'bubble') this.state.bubbleLv++;
        if (type === 'pool') this.state.poolLv++;
        if (type === 'auto') this.state.autoLv++;
        this.addScore(30);
        this.completeMission(5);
        sound.playMerge();
        this.saveState();
        this.updateHud();
        this.openUpgrades();
      });
    });
    document.getElementById('m-close-upg').addEventListener('click', () => this.closeModal());
  }

  openDex() {
    const lang = this.state.lang;
    this.openModal(`
      <h3>${this.t('dexTitle', { got: this.state.discovered.length, total: NOBLIPS_EVOS.length })}</h3>
      <div class="dex-grid">
        ${NOBLIPS_EVOS.map((e) => {
          const got = this.state.discovered.includes(e.lv);
          return `
            <div class="dex-card ${got ? 'got' : 'locked'}">
              <img src="${e.img}" alt="${e.id}" />
              <div class="dex-lv">Lv.${e.lv}</div>
              <div class="dex-name">${got ? (e.name[lang] || e.name.en) : '???'}</div>
            </div>`;
        }).join('')}
      </div>
      <button type="button" class="btn-primary big" style="margin-top:10px" id="m-close-dex">${this.t('closeBtn')}</button>
    `);
    document.getElementById('m-close-dex').addEventListener('click', () => this.closeModal());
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
        this.updateHud();
        this.openSettings();
      });
    });
    document.getElementById('m-sound').addEventListener('click', () => { sound.toggleMute(); this.openSettings(); });
    document.getElementById('m-vibe').addEventListener('click', () => { sound.toggleVibe(); this.openSettings(); });
    document.getElementById('m-reset').addEventListener('click', () => {
      if (confirm(this.t('resetConfirm'))) { localStorage.removeItem(SAVE_KEY); location.reload(); }
    });
    document.getElementById('m-close').addEventListener('click', () => this.closeModal());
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
  window.__nbApp = new NoblipsApp();
});
