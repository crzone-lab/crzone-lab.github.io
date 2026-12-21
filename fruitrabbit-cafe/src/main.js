import { SoundFX } from './engine/SoundFX.js';
import { NativeBridge } from './engine/NativeBridge.js?v=20261221-iap-guard';
import { GameEngine } from './engine/GameEngine.js?v=20261221-iap-guard';
import { GameUI } from './ui/GameUI.js?v=20261221-iap-guard';
import { assetRegistry } from './ui/AssetRegistry.js';

window.addEventListener('DOMContentLoaded', async () => {
  await assetRegistry.load();

  const sfx = new SoundFX();
  const bridge = new NativeBridge();
  const engine = new GameEngine(sfx, bridge);
  const ui = new GameUI(engine, sfx, bridge);

  // Expose for debugging/QA if needed
  window.__CAFE_ENGINE__ = engine;
  window.__CAFE_ASSETS__ = assetRegistry;

  // Fetch remote O2O feature flags in background (non-blocking)
  bridge.fetchRemoteFlags();

  // Unlock Web Audio & gentle BGM on first user pointer gesture
  const unlockAudio = () => {
    sfx.startBgmOnGesture();
    window.removeEventListener('pointerdown', unlockAudio);
  };
  window.addEventListener('pointerdown', unlockAudio, { passive: true });

  // Fixed 10Hz game loop
  let last = performance.now();
  setInterval(() => {
    const now = performance.now();
    const dt = Math.min(0.5, (now - last) / 1000);
    last = now;
    engine.tick(dt);
  }, 100);

  // Auto-save every 5 seconds & on exit
  setInterval(() => engine.save(), 5000);
  window.addEventListener('beforeunload', () => engine.save());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) engine.save();
  });

  ui.init();
});
