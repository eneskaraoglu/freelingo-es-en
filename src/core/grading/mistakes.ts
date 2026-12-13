import type { LangProfile } from '../lang/types';
import { normalizeAnswer } from './normalize';

export type CommonMistake = { answer: string; note: string };

// The note of the typical mistake the learner just made (content
// `commonMistakes`, docs/curriculum-es-en.md §5), compared after
// normalization; undefined for any other answer.
export function mistakeNote(
  given: string,
  mistakes: readonly CommonMistake[] | undefined,
  lang: LangProfile,
): { mistakeNote: string } | Record<string, never> {
  if (!mistakes?.length) return {};
  const norm = normalizeAnswer(given, lang);
  const hit = mistakes.find((m) => normalizeAnswer(m.answer, lang) === norm);
  return hit ? { mistakeNote: hit.note } : {};
}
