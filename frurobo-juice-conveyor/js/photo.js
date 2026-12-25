// ============================================================================
//  photo.js — Standard FruitRabbit Photo Zone for FRUROBO v3.2
//    · .pz-stage-wrap + fixed 720:1026 stage + pzFitStage() → preview = saved PNG (1:1)
//    · 18 fruit-robot stickers (original assets/heroes/*.png, never regenerated)
//    · 1 free (watermelon) + 17 locked behind best-score milestones (localStorage save)
//    · camera / gallery upload / current game-screen backdrop → 720×1026 PNG
// ============================================================================
import { HEROES } from './config.js';
import { t, loc, getLang, fmt } from './engine.js';

export const PZ_OUT_W = 720, PZ_OUT_H = 1026, PZ_STICKER_PX = 78;

// score milestones in HEROES order — 0(watermelon, free) → 300(strawberry) → 600(avocado) → 1,000(pineapple) → 1,500(kiwi) → …
export const STICKER_MILESTONES = [0, 300, 600, 1000, 1500, 2100, 2700, 3400, 4100, 4800, 5500, 6200, 6900, 7600, 8200, 8800, 9400, 10000];

export const PZ_STICKERS = HEROES.map((h, i) => ({
  id: h.id, src: h.sprite, req: STICKER_MILESTONES[i] != null ? STICKER_MILESTONES[i] : 10000 + (i - 17) * 800, hero: h,
}));

export function unlockedCountForScore(score) {
  const s = Number(score) || 0;
  let n = 0;
  for (const st of PZ_STICKERS) if (s >= st.req) n++;
  return Math.max(1, Math.min(PZ_STICKERS.length, n));
}

const pz = {
  open: false, opts: null, stream: null, facing: 'user', stickers: [], selectedId: null, captured: null, uploaded: null,
  cameraReady: false, switching: false, destroyed: false, mirror: true, nextId: 1, toastTimer: null,
  stageRO: null, fitHandler: null, bgUrl: null,
};

const $ov = () => document.getElementById('photo-zone-overlay');
const pzEl = (sel) => { const ov = $ov(); return ov ? ov.querySelector(sel) : null; };
const unlockedNow = () => unlockedCountForScore(pz.opts && pz.opts.getBest ? pz.opts.getBest() : 0);

export function photoZoneIsOpen() { return pz.open; }

export function pzToast(text) {
  const old = pzEl('.pz-toast'); if (old) old.remove();
  const d = document.createElement('div'); d.className = 'pz-toast'; d.textContent = text;
  const st = pzEl('#pz-stage'); if (st) st.appendChild(d);
  clearTimeout(pz.toastTimer);
  pz.toastTimer = setTimeout(() => { d.remove(); }, 2400);
}
function pzSound(kind) {
  try { if (pz.opts && pz.opts.sfx && pz.opts.sfx[kind]) pz.opts.sfx[kind](); } catch (e) { /* ignore */ }
}
function pzVibe() { try { if (pz.opts && pz.opts.vibrate) pz.opts.vibrate(); } catch (e) { /* ignore */ } }

export function openPhotoZone(opts) {
  const ov = $ov(); if (!ov) return;
  pz.opts = opts || {};
  pz.open = true; pz.destroyed = false; pz.captured = null; pz.selectedId = null; pz.uploaded = null; pz.stickers = [];
  pz.bgUrl = pz.opts.getBackdrop ? pz.opts.getBackdrop() : null;
  ov.classList.remove('hidden');
  document.body.classList.add('pz-open');
  pzSound('ui');
  pzRenderShell();
  pzFitStage();
  pzStartCamera();
}

export function closePhotoZone() {
  if (!pz.open) return;
  pz.open = false; pz.destroyed = true; pzStopCamera();
  if (pz.stageRO) { try { pz.stageRO.disconnect(); } catch (e) { /* ignore */ } pz.stageRO = null; }
  if (pz.fitHandler) {
    window.removeEventListener('resize', pz.fitHandler);
    window.removeEventListener('orientationchange', pz.fitHandler);
    pz.fitHandler = null;
  }
  const ov = $ov(); if (ov) { ov.classList.add('hidden'); ov.innerHTML = ''; }
  document.body.classList.remove('pz-open');
  const cb = pz.opts && pz.opts.onClose; pz.opts = null;
  if (cb) cb();
}

