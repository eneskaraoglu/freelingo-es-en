import type { Exercise } from '../../content/schema';
import { en } from '../../lang/profiles/en';
import { es } from '../../lang/profiles/es';
import { gradeTiles, tileWords } from '../tiles';

type WordBank = Extract<Exercise, { type: 'wordBank' }>;

const exercise: WordBank = {
  id: 'w1',
  type: 'wordBank',
  itemIds: ['item.yes', 'item.please'],
  targetItemIds: ['item.please'],
  direction: 'toTarget',
  prompt: 'Sí, por favor.',
  answer: 'Yes, please.',
  distractors: ['no', 'hello'],
};

describe('tileWords', () => {
  it('splits an answer into word tiles without surrounding punctuation', () => {
    expect(tileWords('Yes, please.')).toEqual(['Yes', 'please']);
    expect(tileWords("I'm fine, thank you!")).toEqual(["I'm", 'fine', 'thank', 'you']);
    expect(tileWords('¿Cómo estás? ¡Bien!')).toEqual(['Cómo', 'estás', 'Bien']);
  });
});

describe('gradeTiles (SPEC §6.2: tile sequence equals the canonical answer)', () => {
  it('is correct for the right words in the right order, whatever the case', () => {
    expect(gradeTiles(exercise.answer, en, ['yes', 'please'], false)).toEqual({
      result: 'correct',
      usedHint: false,
      correctAnswer: 'Yes, please.',
    });
  });

  it('is wrong for the right words in the wrong order (word order is strict, §6.4)', () => {
    expect(gradeTiles(exercise.answer, en, ['please', 'Yes'], false).result).toBe('wrong');
  });

  it('is wrong with a missing or extra word', () => {
    expect(gradeTiles(exercise.answer, en, ['Yes'], false).result).toBe('wrong');
    expect(gradeTiles(exercise.answer, en, ['Yes', 'please', 'no'], false).result).toBe('wrong');
  });

  it('explains a typical wrong tile order', () => {
    const mistakes = [{ answer: 'a car red', note: 'El adjetivo va antes del sustantivo: a red car.' }];
    expect(gradeTiles('a red car', en, ['a', 'car', 'red'], false, mistakes)).toMatchObject({
      result: 'wrong',
      mistakeNote: 'El adjetivo va antes del sustantivo: a red car.',
    });
    expect(gradeTiles('a red car', en, ['red', 'a', 'car'], false, mistakes).mistakeNote).toBeUndefined();
  });

  it('passes the hint flag through so the rating becomes Hard', () => {
    expect(gradeTiles(exercise.answer, en, ['Yes', 'please'], true).usedHint).toBe(true);
  });

  it('ignores Spanish opening punctuation but not accents', () => {
    expect(gradeTiles('¡Muy bien!', es, ['Muy', 'bien'], false).result).toBe('correct');
    expect(gradeTiles('¿Qué es?', es, ['Que', 'es'], false).result).toBe('wrong');
  });
});
