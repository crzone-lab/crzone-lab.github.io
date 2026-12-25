// ============================================================================
//  main.js — bootstrap, render pipeline, DOM UI, state machine
// ============================================================================
import { W, LANES, HEROES, SQUAD_ROSTER, heroById, WEAPONS, WEAPON_LIST, STAGES, UPGRADES, OD, GENERALS } from './config.js';
import { AudioSys, Input, Particles, loadSave, writeSave, setLang, getLang, t as tr, loc, computeLayout, clamp, rand, fmt } from './engine.js';
import { haptics, HAPTIC_PATTERNS } from './haptics.js';
import { Game } from './entities.js';
import * as Art from './art.js';
import { drawBug } from './art_bugs.js';
import { drawGeneral } from './art_generals.js';
import { loadSprites } from './art_sprites.js';
import * as FX from './art_fx.js';

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const ctx = canvas.getContext('2d', { alpha: false });
const app = $('app');

let save = loadSave(); setLang(save.lang);
haptics.setEnabled(save.vibrate !== false);
const audio = new AudioSys(); audio.setEnabled(save.sfx); audio.setMusic(save.music);
const P = new Particles();
let selectedStage = 1;
let layout = null;
let mode = 'title'; // title | play | result
let returnTo = 'title';
let upgradeReturn = 'title';

const G = new Game(audio, P, save, { input: null, onResult: onResult });
const input = new Input(canvas, () => layout);
G.hooks.input = input;
input.onGesture = () => audio.unlock();
G.save = save;

// ---------------------------------------------------------------------------
//  layout / canvas sizing / background
// ---------------------------------------------------------------------------
function applyLayout(newMode) {
  const vw = window.innerWidth || 390, vh = window.innerHeight || 844;
  const H = Math.round(clamp(W * vh / vw, 1920, 2600));
  layout = computeLayout(H, newMode === 'title' ? 'title' : 'play');
  canvas.width = W; canvas.height = H; // logical resolution; CSS scales it to device pixels
  const scale = Math.min(vw / W, vh / H);
  const cw = Math.round(W * scale), ch = Math.round(H * scale);
  app.style.width = cw + 'px'; app.style.height = ch + 'px';
  app.style.left = Math.round((vw - cw) / 2) + 'px'; app.style.top = Math.round((vh - ch) / 2) + 'px';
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

  // squad heroes
  Art.drawSquad(ctx, G, L, t);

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
      ctx.lineWidth = 18; ctx.strokeStyle = '#0A1622'; ctx.strokeText(`WAVE ${G.wave + 1} / ${G.totalWaves}`, W / 2, yy);
      ctx.fillStyle = '#FFFFFF'; ctx.fillText(`WAVE ${G.wave + 1} / ${G.totalWaves}`, W / 2, yy);
      ctx.textBaseline = 'alphabetic';
      ctx.restore();
    }
    Art.drawSlots(ctx, L, G, t);
    Art.drawHUD(ctx, L, G, t);
    Art.drawOverdriveOverlay(ctx, L, G, t);
  }
  Art.drawFlash(ctx, L, G.flash, G.flashColor);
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
function frame(now) {
  requestAnimationFrame(frame);
  let dt = (now - lastT) / 1000; lastT = now; if (dt > 0.25) dt = 0.25; if (dt < 0) dt = 0;
  if (!G.paused) { acc += dt; let steps = 0; while (acc >= STEP && steps < 5) { G.update(STEP); acc -= STEP; steps++; } if (steps >= 5) acc = 0; }
  render();
}

// ---------------------------------------------------------------------------
//  DOM UI
// ---------------------------------------------------------------------------
const screens = { title: $('title'), upgrade: $('upgrade'), pause: $('pause'), result: $('result') };
function showScreen(name) {
  for (const k in screens) screens[k].classList.toggle('hidden', k !== name);
  app.classList.toggle('in-play', name == null); // HUD vibration toggle only on the live HUD
}

function applyI18n() { document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = tr(el.dataset.i18n); }); }

// ---- HERO SELECT (title card selector + stat / weapon / passive sheet)
function refreshHeroSelect() {
  const cur = heroById(save.hero);
  $('heroCards').innerHTML = SQUAD_ROSTER.map((h) => `
    <button class="hero-card ${h.id === cur.id ? 'sel' : ''}" data-hero="${h.id}" style="--hc:${h.color};--ha:${h.accent}">
      <span class="hc-ring"><img src="${h.img}" alt="${h.id}"></span>
      <b>${loc(h.name)}</b>
      <i>${loc(h.role)}</i>
    </button>`).join('');
  const st = cur.stats;
  const chips = [
    `<span class="hstat hp">♥ ${st.coreHP}</span>`,
    `<span class="hstat">SPD ${Math.round(st.speed * 100)}%</span>`,
    `<span class="hstat">ATK ${Math.round(st.atk * 100)}%</span>`,
    `<span class="hstat">COIN ${Math.round(st.coins * 100)}%</span>`,
  ];
  if (st.waveHeal) chips.push(`<span class="hstat">WAVE +${st.waveHeal}HP</span>`);
  const det = $('heroDetail');
  det.style.setProperty('--hc', cur.color);
  det.innerHTML = `
    <div class="hd-row hd-top"><span class="hd-role">${loc(cur.role)}</span><span class="hd-weapon"><b>${tr('startWeapon')}</b> ${loc(cur.weaponLabel)}</span></div>
    <div class="hd-row hd-stats">${chips.join('')}</div>
    <div class="hd-row hd-perk"><b>${tr('passive')}</b><span>${loc(cur.perk)}</span></div>`;
  $('heroCount').textContent = `${SQUAD_ROSTER.indexOf(cur) + 1}/${SQUAD_ROSTER.length}`;
}

