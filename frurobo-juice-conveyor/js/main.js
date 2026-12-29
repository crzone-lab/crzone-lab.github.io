// ============================================================================
//  main.js — bootstrap, render pipeline, DOM UI, state machine (v3.2)
//    · Orb-standard top buttons (Home · Reset · Photo Zone · Settings)
//    · 5 languages ko · en · ja · zh-TW · vi (auto-detect + manual switch)
//    · standard Photo Zone (720×1026) with 18 fruit-robot sticker gifts
// ============================================================================
import { W, LANES, HEROES, SQUAD_ROSTER, HERO_MAP, FREE_HERO_IDS, SHOP_HEROES, HERO_TIER_LABEL, heroById, WEAPONS, WEAPON_LIST, STAGES, UPGRADES, OD, GENERALS, LIVES_START, JUICE, JUICE_BOTTLES } from './config.js';
import { AudioSys, Input, Particles, loadSave, writeSave, setLang, getLang, t as tr, loc, computeLayout, clamp, rand, fmt, LANGS, LANG_NAMES, detectLang, DEFAULT_SAVE } from './engine.js';
import { applyI18nPack } from './i18n.js';
import { openPhotoZone, closePhotoZone, photoZoneIsOpen, PZ_STICKERS, unlockedCountForScore } from './photo.js';
import { haptics, HAPTIC_PATTERNS } from './haptics.js';
import { Game } from './entities.js';
import * as Art from './art.js';
import { swapBarGeom } from './art.js';
import { drawBug } from './art_bugs.js';
import { drawGeneral } from './art_generals.js';
import { loadSprites } from './art_sprites.js';
import * as FX from './art_fx.js';

const $ = (id) => document.getElementById(id);
const PORTAL_URL = 'https://crzone-lab.github.io/'; // v4.3 — Home button exit destination (game portal main)
const canvas = $('game');
const ctx = canvas.getContext('2d', { alpha: false });
const app = $('app');

applyI18nPack();
let save = loadSave();
if (!(save.langManual && LANGS.includes(save.lang))) save.lang = detectLang();
setLang(save.lang);
document.documentElement.lang = getLang();
// sticker gifts: never replay gifts already earned by an older best score
save.stickerGifts = Math.min(PZ_STICKERS.length, Math.max(1, Number(save.stickerGifts) || 1, unlockedCountForScore(save.best)));

haptics.setEnabled(save.vibrate !== false);
const audio = new AudioSys(); audio.setEnabled(save.sfx); audio.setMusic(save.music);
const P = new Particles();
let selectedStage = 1;
let layout = null;
let mode = 'title'; // title | play | result
let returnTo = 'title';
let upgradeReturn = 'title';
let lastResult = null;

const G = new Game(audio, P, save, { input: null, onResult: onResult, onLives: () => refreshLivesUI() });
const input = new Input(canvas, () => layout);
G.hooks.input = input;
input.onGesture = () => audio.unlock();
G.save = save;

// ---------------------------------------------------------------------------
//  layout / canvas sizing / background
// ---------------------------------------------------------------------------
// row 1 (Orb 4-button toolbar) geometry, must match #orbTools / .hud-btn-3d in css/style.css
const ORB_TOPBAR_TOP = 8, ORB_BTN = 44, ORB_TOPBAR_GAP = 6;
let _satProbe = null, _sabProbe = null;
function readSafeInsets() {
  // v4.4 — resolved env(safe-area-inset-top / -bottom) in css px, measured INSIDE #app (the letterboxed box).
  // top: notch / punch-hole / status bar · bottom: gesture bar / 3-button nav bar.
  if (!_satProbe) { _satProbe = document.createElement('div'); _satProbe.style.cssText = 'position:absolute;left:0;width:0;height:0;visibility:hidden;pointer-events:none;top:env(safe-area-inset-top,0px)'; app.appendChild(_satProbe); }
  if (!_sabProbe) { _sabProbe = document.createElement('div'); _sabProbe.style.cssText = 'position:absolute;left:0;width:0;height:0;visibility:hidden;pointer-events:none;bottom:env(safe-area-inset-bottom,0px)'; app.appendChild(_sabProbe); }
  const a = app.getBoundingClientRect();
  const t = _satProbe.getBoundingClientRect(), b = _sabProbe.getBoundingClientRect();
  const vh = window.innerHeight || document.documentElement.clientHeight || 844;
  const envTop = t.top - a.top;           // env(safe-area-inset-top)
  const envBottom = a.bottom - b.bottom;  // env(safe-area-inset-bottom)
  const top = Math.max(0, Math.min(a.height, envTop - a.top));
  const bottom = Math.max(0, Math.min(a.height, a.bottom + envBottom - vh));
  return { top, bottom };
}
function readSafeTop() { return readSafeInsets().top; }
// v4.5 — title density tier from the SAFE usable height (320–412 wide phones, 640–915 tall).
// The title is a flex column: #titleScroll (scrollable top area) + .title-cta (pinned START bar).
// After the cards / detail / stages are rendered we measure the REAL overflow and step denser
// (0 → 3) until the scroll area fits without scrolling (tier 3 = last resort; then it scrolls
// with touch pan-y while START stays pinned).
let _titleUsable = 0;
function applyTitleDensity(usable) {
  if (typeof usable === 'number' && isFinite(usable)) _titleUsable = usable;
  const u = _titleUsable || 780;
  let td = u >= 800 ? 0 : u >= 700 ? 1 : u >= 600 ? 2 : 3;
  app.dataset.td = String(td);
  const titleEl = $('title');
  const sc = $('titleScroll');
  if (titleEl && sc && !titleEl.classList.contains('hidden')) {
    for (let i = 0; i < 4 && td < 3; i++) {
      // +1 px tolerance for sub-pixel rounding; if the content spills, go one tier denser
      if (sc.scrollHeight > sc.clientHeight + 1) { td++; app.dataset.td = String(td); } else break;
    }
    const scrollable = sc.scrollHeight > sc.clientHeight + 1;
    app.dataset.tscroll = scrollable ? '1' : '0';
    if (!scrollable) sc.scrollTop = 0;
  }
  return td;
}
function refitTitle() {
  // re-measure after DOM/content/font changes (cards rendered, language switch, images loaded)
  if (app.classList.contains('in-title')) { const keep = $('titleScroll') ? $('titleScroll').scrollTop : 0; applyTitleDensity(); const sc = $('titleScroll'); if (sc && app.dataset.tscroll !== '1') sc.scrollTop = 0; else if (sc) sc.scrollTop = keep; }
}

