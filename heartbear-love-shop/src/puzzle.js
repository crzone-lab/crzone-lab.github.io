import { STATIONERY_ITEMS, getStageConfig } from './data.js';
import { sound } from './audio.js';

const CAP = 4;

// Seeded PRNG so each stage is reproducible & fair
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class HeartSortPuzzle {
  constructor({ container, onUpdateHud, onStageClear, onToast, getState, spendCoins, t }) {
    this.container = container;
    this.onUpdateHud = onUpdateHud;
    this.onStageClear = onStageClear;
    this.onToast = onToast;
    this.getState = getState;
    this.spendCoins = spendCoins;
    this.t = t;

    this.stageNum = 1;
    this.config = null;
    this.trays = []; // [{ items: [{type, hidden}], sealed: bool, locked: bool }]
    this.selected = -1;
    this.history = [];
    this.moves = 0;
    this.freeUndos = 3;
    this.extraTrayUsed = false;
    this.cleared = false;
  }

  startStage(stageNum) {
    this.stageNum = stageNum;
    this.config = getStageConfig(stageNum);
    this.selected = -1;
    this.history = [];
    this.moves = 0;
    this.freeUndos = 3;
    this.extraTrayUsed = false;
    this.cleared = false;

    const rand = mulberry32(stageNum * 9973 + 1337);
    const pool = [];
    for (let i = 0; i < this.config.typesCount; i++) {
      const itemType = STATIONERY_ITEMS[i % STATIONERY_ITEMS.length].id;
      for (let k = 0; k < CAP; k++) pool.push(itemType);
    }

    // Fisher-Yates shuffle, ensuring no tray starts already solved
    let valid = false;
    let trays = [];
    for (let attempt = 0; attempt < 30 && !valid; attempt++) {
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(rand() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      trays = [];
      let anySolved = false;
      for (let t = 0; t < this.config.typesCount; t++) {
        const slice = pool.slice(t * CAP, (t + 1) * CAP);
        if (slice.every((x) => x === slice[0])) anySolved = true;
        trays.push({
          items: slice.map((type, idx) => ({
            type,
            hidden: this.config.mystery && idx < 2 && t % 2 === 1
          })),
          sealed: false,
          locked: false
        });
      }
      if (!anySolved) valid = true;
    }

    for (let e = 0; e < this.config.emptyTrays; e++) {
      trays.push({
        items: [],
        sealed: false,
        locked: this.config.locked && e === this.config.emptyTrays - 1
      });
    }

    this.trays = trays;
    this.render();
    this.syncHud();
  }

  getSealedCount() {
    return this.trays.filter((tr) => tr.sealed).length;
  }

  syncHud() {
    this.onUpdateHud({
      stage: this.stageNum,
      moves: this.moves,
      sealed: this.getSealedCount(),
      total: this.config.typesCount,
      freeUndos: this.freeUndos,
      extraTrayUsed: this.extraTrayUsed
    });
  }

  topItem(tray) {
    return tray.items.length ? tray.items[tray.items.length - 1] : null;
  }

  canMove(fromIdx, toIdx) {
    if (fromIdx === toIdx) return false;
    const src = this.trays[fromIdx];
    const dst = this.trays[toIdx];
    if (!src || !dst || src.sealed || dst.sealed || src.locked || dst.locked) return false;
    if (src.items.length === 0 || dst.items.length >= CAP) return false;
    const topSrc = this.topItem(src);
    const topDst = this.topItem(dst);
    if (!topDst) return true;
    return !topDst.hidden && topSrc.type === topDst.type;
  }

  handleTrayClick(idx) {
    if (this.cleared) return;
    const tray = this.trays[idx];
    if (tray.locked) {
      sound.playInvalid();
      this.onToast(this.t('lockedTray'));
      return;
    }
    if (tray.sealed) return;

    if (this.selected === -1) {
      if (tray.items.length === 0) return;
      this.selected = idx;
      sound.playPick();
      this.render();
      return;
    }

    if (this.selected === idx) {
      this.selected = -1;
      sound.playPop();
      this.render();
      return;
    }

    if (this.canMove(this.selected, idx)) {
      this.performMove(this.selected, idx);
    } else {
      // If clicking another non-empty tray, switch selection smoothly
      if (tray.items.length > 0 && !tray.sealed) {
        this.selected = idx;
        sound.playPick();
        this.render();
      } else {
        sound.playInvalid();
        this.selected = -1;
        this.render();
      }
    }
  }

  performMove(fromIdx, toIdx) {
    const src = this.trays[fromIdx];
    const dst = this.trays[toIdx];
    const moveType = this.topItem(src).type;

    // Count contiguous matching exposed items on top of src
    let count = 0;
    for (let i = src.items.length - 1; i >= 0; i--) {
      if (!src.items[i].hidden && src.items[i].type === moveType) count++;
      else break;
    }
    const space = CAP - dst.items.length;
    const moved = Math.min(count, space);

    // Save snapshot for Undo
    this.history.push(JSON.stringify(this.trays));
    if (this.history.length > 40) this.history.shift();

    for (let k = 0; k < moved; k++) {
      dst.items.push(src.items.pop());
    }
    // Reveal newly exposed top item in src
    if (src.items.length > 0) {
      src.items[src.items.length - 1].hidden = false;
    }

    this.moves++;
    this.selected = -1;
    sound.playPlace();

    this.checkSeal(toIdx);
    this.render();
    this.syncHud();
    this.checkWin();
  }

  checkSeal(idx) {
    const tr = this.trays[idx];
    if (
      tr.items.length === CAP &&
      tr.items.every((it) => !it.hidden && it.type === tr.items[0].type)
    ) {
      tr.sealed = true;
      sound.playSetComplete();
      this.spawnHeartBurst(idx);
      // Unlock any locked tray once first set is sealed
      for (const other of this.trays) {
        if (other.locked) other.locked = false;
      }
    }
  }

  spawnHeartBurst(trayIdx) {
    const trayEl = this.container.querySelector(`[data-tray="${trayIdx}"]`);
    if (!trayEl) return;
    const rect = trayEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const symbols = ['💗', '💖', '✨', '💌', '🎀'];
    for (let i = 0; i < 10; i++) {
      const p = document.createElement('div');
      p.className = 'heart-particle';
      p.textContent = symbols[i % symbols.length];
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      const angle = (Math.PI * 2 * i) / 10 + (Math.random() - 0.5) * 0.4;
      const dist = 42 + Math.random() * 44;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist - 20}px`);
      document.body.appendChild(p);
      setTimeout(() => p.remove(), 750);
    }
  }

  checkWin() {
    if (this.getSealedCount() >= this.config.typesCount) {
      this.cleared = true;
      sound.playStageClear();
      setTimeout(() => {
        this.onStageClear(this.config, this.moves);
      }, 420);
    }
  }

  undo() {
    if (this.cleared) return;
    if (this.history.length === 0) {
      this.onToast(this.t('toastNoMove'));
      return;
    }
    if (this.freeUndos > 0) {
      this.freeUndos--;
    } else if (!this.spendCoins(15)) {
      this.onToast(this.t('toastNotEnoughCoins'));
      return;
    }
    this.trays = JSON.parse(this.history.pop());
    this.selected = -1;
    sound.playPop();
    this.render();
    this.syncHud();
  }

  addExtraTray() {
    if (this.cleared) return;
    if (this.extraTrayUsed) {
      this.onToast(this.t('toastTrayMax'));
      return;
    }
    if (!this.spendCoins(25)) {
      this.onToast(this.t('toastNotEnoughCoins'));
      return;
    }
    this.extraTrayUsed = true;
    this.trays.push({ items: [], sealed: false, locked: false });
    sound.playChime();
    this.render();
    this.syncHud();
  }

  magicSort() {
    if (this.cleared) return;
    if (!this.spendCoins(40)) {
      this.onToast(this.t('toastNotEnoughCoins'));
      return;
    }
    // Find an unsealed item type and collect all 4 into an available tray
    const unsealedTypes = new Set();
    for (const tr of this.trays) {
      if (tr.sealed) continue;
      for (const it of tr.items) unsealedTypes.add(it.type);
    }
    const targetType = [...unsealedTypes][0];
    if (!targetType) return;

    this.history.push(JSON.stringify(this.trays));

    // Remove all 4 of targetType from existing trays
    const removed = [];
    for (const tr of this.trays) {
      if (tr.sealed) continue;
      const keep = [];
      for (const it of tr.items) {
        if (it.type === targetType && removed.length < CAP) {
          removed.push({ type: targetType, hidden: false });
        } else {
          keep.push(it);
        }
      }
      tr.items = keep;
      if (tr.items.length > 0) tr.items[tr.items.length - 1].hidden = false;
    }

    // Place into an empty tray (or create one if none empty)
    let emptyIdx = this.trays.findIndex((tr) => !tr.sealed && !tr.locked && tr.items.length === 0);
    if (emptyIdx === -1) {
      this.trays.push({ items: [], sealed: false, locked: false });
      emptyIdx = this.trays.length - 1;
    }
    this.trays[emptyIdx].items = removed;
    this.selected = -1;
    this.checkSeal(emptyIdx);
    this.onToast(this.t('toastMagicUsed'));
    this.render();
    this.syncHud();
    this.checkWin();
  }

  render() {
    const itemMap = Object.fromEntries(STATIONERY_ITEMS.map((i) => [i.id, i]));
    const count = this.trays.length;
    const cols = count <= 6 ? 3 : count <= 8 ? 4 : 5;
    this.container.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;

    this.container.innerHTML = this.trays
      .map((tray, idx) => {
        const isSel = idx === this.selected;
        const canDrop = this.selected !== -1 && this.canMove(this.selected, idx);
        const cls = [
          'sort-tray',
          isSel ? 'selected' : '',
          tray.sealed ? 'sealed' : '',
          tray.locked ? 'locked' : '',
          canDrop ? 'droppable' : ''
        ]
          .filter(Boolean)
          .join(' ');

        let inner = '';
        if (tray.locked) {
          inner = `<div class="tray-lock-badge">🎀<br/><span>🔒</span></div>`;
        } else {
          const slotsHtml = tray.items
            .map((it, slotIdx) => {
              const def = itemMap[it.type];
              const isTop = slotIdx === tray.items.length - 1;
              if (it.hidden) {
                return `<div class="sort-item mystery ${isSel && isTop ? 'lifted' : ''}"><span>?</span></div>`;
              }
              return `<div class="sort-item ${isSel && isTop ? 'lifted' : ''}" style="background:${def.bg}; border-color:${def.color};">${def.svg}</div>`;
            })
            .join('');
          inner = `<div class="tray-slots">${slotsHtml}</div>`;
          if (tray.sealed) {
            inner += `<div class="tray-sealed-ribbon">💌</div>`;
          }
        }
        return `<button type="button" class="${cls}" data-tray="${idx}" aria-label="Tray ${idx + 1}">${inner}</button>`;
      })
      .join('');

    this.container.querySelectorAll('.sort-tray').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.handleTrayClick(Number(btn.dataset.tray));
      });
    });
  }
}
