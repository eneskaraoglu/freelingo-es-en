/**
 * @jest-environment node
 */
import { entriesFromRows, levelSheet, markCoverage, missingReport, parseArgs } from '../cefrj';

describe('entriesFromRows', () => {
  it('reads headword, part of speech and level by column name', () => {
    const rows = [
      ['headword', 'pos', 'CEFR', 'CoreInventory 1'],
      [' hello ', 'interjection', 'A1', 'x'],
      ['about', 'preposition', 'A1'],
    ];
    expect(entriesFromRows(rows)).toEqual([
      { headword: 'hello', pos: 'interjection', cefr: 'A1' },
      { headword: 'about', pos: 'preposition', cefr: 'A1' },
    ]);
  });

  it('skips empty rows and repeated headword + part of speech', () => {
    const rows = [
      ['CEFR', 'headword', 'pos'],
      ['A1', 'a', 'determiner'],
      [],
      ['A1', '', 'noun'],
      ['A1', 'a', 'determiner'],
      ['A1', 'a', 'noun'],
    ];
    expect(entriesFromRows(rows).map((e) => `${e.headword}/${e.pos}`)).toEqual(['a/determiner', 'a/noun']);
  });

  it('fails clearly when a column is missing', () => {
    expect(() => entriesFromRows([['headword', 'CEFR']])).toThrow('Column "pos" not found');
  });
});

describe('markCoverage', () => {
  const course = [
    { text: 'hello', pos: 'interjection' },
    { text: 'thank you', pos: 'phrase' },
    { text: 'am', pos: 'verb' },
  ];
  const marked = (headword: string, pos: string) => markCoverage([{ headword, pos, cefr: 'A1' }], course)[0]!.inCourse;

  it('marks a word the course teaches as the same part of speech', () => {
    expect(marked('hello', 'interjection')).toBe(true);
    expect(marked('am', 'be-verb')).toBe(true); // "verb" covers be/do/have verbs
    expect(marked('am', 'adverb')).toBe(false); // a.m., not "I am"
    expect(marked('apple', 'noun')).toBe(false);
  });

  it('counts the words of a taught phrase, whatever their part of speech', () => {
    expect(marked('thank', 'verb')).toBe(true);
    expect(marked('thank you', 'interjection')).toBe(true);
  });

  it('compares case, so abbreviations stay apart', () => {
    expect(marked('AM', 'adverb')).toBe(false);
    expect(marked('Hello', 'interjection')).toBe(false);
  });
});

describe('levelSheet', () => {
  it('maps a CEFR level to its one-headword-per-row sheet, A1 by default', () => {
    expect(levelSheet(undefined)).toEqual({ level: 'A1', sheet: 'A1_sep' });
    expect(levelSheet('a2')).toEqual({ level: 'A2', sheet: 'A2_sep' });
    expect(levelSheet('B2')).toEqual({ level: 'B2', sheet: 'B2_sep' });
  });

  it('rejects levels the word list does not have', () => {
    expect(() => levelSheet('C1')).toThrow('A1, A2, B1 or B2');
  });
});

describe('parseArgs (npm run wordlist -- <xlsx> [level] [--missing])', () => {
  it('reads the file, the level and the --missing switch in any order', () => {
    expect(parseArgs(['list.xlsx'])).toEqual({ xlsxPath: 'list.xlsx', levelArg: undefined, missing: false });
    expect(parseArgs(['list.xlsx', 'B1', '--missing'])).toEqual({ xlsxPath: 'list.xlsx', levelArg: 'B1', missing: true });
    expect(parseArgs(['--missing', 'list.xlsx', 'a2'])).toEqual({ xlsxPath: 'list.xlsx', levelArg: 'a2', missing: true });
  });
});

describe('missingReport', () => {
  const entries = [
    { headword: 'area', pos: 'noun', cefr: 'A2', inCourse: false },
    { headword: 'apple', pos: 'noun', cefr: 'A1', inCourse: true },
    { headword: 'among', pos: 'preposition', cefr: 'A2', inCourse: false },
  ];

  it('lists only the words the course does not teach yet, in list order, with their part of speech', () => {
    expect(missingReport(entries).lines).toEqual(['area	noun', 'among	preposition']);
  });

  it('sums up coverage', () => {
    expect(missingReport(entries).summary).toBe('2 of 3 entries missing (33 % covered)');
  });

  it('handles an empty list', () => {
    expect(missingReport([]).summary).toBe('0 of 0 entries missing (100 % covered)');
  });
});
