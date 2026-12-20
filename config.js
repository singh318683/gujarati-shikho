/* Settings you can change without touching the app code. */
window.APP_CONFIG = {
  // Changing the suffix clears everyone's saved progress (do this if you reorder lessons).
  storageKey: 'gujarati-shikho-v2',

  // true  = play the recorded/generated files in /audio (recommended).
  // false = use the phone's built-in voice, which most iPhones do not have for Gujarati.
  useRecordedAudio: true,
  audioDir: 'audio/',

  // Shows the "Testing tools" section on the home screen (unlock lessons, review list, reset).
  // Set to false for the public App Store release.
  showTestingTools: false,

  // Paste a Google Form / Tally / email link here to show a "Send feedback" button to testers.
  // Example: 'https://forms.gle/xxxx' or 'mailto:you@example.com?subject=Gujarati%20app%20feedback'
  feedbackUrl: '',

  // Ads in the iPhone and Android apps (the website never shows them).
  // iPhone IDs stay at the top of this block so the iOS app keeps working as before.
  // Android has its own IDs under admob.android. Never put the iPhone IDs in the Android block.
  admob: {
    enabled: true,
    // true = Google's sample ads. Set to false ONLY for the App Store build.
    // Never tap your own real ads; AdMob can suspend the account for it.
    testing: false,
    appId: 'ca-app-pub-7991398343029209~3891998069',          // has a ~
    interstitialId: 'ca-app-pub-7991398343029209/8952753055',  // has a /

    // Android app. These are Google's official sample IDs, so the first builds show test ads.
    // Before the Play Store release: create an Android app in AdMob, paste the real IDs here,
    // set testing to false, then run npm run sync in android-app. See android-app/README-android.md.
    android: {
      enabled: true,
      testing: true,
      appId: 'ca-app-pub-3940256099942544~3347511713',          // Google Android sample app ID
      interstitialId: 'ca-app-pub-3940256099942544/1033173712'  // Google Android sample interstitial
    }
  }
};
