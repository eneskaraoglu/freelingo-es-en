import pkg from '../../../package.json';
import config, { APP_VERSION, buildExpoConfig, VERSION_CODE } from '../../../app.config';
import { langPair } from '../../config/langPair';

const pluginOptions = (name: string) => {
  const entry = config.plugins?.find((p) => (Array.isArray(p) ? p[0] : p) === name);
  return Array.isArray(entry) ? entry[1] : undefined;
};

describe('app config', () => {
  it('takes the app identity from langpair.json', () => {
    expect(config.name).toBe(langPair.appName);
    expect(config.slug).toBe(langPair.slug);
    expect(config.android?.package).toBe('com.freelingo.es.en');
  });

  it('starts at version 1.0.0, versionCode 1', () => {
    expect(APP_VERSION).toBe('1.0.0');
    expect(VERSION_CODE).toBe(1);
    expect(config.version).toBe('1.0.0');
    expect(config.android?.versionCode).toBe(1);
  });

  it('is Android only for now (no iOS bundle identifier)', () => {
    expect(config.ios?.bundleIdentifier).toBeUndefined();
  });

  it('signs release builds with this pair\'s own upload key properties', () => {
    expect(pluginOptions('./plugins/withReleaseSigning')).toEqual({ prefix: 'FREELINGO_ES_EN_UPLOAD' });
  });

  it('uses the brand color for the adaptive icon and splash', () => {
    expect(config.android?.adaptiveIcon?.backgroundColor).toBe(langPair.brandColor);
    expect(pluginOptions('expo-splash-screen')).toMatchObject({ backgroundColor: langPair.brandColor });
  });

  it('builds a different identity for another pair', () => {
    const pt = buildExpoConfig({ ...langPair, sourceLang: 'pt', pairId: 'pt-en', packageName: 'com.freelingo.pt.en', slug: 'freelingo-pt-en', signingPropPrefix: 'FREELINGO_PT_EN_UPLOAD' });
    expect(pt.android?.package).toBe('com.freelingo.pt.en');
    expect(pt.slug).toBe('freelingo-pt-en');
  });

  it('keeps package.json in step with the app version', () => {
    expect(pkg.name).toBe(langPair.slug);
    expect(pkg.version).toBe(APP_VERSION);
  });
});

// SPEC §8.10: the system appearance follows the phone's light/dark setting.
// The native app only reports dark mode when the UI style is automatic, and
// on Android Expo needs expo-system-ui for that.
describe('app config for the theme setting', () => {
  it('lets the system appearance through', () => {
    expect(config.userInterfaceStyle).toBe('automatic');
  });

  it('includes expo-system-ui, which Android needs for it', () => {
    expect(Object.keys(pkg.dependencies)).toContain('expo-system-ui');
  });
});