function applyLayout(newMode) {
  const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
  const H = Math.round(clamp(W * vh / vw, 1920, 2600));
  canvas.width = W; canvas.height = H; // logical resolution; CSS scales it to device pixels
  const scale = Math.min(vw / W, vh / H);
  const cw = Math.round(W * scale), ch = Math.round(H * scale);
  app.style.width = cw + 'px'; app.style.height = ch + 'px';
  app.style.left = Math.round((vw - cw) / 2) + 'px'; app.style.top = Math.round((vh - ch) / 2) + 'px';
  // v4.4 — safe-area insets of the app box (notch / punch-hole top · gesture or 3-button nav bar bottom)
  const safe = readSafeInsets();
  app.style.setProperty('--sat', safe.top.toFixed(1) + 'px');
  app.style.setProperty('--sab', safe.bottom.toFixed(1) + 'px');
  applyTitleDensity(Math.max(0, ch - safe.top - safe.bottom));
  // v3.3 top-bar order: row 1 = Orb 4-button toolbar pinned to the very top (safe-area aware);
  // row 2 = score / wave / vibration / pause chips + OVERDRIVE gauge on the canvas, starting right below it.
  const row1BottomCss = safe.top + ORB_TOPBAR_TOP + ORB_BTN + ORB_TOPBAR_GAP;
  const topInset = row1BottomCss * H / ch; // logical px consumed by row 1
  const bottomInset = safe.bottom * H / ch; // v4.4 logical px kept clear at the bottom (swap bar · core)
  layout = computeLayout(H, newMode === 'title' ? 'title' : 'play', topInset, bottomInset);
  // vibration chip lives on row 2, between the WAVE chip and the canvas pause button
  const hb = $('btnHaptic');
  if (hb) { const hh = Math.max(26, Math.min(34, ch * 0.033)); hb.style.top = Math.round((layout.hud.top + 42) * ch / layout.H - hh / 2) + 'px'; }
  G.setLayout(layout, Art.renderBackground(layout));
}

// ---------------------------------------------------------------------------
//  render
// ---------------------------------------------------------------------------
function render() {
  const L = layout, t = G.time;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (G.bgCanvas) ctx.drawImage(G.bgCanvas, 0, 0); else { ctx.fillStyle = '#0B131E'; ctx.fillRect(0, 0, W, L.H); }

  const sh = G.shake;
  ctx.save();
  if (sh > 0.6) ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);

  Art.drawBgAnim(ctx, L, t, G.scroll, G);

  // lane telegraphs (under bugs)
  for (const tg of G.telegraphs) FX.drawTelegraph(ctx, tg, t);

  // gates
  for (const gt of G.gates) Art.drawGate(ctx, gt, L, t, G);

  // bugs
  for (const b of G.bugs) drawBug(ctx, b);

  // general
  if (G.general) {
    drawGeneral(ctx, G.general);
    // cast glow when acting
    if (G.general.action === 'volley') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.fillStyle = '#FF9AD2'; ctx.beginPath(); ctx.arc(G.general.x, G.general.y + G.general.r * 0.3, 70 + Math.sin(t * 30) * 12, 0, 6.3); ctx.fill(); ctx.restore(); }
  }

  // boss beams
  for (const b of G.beams) drawBeam(ctx, b, t);
  // shockwaves
  for (const s of G.shocks) FX.drawShock(ctx, s, t);
  // enemy shots
  for (const e of G.eShots) FX.drawEnemyShot(ctx, e, t);

  // v4.2 JUICE TSUNAMI waves (sweep up the conveyor over bugs/gates/general)
  for (const wv of G.juice.waves) FX.drawJuiceWave(ctx, wv, L, t);

  // squad heroes
  Art.drawSquad(ctx, G, L, t);
  // v4.0 big explosion fireballs (robot lost / collision impact)
  for (const bm of G.booms) FX.drawBoom(ctx, bm);

  // laser beams
  for (const lz of G.lasers) FX.drawLaserBeam(ctx, lz.x, lz.y0, lz.y1, lz.w, t, lz.color, lz.evo, !!lz.acid);
  // flames / acid spray
  for (const fl of G.flames) FX.drawFlameCone(ctx, fl.x, fl.y0, fl.len, fl.halfW, t, fl.evo, fl.tint);
  // lightning
  for (const li of G.lights) FX.drawLightning(ctx, li.pts, li.color, t, clamp(li.life / li.max, 0, 1), li.seed);
  // saws
  for (const sw of G.saws) FX.drawSawEntity(ctx, sw, t);
  // sonic shockwaves (pear)
  for (const wv of G.waves) FX.drawSonicWave(ctx, wv, t);
  // jellies
  for (const j of G.jellies) FX.drawJelly(ctx, j, t);
  // vortex fields (fig)
  for (const v of G.vortexes) FX.drawVortexField(ctx, v, t);
  // missiles
  for (const m of G.missiles) FX.drawMissile(ctx, m, t);
  // blaster bolts
  for (const b of G.boltPool) if (b.active) FX.drawBolt(ctx, b, t);

  // particles + texts
  P.draw(ctx);
  P.drawTexts(ctx);

  // juice core
  Art.drawCore(ctx, L, G, t);

  ctx.restore(); // shake

  if (G.mode !== 'title') {
    // wave banner
    if (G.waveBanner > 0 && G.wave >= 0 && !G.od.active) {
      const a = clamp(G.waveBanner / 0.6, 0, 1); ctx.save(); ctx.globalAlpha = a;
      const yy = L.beltTop + 150 - (1 - clamp(G.waveBanner / 1.6, 0, 1)) * 26;
      ctx.font = 'italic 900 76px "Arial Black","Noto Sans CJK KR","Liberation Sans",Arial,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.lineWidth = 18; ctx.strokeStyle = '#0A1622'; ctx.strokeText(`${tr('wave')} ${G.wave + 1} / ${G.totalWaves}`, W / 2, yy);
      ctx.fillStyle = '#FFFFFF'; ctx.fillText(`${tr('wave')} ${G.wave + 1} / ${G.totalWaves}`, W / 2, yy);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
    }
    Art.drawSlots(ctx, L, G, t);
    Art.drawHUD(ctx, L, G, t);
    Art.drawJuicePopup(ctx, L, G, t);
    Art.drawOverdriveOverlay(ctx, L, G, t);
  }
  Art.drawFlash(ctx, L, G.flash, G.flashColor);
  if (G.flashWhite > 0.01) Art.drawFlash(ctx, L, G.flashWhite * 0.9, '#FFFFFF');
  if (G.mode === 'play' && G.countdown > 0) Art.drawCountdown(ctx, L, G.countdown);
}