/* lock the stage to the saved-canvas ratio (preview = capture) */
export function pzFitStage() {
  if (pz.destroyed) return;
  const wrap = pzEl('.pz-stage-wrap'), st = pzEl('#pz-stage');
  if (!wrap || !st) return;
  const rw = wrap.clientWidth, rh = wrap.clientHeight;
  if (!rw || !rh) return;
  let fw = rw, fh = fw * PZ_OUT_H / PZ_OUT_W;
  if (fh > rh) { fh = rh; fw = fh * PZ_OUT_W / PZ_OUT_H; }
  st.style.width = (Math.floor(fw * 100) / 100) + 'px';
  st.style.height = (Math.floor(fh * 100) / 100) + 'px';
}

function pzStopCamera() {
  if (pz.stream) { pz.stream.getTracks().forEach((tr) => { try { tr.enabled = false; tr.stop(); } catch (e) { /* ignore */ } }); pz.stream = null; }
  const v = pzEl('#pz-video'); if (v) { try { v.pause(); } catch (e) { /* ignore */ } v.srcObject = null; }
  pz.cameraReady = false;
}

function pzStartCamera() {
  if (pz.switching) return;
  pz.switching = true;
  const video = pzEl('#pz-video'), status = pzEl('#pz-cam-fallback');
  const done = () => { pz.switching = false; };
  if (!video || pz.destroyed) { done(); return; }
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    if (status) { status.classList.remove('hidden'); pzFadeFallback(); }
    done(); return;
  }
  pzStopCamera();
  setTimeout(() => {
    if (pz.destroyed) { done(); return; }
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { exact: pz.facing } }, audio: false })
      .catch(() => navigator.mediaDevices.getUserMedia({ video: { facingMode: pz.facing }, audio: false }))
      .catch(() => navigator.mediaDevices.getUserMedia({ video: true, audio: false }))
      .then((stream) => {
        if (pz.destroyed) { stream.getTracks().forEach((tr) => tr.stop()); done(); return; }
        pz.stream = stream;
        const track = stream.getVideoTracks()[0];
        const settings = track && track.getSettings ? track.getSettings() : {};
        pz.mirror = (settings.facingMode || pz.facing) === 'user';
        video.srcObject = stream;
        video.classList.toggle('mirrored', pz.mirror);
        const pr = video.play(); if (pr && pr.catch) pr.catch(() => {});
        pz.cameraReady = true;
        if (status) status.classList.add('hidden');
        done();
      })
      .catch(() => {
        pz.cameraReady = false;
        const s = pzEl('#pz-cam-fallback'); if (s) { s.classList.remove('hidden'); pzFadeFallback(); }
        done();
      });
  }, 150);
}
function pzFadeFallback() {
  setTimeout(() => {
    const s = pzEl('#pz-cam-fallback'); if (s) s.classList.add('fade');
    setTimeout(() => { const s2 = pzEl('#pz-cam-fallback'); if (s2) s2.classList.add('hidden'); }, 600);
  }, 2600);
}

function pzRenderShell() {
  const unlocked = unlockedNow();
  $ov().innerHTML =
    '<div class="pz-shell">'
    + '<div class="pz-header"><h2 class="pz-title"><img src="assets/ui/photo.png" class="pz-title-ic" alt=""> ' + t('photoTitle') + '</h2>'
    + '<div class="pz-header-btns">'
    + '<button id="pz-flip" class="pz-img-btn" title="' + t('photoFlip') + '"><img src="assets/ui/flip-btn.png" alt="flip"></button>'
    + '<button id="pz-upload-btn" class="pz-mini-btn" title="' + t('photoUpload') + '">🖼️</button>'
    + '<button id="pz-close" class="pz-img-btn" title="' + t('back') + '"><img src="assets/ui/x-btn.png" alt="close"></button>'
    + '</div>'
    + '<input id="pz-file-input" type="file" accept="image/*" class="hidden">'
    + '</div>'
    + '<div class="pz-stage-wrap">'
    + '<div id="pz-stage" class="pz-stage">'
    + '<img id="pz-bg" class="pz-bg-fallback" alt="" draggable="false">'
    + '<video id="pz-video" class="pz-video" playsinline autoplay muted></video>'
    + '<img id="pz-uploaded-img" class="pz-uploaded hidden" alt="">'
    + '<img id="pz-captured-img" class="pz-captured hidden" alt="">'
    + '<div id="pz-cam-fallback" class="pz-cam-fallback hidden"><span>' + t('photoNoCam') + '</span></div>'
    + '<div id="pz-stickers-layer" class="pz-stickers-layer"></div>'
    + '<div id="pz-flash" class="pz-flash"></div>'
    + '</div>'
    + '</div>'
    + '<div id="pz-sticker-tools" class="pz-sticker-tools hidden">'
    + '<button id="pz-sz-down" class="pz-tool-btn">➖</button><button id="pz-sz-up" class="pz-tool-btn">➕</button>'
    + '<button id="pz-rot-l" class="pz-tool-btn">↺</button><button id="pz-rot-r" class="pz-tool-btn">↻</button>'
    + '<button id="pz-del" class="pz-tool-btn danger">🗑️</button></div>'
    + '<div id="pz-controls-live" class="pz-controls">'
    + '<div class="pz-tabs"><div id="pz-tab-label">🤖 ' + t('photoTab') + ' (' + unlocked + '/' + PZ_STICKERS.length + ')</div>'
    + '<button id="pz-clear-stickers" class="pz-clear-btn">' + t('photoClear') + '</button></div>'
    + '<div class="pz-gift-hint">🎁 <span id="pz-gift-hint-txt"></span></div>'
    + '<div id="pz-tray" class="pz-tray"></div>'
    + '<div class="pz-shutter-row"><button id="pz-shutter" class="pz-shutter-btn">📸 ' + t('photoCapture') + '</button></div>'
    + '</div>'
    + '<div id="pz-controls-preview" class="pz-controls hidden"><div class="pz-preview-actions">'
    + '<button id="pz-retake" class="action-pill-btn gold">🔄 ' + t('photoRetake') + '</button>'
    + '<button id="pz-save" class="action-pill-btn pink">💾 ' + t('photoSave') + '</button>'
    + '</div></div></div>';
  const bg = pzEl('#pz-bg');
  if (bg) {
    if (pz.bgUrl) bg.src = pz.bgUrl;
    else bg.style.background = 'linear-gradient(180deg,#123A5C,#0B131E 70%)';
  }
  pzBind(); pzRenderTray(); pzRenderStickers();
}

