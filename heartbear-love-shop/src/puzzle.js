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
  constructor({ container, onUpdateHud, onStageClear, onSynergyBonus, onToast, getState, spendCoins, t }) {
    this.container = container;
    this.onUpdateHud = onUpdateHud;
    this.onStageClear = onStageClear;
    this.onSynergyBonus = onSynergyBonus;
    this.onToast = onToast;
    this.getState = getState;
    this.spendCoins = spendCoins;
    this.t = t;

    this.stageNum = 1;
    this.config = null;
    this.trays = [];
    this.selected = -1;
    this.history = [];
    this.moves = 0;
    this.combo = 0;
    this.freeUndos = 3;
    this.freeMagics = 0;
    this.extraTrayUsed = false;
    this.cleared = false;
  }

  getDecorLevel() {
    const st = this.getState ? this.getState() : {};
    const zones = Object.keys(st.shopZones || {}).length;
    const placed = (st.shopPlaced || []).length;
    const score = zones * 2 + Math.min(4, placed);
    if (score >= 7) return 3;
    if (score >= 4) return 2;
    if (score >= 1) return 1;
    return 0;
  }

  startStage(stageNum) {
    this.stageNum = stageNum;
    this.config = getStageConfig(stageNum);
    this.selected = -1;
    this.history = [];
    this.moves = 0;
    this.combo = 0;
    this.freeUndos = 3;
    this.freeMagics = this.getDecorLevel() >= 3 ? 1 : 0;
    this.extraTrayUsed = false;
    this.cleared = false;

    const rand = mulberry32(stageNum * 9973 + 1337);
    const pool = [];
    for (let i = 0; i < this.config.typesCount; i++) {
      const itemType = STATIONERY_ITEMS[i % STATIONERY_ITEMS.length].id;
      for (let k = 0; k < CAP; k++) pool.push(itemType);
    }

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
    this.setCompanion('idle');
    this.render();
    this.syncHud();
  }

  setCompanion(mood) {
    const imgEl = document.getElementById('puzzle-hb-img');
    const bbEl = document.getElementById('puzzle-bb-img');
    const txtEl = document.getElementById('puzzle-hb-text');
    const badgeEl = document.getElementById('puzzle-synergy-badge');
    const dotsEl = document.getElementById('puzzle-combo-dots');
    if (!imgEl || !txtEl) return;

    const lang = (this.getState && this.getState().lang) || 'ko';
    const lvl = this.getDecorLevel();
    if (badgeEl) {
      const badgeMap = {
        ko: `✨ 꾸미기 Lv.${lvl}`,
        zh: `✨ 装扮 Lv.${lvl}`,
        en: `✨ Decor Lv.${lvl}`,
        ja: `✨ デコ Lv.${lvl}`,
        vi: `✨ Trang trí Lv.${lvl}`
      };
      badgeEl.textContent = badgeMap[lang] || badgeMap.en;
    }
    if (dotsEl) {
      const filled = this.combo % 3;
      const showCount = mood === 'synergy' ? 3 : filled;
      dotsEl.textContent = '💗'.repeat(showCount) + '🤍'.repeat(3 - showCount);
    }

    const bonusPts = 20 + lvl * 15;
    const moods = {
      idle: {
        img: './assets/emo/love5.png',
        ko: '같은 굿즈 4개를 모아줘! 💗',
        zh: '把4个同款整理在一起！💗',
        en: 'Group 4 matching goods! 💗',
        ja: '同じグッズを4つ集めてね！💗',
        vi: 'Gom 4 món giống nhau nhé! 💗'
      },
      pick: {
        img: './assets/emo/thinking.png',
        ko: '드래그하거나 빈 상자를 눌러봐!',
        zh: '拖动或点击空盒子吧！',
        en: 'Drag or tap a glowing box!',
        ja: 'ドラッグか空き箱をタップ！',
        vi: 'Kéo hoặc chạm vào khay trống!'
      },
      move: {
        img: './assets/emo/good.png',
        ko: '좋아! 잘 정리되고 있어 ✨',
        zh: '太棒啦！继续加油 ✨',
        en: 'Nice move! Keep going ✨',
        ja: 'いい感じ！そのまま ✨',
        vi: 'Tuyệt vời! Tiếp tục nhé ✨'
      },
      synergy: {
        img: './assets/emo/love6two.png',
        ko: `💙 블루베어 응원! +${bonusPts}점 보너스!`,
        zh: `💙 蓝蓝熊应援！+${bonusPts}分奖励！`,
        en: `💙 Bluebear Boost! +${bonusPts} pts!`,
        ja: `💙 ブルーベア応援！+${bonusPts}点！`,
        vi: `💙 Bluebear cổ vũ! +${bonusPts} điểm!`
      },
      seal: {
        img: './assets/emo/love1.png',
        ko: '굿즈 세트 완성! 💌',
        zh: '文具套装完成！💌',
        en: 'Goods set sealed! 💌',
        ja: 'グッズセット完成！💌',
        vi: 'Hoàn thành bộ quà! 💌'
      },
      invalid: {
        img: './assets/emo/embar.png',
        ko: '같은 굿즈끼리만 올라가!',
        zh: '只能叠在同款上面哦！',
        en: 'Only matching goods stack!',
        ja: '同じグッズだけ重ねられるよ！',
        vi: 'Chỉ xếp chồng món giống nhau!'
      }
    };
    const m = moods[mood] || moods.idle;
    imgEl.src = m.img;
    imgEl.classList.remove('pop-bounce');
    void imgEl.offsetWidth;
    imgEl.classList.add('pop-bounce');
    if (bbEl && (mood === 'synergy' || mood === 'seal')) {
      bbEl.classList.remove('pop-bounce');
      void bbEl.offsetWidth;
      bbEl.classList.add('pop-bounce');
    }
    txtEl.textContent = m[lang] || m.ko;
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
      freeMagics: this.freeMagics,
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
      this.setCompanion('invalid');
      this.onToast(this.t('lockedTray'));
      return;
    }
    if (tray.sealed) return;

    if (this.selected === -1) {
      if (tray.items.length === 0) return;
      this.selected = idx;
      sound.playPick();
      this.setCompanion('pick');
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
      if (tray.items.length > 0 && !tray.sealed) {
        this.selected = idx;
        sound.playPick();
        this.setCompanion('pick');
        this.render();
      } else {
        sound.playInvalid();
        this.setCompanion('invalid');
        this.selected = -1;
        this.render();
      }
    }
  }

  performMove(fromIdx, toIdx) {
    const src = this.trays[fromIdx];
    const dst = this.trays[toIdx];
    const moveType = this.topItem(src).type;

    let count = 0;
    for (let i = src.items.length - 1; i >= 0; i--) {
      if (!src.items[i].hidden && src.items[i].type === moveType) count++;
      else break;
    }
    const space = CAP - dst.items.length;
    const moved = Math.min(count, space);

    this.history.push(JSON.stringify(this.trays));
    if (this.history.length > 40) this.history.shift();

    for (let k = 0; k < moved; k++) {
      dst.items.push(src.items.pop());
    }
    if (src.items.length > 0) {
      src.items[src.items.length - 1].hidden = false;
    }

    this.moves++;
    this.combo++;
    this.selected = -1;
    sound.playPlace();

    const sealedNow = this.checkSeal(toIdx);
    if (sealedNow) {
      this.setCompanion('seal');
    } else if (this.combo % 3 === 0) {
      const lvl = this.getDecorLevel();
      const bonusScore = 20 + lvl * 15;
      const bonusCoins = 5 + lvl * 5;
      sound.playChime();
      this.spawnHeartBurst(toIdx);
      this.setCompanion('synergy');
      if (this.onSynergyBonus) this.onSynergyBonus(bonusScore, bonusCoins);
    } else {
      this.setCompanion('move');
    }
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
      for (const other of this.trays) {
        if (other.locked) other.locked = false;
      }
      return true;
    }
    return false;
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
    if (this.freeMagics > 0) {
      this.freeMagics--;
    } else if (!this.spendCoins(40)) {
      this.onToast(this.t('toastNotEnoughCoins'));
      return;
    }
    const unsealedTypes = new Set();
    for (const tr of this.trays) {
      if (tr.sealed) continue;
      for (const it of tr.items) unsealedTypes.add(it.type);
    }
    const targetType = [...unsealedTypes][0];
    if (!targetType) return;

    this.history.push(JSON.stringify(this.trays));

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

    let emptyIdx = this.trays.findIndex((tr) => !tr.sealed && !tr.locked && tr.items.length === 0);
    if (emptyIdx === -1) {
      this.trays.push({ items: [], sealed: false, locked: false });
      emptyIdx = this.trays.length - 1;
    }
    this.trays[emptyIdx].items = removed;
    this.selected = -1;
    this.checkSeal(emptyIdx);
    this.setCompanion('seal');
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
    this.container.dataset.cols = String(cols);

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
          // Determine how many top contiguous matching items will move if this tray is selected
          let topRun = 0;
          if (isSel && tray.items.length > 0) {
            const topType = tray.items[tray.items.length - 1].type;
            for (let k = tray.items.length - 1; k >= 0; k--) {
              if (!tray.items[k].hidden && tray.items[k].type === topType) topRun++;
              else break;
            }
          }
          const slotsHtml = tray.items
            .map((it, slotIdx) => {
              const def = itemMap[it.type];
              const isLifted = isSel && slotIdx >= tray.items.length - topRun;
              if (it.hidden) {
                return `<div class="sort-item mystery ${isLifted ? 'lifted' : ''}"><span>?</span></div>`;
              }
              return `
                <div class="sort-item ${isLifted ? 'lifted' : ''}" style="background:${def.bg}; border-color:${def.color};">
                  <img src="${def.img}" alt="${def.id}" class="sort-hb-img" draggable="false" />
                  <span class="sort-item-badge" style="background:${def.color};">${def.badge}</span>
                </div>`;
            })
            .join('');
          inner = `<div class="tray-slots">${slotsHtml}</div>`;
          if (isSel) {
            inner += `<div class="tray-sel-pill">✨</div>`;
          } else if (canDrop) {
            inner += `<div class="tray-drop-arrow">⬇️</div>`;
          }
          if (tray.sealed) {
            inner += `<div class="tray-sealed-ribbon">💌</div>`;
          }
        }
        return `<button type="button" class="${cls}" data-tray="${idx}" aria-label="Tray ${idx + 1}">${inner}</button>`;
      })
      .join('');

    this.container.querySelectorAll('.sort-tray').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        if (this.cleared) return;
        const fromIdx = Number(btn.dataset.tray);
        const tray = this.trays[fromIdx];
        const startX = e.clientX;
        const startY = e.clientY;
        let isDragging = false;
        let ghost = null;
        let lastHover = null;

        const canStartDrag = !tray.sealed && !tray.locked && tray.items.length > 0;

        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;
          if (!isDragging && canStartDrag && Math.hypot(dx, dy) > 8) {
            isDragging = true;
            this.selected = fromIdx;
            sound.playPick();
            this.setCompanion('pick');

            // Build floating ghost of the top contiguous matching items
            const topType = tray.items[tray.items.length - 1].type;
            const def = itemMap[topType];
            let run = 0;
            for (let k = tray.items.length - 1; k >= 0; k--) {
              if (!tray.items[k].hidden && tray.items[k].type === topType) run++;
              else break;
            }
            ghost = document.createElement('div');
            ghost.className = 'drag-ghost';
            ghost.innerHTML = Array.from({ length: run })
              .map(
                () => `
                <div class="sort-item ghost-card" style="background:${def.bg}; border-color:${def.color};">
                  <img src="${def.img}" alt="${def.id}" class="sort-hb-img" />
                  <span class="sort-item-badge" style="background:${def.color};">${def.badge}</span>
                </div>`
              )
              .join('');
            document.body.appendChild(ghost);

            // Dim source top items & highlight droppable trays
            const srcItems = btn.querySelectorAll('.sort-item');
            for (let i = srcItems.length - run; i < srcItems.length; i++) {
              if (srcItems[i]) srcItems[i].classList.add('dragging-src');
            }
            this.container.querySelectorAll('.sort-tray').forEach((el) => {
              const ti = Number(el.dataset.tray);
              if (this.canMove(fromIdx, ti)) el.classList.add('droppable');
            });
          }

          if (isDragging && ghost) {
            ghost.style.left = `${ev.clientX}px`;
            ghost.style.top = `${ev.clientY}px`;
            const targetEl = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.sort-tray');
            if (lastHover && lastHover !== targetEl) lastHover.classList.remove('drag-over');
            if (targetEl) {
              const ti = Number(targetEl.dataset.tray);
              if (this.canMove(fromIdx, ti)) {
                targetEl.classList.add('drag-over');
                lastHover = targetEl;
              } else {
                lastHover = null;
              }
            } else {
              lastHover = null;
            }
          }
        };

        const cleanup = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
          if (ghost) ghost.remove();
          if (lastHover) lastHover.classList.remove('drag-over');
        };

        const onUp = (ev) => {
          cleanup();
          if (isDragging) {
            const targetEl = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.sort-tray');
            const toIdx = targetEl ? Number(targetEl.dataset.tray) : -1;
            if (toIdx !== -1 && toIdx !== fromIdx && this.canMove(fromIdx, toIdx)) {
              this.performMove(fromIdx, toIdx);
            } else {
              if (toIdx !== -1 && toIdx !== fromIdx) {
                sound.playInvalid();
                this.setCompanion('invalid');
              }
              this.selected = -1;
              this.render();
            }
          } else {
            this.handleTrayClick(fromIdx);
          }
        };

        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });
    });
  }
}