function drawBeam(ctx, b, t) {
  const a = clamp(b.t / b.dur, 0, 1); const flick = 0.82 + Math.sin(t * 44) * 0.18;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = 0.4 * a * flick; ctx.fillStyle = b.color; ctx.fillRect(b.x0 - 26, b.y0, b.w + 52, b.y1 - b.y0);
  const g = ctx.createLinearGradient(b.x0, 0, b.x0 + b.w, 0);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.18, b.color); g.addColorStop(0.5, '#FFFFFF'); g.addColorStop(0.82, b.color); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.9 * a * flick; ctx.fillStyle = g; ctx.fillRect(b.x0, b.y0, b.w, b.y1 - b.y0);
  ctx.globalAlpha = a; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(b.x0 + b.w / 2 - 8, b.y0, 16, b.y1 - b.y0);
  // impact sparks at bottom
  for (let i = 0; i < 5; i++) { const sx = b.x0 + rand(0, b.w); ctx.globalAlpha = a * 0.8; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(sx, b.y1 - rand(0, 40), rand(3, 8), 0, 6.3); ctx.fill(); }
  ctx.restore();
}

// ---------------------------------------------------------------------------
//  main loop (fixed 60Hz steps)
// ---------------------------------------------------------------------------
let lastT = performance.now(), acc = 0; const STEP = 1 / 60;
let persistAcc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - lastT) / 1000; lastT = now; if (dt > 0.25) dt = 0.25; if (dt < 0) dt = 0;
  if (!G.paused) { acc += dt; let steps = 0; while (acc >= STEP && steps < 5) { G.update(STEP); acc -= STEP; steps++; } if (steps >= 5) acc = 0; }
  checkStickerUnlocks();
  // v4.2 — keep the juice tank levels + last-online timestamp warm in localStorage (every ~4s)
  persistAcc += dt;
  if (persistAcc >= 4) { persistAcc = 0; persistNow(); }
  render();
}

// ---------------------------------------------------------------------------
//  DOM UI
// ---------------------------------------------------------------------------
const screens = { title: $('title'), upgrade: $('upgrade'), pause: $('pause'), result: $('result'), settings: $('settings'), confirmHome: $('confirmHome'), confirmReset: $('confirmReset'), shopModal: $('shopModal') };
function showScreen(name) {
  for (const k in screens) screens[k].classList.toggle('hidden', k !== name);
  app.classList.toggle('in-play', name == null); // Orb tools + vibration toggle only on the live HUD
  // v4.0: top reset button stays reachable on the GAME OVER overlay too
  app.classList.toggle('show-tools', name == null || name === 'result');
  // v4.5 — vertical panning on the title (touch scroll of #titleScroll) needs #app to allow pan-y
  app.classList.toggle('in-title', name === 'title');
  // v4.6 — the robot hangar list scrolls by touch too (overflow-y:auto + touch-action:pan-y)
  app.classList.toggle('in-shop', name === 'shopModal');
  if (name === 'title') refitTitle();
}

// ---- v4.0 top HUD robot lives pill (icons ×N)
function refreshLivesUI() {
  const pill = $('lifePill'); if (!pill) return;
  const lives = Math.max(0, G.lives | 0);
  const m = (G.loadout && G.loadout[G.slot]) ? G.loadout[G.slot] : null;
  const img = (m && m.hero) ? m.hero.img : (G.hero ? G.hero.img : '');
  const max = Math.max(5, G.maxLives | 0);
  const shown = Math.min(5, max);
  let html = '';
  for (let i = 0; i < shown; i++) html += `<span class="lp-ico ${i < lives ? 'on' : ''}"><img src="${img}" alt="" draggable="false"></span>`;
  $('lpIcons').innerHTML = html;
  $('lpCount').textContent = '×' + lives;
  pill.classList.toggle('low', lives <= 1);
}

function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach((el) => { const v = tr(el.dataset.i18n); if (typeof v === 'string') el.textContent = v; });
  document.querySelectorAll('[data-i18n-title]').forEach((el) => { const v = tr(el.dataset.i18nTitle); if (typeof v === 'string') el.title = v; });
  document.documentElement.lang = getLang();
}

// ---- v4.2 juice tank hybrid: persistence · offline auto-juicing · banner
function persistNow() {
  try { G.persistJuice(); save.lastOnline = Date.now(); writeSave(save); } catch (e) { /* ignore */ }
}
function processOffline() {
  const now = Date.now();
  const prev = Number(save.lastOnline) || 0;
  save.lastOnline = now;
  if (!prev) { writeSave(save); return null; }
  const cap = JUICE.offline.capHours * 3600;
  const secs = Math.min(cap, Math.max(0, (now - prev) / 1000));
  if (secs < JUICE.offline.minSec) { writeSave(save); return null; }
  const mins = secs / 60;
  const coins = Math.floor(mins * JUICE.offline.coinsPerMin);
  const add = Math.floor(mins * JUICE.offline.chargePerMin);
  const sj = save.juice || (save.juice = { citrus: 0, berry: 0, special: 0, bottles: 0, dex: [] });
  sj.citrus = Math.min(JUICE.max, (Number(sj.citrus) || 0) + add);
  sj.berry = Math.min(JUICE.max, (Number(sj.berry) || 0) + add);
  save.coins += coins;
  writeSave(save);
  return { coins, secs, add };
}
let offlineTimer = null;
function showOfflineBanner(coins) {
  const el = $('offlineBanner'); if (!el) return;
  el.innerHTML = `<b>${tr('offlineBanner')(fmt(coins))}</b><span>${tr('offlineSub')}</span>`;
  el.classList.remove('hidden');
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(offlineTimer);
  offlineTimer = setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.classList.add('hidden'), 420); }, 6500);
}

// ---- toast
let toastTimer = null;
function toast(msg, ms = 1700) {
  const el = $('toast'); if (!el) return;
  el.textContent = msg; el.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), ms);
}

// ---- v4.6 ROBOT HANGAR: owned robots (5 free starters + coin unlocks) · 5 title slots + "+ ADD ROBOT"
function ownedIds() { if (!Array.isArray(save.owned)) save.owned = [...FREE_HERO_IDS]; return save.owned; }
function isOwnedHero(id) { return ownedIds().includes(id); }
function titleSlots() {
  if (!Array.isArray(save.slots)) save.slots = [];
  save.slots = save.slots.filter((id, i, a) => HERO_MAP[id] && isOwnedHero(id) && a.indexOf(id) === i);
  for (const id of ownedIds()) { if (save.slots.length >= 5) break; if (!save.slots.includes(id)) save.slots.push(id); }
  if (save.slots.length > 5) save.slots = save.slots.slice(0, 5);
  return save.slots;
}
function pinSlot(id) {
  const slots = titleSlots();
  if (slots.includes(id)) return;
  let idx = slots.length - 1;
  while (idx >= 0 && slots[idx] === save.hero) idx--;
  if (idx < 0) idx = slots.length - 1;
  if (idx < 0) slots.push(id); else slots[idx] = id;
}

