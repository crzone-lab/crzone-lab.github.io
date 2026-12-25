// FruitRabbit: Orbit Survivor — bootstrap & game loop
import { FRUITS, C } from './data/fruits.js?v=1031';
import { Engine } from './core/Engine.js?v=1031';
import { FieldView } from './core/FieldView.js?v=1031';
import { SoundFX } from './core/SoundFX.js?v=1031';
import { UI } from './ui/UI.js?v=20261225orb';

window.__ORBIT_DATA__ = { FRUITS };

function boot() {
  const sfx = new SoundFX();
  const engine = new Engine(sfx);
  const canvas = document.getElementById('field');
  const view = new FieldView(canvas, engine);
  const ui = new UI(engine, view, sfx);

  window.__ORBIT_ENGINE__ = engine;
  window.__ORBIT_UI__ = ui;
  window.__ORBIT_VIEW__ = view;
  ui.init();

  let last = performance.now();
  let uiAcc = 0;
  let frames = 0;
  let fpsT = 0;
  window.__ORBIT_FPS__ = 0;

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    frames++; fpsT += dt;
    if (fpsT >= 1) { window.__ORBIT_FPS__ = Math.round(frames / fpsT); frames = 0; fpsT = 0; }

    try {
      engine.update(dt);
      view.render(now);
    } catch (err) {
      window.__ORBIT_ERRORS__.push('loop: ' + String(err && err.message ? err.message : err));
    }

    uiAcc += dt;
    if (uiAcc >= 0.16) {
      uiAcc = 0;
      try {
        const hud = document.getElementById('hud');
        if (hud && !hud.classList.contains('hidden')) ui.syncHud();
      } catch (err) {
        window.__ORBIT_ERRORS__.push('hud: ' + String(err && err.message ? err.message : err));
      }
    }
  }
  requestAnimationFrame(loop);

  setInterval(() => engine.persist(), 8000);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      engine.persist();
      if (engine.run && engine.run.phase === 'play') engine.setPaused(true);
    }
  });
  window.addEventListener('beforeunload', () => engine.persist());
  window.addEventListener('error', () => { /* captured in __ORBIT_ERRORS__ */ });

  // keyboard controls (desktop play): ←/→ spin · ↑/↓ squeeze · Space vortex
  window.addEventListener('keydown', (ev) => {
    const r = engine.run;
    if (!r) return;
    if (ev.key === 'ArrowRight') r.omegaTarget = Math.min(C.omegaMax, r.omegaTarget + 0.7);
    else if (ev.key === 'ArrowLeft') r.omegaTarget = Math.max(C.omegaMin, r.omegaTarget - 0.7);
    else if (ev.key === 'ArrowUp') r.sTarget = Math.max(C.squeeze.min, r.sTarget - 0.05);
    else if (ev.key === 'ArrowDown') r.sTarget = Math.min(C.squeeze.max, r.sTarget + 0.05);
    else if (ev.key === ' ') { engine.useVortex(); ev.preventDefault(); }
  });
}

if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot);
else boot();
