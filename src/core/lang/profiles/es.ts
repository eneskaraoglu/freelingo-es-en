import type { LangProfile } from '../types';

// Spanish (neutral Latin American). docs/curriculum-es-en.md §7.

// Subject pronouns are usually dropped in Spanish, so "Soy estudiante" is as
// right as "Yo soy estudiante". Only pronouns that cannot be another word:
// unaccented "el" / "tu" are the article and the possessive.
const SUBJECT_PRONOUNS = ['yo', 'tú', 'él', 'ella', 'usted', 'nosotros', 'nosotras', 'ustedes', 'ellos', 'ellas', 'vosotros', 'vosotras'];

const MIN_STEM = 3;
const VERB_ENDINGS = ['arse', 'erse', 'irse', 'ar', 'er', 'ir'];

// "hablar" → "habl" (hablo, hablamos), "rojo" → "roj" (roja, rojos).
function stem(word: string): string {
  const ending = VERB_ENDINGS.find((e) => word.endsWith(e) && word.length - e.length >= MIN_STEM);
  if (ending) return word.slice(0, -ending.length);
  if (/[aeo]$/.test(word) && word.length > MIN_STEM) return word.slice(0, -1);
  return word;
}

export const es: LangProfile = {
  code: 'es',
  locale: 'es',
  dir: 'ltr',
  punctuation: /[.,!?;:"()\-–—¿¡«»]/g,
  fold: { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u' },
  typoFold: { ñ: 'n' },
  optionalLeadingWords: SUBJECT_PRONOUNS,
  stem,
};
