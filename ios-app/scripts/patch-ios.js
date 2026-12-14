/*
  Makes the small native changes the app needs, after "npx cap add ios" and on every "npm run sync":
    1. Info.plist: the microphone permission text (iOS refuses to record without it) and the
       "no special encryption" declaration (skips a question on every App Store upload),
       plus the AdMob app ID and ad network list (the app crashes at launch without the ID).
    2. AppDelegate.swift: lets lesson audio play even when the phone's ringer switch is off.
  Safe to run more than once. If it cannot patch a file it tells you what to add by hand.
*/
const fs = require('fs');
const path = require('path');

const appDir = path.join(__dirname, '..', 'ios', 'App', 'App');
const plistPath = path.join(appDir, 'Info.plist');
const delegatePath = path.join(appDir, 'AppDelegate.swift');

const MIC_TEXT = 'Gujarati Shikho uses the microphone so you can record yourself saying phrases and compare them with the model voice. Recordings stay on your device.';

// The AdMob app ID is read from config.js, so there is one place to change it.
const configText = fs.readFileSync(path.join(__dirname, '..', '..', 'config.js'), 'utf8');
const idMatch = /appId:\s*'(ca-app-pub-\d+~\d+)'/.exec(configText);
if (!idMatch) { console.error('\nERROR: no AdMob appId (ca-app-pub-...~...) in config.js\n'); process.exit(1); }
const ADMOB_APP_ID = idMatch[1];

function patchPlist() {
  if (!fs.existsSync(plistPath)) { console.warn('Could not find ' + plistPath + '. Add NSMicrophoneUsageDescription in Xcode (Info tab): "' + MIC_TEXT + '"'); return; }
  let s = fs.readFileSync(plistPath, 'utf8');
  const before = s;
  s = s.replace(/(<key>GADApplicationIdentifier<\/key>\s*<string>)[^<]*(<\/string>)/, (m, a, b) => a + ADMOB_APP_ID + b);
  let add = '';
  if (!s.includes('NSMicrophoneUsageDescription')) add += '\t<key>NSMicrophoneUsageDescription</key>\n\t<string>' + MIC_TEXT + '</string>\n';
  if (!s.includes('ITSAppUsesNonExemptEncryption')) add += '\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>\n';
  if (!s.includes('GADApplicationIdentifier')) add += '\t<key>GADApplicationIdentifier</key>\n\t<string>' + ADMOB_APP_ID + '</string>\n';
  if (!s.includes('SKAdNetworkItems')) add += '\t<key>SKAdNetworkItems</key>\n\t<array>\n' + AD_NETWORKS.map((id) =>
    '\t\t<dict>\n\t\t\t<key>SKAdNetworkIdentifier</key>\n\t\t\t<string>' + id + '.skadnetwork</string>\n\t\t</dict>\n').join('') + '\t</array>\n';
  if (!add) {
    if (s === before) { console.log('Info.plist already patched.'); return; }
    fs.writeFileSync(plistPath, s); console.log('Info.plist: AdMob app ID updated.'); return;
  }
  const i = s.lastIndexOf('</dict>');
  if (i < 0) { console.warn('Unexpected Info.plist format. Add NSMicrophoneUsageDescription in Xcode (Info tab): "' + MIC_TEXT + '"'); return; }
  fs.writeFileSync(plistPath, s.slice(0, i) + add + s.slice(i));
  console.log('Info.plist patched.');
}

const AD_NETWORKS = [
  'cstr6suwn9', '4fzdc2evr5', '2fnua5tdw4', 'ydx93a7ass', 'p78axxw29g',
  'v72qych5uu', 'ludvb6z3bs', 'cp8zw746q7', '3sh42y64q3', 'c6k4g5qg8m',
  's39g8k73mm', 'wg4vff78zm', '3qy4746246', 'f38h382jlk', 'hs6bdukanm',
  'mlmmfzh3r3', 'v4nxqhlyqp', 'wzmmz9fp6w', 'su67r6k2v3', 'yclnxrl5pm',
  't38b2kh725', '7ug5zh24hu', 'gta9lk7p23', 'vutu7akeur', 'y5ghdn5j9k',
  'v9wttpbfk9', 'n38lu8286q', '47vhws6wlr', 'kbd757ywx3', '9t245vhmpl',
  'a2p9lx4jpn', '22mmun2rn5', '44jx6755aq', 'k674qkevps', '4468km3ulz',
  '2u9pt9hc89', '8s468mfl3y', 'klf5c3l5u5', 'ppxm28t8ap', 'kbmxgpxpgc',
  'uw77j35x4d', '578prtvx9j', '4dzt52r2t5', 'tl55sbb4fm', 'c3frkrj4fj',
  'e5fvkxwrpn', '8c4e2ghe7u', '3rd42ekr43', '97r2b46745', '3qcr597p9d'
];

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

patchPlist();
patchDelegate();
