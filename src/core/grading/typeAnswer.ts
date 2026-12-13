import type { Exercise } from '../content/schema';
import { foldText } from '../lang/fold';
import { answerSide, profileOf, type LangSide } from '../lang/pair';
import type { LangProfile } from '../lang/types';
import { editDistance } from './editDistance';
import { mistakeNote } from './mistakes';
import { normalizeAnswer } from './normalize';
import type { GradeOutcome } from './types';

type TypeAnswer = Extract<Exercise, { type: 'typeAnswer' }>;
// Every word the course teaches, per side of the pair (courseWords.ts).
export type CourseWords = Readonly<Record<LangSide, ReadonlySet<string>>>;

// SPEC §6.4 constants.
const MIN_TYPO_WORD_LENGTH = 5;
const MAX_TYPO_WORDS = 2;

type Accepted = { original: string; norm: string };
type WordMatch = 'same' | 'diacritics' | 'typo' | null;

// The accepted answers, normalized; plus each one without a leading word the
// language lets learners drop (Spanish "Yo soy …" also accepts "Soy …").
// The typed answer itself is never shortened, so a wrong pronoun stays wrong.
function acceptedAnswers(answers: readonly string[], lang: LangProfile): Accepted[] {
  return answers.flatMap((original) => {
    const norm = normalizeAnswer(original, lang);
    const [first, ...rest] = norm.split(' ');
    const optional = rest.length > 0 && first !== undefined && lang.optionalLeadingWords?.includes(first);
    return optional ? [{ original, norm }, { original, norm: rest.join(' ') }] : [{ original, norm }];
  });
}

// Is `typed` an acceptable typo of `expected` (both folded)? Learning
// targets of the language are always strict (§6.4).
function isTypo(typed: string, expected: string, lang: LangProfile, isCourseWord: boolean): boolean {
  if (lang.isLearningTarget?.(typed, expected)) return false;
  if ([...expected].length < MIN_TYPO_WORD_LENGTH) return false;
  if (isCourseWord) return false; // another real word, e.g. horse/house
  return editDistance(typed, expected) <= 1;
}

function compareWord(typed: string, expected: string, lang: LangProfile, words: ReadonlySet<string>): WordMatch {
  if (typed === expected) return 'same';
  const t = foldText(typed, lang.fold);
  const e = foldText(expected, lang.fold);
  if (t === e) return 'diacritics';
  const isCourseWord = words.has(typed) || words.has(t);
  if (!isCourseWord && lang.typoFold && foldText(t, lang.typoFold) === foldText(e, lang.typoFold)) return 'typo';
  return isTypo(t, e, lang, isCourseWord) ? 'typo' : null;
}

export function gradeTypeAnswer(
  exercise: TypeAnswer,
  typedText: string,
  options: { courseWords: CourseWords; usedHint: boolean },
): GradeOutcome {
  const side = answerSide(exercise.direction);
  const lang = profileOf(side);
  const words = options.courseWords[side];
  const base = { usedHint: options.usedHint, correctAnswer: exercise.answers[0] };
  const typed = normalizeAnswer(typedText, lang);
  if (!typed) return { ...base, result: 'wrong' };

  const accepted = acceptedAnswers(exercise.answers, lang);
  if (accepted.some((a) => a.norm === typed)) return { ...base, result: 'correct' };

  // Same number of words, compared word by word: missing diacritics are
  // forgiven with a notice, up to 2 typo words; fewest typos wins.
  const typedWords = typed.split(' ');
  let best: (Accepted & { typoWords: string[]; diacritics: boolean }) | null = null;
  for (const a of accepted) {
    const expectedWords = a.norm.split(' ');
    if (expectedWords.length !== typedWords.length) continue;
    const typoWords: string[] = [];
    let diacritics = false;
    let ok = true;
    expectedWords.forEach((expected, i) => {
      const match = compareWord(typedWords[i]!, expected, lang, words);
      if (match === null) ok = false;
      else if (match === 'typo') typoWords.push(expected);
      else if (match === 'diacritics') diacritics = true;
    });
    if (ok && typoWords.length <= MAX_TYPO_WORDS && (!best || typoWords.length < best.typoWords.length)) {
      best = { ...a, typoWords, diacritics };
    }
  }
  if (!best) return { ...base, result: 'wrong', ...mistakeNote(typed, exercise.commonMistakes, lang) };

  const notice = best.diacritics ? { diacriticsFallback: true } : {};
  if (best.typoWords.length === 0) return { ...base, result: 'correct', ...notice };
  return { ...base, result: 'correctWithTypo', fixedAnswer: best.original, typoWords: best.typoWords, ...notice };
}
