// FruitRabbit: Sweet Factory — Photo Zone (21 sticker gifts, 1 free at first, 720×1026 PNG)
// Same icons, controls and PNG save as the other FruitRabbit games; unlocks follow factory production.
import {
  formatNum, bgSrc, STICKERS, stickerUnlockedCount, nextStickerMilestone,
} from '../data/content.js?v=20261218f';

export { STICKERS };

// 저장 PNG 캔버스 기준 (WYSIWYG 1:1) — 미리보기 무대(#pz-stage)를 이 비율 그대로 맞춰 미리보기 = 촬영 결과
const OUT_W = 720, OUT_H = 1026, STICKER_PX = 78;

export class PhotoZone {
  constructor(engine, sfx, ui) {
    this.engine = engine;
    this.sfx = sfx;
    this.ui = ui;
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

  t(k, p) { return this.ui.t(k, p); }
  get totalGold() { return Math.max(this.engine.save.totalGold || 0, this.engine.save.gold || 0); }
  get unlockedCount() { return stickerUnlockedCount(this.engine.save); }
  get prod() { return Math.max(0, Math.floor(this.engine.save.totalJelly || 0)); }

  _bg() {
    const inf = this.engine.info();
    return bgSrc(inf.stage.bg);
  }

  open() {
    if (!this.overlay) return;
    this.capturedDataUrl = null;
    this.selectedId = null;
    this.isDestroyed = false;
    this.overlay.classList.remove('hidden');
    document.body.classList.add('pz-open');
    this.sfx.card();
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
    if (this.overlay) { this.overlay.classList.add('hidden'); this.overlay.innerHTML = ''; }
    document.body.classList.remove('pz-open');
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
      this.stream.getTracks().forEach((tr) => { try { tr.enabled = false; tr.stop(); } catch (e) { /* ignore */ } });
      this.stream = null;
    }
    const video = this.overlay && this.overlay.querySelector('#pz-video');
    if (video) { try { video.pause(); } catch (e) { /* ignore */ } video.srcObject = null; }
    this.cameraReady = false;
  }

