import type { GradeResult } from '../srs/ratings';

// What grading one answer produces (SPEC §6.1). `itemResults` is set by
// exercises that grade each item separately, like matchPairs (§6.2).
export type GradeOutcome = {
  result: GradeResult;
  usedHint: boolean;
  correctAnswer?: string;
  fixedAnswer?: string; // correctWithTypo: the answer with the typo corrected
  itemResults?: Record<string, GradeResult>;
  message?: string; // short extra result, e.g. "3/4" pairs right first try
  questionsRight?: string; // reading: "2/3" questions right
  typoWords?: string[]; // correctWithTypo: the corrected words (§6.5)
  mistakeNote?: string; // wrong: explanation of a typical mistake (content commonMistakes)
  diacriticsFallback?: boolean; // typed without the language's diacritics, e.g. Spanish á (§6.4)
  // The learner's own rating of a speaking exercise (§6.9). Practice only:
  // no memory rating, no accuracy or XP effect, never repeated.
  selfCheck?: 'good' | 'retry';
};
