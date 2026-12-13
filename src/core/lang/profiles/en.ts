import type { LangProfile } from '../types';

// SPEC §6.3 step 5. Whole-word, lowercase keys; applied after lowercasing.
const CONTRACTIONS: Record<string, string> = {
  "don't": 'do not',
  "doesn't": 'does not',
  "didn't": 'did not',
  "isn't": 'is not',
  "aren't": 'are not',
  "wasn't": 'was not',
  "weren't": 'were not',
  "haven't": 'have not',
  "hasn't": 'has not',
  "can't": 'cannot',
  "won't": 'will not',
  "i'm": 'i am',
  "you're": 'you are',
  "we're": 'we are',
  "they're": 'they are',
  "he's": 'he is',
  "she's": 'she is',
  "it's": 'it is',
  "that's": 'that is',
  "what's": 'what is',
  "there's": 'there is',
  "i've": 'i have',
  "you've": 'you have',
  "we've": 'we have',
  "they've": 'they have',
  "i'll": 'i will',
  "you'll": 'you will',
  "he'll": 'he will',
  "she'll": 'she will',
  "we'll": 'we will',
  "they'll": 'they will',
  "i'd": 'i would',
  "let's": 'let us',
};

// Small words whose mix-ups are what beginners must learn: articles and
// pronouns (SPEC §6.4). his/her/their matter for speakers of languages with
// one possessive ("su" in Spanish, "onun" in Turkish).
const TARGET_WORDS = new Set(['a', 'an', 'the', 'he', 'she', 'it', 'his', 'her', 'their']);
// Endings that are grammar, not spelling: -s / -es (third person, plural)
// and -ed / -d (past tense; only when the longer word ends in -ed, so a
// dropped d in "friend" is still a typo).
const TARGET_ENDINGS = ['s', 'es', 'ed', 'd'];

function isLearningTarget(typed: string, expected: string): boolean {
  if (TARGET_WORDS.has(typed) || TARGET_WORDS.has(expected)) return true;
  return TARGET_ENDINGS.some((ending) => {
    const [shorter, longer] = typed.length < expected.length ? [typed, expected] : [expected, typed];
    return longer === shorter + ending && longer.endsWith(ending === 'd' ? 'ed' : ending);
  });
}

export const en: LangProfile = {
  code: 'en',
  locale: 'en',
  dir: 'ltr',
  punctuation: /[.,!?;:"()\-–—]/g,
  expand: (s) => s.replace(/[a-z]+'[a-z]+/g, (word) => CONTRACTIONS[word] ?? word).replace(/\bcan not\b/g, 'cannot'),
  isLearningTarget,
};
