// Native Android/iOS Bridge for AdMob, Google Play Billing 8.0, and Remote Feature Flags
// Web preview: rewarded ads keep a local fallback grant so the browser play loop works,
// but IAP is NEVER simulated — without a native billing bridge a purchase reports
// "unavailable" (so the UI can show "Coming soon") and nothing is granted.

const REMOTE_CONFIG_URL = 'https://crzone-lab.github.io/version.json';

// Native full-screen ads (video / playable) can run 15~30s. These guards only kick in
// when the native callback never arrives, so the game never waits on it forever.
const AD_EMERGENCY_TIMEOUT_MS = 45000;
// Settle shortly after the native ad activity hands control back to the WebView.
const AD_RETURN_DELAY_MS = 800;

export const REWARDED_DAILY_CAPS = {
  offline_2x: 3,
  fever: 6,
  income: 6,
  gems: 5,
  shards: 5,
};

export class NativeBridge {
  constructor() {
    this.remoteFlags = { o2o: false };
    this.lastInterstitialAt = 0;
    this._rewardGuard = null;
    this._interstitialGuard = null;
    this._pendingIapCb = null;

    // Global callbacks invoked by Android WebView / iOS WKWebView native layers
    window.__onCafeAdRewarded = (placement, granted) => {
      this._finishRewardedAd(!!granted, placement);
    };
    window.__onCafePurchaseResult = (skuId, success) => {
      if (this._pendingIapCb) {
        const cb = this._pendingIapCb;
        this._pendingIapCb = null;
        cb(!!success, skuId);
      }
    };
  }

