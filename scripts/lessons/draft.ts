import type { ContentItem, CourseFiles, Exercise, LessonFile, UnitFile } from '../../src/core/content/schema';
import { sourceLang } from '../../src/core/lang/pair';
import { seededShuffle } from '../../src/core/shuffle';

// Draft exercises for a unit (docs/phase6-course-plan.md §3). For every learn
// lesson: a selectMeaning per new word (directions take turns) and one
// matchPairs, then the author's own exercises, then two typeAnswer. The unit
// review gets matchPairs covering every word, selectMeaning and typeAnswer.
// Drafts have IDs ending in ".gNN"; a rerun replaces only those, so
// hand-written exercises are never touched. A lesson written fully by hand
// (10+ exercises, no drafts) is left alone.

const DRAFT_ID = /\.g\d\d$/;
const FULL_LESSON = 10;
const REVIEW_SIZE = 15;
const TYPED_IN_REVIEW = 3;
const SECTION_SAMPLE = 25;

const sectionWords = (files: CourseFiles, sectionId: string) =>
  (files.course.sections.find((s) => s.id === sectionId)?.unitFiles ?? []).flatMap(
    (name) => files.units[name]?.lessons.flatMap((l) => l.newItemIds) ?? [],
  );

type Draft = Exercise extends infer E ? (E extends Exercise ? Omit<E, 'id'> : never) : never;

export function draftUnit(files: CourseFiles, unitFile: string): UnitFile {
  const unit = files.units[unitFile];
  if (!unit) throw new Error(`${unitFile} not found`);
  const items = new Map(files.items.items.map((i) => [i.id, i]));
  const word = (id: string) => {
    const found = items.get(id);
    if (!found) throw new Error(`${id} is not in items.json`);
    return found;
  };

  // Words taught before this unit, in course order.
  const earlier: string[] = [];
  for (const name of files.course.sections.flatMap((s) => s.unitFiles)) {
    if (name === unitFile) break;
    files.units[name]?.lessons.forEach((l) => earlier.push(...l.newItemIds));
  }

  const taught = [...earlier];
  const lessons = unit.lessons.map((lesson): LessonFile => {
    taught.push(...lesson.newItemIds);
    const own = lesson.exercises.filter((e) => !DRAFT_ID.test(e.id));
    if (own.length === lesson.exercises.length && own.length >= FULL_LESSON) return lesson;
    const pool = taught.map(word);
    const unitWords = unit.lessons.flatMap((l) => l.newItemIds).map(word);
    // A section review samples words from every unit of the section.
    const reviewWords =
      lesson.kind === 'sectionReview'
        ? seededShuffle(sectionWords(files, unit.sectionId).map(word), lesson.id).slice(0, SECTION_SAMPLE)
        : unitWords;
    const [before, after] =
      lesson.kind === 'learn'
        ? learnDrafts(lesson, lesson.newItemIds.map(word), pool, earlier.map(word))
        : reviewDrafts(lesson, reviewWords, pool, REVIEW_SIZE - own.length);
    let n = 0;
    const withId = (d: Draft) => ({ id: `${lesson.id}.g${String(++n).padStart(2, '0')}`, ...d }) as Exercise;
    const drafted = before.map(withId);
    const spoken = lesson.kind === 'learn' ? [speakDraft(own)].filter((d): d is Draft => !!d).map(withId) : [];
    const typed = after.map(withId);
    return { ...lesson, exercises: [...drafted, ...own, ...spoken, ...typed] };
  });
  return { ...unit, lessons };
}