  async _startCamera() {
    if (this.isSwitching) return;
    this.isSwitching = true;
    try {
      const video = this.overlay && this.overlay.querySelector('#pz-video');
      const statusEl = this.overlay && this.overlay.querySelector('#pz-cam-fallback');
      if (!video || this.isDestroyed) return;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { if (statusEl) statusEl.classList.remove('hidden'); return; }

      let prevId = this.currentDeviceId;
      if (this.stream) {
        const tr = this.stream.getVideoTracks()[0];
        prevId = (tr && tr.getSettings && tr.getSettings().deviceId) || prevId;
      }
      let devices = [];
      try { devices = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === 'videoinput'); } catch (e) { /* ignore */ }

      this._stopCamera();
      await new Promise((r) => setTimeout(r, 150));
      if (this.isDestroyed) return;

      let stream = null;
      if (this.facingMode === 'environment' && devices.length > 1) {
        const back = devices.find((d) => /back|rear|environment/i.test(d.label) && d.deviceId !== prevId)
          || devices.find((d) => d.deviceId !== prevId);
        if (back) {
          try { stream = await navigator.mediaDevices.getUserMedia({ video: { deviceId: { exact: back.deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }); } catch (e) { /* ignore */ }
        }
      }
      if (!stream) {
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: this.facingMode } }, audio: false }); }
        catch (e1) {
          try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: this.facingMode }, audio: false }); }
          catch (e2) { stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false }); }
        }
      }
      if (this.isDestroyed) { if (stream) stream.getTracks().forEach((tr) => tr.stop()); return; }

      this.stream = stream;
      const track = stream.getVideoTracks()[0];
      const settings = track && track.getSettings ? track.getSettings() : {};
      this.currentDeviceId = settings.deviceId || null;
      const actualFacing = settings.facingMode || this.facingMode;
      this.isMirror = actualFacing === 'user';

      video.srcObject = stream;
      video.classList.toggle('mirrored', this.isMirror);
      await video.play().catch(() => {});
      this.cameraReady = true;
      if (statusEl) statusEl.classList.add('hidden');
    } catch (e) {
      this.cameraReady = false;
      const s = this.overlay && this.overlay.querySelector('#pz-cam-fallback');
      if (s) s.classList.remove('hidden');
    } finally {
      this.isSwitching = false;
    }
  }

  _renderShell() {
    const bg = this._bg();
    const unlocked = this.unlockedCount;
    this.overlay.innerHTML = `
      <div class="pz-shell">
        <div class="pz-header">
          <h2 class="pz-title"><img src="assets/ui/photo.png" class="pz-title-ic" alt="" /> ${this.t('photoTitle')}</h2>
          <div class="pz-header-btns">
            <button id="pz-flip" class="pz-img-btn" title="${this.t('photoFlip')}"><img src="assets/ui/flip-btn.png" alt="flip" /></button>
            <button id="pz-upload-btn" class="pz-mini-btn" title="${this.t('photoUpload')}">🖼️</button>
            <button id="pz-close" class="pz-img-btn" title="${this.t('close')}"><img src="assets/ui/x-btn.png" alt="close" /></button>
          </div>
          <input id="pz-file-input" type="file" accept="image/*" class="hidden" />
        </div>
        <div class="pz-stage-wrap">
        <div id="pz-stage" class="pz-stage">
          <img id="pz-bg" src="${bg}" class="pz-bg-fallback" alt="" />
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
            <div class="pz-tab-btn active">🐰 ${this.t('photoTabRabbits')} (${unlocked}/${STICKERS.length})</div>
            <button id="pz-clear-stickers" class="pz-clear-btn">${this.t('photoClear')}</button>
          </div>
          <div class="pz-gift-hint">🎁 <span id="pz-gift-hint-txt"></span></div>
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
    this.overlay.querySelector('#pz-close').addEventListener('click', () => { this.sfx.card(); this.close(); });
    this.overlay.querySelector('#pz-flip').addEventListener('click', () => {
      if (this.isSwitching) return;
      if (this.capturedDataUrl) {
        this.capturedDataUrl = null;
        this.overlay.querySelector('#pz-captured-img').classList.add('hidden');
        this.overlay.querySelector('#pz-controls-live').classList.remove('hidden');
        this.overlay.querySelector('#pz-controls-preview').classList.add('hidden');
      }
      this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
      this.sfx.card();
      this._startCamera();
    });
    const fi = this.overlay.querySelector('#pz-file-input');
    this.overlay.querySelector('#pz-upload-btn').addEventListener('click', () => fi.click());
    fi.addEventListener('change', (e) => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      const rd = new FileReader();
      rd.onload = () => {
        const up = this.overlay.querySelector('#pz-uploaded-img');
        up.src = rd.result; up.classList.remove('hidden'); this.uploadedImg = up;
        const s = this.overlay.querySelector('#pz-cam-fallback'); if (s) s.classList.add('hidden');
      };
      rd.readAsDataURL(f);
    });
    this.overlay.querySelector('#pz-clear-stickers').addEventListener('click', () => { this.stickers = []; this.selectedId = null; this._renderStickers(); });
    const adj = (fn) => { const s = this.stickers.find((x) => x.id === this.selectedId); if (!s) return; fn(s); this.sfx.card(); this._renderStickers(); };
    this.overlay.querySelector('#pz-sz-down').addEventListener('click', () => adj((s) => (s.scale = Math.max(0.4, s.scale - 0.15))));
    this.overlay.querySelector('#pz-sz-up').addEventListener('click', () => adj((s) => (s.scale = Math.min(2.6, s.scale + 0.15))));
    this.overlay.querySelector('#pz-rot-l').addEventListener('click', () => adj((s) => (s.rot -= 15)));
    this.overlay.querySelector('#pz-rot-r').addEventListener('click', () => adj((s) => (s.rot += 15)));
    this.overlay.querySelector('#pz-del').addEventListener('click', () => { this.stickers = this.stickers.filter((x) => x.id !== this.selectedId); this.selectedId = null; this._renderStickers(); });
    this.overlay.querySelector('#pz-stage').addEventListener('pointerdown', (e) => {
      if (!e.target.closest('.pz-placed-sticker')) { this.selectedId = null; this._renderStickers(); }
    });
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
      let url = this.capturedDataUrl;
      try {
        const bin = atob(this.capturedDataUrl.split(',')[1]);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
      } catch (e) { /* fall back to the data URL */ }
      a.href = url; a.download = `fruitrabbit_sweet_factory_${Date.now()}.png`;
      document.body.appendChild(a); a.click(); a.remove();
      if (url !== this.capturedDataUrl) setTimeout(() => URL.revokeObjectURL(url), 4000);
      this.sfx.clear();
    });
  }

  _renderTray() {
    const tray = this.overlay.querySelector('#pz-tray');
    const hint = this.overlay.querySelector('#pz-gift-hint-txt');
    const unlocked = this.unlockedCount;
    const prod = this.prod;
    const next = nextStickerMilestone(this.engine.save);
    if (hint) {
      hint.textContent = next
        ? `${this.t('stickerProgressInfo')} · ${this.t('stickerNext', { n: formatNum(next), d: formatNum(Math.max(0, next - prod)) })}`
        : this.t('stickerAllUnlocked');
    }
    tray.innerHTML = STICKERS.map((st, i) => {
      const ok = i < unlocked;
      const name = this.t(st.nameKey);
      const tip = ok ? name : `${this.t('locked')} · ${name} · ${formatNum(st.need)}`;
      return `<button type="button" class="pz-tray-item ${ok ? '' : 'locked'}" data-src="${st.src}" data-locked="${ok ? '0' : '1'}" data-req="${st.need}" data-name="${name}" title="${tip}" aria-label="${tip}">
        <img src="${st.src}" alt="${name}" draggable="false" />
        ${ok ? '' : `<span class="pz-lock-req">🔒${formatNum(st.need)}</span>`}
      </button>`;
    }).join('');
    tray.querySelectorAll('.pz-tray-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.locked === '1') {
          const req = Number(btn.dataset.req) || 0;
          this.sfx.cushion(0.5);
          this.ui.toast(this.t('stickerLockHint', {
            n: formatNum(req), d: formatNum(Math.max(0, req - this.prod)),
          }));
          return;
        }
        const id = this._nextId++;
        this.stickers.push({ id, src: btn.dataset.src, x: 50 + (Math.random() * 16 - 8), y: 48 + (Math.random() * 16 - 8), scale: 1, rot: 0 });
        this.selectedId = id; this.sfx.card(); this._renderStickers();
      });
    });
  }

  _renderStickers() {
    const layer = this.overlay.querySelector('#pz-stickers-layer');
    const tools = this.overlay.querySelector('#pz-sticker-tools');
    if (!layer) return;
    layer.innerHTML = '';
    if (this.capturedDataUrl) { if (tools) tools.classList.add('hidden'); this._fitStage(); return; }
    const stage = this.overlay.querySelector('#pz-stage');
    this.stickers.forEach((st) => {
      const el = document.createElement('div');
      const isSel = st.id === this.selectedId;
      el.className = `pz-placed-sticker ${isSel ? 'selected' : ''}`;
      el.style.left = `${st.x}%`; el.style.top = `${st.y}%`;
      el.style.transform = `translate(-50%,-50%) scale(${st.scale}) rotate(${st.rot}deg)`;
      el.innerHTML = `
        <img src="${st.src}" alt="" draggable="false" />
        ${isSel ? '<button type="button" class="pz-h-del" title="Delete">✕</button><span class="pz-h-resize" title="Resize & Rotate">⤢</span>' : ''}
      `;
      const del = el.querySelector('.pz-h-del');
      if (del) del.addEventListener('pointerdown', (e) => {
        e.stopPropagation(); e.preventDefault();
        this.stickers = this.stickers.filter((x) => x.id !== st.id);
        this.selectedId = null; this._renderStickers();
      });
      const rz = el.querySelector('.pz-h-resize');
      if (rz) rz.addEventListener('pointerdown', (e) => {
        e.stopPropagation(); e.preventDefault();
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
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      });
      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        const needRender = this.selectedId !== st.id;
        this.selectedId = st.id;
        if (tools) tools.classList.remove('hidden');
        if (needRender) { this._renderStickers(); return; }
        const rect = stage.getBoundingClientRect();
        const sx = e.clientX, sy = e.clientY, ox = st.x, oy = st.y;
        const mv = (ev) => {
          st.x = Math.max(4, Math.min(96, ox + ((ev.clientX - sx) / rect.width) * 100));
          st.y = Math.max(4, Math.min(96, oy + ((ev.clientY - sy) / rect.height) * 100));
          el.style.left = `${st.x}%`; el.style.top = `${st.y}%`;
        };
        const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      });
      layer.appendChild(el);
    });
    if (tools) tools.classList.toggle('hidden', this.selectedId === null);
    this._fitStage(); // 스티커 도구 줄이 나타나/사라져도 무대 비율·크기 고정
  }

  async _capturePhoto() {
    if (this.sfx.enabled) { this.shutterAudio.currentTime = 0; this.shutterAudio.play().catch(() => {}); }
    this.sfx.vibrate([20, 25, 35]);
    const outW = OUT_W, outH = OUT_H;
    this._fitStage();
    const cv = document.createElement('canvas'); cv.width = outW; cv.height = outH;
    const ctx = cv.getContext('2d');
    const drawCover = (el, sw, sh, mirror) => {
      const sc = Math.max(outW / sw, outH / sh), dw = sw * sc, dh = sh * sc;
      ctx.save(); if (mirror) { ctx.translate(outW, 0); ctx.scale(-1, 1); }
      ctx.drawImage(el, (outW - dw) / 2, (outH - dh) / 2, dw, dh); ctx.restore();
    };
    const video = this.overlay.querySelector('#pz-video');
    const bg = this.overlay.querySelector('#pz-bg');
    if (this.uploadedImg && !this.uploadedImg.classList.contains('hidden')) {
      drawCover(this.uploadedImg, this.uploadedImg.naturalWidth || outW, this.uploadedImg.naturalHeight || outH);
    } else if (this.cameraReady && video.videoWidth > 0) {
      drawCover(video, video.videoWidth, video.videoHeight, this.isMirror);
    } else if (bg && bg.complete) {
      drawCover(bg, bg.naturalWidth || outW, bg.naturalHeight || outH);
    }
    const stage = this.overlay.querySelector('#pz-stage');
    const rect = stage.getBoundingClientRect();
    // 무대가 저장 캔버스와 같은 OUT_W:OUT_H 비율 프레임이므로 스티커 STICKER_PX 박스의 상대 크기(STICKER_PX/rect.width)가 캔버스에서도 그대로 유지된다
    const basePx = (STICKER_PX / rect.width) * outW;
    for (const st of this.stickers) {
      const im = await new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = st.src; });
      if (!im) continue;
      const sz = basePx * st.scale;
      ctx.save(); ctx.translate((st.x / 100) * outW, (st.y / 100) * outH); ctx.rotate((st.rot * Math.PI) / 180);
      ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); ctx.restore();
    }
    ctx.save();
    ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.strokeStyle = 'rgba(40,30,60,0.7)'; ctx.lineWidth = 4; ctx.textAlign = 'right';
    ctx.strokeText('FruitRabbit: Sweet Factory', outW - 18, outH - 18);
    ctx.fillText('FruitRabbit: Sweet Factory', outW - 18, outH - 18);
    ctx.restore();
    this.capturedDataUrl = cv.toDataURL('image/png');
    const prev = this.overlay.querySelector('#pz-captured-img');
    prev.src = this.capturedDataUrl; prev.classList.remove('hidden');
    this.overlay.querySelector('#pz-controls-live').classList.add('hidden');
    this.overlay.querySelector('#pz-controls-preview').classList.remove('hidden');
    this._renderStickers();
  }
}