  async fetchRemoteFlags() {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 3000);
      const res = await fetch(REMOTE_CONFIG_URL, { signal: controller.signal });
      clearTimeout(t);
      if (res.ok) {
        const data = await res.json();
        if (data && data.features_flags) {
          this.remoteFlags = { ...this.remoteFlags, ...data.features_flags };
        }
      }
    } catch {
      // Offline or sandboxed environment: keep safe defaults (o2o: false)
    }
    return this.remoteFlags;
  }

  isNativeAndroid() {
    return !!(window.AndroidCafeAds || window.AndroidCafeBilling);
  }

  isNativeIOS() {
    return !!(window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.cafeBridge);
  }

  // --- Rewarded Ads (with missed-callback safety) ---
  showRewardedAd(placement, onComplete) {
    if (window.AndroidCafeAds && typeof window.AndroidCafeAds.showRewarded === 'function') {
      this._armRewardedGuard(placement, onComplete);
      window.AndroidCafeAds.showRewarded(placement);
      return;
    }
    if (this.isNativeIOS()) {
      this._armRewardedGuard(placement, onComplete);
      window.webkit.messageHandlers.cafeBridge.postMessage({ action: 'showRewarded', placement });
      return;
    }
    // Web preview fallback: grant immediately (keeps the existing browser play flow)
    setTimeout(() => {
      if (typeof onComplete === 'function') onComplete(true, placement);
    }, 120);
  }

  _armRewardedGuard(placement, onComplete) {
    // A previous ad that never got its callback must not inherit this call's result.
    if (this._rewardGuard) this._finishRewardedAd(false, this._rewardGuard.placement);

    const guard = {
      placement,
      onComplete: typeof onComplete === 'function' ? onComplete : () => {},
      adAppeared: false,
      emergencyTimer: null,
      returnTimer: null,
      cleanup: null,
    };
    const finishNoReward = () => this._finishRewardedAd(false, placement);

    // Safety net for a missed native callback: once the ad activity actually covered the
    // WebView (blur / hidden), finish shortly after it returns (focus / visible).
    // Without a reward confirmation from native we complete as "not granted", so an
    // early-closed or failed ad can never hand out a free reward.
    const scheduleReturnFinish = () => {
      if (this._rewardGuard !== guard || guard.returnTimer !== null) return;
      guard.returnTimer = setTimeout(finishNoReward, AD_RETURN_DELAY_MS);
    };
    const onBlur = () => {
      guard.adAppeared = true;
    };
    const onFocus = () => {
      if (guard.adAppeared) scheduleReturnFinish();
    };
    const onVisibilityChange = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        guard.adAppeared = true;
        return;
      }
      if (guard.adAppeared) scheduleReturnFinish();
    };

    guard.cleanup = () => {
      if (guard.emergencyTimer !== null) clearTimeout(guard.emergencyTimer);
      if (guard.returnTimer !== null) clearTimeout(guard.returnTimer);
      guard.emergencyTimer = null;
      guard.returnTimer = null;
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };

    if (document.hidden) guard.adAppeared = true;
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    // Worst case where the ad never opens / never calls back: stop waiting, no reward.
    guard.emergencyTimer = setTimeout(finishNoReward, AD_EMERGENCY_TIMEOUT_MS);
    this._rewardGuard = guard;
  }

  _finishRewardedAd(granted, placement) {
    const guard = this._rewardGuard;
    if (!guard) return;
    this._rewardGuard = null;
    guard.cleanup();
    guard.onComplete(!!granted, placement || guard.placement);
  }

  // Dev Spec + Retention Rule:
  // - Never on tab switch! Only on natural milestones (branch unlock / prestige)
  // - 5-min grace period after first launch, min 3-min interval, max 6/day, respects noAds
  maybeShowInterstitial(placement, state) {
    if (state.noAds) return false;
    const now = Date.now();
    if (now - (state.firstLaunchAt || now) < 5 * 60 * 1000) return false;
    if (now - this.lastInterstitialAt < 3 * 60 * 1000) return false;
    if ((state.dailyAds?.interstitial || 0) >= 6) return false;

    this.lastInterstitialAt = now;
    if (state.dailyAds) state.dailyAds.interstitial = (state.dailyAds.interstitial || 0) + 1;

    if (window.AndroidCafeAds && typeof window.AndroidCafeAds.showInterstitial === 'function') {
      this._armInterstitialGuard(placement);
      window.AndroidCafeAds.showInterstitial(placement);
      return true;
    }
    if (this.isNativeIOS()) {
      this._armInterstitialGuard(placement);
      window.webkit.messageHandlers.cafeBridge.postMessage({ action: 'showInterstitial', placement });
      return true;
    }
    return false;
  }

  _armInterstitialGuard(placement) {
    this._clearInterstitialGuard();
    const guard = {
      placement,
      adAppeared: false,
      emergencyTimer: null,
      returnTimer: null,
      cleanup: null,
    };
    const finish = () => this._finishInterstitial(guard);
    const scheduleReturnFinish = () => {
      if (this._interstitialGuard !== guard || guard.returnTimer !== null) return;
      guard.returnTimer = setTimeout(finish, AD_RETURN_DELAY_MS);
    };
    const onBlur = () => {
      guard.adAppeared = true;
    };
    const onFocus = () => {
      if (guard.adAppeared) scheduleReturnFinish();
    };
    const onVisibilityChange = () => {
      if (document.hidden || document.visibilityState === 'hidden') {
        guard.adAppeared = true;
        return;
      }
      if (guard.adAppeared) scheduleReturnFinish();
    };

    guard.cleanup = () => {
      if (guard.emergencyTimer !== null) clearTimeout(guard.emergencyTimer);
      if (guard.returnTimer !== null) clearTimeout(guard.returnTimer);
      guard.emergencyTimer = null;
      guard.returnTimer = null;
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };

    if (document.hidden) guard.adAppeared = true;
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibilityChange);
    guard.emergencyTimer = setTimeout(finish, AD_EMERGENCY_TIMEOUT_MS);
    this._interstitialGuard = guard;
  }

  _finishInterstitial(guard) {
    if (this._interstitialGuard !== guard) return;
    this._interstitialGuard = null;
    guard.cleanup();
  }

  _clearInterstitialGuard() {
    if (this._interstitialGuard) this._finishInterstitial(this._interstitialGuard);
  }

  // --- In-App Purchases ---
  purchaseIAP(skuId, onComplete) {
    const done = typeof onComplete === 'function' ? onComplete : () => {};
    if (window.AndroidCafeBilling && typeof window.AndroidCafeBilling.purchase === 'function') {
      this._pendingIapCb = done;
      window.AndroidCafeBilling.purchase(skuId);
      return true;
    }
    if (this.isNativeIOS()) {
      this._pendingIapCb = done;
      window.webkit.messageHandlers.cafeBridge.postMessage({ action: 'purchaseIAP', skuId });
      return true;
    }
    // No native billing bridge (web preview or billing-less app build): never simulate a
    // successful purchase. Report "unavailable" so the UI shows a "Coming soon" notice
    // and no paid item is handed out for free.
    setTimeout(() => done(false, skuId, 'unavailable'), 0);
    return false;
  }
}