function selectHero(id) {
  const h = heroById(id);
  if (h.id === save.hero) return;
  save.hero = h.id; G.setHero(h); writeSave(save); audio.unlock(); audio.ui();
  if (mode === 'title') G.startAttract();
  refreshTitle();
}

function refreshTitle() {
  refreshHeroSelect();
  $('stageRow').innerHTML = STAGES.map((s) => `<button class="stage-btn ${s.id === selectedStage ? 'sel' : ''}" data-stage="${s.id}" style="position:relative"><b>STAGE ${s.id}</b><span class="mini-boss">${loc(s.boss)}</span><i>×${s.mult}</i>${save.cleared[s.id - 1] ? '<span class="clr">★</span>' : ''}</button>`).join('');
  $('titleCoins').textContent = fmt(save.coins);
  $('titleBest').textContent = fmt(save.best);
  $('titleCleared').textContent = save.cleared.filter(Boolean).length + '/3';
  $('btnLang').textContent = getLang().toUpperCase();
  $('btnLangPause').textContent = getLang().toUpperCase();
  $('btnSfxTitle').textContent = save.sfx ? '♪' : '✕';
  $('btnSfxPause').textContent = save.sfx ? '♪' : '✕';
  applyI18n();
  document.documentElement.lang = getLang();
  $('resTitle').classList.remove('lose');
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
function closeUpgrade() { audio.ui(); if (upgradeReturn === 'result') { showScreen('result'); refreshTitle(); } else { showScreen('title'); refreshTitle(); } }

function startRun(stageId) {
  audio.unlock(); audio.ui();
  selectedStage = stageId; save.bestStage = stageId;
  mode = 'play'; applyLayout('play');
  G.setHero(heroById(save.hero));
  G.startRun(stageId, layout);
  G.save = save;
  showScreen(null);
}

function toTitle() {
  mode = 'title'; audio.setMusicMode('normal');
  G.setHero(heroById(save.hero));
  applyLayout('title'); G.startAttract(); refreshTitle(); showScreen('title');
}

function openPause() { if (mode !== 'play' || G.paused) return; G.pause(); showScreen('pause'); applyI18n(); $('btnLangPause').textContent = getLang().toUpperCase(); $('btnSfxPause').textContent = save.sfx ? '♪' : '✕'; audio.ui(); }
function resumeRun() { G.resume(); lastT = performance.now(); acc = 0; showScreen(null); audio.ui(); }

function onResult(r) {
  mode = 'result'; G.mode = 'result'; G.paused = true;
  const win = r.win; const hpK = G.coreHP / G.coreMaxHP;
  const stars = win ? (hpK >= 0.8 ? 3 : hpK >= 0.4 ? 2 : 1) : 0;
  const earned = G.coins + (win ? G.stage.reward : 0);
  save.coins += earned; if (G.score > save.best) save.best = G.score; if (win) save.cleared[G.stageId - 1] = true; writeSave(save);
  audio.fanfare(win); audio.setMusicMode('off');
  $('resKicker').textContent = `STAGE ${G.stageId} · ${win ? tr('stageClear') : tr('stageFail')}`;
  const rt = $('resTitle'); rt.textContent = win ? tr('victory') : tr('defeat'); rt.classList.toggle('lose', !win);
  $('resStars').innerHTML = [0, 1, 2].map((i) => (i < stars ? '<b>★</b>' : '★')).join('');
  $('resScore').textContent = fmt(G.score);
  $('resWave').textContent = `${Math.min(G.wave + 1, G.totalWaves)}/${G.totalWaves}`;
  $('resBest').textContent = fmt(save.best);
  $('resCoins').textContent = '+' + fmt(earned);
  applyI18n();
  showScreen('result');
}

function toggleLang() {
  save.lang = getLang() === 'ko' ? 'en' : 'ko'; setLang(save.lang); writeSave(save); audio.ui();
  refreshTitle();
  if (G.mode === 'play' && !G.paused) { /* in-game HUD uses EN labels */ }
  if (!$('upgrade').classList.contains('hidden')) refreshUpgrade();
  if (!$('result').classList.contains('hidden')) { $('resKicker').textContent = `STAGE ${G.stageId} · ${$('resTitle').classList.contains('lose') ? tr('stageFail') : tr('stageClear')}`; $('resTitle').textContent = $('resTitle').classList.contains('lose') ? tr('defeat') : tr('victory'); }
}
function toggleSfx() { save.sfx = !save.sfx; audio.unlock(); audio.setEnabled(save.sfx); writeSave(save); audio.ui(); refreshTitle(); }

// ---- haptics (vibration) toggle — persisted in localStorage, default ON
function refreshHapticUI() {
  const on = save.vibrate !== false;
  const b = $('btnHaptic');
  if (b) { b.textContent = on ? '📳 ON' : '📳 OFF'; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  const p = $('btnHapticPause');
  if (p) { p.textContent = on ? '📳 ON' : '📳 OFF'; p.classList.toggle('off', !on); p.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  app.classList.toggle('vib-on', on);
  app.classList.toggle('vib-off', !on);
}
function toggleHaptic() {
  save.vibrate = !(save.vibrate !== false);
  haptics.setEnabled(save.vibrate);
  writeSave(save); audio.unlock(); audio.ui();
  if (save.vibrate) haptics.buzz('gate'); // quick confirmation buzz when switching ON
  refreshHapticUI();
}

// ---- bindings
$('heroCards').addEventListener('click', (e) => { const b = e.target.closest('[data-hero]'); if (!b) return; selectHero(b.dataset.hero); });
$('stageRow').addEventListener('click', (e) => { const b = e.target.closest('[data-stage]'); if (!b) return; selectedStage = +b.dataset.stage; audio.unlock(); audio.ui(); refreshTitle(); });
$('btnPlay').addEventListener('click', () => { audio.unlock(); startRun(selectedStage); });
$('btnUpgrade').addEventListener('click', () => openUpgrade('title'));
$('btnUpClose').addEventListener('click', closeUpgrade);
$('upgradeList').addEventListener('click', (e) => { const b = e.target.closest('[data-up]'); if (b) buyUpgrade(b.dataset.up); });
$('btnLang').addEventListener('click', toggleLang); $('btnLangPause').addEventListener('click', toggleLang);
$('btnSfxTitle').addEventListener('click', toggleSfx); $('btnSfxPause').addEventListener('click', toggleSfx);
$('btnHaptic').addEventListener('click', toggleHaptic); $('btnHapticPause').addEventListener('click', toggleHaptic);
$('btnResume').addEventListener('click', resumeRun);
$('btnRestart').addEventListener('click', () => { G.resume(); startRun(G.stageId || selectedStage); });
$('btnPauseTitle').addEventListener('click', () => { G.resume(); toTitle(); });
$('btnAgain').addEventListener('click', () => startRun(G.stageId || selectedStage));
$('btnResUpgrade').addEventListener('click', () => openUpgrade('result'));
$('btnResTitle').addEventListener('click', () => toTitle());
canvas.addEventListener('pointerdown', (e) => {
  audio.unlock();
  // canvas HUD pause button (top-right square) tap hit-test
  if (mode === 'play' && !G.paused && layout) {
    const r = canvas.getBoundingClientRect();
    const lx = ((e.clientX - r.left) / Math.max(1, r.width)) * W;
    const ly = ((e.clientY - r.top) / Math.max(1, r.height)) * layout.H;
    if (lx > W - 112 && lx < W - 12 && ly > 24 && ly < 124) { input.down = false; input.hasX = false; openPause(); }
  }
});
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (G.mode === 'play' && !G.paused) openPause(); else if (G.mode === 'play' && G.paused) resumeRun(); } });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.mode === 'play' && !G.paused) openPause(); });
window.addEventListener('resize', () => { const m = G.mode === 'title' ? 'title' : 'play'; const cur = layout; applyLayout(m); if (G.mode === 'play' || G.mode === 'result') { G.L = layout; } });
window.addEventListener('blur', () => { if (G.mode === 'play' && !G.paused && !G.hooks.noAutoPause) openPause(); });

// ---------------------------------------------------------------------------
//  boot
// ---------------------------------------------------------------------------
async function boot() {
  save.hero = heroById(save.hero).id;
  G.setHero(save.hero);
  await Promise.all([Art.loadHeroImages(), loadSprites()]);
  applyLayout('title');
  G.startAttract();
  refreshTitle();
  refreshHapticUI();
  showScreen('title');
  requestAnimationFrame((t) => { lastT = t; requestAnimationFrame(frame); });
  // expose for debugging / automated verification
  window.__FRUROBO = { G, get layout() { return layout; }, startRun, toTitle, openPause, selectHero, heroById, HEROES, save: () => save, Art, audio, haptics, HAPTIC_PATTERNS, toggleHaptic };
}
boot();
