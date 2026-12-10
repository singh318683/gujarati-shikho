/*
  Makes the small native changes the app needs, right after "npx cap add ios" (and again on every "npm run sync"):
    1. Info.plist: the microphone permission text (iOS refuses to record without it) and the
       "no special encryption" declaration (skips a question on every App Store upload).
    2. AppDelegate.swift: lets lesson audio play even when the phone's ringer switch is off.
    3. Info.plist, for Google AdMob: GADApplicationIdentifier (the app ID from config.js ads.ios.appId),
       Google's SKAdNetworkItems list, and NSUserTrackingUsageDescription (the tracking prompt text).
  Safe to run more than once. If it cannot patch a file it tells you what to add by hand.
*/
const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, '..', 'ios', 'App', 'App');
const plistPath = path.join(appDir, 'Info.plist');
const delegatePath = path.join(appDir, 'AppDelegate.swift');

const MIC_TEXT = 'Gujarati Shikho uses the microphone so you can record yourself saying phrases and compare them with the model voice. Recordings stay on your device.';

function patchPlist() {
  if (!fs.existsSync(plistPath)) { console.warn('Could not find ' + plistPath + '. Add NSMicrophoneUsageDescription in Xcode (Info tab): "' + MIC_TEXT + '"'); return; }
  let s = fs.readFileSync(plistPath, 'utf8');
  let add = '';
  if (!s.includes('NSMicrophoneUsageDescription')) add += '\t<key>NSMicrophoneUsageDescription</key>\n\t<string>' + MIC_TEXT + '</string>\n';
  if (!s.includes('ITSAppUsesNonExemptEncryption')) add += '\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n';
  if (!add) { console.log('Info.plist already patched.'); return; }
  const i = s.lastIndexOf('</dict>');
  if (i < 0) { console.warn('Unexpected Info.plist format. Add NSMicrophoneUsageDescription in Xcode (Info tab): "' + MIC_TEXT + '"'); return; }
  fs.writeFileSync(plistPath, s.slice(0, i) + add + s.slice(i));
  console.log('Info.plist patched (microphone text' + (add.includes('ITSApp') ? ' and encryption declaration' : '') + ').');
}

const SNIPPET =
  '\n        // Gujarati Shikho: play lesson audio even when the ringer switch is off.\n' +
  '        do {\n' +
  '            try AVAudioSession.sharedInstance().setCategory(.playback, mode: .default)\n' +
  '        } catch {\n' +
  '            print("Audio session setup failed: \\(error)")\n' +
  '        }\n';

