import type { LangProfile } from '../lang/types';

// SPEC §6.3: answers are compared after Unicode NFC, straight quotes,
// lower-casing with the language's rules, its expansions (English
// contractions), and with punctuation and extra spaces removed. Accents are
// kept; forgiving them is the grader's job (typeAnswer.ts).
export function normalizeAnswer(text: string, lang: LangProfile): string {
  let s = text
    .normalize('NFC')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .toLocaleLowerCase(lang.locale);

  if (lang.expand) s = lang.expand(s);

  return s
    .replace(lang.punctuation, ' ')
    .replace(/(^|\s)'+|'+(?=\s|$)/g, '$1') // apostrophes only survive inside words
    .replace(/\s+/g, ' ')
    .trim();
}

export const wordsOf = (text: string, lang: LangProfile): string[] =>
  normalizeAnswer(text, lang).split(' ').filter(Boolean);
