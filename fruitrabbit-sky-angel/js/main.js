// FruitRabbit: Sky Angel — bootstrap & main loop
import { SoundFX } from './core/sfx.js?v=20261212r';
import { Engine } from './core/Engine.js?v=20261212r';
import { View } from './core/View.js?v=20261212r';
import { UI } from './ui/UI.js?v=20261225orb';

function boot() {
  const sfx = new SoundFX();
  const engine = new Engine(sfx);
  const canvas = document.getElementById('field');
  const view = new View(canvas, engine);
  const ui = new UI(engine, view, sfx);

  window.__SKY_ENGINE__ = engine;
  window.__SKY_UI__ = ui;
  window.__SKY_VIEW__ = view;

  sfx.enabled = !!engine.save.settings.sfx;
  sfx.hapticsEnabled = !!engine.save.settings.haptics;
  ui.init();

  let last = performance.now();
  let frames = 0;
  let fpsT = 0;
  window.__SKY_FPS__ = 0;

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    frames++; fpsT += dt;
    if (fpsT >= 1) { window.__SKY_FPS__ = Math.round(frames / fpsT); frames = 0; fpsT = 0; }

    try {
      engine.update(dt);
      view.render(now);
    } catch (err) {
      if (window.__SKY_ERRORS__) window.__SKY_ERRORS__.push('loop: ' + String(err && err.message ? err.message : err));
    }

    try {
      const hud = document.getElementById('hud');
      if (hud && !hud.classList.contains('hidden')) {
        ui.syncAcc += dt;
        if (ui.syncAcc >= 0.1) { ui.syncAcc = 0; ui.syncHud(); }
      }
    } catch (err) {
      if (window.__SKY_ERRORS__) window.__SKY_ERRORS__.push('hud: ' + String(err && err.message ? err.message : err));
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
}

if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot);
else boot();
