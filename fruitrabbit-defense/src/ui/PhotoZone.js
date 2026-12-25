// FruitRabbit Defense - Photo Zone (Camera + Gallery/Cafe Backdrop + 21 Orb Fruit Rabbit Stickers)
import { formatNum } from '../data/defenseData.js?v=20261225gacha';
import { getT } from '../data/i18n.js?v=20261225gacha';

// 저장 PNG 캔버스 기준 (WYSIWYG 1:1) — 미리보기 무대(#pz-stage)를 이 비율 그대로 맞춰 미리보기 = 촬영 결과
const OUT_W = 720, OUT_H = 1187, STICKER_PX = 78;

// Exact 21 Fruit Rabbit stickers copied from Orb PhotoZone.
// ONLY #1 (sticker14.png - Lemon Rabbit) is active at start; #2~#21 unlock progressively by total coins!
export const ORB_STICKER_UNLOCK_COINS = [
  0,
  500, 1200, 2500, 5000, 10000, 20000,
  35000, 60000, 100000, 160000, 250000, 400000,
  650000, 1_000_000, 1_600_000, 2_500_000, 4_000_000, 6_500_000, 10_000_000, 20_000_000,
];

const ORB_STICKER_FILES = [
  { file: 'sticker14.png', name: '레몬 토끼' },
  { file: 'sticker15.png', name: '기쁨 토끼' },
  { file: 'sticker16.png', name: '깜짝 토끼' },
  { file: 'sticker17.png', name: '윙크 토끼' },
  { file: 'sticker18.png', name: '사랑 토끼' },
  { file: 'sticker19.png', name: '부끄 토끼' },
  { file: 'sticker20.png', name: '신남 토끼' },
  { file: 'sticker21.png', name: '춤추는 토끼' },
  { file: 'sticker22.png', name: '딸기 토끼' },
  { file: 'sticker23.png', name: '기쁨 딸기' },
  { file: 'sticker24.png', name: '윙크 딸기' },
  { file: 'sticker25.png', name: '하트 딸기' },
  { file: 'sticker1.png', name: '포도 토끼' },
  { file: 'sticker2.png', name: '신남 포도' },
  { file: 'sticker5.png', name: '키위 토끼' },
  { file: 'sticker6.png', name: '기쁨 키위' },
  { file: 'sticker7.png', name: '윙크 키위' },
  { file: 'sticker8.png', name: '사랑 키위' },
  { file: 'sticker12.png', name: '오렌지 토끼' },
  { file: 'butterfly01.png', name: '노랑 나비' },
  { file: 'butterfly02.png', name: '분홍 나비' },
];

const ORB_STICKERS = ORB_STICKER_FILES.map((s, i) => ({
  id: i + 1,
  name: s.name,
  src: `assets/stickers/${s.file}`,
  reqCoins: ORB_STICKER_UNLOCK_COINS[i] || 0,
}));

export function getUnlockedOrbStickerCount(totalCoins) {
  let count = 0;
  for (const req of ORB_STICKER_UNLOCK_COINS) {
    if (totalCoins >= req) count++;
  }
  return Math.max(1, count);
}

export class PhotoZone {
  constructor(engine, sfx) {
    this.engine = engine;
    this.sfx = sfx;
    this.stream = null;
    this.facingMode = 'user';
    this.stickers = []; // { id, src, x, y, scale, rot }
    this.selectedId = null;
    this.capturedDataUrl = null;
    this.uploadedImg = null;
    this.cameraReady = false;
    this.isSwitching = false;
    this.isDestroyed = false;
    this.isMirror = true;
    this.currentDeviceId = null;
    this._wasPaused = false;
    this.shutterAudio = new Audio('assets/audio/camera_shutter.mp3');
    this._nextId = 1;
    this.stageRO = null;
    this._fitHandler = null;

    this.overlay = document.getElementById('photo-zone-overlay');
  }

  t(key) {
    return getT(this.engine.meta.lang || 'ko', key);
  }

  open() {
    if (!this.overlay) return;
    if (this.engine.run) {
      this._wasPaused = !!this.engine.run.paused;
      this.engine.run.paused = true;
    }
    this.capturedDataUrl = null;
    this.selectedId = null;
    this.isDestroyed = false;
    this.overlay.classList.remove('hidden');
    this.sfx.tap();
    this._renderShell();
    this._startCamera();
  }

