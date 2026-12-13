// Step 2 (see extract.ts): put the source-language text written in a
// worksheet into the skeleton. Fails with the list of everything the
// worksheet still lacks, so nothing is left half-written.
import { MARK, type Worksheet } from './extract';

type Json = Record<string, unknown>;
export type Skeleton = { course: Json; items: { items: Json[] }; units: Record<string, Json> };

// Small deterministic hash, so the same skeleton always gets the same distractors.
function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

const wordsOf = (s: string) => s.toLocaleLowerCase().split(/\s+/).map((w) => w.replace(/^[¿¡"«(]+|[.,!?;:"»)]+$/g, '')).filter((w) => /\p{L}/u.test(w));

export function fillSkeleton(skeleton: Skeleton, ws: Worksheet) {
  const missing = new Set<string>();
  const one = (list: string[] | undefined, key: string) => {
    if (!list?.length || !list[0]) {
      missing.add(key);
      return `${MARK} missing`;
    }
    return list[0];
  };
  const item = (id: string) => one(ws.items[id]?.translations, `items.${id}`);
  const items = (id: string) => (ws.items[id]?.translations.length ? ws.items[id].translations : [one(undefined, `items.${id}`)]);
  const text = (t: string) => one(ws.texts[t], `texts["${t}"]`);
  const texts = (t: string) => (ws.texts[t]?.length ? ws.texts[t] : [one(undefined, `texts["${t}"]`)]);
  const free = (value: string | undefined, key: string) => {
    if (!value) missing.add(key);
    return value || `${MARK} missing`;
  };

  const resolve = (s: string): string => {
    if (!s.startsWith(MARK)) return s;
    const [, kind, ...rest] = s.split(' ');
    const value = rest.join(' ');
    if (kind === 'item') return item(value);
    if (kind === 'text' || kind === 'first') return text(value);
    throw new Error(`Unexpected marker "${s}"`);
  };
  const resolveList = (list: string[]): string[] =>
    list.flatMap((s) => {
      if (!s.startsWith(MARK)) return [s];
      const [, kind, ...rest] = s.split(' ');
      const value = rest.join(' ');
      if (kind === 'items') return items(value);
      if (kind === 'texts') return texts(value);
      return [resolve(s)];
    });

  const units: Record<string, Json> = {};
  for (const [file, unit] of Object.entries(skeleton.units)) {
    const uid = unit.id as string;
    const w = ws.units[uid];
    const lessons = unit.lessons as (Json & { exercises: Json[]; newItemIds: string[] })[];
    const unitItems = lessons.flatMap((l) => l.newItemIds);
    // Source-language words of this unit, for made-up distractor tiles.
    const unitWords = [...new Set(unitItems.flatMap((id) => (ws.items[id]?.translations[0] ? wordsOf(ws.items[id].translations[0]) : [])))];

    const exercise = (ex: Json): Json => {
      const out: Json = { ...ex };
      const id = ex.id as string;
      for (const key of ['prompt', 'answer', 'text', 'translation'] as const) {
        if (typeof out[key] === 'string') out[key] = resolve(out[key]);
      }
      if (Array.isArray(out.answers)) out.answers = resolveList(out.answers as string[]);
      if (Array.isArray(out.pairs)) out.pairs = (out.pairs as Json[]).map((p) => ({ ...p, source: resolve(p.source as string) }));
      if (Array.isArray(out.choices)) {
        const taken = new Set<string>();
        const resolved = (out.choices as string[]).map((c) => (c === `${MARK} distractor` ? c : resolve(c)));
        resolved.forEach((c) => taken.add(c));
        const pool = unitItems.map((i) => ws.items[i]?.translations[0]).filter((c): c is string => !!c && !taken.has(c));
        out.choices = resolved.map((c) => {
          if (c !== `${MARK} distractor`) return c;
          const pick = pool.splice(hash(id + taken.size) % Math.max(pool.length, 1), 1)[0] ?? one(undefined, `distractor for ${id}`);
          taken.add(pick);
          return pick;
        });
      }
      if (Array.isArray(out.distractors) && (out.distractors as string[])[0] === `${MARK} distractors`) {
        const answer = new Set(wordsOf(out.answer as string));
        const pool = unitWords.filter((w) => !answer.has(w));
        const picked: string[] = [];
        for (let n = 0; n < 3 && pool.length; n++) picked.push(pool.splice(hash(`${id}:${n}`) % pool.length, 1)[0]!);
        if (picked.length < 2) missing.add(`distractors for ${id}`);
        out.distractors = picked;
      }
      const extra = ws.exercises[id];
      if (extra?.note) out.note = extra.note;
      if (extra?.commonMistakes?.length) out.commonMistakes = extra.commonMistakes;
      return out;
    };

    units[file] = {
      ...unit,
      title: free(w?.title, `units.${uid}.title`),
      canDo: free(w?.canDo, `units.${uid}.canDo`),
      guidebook: free(w?.guidebook, `units.${uid}.guidebook`),
      lessons: lessons.map((l) => ({ ...l, exercises: l.exercises.map(exercise) })),
    };
  }

  const course = {
    ...skeleton.course,
    title: free(ws.course.title, 'course.title'),
    sections: (skeleton.course.sections as Json[]).map((s) => ({ ...s, title: free(ws.sections[s.id as string]?.title, `sections.${s.id as string}.title`) })),
  };
  const itemsFile = {
    items: skeleton.items.items.map((i) => {
      const w = ws.items[i.id as string];
      return { ...i, translations: resolveList(i.translations as string[]), ...(w?.note ? { note: w.note } : {}) };
    }),
  };
  return { files: { course, items: itemsFile, units }, missing: [...missing].sort() };
}