function patchDelegate() {
  if (!fs.existsSync(delegatePath)) { manual('Could not find AppDelegate.swift.'); return; }
  let s = fs.readFileSync(delegatePath, 'utf8');
  if (s.includes('AVAudioSession')) { console.log('AppDelegate.swift already patched.'); return; }
  const re = /func application\(\s*_ application: UIApplication,\s*didFinishLaunchingWithOptions[^{]*\{/;
  const m = re.exec(s);
  if (!m) { manual('Could not find didFinishLaunchingWithOptions in AppDelegate.swift.'); return; }
  s = s.slice(0, m.index + m[0].length) + SNIPPET + s.slice(m.index + m[0].length);
  if (!/import\s+AVFoundation/.test(s)) s = s.replace(/import UIKit\n/, 'import UIKit\nimport AVFoundation\n');
  fs.writeFileSync(delegatePath, s);
  console.log('AppDelegate.swift patched (audio plays with the ringer switch off).');
}
function manual(why) {
  console.warn(why + '\nOptional by-hand step: in AppDelegate.swift add "import AVFoundation" at the top and, at the start of\n' +
    'application(_:didFinishLaunchingWithOptions:), add:\n' + SNIPPET);
}

/* ---------- AdMob (Google Mobile Ads) ---------- */
// Google's SKAdNetwork IDs for AdMob (iOS). Source: https://developers.google.com/admob/ios/quick-start
// ("Update your Info.plist file"), copied 10 Dec 2026. Google updates this list now and then:
// when you update the AdMob plugin, compare it with that page and add any new IDs here.
const SKAD_IDS = [
  'cstr6suwn9.skadnetwork', '4fzdc2evr5.skadnetwork', '2fnua5tdw4.skadnetwork',
  'ydx93a7ass.skadnetwork', 'p78axxw29g.skadnetwork', 'v72qych5uu.skadnetwork',
  'ludvb6z3bs.skadnetwork', 'cp8zw746q7.skadnetwork', '3sh42y64q3.skadnetwork',
  'c6k4g5qg8m.skadnetwork', 's39g8k73mm.skadnetwork', 'wg4vff78zm.skadnetwork',
  '3qy4746246.skadnetwork', 'f38h382jlk.skadnetwork', 'hs6bdukanm.skadnetwork',
  'mlmmfzh3r3.skadnetwork', 'v4nxqhlyqp.skadnetwork', 'wzmmz9fp6w.skadnetwork',
  'su67r6k2v3.skadnetwork', 'yclnxrl5pm.skadnetwork', 't38b2kh725.skadnetwork',
  '7ug5zh24hu.skadnetwork', 'gta9lk7p23.skadnetwork', 'vutu7akeur.skadnetwork',
  'y5ghdn5j9k.skadnetwork', 'v9wttpbfk9.skadnetwork', 'n38lu8286q.skadnetwork',
  '47vhws6wlr.skadnetwork', 'kbd757ywx3.skadnetwork', '9t245vhmpl.skadnetwork',
  'a2p9lx4jpn.skadnetwork', '22mmun2rn5.skadnetwork', '44jx6755aq.skadnetwork',
  'k674qkevps.skadnetwork', '4468km3ulz.skadnetwork', '2u9pt9hc89.skadnetwork',
  '8s468mfl3y.skadnetwork', 'klf5c3l5u5.skadnetwork', 'ppxm28t8ap.skadnetwork',
  'kbmxgpxpgc.skadnetwork', 'uw77j35x4d.skadnetwork', '578prtvx9j.skadnetwork',
  '4dzt52r2t5.skadnetwork', 'tl55sbb4fm.skadnetwork', 'c3frkrj4fj.skadnetwork',
  'e5fvkxwrpn.skadnetwork', '8c4e2ghe7u.skadnetwork', '3rd42ekr43.skadnetwork',
  '97r2b46745.skadnetwork', '3qcr597p9d.skadnetwork'
];

const ATT_TEXT = 'We use your device identifier to show ads that are more relevant to you. You can still use Gujarati Shikho and see ads if you choose Ask App Not to Track.';

// Reads window.APP_CONFIG from the root config.js without running the app.
function readAdsConfig() {
  const vm = require('vm');
  const cfgPath = path.join(__dirname, '..', '..', 'config.js');
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(cfgPath, 'utf8'), ctx);
  return (ctx.window.APP_CONFIG || {}).ads || {};
}

function patchAds() {
  let ads;
  try { ads = readAdsConfig(); } catch (e) { console.warn('WARNING: could not read ads settings from config.js: ' + e.message); return; }
  const appId = ads.ios && ads.ios.appId;
  if (!appId || !/^ca-app-pub-\d{16}~\d+$/.test(appId)) {
    console.warn('WARNING: config.js ads.ios.appId is missing or not in the form ca-app-pub-XXXXXXXXXXXXXXXX~NNNNNNNNNN. Info.plist was not changed for ads. The app will crash when ads start without it.');
    return;
  }
  if (!fs.existsSync(plistPath)) { console.warn('Could not find ' + plistPath + '. Add GADApplicationIdentifier, SKAdNetworkItems and NSUserTrackingUsageDescription in Xcode (Info tab).'); return; }
  let s = fs.readFileSync(plistPath, 'utf8');
  const notes = [];

  // GADApplicationIdentifier: add, or update if the app ID in config.js changed.
  const gadRe = /(<key>GADApplicationIdentifier<\/key>\s*<string>)([^<]*)(<\/string>)/;
  if (gadRe.test(s)) {
    if (s.match(gadRe)[2] !== appId) { s = s.replace(gadRe, '$1' + appId + '$3'); notes.push('AdMob app ID updated'); }
  } else {
    s = insertBeforeLastDict(s, '\t<key>GADApplicationIdentifier</key>\n\t<string>' + appId + '</string>\n');
    notes.push('AdMob app ID added');
  }

  // SKAdNetworkItems: add the key, or add only the IDs that are missing.
  const skRe = /(<key>SKAdNetworkItems<\/key>\s*<array>)([\s\S]*?)(<\/array>)/;
  const item = (id) => '\t\t<dict>\n\t\t\t<key>SKAdNetworkIdentifier</key>\n\t\t\t<string>' + id + '</string>\n\t\t</dict>\n';
  if (skRe.test(s)) {
    const existing = s.match(skRe)[2];
    const missing = SKAD_IDS.filter((id) => !existing.includes('<string>' + id + '</string>'));
    if (missing.length) {
      s = s.replace(skRe, (m, a, body, c) => a + body.replace(/\s*$/, '\n') + missing.map(item).join('') + '\t' + c);
      notes.push(missing.length + ' SKAdNetwork IDs added');
    }
  } else {
    s = insertBeforeLastDict(s, '\t<key>SKAdNetworkItems</key>\n\t<array>\n' + SKAD_IDS.map(item).join('') + '\t</array>\n');
    notes.push('SKAdNetwork IDs added (' + SKAD_IDS.length + ')');
  }

  // App Tracking Transparency prompt text.
  if (!s.includes('NSUserTrackingUsageDescription')) {
    s = insertBeforeLastDict(s, '\t<key>NSUserTrackingUsageDescription</key>\n\t<string>' + ATT_TEXT + '</string>\n');
    notes.push('tracking permission text added');
  }

  fs.writeFileSync(plistPath, s);
  console.log(notes.length ? 'Info.plist patched for AdMob (' + notes.join(', ') + ').' : 'Info.plist already set up for AdMob.');
  if (ads.testMode !== false) console.log('NOTE: ads.testMode is true. The app uses Google TEST ads until you put your real AdMob IDs in config.js and set testMode to false.');
}

function insertBeforeLastDict(s, add) {
  const i = s.lastIndexOf('</dict>');
  if (i < 0) throw new Error('Unexpected Info.plist format');
  return s.slice(0, i) + add + s.slice(i);
}

patchPlist();
patchDelegate();
try { patchAds(); } catch (e) { console.warn('WARNING: could not patch Info.plist for AdMob: ' + e.message); }