function pzBind() {
  pzFitStage();
  pz.fitHandler = () => pzFitStage();
  window.addEventListener('resize', pz.fitHandler);
  window.addEventListener('orientationchange', pz.fitHandler);
  const wrapEl = pzEl('.pz-stage-wrap');
  if (pz.stageRO) { try { pz.stageRO.disconnect(); } catch (e) { /* ignore */ } pz.stageRO = null; }
  if (wrapEl && window.ResizeObserver) {
    pz.stageRO = new ResizeObserver(() => pzFitStage());
    pz.stageRO.observe(wrapEl);
  }
  pzEl('#pz-close').addEventListener('click', () => { pzSound('ui'); closePhotoZone(); });
  pzEl('#pz-flip').addEventListener('click', () => {
    if (pz.switching) return;
    if (pz.captured) {
      pz.captured = null;
      pzEl('#pz-captured-img').classList.add('hidden');
      pzEl('#pz-controls-live').classList.remove('hidden');
      pzEl('#pz-controls-preview').classList.add('hidden');
    }
    pz.facing = pz.facing === 'user' ? 'environment' : 'user';
    pzSound('ui'); pzStartCamera();
  });
  const fi = pzEl('#pz-file-input');
  pzEl('#pz-upload-btn').addEventListener('click', () => fi.click());
  fi.addEventListener('change', () => {
    const f = fi.files && fi.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      const up = pzEl('#pz-uploaded-img');
      up.src = rd.result; up.classList.remove('hidden'); pz.uploaded = up;
      const s = pzEl('#pz-cam-fallback'); if (s) s.classList.add('hidden');
    };
    rd.readAsDataURL(f);
  });
  pzEl('#pz-clear-stickers').addEventListener('click', () => { pz.stickers = []; pz.selectedId = null; pzRenderStickers(); });
  function adj(fn) {
    let s = null; pz.stickers.forEach((x) => { if (x.id === pz.selectedId) s = x; });
    if (!s) return; fn(s); pzSound('ui'); pzRenderStickers();
  }
  pzEl('#pz-sz-down').addEventListener('click', () => adj((s) => { s.scale = Math.max(.4, s.scale - .15); }));
  pzEl('#pz-sz-up').addEventListener('click', () => adj((s) => { s.scale = Math.min(2.6, s.scale + .15); }));
  pzEl('#pz-rot-l').addEventListener('click', () => adj((s) => { s.rot -= 15; }));
  pzEl('#pz-rot-r').addEventListener('click', () => adj((s) => { s.rot += 15; }));
  pzEl('#pz-del').addEventListener('click', () => {
    pz.stickers = pz.stickers.filter((x) => x.id !== pz.selectedId);
    pz.selectedId = null; pzRenderStickers();
  });
  pzEl('#pz-stage').addEventListener('pointerdown', (e) => {
    if (!e.target.closest('.pz-placed-sticker')) { pz.selectedId = null; pzRenderStickers(); }
  });
  pzEl('#pz-shutter').addEventListener('click', pzCapture);
  pzEl('#pz-retake').addEventListener('click', () => {
    pz.captured = null;
    pzEl('#pz-captured-img').classList.add('hidden');
    pzEl('#pz-controls-live').classList.remove('hidden');
    pzEl('#pz-controls-preview').classList.add('hidden');
    pzRenderStickers();
  });
  pzEl('#pz-save').addEventListener('click', () => {
    if (!pz.captured) return;
    const a = document.createElement('a');
    let url = pz.captured;
    try {
      const bin = atob(pz.captured.split(',')[1]); const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
    } catch (e) { /* ignore */ }
    a.href = url; a.download = 'frurobo_bug_busters_' + Date.now() + '.png';
    document.body.appendChild(a); a.click(); a.remove();
    if (url !== pz.captured) setTimeout(() => { URL.revokeObjectURL(url); }, 4000);
    pzSound('save'); pzToast(t('photoSaved'));
  });
}

