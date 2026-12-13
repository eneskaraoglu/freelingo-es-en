import raw from '../../../langpair.json';
import { langPair } from '../langPair';
import { parseLangPair, type LangPair } from '../langPairSchema';
import { t } from '../../features/strings';

const valid: LangPair = {
  sourceLang: 'es',
  targetLang: 'en',
  pairId: 'es-en',
  packageName: 'com.freelingo.es.en',
  ttsLocale: 'en-US',
  appName: t.appName,
  slug: 'freelingo-es-en',
  dbName: 'freelingo-es-en.db',
  signingPropPrefix: 'FREELINGO_ES_EN_UPLOAD',
  brandColor: '#1A6FD8',
  privacyPolicyUrl: 'https://example.org/privacy/',
  uiDirection: 'ltr',
  storeLocales: ['es-419', 'es-ES', 'en-US'],
};

describe('langpair.json', () => {
  it('is the es -> en pair', () => {
    expect(langPair).toMatchObject({
      sourceLang: 'es',
      targetLang: 'en',
      pairId: 'es-en',
      packageName: 'com.freelingo.es.en',
      ttsLocale: 'en-US',
      uiDirection: 'ltr',
    });
  });

  it('passes its own schema', () => {
    expect(() => parseLangPair(raw)).not.toThrow();
  });
});

describe('parseLangPair', () => {
  it('accepts a valid pair', () => {
    expect(parseLangPair(valid)).toEqual(valid);
  });

  it('requires pairId to be "<source>-<target>"', () => {
    expect(() => parseLangPair({ ...valid, pairId: 'en-es' })).toThrow(/pairId/);
  });

  it('requires the TTS locale to be in the target language', () => {
    expect(() => parseLangPair({ ...valid, ttsLocale: 'es-MX' })).toThrow(/ttsLocale/);
  });

  it('rejects the same source and target language', () => {
    expect(() => parseLangPair({ ...valid, targetLang: 'es', pairId: 'es-es', ttsLocale: 'es-MX' })).toThrow(/differ/);
  });

  it.each(['com.Freelingo.es', 'freelingo', 'com.freelingo.es-en', 'com.1freelingo.es'])(
    'rejects the Android package name %s',
    (packageName) => {
      expect(() => parseLangPair({ ...valid, packageName })).toThrow(/packageName/);
    },
  );

  it('requires an upper-case signing property prefix', () => {
    expect(() => parseLangPair({ ...valid, signingPropPrefix: 'freelingo_upload' })).toThrow(/signingPropPrefix/);
  });

  it('requires an https privacy policy URL', () => {
    expect(() => parseLangPair({ ...valid, privacyPolicyUrl: 'http://example.org/' })).toThrow(/privacyPolicyUrl/);
  });

  it('accepts a right-to-left source language', () => {
    expect(parseLangPair({ ...valid, sourceLang: 'ar', pairId: 'ar-en', uiDirection: 'rtl' }).uiDirection).toBe('rtl');
  });
});