function learnDrafts(lesson: LessonFile, fresh: ContentItem[], pool: ContentItem[], earlier: ContentItem[]): [Draft[], Draft[]] {
  const recognition: Draft[] = [];
  fresh.forEach((w, i) => {
    const d = selectMeaning(w, i % 2 === 0 ? 'toSource' : 'toTarget', pool, `${lesson.id}.${w.id}`);
    if (d) recognition.push(d);
  });
  const filler = seededShuffle(earlier, lesson.id);
  const match = matchPairs(fresh.slice(0, 5), filler);
  if (match) recognition.push(match);

  const [a, b] = seededShuffle(fresh.filter(typeable), `${lesson.id}.typed`);
  const typed = [a && typeAnswer(a, 'toTarget', pool), b && typeAnswer(b, 'toSource', pool)].filter((d): d is Draft => !!d);
  return [recognition, typed];
}

// `room`: how many drafts fit beside the hand-written exercises. Covering
// every word (matchPairs) comes first, then typed answers, then the rest.
function reviewDrafts(lesson: LessonFile, unitWords: ContentItem[], pool: ContentItem[], room: number): [Draft[], Draft[]] {
  const recognition: Draft[] = [];
  // matchPairs of 4–5 words that together cover the whole unit.
  const groups = Math.ceil(unitWords.length / 5);
  for (let g = 0; g < groups; g++) {
    const group = unitWords.filter((_, i) => i % groups === g);
    const filler = unitWords.filter((w) => !group.includes(w));
    const match = matchPairs(group, filler);
    if (match) recognition.push(match);
  }
  const typedCount = Math.max(0, Math.min(TYPED_IN_REVIEW, room - recognition.length));
  seededShuffle(unitWords, lesson.id)
    .slice(0, Math.max(0, room - recognition.length - typedCount))
    .forEach((w, i) => {
      const d = selectMeaning(w, i % 2 === 0 ? 'toTarget' : 'toSource', pool, `${lesson.id}.${w.id}`);
      if (d) recognition.push(d);
    });
  const typed = seededShuffle(unitWords.filter(typeable), `${lesson.id}.typed`)
    .slice(0, typedCount)
    .map((w, i) => typeAnswer(w, i % 2 === 0 ? 'toTarget' : 'toSource', pool));
  return [recognition, typed];
}

// Say aloud one of the lesson's hand-written English sentences: one the
// learner has heard (listenTap) first, else one they built (wordBank).
function speakDraft(own: Exercise[]): Draft | null {
  const heard = own.find((e) => e.type === 'listenTap');
  const built = own.find((e) => e.type === 'wordBank' && e.direction === 'toTarget');
  if (heard?.type === 'listenTap') {
    return { type: 'speak', itemIds: heard.itemIds, targetItemIds: heard.targetItemIds, text: heard.answer };
  }
  if (built?.type === 'wordBank') {
    return { type: 'speak', itemIds: built.itemIds, targetItemIds: built.targetItemIds, text: built.answer, translation: built.prompt };
  }
  return null;
}

// Three choices; wrong ones are other taught words, the same part of speech
// first, never a word that is also a right answer.
function selectMeaning(w: ContentItem, direction: 'toSource' | 'toTarget', pool: ContentItem[], seed: string): Draft | null {
  const shown = (x: ContentItem) => (direction === 'toSource' ? x.translations[0]! : x.text);
  const answer = shown(w);
  const rightAnswers = new Set((direction === 'toSource' ? w.translations : [w.text]).map((s) => s.toLocaleLowerCase(sourceLang.locale)));
  const others = pool.filter(
    (x) => x.id !== w.id && !sameMeaning(x, w) && !rightAnswers.has(shown(x).toLocaleLowerCase(sourceLang.locale)),
  );
  const ordered = [
    ...seededShuffle(others.filter((x) => x.pos === w.pos), seed),
    ...seededShuffle(others.filter((x) => x.pos !== w.pos), seed),
  ];
  const wrong = [...new Set(ordered.map(shown))].slice(0, 2);
  if (wrong.length < 2) return null;
  const choices = seededShuffle([answer, ...wrong], seed);
  return {
    type: 'selectMeaning',
    itemIds: [w.id],
    targetItemIds: [w.id],
    direction,
    prompt: direction === 'toSource' ? w.text : w.translations[0]!,
    choices,
    answerIndex: choices.indexOf(answer),
  };
}

