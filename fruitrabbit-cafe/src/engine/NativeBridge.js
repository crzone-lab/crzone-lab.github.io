// Native Android/iOS Bridge for AdMob, Google Play Billing 8.0, and Remote Feature Flags
// Gracefully falls back to web simulation when running in a desktop/mobile browser.

const REMOTE_CONFIG_URL = 'https://crzone-lab.github.io/version.json';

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
    this._pendingRewardCb = null;
    this._pendingIapCb = null;

    // Global callbacks invoked by Android WebView / iOS WKWebView native layers
    window.__onCafeAdRewarded = (placement, granted) => {
      if (this._pendingRewardCb) {
        const cb = this._pendingRewardCb;
        this._pendingRewardCb = null;
        cb(!!granted, placement);
      }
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

  showRewardedAd(placement, onComplete) {
    if (window.AndroidCafeAds && typeof window.AndroidCafeAds.showRewarded === 'function') {
      this._pendingRewardCb = onComplete;
      window.AndroidCafeAds.showRewarded(placement);
      return;
    }
    if (this.isNativeIOS()) {
      this._pendingRewardCb = onComplete;
      window.webkit.messageHandlers.cafeBridge.postMessage({ action: 'showRewarded', placement });
      return;
    }
    // Web preview fallback: grant immediately
    setTimeout(() => onComplete(true, placement), 120);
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
      window.AndroidCafeAds.showInterstitial(placement);
      return true;
    }
    if (this.isNativeIOS()) {
      window.webkit.messageHandlers.cafeBridge.postMessage({ action: 'showInterstitial', placement });
      return true;
    }
    return false;
  }

  purchaseIAP(skuId, onComplete) {
    if (window.AndroidCafeBilling && typeof window.AndroidCafeBilling.purchase === 'function') {
      this._pendingIapCb = onComplete;
      window.AndroidCafeBilling.purchase(skuId);
      return;
    }
    if (this.isNativeIOS()) {
      this._pendingIapCb = onComplete;
      window.webkit.messageHandlers.cafeBridge.postMessage({ action: 'purchaseIAP', skuId });
      return;
    }
    // Web preview simulation
    setTimeout(() => onComplete(true, skuId), 150);
  }
}