  close() {
    this.isDestroyed = true;
    this._stopCamera();
    if (this.stageRO) { try { this.stageRO.disconnect(); } catch (e) { /* ignore */ } this.stageRO = null; }
    if (this._fitHandler) {
      window.removeEventListener('resize', this._fitHandler);
      window.removeEventListener('orientationchange', this._fitHandler);
      this._fitHandler = null;
    }
    if (this.overlay) {
      this.overlay.classList.add('hidden');
      this.overlay.innerHTML = '';
    }
    if (this.engine.run && !this._wasPaused) {
      this.engine.run.paused = false;
    }
  }

  // 무대(#pz-stage)를 저장 캔버스와 같은 OUT_W:OUT_H 비율로 꽉 차게 맞춘다 (남는 공간은 위·아래 여백)
  _fitStage() {
    if (this.isDestroyed || !this.overlay) return;
    const wrap = this.overlay.querySelector('.pz-stage-wrap');
    const st = this.overlay.querySelector('#pz-stage');
    if (!wrap || !st) return;
    const rw = wrap.clientWidth, rh = wrap.clientHeight;
    if (!rw || !rh) return;
    let fw = rw, fh = fw * OUT_H / OUT_W;
    if (fh > rh) { fh = rh; fw = fh * OUT_W / OUT_H; }
    st.style.width = (Math.floor(fw * 100) / 100) + 'px';
    st.style.height = (Math.floor(fh * 100) / 100) + 'px';
  }

