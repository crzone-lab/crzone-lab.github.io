// FruitRabbit Salad Brawl — Photo Zone (Samsung Dual-Camera Safe + 21 Orb Stickers, #1 Active Only)
import { formatNum } from '../data/saladData.js';
import { getT } from '../data/i18n.js';

// 저장 PNG 캔버스 기준 (WYSIWYG 1:1) — 미리보기 무대(#pz-stage)를 이 비율 그대로 맞춰 미리보기 = 촬영 결과
const OUT_W = 720, OUT_H = 1211, STICKER_PX = 78;

export const ORB_STICKER_UNLOCK_COINS = [
  0,
  300, 800, 1800, 3500, 7000, 14000,
  25000, 45000, 80000, 140000, 220000, 350000,
  550000, 850000, 1_300_000, 2_000_000, 3_500_000, 6_000_000, 10_000_000, 20_000_000,
];

const ORB_FILES = [
  'sticker14.png', 'sticker15.png', 'sticker16.png', 'sticker17.png', 'sticker18.png',
  'sticker19.png', 'sticker20.png', 'sticker21.png', 'sticker22.png', 'sticker23.png',
  'sticker24.png', 'sticker25.png', 'sticker1.png',  'sticker2.png',  'sticker5.png',
  'sticker6.png',  'sticker7.png',  'sticker8.png',  'sticker12.png', 'butterfly01.png',
  'butterfly02.png',
];

const ORB_STICKERS = ORB_FILES.map((file, i) => ({
  id: i + 1,
  src: `assets/stickers/${file}`,
  reqCoins: ORB_STICKER_UNLOCK_COINS[i] || 0,
}));

export function getUnlockedOrbCount(totalCoins) {
  let c = 0;
  for (const r of ORB_STICKER_UNLOCK_COINS) if (totalCoins >= r) c++;
  return Math.max(1, c);
}

export class PhotoZone {
  constructor(engine, sfx) {
    this.engine = engine;
    this.sfx = sfx;
    this.stream = null;
    this.facingMode = 'user';
    this.stickers = [];
    this.selectedId = null;
    this.capturedDataUrl = null;
    this.uploadedImg = null;
    this.cameraReady = false;
    this.isSwitching = false;
    this.isDestroyed = false;
    this.isMirror = true;
    this.currentDeviceId = null;
    this.shutterAudio = new Audio('assets/audio/camera_shutter.mp3');
    this._nextId = 1;
    this.stageRO = null;
    this._fitHandler = null;
    this.overlay = document.getElementById('photo-zone-overlay');
  }

  t(k) { return getT(this.engine.meta.lang || 'ko', k); }