function heroStatChips(st) {
  const chips = [
    `<span class="hstat hp">♥ ${st.coreHP}</span>`,
    `<span class="hstat">${tr('statSpd')} ${Math.round(st.speed * 100)}%</span>`,
    `<span class="hstat">${tr('statAtk')} ${Math.round(st.atk * 100)}%</span>`,
    `<span class="hstat">${tr('statCoin')} ${Math.round(st.coins * 100)}%</span>`,
  ];
  if (st.waveHeal) chips.push(`<span class="hstat">${tr('statWaveHeal')(st.waveHeal)}</span>`);
  if (st.crit) chips.push(`<span class="hstat crit">${tr('statCrit')} ${Math.round(st.crit * 100)}%</span>`);
  return chips;
}

// ---- HERO SELECT (title: 5 big slots + "+ 로봇 추가" button · stat / weapon / passive sheet)
function refreshHeroSelect() {
  const cur = heroById(save.hero);
  const slots = titleSlots();
  const owned = ownedIds();
  $('heroCards').innerHTML = slots.map((id) => {
    const h = heroById(id);
    const nm = loc(h.name);
    return `
    <button class="hero-card ${h.id === cur.id ? 'sel' : ''}${nm.length > 6 ? ' long' : ''}" data-hero="${h.id}" style="--hc:${h.color};--ha:${h.accent}">
      <span class="hc-ring"><img src="${h.img}" alt="${h.id}" draggable="false"></span>
      <b>${nm}</b>
      <i>${loc(h.role)}</i>
    </button>`;
  }).join('') + `
    <button class="hero-card hero-add" id="btnHeroAdd" data-shop="1" style="--hc:#FFC53D;--ha:#FFE066" aria-label="${tr('shopAdd')}">
      <span class="hc-plus">＋</span>
      <b>${tr('shopAdd')}</b>
      <i class="hero-add-badge">${tr('shopOwnedBadge')(owned.length, SHOP_HEROES.length)}</i>
    </button>`;
  const st = cur.stats;
  const chips = heroStatChips(st);
  const det = $('heroDetail');
  det.style.setProperty('--hc', cur.color);
  det.innerHTML = `
    <div class="hd-row hd-top"><span class="hd-role">${loc(cur.role)}</span><span class="hd-weapon"><b>${tr('startWeapon')}</b> ${loc(cur.weaponLabel)}</span></div>
    <div class="hd-row hd-stats">${chips.join('')}</div>
    <div class="hd-row hd-perk"><b>${tr('passive')}</b><span>${loc(cur.perk)}</span></div>`;
  $('heroCount').textContent = `${owned.length}/${SHOP_HEROES.length}`;
}

function selectHero(id) {
  const h = heroById(id);
  if (!isOwnedHero(h.id)) return;
  if (!titleSlots().includes(h.id)) pinSlot(h.id);
  if (h.id === save.hero) { refreshTitle(); return; }
  save.hero = h.id; G.setHero(h); writeSave(save); audio.unlock(); audio.ui();
  if (mode === 'title') G.startAttract();
  refreshTitle();
}

// ---- v4.6 ROBOT HANGAR / SHOP modal (in-game coins only — no real-money payment in this build)
function shopCardHTML(h, owned, cur) {
  const has = owned.has(h.id);
  const sel = h.id === cur.id;
  const st = h.stats; const tier = h.tier || 'free'; const price = h.priceCoin || 0;
  let btn;
  if (!has) {
    const can = save.coins >= price;
    btn = `<button class="sc-btn buy ${can ? 'can' : 'poor'}" data-shop-buy="${h.id}">${tr('shopBuy')(fmt(price))}</button>`;
  } else if (sel) {
    btn = `<button class="sc-btn active" data-shop-pick="${h.id}">${tr('shopActiveBtn')}</button>`;
  } else {
    btn = `<button class="sc-btn owned" data-shop-pick="${h.id}">${tr('shopOwnedBtn')}</button>`;
  }
  return `<div class="shop-card t-${tier}${has ? ' owned' : ' locked'}${sel ? ' sel' : ''}" data-card="${h.id}" style="--hc:${h.color};--ha:${h.accent}">
      <div class="sc-top">
        <span class="sc-tier t-${tier}">${HERO_TIER_LABEL[tier]}</span>
        <b class="sc-name">${loc(h.name)}</b>
        <span class="sc-role">${loc(h.role)}</span>
      </div>
      <div class="sc-body">
        <div class="sc-img"><img src="${h.img}" alt="${h.id}" draggable="false"></div>
        <div class="sc-info">
          <div class="sc-weapon"><b>${tr('startWeapon')}</b> ${loc(h.weaponLabel)}</div>
          <div class="sc-perk">${loc(h.perk)}</div>
          <div class="sc-stats">${heroStatChips(st).join('')}</div>
        </div>
      </div>
      ${btn}
    </div>`;
}

function refreshShop() {
  if (!$('shopList')) return;
  const owned = new Set(ownedIds());
  const cur = heroById(save.hero);
  $('shopCoins').textContent = fmt(save.coins);
  $('shopOwnedBadge').textContent = tr('shopOwnedBadge')(owned.size, SHOP_HEROES.length);
  const secKey = { free: 'shopSecFree', rare: 'shopSecRare', epic: 'shopSecEpic', legendary: 'shopSecLegendary' };
  let html = '';
  for (const tier of ['free', 'rare', 'epic', 'legendary']) {
    const list = SHOP_HEROES.filter((h) => (h.tier || 'free') === tier).sort((a, b) => (a.priceCoin || 0) - (b.priceCoin || 0));
    if (!list.length) continue;
    const got = list.filter((h) => owned.has(h.id)).length;
    html += `<div class="shop-sec"><span class="sc-tier t-${tier}">${HERO_TIER_LABEL[tier]}</span><b>${tr(secKey[tier])}</b><em>${got}/${list.length}</em></div>`;
    html += list.map((h) => shopCardHTML(h, owned, cur)).join('');
  }
  $('shopList').innerHTML = html;
}

function openShop() {
  audio.unlock(); audio.ui();
  applyI18n(); refreshShop();
  showScreen('shopModal');
  const list = $('shopList'); if (list) list.scrollTop = 0;
}

function closeShop() {
  audio.ui();
  showScreen('title'); refreshTitle();
}

function buyHero(id) {
  const h = HERO_MAP[id]; if (!h) return;
  const owned = ownedIds();
  if (owned.includes(id)) { pickHeroFromShop(id); return; }
  const price = h.priceCoin || 0;
  if (save.coins < price) {
    audio.unlock(); audio.ui();
    toast(tr('shopNotEnough')(fmt(price - save.coins)), 2800);
    try { haptics.buzz('trap'); } catch (e) { /* ignore */ }
    return;
  }
  save.coins -= price;
  owned.push(id);
  if (!titleSlots().includes(id)) pinSlot(id);
  writeSave(save);
  audio.unlock(); audio.buy();
  toast(tr('shopBought')(loc(h.name)), 2200);
  refreshTitle(); refreshShop();
  const card = document.querySelector(`.shop-card[data-card="${id}"]`);
  if (card) { card.classList.add('just-bought'); setTimeout(() => card.classList.remove('just-bought'), 900); }
  if (owned.length >= SHOP_HEROES.length) toast(tr('shopAllOwned'), 2400);
}

