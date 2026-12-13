// CEFR-J Wordlist rows → entries (docs/CONTENT_SOURCES.md has its license).
export type CefrEntry = { headword: string; pos: string; cefr: string };

export const CEFRJ_SOURCE = {
  dataset: 'CEFR-J', // the name used in items' source.dataset (SPEC §9)
  version: '1.6',
  citation: 'The CEFR-J Wordlist Version 1.6. Compiled by Yukio Tono, Tokyo University of Foreign Studies.',
  url: 'https://www.cefr-j.org/download.html',
};

const LEVELS = ['A1', 'A2', 'B1', 'B2'] as const;
export type CefrLevel = (typeof LEVELS)[number];

// The level asked for on the command line (A1 when none) and its "_sep" sheet.
export function levelSheet(arg: string | undefined): { level: CefrLevel; sheet: string } {
  const level = (arg ?? 'A1').toUpperCase() as CefrLevel;
  if (!LEVELS.includes(level)) throw new Error(`Level must be A1, A2, B1 or B2, got "${arg}"`);
  return { level, sheet: `${level}_sep` };
}

// npm run wordlist -- <xlsx> [level] [--missing]; the switch may come anywhere.
export function parseArgs(argv: readonly string[]): { xlsxPath: string | undefined; levelArg: string | undefined; missing: boolean } {
  const rest = argv.filter((a) => a !== '--missing');
  return { xlsxPath: rest[0], levelArg: rest[1], missing: rest.length !== argv.length };
}

// The words a level still needs, for choosing the words of new units
// (docs/phase11-course-expansion.md §2): "headword<TAB>pos" in list order.
export function missingReport(entries: readonly (CefrEntry & { inCourse: boolean })[]): { lines: string[]; summary: string } {
  const missing = entries.filter((e) => !e.inCourse);
  const covered = entries.length === 0 ? 100 : Math.round((100 * (entries.length - missing.length)) / entries.length);
  return {
    lines: missing.map((e) => `${e.headword}\t${e.pos}`),
    summary: `${missing.length} of ${entries.length} entries missing (${covered} % covered)`,
  };
}

// The first row names the columns; the order does not matter.
export function entriesFromRows(rows: string[][]): CefrEntry[] {
  const header = (rows[0] ?? []).map((h) => h.trim());
  const column = (name: string) => {
    const i = header.indexOf(name);
    if (i < 0) throw new Error(`Column "${name}" not found`);
    return i;
  };
  const [h, p, c] = [column('headword'), column('pos'), column('CEFR')];

  const seen = new Set<string>();
  const entries: CefrEntry[] = [];
  for (const row of rows.slice(1)) {
    const entry = { headword: (row[h] ?? '').trim(), pos: (row[p] ?? '').trim(), cefr: (row[c] ?? '').trim() };
    const key = `${entry.headword}\u0000${entry.pos}`;
    if (!entry.headword || seen.has(key)) continue;
    seen.add(key);
    entries.push(entry);
  }
  return entries;
}

// An entry is in the course when the course teaches every word of it: a
// one-word item counts only as its own part of speech ("am" the verb is not
// "am" = a.m.), the words of a phrase count as anything. Case matters, so
// abbreviations stay apart ("AM").
export function markCoverage(entries: CefrEntry[], course: readonly { text: string; pos?: string }[]) {
  const taught = new Map<string, Set<string> | 'any'>();
  for (const item of course) {
    const words = wordsIn(item.text);
    for (const word of words) {
      const pos = words.length === 1 && item.pos ? item.pos : undefined;
      const known = taught.get(word);
      if (known === 'any') continue;
      if (!pos) taught.set(word, 'any');
      else taught.set(word, new Set([...(known ?? []), pos]));
    }
  }
  const covers = (word: string, pos: string | undefined) => {
    const known = taught.get(word);
    return known === 'any' || (known !== undefined && (!pos || [...known].some((k) => samePos(k, pos))));
  };
  return entries.map((e) => {
    const words = wordsIn(e.headword);
    return { ...e, inCourse: words.every((w) => covers(w, words.length === 1 ? e.pos : undefined)) };
  });
}

// CEFR-J splits verbs into be-verb, do-verb, have-verb and modal auxiliary.
const samePos = (ours: string, theirs: string) =>
  ours === theirs || (ours === 'verb' && (theirs.endsWith('-verb') || theirs === 'modal auxiliary'));

const wordsIn = (text: string) =>
  text
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}'.]+$/gu, ''))
    .filter(Boolean);
