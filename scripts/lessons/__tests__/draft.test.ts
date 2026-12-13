/**
 * @jest-environment node
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { ContentItem, CourseFiles, Exercise, UnitFile } from '../../../src/core/content/schema';
import { validateCourse } from '../../../src/core/content/validate';
import { langPair } from '../../../src/config/langPair';
import { draftUnit, formatUnit } from '../draft';

const item = (key: string, text: string, tr: string[], pos: string): ContentItem => ({
  id: `item.${key}`,
  text,
  translations: tr,
  pos,
  cefr: 'preA1',
});

const items = [
  item('red', 'red', ['kırmızı'], 'adjective'),
  item('blue', 'blue', ['mavi'], 'adjective'),
  item('green', 'green', ['yeşil'], 'adjective'),
  item('one', 'one', ['bir'], 'number'),
  item('two', 'two', ['iki'], 'number'),
  item('three', 'three', ['üç'], 'number'),
  item('book', 'book', ['kitap'], 'noun'),
  item('pen', 'pen', ['kalem', 'tükenmez kalem'], 'noun'),
  item('bag', 'bag', ['çanta'], 'noun'),
  item('key', 'key', ['anahtar'], 'noun'),
];

// A unit as an author starts it: lessons with their new words, no exercises
// yet, except one hand-written sentence exercise in lesson 2.
function files(): CourseFiles {
  const unit: UnitFile = {
    id: 'es-en.u01',
    sectionId: 'es-en.s1',
    order: 1,
    title: 'Renkler',
    canDo: 'Renkleri söyleyebilirim.',
    guidebook: '',
    lessons: [
      {
        id: 'es-en.u01.l01',
        order: 1,
        kind: 'learn',
        newItemIds: ['item.red', 'item.blue', 'item.green', 'item.one', 'item.two', 'item.three'],
        exercises: [],
      },
      {
        id: 'es-en.u01.l02',
        order: 2,
        kind: 'learn',
        newItemIds: ['item.book', 'item.pen', 'item.bag', 'item.key'],
        exercises: [
          {
            id: 'es-en.u01.l02.e01',
            type: 'wordBank',
            itemIds: ['item.red', 'item.book'],
            targetItemIds: ['item.book'],
            direction: 'toTarget',
            prompt: 'Kırmızı kitap',
            answer: 'red book',
            distractors: ['pen', 'blue'],
          },
        ],
      },
      { id: 'es-en.u01.l03', order: 3, kind: 'unitReview', newItemIds: [], exercises: [] },
    ],
  };
  return {
    course: {
      id: 'es-en',
      fromLang: 'es',
      toLang: 'en',
      title: 'İngilizce',
      contentVersion: 1,
      sections: [{ id: 'es-en.s1', order: 1, cefr: 'preA1', title: 'Başlangıç', unitFiles: ['u01.json'] }],
    },
    items: { items },
    units: { 'u01.json': unit },
  };
}

const byId = new Map(items.map((i) => [i.id, i]));
const lessonOf = (unit: UnitFile, n: number) => unit.lessons[n - 1]!;
const ofType = <T extends Exercise['type']>(list: Exercise[], type: T) =>
  list.filter((e): e is Extract<Exercise, { type: T }> => e.type === type);

describe('draftUnit – learn lessons', () => {
  const unit = draftUnit(files(), 'u01.json');
  const l1 = lessonOf(unit, 1).exercises;

  it('asks the meaning of every new word, both directions taking turns', () => {
    const select = ofType(l1, 'selectMeaning');
    expect(select.map((e) => e.targetItemIds[0])).toEqual(lessonOf(unit, 1).newItemIds);
    expect(select.map((e) => e.direction)).toEqual(['toSource', 'toTarget', 'toSource', 'toTarget', 'toSource', 'toTarget']);
    for (const e of select) {
      const word = byId.get(e.targetItemIds[0]!)!;
      const [prompt, answer] = e.direction === 'toSource' ? [word.text, word.translations[0]] : [word.translations[0], word.text];
      expect(e.prompt).toBe(prompt);
      expect(e.choices[e.answerIndex]).toBe(answer);
      expect(e.choices).toHaveLength(3);
      expect(new Set(e.choices).size).toBe(3);
    }
  });

  it('takes wrong choices only from words taught so far, the same part of speech first', () => {
    const taughtByLesson1 = new Set(lessonOf(unit, 1).newItemIds.map((id) => byId.get(id)!.text));
    for (const e of ofType(l1, 'selectMeaning').filter((x) => x.direction === 'toTarget')) {
      e.choices.forEach((c) => expect(taughtByLesson1.has(c)).toBe(true));
      const pos = byId.get(e.targetItemIds[0]!)!.pos;
      const sameKind = [...byId.values()].filter((i) => i.pos === pos).map((i) => i.text);
      e.choices.forEach((c) => expect(sameKind).toContain(c));
    }
  });

  it('adds one matching exercise of 4–5 new words', () => {
    const [match, ...more] = ofType(l1, 'matchPairs');
    expect(more).toHaveLength(0);
    expect(match!.pairs.length).toBeGreaterThanOrEqual(4);
    expect(match!.pairs.length).toBeLessThanOrEqual(5);
    match!.pairs.forEach((p) => expect(p.source).toBe(byId.get(p.itemId)!.translations[0]));
  });

  it('ends with two typed answers, one each way', () => {
    const typed = l1.slice(-2);
    expect(typed.map((e) => e.type)).toEqual(['typeAnswer', 'typeAnswer']);
    const [toEnglish, toTurkish] = ofType(typed, 'typeAnswer');
    expect(toEnglish!.direction).toBe('toTarget');
    expect(toEnglish!.answers).toEqual([byId.get(toEnglish!.targetItemIds[0]!)!.text]);
    expect(toTurkish!.direction).toBe('toSource');
    expect(toTurkish!.answers).toEqual(byId.get(toTurkish!.targetItemIds[0]!)!.translations);
  });

  it('fills a short lesson\'s matching exercise with earlier words', () => {
    const [match] = ofType(lessonOf(unit, 2).exercises, 'matchPairs');
    expect(match!.pairs.length).toBeGreaterThanOrEqual(4);
    expect(match!.targetItemIds).toEqual(lessonOf(unit, 2).newItemIds);
  });

  it('keeps hand-written exercises between the recognition drafts and the typed answers', () => {
    const l2 = lessonOf(unit, 2).exercises;
    const i = l2.findIndex((e) => e.id === 'es-en.u01.l02.e01');
    expect(i).toBeGreaterThan(0);
    expect(l2.slice(i + 1).map((e) => e.type)).toEqual(['speak', 'typeAnswer', 'typeAnswer']);
    expect(l2.filter((e) => e.id !== 'es-en.u01.l02.e01').every((e) => /\.g\d\d$/.test(e.id))).toBe(true);
  });
});

describe('draftUnit – speaking', () => {
  const unit = draftUnit(files(), 'u01.json');

  it("adds one speaking exercise for the lesson's hand-written English sentence, before the typed answers", () => {
    const l2 = lessonOf(unit, 2).exercises;
    const speak = ofType(l2, 'speak');
    expect(speak).toHaveLength(1);
    expect(speak[0]).toMatchObject({ text: 'red book', translation: 'Kırmızı kitap', targetItemIds: ['item.book'] });
    const at = l2.indexOf(speak[0]!);
    expect(l2[at - 1]!.id).toBe('es-en.u01.l02.e01');
    expect(l2.slice(at + 1).map((e) => e.type)).toEqual(['typeAnswer', 'typeAnswer']);
  });

  it('prefers a listening sentence, and adds none without an English sentence or in the unit review', () => {
    const f = files();
    f.units['u01.json']!.lessons[1]!.exercises.push({
      id: 'es-en.u01.l02.e02',
      type: 'listenTap',
      itemIds: ['item.two', 'item.pen'],
      targetItemIds: ['item.pen'],
      answer: 'two pens',
      distractors: ['pen', 'red'],
      slowAudio: true,
    });
    expect(ofType(lessonOf(draftUnit(f, 'u01.json'), 2).exercises, 'speak')[0]).toMatchObject({ text: 'two pens' });
    expect(ofType(lessonOf(unit, 1).exercises, 'speak')).toHaveLength(0);
    expect(ofType(lessonOf(unit, 3).exercises, 'speak')).toHaveLength(0);
  });
});

describe('draftUnit – section review', () => {
  it('drafts at most 15 exercises from words of the whole section, without speaking', () => {
    const f = files();
    // A second unit in the same section closes it with the section review.
    f.items.items = [...f.items.items, item('sun', 'sun', ['güneş'], 'noun'), item('moon', 'moon', ['ay'], 'noun')];
    f.course.sections[0]!.unitFiles.push('u02.json');
    f.units['u02.json'] = {
      id: 'es-en.u02',
      sectionId: 'es-en.s1',
      order: 2,
      title: 'Gökyüzü',
      canDo: 'x',
      guidebook: '',
      lessons: [
        { id: 'es-en.u02.l01', order: 1, kind: 'learn', newItemIds: ['item.sun', 'item.moon'], exercises: [] },
        { id: 'es-en.u02.l02', order: 2, kind: 'sectionReview', newItemIds: [], exercises: [] },
      ],
    };
    const review = lessonOf(draftUnit(f, 'u02.json'), 2).exercises;
    const fromUnit1 = new Set(f.units['u01.json']!.lessons.flatMap((l) => l.newItemIds));
    expect(review.flatMap((e) => e.targetItemIds).some((id) => fromUnit1.has(id))).toBe(true);
    expect(review.length).toBeGreaterThanOrEqual(10);
    expect(review.length).toBeLessThanOrEqual(15);
    expect(ofType(review, 'speak')).toHaveLength(0);
    expect(ofType(review, 'matchPairs').length).toBeGreaterThan(0);
    const sectionWords = new Set(['u01.json', 'u02.json'].flatMap((u) => f.units[u]!.lessons.flatMap((l) => l.newItemIds)));
    review.flatMap((e) => e.targetItemIds).forEach((id) => expect(sectionWords.has(id)).toBe(true));
  });
});

describe('draftUnit – unit review and reruns', () => {
  it('covers every word of the unit in the review', () => {
    const unit = draftUnit(files(), 'u01.json');
    const review = lessonOf(unit, 3).exercises;
    const used = new Set(review.flatMap((e) => e.targetItemIds));
    unit.lessons.flatMap((l) => l.newItemIds).forEach((id) => expect(used.has(id)).toBe(true));
    expect(review.length).toBeGreaterThanOrEqual(10);
    expect(review.length).toBeLessThanOrEqual(15);
  });

  it('replaces its own drafts on a rerun and changes nothing else', () => {
    const once = files();
    once.units['u01.json'] = draftUnit(once, 'u01.json');
    expect(draftUnit(once, 'u01.json')).toEqual(once.units['u01.json']);
  });

  it('produces a unit the validator accepts', () => {
    const drafted = files();
    drafted.units['u01.json'] = draftUnit(drafted, 'u01.json');
    expect(validateCourse(drafted).errors).toEqual([]);
  });
});

describe('draftUnit – lessons written by hand', () => {
  const handWritten = (lessonId: string, n: number): Exercise[] =>
    Array.from({ length: n }, (_, i) => ({
      id: `${lessonId}.e${String(i + 1).padStart(2, '0')}`,
      type: 'typeAnswer',
      itemIds: ['item.red'],
      targetItemIds: ['item.red'],
      direction: 'toTarget',
      prompt: 'kırmızı',
      answers: ['red'],
    }));

  it('leaves a lesson alone that is already written by hand (10+ exercises, no drafts)', () => {
    const f = files();
    f.units['u01.json']!.lessons[0]!.exercises = handWritten('es-en.u01.l01', 10);
    expect(lessonOf(draftUnit(f, 'u01.json'), 1).exercises).toEqual(handWritten('es-en.u01.l01', 10));
  });

  it('keeps the unit review at 15 exercises or fewer, counting hand-written ones', () => {
    const f = files();
    f.units['u01.json']!.lessons[2]!.exercises = handWritten('es-en.u01.l03', 5);
    const review = lessonOf(draftUnit(f, 'u01.json'), 3).exercises;
    expect(review.length).toBeLessThanOrEqual(15);
    expect(review.filter((e) => !/\.g\d\d$/.test(e.id))).toHaveLength(5);
    const used = new Set(review.flatMap((e) => e.targetItemIds));
    f.units['u01.json']!.lessons.flatMap((l) => l.newItemIds).forEach((id) => expect(used.has(id)).toBe(true));
  });

  it('never asks to type a grammar item like "(ben) -im"', () => {
    const f = files();
    f.items.items = f.items.items.map((i) => (i.id === 'item.book' || i.id === 'item.pen' ? i : { ...i, translations: [`(o) -${i.text}`] }));
    const typed = draftUnit(f, 'u01.json').lessons.flatMap((l) => ofType(l.exercises, 'typeAnswer'));
    expect(typed.length).toBeGreaterThan(0);
    typed.forEach((e) => expect(['item.book', 'item.pen']).toContain(e.targetItemIds[0]));
  });

  it('never puts two words with the same meaning in one question or one matching exercise', () => {
    const f = files();
    // "two" and "pen" both also mean "mavi" here, like hello / hi sharing "merhaba".
    f.items.items = f.items.items.map((i) =>
      i.id === 'item.two' || i.id === 'item.pen' ? { ...i, translations: [...i.translations, 'mavi'] } : i,
    );
    const shares = (a: string, b: string) => {
      const ta = f.items.items.find((i) => i.id === a)!.translations;
      return f.items.items.find((i) => i.id === b)!.translations.some((t) => ta.includes(t));
    };
    const textToId = new Map(f.items.items.map((i) => [i.text, i.id]));
    const trToId = new Map(f.items.items.map((i) => [i.translations[0], i.id]));
    for (const lesson of draftUnit(f, 'u01.json').lessons) {
      for (const e of ofType(lesson.exercises, 'selectMeaning')) {
        const toId = e.direction === 'toTarget' ? textToId : trToId;
        e.choices.forEach((c, i) => i !== e.answerIndex && expect(shares(e.targetItemIds[0]!, toId.get(c)!)).toBe(false));
      }
      for (const e of ofType(lesson.exercises, 'matchPairs')) {
        e.pairs.forEach((a) => e.pairs.forEach((b) => a !== b && expect(shares(a.itemId, b.itemId)).toBe(false)));
      }
    }
  });

  it('accepts every taught word with the same meaning in typed English answers (anne → mom / mother)', () => {
    const f = files();
    // Every word also means its partner's word, like mom / mother = "anne".
    const partner: Record<string, string> = { red: 'blue', green: 'one', two: 'three', book: 'pen', bag: 'key' };
    Object.entries(partner).forEach(([a, b]) => (partner[b] = a));
    const first = new Map(f.items.items.map((i) => [i.text, i.translations[0]!]));
    f.items.items = f.items.items.map((i) => ({ ...i, translations: [...i.translations, first.get(partner[i.text]!)!] }));
    const typed = draftUnit(f, 'u01.json')
      .lessons.flatMap((l) => ofType(l.exercises, 'typeAnswer'))
      .filter((e) => e.direction === 'toTarget');
    expect(typed.length).toBeGreaterThan(0);
    for (const e of typed) {
      const word = byId.get(e.targetItemIds[0]!)!.text;
      expect(e.answers).toEqual(expect.arrayContaining([word, partner[word]]));
    }
  });

  it("accepts an item's spelling variants in typed English answers", () => {
    const f = files();
    f.items.items = f.items.items.map((i) => ({ ...i, variants: [`${i.text}x`] }));
    for (const lesson of draftUnit(f, 'u01.json').lessons) {
      for (const e of ofType(lesson.exercises, 'typeAnswer').filter((x) => x.direction === 'toTarget')) {
        const w = byId.get(e.targetItemIds[0]!)!;
        expect(e.answers).toEqual([w.text, `${w.text}x`]);
      }
    }
  });
});

describe('formatUnit', () => {
  it('writes the same layout as the hand-written u01.json', () => {
    const path = join(__dirname, '..', '..', '..', 'content', langPair.pairId, 'units', 'u01.json');
    const text = readFileSync(path, 'utf8').replace(/\r\n/g, '\n');
    expect(formatUnit(JSON.parse(text))).toBe(text);
  });
});
