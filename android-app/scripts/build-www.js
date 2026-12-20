/*
  Copies the web app (one folder up) into android-app/www, which Capacitor bundles inside the Android app.
  Also adds native-android.js so the hardware Back button works.
  Run with: npm run build:www   (npm run sync does this for you)
*/
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const out = path.join(__dirname, '..', 'www');
const nativeSrc = path.join(__dirname, '..', 'native-android.js');

const files = ['index.html', 'styles.css', 'app.js', 'config.js', 'ads.js'];
const dirs = ['data', 'fonts', 'audio'];

function fail(msg) { console.error('\nERROR: ' + msg + '\n'); process.exit(1); }

for (const f of files) if (!fs.existsSync(path.join(root, f))) fail('Missing ' + f + ' in ' + root);
for (const d of dirs) if (!fs.existsSync(path.join(root, d))) {
  fail('Missing the "' + d + '" folder in ' + root + (d === 'audio' ? '. Run git pull so the audio files are here.' : ''));
}
if (!fs.existsSync(nativeSrc)) fail('Missing native-android.js in android-app');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of files) fs.copyFileSync(path.join(root, f), path.join(out, f));
for (const d of dirs) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });
fs.copyFileSync(nativeSrc, path.join(out, 'native-android.js'));

const indexPath = path.join(out, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');
if (!html.includes('native-android.js')) {
  html = html.replace('</body>', '  <script src="native-android.js"></script>\n</body>');
  fs.writeFileSync(indexPath, html);
}

const configText = fs.readFileSync(path.join(out, 'config.js'), 'utf8');
const iosApp = /appId:\s*'(ca-app-pub-\d+~\d+)'/.exec(configText);
const androidBlock = /android:\s*\{([\s\S]*?)\}/.exec(configText);
if (!androidBlock) fail('config.js is missing admob.android. Android must not use the iPhone AdMob IDs.');
const androidApp = /appId:\s*'(ca-app-pub-\d+~\d+)'/.exec(androidBlock[1]);
const androidUnit = /interstitialId:\s*'(ca-app-pub-\d+\/\d+)'/.exec(androidBlock[1]);
if (!androidApp || !androidUnit) fail('config.js admob.android needs appId and interstitialId.');
if (iosApp && androidApp[1] === iosApp[1]) fail('Android AdMob appId matches the iPhone appId. Put the Android IDs in admob.android.');
if (/testing:\s*true/.test(androidBlock[1])) {
  console.log('NOTE: Android ads are in test mode (Google sample IDs).');
} else {
  console.log('NOTE: Android ads are in live mode. Confirm admob.android has your real Play Store IDs.');
}

const mp3 = fs.readdirSync(path.join(out, 'audio')).filter((f) => f.endsWith('.mp3')).length;
if (mp3 < 200) console.warn('WARNING: only ' + mp3 + ' audio files found. The full course has about 228.');
console.log('Copied the web app to android-app/www (' + mp3 + ' audio files).');
