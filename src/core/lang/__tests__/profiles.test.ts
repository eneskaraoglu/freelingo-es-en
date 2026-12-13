import { langPair } from '../../../config/langPair';
import { answerSide, profileOf, sourceLang, targetLang } from '../pair';
import { getProfile, profiles } from '../registry';

describe('language profiles', () => {
  it('has a profile for both languages of the pair', () => {
    expect(sourceLang.code).toBe(langPair.sourceLang);
    expect(targetLang.code).toBe(langPair.targetLang);
  });

  it('names each profile by its own code', () => {
    for (const [code, profile] of Object.entries(profiles)) expect(profile.code).toBe(code);
  });

  it('explains how to add a missing language', () => {
    expect(() => getProfile('xx')).toThrow(/src\/core\/lang\/profiles\/xx\.ts/);
  });

  it('maps a side of the pair to its profile', () => {
    expect(profileOf('source')).toBe(sourceLang);
    expect(profileOf('target')).toBe(targetLang);
  });

  it('knows in which language an exercise is answered', () => {
    // 'toTarget' / 'es-en' are the legacy direction names (prompt-answer):
    // source prompt → target answer, and target prompt → source answer.
    expect(answerSide('toTarget')).toBe('target');
    expect(answerSide('toSource')).toBe('source');
  });

  it('marks text direction for right-to-left source languages later', () => {
    expect(sourceLang.dir).toBe('ltr');
    expect(targetLang.dir).toBe('ltr');
  });
});