export function pzRenderTray() {
  const tray = pzEl('#pz-tray'), hint = pzEl('#pz-gift-hint-txt');
  const tab = pzEl('#pz-tab-label');
  if (!tray) return;
  const unlocked = unlockedNow();
  if (tab) tab.textContent = '🤖 ' + t('photoTab') + ' (' + unlocked + '/' + PZ_STICKERS.length + ')';
  if (hint) {
    if (unlocked >= PZ_STICKERS.length) hint.textContent = t('stickerAll');
    else hint.textContent = t('stickerHint')(PZ_STICKERS[unlocked].req - (Number(pz.opts && pz.opts.getBest ? pz.opts.getBest() : 0) || 0));
  }
  tray.innerHTML = PZ_STICKERS.map((st, i) => {
    const ok = i < unlocked;
    const name = loc(st.hero.name);
    return '<button type="button" class="pz-tray-item' + (ok ? '' : ' locked') + '" data-idx="' + i + '" data-src="' + st.src + '" data-locked="' + (ok ? 0 : 1) + '" data-req="' + st.req + '"'
      + ' aria-label="' + name + (ok ? '' : ' ' + t('locked')) + '" title="' + name + (ok ? '' : ' · ' + t('stickerLocked')(st.req)) + '">'
      + '<img src="' + st.src + '" alt="" draggable="false">'
      + (ok ? '' : '<span class="pz-lock-ico">🔒</span><span class="pz-lock-req">' + t('stickerReq')(st.req) + '</span>') + '</button>';
  }).join('');
  Array.prototype.forEach.call(tray.querySelectorAll('.pz-tray-item'), (btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.locked === '1') {
        pzSound('wrong');
        pzToast(t('stickerLocked')(parseInt(btn.dataset.req, 10)));
        return;
      }
      const id = pz.nextId++;
      pz.stickers.push({ id, src: btn.dataset.src, x: 50 + (Math.random() * 16 - 8), y: 48 + (Math.random() * 16 - 8), scale: 1, rot: 0 });
      pz.selectedId = id; pzSound('ui'); pzRenderStickers();
    });
  });
}

