import { EMO_LIST, STICKER_SETS, JOURNAL_BGS } from './data.js';
import { sound } from './audio.js';

// Encode/Decode offline Love Letter payload into a compact URL hash/query token
export function encodeLetterToken(letter) {
  try {
    const json = JSON.stringify(letter);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach((b) => (bin += String.fromCharCode(b)));
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch {
    return '';
  }
}

export function decodeLetterToken(token) {
  try {
    let b64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (b64.length % 4) b64 += '=';
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

export class JournalManager {
  constructor({ state, saveState, onPostLetter, onToast, t, getLang }) {
    this.state = state;
    this.saveState = saveState;
    this.onPostLetter = onPostLetter;
    this.onToast = onToast;
    this.t = t;
    this.getLang = getLang;

    this.subTab = 'studio'; // 'studio' | 'album'
    this.bgId = JOURNAL_BGS[0].id;
    this.placed = [
      { id: 'mail', x: 74, y: 28, scale: 1 },
      { id: 'love1', x: 24, y: 74, scale: 0.9 }
    ];
    this.message = '';
    this.draggingIdx = -1;
  }

  getEmoFile(id) {
    const f = EMO_LIST.find((e) => e.id === id);
    return f ? f.file : './assets/emo/love1.png';
  }

  unlockRandomSticker() {
    const allIds = STICKER_SETS.flatMap((s) => s.stickers);
    const missing = allIds.filter((id) => !this.state.stickers.includes(id));
    const pick = missing.length
      ? missing[Math.floor(Math.random() * missing.length)]
      : allIds[Math.floor(Math.random() * allIds.length)];
    const isNew = !this.state.stickers.includes(pick);
    if (isNew) {
      this.state.stickers.push(pick);
      // Check if any set just completed
      for (const set of STICKER_SETS) {
        if (
          !this.state.claimedSets.includes(set.id) &&
          set.stickers.every((id) => this.state.stickers.includes(id))
        ) {
          this.state.claimedSets.push(set.id);
          this.state.coins += 100;
          this.onToast(this.t('setComplete'));
        }
      }
      this.saveState();
    }
    return { id: pick, file: this.getEmoFile(pick), isNew };
  }

  render(root) {
    const lang = this.getLang();
    const totalStickers = STICKER_SETS.reduce((acc, s) => acc + s.stickers.length, 0);

    root.innerHTML = `
      <div class="subtab-bar">
        <button type="button" class="subtab-btn ${this.subTab === 'studio' ? 'active' : ''}" data-sub="studio">💌 ${this.t('studioTab')}</button>
        <button type="button" class="subtab-btn ${this.subTab === 'album' ? 'active' : ''}" data-sub="album">📔 ${this.t('albumTab')} (${this.state.stickers.length}/${totalStickers})</button>
      </div>
      <div id="journal-body"></div>
    `;

    root.querySelectorAll('.subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPop();
        this.subTab = btn.dataset.sub;
        this.render(root);
      });
    });

    const body = root.querySelector('#journal-body');
    if (this.subTab === 'album') {
      this.renderAlbum(body, lang);
    } else {
      this.renderStudio(body, lang);
    }
  }

  renderAlbum(body, lang) {
    body.innerHTML = STICKER_SETS.map((set) => {
      const got = set.stickers.filter((id) => this.state.stickers.includes(id)).length;
      const cards = set.stickers
        .map((id) => {
          const owned = this.state.stickers.includes(id);
          return `
            <div class="album-card ${owned ? 'owned' : 'locked'}">
              <img src="${this.getEmoFile(id)}" alt="${id}" loading="lazy" />
              <span>${owned ? '💗' : '🔒'}</span>
            </div>
          `;
        })
        .join('');
      return `
        <section class="glass-card album-set">
          <div class="album-set-head">
            <strong>${set.title[lang] || set.title.ko}</strong>
            <span class="pill-badge">${got}/${set.stickers.length}</span>
          </div>
          <div class="album-grid">${cards}</div>
        </section>
      `;
    }).join('');
  }

  renderStudio(body, lang) {
    const bgObj = JOURNAL_BGS.find((b) => b.id === this.bgId) || JOURNAL_BGS[0];
    const ownedStickers = this.state.stickers.length ? this.state.stickers : ['love1', 'mail', 'gift'];

    body.innerHTML = `
      <div class="letter-canvas-wrap" id="letter-board" style="background-image:url('${bgObj.file}')">
        <div class="letter-frame-ribbon">💗 Heartbear Love Letter 💗</div>
        <div class="letter-stickers-layer" id="stickers-layer"></div>
        <div class="letter-note-preview" id="letter-note-preview">${this.escapeHtml(this.message || this.t('studioPlaceholder'))}</div>
      </div>

      <div class="studio-controls glass-card">
        <input type="text" id="letter-msg-input" class="pink-input" maxlength="80"
          placeholder="${this.t('studioPlaceholder')}" value="${this.escapeAttr(this.message)}" />

        <div class="studio-section-label">${this.t('studioBg')}</div>
        <div class="bg-picker">
          ${JOURNAL_BGS.map(
            (b) => `
            <button type="button" class="bg-chip ${b.id === this.bgId ? 'active' : ''}" data-bg="${b.id}">
              <img src="${b.file}" alt="${b.name[lang] || b.name.ko}" />
              <span>${b.name[lang] || b.name.ko}</span>
            </button>`
          ).join('')}
        </div>

        <div class="studio-section-label">${this.t('studioStickers')}</div>
        <div class="sticker-tray">
          ${ownedStickers
            .map(
              (id) => `
            <button type="button" class="sticker-pick-btn" data-add-sticker="${id}">
              <img src="${this.getEmoFile(id)}" alt="${id}" />
            </button>`
            )
            .join('')}
        </div>

        <div class="studio-actions">
          <button type="button" class="btn-primary" id="btn-post-sns">💌 ${this.t('studioPostSns')}</button>
          <button type="button" class="btn-soft" id="btn-copy-letter-link">🔗 ${this.t('studioCopyLink')}</button>
          <button type="button" class="btn-soft" id="btn-save-png">💾 ${this.t('studioSavePng')}</button>
          <button type="button" class="btn-ghost" id="btn-clear-board">🧹 ${this.t('studioClear')}</button>
        </div>
      </div>
    `;

    this.renderPlacedStickers(body.querySelector('#stickers-layer'), body.querySelector('#letter-board'));

    const input = body.querySelector('#letter-msg-input');
    const preview = body.querySelector('#letter-note-preview');
    input.addEventListener('input', () => {
      this.message = input.value;
      preview.textContent = this.message || this.t('studioPlaceholder');
    });

    body.querySelectorAll('[data-bg]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPop();
        this.bgId = btn.dataset.bg;
        this.renderStudio(body, lang);
      });
    });

    body.querySelectorAll('[data-add-sticker]').forEach((btn) => {
      btn.addEventListener('click', () => {
        sound.playPick();
        if (this.placed.length >= 10) this.placed.shift();
        this.placed.push({
          id: btn.dataset.addSticker,
          x: 20 + Math.round(Math.random() * 60),
          y: 22 + Math.round(Math.random() * 52),
          scale: 0.95
        });
        this.renderPlacedStickers(body.querySelector('#stickers-layer'), body.querySelector('#letter-board'));
      });
    });

    body.querySelector('#btn-clear-board').addEventListener('click', () => {
      sound.playPop();
      this.placed = [];
      this.renderPlacedStickers(body.querySelector('#stickers-layer'), body.querySelector('#letter-board'));
    });

    body.querySelector('#btn-save-png').addEventListener('click', () => this.exportPng());

    body.querySelector('#btn-post-sns').addEventListener('click', () => {
      const payload = this.buildLetterPayload();
      this.onPostLetter(payload);
    });

    body.querySelector('#btn-copy-letter-link').addEventListener('click', () => {
      const payload = this.buildLetterPayload();
      const token = encodeLetterToken(payload);
      const url = `${location.origin}${location.pathname}?letter=${token}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      sound.playChime();
      this.onToast(this.t('toastCopied'));
    });
  }

  buildLetterPayload() {
    return {
      bgId: this.bgId,
      placed: this.placed.slice(0, 10),
      message: (this.message || this.t('studioPlaceholder')).slice(0, 80),
      author: this.state.nickname || this.t('defaultNick'),
      authorCode: this.state.friendCode,
      createdAt: Date.now()
    };
  }

  renderPlacedStickers(layer, board) {
    layer.innerHTML = this.placed
      .map(
        (st, i) => `
      <div class="placed-sticker" data-idx="${i}" style="left:${st.x}%; top:${st.y}%; transform:translate(-50%,-50%) scale(${st.scale});">
        <img src="${this.getEmoFile(st.id)}" alt="${st.id}" draggable="false" />
        <button type="button" class="sticker-del" data-del="${i}" aria-label="Remove">×</button>
      </div>
    `
      )
      .join('');

    layer.querySelectorAll('.sticker-del').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        sound.playPop();
        this.placed.splice(Number(btn.dataset.del), 1);
        this.renderPlacedStickers(layer, board);
      });
    });

    layer.querySelectorAll('.placed-sticker').forEach((el) => {
      const idx = Number(el.dataset.idx);
      el.addEventListener('pointerdown', (e) => {
        if (e.target.classList.contains('sticker-del')) return;
        el.setPointerCapture(e.pointerId);
        const onMove = (ev) => {
          const rect = board.getBoundingClientRect();
          const nx = Math.max(8, Math.min(92, ((ev.clientX - rect.left) / rect.width) * 100));
          const ny = Math.max(12, Math.min(82, ((ev.clientY - rect.top) / rect.height) * 100));
          this.placed[idx].x = Math.round(nx);
          this.placed[idx].y = Math.round(ny);
          el.style.left = `${this.placed[idx].x}%`;
          el.style.top = `${this.placed[idx].y}%`;
        };
        const onUp = () => {
          el.removeEventListener('pointermove', onMove);
          el.removeEventListener('pointerup', onUp);
        };
        el.addEventListener('pointermove', onMove);
        el.addEventListener('pointerup', onUp);
      });
    });
  }

  async exportPng() {
    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');

    const loadImg = (src) =>
      new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
      });

    const bgObj = JOURNAL_BGS.find((b) => b.id === this.bgId) || JOURNAL_BGS[0];
    const bgImg = await loadImg(bgObj.file);
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);
    } else {
      ctx.fillStyle = '#FFE4F0';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Soft rounded frame
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 14;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

    // Draw placed stickers
    for (const st of this.placed) {
      const img = await loadImg(this.getEmoFile(st.id));
      if (!img) continue;
      const size = 140 * (st.scale || 1);
      const x = (st.x / 100) * canvas.width - size / 2;
      const y = (st.y / 100) * canvas.height - size / 2;
      ctx.drawImage(img, x, y, size, size);
    }

    // Message ribbon at bottom
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.roundRect(40, canvas.height - 110, canvas.width - 80, 68, 22);
    ctx.fill();
    ctx.fillStyle = '#4A2C40';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((this.message || this.t('studioPlaceholder')).slice(0, 42), canvas.width / 2, canvas.height - 68);

    // Watermark
    ctx.fillStyle = 'rgba(242,120,168,0.9)';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText("Heartbear's Love Letter Shop 💗", canvas.width / 2, canvas.height - 20);

    const a = document.createElement('a');
    a.download = `heartbear-letter-${Date.now()}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
    sound.playChime();
  }

  escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  escapeAttr(s) {
    return this.escapeHtml(s);
  }
}
