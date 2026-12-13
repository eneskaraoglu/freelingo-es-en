// Step 1 of deriving a course for a new source language (docs/curriculum-es-en.md):
// take a reference course folder and keep ONLY its target-language
// (English) side. Every source-language field becomes a reference marker
// that names what has to be written in the new source language:
//
//   "__SOURCE__ item item.hello"      → that item's meaning
//   "__SOURCE__ text I am María."     → that target sentence, rendered in the source language
//   "__SOURCE__ texts I am María."    → (array field) all accepted renderings
//   "__SOURCE__ distractors"          → source-language distractor tiles, made up later
//
// The reference source-language text is read only to find which item a
// choice stands for; it is never copied or shown (CLAUDE.md: no
// translation from another pair's source language). Unit titles, can-do
// lines, guidebooks and notes are not carried over: they are written anew
// for the needs of the new learners (worksheet).

export const MARK = '__SOURCE__';

type Json = Record<string, unknown>;
type RefItem = { id: string; text: string; translations: string[]; pos?: string; cefr: string; variants?: string[] };
type RefExercise = Json & { id: string; type: string; itemIds: string[]; targetItemIds: string[] };
type RefUnit = Json & { id: string; sectionId: string; order: number; lessons: (Json & { id: string; exercises: RefExercise[]; newItemIds: string[] })[] };
type RefSection = { id: string; order: number; cefr: string; unitFiles: string[] };

export type RefCourse = {
  course: { id: string; sections: RefSection[] };
  items: { items: RefItem[] };
  units: Record<string, RefUnit>;
};

export type ExtractOptions = {
  pairId: string; // new course id, e.g. "es-en"
  sourceLang: string;
  targetLang: string;
  refTarget: string; // reference language keys, e.g. "en" ...
  refSource: string; // ... and "tr" (pairs{en,tr}, direction "en-tr" / "tr-en")
  sectionIds: string[]; // reference sections to take, e.g. ["en-tr.s1"]
  // Whole-word replacements in target-language text, for cultural
  // adaptation (e.g. names and places of the reference's learners).
  renames?: Record<string, string>;
};

export type Worksheet = {
  course: { title: string };
  sections: Record<string, { cefr: string; title: string }>;
  units: Record<string, { title: string; canDo: string; guidebook: string; english: string[] }>;
  items: Record<string, { text: string; pos?: string; translations: string[]; note?: string }>;
  texts: Record<string, string[]>; // target sentence → source renderings, first shown
  exercises: Record<string, { note?: string; commonMistakes?: { answer: string; note: string }[] }>;
};

const mark = (kind: string, value = '') => `${MARK} ${kind}${value ? ` ${value}` : ''}`;

