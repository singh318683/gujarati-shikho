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
  showTestingTools: true,

  // Paste a Google Form / Tally / email link here to show a "Send feedback" button to testers.
  // Example: 'https://forms.gle/xxxx' or 'mailto:you@example.com?subject=Gujarati%20app%20feedback'
  feedbackUrl: '',

  // Ads in the iPhone app (the website never shows them).
  // These are Google's public sample IDs. Replace both with Gujarati Shikho's own IDs from AdMob.
  admob: {
    enabled: true,
    // true = Google's sample ads. Set to false ONLY for the App Store build.
    // Never tap your own real ads; AdMob can suspend the account for it.
    testing: true,
    appId: 'ca-app-pub-3940256099942544~1458002511',          // has a ~
    interstitialId: 'ca-app-pub-3940256099942544/4411468910'  // has a /
  }
};
