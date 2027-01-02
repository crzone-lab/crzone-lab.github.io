import { PHOTO_STICKERS } from './data.js';
import { sound } from './audio.js';

// Fruit Rabbit-identical Fullscreen AR Photo Zone with Always-Working Camera Flip & Score + Branch Sticker Unlocks
export class HeartbearPhotoZone {
  constructor({ getState, onToast, t }) {
    this.getState = getState;
    this.onToast = onToast;
    this.t = t;

    this.stream = null;
    this.facingMode = 'user';
    this.isMirror = true;
    this.isSwitching = false;
    this.capturedDataUrl = null;
    this.selectedEl = null;

    this.shutter = new Audio('../global_assets/camera_shutter.mp3');
    this.shutter.preload = 'auto';

    this.el = {
      screen: document.getElementById('photo-zone-screen'),
      video: document.getElementById('camera-preview'),
      capturedImg: document.getElementById('pz-captured-img'),
      layer: document.getElementById('sticker-layer'),
      stickerList: document.getElementById('sticker-list'),
      unlockSummary: document.getElementById('pz-unlock-summary'),
      closeBtn: document.getElementById('close-photo-btn'),
      flipBtn: document.getElementById('flip-camera-btn'),
      captureBtn: document.getElementById('capture-btn'),
      saveBtn: document.getElementById('save-photo-btn'),
      retakeBtn: document.getElementById('retake-photo-btn'),
      canvas: document.getElementById('photo-render-canvas')
    };

    this.bindEvents();
  }

  getUnlockedCount() {
    const st = this.getState();
    const score = st.score || 0;
    const branchBonus = st.branchStickers || 0;
    return Math.min(PHOTO_STICKERS.length, 1 + Math.floor(score / 100) + branchBonus);
  }

  bindEvents() {
    if (!this.el.screen) return;
    this.el.closeBtn?.addEventListener('click', () => this.close());
    this.el.flipBtn?.addEventListener('click', () => this.flipCamera());
    this.el.captureBtn?.addEventListener('click', () => this.capture());
    this.el.saveBtn?.addEventListener('click', () => this.savePhoto());
    this.el.retakeBtn?.addEventListener('click', () => this.retake());
    this.el.layer?.addEventListener('pointerdown', (e) => {
      if (e.target === this.el.layer) this.deselectAll();
    });
  }

  async open() {
    if (!this.el.screen) return;
    sound.playPop();
    this.el.screen.classList.remove('hidden');
    this.capturedDataUrl = null;
    this.el.capturedImg.classList.add('hidden');
    this.el.saveBtn.classList.add('hidden');
    this.el.retakeBtn.classList.add('hidden');
    this.el.captureBtn.classList.remove('hidden');
    this.el.layer.innerHTML = '';
    this.renderStickerShelf();
    await this.startCamera();
  }

