import { PHOTO_STICKERS } from './data.js';
import { sound } from './audio.js';

// Fruit Rabbit-identical Fullscreen AR Photo Zone with Score-based Heartbear Sticker Unlocks
export class HeartbearPhotoZone {
  constructor({ getState, onToast, t }) {
    this.getState = getState;
    this.onToast = onToast;
    this.t = t;

    this.stream = null;
    this.facingMode = 'user';
    this.isMirror = true;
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
    const score = this.getState().score || 0;
    // Start with 1 sticker unlocked; +1 every 100 points
    return Math.min(PHOTO_STICKERS.length, 1 + Math.floor(score / 100));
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
    this.stopCamera();
    this.el.screen.classList.add('hidden');
    sound.playPop();
  }

  async startCamera() {
    this.stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;

    // Brief pause so mobile hardware fully releases the previous camera before opening the other lens
    await new Promise((r) => setTimeout(r, 120));

    const tryConstraints = [
      { video: { facingMode: { exact: this.facingMode }, width: { ideal: 1080 }, height: { ideal: 1440 } }, audio: false },
      { video: { facingMode: { ideal: this.facingMode }, width: { ideal: 1080 }, height: { ideal: 1440 } }, audio: false },
      { video: true, audio: false }
    ];

    for (const c of tryConstraints) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia(c);
        this.stream = stream;
        this.el.video.srcObject = stream;
        this.el.video.style.transform = this.facingMode === 'user' ? 'scaleX(-1)' : 'none';
        this.isMirror = this.facingMode === 'user';
        await this.el.video.play().catch(() => {});
        return;
      } catch {
        // Try next constraint fallback
      }
    }
    this.el.video.srcObject = null;
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((tr) => tr.stop());
      this.stream = null;
    }
    if (this.el.video) {
      this.el.video.srcObject = null;
    }
  }

  async flipCamera() {
    if (this.isSwitching) return;
    this.isSwitching = true;
    sound.playPop();

    // Always exit captured preview immediately so the user can shoot right away without saving first
    this.capturedDataUrl = null;
    this.el.capturedImg?.classList.add('hidden');
    this.el.saveBtn?.classList.add('hidden');
    this.el.retakeBtn?.classList.add('hidden');
    this.el.captureBtn?.classList.remove('hidden');

    this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
    await this.startCamera();

    const lang = this.getState().lang || 'ko';
    const isRear = this.facingMode === 'environment';
    const toastMap = {
      ko: isRear ? '📷 후면 카메라로 전환했어요!' : '🤳 전면 셀카 카메라로 전환했어요!',
      zh: isRear ? '📷 已切换至后置摄像头!' : '🤳 已切换至前置自拍摄像头!',
      en: isRear ? '📷 Switched to Rear Camera!' : '🤳 Switched to Selfie Camera!',
      ja: isRear ? '📷 背面カメラに切り替えました!' : '🤳 インカメラに切り替えました!',
      vi: isRear ? '📷 Đã chuyển sang camera sau!' : '🤳 Đã chuyển sang camera trước!'
    };
    this.onToast(toastMap[lang] || toastMap.en);
    this.isSwitching = false;
  }

  renderStickerShelf() {
    const score = this.getState().score || 0;
    const unlockedCount = this.getUnlockedCount();
    const lang = this.getState().lang || 'ko';

    const titleEl = document.querySelector('#photo-zone-screen .pz-title-wrap h2');
    if (titleEl) titleEl.textContent = this.t('pzTitle');
    if (this.el.saveBtn) this.el.saveBtn.textContent = this.t('pzSave');
    if (this.el.retakeBtn) this.el.retakeBtn.textContent = this.t('pzRetake');

    if (this.el.unlockSummary) {
      const sumMap = {
        ko: `스티커 해금 ${unlockedCount}/${PHOTO_STICKERS.length} (100점마다 1개 · ${score}점)`,
        zh: `贴纸解锁 ${unlockedCount}/${PHOTO_STICKERS.length} (每100分解锁1张 · ${score}分)`,
        en: `Stickers ${unlockedCount}/${PHOTO_STICKERS.length} (+1 per 100 pts · ${score})`,
        ja: `ステッカー解放 ${unlockedCount}/${PHOTO_STICKERS.length} (100点毎 · ${score}点)`,
        vi: `Sticker ${unlockedCount}/${PHOTO_STICKERS.length} (+1 mỗi 100đ · ${score}đ)`
      };
      this.el.unlockSummary.textContent = sumMap[lang] || sumMap.en;
    }

    this.el.stickerList.innerHTML = PHOTO_STICKERS.map((st, idx) => {
      const reqScore = idx * 100;
      const unlocked = idx < unlockedCount;
      return `
        <button type="button" class="pz-shelf-item ${unlocked ? 'unlocked' : 'locked'}" data-idx="${idx}" title="${st.label}">
          <img src="${st.file}" alt="${st.label}" loading="lazy" />
          ${unlocked ? '' : `<span class="pz-lock-tag">🔒${reqScore}</span>`}
        </button>
      `;
    }).join('');

    this.el.stickerList.querySelectorAll('.pz-shelf-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const reqScore = idx * 100;
        if (idx >= unlockedCount) {
          sound.playInvalid();
          const lockMap = {
            ko: `${reqScore}점 달성 시 해금돼요! (현재 ${score}점)`,
            zh: `达到 ${reqScore} 分解锁！(当前 ${score} 分)`,
            en: `Reach ${reqScore} pts to unlock! (Now ${score})`,
            ja: `${reqScore}点で解放されます！(現在 ${score}点)`,
            vi: `Đạt ${reqScore} điểm để mở khóa! (Hiện ${score})`
          };
          this.onToast(lockMap[lang] || lockMap.en);
          return;
        }
        sound.playPick();
        this.addStickerToLayer(PHOTO_STICKERS[idx].file);
      });
    });
  }

  addStickerToLayer(src) {
    const wrap = document.createElement('div');
    wrap.className = 'pz-sticker selected';
    wrap.dataset.scale = '1';
    wrap.dataset.rot = '0';
    wrap.style.left = `${35 + Math.round(Math.random() * 30)}%`;
    wrap.style.top = `${30 + Math.round(Math.random() * 30)}%`;
    wrap.innerHTML = `
      <img src="${src}" alt="sticker" draggable="false" />
      <button type="button" class="pz-ctrl pz-del" aria-label="Delete">×</button>
      <button type="button" class="pz-ctrl pz-bigger" aria-label="Bigger">＋</button>
      <button type="button" class="pz-ctrl pz-smaller" aria-label="Smaller">－</button>
      <button type="button" class="pz-ctrl pz-rot" aria-label="Rotate">↻</button>
    `;

    this.deselectAll();
    this.el.layer.appendChild(wrap);
    this.selectedEl = wrap;

    const applyTransform = () => {
      const s = Number(wrap.dataset.scale);
      const r = Number(wrap.dataset.rot);
      wrap.style.transform = `translate(-50%, -50%) scale(${s}) rotate(${r}deg)`;
    };
    applyTransform();

    wrap.querySelector('.pz-del').addEventListener('click', (e) => {
      e.stopPropagation();
      sound.playPop();
      wrap.remove();
    });
    wrap.querySelector('.pz-bigger').addEventListener('click', (e) => {
      e.stopPropagation();
      wrap.dataset.scale = String(Math.min(2.4, Number(wrap.dataset.scale) + 0.18));
      applyTransform();
    });
    wrap.querySelector('.pz-smaller').addEventListener('click', (e) => {
      e.stopPropagation();
      wrap.dataset.scale = String(Math.max(0.45, Number(wrap.dataset.scale) - 0.18));
      applyTransform();
    });
    wrap.querySelector('.pz-rot').addEventListener('click', (e) => {
      e.stopPropagation();
      wrap.dataset.rot = String((Number(wrap.dataset.rot) + 18) % 360);
      applyTransform();
    });

    wrap.addEventListener('pointerdown', (e) => {
      if (e.target.classList.contains('pz-ctrl')) return;
      e.stopPropagation();
      this.deselectAll();
      wrap.classList.add('selected');
      this.selectedEl = wrap;
      wrap.setPointerCapture(e.pointerId);

      const onMove = (ev) => {
        const rect = this.el.layer.getBoundingClientRect();
        const nx = Math.max(5, Math.min(95, ((ev.clientX - rect.left) / rect.width) * 100));
        const ny = Math.max(5, Math.min(95, ((ev.clientY - rect.top) / rect.height) * 100));
        wrap.style.left = `${nx}%`;
        wrap.style.top = `${ny}%`;
      };
      const onUp = () => {
        wrap.removeEventListener('pointermove', onMove);
        wrap.removeEventListener('pointerup', onUp);
      };
      wrap.addEventListener('pointermove', onMove);
      wrap.addEventListener('pointerup', onUp);
    });
  }

  deselectAll() {
    this.el.layer?.querySelectorAll('.pz-sticker.selected').forEach((s) => s.classList.remove('selected'));
    this.selectedEl = null;
  }

  async capture() {
    this.deselectAll();
    try {
      this.shutter.currentTime = 0;
      this.shutter.play().catch(() => {});
    } catch {}
    sound.playChime();

    const rect = this.el.layer.getBoundingClientRect();
    const cw = 1080;
    const ch = Math.round(cw * (rect.height / Math.max(1, rect.width)));
    this.el.canvas.width = cw;
    this.el.canvas.height = ch;
    const ctx = this.el.canvas.getContext('2d');

    // Draw camera or pastel Heartbear backdrop
    if (this.el.video && this.el.video.readyState >= 2 && this.el.video.videoWidth > 0) {
      const vw = this.el.video.videoWidth;
      const vh = this.el.video.videoHeight;
      const scale = Math.max(cw / vw, ch / vh);
      const dw = vw * scale;
      const dh = vh * scale;
      ctx.save();
      if (this.isMirror) {
        ctx.translate(cw, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(this.el.video, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      ctx.restore();
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, ch);
      grad.addColorStop(0, '#FFE4F0');
      grad.addColorStop(1, '#F3ECFF');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, cw, ch);
    }

    // Draw stickers
    const stickers = [...this.el.layer.querySelectorAll('.pz-sticker')];
    for (const st of stickers) {
      const img = st.querySelector('img');
      if (!img) continue;
      const x = (parseFloat(st.style.left) / 100) * cw;
      const y = (parseFloat(st.style.top) / 100) * ch;
      const sc = Number(st.dataset.scale || 1);
      const rot = (Number(st.dataset.rot || 0) * Math.PI) / 180;
      const baseSize = (110 / Math.max(1, rect.width)) * cw * sc;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.drawImage(img, -baseSize / 2, -baseSize / 2, baseSize, baseSize);
      ctx.restore();
    }

    // Heartbear watermark
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.roundRect(cw / 2 - 220, ch - 76, 440, 48, 24);
    ctx.fill();
    ctx.fillStyle = '#E0528D';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText("💗 Heartbear's Love Letter Shop", cw / 2, ch - 43);

    this.capturedDataUrl = this.el.canvas.toDataURL('image/png');
    this.el.capturedImg.src = this.capturedDataUrl;
    this.el.capturedImg.classList.remove('hidden');
    this.el.captureBtn.classList.add('hidden');
    this.el.saveBtn.classList.remove('hidden');
    this.el.retakeBtn.classList.remove('hidden');
  }

  savePhoto() {
    if (!this.capturedDataUrl) return;
    const a = document.createElement('a');
    a.download = `heartbear-photo-${Date.now()}.png`;
    a.href = this.capturedDataUrl;
    a.click();
    sound.playSetComplete();
    this.onToast('📸 포토존 사진을 저장했어요! 💗');
  }

  retake() {
    sound.playPop();
    this.capturedDataUrl = null;
    this.el.capturedImg.classList.add('hidden');
    this.el.saveBtn.classList.add('hidden');
    this.el.retakeBtn.classList.add('hidden');
    this.el.captureBtn.classList.remove('hidden');
  }
}
