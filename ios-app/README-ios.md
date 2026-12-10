# Gujarati Shikho for iOS

This folder wraps the web app (one folder up) in a real iOS app using Capacitor.
The lessons, fonts and audio are bundled inside the app, so it works offline. Only the ads need an internet connection.

## What you need on the Mac
- Xcode 26 or newer, opened once so it finishes installing its components
- Node.js 22 or newer (`node -v` to check)
- An Apple Developer Program membership to run on a real iPhone for more than a short time, and for TestFlight and the App Store

## First-time setup
```
git clone https://github.com/singh318683/gujarati-shikho
cd gujarati-shikho/ios-app
npm install
npm run add:ios
npm run open
```
`npm run add:ios` copies the web app into `www`, creates the iOS project, adds the microphone permission text, lets audio play with the ringer switch off, sets up Google AdMob in Info.plist (app ID, SKAdNetwork list, tracking prompt text), and generates the app icon and launch screen. Look at its output for lines starting with "WARNING". If you see one, follow what it says.

## Run it on your iPhone
1. In Xcode, click the blue App project, then the App target, then Signing & Capabilities.
2. Tick "Automatically manage signing" and choose your Team. The bundle identifier is `com.ikshana.gujaratishikho`.
3. Plug in your iPhone, choose it at the top of Xcode, and press Run.
4. First time only: on the phone, open Settings > General > VPN & Device Management and trust your developer profile.

## Check these on the phone
- Listen and Slow play, including when the ringer switch is off
- Lesson audio starts by itself when a card appears
- Record asks for microphone permission once, then Stop, Play mine and Compare work
- Nothing is hidden behind the notch or the home bar
- Airplane mode: the app still works (no ads, no errors)
- Test banner on the home screen only. It is gone on lesson, result and review screens
- Test interstitial after the 3rd completed lesson, when you tap Continue
- No ad while recording or while audio plays

## After you change the web app
```
git pull
cd ios-app
npm run sync
```
Then press Run in Xcode again. `npm run sync` also runs the Info.plist patch again, so a changed AdMob App ID in `config.js` is picked up.

## Ads (Google AdMob)
The app shows ads from Google AdMob, in the iOS app only (never in a web browser or on the Vercel site):
- a banner at the bottom of the home screen, and
- a full-screen ad when you tap Continue after a lesson or checkpoint, at most once every 3 completed lessons. It never shows while recording or while audio plays.

On first launch the app asks for ad consent where the law requires it (Google's consent tool), then asks for App Tracking Transparency permission, then starts ads. Ads that fail to load are skipped silently.

All ad settings are in `config.js` under `ads`. **It ships in test mode with Google's public TEST IDs** (`testMode: true`). Test ads are safe to tap but earn nothing. Do the steps below before the App Store release.

### Swap in your real AdMob IDs
1. Sign in at https://admob.google.com. Open Apps > Add app > iOS. Name it "Gujarati Shikho". If it is not on the App Store yet, choose "No" when asked if the app is published. You can link it to its App Store listing later.
2. Copy the **App ID**. It looks like `ca-app-pub-1234567890123456~1234567890` (with a `~`).
3. In that app, open Ad units > Add ad unit and create two: **Banner** and **Interstitial**. Copy each **ad unit ID**. They look like `ca-app-pub-1234567890123456/1234567890` (with a `/`).
4. In `config.js`, replace the three test IDs in `ads.ios` (`appId`, `bannerId`, `interstitialId`) with your real ones and set `testMode: false`.
5. In AdMob, open Privacy & messaging and create and publish a **GDPR message** (EEA, UK and Switzerland). Without a published message the consent form is never shown. Optionally create an iOS ATT message there too.
6. In AdMob, open the app's settings and confirm it is **not** marked as child-directed. The app is for a general audience.
7. On your Mac, from `ios-app`:
   ```
   git pull
   npm install
   npm run sync
   ```
   `npm run sync` copies the web app, updates the iOS project, and rewrites Info.plist with your App ID (`GADApplicationIdentifier`), Google's SKAdNetwork list and the tracking prompt text. Read its output: it prints a NOTE about test mode, or a WARNING if a test ID is left over while `testMode` is false.
8. Press Run in Xcode on a real iPhone and check the ads. New AdMob ad units can take up to an hour to start serving, so a blank ad right after creating them is normal. Do **not** tap your own live ads. Add your phone as a test device in AdMob (Settings > Test devices) before testing with live IDs.
9. Link the app to its App Store listing in AdMob (App settings > App store details) once it is published.

### app-ads.txt
Add an `app-ads.txt` file to the root of the **developer website domain** that is listed in App Store Connect (the Marketing URL or developer website on the app's listing), so it opens at `https://yourdomain.com/app-ads.txt`. It must be the main domain, not a `vercel.app` address. It has one line, using your AdMob publisher ID (AdMob > Settings > Account information, `pub-` followed by 16 digits):
```
google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0
```
AdMob checks it after the app is live. It can take a few days to show as verified in AdMob (Apps > app-ads.txt).

### App Store privacy answers ("nutrition label")
In App Store Connect open App Privacy and update the answers. The app no longer collects "no data". Google's Mobile Ads SDK may collect the following (see https://developers.google.com/admob/ios/data-disclosure and recheck it when you update the plugin):
- **Identifiers: Device ID.** Used for Third-Party Advertising and Analytics. Used to track you: yes (the advertising identifier, only if the user allows tracking).
- **Usage Data: Advertising Data** and **Product Interaction.** Third-Party Advertising, Analytics.
- **Location: Coarse Location** (taken from the IP address). Third-Party Advertising, Analytics.
- **Diagnostics: Crash Data and Performance Data.** Analytics, App Functionality.
- The microphone recording never leaves the device, so it is not "collected". Progress stays on the device.

Add the Privacy Policy URL `https://gujarati-shikho.vercel.app/privacy`. The wording of the answers is your call: check them against Apple's definitions before you submit.

## Send it to testers with TestFlight
1. In App Store Connect, create a new app with the bundle identifier `com.ikshana.gujaratishikho`.
2. In Xcode choose "Any iOS Device (arm64)" as the target, then Product > Archive.
3. In the Organizer window choose Distribute App > App Store Connect > Upload.
4. In App Store Connect open the TestFlight tab, add testers, and wait for the build to finish processing.

## Before the public App Store release
- Testing tools are turned off automatically in the iOS bundle (`ios-app/www/config.js`) by `npm run sync`. To keep them in a TestFlight build run `KEEP_TESTING_TOOLS=1 npm run sync`
- Put in your real AdMob IDs and set `testMode: false` (see "Ads (Google AdMob)" above), host `app-ads.txt`, and update the App Store privacy answers
- Have a native speaker review every lesson and listen to all the audio
- Merge the changes to GitHub so Vercel publishes the privacy page, then use `https://gujarati-shikho.vercel.app/privacy` as the Privacy Policy URL in App Store Connect (the page already has the contact email and describes the AdMob ads)
- Prepare screenshots, a description, and the App Privacy answers in App Store Connect (see "App Store privacy answers" above: the app now uses Google AdMob, which may collect device identifiers, coarse location, ad interaction data and diagnostics)
- Apple can reject apps that feel like a website in a wrapper. The bundled content and offline audio help. Adding a native feature, such as a daily practice reminder, helps more
