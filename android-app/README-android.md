# Gujarati Shikho for Android

This folder wraps the web app (one folder up) in a real Android app using Capacitor.
The lessons, fonts and audio are bundled inside the app, so it works offline.

The iPhone app stays in `ios-app`. The website on Vercel is unchanged.

## What you need on the Windows PC
- Android Studio Rabbit 3 (2026.2.3) or newer, opened once so it finishes installing the Android SDK
- Node.js 22 or newer (`node -v` to check)
- A Google Play Console account when you are ready to publish
- USB debugging turned on, if you want to run it on your own Android phone

In Android Studio, open Settings > Languages & Frameworks > Android SDK and confirm that Android SDK Platform 36 is installed. Capacitor 8 uses that platform.

## First-time setup
Open Command Prompt or PowerShell:

```
git clone https://github.com/singh318683/gujarati-shikho
cd gujarati-shikho/android-app
npm install
npm run add:android
npm run open
```

`npm run add:android` copies the web app into `www`, creates the Android project, generates the launcher icon (including the adaptive icon) and splash screen from `assets`, adds the microphone permission, writes the Android AdMob app ID, and sets version 1.1.0. Look at its output for lines starting with "WARNING" or "ERROR". If you see one, follow what it says.

`npm run open` opens the project in Android Studio. Wait for Gradle Sync to finish. If Android Studio asks to use the Gradle wrapper, accept it. The wrapper is Gradle 8.14.3, which works with Android Studio Rabbit 3.

## Run it on your Android phone
1. On the phone, open Settings > About phone and tap Build number seven times to turn on Developer options.
2. Open Developer options and turn on USB debugging.
3. Plug the phone into the PC and accept the "Allow USB debugging" prompt.
4. In Android Studio, choose the phone in the device list at the top and press the green Run button.

You can also use an emulator: Device Manager > Create device, then Run.

## Check these on the phone
- Listen and Slow play
- Lesson audio starts by itself when a card appears
- Record asks for microphone permission once, then Stop, Play mine and Compare work
- The hardware Back button leaves a lesson (same question as the X), leaves the review list, and closes the app from the home screen
- Nothing is hidden behind the status bar or the gesture bar
- Airplane mode: the app still works
- After a finished lesson, Continue may show a sample full-screen ad (test IDs)

## After you change the web app
```
git pull
cd android-app
npm run sync
```
Then press Run in Android Studio again.

## Ads (AdMob)
- One full-screen ad after every finished lesson, when you leave the results screen.
- Android never uses the iPhone AdMob IDs. The Android IDs live in `config.js` > `admob` > `android`.
- The project ships with Google's official Android sample IDs and `testing: true`, so the first builds show sample ads.
- Never tap your own real ads. AdMob can suspend the account for it.
- In AdMob > Privacy & messaging, create the European consent message, or consent is never asked.

### Swap in real Android AdMob IDs before the Play Store release
1. In AdMob, add an **Android** app with package name `com.ikshana.gujaratishikho`. Do not reuse the iPhone app.
2. Create an interstitial ad unit for that Android app.
3. Open `config.js` (the file in the repository root, not inside `android-app`).
4. In `admob.android`, replace `appId` (it has a `~`) and `interstitialId` (it has a `/`) with the Android IDs.
5. Leave the iPhone `appId` and `interstitialId` at the top of `admob` as they are.
6. Set `admob.android.testing` to `false` only for the Play Store build.
7. Run `npm run sync` in `android-app`. That writes the Android app ID into the native project.

If the Android IDs are missing, or if they match the iPhone IDs, ads stay off and the sync script stops with an error.

## Build a signed App Bundle (.aab) for Google Play
Google Play needs a signed `.aab`, not a debug APK. Create the upload key once and keep it safe. If you lose it, you cannot update the app.

1. In Command Prompt, from `android-app`:

```
keytool -genkey -v -keystore gujarati-shikho-release.jks -keyalg RSA -keysize 2048 -validity 10000 -alias gujarati-shikho
```

2. Copy `keystore.properties.example` to `keystore.properties` and fill in the passwords. Do not commit `keystore.properties` or the `.jks` file.
3. Run:

```
npm run sync
cd android
gradlew.bat bundleRelease
```

4. The bundle is `android-app/android/app/build/outputs/bundle/release/app-release.aab`.
5. In Play Console, create the app with package name `com.ikshana.gujaratishikho`, then upload that `.aab`.

`versionCode` is 1 and `versionName` is 1.1.0. Raise `versionCode` in `android-app/scripts/patch-android.js` before every later Play upload, then run `npm run sync`.

## Before the public Play Store release
- Put the real Android AdMob IDs in `config.js` and set `admob.android.testing` to `false`, then `npm run sync`
- In `config.js` set `showTestingTools: false`, then run `npm run sync`
- Have a native speaker review every lesson and listen to all the audio
- Use `https://gujarati-shikho.vercel.app/privacy` as the Privacy Policy URL in Play Console
- Fill in the Play Console Data safety form for Google AdMob
- Prepare screenshots, a short description, and a feature graphic
