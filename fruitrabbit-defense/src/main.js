import { SoundFX } from './engine/SoundFX.js?v=20261225gacha';
import { DefenseEngine } from './engine/DefenseEngine.js?v=20261225gacha';
import { BattleView } from './ui/BattleView.js?v=20261225gacha';
import { DefenseUI } from './ui/DefenseUI.js?v=20261225gacha';

window.addEventListener('DOMContentLoaded', () => {
  const sfx = new SoundFX();
  const engine = new DefenseEngine(sfx);
  const canvas = document.getElementById('battle-canvas');
  const view = new BattleView(canvas, engine);
  const ui = new DefenseUI(engine, sfx);

  window.__DEFENSE_ENGINE__ = engine;
  ui.init();

  // Spec 11.3: 30Hz combat update, 4Hz HUD sync, 60fps Canvas render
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
    if (uiAcc >= 0.25) {
      ui.syncHud();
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