// The targets, topped up to 4 pairs from `filler`. Words that share a
// meaning (hello / hi) never sit in the same exercise.
function matchPairs(targets: ContentItem[], filler: ContentItem[]): Draft | null {
  const all: ContentItem[] = [];
  for (const w of [...targets, ...filler]) {
    const isFiller = !targets.includes(w);
    if (isFiller && all.length >= 4) break;
    if (!all.some((x) => sameMeaning(x, w))) all.push(w);
  }
  const kept = targets.filter((w) => all.includes(w));
  if (all.length < 4 || kept.length === 0) return null;
  return {
    type: 'matchPairs',
    itemIds: all.map((w) => w.id),
    targetItemIds: kept.map((w) => w.id),
    pairs: all.map((w) => ({ itemId: w.id, target: w.text, source: w.translations[0]! })),
  };
}

const sameMeaning = (a: ContentItem, b: ContentItem) =>
  a.translations.some((t) => b.translations.some((u) => t.toLocaleLowerCase(sourceLang.locale) === u.toLocaleLowerCase(sourceLang.locale)));

// Grammar items ("am" = "(ben) -im") have no word to type.
const typeable = (w: ContentItem) => /^[\p{L}\p{N}' ]+$/u.test(w.translations[0]!);

// Typed English accepts the word, its variants and every taught word with
// the same meaning ("anne" → mom, mum, mother).
function typeAnswer(w: ContentItem, direction: 'toSource' | 'toTarget', pool: ContentItem[]): Draft {
  const prompt = direction === 'toTarget' ? w.translations[0]! : w.text;
  const same = pool.filter((x) => x.id !== w.id && x.translations.some((t) => t.toLocaleLowerCase(sourceLang.locale) === prompt.toLocaleLowerCase(sourceLang.locale)));
  const english = [w, ...same].flatMap((x) => [x.text, ...(x.variants ?? [])]);
  return {
    type: 'typeAnswer',
    itemIds: [w.id],
    targetItemIds: [w.id],
    direction,
    prompt,
    answers: direction === 'toTarget' ? [...new Set(english)] : [...w.translations],
  };
}

// Same layout as the hand-written unit files: one exercise per line, the
// pairs of a matchPairs one per line.
export function formatUnit(unit: UnitFile): string {
  const top = Object.entries(unit).map(([key, value]) =>
    key === 'lessons' ? `  "lessons": [\n${unit.lessons.map(formatLesson).join(',\n')}\n  ]` : `  ${inline(key)}: ${inline(value)}`,
  );
  return `{\n${top.join(',\n')}\n}\n`;
}

function formatLesson(lesson: LessonFile): string {
  const lines = Object.entries(lesson).map(([key, value]) => {
    if (key !== 'exercises') return `      ${inline(key)}: ${inline(value)}`;
    if (lesson.exercises.length === 0) return '      "exercises": []';
    return `      "exercises": [\n${lesson.exercises.map(formatExercise).join(',\n')}\n      ]`;
  });
  return `    {\n${lines.join(',\n')}\n    }`;
}

function formatExercise(exercise: Exercise): string {
  const fields = Object.entries(exercise).map(([key, value]) =>
    key === 'pairs' && Array.isArray(value)
      ? `"pairs": [\n${value.map((p) => `          ${inline(p)}`).join(',\n')}\n        ]`
      : `${inline(key)}: ${inline(value)}`,
  );
  return `        { ${fields.join(', ')} }`;
}

function inline(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(inline).join(', ')}]`;
  if (value !== null && typeof value === 'object') {
    const entries = Object.entries(value).map(([k, v]) => `${inline(k)}: ${inline(v)}`);
    return entries.length ? `{ ${entries.join(', ')} }` : '{}';
  }
  return JSON.stringify(value);
}
