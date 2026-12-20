/*
  Makes the small native changes the Android app needs, after "npx cap add android"
  and on every "npm run sync":
    1. AndroidManifest.xml: microphone permissions, AdMob app ID, advertising ID permission.
    2. strings.xml: AdMob app ID (read from config.js admob.android, never the iPhone IDs).
    3. app/build.gradle: versionName 1.1.0, and optional release signing from keystore.properties.
  Safe to run more than once. If it cannot patch a file it tells you what to add by hand.
*/
const fs = require('fs');
const path = require('path');

const androidDir = path.join(__dirname, '..', 'android');
const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
const stringsPath = path.join(androidDir, 'app', 'src', 'main', 'res', 'values', 'strings.xml');
const gradlePath = path.join(androidDir, 'app', 'build.gradle');
const configPath = path.join(__dirname, '..', '..', 'config.js');

const VERSION_NAME = '1.1.0';
const VERSION_CODE = 1;

function fail(msg) { console.error('\nERROR: ' + msg + '\n'); process.exit(1); }
function warn(msg) { console.warn('WARNING: ' + msg); }

if (!fs.existsSync(androidDir)) fail('No android/ folder yet. Run npm run add:android first.');

const configText = fs.readFileSync(configPath, 'utf8');
const iosAppMatch = /admob:\s*\{[\s\S]*?appId:\s*'(ca-app-pub-\d+~\d+)'/.exec(configText);
const iosUnitMatch = /admob:\s*\{[\s\S]*?interstitialId:\s*'(ca-app-pub-\d+\/\d+)'/.exec(configText);
const androidBlock = /android:\s*\{([\s\S]*?)\}/.exec(configText);
if (!androidBlock) fail('config.js is missing admob.android. Android must not use the iPhone AdMob IDs.');
const androidAppMatch = /appId:\s*'(ca-app-pub-\d+~\d+)'/.exec(androidBlock[1]);
const androidUnitMatch = /interstitialId:\s*'(ca-app-pub-\d+\/\d+)'/.exec(androidBlock[1]);
if (!androidAppMatch) fail('No Android AdMob appId (ca-app-pub-...~...) in config.js admob.android');
if (!androidUnitMatch) fail('No Android AdMob interstitialId (ca-app-pub-.../...) in config.js admob.android');

const ADMOB_APP_ID = androidAppMatch[1];
const ADMOB_UNIT_ID = androidUnitMatch[1];
if (iosAppMatch && ADMOB_APP_ID === iosAppMatch[1]) {
  fail('Android AdMob appId matches the iPhone appId. Put the Android IDs in config.js admob.android.');
}
if (iosUnitMatch && ADMOB_UNIT_ID === iosUnitMatch[1]) {
  fail('Android AdMob interstitialId matches the iPhone interstitialId. Put the Android IDs in config.js admob.android.');
}

function ensurePermission(xml, name) {
  if (xml.includes('android:name="' + name + '"')) return xml;
  return xml.replace('</manifest>', '    <uses-permission android:name="' + name + '" />\n</manifest>');
}

function patchManifest() {
  if (!fs.existsSync(manifestPath)) {
    warn('Could not find AndroidManifest.xml. Add RECORD_AUDIO, MODIFY_AUDIO_SETTINGS, AD_ID, and the AdMob APPLICATION_ID meta-data by hand.');
    return;
  }
  let s = fs.readFileSync(manifestPath, 'utf8');
  const before = s;
  s = ensurePermission(s, 'android.permission.INTERNET');
  s = ensurePermission(s, 'android.permission.RECORD_AUDIO');
  s = ensurePermission(s, 'android.permission.MODIFY_AUDIO_SETTINGS');
  s = ensurePermission(s, 'com.google.android.gms.permission.AD_ID');
  if (!s.includes('android.hardware.microphone')) {
    s = s.replace('</manifest>', '    <uses-feature android:name="android.hardware.microphone" android:required="false" />\n</manifest>');
  }
  if (!s.includes('com.google.android.gms.ads.APPLICATION_ID')) {
    s = s.replace(
      '</application>',
      '        <meta-data\n' +
      '            android:name="com.google.android.gms.ads.APPLICATION_ID"\n' +
      '            android:value="@string/admob_app_id" />\n' +
      '        <meta-data\n' +
      '            android:name="com.google.android.gms.ads.DELAY_APP_MEASUREMENT_INIT"\n' +
      '            android:value="true" />\n' +
      '    </application>'
    );
  }
  if (s === before) { console.log('AndroidManifest.xml already patched.'); return; }
  fs.writeFileSync(manifestPath, s);
  console.log('AndroidManifest.xml patched (microphone, AdMob).');
}

function patchStrings() {
  if (!fs.existsSync(stringsPath)) {
    warn('Could not find strings.xml. Add <string name="admob_app_id">' + ADMOB_APP_ID + '</string> by hand.');
    return;
  }
  let s = fs.readFileSync(stringsPath, 'utf8');
  if (s.includes('name="admob_app_id"')) {
    const next = s.replace(/(<string name="admob_app_id">)[^<]*(<\/string>)/, '$1' + ADMOB_APP_ID + '$2');
    if (next === s) { console.log('strings.xml AdMob app ID already set.'); return; }
    fs.writeFileSync(stringsPath, next);
    console.log('strings.xml: AdMob app ID updated.');
    return;
  }
  s = s.replace('</resources>', '    <string name="admob_app_id">' + ADMOB_APP_ID + '</string>\n</resources>');
  fs.writeFileSync(stringsPath, s);
  console.log('strings.xml: AdMob app ID added.');
}

const SIGNING_LOAD =
  '\n// Release signing. Copy android-app/keystore.properties.example to android-app/keystore.properties.\n' +
  '// Never commit the keystore or the passwords.\n' +
  'def keystorePropertiesFile = rootProject.file("../keystore.properties")\n' +
  'def keystoreProperties = new Properties()\n' +
  'if (keystorePropertiesFile.exists()) {\n' +
  '    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))\n' +
  '}\n';

const SIGNING_CONFIG =
  '    signingConfigs {\n' +
  '        release {\n' +
  '            if (keystorePropertiesFile.exists()) {\n' +
  '                storeFile rootProject.file("../" + keystoreProperties[\'storeFile\'])\n' +
  '                storePassword keystoreProperties[\'storePassword\']\n' +
  '                keyAlias keystoreProperties[\'keyAlias\']\n' +
  '                keyPassword keystoreProperties[\'keyPassword\']\n' +
  '            }\n' +
  '        }\n' +
  '    }\n';

function patchGradle() {
  if (!fs.existsSync(gradlePath)) {
    warn('Could not find app/build.gradle. Set versionName to ' + VERSION_NAME + ' by hand.');
    return;
  }
  let s = fs.readFileSync(gradlePath, 'utf8');
  const before = s;
  s = s.replace(/versionCode\s+\d+/, 'versionCode ' + VERSION_CODE);
  s = s.replace(/versionName\s+"[^"]*"/, 'versionName "' + VERSION_NAME + '"');

  if (!s.includes('keystorePropertiesFile')) {
    s = s.replace("apply plugin: 'com.android.application'\n", "apply plugin: 'com.android.application'\n" + SIGNING_LOAD);
  }
  if (!s.includes('signingConfigs')) {
    s = s.replace('    buildTypes {', SIGNING_CONFIG + '    buildTypes {');
  }
  if (!s.includes('signingConfig signingConfigs.release') && !s.includes('signingConfig = signingConfigs.release')) {
    s = s.replace(
      /release \{\s*minifyEnabled false/,
      'release {\n            if (keystorePropertiesFile.exists()) {\n                signingConfig signingConfigs.release\n            }\n            minifyEnabled false'
    );
  }

  if (s === before) { console.log('app/build.gradle already patched.'); return; }
  fs.writeFileSync(gradlePath, s);
  console.log('app/build.gradle patched (version ' + VERSION_NAME + ', optional release signing).');
}

patchManifest();
patchStrings();
patchGradle();

if (/testing:\s*true/.test(androidBlock[1]) || ADMOB_APP_ID.indexOf('3940256099942544') >= 0) {
  console.log('NOTE: Android is using Google sample AdMob IDs. Swap in your real Android IDs before the Play Store release.');
}
