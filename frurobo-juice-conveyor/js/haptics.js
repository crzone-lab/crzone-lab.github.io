// ============================================================================
//  haptics.js — navigator.vibrate() haptics with graceful fallback
//  - Unsafe/unsupported environments (iOS Safari, desktop, embedded webviews)
//    are silently ignored: nothing here ever throws.
//  - Only meaningful moments buzz. Ordinary rapid fire NEVER vibrates
//    (prevents finger fatigue).
// ============================================================================

export const HAPTIC_PATTERNS = {
  ally:       [25, 30, 25],          // different fruit robot joins the squad (+ALLY gate)
  evolve:     [25, 30, 25],          // weapon evolve / POWER UP gate
  gate:       [20],                  // gate pass (WEAPON / MISSILE pickups)
  elite:      [30],                  // elite bug defeated
  bossSpawn:  [60, 40, 80],          // general boss appears
  bossPhase:  [80, 40, 120],         // general enters phase 2
  bossDefeat: [80, 40, 120],         // general defeated
  od:         [40, 30, 40, 30, 70],  // IDLE OVERDRIVE triggered
  coreHit:    [45],                  // juice core damaged
  trap:       [45],                  // trap gate hit
};

export class Haptics {
  constructor() {
    this.enabled = true;     // default ON — persisted in localStorage by the save
    this.history = [];       // recent buzzes {name, pattern, t} — handy for debugging/QA
    this._last = 0;
  }
  get supported() {
    try { return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'; }
    catch (e) { return false; }
  }
  setEnabled(on) { this.enabled = !!on; if (!this.enabled) this.cancel(); }
  toggle() { this.setEnabled(!this.enabled); return this.enabled; }
  cancel() {
    if (!this.supported) return;
    try { navigator.vibrate(0); } catch (e) { /* ignore */ }
  }
  /**
   * buzz('ally')  → buzz with a named pattern from HAPTIC_PATTERNS
   * buzz([20])    → buzz with a custom pattern
   * Returns true only when the vibration call actually fired.
   */
  buzz(name, opts = {}) {
    const pattern = Array.isArray(name) ? name : HAPTIC_PATTERNS[name];
    if (!pattern || !pattern.length) return false;
    if (!this.enabled) return false;
    const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    if (opts.minGap != null && now - this._last < opts.minGap) return false;
    this._last = now;
    this.history.push({ name: Array.isArray(name) ? 'custom' : name, pattern: pattern.slice(), t: Math.round(now) });
    if (this.history.length > 80) this.history.shift();
    if (!this.supported) return false;
    try { return navigator.vibrate(pattern) !== false; } catch (e) { return false; }
  }
}

export const haptics = new Haptics();
export default haptics;
