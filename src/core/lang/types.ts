// Everything the app needs to know about one language to grade answers in
// it and to show it (SPEC §6.3, §6.4). One file per language in profiles/;
// langpair.json picks the source and target profiles.
export type LangProfile = {
  code: string; // ISO 639, e.g. "es"
  locale: string; // for toLocaleLowerCase
  dir: 'ltr' | 'rtl';
  // Characters that count as spaces when answers are compared.
  punctuation: RegExp;
  // Runs on the lower-cased answer before punctuation is removed,
  // e.g. English contractions ("don't" → "do not").
  expand?: (lowerCased: string) => string;
  // Letters a learner may type without their diacritic: graded correct with
  // a notice showing the right spelling (a keyboard problem, not a memory
  // problem), e.g. Spanish á → a.
  fold?: Readonly<Record<string, string>>;
  // Letters whose plain form counts as a typo in any word length, e.g.
  // Spanish ñ → n.
  typoFold?: Readonly<Record<string, string>>;
  // Words an accepted answer may start with that the learner may leave
  // out, e.g. Spanish subject pronouns ("Yo soy" = "Soy").
  optionalLeadingWords?: readonly string[];
  // The part of a dictionary form that inflected words start with, for
  // word hints (Spanish "hablar" → "habl" matches "hablo"). Default: the
  // word itself (fits suffixing languages such as Turkish).
  stem?: (dictionaryForm: string) => string;
  // A difference between two words that is a learning target in this
  // language and so never forgiven as a typo, e.g. English a/an, -s, -ed.
  isLearningTarget?: (typed: string, expected: string) => boolean;
};
