import { extractSkeleton, MARK, type RefCourse } from '../extract';
import { fillSkeleton } from '../fill';

// A reference course in another source language ("xx"); its words are
// placeholders, never real text.
const ref: RefCourse = {
  course: {
    id: 'en-xx',
    sections: [
      { id: 'en-xx.s1', order: 1, cefr: 'preA1', unitFiles: ['u01.json'] },
      { id: 'en-xx.s2', order: 2, cefr: 'A1', unitFiles: ['u02.json'] },
    ],
  },
  items: {
    items: [
      { id: 'item.hello', text: 'hello', translations: ['xx-hello'], pos: 'interjection', cefr: 'preA1' },
      { id: 'item.yes', text: 'yes', translations: ['xx-yes'], cefr: 'preA1' },
      { id: 'item.no', text: 'no', translations: ['xx-no'], cefr: 'preA1' },
      { id: 'item.cat', text: 'cat', translations: ['xx-cat'], cefr: 'A1' },
    ],
  },
  units: {
    'u01.json': {
      id: 'en-xx.u01',
      sectionId: 'en-xx.s1',
      order: 1,
      title: 'xx',
      canDo: 'xx',
      guidebook: 'xx',
      lessons: [
        {
          id: 'en-xx.u01.l01',
          order: 1,
          kind: 'learn',
          newItemIds: ['item.hello', 'item.yes', 'item.no'],
          exercises: [
            { id: 'en-xx.u01.l01.e01', type: 'selectMeaning', itemIds: ['item.hello'], targetItemIds: ['item.hello'], direction: 'en-xx', prompt: 'hello', choices: ['xx-hello', 'xx-yes', 'xx-unknown'], answerIndex: 0 },
            { id: 'en-xx.u01.l01.e02', type: 'selectMeaning', itemIds: ['item.yes'], targetItemIds: ['item.yes'], direction: 'xx-en', prompt: 'xx-yes', choices: ['no', 'yes'], answerIndex: 1 },
            { id: 'en-xx.u01.l01.e03', type: 'matchPairs', itemIds: ['item.yes'], targetItemIds: ['item.yes'], pairs: [{ itemId: 'item.yes', en: 'yes', xx: 'xx-yes' }] },
            { id: 'en-xx.u01.l01.e04', type: 'typeAnswer', itemIds: ['item.hello'], targetItemIds: ['item.hello'], direction: 'xx-en', prompt: 'xx', answers: ['Hello, Ali!'] },
            { id: 'en-xx.u01.l01.e05', type: 'typeAnswer', itemIds: ['item.yes'], targetItemIds: ['item.yes'], direction: 'en-xx', prompt: 'yes', answers: ['xx-yes'] },
            { id: 'en-xx.u01.l01.e06', type: 'wordBank', itemIds: ['item.no'], targetItemIds: ['item.no'], direction: 'en-xx', prompt: 'No, Ali.', answer: 'xx', distractors: ['xx'] },
            { id: 'en-xx.u01.l01.e07', type: 'speak', itemIds: ['item.hello'], targetItemIds: ['item.hello'], text: 'Hello, Ali!', translation: 'xx', note: 'xx note' },
          ],
        },
      ],
    },
    'u02.json': { id: 'en-xx.u02', sectionId: 'en-xx.s2', order: 1, title: 'xx', canDo: 'xx', guidebook: 'xx', lessons: [] },
  },
};

const options = {
  pairId: 'es-en',
  sourceLang: 'es',
  targetLang: 'en',
  refTarget: 'en',
  refSource: 'xx',
  sectionIds: ['en-xx.s1'],
  renames: { Ali: 'Ana' },
};

type Ex = Record<string, unknown>;
const exercisesOf = (units: Record<string, Record<string, unknown>>) =>
  (units['u01.json']!.lessons as { exercises: Ex[] }[])[0]!.exercises;

