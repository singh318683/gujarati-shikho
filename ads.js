/*
  AdMob for the iPhone and Android apps: one full-screen ad after every finished lesson.
  Does nothing in a web browser. Settings are in config.js (admob).
  iPhone uses admob.appId / admob.interstitialId. Android uses admob.android only,
  and never falls back to the iPhone IDs.
*/
(function () {
  'use strict';

  const Cap = window.Capacitor;
  const platform = Cap && typeof Cap.getPlatform === 'function' ? Cap.getPlatform() : '';
  const ROOT = (window.APP_CONFIG || {}).admob || {};

  function androidConfig() {
    const a = ROOT.android || {};
    // Refuse iPhone IDs even if they were pasted into the Android block by mistake.
    if (a.appId && ROOT.appId && a.appId === ROOT.appId) {
      console.warn('Ads: Android appId matches the iPhone appId. Ads stay off.');
      return { enabled: false };
    }
    if (a.interstitialId && ROOT.interstitialId && a.interstitialId === ROOT.interstitialId) {
      console.warn('Ads: Android interstitialId matches the iPhone interstitialId. Ads stay off.');
      return { enabled: false };
    }
    return {
      enabled: ROOT.enabled !== false && a.enabled !== false,
      testing: a.testing !== false,
      appId: a.appId,
      interstitialId: a.interstitialId
    };
  }

  // iPhone (and any non-Android native platform) keeps the original admob fields.
  const CFG = platform === 'android' ? androidConfig() : ROOT;
  const AdMob = Cap && Cap.isNativePlatform && Cap.isNativePlatform() && Cap.Plugins && Cap.Plugins.AdMob;
  const on = !!(AdMob && CFG.enabled && CFG.interstitialId);

  let ready = false;
  let loading = false;
  let canRequest = false;
  let pending = null;       // what to do once the ad is closed
  let privacyNeeded = false;

  function load() {
    if (!canRequest || ready || loading) return;
    loading = true;
    // npa: non-personalised ads only, so the app never asks to track the user.
    AdMob.prepareInterstitial({ adId: CFG.interstitialId, isTesting: !!CFG.testing, npa: true })
      .then(() => { ready = true; console.log('Ads: ad loaded'); }, (e) => { console.warn('Ads: ad did not load: ' + (e && e.message)); })
      .then(() => { loading = false; });
  }

  function closed() {
    const then = pending;
    pending = null;
    if (then) then();
    load();
  }

  async function start() {
    try {
      let info = await AdMob.requestConsentInfo();
      if (info.status === 'REQUIRED' && info.isConsentFormAvailable) info = await AdMob.showConsentForm();
      privacyNeeded = info.privacyOptionsRequirementStatus === 'REQUIRED';
      canRequest = info.canRequestAds !== false;
    } catch (e) {
      // Fails when AdMob has no consent message set up yet, or with no network.
      // Carry on with non-personalised ads; Google limits them where consent is required.
      console.warn('Ads: consent check failed: ' + (e && e.message));
      canRequest = true;
    }
    try {
      await AdMob.initialize({ maxAdContentRating: 'General' });
      await AdMob.addListener('interstitialAdDismissed', closed);
      await AdMob.addListener('interstitialAdFailedToShow', closed);
      load();
    } catch (e) { console.warn('Ads: could not start: ' + (e && e.message)); canRequest = false; }
  }

  window.ADS = {
    // Runs "then" right away, or after the ad is closed if one is shown.
    afterLesson(then) {
      if (pending) return;                       // an ad is already on its way up
      if (!on || !ready) {
        if (on) console.log('Ads: no ad ready yet');
        then(); load(); return;
      }
      ready = false;
      pending = then;
      AdMob.showInterstitial().catch(closed);
    },
    privacyNeeded: () => privacyNeeded,
    showPrivacyOptions() { if (on) AdMob.showPrivacyOptionsForm().catch((e) => console.warn(e)); }
  };

  if (on) start();
})();
