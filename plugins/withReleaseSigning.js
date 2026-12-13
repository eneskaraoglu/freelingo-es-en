// Expo config plugin: signs Android release builds with the upload key.
// The key and its passwords live outside the repo (docs/BUILD.md); Gradle
// reads them from the user's ~/.gradle/gradle.properties under a prefix
// that is different for every language-pair app (langpair.json
// "signingPropPrefix", passed in by app.config.ts):
//   <PREFIX>_STORE_FILE, <PREFIX>_KEY_ALIAS,
//   <PREFIX>_STORE_PASSWORD, <PREFIX>_KEY_PASSWORD
// Without them (e.g. on another developer's machine) the release build is
// left unsigned, which Google Play rejects; debug builds are unaffected.
const { withAppBuildGradle } = require('expo/config-plugins');

function signingBlock(prefix) {
  return `
        release {
            if (project.hasProperty('${prefix}_STORE_FILE')) {
                storeFile file(${prefix}_STORE_FILE)
                storePassword ${prefix}_STORE_PASSWORD
                keyAlias ${prefix}_KEY_ALIAS
                keyPassword ${prefix}_KEY_PASSWORD
            }
        }`;
}

// Pure: adds the release signing config to the template's app/build.gradle.
function addReleaseSigning(gradle, prefix) {
  if (!prefix) throw new Error('withReleaseSigning needs a signing property prefix');
  if (gradle.includes(`${prefix}_STORE_FILE`)) return gradle;
  // Add a release signing config next to the template's debug one ...
  let out = gradle.replace(/signingConfigs\s*\{/, (m) => `${m}${signingBlock(prefix)}`);
  // ... and use it for release builds instead of the debug key.
  out = out.replace(
    /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig\s+signingConfigs\.debug/,
    '$1signingConfig signingConfigs.release',
  );
  return out;
}

function withReleaseSigning(config, props = {}) {
  return withAppBuildGradle(config, (cfg) => {
    cfg.modResults.contents = addReleaseSigning(cfg.modResults.contents, props.prefix);
    return cfg;
  });
}

module.exports = withReleaseSigning;
module.exports.addReleaseSigning = addReleaseSigning;