  _stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((tr) => {
        try { tr.enabled = false; } catch {}
        try { tr.stop(); } catch {}
      });
      this.stream = null;
    }
    const video = this.overlay && this.overlay.querySelector('#pz-video');
    if (video) {
      try { video.pause(); } catch {}
      video.srcObject = null;
    }
    this.cameraReady = false;
  }

  async _startCamera() {
    if (this.isSwitching) return;
    this.isSwitching = true;

    try {
      const video = this.overlay && this.overlay.querySelector('#pz-video');
      const statusEl = this.overlay && this.overlay.querySelector('#pz-cam-fallback');
      if (!video || this.isDestroyed) return;

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (statusEl) statusEl.classList.remove('hidden');
        return;
      }

      // 1. Enumerate devices BEFORE stopping current stream (keeps labels/IDs populated on Samsung/KakaoTalk WebView)
      let prevDeviceId = this.currentDeviceId;
      if (this.stream) {
        const track = this.stream.getVideoTracks()[0];
        if (track && typeof track.getSettings === 'function') {
          prevDeviceId = track.getSettings().deviceId || prevDeviceId;
        }
      }

      let videoDevices = [];
      try {
        const devices = await navigator.mediaDevices.enumerateDevices();
        videoDevices = devices.filter((d) => d.kind === 'videoinput');
      } catch {}

      // 2. Release hardware camera cleanly and wait 400ms (Samsung Camera HAL requirement)
      this._stopCamera();
      await new Promise((r) => setTimeout(r, 400));
      if (this.isDestroyed) return;

      const attempt = async (constraints) => {
        if (this.isDestroyed) return null;
        try {
          const stream = await navigator.mediaDevices.getUserMedia(constraints);
          if (this.isDestroyed && stream) {
            stream.getTracks().forEach((t) => { try { t.stop(); } catch {} });
            return null;
          }
          return stream && stream.getVideoTracks().length > 0 ? stream : null;
        } catch {
          return null;
        }
      };

      const isBack = this.facingMode === 'environment';
      let s = null;

      // 3. Up to 3 retries (handles Samsung HAL NotReadableError while previous lens finishes closing)
      for (let retry = 0; retry < 3 && !s && !this.isDestroyed; retry++) {
        // Re-enumerate on retry if list was initially empty
        if (videoDevices.length === 0) {
          try {
            const devices = await navigator.mediaDevices.enumerateDevices();
            videoDevices = devices.filter((d) => d.kind === 'videoinput');
          } catch {}
        }

        // Priority A: explicit facingMode exact
        s = await attempt({ video: { facingMode: { exact: this.facingMode } }, audio: false });

        // Priority B: matched deviceId (avoiding prevDeviceId so flip truly switches lenses)
        if (!s && videoDevices.length > 0) {
          const otherDevices = videoDevices.filter((d) => d.deviceId && d.deviceId !== prevDeviceId);
          const preferred = otherDevices.find((d) => {
            const lbl = (d.label || '').toLowerCase();
            return isBack
              ? lbl.includes('back') || lbl.includes('rear') || lbl.includes('env') || lbl.includes('후면') || lbl.includes('뒤') || lbl.includes('0')
              : lbl.includes('front') || lbl.includes('user') || lbl.includes('selfie') || lbl.includes('전면') || lbl.includes('앞') || lbl.includes('1');
          });
          const candidates = preferred
            ? [preferred, ...otherDevices.filter((d) => d.deviceId !== preferred.deviceId)]
            : otherDevices;

          for (const dev of candidates) {
            s = await attempt({ video: { deviceId: { exact: dev.deviceId } }, audio: false });
            if (!s) s = await attempt({ video: { deviceId: dev.deviceId }, audio: false });
            if (s) break;
          }
        }

        // Priority C: soft facingMode & ideal fallback
        if (!s) s = await attempt({ video: { facingMode: this.facingMode }, audio: false });
        if (!s) s = await attempt({ video: { facingMode: { ideal: this.facingMode } }, audio: false });
        if (!s && retry === 2) s = await attempt({ video: true, audio: false });

        if (!s && retry < 2) {
          await new Promise((r) => setTimeout(r, 450));
        }
      }

      if (this.isDestroyed) {
        if (s) s.getTracks().forEach((t) => { try { t.stop(); } catch {} });
        return;
      }

      if (s) {
        this.stream = s;
        const activeTrack = s.getVideoTracks()[0];
        this.currentDeviceId = activeTrack?.getSettings?.().deviceId || null;
        const actualFacing = activeTrack?.getSettings?.().facingMode;
        this.isMirror = actualFacing ? actualFacing === 'user' : !isBack;

        video.srcObject = s;
        video.setAttribute('playsinline', '');
        video.setAttribute('autoplay', '');
        video.setAttribute('muted', '');
        video.playsInline = true;
        video.autoplay = true;
        video.muted = true;
        video.classList.toggle('mirrored', this.isMirror);

        const playVideo = () => {
          if (!video || this.isDestroyed) return;
          video.play().catch(() => {
            const onTap = () => {
              if (video && !this.isDestroyed) video.play().catch(() => {});
              window.removeEventListener('touchstart', onTap);
            };
            window.addEventListener('touchstart', onTap, { once: true });
          });
        };
        video.onloadedmetadata = playVideo;
        playVideo();
        setTimeout(playVideo, 150);

        this.cameraReady = true;
        this.uploadedImg = null;
        if (statusEl) statusEl.classList.add('hidden');
      } else {
        this.cameraReady = false;
        if (statusEl) statusEl.classList.remove('hidden');
      }
    } finally {
      this.isSwitching = false;
    }
  }

  _renderShell() {
    const totalCoins = this.engine.meta.totalCoins || 0;
    const unlockedCount = getUnlockedOrbStickerCount(totalCoins);
    const branchBg = `assets/bg/bg_branch${(this.engine.meta.branch || 0) + 1}.webp`;

    this.overlay.innerHTML = `
      <div class="pz-shell">
        <div class="pz-header">
          <h2 class="pz-title"><img src="assets/ui/photo.png" class="pz-title-ic" alt="" /> ${this.t('photoTitle')}</h2>
          <div class="pz-header-btns">
            <button id="pz-flip" class="pz-img-btn" title="${this.t('photoFlip')}"><img src="assets/ui/flip-btn.png" alt="flip" /></button>
            <button id="pz-upload-btn" class="pz-mini-btn" title="${this.t('photoUpload')}">🖼️</button>
            <button id="pz-close" class="pz-img-btn" title="close"><img src="assets/ui/x-btn.png" alt="close" /></button>
          </div>
          <input id="pz-file-input" type="file" accept="image/*" class="hidden" />
        </div>

        <div class="pz-stage-wrap">
        <div id="pz-stage" class="pz-stage">
          <img id="pz-cafe-bg" src="${branchBg}" class="pz-bg-fallback" alt="" />
          <video id="pz-video" class="pz-video" playsinline autoplay muted></video>
          <img id="pz-uploaded-img" class="pz-uploaded hidden" alt="" />
          <img id="pz-captured-img" class="pz-captured hidden" alt="" />
          <div id="pz-cam-fallback" class="pz-cam-fallback hidden">
            <span>${this.t('photoNoCam')}</span>
          </div>
          <div id="pz-stickers-layer" class="pz-stickers-layer"></div>
          <div id="pz-flash" class="pz-flash"></div>
        </div>
        </div>

        <div id="pz-sticker-tools" class="pz-sticker-tools hidden">
          <button id="pz-sz-down" class="pz-tool-btn">➖</button>
          <button id="pz-sz-up" class="pz-tool-btn">➕</button>
          <button id="pz-rot-l" class="pz-tool-btn">↺</button>
          <button id="pz-rot-r" class="pz-tool-btn">↻</button>
          <button id="pz-del" class="pz-tool-btn danger">🗑️</button>
        </div>

        <div id="pz-controls-live" class="pz-controls">
          <div class="pz-tabs">
            <div class="pz-tab-btn active">🐰 ${this.t('photoTabRabbits')} (${unlockedCount}/${ORB_STICKERS.length})</div>
            <button id="pz-clear-stickers" class="pz-clear-btn">${this.t('photoClear')}</button>
          </div>
          <div id="pz-tray" class="pz-tray"></div>
          <div class="pz-shutter-row">
            <button id="pz-shutter" class="pz-shutter-btn">📸 ${this.t('photoCapture')}</button>
          </div>
        </div>

        <div id="pz-controls-preview" class="pz-controls hidden">
          <div class="pz-preview-actions">
            <button id="pz-retake" class="action-pill-btn gold">🔄 ${this.t('photoRetake')}</button>
            <button id="pz-save" class="action-pill-btn pink">💾 ${this.t('photoSave')}</button>
          </div>
        </div>
      </div>
    `;

    this._bindEvents();
    this._fitStage();
    this._renderTray();
    this._renderStickers();
  }

  _bindEvents() {
    this._fitStage();
    this._fitHandler = () => this._fitStage();
    window.addEventListener('resize', this._fitHandler);
    window.addEventListener('orientationchange', this._fitHandler);
    const wrap = this.overlay.querySelector('.pz-stage-wrap');
    if (wrap && window.ResizeObserver) {
      this.stageRO = new ResizeObserver(() => this._fitStage());
      this.stageRO.observe(wrap);
    }
    this.overlay.querySelector('#pz-close').addEventListener('click', () => {
      this.sfx.tap();
      this.close();
    });
    this.overlay.querySelector('#pz-flip').addEventListener('click', () => {
      if (this.isSwitching) return;
      // If flipping while in captured preview mode, return to live camera first
      if (this.capturedDataUrl) {
        this.capturedDataUrl = null;
        this.overlay.querySelector('#pz-captured-img')?.classList.add('hidden');
        this.overlay.querySelector('#pz-controls-live')?.classList.remove('hidden');
        this.overlay.querySelector('#pz-controls-preview')?.classList.add('hidden');
        this._renderStickers();
      }
      this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
      this.sfx.tap();
      this._startCamera();
    });

    const fileInput = this.overlay.querySelector('#pz-file-input');
    this.overlay.querySelector('#pz-upload-btn').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const up = this.overlay.querySelector('#pz-uploaded-img');
        up.src = reader.result;
        up.classList.remove('hidden');
        this.uploadedImg = up;
        this.overlay.querySelector('#pz-cam-fallback').classList.add('hidden');
      };
      reader.readAsDataURL(file);
    });

    this.overlay.querySelector('#pz-clear-stickers').addEventListener('click', () => {
      this.stickers = [];
      this.selectedId = null;
      this.sfx.tap();
      this._renderStickers();
    });

    const adj = (fn) => {
      const s = this.stickers.find((x) => x.id === this.selectedId);
      if (!s) return;
      fn(s);
      this.sfx.tap();
      this._renderStickers();
    };
    this.overlay.querySelector('#pz-sz-down').addEventListener('click', () => adj((s) => (s.scale = Math.max(0.4, s.scale - 0.15))));
    this.overlay.querySelector('#pz-sz-up').addEventListener('click', () => adj((s) => (s.scale = Math.min(2.6, s.scale + 0.15))));
    this.overlay.querySelector('#pz-rot-l').addEventListener('click', () => adj((s) => (s.rot -= 15)));
    this.overlay.querySelector('#pz-rot-r').addEventListener('click', () => adj((s) => (s.rot += 15)));
    this.overlay.querySelector('#pz-del').addEventListener('click', () => {
      this.stickers = this.stickers.filter((x) => x.id !== this.selectedId);
      this.selectedId = null;
      this.sfx.tap();
      this._renderStickers();
    });

    this.overlay.querySelector('#pz-stage').addEventListener('pointerdown', (e) => {
      if (!e.target.closest('.pz-placed-sticker')) {
        this.selectedId = null;
        this._renderStickers();
      }
    });

    this.overlay.querySelector('#pz-shutter').addEventListener('click', () => this._capturePhoto());
    this.overlay.querySelector('#pz-retake').addEventListener('click', () => {
      this.capturedDataUrl = null;
      this.overlay.querySelector('#pz-captured-img').classList.add('hidden');
      this.overlay.querySelector('#pz-controls-live').classList.remove('hidden');
      this.overlay.querySelector('#pz-controls-preview').classList.add('hidden');
      this.sfx.tap();
      this._renderStickers();
    });
    this.overlay.querySelector('#pz-save').addEventListener('click', () => this._downloadPhoto());
  }

  _renderTray() {
    const tray = this.overlay.querySelector('#pz-tray');
    if (!tray) return;

    const totalCoins = this.engine.meta.totalCoins || 0;
    const lang = this.engine.meta.lang || 'ko';
    tray.innerHTML = ORB_STICKERS.map((st) => {
      const unlocked = totalCoins >= st.reqCoins;
      const lbl = lang === 'ko' ? st.name : `Sticker #${st.id}`;
      return `<button type="button" class="pz-tray-item ${unlocked ? '' : 'locked'}" data-src="${st.src}" data-locked="${unlocked ? '0' : '1'}" data-req="${st.reqCoins}" title="${lbl}">
        <img src="${st.src}" alt="${lbl}" draggable="false" />
        ${!unlocked ? `<span class="pz-lock-req">🔒${formatNum(st.reqCoins)}</span>` : ''}
      </button>`;
    }).join('');

    tray.querySelectorAll('.pz-tray-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.locked === '1') {
          this.sfx.trash();
          const req = formatNum(Number(btn.dataset.req) || 0);
          this.engine.emit('toast_raw', `🔒 ${this.t('photoStickerLocked').replace('{n}', req)}`);
          return;
        }
        const id = this._nextId++;
        this.stickers.push({
          id,
          src: btn.dataset.src,
          x: 50 + (Math.random() * 18 - 9),
          y: 48 + (Math.random() * 18 - 9),
          scale: 1,
          rot: 0,
        });
        this.selectedId = id;
        this.sfx.tap();
        this._renderStickers();
      });
    });
  }

  _renderStickers() {
    const layer = this.overlay.querySelector('#pz-stickers-layer');
    const tools = this.overlay.querySelector('#pz-sticker-tools');
    if (!layer) return;

    layer.innerHTML = '';
    if (this.capturedDataUrl) {
      if (tools) tools.classList.add('hidden');
      this._fitStage();
      return;
    }

    const stage = this.overlay.querySelector('#pz-stage');
    this.stickers.forEach((st) => {
      const el = document.createElement('div');
      el.className = `pz-placed-sticker ${st.id === this.selectedId ? 'selected' : ''}`;
      el.style.left = `${st.x}%`;
      el.style.top = `${st.y}%`;
      el.style.transform = `translate(-50%, -50%) scale(${st.scale}) rotate(${st.rot}deg)`;
      el.innerHTML = `<img src="${st.src}" alt="" draggable="false" />`;

      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        this.selectedId = st.id;
        this._highlightSelected();
        const rect = stage.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const origX = st.x;
        const origY = st.y;

        const onMove = (ev) => {
          st.x = Math.max(4, Math.min(96, origX + ((ev.clientX - startX) / rect.width) * 100));
          st.y = Math.max(4, Math.min(96, origY + ((ev.clientY - startY) / rect.height) * 100));
          el.style.left = `${st.x}%`;
          el.style.top = `${st.y}%`;
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          window.removeEventListener('pointercancel', onUp);
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
      });

      layer.appendChild(el);
    });

    if (tools) tools.classList.toggle('hidden', this.selectedId === null);
    this._fitStage(); // 스티커 도구 줄이 나타나/사라져도 무대 비율·크기 고정
  }

  _highlightSelected() {
    const tools = this.overlay.querySelector('#pz-sticker-tools');
    if (tools) tools.classList.toggle('hidden', this.selectedId === null);
    this.overlay.querySelectorAll('.pz-placed-sticker').forEach((node, idx) => {
      node.classList.toggle('selected', this.stickers[idx]?.id === this.selectedId);
    });
    this._fitStage();
  }

  async _capturePhoto() {
    if (this.sfx.enabled) {
      this.shutterAudio.currentTime = 0;
      this.shutterAudio.play().catch(() => {});
    }
    this.sfx.vibrate([20, 25, 35]);

    const flash = this.overlay.querySelector('#pz-flash');
    if (flash) {
      flash.classList.add('active');
      setTimeout(() => flash.classList.remove('active'), 180);
    }

    const stage = this.overlay.querySelector('#pz-stage');
    this._fitStage();
    const rect = stage.getBoundingClientRect();
    const outW = OUT_W;
    const outH = OUT_H;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d');

    const video = this.overlay.querySelector('#pz-video');
    const cafeBg = this.overlay.querySelector('#pz-cafe-bg');

    const drawCover = (imgOrVid, srcW, srcH, mirror = false) => {
      const scale = Math.max(outW / srcW, outH / srcH);
      const dw = srcW * scale;
      const dh = srcH * scale;
      const dx = (outW - dw) / 2;
      const dy = (outH - dh) / 2;
      ctx.save();
      if (mirror) {
        ctx.translate(outW, 0);
        ctx.scale(-1, 1);
      }
      ctx.drawImage(imgOrVid, dx, dy, dw, dh);
      ctx.restore();
    };

    if (this.uploadedImg && !this.uploadedImg.classList.contains('hidden')) {
      drawCover(this.uploadedImg, this.uploadedImg.naturalWidth || outW, this.uploadedImg.naturalHeight || outH);
    } else if (this.cameraReady && video.videoWidth > 0) {
      drawCover(video, video.videoWidth, video.videoHeight, this.isMirror);
    } else if (cafeBg && cafeBg.complete) {
      drawCover(cafeBg, cafeBg.naturalWidth || outW, cafeBg.naturalHeight || outH);
    }

    const baseStickerPx = (STICKER_PX / rect.width) * outW;
    for (const st of this.stickers) {
      const img = await new Promise((resolve) => {
        const im = new Image();
        im.crossOrigin = 'anonymous';
        im.onload = () => resolve(im);
        im.onerror = () => resolve(null);
        im.src = st.src;
      });
      if (!img) continue;
      const cx = (st.x / 100) * outW;
      const cy = (st.y / 100) * outH;
      const drawSize = baseStickerPx * st.scale;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((st.rot * Math.PI) / 180);
      ctx.drawImage(img, -drawSize / 2, -drawSize / 2, drawSize, drawSize);
      ctx.restore();
    }

    ctx.save();
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = 'rgba(90, 62, 43, 0.55)';
    ctx.lineWidth = 4;
    ctx.textAlign = 'right';
    ctx.strokeText('Fruit Rabbit Defense', outW - 18, outH - 18);
    ctx.fillText('Fruit Rabbit Defense', outW - 18, outH - 18);
    ctx.restore();

    this.capturedDataUrl = canvas.toDataURL('image/png');
    const preview = this.overlay.querySelector('#pz-captured-img');
    preview.src = this.capturedDataUrl;
    preview.classList.remove('hidden');
    this.overlay.querySelector('#pz-controls-live').classList.add('hidden');
    this.overlay.querySelector('#pz-controls-preview').classList.remove('hidden');
    this._renderStickers();
  }

  _downloadPhoto() {
    if (!this.capturedDataUrl) return;
    const a = document.createElement('a');
    a.href = this.capturedDataUrl;
    a.download = `fruitrabbit_defense_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    this.sfx.win();
  }
}