function pzRenderStickers() {
  const layer = pzEl('#pz-stickers-layer'), tools = pzEl('#pz-sticker-tools');
  if (!layer) return;
  layer.innerHTML = '';
  if (pz.captured) { if (tools) tools.classList.add('hidden'); pzFitStage(); return; }
  const stageEl = pzEl('#pz-stage');
  pz.stickers.forEach((st) => {
    const el = document.createElement('div'); const isSel = st.id === pz.selectedId;
    el.className = 'pz-placed-sticker' + (isSel ? ' selected' : '');
    el.style.left = st.x + '%'; el.style.top = st.y + '%';
    el.style.transform = 'translate(-50%,-50%) scale(' + st.scale + ') rotate(' + st.rot + 'deg)';
    el.innerHTML = '<img src="' + st.src + '" alt="" draggable="false">'
      + (isSel ? '<button type="button" class="pz-h-del" title="Delete">✕</button><span class="pz-h-resize" title="Resize & Rotate">⤢</span>' : '');
    const del = el.querySelector('.pz-h-del');
    if (del) del.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault();
      pz.stickers = pz.stickers.filter((x) => x.id !== st.id);
      pz.selectedId = null; pzRenderStickers();
    });
    const rz = el.querySelector('.pz-h-resize');
    if (rz) rz.addEventListener('pointerdown', (e) => {
      e.stopPropagation(); e.preventDefault();
      const rect = stageEl.getBoundingClientRect();
      const cx = rect.left + (st.x / 100) * rect.width, cy = rect.top + (st.y / 100) * rect.height;
      const startDist = Math.max(12, Math.hypot(e.clientX - cx, e.clientY - cy));
      const startAng = Math.atan2(e.clientY - cy, e.clientX - cx), startScale = st.scale, startRot = st.rot;
      const mv = (ev) => {
        const curDist = Math.max(12, Math.hypot(ev.clientX - cx, ev.clientY - cy));
        const curAng = Math.atan2(ev.clientY - cy, ev.clientX - cx);
        st.scale = Math.max(.4, Math.min(2.8, startScale * (curDist / startDist)));
        st.rot = startRot + ((curAng - startAng) * 180) / Math.PI;
        el.style.transform = 'translate(-50%,-50%) scale(' + st.scale + ') rotate(' + st.rot + 'deg)';
      };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    });
    el.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      const needRender = pz.selectedId !== st.id;
      pz.selectedId = st.id;
      if (tools) tools.classList.remove('hidden');
      if (needRender) { pzRenderStickers(); return; }
      const rect = stageEl.getBoundingClientRect();
      const sx = e.clientX, sy = e.clientY, ox = st.x, oy = st.y;
      const mv = (ev) => {
        st.x = Math.max(4, Math.min(96, ox + ((ev.clientX - sx) / rect.width) * 100));
        st.y = Math.max(4, Math.min(96, oy + ((ev.clientY - sy) / rect.height) * 100));
        el.style.left = st.x + '%'; el.style.top = st.y + '%';
      };
      const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); };
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    });
    layer.appendChild(el);
  });
  if (tools) tools.classList.toggle('hidden', pz.selectedId === null);
  pzFitStage();
}

function pzCapture() {
  pzSound('shutter'); pzVibe();
  const flash = pzEl('#pz-flash');
  if (flash) { flash.style.opacity = '1'; setTimeout(() => { flash.style.opacity = '0'; }, 120); }
  pzFitStage();
  const outW = PZ_OUT_W, outH = PZ_OUT_H;
  const cv = document.createElement('canvas'); cv.width = outW; cv.height = outH;
  const ctx = cv.getContext('2d');
  const drawCover = (el, sw, sh, mirror) => {
    const sc = Math.max(outW / sw, outH / sh), dw = sw * sc, dh = sh * sc;
    ctx.save(); if (mirror) { ctx.translate(outW, 0); ctx.scale(-1, 1); }
    ctx.drawImage(el, (outW - dw) / 2, (outH - dh) / 2, dw, dh); ctx.restore();
  };
  const video = pzEl('#pz-video'), bg = pzEl('#pz-bg');
  if (pz.uploaded && !pz.uploaded.classList.contains('hidden')) {
    drawCover(pz.uploaded, pz.uploaded.naturalWidth || outW, pz.uploaded.naturalHeight || outH, false);
  } else if (pz.cameraReady && video.videoWidth > 0) {
    drawCover(video, video.videoWidth, video.videoHeight, pz.mirror);
  } else if (bg && bg.complete && bg.naturalWidth) {
    drawCover(bg, bg.naturalWidth, bg.naturalHeight, false);
  }
  const rect = pzEl('#pz-stage').getBoundingClientRect();
  const basePx = (PZ_STICKER_PX / rect.width) * outW;
  let chain = Promise.resolve();
  pz.stickers.forEach((st) => {
    chain = chain.then(() => new Promise((res) => {
      const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = st.src;
    }).then((im) => {
      if (!im) return;
      const sz = basePx * st.scale;
      ctx.save(); ctx.translate((st.x / 100) * outW, (st.y / 100) * outH); ctx.rotate((st.rot * Math.PI) / 180);
      ctx.drawImage(im, -sz / 2, -sz / 2, sz, sz); ctx.restore();
    }));
  });
  chain.then(() => {
    ctx.save();
    ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.92)';
    ctx.strokeStyle = 'rgba(40,30,60,.7)'; ctx.lineWidth = 4; ctx.textAlign = 'right';
    ctx.strokeText(t('photoWatermark'), outW - 18, outH - 18);
    ctx.fillText(t('photoWatermark'), outW - 18, outH - 18);
    ctx.restore();
    pz.captured = cv.toDataURL('image/png');
    const prev = pzEl('#pz-captured-img');
    if (prev) { prev.src = pz.captured; prev.classList.remove('hidden'); }
    pzEl('#pz-controls-live').classList.add('hidden');
    pzEl('#pz-controls-preview').classList.remove('hidden');
    pzRenderStickers();
  });
}
