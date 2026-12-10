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
  // Note: ios-app/scripts/build-www.js already turns this off in the iOS bundle (ios-app/www).
  // Set KEEP_TESTING_TOOLS=1 when running it to keep the tools in a TestFlight build.
  showTestingTools: true,

  // Paste a Google Form / Tally / email link here to show a "Send feedback" button to testers.
  // Example: 'https://forms.gle/xxxx' or 'mailto:you@example.com?subject=Gujarati%20app%20feedback'
  feedbackUrl: '',

  // Google AdMob ads. They only run inside the iOS app. In a web browser (including the Vercel
  // site) nothing is loaded and nothing is shown.
  ads: {
    enabled: true,

    // true  = test mode: Google test ads, safe to tap. Keep true until the real IDs below are in.
    // false = live ads. Set this to false only after replacing ALL the test IDs below.
    testMode: true,

    // Show the iOS App Tracking Transparency prompt (needed to show personalized ads on iOS).
    requestTracking: true,

    // Show an interstitial at most once every N completed lessons or checkpoints.
    interstitialEveryNLessons: 3,

    // Highest ad content rating allowed (General, ParentalGuidance, Teen or MatureAudience).
    // The app is for a general audience and is not child-directed.
    maxAdContentRating: 'ParentalGuidance',

    ios: {
      // PLACEHOLDERS: these are Google's official public TEST IDs. They earn no money.
      // Replace each one with your real ID from admob.google.com (see ios-app/README-ios.md).
      // Sample app ID from Google's iOS sample apps and docs:
      appId: 'ca-app-pub-3940256099942544~1458002511',
      // Google demo ad unit "Anchored Adaptive Banner" (developers.google.com/admob/ios/test-ads):
      bannerId: 'ca-app-pub-3940256099942544/2435281174',
      // Google demo ad unit "Interstitial" (developers.google.com/admob/ios/test-ads):
      interstitialId: 'ca-app-pub-3940256099942544/4411468910'
    }
  }
};
