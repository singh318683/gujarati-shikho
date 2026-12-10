/*
  Copies the web app (one folder up) into ios-app/www, which Capacitor bundles inside the iOS app.
  Run with: npm run build:www   (npm run sync does this for you)
*/
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const out = path.join(__dirname, '..', 'www');

const files = ['index.html', 'styles.css', 'app.js', 'config.js'];
const dirs = ['data', 'fonts', 'audio'];

function fail(msg) { console.error('\nERROR: ' + msg + '\n'); process.exit(1); }

for (const f of files) if (!fs.existsSync(path.join(root, f))) fail('Missing ' + f + ' in ' + root);
for (const d of dirs) if (!fs.existsSync(path.join(root, d))) {
  fail('Missing the "' + d + '" folder in ' + root + (d === 'audio' ? '. Run git pull so the audio files are here.' : ''));
}

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const f of files) fs.copyFileSync(path.join(root, f), path.join(out, f));
for (const d of dirs) fs.cpSync(path.join(root, d), path.join(out, d), { recursive: true });

// The public iOS build must not show the "Testing tools" section (unlock all lessons, review list, reset).
// Set KEEP_TESTING_TOOLS=1 to keep it in a TestFlight build, e.g.  KEEP_TESTING_TOOLS=1 npm run sync
const wwwConfig = path.join(out, 'config.js');
if (process.env.KEEP_TESTING_TOOLS === '1') {
  console.log('KEEP_TESTING_TOOLS=1: Testing tools stay on in this build.');
} else {
  const cfgSrc = fs.readFileSync(wwwConfig, 'utf8');
  fs.writeFileSync(wwwConfig, cfgSrc.replace(/showTestingTools:\s*true/, 'showTestingTools: false'));
  console.log('Testing tools are turned off in ios-app/www/config.js (your root config.js is not changed).');
}

// Ads: tell the person building what kind of ads this build will show.
try {
  const ctx = { window: {} };
  require('vm').runInNewContext(fs.readFileSync(wwwConfig, 'utf8'), ctx);
  const ads = (ctx.window.APP_CONFIG || {}).ads || {};
  if (ads.enabled) {
    const ios = ads.ios || {};
    const hasTestId = [ios.appId, ios.bannerId, ios.interstitialId].some((v) => String(v || '').includes('3940256099942544'));
    if (ads.testMode !== false) console.log('NOTE: ads.testMode is true, so this build shows Google TEST ads only (no revenue).');
    else if (hasTestId) console.warn('WARNING: ads.testMode is false but config.js still has a Google TEST ID. Replace every ID in config.js ads.ios first.');
    else console.log('Ads: LIVE mode with your own AdMob IDs.');
  } else {
    console.log('Ads are turned off in config.js (ads.enabled is false).');
  }
} catch (e) { console.warn('Could not read the ads settings from config.js: ' + e.message); }

const mp3 = fs.readdirSync(path.join(out, 'audio')).filter((f) => f.endsWith('.mp3')).length;
if (mp3 < 200) console.warn('WARNING: only ' + mp3 + ' audio files found. The full course has about 228.');
console.log('Copied the web app to ios-app/www (' + mp3 + ' audio files).');