  open() {
    if (!this.overlay) return;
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
      this.stream.getTracks().forEach((tr) => { try { tr.enabled = false; tr.stop(); } catch {} });
      this.stream = null;
    }
    const video = this.overlay?.querySelector('#pz-video');
    if (video) { try { video.pause(); } catch {} video.srcObject = null; }
    this.cameraReady = false;
  }

  async _startCamera() {
    if (this.isSwitching) return;
    this.isSwitching = true;
    try {
      const video = this.overlay?.querySelector('#pz-video');
      const statusEl = this.overlay?.querySelector('#pz-cam-fallback');
      if (!video || this.isDestroyed) return;
      if (!navigator.mediaDevices?.getUserMedia) { statusEl?.classList.remove('hidden'); return; }

      let prevId = this.currentDeviceId;
      if (this.stream) {
        const tr = this.stream.getVideoTracks()[0];
        prevId = tr?.getSettings?.().deviceId || prevId;
      }
      let devices = [];
      try { devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput'); } catch {}

      this._stopCamera();
      await new Promise((r) => setTimeout(r, 400));
      if (this.isDestroyed) return;

      const attempt = async (c) => {
        if (this.isDestroyed) return null;
        try {
          const st = await navigator.mediaDevices.getUserMedia(c);
          return st && st.getVideoTracks().length ? st : null;
        } catch { return null; }
      };

      const isBack = this.facingMode === 'environment';
      let s = null;
      for (let retry = 0; retry < 3 && !s && !this.isDestroyed; retry++) {
        s = await attempt({ video: { facingMode: { exact: this.facingMode } }, audio: false });
        if (!s && devices.length) {
          const others = devices.filter((d) => d.deviceId && d.deviceId !== prevId);
          for (const dev of others) {
            s = await attempt({ video: { deviceId: { exact: dev.deviceId } }, audio: false })
              || await attempt({ video: { deviceId: dev.deviceId }, audio: false });
            if (s) break;
          }
        }
        if (!s) s = await attempt({ video: { facingMode: this.facingMode }, audio: false });
        if (!s && retry === 2) s = await attempt({ video: true, audio: false });
        if (!s && retry < 2) await new Promise((r) => setTimeout(r, 450));
      }

      if (s && !this.isDestroyed) {
        this.stream = s;
        const tr = s.getVideoTracks()[0];
        this.currentDeviceId = tr?.getSettings?.().deviceId || null;
        const actual = tr?.getSettings?.().facingMode;
        this.isMirror = actual ? actual === 'user' : !isBack;
        video.srcObject = s;
        video.playsInline = true; video.autoplay = true; video.muted = true;
        video.classList.toggle('mirrored', this.isMirror);
        video.play().catch(() => {});
        this.cameraReady = true;
        this.uploadedImg = null;
        statusEl?.classList.add('hidden');
      } else {
        statusEl?.classList.remove('hidden');
      }
    } finally { this.isSwitching = false; }
  }

  _renderShell() {
    const total = this.engine.meta.totalCoins || 0;
    const unlocked = getUnlockedOrbCount(total);
    const bg = this.engine.run?.chapter?.bg || 'assets/bg/bg_branch1.webp';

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
          <img id="pz-cafe-bg" src="${bg}" class="pz-bg-fallback" alt="" />
          <video id="pz-video" class="pz-video" playsinline autoplay muted></video>
          <img id="pz-uploaded-img" class="pz-uploaded hidden" alt="" />
          <img id="pz-captured-img" class="pz-captured hidden" alt="" />
          <div id="pz-cam-fallback" class="pz-cam-fallback hidden"><span>${this.t('photoNoCam')}</span></div>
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
            <div class="pz-tab-btn active">🐰 ${this.t('photoTabRabbits')} (${unlocked}/${ORB_STICKERS.length})</div>
            <button id="pz-clear-stickers" class="pz-clear-btn">${this.t('photoClear')}</button>
          </div>
          <div id="pz-tray" class="pz-tray"></div>
          <div class="pz-shutter-row"><button id="pz-shutter" class="pz-shutter-btn">📸 ${this.t('photoCapture')}</button></div>
        </div>
        <div id="pz-controls-preview" class="pz-controls hidden">
          <div class="pz-preview-actions">
            <button id="pz-retake" class="action-pill-btn gold">🔄 ${this.t('photoRetake')}</button>
            <button id="pz-save" class="action-pill-btn pink">💾 ${this.t('photoSave')}</button>
          </div>
        </div>
      </div>`;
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
    this.overlay.querySelector('#pz-close').addEventListener('click', () => { this.sfx.tap(); this.close(); });
    this.overlay.querySelector('#pz-flip').addEventListener('click', () => {
      if (this.isSwitching) return;
      if (this.capturedDataUrl) {
        this.capturedDataUrl = null;
        this.overlay.querySelector('#pz-captured-img')?.classList.add('hidden');
        this.overlay.querySelector('#pz-controls-live')?.classList.remove('hidden');
        this.overlay.querySelector('#pz-controls-preview')?.classList.add('hidden');
      }
      this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
      this.sfx.tap();
      this._startCamera();
    });
    const fi = this.overlay.querySelector('#pz-file-input');
    this.overlay.querySelector('#pz-upload-btn').addEventListener('click', () => fi.click());
    fi.addEventListener('change', (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const up = this.overlay.querySelector('#pz-uploaded-img');
        up.src = rd.result; up.classList.remove('hidden'); this.uploadedImg = up;
        this.overlay.querySelector('#pz-cam-fallback')?.classList.add('hidden');
      };
      rd.readAsDataURL(f);
    });
    this.overlay.querySelector('#pz-clear-stickers').addEventListener('click', () => { this.stickers = []; this.selectedId = null; this._renderStickers(); });
    const adj = (fn) => { const s = this.stickers.find((x) => x.id === this.selectedId); if (!s) return; fn(s); this.sfx.tap(); this._renderStickers(); };
    this.overlay.querySelector('#pz-sz-down').addEventListener('click', () => adj((s) => (s.scale = Math.max(0.4, s.scale - 0.15))));
    this.overlay.querySelector('#pz-sz-up').addEventListener('click', () => adj((s) => (s.scale = Math.min(2.6, s.scale + 0.15))));
    this.overlay.querySelector('#pz-rot-l').addEventListener('click', () => adj((s) => (s.rot -= 15)));
    this.overlay.querySelector('#pz-rot-r').addEventListener('click', () => adj((s) => (s.rot += 15)));
    this.overlay.querySelector('#pz-del').addEventListener('click', () => { this.stickers = this.stickers.filter((x) => x.id !== this.selectedId); this.selectedId = null; this._renderStickers(); });
    this.overlay.querySelector('#pz-stage').addEventListener('pointerdown', (e) => { if (!e.target.closest('.pz-placed-sticker')) { this.selectedId = null; this._renderStickers(); } });
    this.overlay.querySelector('#pz-shutter').addEventListener('click', () => this._capturePhoto());
    this.overlay.querySelector('#pz-retake').addEventListener('click', () => {
      this.capturedDataUrl = null;
      this.overlay.querySelector('#pz-captured-img').classList.add('hidden');
      this.overlay.querySelector('#pz-controls-live').classList.remove('hidden');
      this.overlay.querySelector('#pz-controls-preview').classList.add('hidden');
      this._renderStickers();
    });
    this.overlay.querySelector('#pz-save').addEventListener('click', () => {
      if (!this.capturedDataUrl) return;
      const a = document.createElement('a');
      a.href = this.capturedDataUrl; a.download = `fruitrabbit_salad_${Date.now()}.png`;
      document.body.appendChild(a); a.click(); a.remove(); this.sfx.win();
    });
  }

  _renderTray() {
    const tray = this.overlay.querySelector('#pz-tray');
    const total = this.engine.meta.totalCoins || 0;
    tray.innerHTML = ORB_STICKERS.map((st) => {
      const ok = total >= st.reqCoins;
      return `<button type="button" class="pz-tray-item ${ok ? '' : 'locked'}" data-src="${st.src}" data-locked="${ok ? '0' : '1'}" data-req="${st.reqCoins}">
        <img src="${st.src}" alt="Sticker #${st.id}" draggable="false" />
        ${!ok ? `<span class="pz-lock-req">🔒${formatNum(st.reqCoins)}</span>` : ''}
      </button>`;
    }).join('');
    tray.querySelectorAll('.pz-tray-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.locked === '1') {
          this.sfx.trash();
          this.engine.emit('toast_raw', `🔒 ${this.t('photoStickerLocked').replace('{n}', formatNum(Number(btn.dataset.req) || 0))}`);
          return;
        }
        const id = this._nextId++;
        this.stickers.push({ id, src: btn.dataset.src, x: 50 + (Math.random() * 16 - 8), y: 48 + (Math.random() * 16 - 8), scale: 1, rot: 0 });
        this.selectedId = id; this.sfx.tap(); this._renderStickers();
      });
    });
  }

  _renderStickers() {
    const layer = this.overlay.querySelector('#pz-stickers-layer');
    const tools = this.overlay.querySelector('#pz-sticker-tools');
    if (!layer) return;
    layer.innerHTML = '';
    if (this.capturedDataUrl) { tools?.classList.add('hidden'); this._fitStage(); return; }
    const stage = this.overlay.querySelector('#pz-stage');
    this.stickers.forEach((st) => {
      const el = document.createElement('div');
      const isSel = st.id === this.selectedId;
      el.className = `pz-placed-sticker ${isSel ? 'selected' : ''}`;
      el.style.left = `${st.x}%`;
      el.style.top = `${st.y}%`;
      el.style.transform = `translate(-50%,-50%) scale(${st.scale}) rotate(${st.rot}deg)`;
      el.innerHTML = `
        <img src="${st.src}" alt="" draggable="false" />
        ${isSel ? `<button type="button" class="pz-h-del" title="Delete">✕</button><span class="pz-h-resize" title="Resize & Rotate">⤢</span>` : ''}
      `;

      // Direct Delete handle (top-right)
      el.querySelector('.pz-h-del')?.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        this.stickers = this.stickers.filter((x) => x.id !== st.id);
        this.selectedId = null;
        this.sfx.trash();
        this._renderStickers();
      });

      // Direct 1-Finger Resize & Rotate handle (bottom-right)
      el.querySelector('.pz-h-resize')?.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        const rect = stage.getBoundingClientRect();
        const cx = rect.left + (st.x / 100) * rect.width;
        const cy = rect.top + (st.y / 100) * rect.height;
        const startDist = Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy));
        const startAng = Math.atan2(e.clientY - cy, e.clientX - cx);
        const startScale = st.scale;
        const startRot = st.rot;

        const mv = (ev) => {
          const curDist = Math.max(12, Math.hypot(ev.clientX - cx, ev.clientY - cy));
          const curAng = Math.atan2(ev.clientY - cy, ev.clientX - cx);
          st.scale = Math.max(0.4, Math.min(2.8, startScale * (curDist / startDist)));
          st.rot = startRot + ((curAng - startAng) * 180) / Math.PI;
          el.style.transform = `translate(-50%,-50%) scale(${st.scale}) rotate(${st.rot}deg)`;
        };
        const up = () => {
          window.removeEventListener('pointermove', mv);
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', up);
        };
        window.addEventListener('pointermove', mv);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
      });

      // Body drag to move sticker
      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        const needSelectRender = this.selectedId !== st.id;
        this.selectedId = st.id;
        tools?.classList.remove('hidden');
        if (needSelectRender) {
          this._renderStickers();
          return;
        }
        const rect = stage.getBoundingClientRect();
        const sx = e.clientX, sy = e.clientY, ox = st.x, oy = st.y;
        const mv = (ev) => {
          st.x = Math.max(4, Math.min(96, ox + ((ev.clientX - sx) / rect.width) * 100));
          st.y = Math.max(4, Math.min(96, oy + ((ev.clientY - sy) / rect.height) * 100));
          el.style.left = `${st.x}%`; el.style.top = `${st.y}%`;
        };
        const up = () => {
          window.removeEventListener('pointermove', mv);
          window.removeEventListener('pointerup', up);
          window.removeEventListener('pointercancel', up);
        };
        window.addEventListener('pointermove', mv);
        window.addEventListener('pointerup', up);
        window.addEventListener('pointercancel', up);
      });
      layer.appendChild(el);
    });
    tools?.classList.toggle('hidden', this.selectedId === null);
    this._fitStage(); // 스티커 도구 줄이 나타나/사라져도 무대 비율·크기 고정
  }

  async _capturePhoto() {
    if (this.sfx.enabled) { this.shutterAudio.currentTime = 0; this.shutterAudio.play().catch(() => {}); }
    this.sfx.vibrate([20, 25, 35]);
    const stage = this.overlay.querySelector('#pz-stage');
    this._fitStage();
    const rect = stage.getBoundingClientRect();
    const outW = OUT_W, outH = OUT_H;
    const cv = document.createElement('canvas'); cv.width = outW; cv.height = outH;
    const ctx = cv.getContext('2d');
    const drawCover = (el, sw, sh, mirror = false) => {
      const sc = Math.max(outW / sw, outH / sh), dw = sw * sc, dh = sh * sc;
      ctx.save(); if (mirror) { ctx.translate(outW, 0); ctx.scale(-1, 1); }
      ctx.drawImage(el, (outW - dw) / 2, (outH - dh) / 2, dw, dh); ctx.restore();
    };
    const video = this.overlay.querySelector('#pz-video');
    const bg = this.overlay.querySelector('#pz-cafe-bg');
    if (this.uploadedImg && !this.uploadedImg.classList.contains('hidden')) drawCover(this.uploadedImg, this.uploadedImg.naturalWidth || outW, this.uploadedImg.naturalHeight || outH);
    else if (this.cameraReady && video.videoWidth > 0) drawCover(video, video.videoWidth, video.videoHeight, this.isMirror);
    else if (bg && bg.complete) drawCover(bg, bg.naturalWidth || outW, bg.naturalHeight || outH);

    const basePx = (STICKER_PX / rect.width) * outW;
    for (const st of this.stickers) {
      const img = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = st.src; });
      if (!img) continue;
      const sz = basePx * st.scale;
      ctx.save(); ctx.translate((st.x / 100) * outW, (st.y / 100) * outH); ctx.rotate((st.rot * Math.PI) / 180);
      ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz); ctx.restore();
    }
    ctx.save(); ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.strokeStyle = 'rgba(60,40,25,0.6)'; ctx.lineWidth = 4; ctx.textAlign = 'right';
    ctx.strokeText('Fruit Rabbit Salad Brawl', outW - 18, outH - 18); ctx.fillText('Fruit Rabbit Salad Brawl', outW - 18, outH - 18); ctx.restore();
    this.capturedDataUrl = cv.toDataURL('image/png');
    const prev = this.overlay.querySelector('#pz-captured-img'); prev.src = this.capturedDataUrl; prev.classList.remove('hidden');
    this.overlay.querySelector('#pz-controls-live').classList.add('hidden');
    this.overlay.querySelector('#pz-controls-preview').classList.remove('hidden');
    this._renderStickers();
  }
}