  close() {
    sound.playPop();
    this.stopCamera();
    this.el.screen.classList.add('hidden');
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((tr) => tr.stop());
      this.stream = null;
    }
    if (this.el.video) this.el.video.srcObject = null;
  }

  async startCamera() {
    this.stopCamera();
    if (!navigator.mediaDevices?.getUserMedia) return;
    try {
      let stream = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { exact: this.facingMode }, width: { ideal: 1280 }, height: { ideal: 1280 } },
          audio: false
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: this.facingMode }, width: { ideal: 1280 }, height: { ideal: 1280 } },
          audio: false
        });
      }
      this.stream = stream;
      this.el.video.srcObject = stream;
      this.isMirror = this.facingMode === 'user';
      this.el.video.style.transform = this.isMirror ? 'scaleX(-1)' : 'none';
      await this.el.video.play().catch(() => {});
    } catch {}
  }

  async flipCamera() {
    if (this.isSwitching) return;
    this.isSwitching = true;
    sound.playPop();
    // Always exit captured preview immediately so flip works in any state!
    if (this.capturedDataUrl || !this.el.capturedImg.classList.contains('hidden')) {
      this.capturedDataUrl = null;
      this.el.capturedImg.classList.add('hidden');
      this.el.saveBtn.classList.add('hidden');
      this.el.retakeBtn.classList.add('hidden');
      this.el.captureBtn.classList.remove('hidden');
    }
    this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
    this.stopCamera();
    await new Promise((r) => setTimeout(r, 120));
    await this.startCamera();
    this.isSwitching = false;
  }

  renderStickerShelf() {
    const unlocked = this.getUnlockedCount();
    this.el.unlockSummary.textContent = this.t('pzSummary', { n: unlocked, total: PHOTO_STICKERS.length });
    this.el.stickerList.innerHTML = PHOTO_STICKERS.map((s, idx) => {
      const ok = idx < unlocked;
      return `
        <button type="button" class="pz-st-btn ${ok ? '' : 'locked'}" data-idx="${idx}" ${ok ? '' : 'disabled'}>
          <img src="${s.file}" alt="${s.label}" />
          ${ok ? '' : '<span class="pz-lock">🔒</span>'}
        </button>
      `;
    }).join('');
    this.el.stickerList.querySelectorAll('.pz-st-btn:not(.locked)').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = PHOTO_STICKERS[Number(btn.dataset.idx)];
        this.addStickerToLayer(s);
      });
    });
  }

  addStickerToLayer(s) {
    sound.playPop();
    const wrap = document.createElement('div');
    wrap.className = 'pz-placed selected';
    wrap.style.left = '50%';
    wrap.style.top = '50%';
    wrap.dataset.scale = '1';
    wrap.dataset.rot = '0';
    wrap.innerHTML = `
      <img src="${s.file}" alt="${s.label}" draggable="false" />
      <button type="button" class="pz-del">×</button>
    `;
    this.deselectAll();
    this.el.layer.appendChild(wrap);
    this.selectedEl = wrap;

    wrap.querySelector('.pz-del').addEventListener('click', (e) => {
      e.stopPropagation();
      wrap.remove();
    });

    let startX = 0, startY = 0, origL = 0, origT = 0, dragging = false;
    wrap.addEventListener('pointerdown', (e) => {
      if (e.target.classList.contains('pz-del')) return;
      e.stopPropagation();
      this.deselectAll();
      wrap.classList.add('selected');
      this.selectedEl = wrap;
      dragging = true;
      startX = e.clientX;
      startY = e.clientY;
      origL = wrap.offsetLeft;
      origT = wrap.offsetTop;
      wrap.setPointerCapture(e.pointerId);
    });
    wrap.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      wrap.style.left = `${origL + (e.clientX - startX)}px`;
      wrap.style.top = `${origT + (e.clientY - startY)}px`;
    });
    wrap.addEventListener('pointerup', () => { dragging = false; });
  }

  deselectAll() {
    this.el.layer.querySelectorAll('.pz-placed.selected').forEach((el) => el.classList.remove('selected'));
    this.selectedEl = null;
  }

  capture() {
    this.deselectAll();
    try { this.shutter.currentTime = 0; this.shutter.play().catch(() => {}); } catch {}
    sound.haptic(25);
    const wrap = this.el.video.parentElement;
    const w = wrap.clientWidth || 360;
    const h = wrap.clientHeight || 480;
    const canvas = this.el.canvas;
    canvas.width = w * 2;
    canvas.height = h * 2;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);

    ctx.fillStyle = '#FCE7F3';
    ctx.fillRect(0, 0, w, h);

    if (this.el.video.videoWidth > 0) {
      ctx.save();
      if (this.isMirror) {
        ctx.translate(w, 0);
        ctx.scale(-1, 1);
      }
      const vr = this.el.video.videoWidth / this.el.video.videoHeight;
      const cr = w / h;
      let sx = 0, sy = 0, sw = this.el.video.videoWidth, sh = this.el.video.videoHeight;
      if (cr > vr) {
        sh = this.el.video.videoWidth / cr;
        sy = (this.el.video.videoHeight - sh) / 2;
      } else {
        sw = this.el.video.videoHeight * cr;
        sx = (this.el.video.videoWidth - sw) / 2;
      }
      ctx.drawImage(this.el.video, sx, sy, sw, sh, 0, 0, w, h);
      ctx.restore();
    }

    this.el.layer.querySelectorAll('.pz-placed').forEach((el) => {
      const img = el.querySelector('img');
      if (!img || !img.complete) return;
      const rect = img.getBoundingClientRect();
      const pRect = this.el.layer.getBoundingClientRect();
      ctx.drawImage(img, rect.left - pRect.left, rect.top - pRect.top, rect.width, rect.height);
    });

    this.capturedDataUrl = canvas.toDataURL('image/png');
    this.el.capturedImg.src = this.capturedDataUrl;
    this.el.capturedImg.classList.remove('hidden');
    this.el.captureBtn.classList.add('hidden');
    this.el.saveBtn.classList.remove('hidden');
    this.el.retakeBtn.classList.remove('hidden');
  }

  retake() {
    sound.playPop();
    this.capturedDataUrl = null;
    this.el.capturedImg.classList.add('hidden');
    this.el.saveBtn.classList.add('hidden');
    this.el.retakeBtn.classList.add('hidden');
    this.el.captureBtn.classList.remove('hidden');
  }

  savePhoto() {
    if (!this.capturedDataUrl) return;
    sound.playUnlock();
    const a = document.createElement('a');
    a.href = this.capturedDataUrl;
    a.download = `heartbear_goods_mart_${Date.now()}.png`;
    a.click();
  }
}
