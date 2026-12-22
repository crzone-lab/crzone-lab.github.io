import { SoundFX } from './engine/SoundFX.js';
import { SaladEngine } from './engine/SaladEngine.js';
import { SaladBattleView } from './ui/BattleView.js';
import { SaladUI } from './ui/SaladUI.js?v=20261222pz';

window.addEventListener('DOMContentLoaded', () => {
  const sfx = new SoundFX();
  const engine = new SaladEngine(sfx);
  const canvas = document.getElementById('battle-canvas');
  const view = new SaladBattleView(canvas, engine);
  const ui = new SaladUI(engine, sfx);

  window.__SALAD_ENGINE__ = engine;
  ui.init();

  let acc = 0;
  let uiAcc = 0;
  let last = performance.now();

  function loop(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    acc += dt;
    uiAcc += dt;

    while (acc >= 0.033) {
      engine.update(0.033);
      acc -= 0.033;
    }
    if (uiAcc >= 0.2) {
      ui.syncLiveHud();
      uiAcc = 0;
    }
    view.render(dt);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);

  setInterval(() => engine.save(), 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) engine.save(); });
  window.addEventListener('beforeunload', () => engine.save());
});
