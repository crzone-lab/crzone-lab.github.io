// FruitRabbit: Terra Farm — 부트스트랩 & 게임 루프
import { Game } from './core/game.js?v=1.2.4';
import { View, preloadAssets } from './core/view.js?v=1.2.4';
import { SoundFX } from './core/sfx.js?v=1.2.4';
import { UI } from './ui/ui.js?v=20261225orb';
import { PhotoZone } from './ui/PhotoZone.js?v=20261222pz';

function boot() {
  preloadAssets();
  const sfx = new SoundFX();
  const game = new Game(sfx);
  const canvas = document.getElementById('field');
  const view = new View(canvas, game);
  const ui = new UI(game, view, sfx, null);
  const photo = new PhotoZone(game, sfx, ui);
  ui.photo = photo;
  sfx.enabled = !!game.save.settings.sfx;
  sfx.hapticsEnabled = !!game.save.settings.haptics;

  window.__TERRA__ = { game, view, ui, sfx, photo };

  ui.init();

  let last = performance.now();
  let frames = 0, fpsT = 0;
  window.__TERRA_FPS__ = 0;

  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    frames++; fpsT += dt;
    if (fpsT >= 1) { window.__TERRA_FPS__ = Math.round(frames / fpsT); frames = 0; fpsT = 0; }
    try {
      if (game.stage && !game.paused) game.stage.update(dt);
      view.render(now);
    } catch (err) {
      window.__TERRA_ERRORS__.push('loop: ' + String((err && err.message) || err));
    }
  }
  requestAnimationFrame(loop);

  setInterval(() => {
    if (game.stage && !game.paused) ui.syncHud();
  }, 120);

  setInterval(() => game.persist(), 8000);
  window.addEventListener('beforeunload', () => game.persist());
}

if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', boot);
else boot();
