import { SoundFX } from './core/SoundFX.js';
import { JellyEngine } from './core/Engine.js';
import { TableView } from './ui/TableView.js';
import { JellyUI } from './ui/JellyUI.js?v=20261222pz';

window.addEventListener('DOMContentLoaded', () => {
  const sfx = new SoundFX();
  const engine = new JellyEngine(sfx);
  const canvas = document.getElementById('table-canvas');
  const view = new TableView(canvas, engine);
  const ui = new JellyUI(engine, view, sfx);

  window.__JELLY_ENGINE__ = engine;
  ui.init();

  let last = performance.now();
  let uiAcc = 0;

  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    engine.update(dt);
    view.render(dt);

    uiAcc += dt;
    if (uiAcc >= 0.2) {
      if (!document.getElementById('play-screen')?.classList.contains('hidden')) {
        ui.syncPlayHud();
      }
      uiAcc = 0;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  setInterval(() => engine.persist(), 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) engine.persist(); });
  window.addEventListener('beforeunload', () => engine.persist());
});