function pickHeroFromShop(id) {
  const h = heroById(id); if (!isOwnedHero(h.id)) return;
  if (!titleSlots().includes(h.id)) pinSlot(h.id);
  const changed = save.hero !== h.id;
  save.hero = h.id; G.setHero(h); writeSave(save);
  audio.unlock(); audio.ui();
  if (mode === 'title') G.startAttract();
  toast(tr('shopSelected')(loc(h.name)), 1900);
  refreshTitle(); refreshShop();
  return changed;
}

function refreshTitle() {
  refreshHeroSelect();
  $('stageRow').innerHTML = STAGES.map((s) => `<button class="stage-btn ${s.id === selectedStage ? 'sel' : ''}" data-stage="${s.id}" style="position:relative"><b>${tr('stage')} ${s.id}</b><span class="mini-boss">${loc(s.boss)}</span><i>×${s.mult}</i>${save.cleared[s.id - 1] ? '<span class="clr">★</span>' : ''}</button>`).join('');
  $('titleCoins').textContent = fmt(save.coins);
  $('titleBest').textContent = fmt(save.best);
  $('titleCleared').textContent = save.cleared.filter(Boolean).length + '/3';
  if ($('titleDex')) $('titleDex').textContent = `${(save.juice && Array.isArray(save.juice.dex) ? save.juice.dex.length : 0)}/${JUICE_BOTTLES.length}`;
  applyI18n();
  refreshHapticUI();
  $('resTitle').classList.remove('lose');
  refitTitle();
}

function refreshUpgrade() {
  $('upCoins').textContent = fmt(save.coins);
  $('upgradeList').innerHTML = Object.entries(UPGRADES).map(([key, u]) => {
    const lv = save.upg[key] || 0; const max = lv >= u.max; const cost = max ? 0 : u.cost[lv]; const can = !max && save.coins >= cost;
    return `<div class="up-row"><div class="up-ico">${u.icon}</div><div class="up-info"><div class="up-name">${loc(u.name)} <span style="color:#FFE066">Lv ${lv}/${u.max}</span></div><div class="up-desc">${loc(u.desc)}</div><div class="up-pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div><button class="up-buy ${max ? 'max' : ''}" data-up="${key}" ${can ? '' : 'disabled'}><b>${max ? tr('max') : fmt(cost)}</b><span>${max ? '★' : 'COINS'}</span></button></div>`;
  }).join('');
}

function buyUpgrade(key) {
  const u = UPGRADES[key]; const lv = save.upg[key] || 0; if (!u || lv >= u.max) return;
  const cost = u.cost[lv]; if (save.coins < cost) return;
  save.coins -= cost; save.upg[key] = lv + 1; writeSave(save); audio.buy(); refreshUpgrade(); refreshTitle();
}

function openUpgrade(from) { upgradeReturn = from; showScreen('upgrade'); refreshUpgrade(); audio.ui(); }
function closeUpgrade() { audio.ui(); if (upgradeReturn === 'result') { showScreen('result'); refreshTitle(); refreshResultTexts(); } else { showScreen('title'); refreshTitle(); } }

function startRun(stageId) {
  audio.unlock(); audio.ui();
  selectedStage = stageId; save.bestStage = stageId;
  mode = 'play'; applyLayout('play');
  G.setHero(heroById(save.hero));
  G.startRun(stageId, layout);
  G.save = save;
  lastResult = null;
  refreshLivesUI();
  showScreen(null);
}

function toTitle() {
  persistNow();
  mode = 'title'; audio.setMusicMode('normal');
  G.setHero(heroById(save.hero));
  applyLayout('title'); G.startAttract(); refreshTitle(); showScreen('title');
  refitTitle();
}

function openPause() { if (mode !== 'play' || G.paused) return; G.pause(); showScreen('pause'); applyI18n(); audio.ui(); }
function resumeRun() { G.resume(); lastT = performance.now(); acc = 0; showScreen(null); audio.ui(); }

function refreshResultTexts() {
  if (!lastResult) return;
  const { win, gameOver, stageId, kills, wave, score, lives } = lastResult;
  const title = $('resTitle');
  title.textContent = win ? tr('victory') : (gameOver ? tr('gameOver') : tr('defeat'));
  title.classList.toggle('lose', !win);
  title.classList.toggle('gameover', !!gameOver);
  $('resKicker').textContent = `${tr('stage')} ${stageId} · ${win ? tr('stageClear') : tr('defeat')}`;
  const sub = $('resSub'); if (sub) sub.textContent = gameOver ? tr('gameOverSub') : '';
  const starsEl = $('resStars');
  if (starsEl) {
    starsEl.style.display = win ? '' : 'none';
    const hpK = G.coreHP / Math.max(1, G.coreMaxHP);
    const st = win ? (hpK >= 0.8 ? 3 : hpK >= 0.4 ? 2 : 1) : 0;
    starsEl.innerHTML = [0, 1, 2].map((i) => (i < st ? '<b>★</b>' : '★')).join('');
  }
  const ag = $('btnAgain'); const agt = ag && ag.querySelector('.btn-play-text');
  if (agt) agt.textContent = win ? tr('playAgain') : (gameOver ? tr('retry') : tr('playAgain'));
  $('resScore').textContent = fmt(score);
  $('resWave').textContent = `${wave}/${G.totalWaves}`;
  if ($('resKills')) $('resKills').textContent = fmt(kills);
  $('resBest').textContent = fmt(save.best);
  if ($('resLives')) $('resLives').textContent = `${lives}`;
  applyI18n();
}

function onResult(r) {
  mode = 'result'; G.mode = 'result'; G.paused = true;
  const win = !!r.win; const gameOver = !win && (!!r.gameOver || G.lives <= 0);
  const hpK = G.coreHP / G.coreMaxHP;
  const stars = win ? (hpK >= 0.8 ? 3 : hpK >= 0.4 ? 2 : 1) : 0;
  const earned = G.coins + (win ? G.stage.reward : 0);
  save.coins += earned; if (G.score > save.best) save.best = Math.floor(G.score); if (win) save.cleared[G.stageId - 1] = true;
  checkStickerUnlocks();
  G.persistJuice(); save.lastOnline = Date.now();
  writeSave(save);
  audio.fanfare(win); audio.setMusicMode('off');
  lastResult = { win, gameOver, stageId: G.stageId, kills: G.stats.kills, wave: Math.max(1, Math.min(G.wave + 1, G.totalWaves)), score: Math.floor(G.score), lives: G.lives };
  $('resCoins').textContent = '+' + fmt(earned);
  refreshResultTexts();
  showScreen('result');
}

