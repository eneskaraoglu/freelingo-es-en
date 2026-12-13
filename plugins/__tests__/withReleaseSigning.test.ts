// eslint-disable-next-line @typescript-eslint/no-require-imports
const { addReleaseSigning } = require('../withReleaseSigning');

const TEMPLATE = `android {
    signingConfigs {
        debug {
            storeFile file('debug.keystore')
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.debug
        }
        release {
            signingConfig signingConfigs.debug
            minifyEnabled false
        }
    }
}`;

describe('addReleaseSigning', () => {
  const out: string = addReleaseSigning(TEMPLATE, 'FREELINGO_ES_EN_UPLOAD');

  it('adds a release signing config read from the prefixed properties', () => {
    expect(out).toContain("project.hasProperty('FREELINGO_ES_EN_UPLOAD_STORE_FILE')");
    expect(out).toContain('storePassword FREELINGO_ES_EN_UPLOAD_STORE_PASSWORD');
    expect(out).toContain('keyAlias FREELINGO_ES_EN_UPLOAD_KEY_ALIAS');
    expect(out).toContain('keyPassword FREELINGO_ES_EN_UPLOAD_KEY_PASSWORD');
  });

  it('uses it for release builds only; without the key, release builds get the debug key (phone tests, never Play)', () => {
    expect(out).toMatch(
      /release \{\s*signingConfig project\.hasProperty\('FREELINGO_ES_EN_UPLOAD_STORE_FILE'\) \? signingConfigs\.release : signingConfigs\.debug/,
    );
    expect(out).toMatch(/debug \{\s*signingConfig signingConfigs\.debug/);
  });

  it('never uses another pair\'s properties', () => {
    expect(out).not.toMatch(/FREELINGO_UPLOAD_/);
  });

  it('is idempotent', () => {
    expect(addReleaseSigning(out, 'FREELINGO_ES_EN_UPLOAD')).toBe(out);
  });

  it('requires a prefix', () => {
    expect(() => addReleaseSigning(TEMPLATE, '')).toThrow(/prefix/);
  });
});