describe('extractSkeleton', () => {
  const { files, worksheet } = extractSkeleton(ref, options);
  const ex = (n: number) => exercisesOf(files.units)[n - 1]!;

  it('keeps no reference source-language text and no reference notes', () => {
    expect(JSON.stringify(files)).not.toMatch(/xx/);
  });

  it('renames ids, directions and pair fields, and adapts names in the target text', () => {
    expect(files.course).toMatchObject({ id: 'es-en', fromLang: 'es', toLang: 'en', sections: [{ id: 'es-en.s1' }] });
    expect(ex(1)).toMatchObject({
      id: 'es-en.u01.l01.e01',
      direction: 'toSource',
      choices: [`${MARK} item item.hello`, `${MARK} item item.yes`, `${MARK} distractor`],
    });
    expect(ex(2)).toMatchObject({ direction: 'toTarget', prompt: `${MARK} item item.yes`, choices: ['no', 'yes'] });
    expect(ex(3)).toMatchObject({ pairs: [{ itemId: 'item.yes', target: 'yes', source: `${MARK} item item.yes` }] });
    expect(ex(4)).toMatchObject({ prompt: `${MARK} text Hello, Ana!`, answers: ['Hello, Ana!'] });
    expect(ex(5)).toMatchObject({ answers: [`${MARK} items item.yes`] });
    expect(ex(6)).toMatchObject({ prompt: 'No, Ana.', answer: `${MARK} first No, Ana.` });
  });

  it('takes only the chosen sections and their items', () => {
    expect(Object.keys(files.units)).toEqual(['u01.json']);
    expect(files.items.items.map((i) => i.id)).toEqual(['item.hello', 'item.no', 'item.yes']);
    expect(Object.keys(worksheet.texts)).toEqual(['Hello, Ana!', 'No, Ana.']);
  });
});

describe('fillSkeleton', () => {
  const { files: skeleton, worksheet } = extractSkeleton(ref, options);

  it('lists everything the worksheet still lacks', () => {
    expect(fillSkeleton(skeleton, worksheet).missing).toEqual(
      expect.arrayContaining(['course.title', 'items.item.hello', 'texts["Hello, Ana!"]', 'units.es-en.u01.title']),
    );
  });

  it('writes the source-language side from the worksheet', () => {
    const ws = structuredClone(worksheet);
    ws.course.title = 'Inglés';
    ws.sections['es-en.s1']!.title = 'Básico';
    ws.units['es-en.u01'] = { ...ws.units['es-en.u01']!, title: '¡Hola!', canDo: 'Puedo saludar.', guidebook: '## Saludos' };
    ws.items['item.hello']!.translations = ['hola'];
    ws.items['item.yes']!.translations = ['sí'];
    ws.items['item.no']!.translations = ['no'];
    ws.texts['Hello, Ana!'] = ['¡Hola, Ana!'];
    ws.texts['No, Ana.'] = ['No, Ana.', 'No, Ana, gracias.'];
    ws.exercises['es-en.u01.l01.e04'] = { commonMistakes: [{ answer: 'Hello Ana', note: 'Falta la coma.' }] };
    const { files, missing } = fillSkeleton(skeleton, ws);
    expect(missing).toEqual([]);
    const exs = exercisesOf(files.units);
    expect(exs[0]!.choices).toEqual(['hola', 'sí', 'no']);
    expect(exs[1]!.prompt).toBe('sí');
    expect(exs[3]).toMatchObject({ prompt: '¡Hola, Ana!', commonMistakes: [{ answer: 'Hello Ana', note: 'Falta la coma.' }] });
    expect(exs[4]!.answers).toEqual(['sí']);
    expect(exs[5]).toMatchObject({ answer: 'No, Ana.' });
    expect(exs[6]).toMatchObject({ translation: '¡Hola, Ana!' });
    expect(exs[6]).not.toHaveProperty('note');
    expect(JSON.stringify(files)).not.toContain(MARK);
  });
});