// ---- language (5 languages: auto-detected at boot, manual choice saved)
function setLanguage(code) {
  if (!LANGS.includes(code)) return;
  save.lang = code; save.langManual = true; setLang(code); writeSave(save);
  applyI18n(); refreshTitle(); refreshSettingsUI();
  if (!$('upgrade').classList.contains('hidden')) refreshUpgrade();
  if (!$('shopModal').classList.contains('hidden')) refreshShop();
  if (!$('result').classList.contains('hidden')) refreshResultTexts();
  audio.ui();
}
function refreshSettingsUI() {
  const setSw = (id, on) => { const b = $(id); if (!b) return; b.textContent = on ? 'ON' : 'OFF'; b.classList.toggle('active', !!on); b.setAttribute('aria-checked', on ? 'true' : 'false'); };
  setSw('swSfx', save.sfx); setSw('swBgm', save.music); setSw('swVib', save.vibrate !== false);
  $('langGrid').innerHTML = LANGS.map((l) => `<button type="button" class="lang-chip${l === getLang() ? ' on' : ''}" data-lang="${l}" aria-pressed="${l === getLang()}">${LANG_NAMES[l]}</button>`).join('');
}
let settingsReturn = 'title'; // 'title' | 'pause' | 'play'
function openSettings(from) {
  settingsReturn = from || (mode === 'title' ? 'title' : 'play');
  if (settingsReturn === 'play' && mode === 'play' && !G.paused) G.pause();
  audio.unlock(); audio.ui();
  refreshSettingsUI(); applyI18n();
  showScreen('settings');
}
function closeSettings() {
  audio.ui();
  if (settingsReturn === 'play') {
    if (mode === 'play') { G.resume(); lastT = performance.now(); acc = 0; showScreen(null); }
    else { showScreen('result'); }
  } else if (settingsReturn === 'pause') { showScreen('pause'); applyI18n(); }
  else { showScreen('title'); }
}

// ---- v4.3 home (exit to the game portal) / reset / photo zone (Orb-standard top buttons)
// Native wrappers (Android WebView / Flutter shell) — use an exit bridge when one exists;
// web browsers fall through to PORTAL_URL (https://crzone-lab.github.io/).
function tryNativeExitBridge() {
  try {
    const ab = window.AndroidFruitRabbit;
    if (ab) {
      if (typeof ab.exitApp === 'function') { ab.exitApp(); return true; }
      if (typeof ab.exitGame === 'function') { ab.exitGame(); return true; }
      if (typeof ab.finish === 'function') { ab.finish(); return true; }
    }
    if (window.Android) {
      if (typeof window.Android.exit === 'function') { window.Android.exit(); return true; }
      if (typeof window.Android.exitApp === 'function') { window.Android.exitApp(); return true; }
      if (typeof window.Android.finish === 'function') { window.Android.finish(); return true; }
    }
    if (window.FlutterStressPop) { try { window.FlutterStressPop.postMessage(JSON.stringify({ action: 'goHome' })); } catch (e) { /* ignore */ } }
  } catch (e) { /* ignore */ }
  return false;
}
function persistBeforeExit() {
  // v4.3 — save FIRST (juice tanks · lastOnline · coins · upgrades · language/sound prefs)
  try { persistNow(); writeSave(save); } catch (e) { /* ignore */ }
}
function exitGameNow() {
  persistBeforeExit();
  if (tryNativeExitBridge()) return;
  try { window.location.replace(PORTAL_URL); } catch (e) { try { window.location.href = PORTAL_URL; } catch (e2) { /* ignore */ } }
}
function onHome() {
  audio.unlock(); audio.ui();
  if (mode === 'play') {
    // in-game: save first, pause, then show a short 5-language confirmation
    if (!G.paused) G.pause();
    persistBeforeExit();
    showScreen('confirmHome'); applyI18n();
    return;
  }
  // title / result: leave straight away to the game portal
  exitGameNow();
}
function confirmHomeOk() { audio.ui(); exitGameNow(); }
function confirmHomeCancel() { audio.ui(); if (mode === 'play') { resumeRun(); } else showScreen('title'); }

// in-game reset (↺): Wave 1 fresh start — score · wave · bugs · tanks · lives ×5 · overdrive all reset;
// saved coins, upgrades, stickers and the juice dex (dex/bottles) are kept.
function onReset() {
  audio.unlock(); audio.ui();
  const st = G.stageId || selectedStage || 1;
  lastResult = null;
  if (G.juice) { G.juice.citrus = 0; G.juice.berry = 0; G.juice.special = 0; G.juice.popup = null; G.juice.popupT = 0; G.juice.waves.length = 0; }
  if (save.juice) { save.juice.citrus = 0; save.juice.berry = 0; save.juice.special = 0; }
  startRun(st); // score 0 · wave 1 · bugs cleared · lives ×5 · overdrive off · particles cleared
  persistNow();
  toast(tr('resetToast')(st));
}

// title reset (↺): wipe saved progress (coins · upgrades · best · cleared · juice dex · stickers) with a confirmation;
// language / sound / vibration settings are kept.
function openResetConfirm() { audio.unlock(); audio.ui(); applyI18n(); showScreen('confirmReset'); }
function cancelResetConfirm() { audio.ui(); showScreen('title'); refreshTitle(); }
function resetAllProgress() {
  const fresh = structuredClone(DEFAULT_SAVE);
  fresh.lang = save.lang; fresh.langManual = !!save.langManual;
  fresh.sfx = save.sfx; fresh.music = save.music; fresh.vibrate = save.vibrate !== false;
  // v4.6 — hangar unlocks survive a save reset (coins/upgrades/scores are wiped, bought robots stay)
  fresh.owned = [...ownedIds()]; fresh.slots = [...titleSlots()]; fresh.hero = save.hero;
  fresh.lastOnline = Date.now();
  for (const k of Object.keys(save)) delete save[k];
  Object.assign(save, fresh);
  writeSave(save);
  G.save = save;
  G.setHero(heroById(save.hero));
  if (mode === 'title') G.startAttract();
  refreshTitle();
  refreshHapticUI();
}
function confirmResetOk() {
  audio.ui();
  resetAllProgress();
  showScreen('title');
  refreshTitle();
  toast(tr('resetSaveDone'));
}
function onTitleHome() { audio.unlock(); audio.ui(); exitGameNow(); }
// backdrop for the photo zone (current game screen → 720×1026, 1:1 stage format)
function buildPhotoBackdrop() {
  const outW = 720, outH = 1026;
  const cv = document.createElement('canvas'); cv.width = outW; cv.height = outH;
  const x = cv.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, outH); g.addColorStop(0, '#123A5C'); g.addColorStop(1, '#0B131E');
  x.fillStyle = g; x.fillRect(0, 0, outW, outH);
  try {
    const sw = canvas.width, sh = canvas.height;
    if (sw && sh) {
      // soft blurred cover fill for the side margins
      const scC = Math.max(outW / sw, outH / sh);
      x.save(); x.globalAlpha = 0.38;
      try { x.filter = 'blur(16px)'; } catch (e) { /* ignore */ }
      x.drawImage(canvas, (outW - sw * scC) / 2, (outH - sh * scC) / 2, sw * scC, sh * scC);
      x.restore();
      // full current game screen, contain-fit
      const sc = Math.min(outW / sw, outH / sh), dw = sw * sc, dh = sh * sc;
      x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 26;
      x.drawImage(canvas, (outW - dw) / 2, (outH - dh) / 2, dw, dh); x.restore();
    }
  } catch (e) { /* ignore */ }
  return cv.toDataURL('image/png');
}