function renamer(renames: Record<string, string>) {
  const entries = Object.entries(renames);
  if (entries.length === 0) return (s: string) => s;
  const re = new RegExp(`\\b(${entries.map(([k]) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'g');
  return (s: string) => s.replace(re, (m) => renames[m]!);
}

export function extractSkeleton(ref: RefCourse, opt: ExtractOptions) {
  const rename = renamer(opt.renames ?? {});
  const refPrefix = `${ref.course.id}.`;
  const newId = (id: string) => (id.startsWith(refPrefix) ? `${opt.pairId}.${id.slice(refPrefix.length)}` : id);
  const toTarget = `${opt.refSource}-${opt.refTarget}`; // reference direction answered in the target language
  const itemById = new Map(ref.items.items.map((i) => [i.id, i]));
  const sections = ref.course.sections.filter((s) => opt.sectionIds.includes(s.id));
  if (sections.length !== opt.sectionIds.length) throw new Error(`Unknown section in ${opt.sectionIds.join(', ')}`);

  // Only items the taken sections introduce: the new course has no others.
  const courseItems = new Set(sections.flatMap((s) => s.unitFiles.flatMap((f) => ref.units[f]?.lessons.flatMap((l) => l.newItemIds) ?? [])));
  const ws: Worksheet = { course: { title: '' }, sections: {}, units: {}, items: {}, texts: {}, exercises: {} };
  const text = (english: string) => {
    const t = rename(english);
    ws.texts[t] ??= [];
    return t;
  };
  const itemOrText = (english: string, itemIds: string[]) => {
    const t = rename(english);
    const item = itemIds.map((id) => itemById.get(id)).find((i) => i && rename(i.text) === t);
    return item ? mark('item', item.id) : mark('text', text(t));
  };

  // Which item a reference source-language choice stands for (never kept).
  const choiceItem = (choice: string, ex: RefExercise, unitItems: Set<string>) => {
    const candidates = ref.items.items.filter((i) => courseItems.has(i.id) && i.translations.includes(choice));
    return (
      candidates.find((i) => ex.itemIds.includes(i.id)) ?? candidates.find((i) => unitItems.has(i.id)) ?? candidates[0]
    )?.id;
  };

  const exercise = (ex: RefExercise, unitItems: Set<string>): Json => {
    const base: Json = {
      id: newId(ex.id),
      type: ex.type,
      itemIds: ex.itemIds,
      targetItemIds: ex.targetItemIds,
    };
    const dir = ex.direction === toTarget ? 'toTarget' : 'toSource';
    switch (ex.type) {
      case 'selectMeaning': {
        const choices = ex.choices as string[];
        const answerIndex = ex.answerIndex as number;
        if (dir === 'toTarget') {
          const answer = choices[answerIndex]!;
          return { ...base, direction: dir, prompt: itemOrText(answer, ex.targetItemIds), choices: choices.map(rename), answerIndex };
        }
        const marked = choices.map((c, i) => {
          const id = i === answerIndex ? ex.targetItemIds[0] : choiceItem(c, ex, unitItems);
          return id ? mark('item', id) : mark('distractor');
        });
        return { ...base, direction: dir, prompt: rename(ex.prompt as string), choices: marked, answerIndex };
      }
      case 'matchPairs': {
        const pairs = ex.pairs as Json[];
        return { ...base, pairs: pairs.map((p) => ({ itemId: p.itemId, target: rename(p[opt.refTarget] as string), source: mark('item', p.itemId as string) })) };
      }
      case 'wordBank': {
        if (dir === 'toTarget') {
          const answer = rename(ex.answer as string);
          return { ...base, direction: dir, prompt: itemOrText(answer, ex.targetItemIds), answer, distractors: (ex.distractors as string[]).map(rename) };
        }
        const prompt = rename(ex.prompt as string);
        return { ...base, direction: dir, prompt, answer: mark('first', text(prompt)), distractors: [mark('distractors')] };
      }
      case 'typeAnswer': {
        if (dir === 'toTarget') {
          const answers = (ex.answers as string[]).map(rename);
          return { ...base, direction: dir, prompt: itemOrText(answers[0]!, ex.targetItemIds), answers };
        }
        const prompt = rename(ex.prompt as string);
        const item = ex.targetItemIds.map((id) => itemById.get(id)).find((i) => i && rename(i.text) === prompt);
        return { ...base, direction: dir, prompt, answers: [item ? mark('items', item.id) : mark('texts', text(prompt))] };
      }
      case 'listenTap':
        return { ...base, answer: rename(ex.answer as string), distractors: (ex.distractors as string[]).map(rename), slowAudio: ex.slowAudio };
      case 'speak': {
        const t = rename(ex.text as string);
        return { ...base, text: t, ...(ex.translation ? { translation: itemOrText(t, ex.targetItemIds) } : {}) };
      }
      default:
        throw new Error(`extract-skeleton does not handle "${ex.type}" yet (${ex.id})`);
    }
  };

  const units: Record<string, Json> = {};
  for (const section of sections) {
    ws.sections[newId(section.id)] = { cefr: section.cefr, title: '' };
    for (const file of section.unitFiles) {
      const unit = ref.units[file];
      if (!unit) throw new Error(`Missing reference unit ${file}`);
      const unitItems = new Set(unit.lessons.flatMap((l) => l.newItemIds));
      units[file] = {
        id: newId(unit.id),
        sectionId: newId(unit.sectionId),
        order: unit.order,
        title: mark('unit'),
        canDo: mark('unit'),
        guidebook: mark('unit'),
        lessons: unit.lessons.map((l) => ({
          id: newId(l.id),
          order: l.order,
          kind: l.kind,
          newItemIds: l.newItemIds,
          exercises: l.exercises.map((e) => exercise(e, unitItems)),
        })),
      };
      const english = [...unitItems].map((id) => rename(itemById.get(id)?.text ?? id));
      ws.units[newId(unit.id)] = { title: '', canDo: '', guidebook: '', english };
    }
  }

  const items = [...courseItems]
    .filter((id) => itemById.has(id))
    .sort()
    .map((id) => {
      const i = itemById.get(id)!;
      ws.items[id] = { text: rename(i.text), ...(i.pos ? { pos: i.pos } : {}), translations: [] };
      return {
        id,
        text: rename(i.text),
        translations: [mark('items', id)],
        ...(i.variants ? { variants: i.variants.map(rename) } : {}),
        ...(i.pos ? { pos: i.pos } : {}),
        cefr: i.cefr,
      };
    });

  const course = {
    id: opt.pairId,
    fromLang: opt.sourceLang,
    toLang: opt.targetLang,
    title: mark('course'),
    contentVersion: 1,
    sections: sections.map((s) => ({ id: newId(s.id), order: s.order, cefr: s.cefr, title: mark('section'), unitFiles: s.unitFiles })),
  };
  return { files: { course, items: { items }, units }, worksheet: ws };
}
