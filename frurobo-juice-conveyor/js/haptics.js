// ============================================================================
//  haptics.js — navigator.vibrate() haptics with graceful fallback
//  - Unsafe/unsupported environments (iOS Safari, desktop, embedded webviews)
//    are silently ignored: nothing here ever throws.
//  - Meaningful moments buzz (gates, elite kills, bosses, overdrive, core hits).
//  - v3.0: every weapon family has its own firing rhythm for the squad LEADER
//    (each pattern has a short cooldown so rapid fire stays a rhythm, never a
//    per-frame buzz). The in-game ON/OFF toggle is always respected.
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
  // ---- v4.0: robot collision explosion (strong) · robot swap · WEAK critical · +1 life
  collide:    [0, 130, 50, 220],     // bug crashed into the fruit robot → robot destroyed
  swap:       [14],                  // bottom swap bar robot switch
  weak:       [16],                  // WEAK! ×2.5 critical hit
  life:       [24, 30, 24],          // +1 ROBOT gate
  // ---- v4.2: juice tank hybrid
  tsunami:    [0, 70, 40, 110, 40, 160],   // JUICE TSUNAMI special fired from a full tank
  bottle:     [18, 30, 18],                // special juice bottle brewed & auto-sold
  // ---- v3.0 weapon fire / impact patterns (one per weapon family) ----
  fire_rapid:   [8],                 // machine gun — light tick (kiwi · support rapid)
  fire_burst:   [9, 25, 9],          // precision 2-shot (apple core burst)
  fire_plasma:  [18],                // plasma cannon — heavy thump (watermelon)
  fire_shotgun: [22],                // seed shotgun blast (papaya)
  fire_missile: [12],                // missile / cluster / void launch (orange · pomegranate · mangosteen)
  fire_laser:   [10, 12, 10],        // sharp ping (avocado prism · lemon acid beam)
  fire_flame:   [10, 18, 10],        // soft pulse (strawberry flame · dragonfruit · grapefruit spray)
  fire_thunder: [14, 10, 20],        // crackling rhythm (pineapple thunderbolt)
  fire_saw:     [15, 20, 15],        // whirring rhythm (starfruit sawblade)
  fire_jelly:   [12],                // freeze jelly pop (melon)
  fire_heart:   [8, 18, 12],         // bubble heart beat (peach)
  fire_sonic:   [26],                // sonic shockwave thump (pear)
  fire_vortex:  [14, 20, 18],        // vortex suck-in pulse (fig)
  fire_bolt:    [12],                // default plasma bolt
  blast_bloom:  [22, 18, 28],        // missile / cluster / void blast & seed split
};

// weapon id → pattern + per-pattern cooldown (ms).
// Lookup order: exact weapon id first (plasma / void / acidbeam / ruby / …),
// then the weapon `kind` (rapid / flame / laser / chain / saw / jelly / …).
export const WEAPON_HAPTICS = {
  // ---- by weapon id (kinds shared by several guns) ----
  plasma:     { fire: 'fire_plasma',  cd: 380 },
  void:       { fire: 'fire_missile', cd: 450, impact: 'blast_bloom', impactCd: 320 },
  ruby:       { fire: 'fire_missile', cd: 450, impact: 'blast_bloom', impactCd: 320 },
  coreburst:  { fire: 'fire_burst',   cd: 260 },
  acidbeam:   { fire: 'fire_laser',   cd: 400 },
  acidspray:  { fire: 'fire_flame',   cd: 340 },
  dragonfire: { fire: 'fire_flame',   cd: 340 },
  // ---- by weapon kind ----
  rapid:      { fire: 'fire_rapid',   cd: 220 },
  burst:      { fire: 'fire_burst',   cd: 260 },
  shotgun:    { fire: 'fire_shotgun', cd: 420 },
  missile:    { fire: 'fire_missile', cd: 450, impact: 'blast_bloom', impactCd: 320 },
  cluster:    { fire: 'fire_missile', cd: 450, impact: 'blast_bloom', impactCd: 320 },
  vortex:     { fire: 'fire_vortex',  cd: 450 },
  laser:      { fire: 'fire_laser',   cd: 400 },
  acid:       { fire: 'fire_flame',   cd: 340 },
  flame:      { fire: 'fire_flame',   cd: 340 },
  chain:      { fire: 'fire_thunder', cd: 360 },
  saw:        { fire: 'fire_saw',     cd: 360 },
  jelly:      { fire: 'fire_jelly',   cd: 380 },
  heart:      { fire: 'fire_heart',   cd: 330 },
  sonic:      { fire: 'fire_sonic',   cd: 440 },
  bolt:       { fire: 'fire_bolt',    cd: 320 },
};

/** resolve the haptic profile for a WEAPONS entry (id first, then kind) */
export function weaponHaptic(wd) {
  if (!wd) return null;
  return WEAPON_HAPTICS[wd.id] || WEAPON_HAPTICS[wd.kind] || null;
}

export class Haptics {
  constructor() {
    this.enabled = true;     // default ON — persisted in localStorage by the save
    this.history = [];       // recent buzzes {name, pattern, t} — handy for debugging/QA
    this._last = 0;
    this._lastBy = {};       // per-pattern cooldown timestamps (weapon fire rhythms)
  }
  get supported() {
    try { return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'; }
    catch (e) { return false; }
  }
  setEnabled(on) { this.enabled = !!on; if (!this.enabled) this.cancel(); }
  toggle() { this.setEnabled(!this.enabled); return this.enabled; }
  /** v4.3 — Chromium blocks navigator.vibrate until the first user tap (console.error noise in title attract); skip until then */
  _canVibrate() {
    try { const ua = navigator.userActivation; return !ua || ua.hasBeenActive !== false; } catch (e) { return true; }
  }
  cancel() {
    if (!this.supported || !this._canVibrate()) return;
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
    if (this.history.length > 120) this.history.shift();
    if (!this.supported || !this._canVibrate()) return false;
    try { return navigator.vibrate(pattern) !== false; } catch (e) { return false; }
  }
  /** rhythmic buzz: same pattern name is throttled to one call per gapMs (weapon fire) */
  buzzRhythm(name, gapMs) {
    const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const prev = this._lastBy[name] || 0;
    if (now - prev < gapMs) return false;
    const fired = this.buzz(name);
    if (fired) this._lastBy[name] = now;
    return fired;
  }
}

export const haptics = new Haptics();
export default haptics;