let photoResume = false;
function openPhoto() {
  audio.unlock(); audio.ui();
  if (!photoZoneIsOpen()) {
    photoResume = (mode === 'play' && !G.paused);
    if (photoResume) G.pause();
    openPhotoZone({
      getBest: () => Math.max(Number(save.best) || 0, mode === 'play' ? Math.floor(G.score || 0) : 0),
      getBackdrop: buildPhotoBackdrop,
      sfx: {
        ui: () => audio.ui(), wrong: () => audio.hurt(), save: () => audio.coin(),
        shutter: () => { try { const au = new Audio('assets/audio/camera_shutter.mp3'); if (save.sfx) au.play().catch(() => {}); } catch (e) { /* ignore */ } },
      },
      vibrate: () => { if (save.vibrate !== false) haptics.buzz('ally'); },
      onClose: () => { if (photoResume && mode === 'play') { G.resume(); lastT = performance.now(); acc = 0; } photoResume = false; },
    });
  }
}
function closePhoto() { closePhotoZone(); }

// ---- sticker gift popup (score milestone → new fruit-robot sticker)
const giftQueue = [];
let giftTimer = null, giftVisible = false;
function queueStickerGift(idx) { giftQueue.push(idx); if (!giftVisible) showNextGift(); }
function showNextGift() {
  const idx = giftQueue.shift();
  if (idx == null) { giftVisible = false; return; }
  const st = PZ_STICKERS[idx]; if (!st) { showNextGift(); return; }
  giftVisible = true;
  $('giftImg').src = st.src;
  $('giftName').textContent = loc(st.hero.name);
  $('giftCount').textContent = tr('stickerGiftCount')(idx + 1, PZ_STICKERS.length);
  applyI18n();
  $('stickerGift').classList.remove('hidden');
  audio.unlock(); audio.gate('x2'); audio.coin();
  haptics.buzz('ally');
  clearTimeout(giftTimer);
  giftTimer = setTimeout(hideGift, 3800);
}
function hideGift() {
  clearTimeout(giftTimer);
  $('stickerGift').classList.add('hidden');
  giftVisible = false;
  if (giftQueue.length) setTimeout(showNextGift, 260);
}
function checkStickerUnlocks() {
  if (mode !== 'play' && mode !== 'result') return;
  const score = Math.floor(G.score || 0);
  const cur = Math.max(score, save.best || 0);
  const unlocked = unlockedCountForScore(cur);
  const seen = Math.min(PZ_STICKERS.length, Math.max(1, Number(save.stickerGifts) || 1));
  if (unlocked > seen) {
    if (score > save.best) save.best = score;
    for (let i = seen; i < unlocked; i++) {
      save.stickerGifts = i + 1;
      queueStickerGift(i);
    }
    writeSave(save);
  }
}

// ---- sfx / haptics toggles
function toggleSfx() { save.sfx = !save.sfx; audio.unlock(); audio.setEnabled(save.sfx); writeSave(save); audio.ui(); refreshSettingsUI(); }
function toggleBgm() { save.music = !save.music; audio.unlock(); audio.setMusic(save.music); writeSave(save); audio.ui(); refreshSettingsUI(); }
function refreshHapticUI() {
  const on = save.vibrate !== false;
  const b = $('btnHaptic');
  if (b) { b.textContent = on ? '📳 ON' : '📳 OFF'; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  app.classList.toggle('vib-on', on);
  app.classList.toggle('vib-off', !on);
}
function toggleHaptic() {
  save.vibrate = !(save.vibrate !== false);
  haptics.setEnabled(save.vibrate);
  writeSave(save); audio.unlock(); audio.ui();
  if (save.vibrate) haptics.buzz('gate'); // quick confirmation buzz when switching ON
  refreshHapticUI();
  if (!$('settings').classList.contains('hidden')) refreshSettingsUI();
}

// ---- bindings
$('heroCards').addEventListener('click', (e) => {
  const add = e.target.closest('[data-shop]'); if (add) { openShop(); return; }
  const b = e.target.closest('[data-hero]'); if (!b) return; selectHero(b.dataset.hero);
});
// v4.6 robot hangar modal
$('btnShopClose').addEventListener('click', closeShop);
$('shopList').addEventListener('click', (e) => {
  const buy = e.target.closest('[data-shop-buy]'); if (buy) { buyHero(buy.dataset.shopBuy); return; }
  const pick = e.target.closest('[data-shop-pick]'); if (pick) { pickHeroFromShop(pick.dataset.shopPick); }
});
$('shopModal').addEventListener('click', (e) => { if (e.target.id === 'shopModal') closeShop(); });
$('stageRow').addEventListener('click', (e) => { const b = e.target.closest('[data-stage]'); if (!b) return; selectedStage = +b.dataset.stage; audio.unlock(); audio.ui(); refreshTitle(); });
$('btnPlay').addEventListener('click', () => { audio.unlock(); startRun(selectedStage); });
$('btnUpgrade').addEventListener('click', () => openUpgrade('title'));
$('btnUpClose').addEventListener('click', closeUpgrade);
$('upgradeList').addEventListener('click', (e) => { const b = e.target.closest('[data-up]'); if (b) buyUpgrade(b.dataset.up); });
$('btnHaptic').addEventListener('click', toggleHaptic);
$('btnResume').addEventListener('click', resumeRun);
$('btnRestart').addEventListener('click', () => { G.resume(); startRun(G.stageId || selectedStage); });
$('btnPauseSettings').addEventListener('click', () => openSettings('pause'));
$('btnPauseTitle').addEventListener('click', () => { G.resume(); toTitle(); });
$('btnAgain').addEventListener('click', () => startRun(G.stageId || selectedStage));
$('btnResUpgrade').addEventListener('click', () => openUpgrade('result'));
$('btnResTitle').addEventListener('click', () => toTitle());
// Orb-standard top buttons
$('btnHome').addEventListener('click', onHome);
$('btnReset').addEventListener('click', onReset);
$('btnPhoto').addEventListener('click', openPhoto);
$('btnSettings').addEventListener('click', () => openSettings('play'));
// title tools (v4.3: language button removed — language lives in Settings; Home exits · Reset wipes saved data)
$('btnTitleHome').addEventListener('click', onTitleHome);
$('btnTitleReset').addEventListener('click', openResetConfirm);
$('btnTitlePhoto').addEventListener('click', openPhoto);
$('btnTitleSettings').addEventListener('click', () => openSettings('title'));
// settings modal
$('btnSettingsClose').addEventListener('click', closeSettings);
$('swSfx').addEventListener('click', toggleSfx);
$('swBgm').addEventListener('click', toggleBgm);
$('swVib').addEventListener('click', toggleHaptic);
$('langGrid').addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b) setLanguage(b.dataset.lang); });
// exit confirm (Home) · reset-save confirm (title ↺) · gift popup
$('btnHomeOk').addEventListener('click', confirmHomeOk);
$('btnHomeCancel').addEventListener('click', confirmHomeCancel);
$('btnResetOk').addEventListener('click', confirmResetOk);
$('btnResetCancel').addEventListener('click', cancelResetConfirm);
$('btnGiftOk').addEventListener('click', hideGift);
$('stickerGift').addEventListener('click', (e) => { if (e.target.id === 'stickerGift') hideGift(); });

canvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  if (mode === 'play' && !G.paused && layout) {
    const r = canvas.getBoundingClientRect();
    const lx = ((e.clientX - r.left) / Math.max(1, r.width)) * W;
    const ly = ((e.clientY - r.top) / Math.max(1, r.height)) * layout.H;
    // v4.0 bottom SWAP BAR tap → instantly switch robot / weapon affinity
    const geom = swapBarGeom(layout);
    if (ly >= geom.y0 - 10 && ly <= geom.y0 + geom.h + 10) {
      for (let i = 0; i < 4; i++) {
        const x0 = geom.xOf(i);
        if (lx >= x0 && lx <= x0 + geom.w) { G.swapSlot(i); input.down = false; input.hasX = false; return; }
      }
      input.down = false; input.hasX = false; return;
    }
    // v4.2 — the two juice tanks ARE the special buttons: tap a 100% tank → JUICE TSUNAMI!
    const tanks = layout.tanks || [];
    for (const tk of tanks) {
      const padX = 14, padTop = 16, padBot = 22;
      if (lx >= tk.cx - tk.w / 2 - padX && lx <= tk.cx + tk.w / 2 + padX && ly >= tk.top - padTop && ly <= tk.top + tk.h + padBot) {
        input.down = false; input.hasX = false;
        const key = tk.kind === 'berry' ? 'berry' : 'citrus';
        G.fireTsunami(key);
        return;
      }
    }
    // canvas HUD pause button (top-right square) tap hit-test
    const hy = layout.hud.top;
    if (lx > W - 112 && lx < W - 12 && ly > hy - 14 && ly < hy + 90) { input.down = false; input.hasX = false; openPause(); }
  }
});
window.addEventListener('keydown', (e) => {
  // v4.0: 1-4 swap robot · Q/E cycle
  if (mode === 'play' && !G.paused) {
    if (e.key >= '1' && e.key <= '4') { G.swapSlot(+e.key - 1); return; }
    if (e.key === 'q' || e.key === 'Q') { G.cycleSlot(-1); return; }
    if (e.key === 'e' || e.key === 'E') { G.cycleSlot(1); return; }
  }
  if (e.key !== 'Escape') return;
  if (!$('shopModal').classList.contains('hidden')) closeShop();
  else if (!$('settings').classList.contains('hidden')) closeSettings();
  else if (!$('confirmHome').classList.contains('hidden')) confirmHomeCancel();
  else if (!$('confirmReset').classList.contains('hidden')) cancelResetConfirm();
  else if (G.mode === 'play' && !G.paused) openPause();
  else if (G.mode === 'play' && G.paused) resumeRun();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) { persistNow(); if (G.mode === 'play' && !G.paused) openPause(); } });
window.addEventListener('pagehide', () => persistNow());
window.addEventListener('beforeunload', () => persistNow());
window.addEventListener('resize', () => { const m = G.mode === 'title' ? 'title' : 'play'; applyLayout(m); if (G.mode === 'play' || G.mode === 'result') { G.L = layout; } if (mode === 'title') { applyTitleDensity(); } if (photoZoneIsOpen()) { /* photo zone handles its own resize via ResizeObserver */ } });
window.addEventListener('blur', () => { if (G.mode === 'play' && !G.paused && !G.hooks.noAutoPause) openPause(); });

// ---------------------------------------------------------------------------
//  boot
// ---------------------------------------------------------------------------
async function boot() {
  save.hero = heroById(save.hero).id;
  titleSlots();
  G.setHero(save.hero);
  const offline = processOffline();        // v4.2 — offline auto-juicing coins + tank top-up (max 8h)
  await Promise.all([Art.loadHeroImages(), loadSprites()]);
  applyLayout('title');
  G.startAttract();
  refreshTitle();
  refreshHapticUI();
  showScreen('title');
  // v4.5 — the cards/detail above were empty during applyLayout(): measure the real title now (and again after web fonts settle)
  applyTitleDensity();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (mode === 'title') applyTitleDensity(); });
  if (offline && offline.coins > 0) showOfflineBanner(offline.coins);
  requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(frame); });
  // expose for debugging / automated verification
  window.__FRUROBO = {
    G, get layout() { return layout; }, startRun, toTitle, openPause, selectHero, heroById, HEROES, save: () => save, Art, audio, haptics, HAPTIC_PATTERNS, toggleHaptic,
    LANGS, setLanguage, getLang, openSettings, closeSettings, openPhoto, closePhoto, photoZoneIsOpen, PZ_STICKERS, unlockedCountForScore,
    swapBarGeom, swapSlot: (i) => G.swapSlot(i), refreshLivesUI,
    fireTsunami: (k) => G.fireTsunami(k), juice: () => G.juice, persistNow, JUICE_BOTTLES,
    // v4.3 — home exit · reset · auto language
    PORTAL_URL, onHome, onTitleHome, exitGameNow, resetAllProgress, openResetConfirm, confirmResetOk, cancelResetConfirm, onReset, detectLang,
    applyTitleDensity, refitTitle,
    // v4.6 robot hangar / shop
    openShop, closeShop, refreshShop, buyHero, pickHeroFromShop, ownedIds, titleSlots, isOwnedHero, SHOP_HEROES, FREE_HERO_IDS, HERO_MAP,
  };
}
boot();
