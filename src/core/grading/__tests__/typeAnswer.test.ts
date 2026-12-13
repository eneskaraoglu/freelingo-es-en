import type { Exercise } from '../../content/schema';
import { gradeTypeAnswer } from '../typeAnswer';

type TypeAnswer = Extract<Exercise, { type: 'typeAnswer' }>;

const toEnglish = (answers: string[]): TypeAnswer => ({
  id: 't1',
  type: 'typeAnswer',
  itemIds: ['item.x'],
  targetItemIds: ['item.x'],
  direction: 'toTarget',
  prompt: '…',
  answers,
});
const toSpanish = (answers: string[]): TypeAnswer => ({ ...toEnglish(answers), direction: 'toSource' });

// Words the course teaches, used to refuse a "typo" that is really another word.
const courseWords = {
  target: new Set(['form', 'from', 'thank', 'you', 'fine', 'like', 'likes', 'house', 'horse']),
  source: new Set(['casa', 'caso', 'bueno', 'año']),
};
const grade = (ex: TypeAnswer, typed: string, usedHint = false) => gradeTypeAnswer(ex, typed, { courseWords, usedHint });

describe('gradeTypeAnswer (SPEC §6.3, §6.4)', () => {
  it('accepts any accepted answer after normalization', () => {
    const ex = toEnglish(['I am fine.', 'I feel fine.']);
    expect(grade(ex, "i'm FINE")).toMatchObject({ result: 'correct', correctAnswer: 'I am fine.' });
    expect(grade(ex, 'I feel fine')).toMatchObject({ result: 'correct' });
  });

  it('is wrong for a different answer, and shows the canonical answer', () => {
    expect(grade(toEnglish(['I am fine.']), 'You are fine')).toMatchObject({ result: 'wrong', correctAnswer: 'I am fine.' });
  });

  it('accepts one edit in a word of 5+ letters as a typo and shows the fix', () => {
    expect(grade(toEnglish(['Thank you.']), 'Thnak you')).toEqual({
      result: 'correctWithTypo',
      usedHint: false,
      correctAnswer: 'Thank you.',
      fixedAnswer: 'Thank you.',
      typoWords: ['thank'],
    });
  });

  it('does not accept a typo in a word shorter than 5 letters', () => {
    expect(grade(toEnglish(['I am fine.']), 'I am fien').result).toBe('wrong');
  });

  it('does not accept two edits in one word', () => {
    expect(grade(toEnglish(['Thank you.']), 'Thnka you').result).toBe('wrong');
  });

  it('accepts at most 2 typo words', () => {
    const ex = toEnglish(['Hello there, beautiful morning.']);
    expect(grade(ex, 'Helo there, beautifl morning').result).toBe('correctWithTypo');
    expect(grade(ex, 'Helo thre, beautifl mornng').result).toBe('wrong');
  });

  it('never accepts a "typo" that forms another course word (form/from, house/horse)', () => {
    expect(grade(toEnglish(['It is from María.']), 'It is form María').result).toBe('wrong');
    expect(grade(toEnglish(['a house']), 'a horse').result).toBe('wrong');
  });

  it('is wrong for an empty answer', () => {
    expect(grade(toEnglish(['Yes.']), '   ').result).toBe('wrong');
  });

  it('marks hinted answers so the rating becomes Hard', () => {
    expect(grade(toEnglish(['Thank you.']), 'thank you', true)).toMatchObject({ result: 'correct', usedHint: true });
  });
});

describe('English answers: learning targets are always strict', () => {
  it('is strict on a final -s (third person -s, plural)', () => {
    expect(grade(toEnglish(['She likes tea.']), 'She like tea').result).toBe('wrong');
    expect(grade(toEnglish(['They watch films.']), 'They watches films').result).toBe('wrong');
  });

  it('is strict on a missing or extra -ed (past tense)', () => {
    expect(grade(toEnglish(['I walked home.']), 'I walk home').result).toBe('wrong');
    expect(grade(toEnglish(['I played games.']), 'I play games').result).toBe('wrong');
    expect(grade(toEnglish(['I watch films.']), 'I watched films').result).toBe('wrong');
  });

  it('still accepts a dropped final d that is not an -ed ending', () => {
    expect(grade(toEnglish(['my friend']), 'my frien').result).toBe('correctWithTypo');
  });

  it('is strict on articles and pronouns, including his / her / their', () => {
    expect(grade(toEnglish(['an apple']), 'a apple').result).toBe('wrong');
    expect(grade(toEnglish(['He is here.']), 'She is here').result).toBe('wrong');
    expect(grade(toEnglish(['her brother']), 'his brother').result).toBe('wrong');
    expect(grade(toEnglish(['their house']), 'there house').result).toBe('wrong');
  });

  it('is strict on word order (adjective before the noun)', () => {
    expect(grade(toEnglish(['I am fine.']), 'Am I fine').result).toBe('wrong');
    expect(grade(toEnglish(['a red car']), 'a car red').result).toBe('wrong');
  });

  it('does not accept a dropped subject', () => {
    expect(grade(toEnglish(['It is raining.']), 'Is raining').result).toBe('wrong');
  });
});

describe('common mistakes', () => {
  const ex: TypeAnswer = {
    ...toEnglish(['It is raining.']),
    commonMistakes: [{ answer: 'Is raining.', note: 'En inglés la oración siempre lleva sujeto: It is raining.' }],
  };

  it('explains a typical wrong answer', () => {
    expect(grade(ex, 'is raining')).toEqual({
      result: 'wrong',
      usedHint: false,
      correctAnswer: 'It is raining.',
      mistakeNote: 'En inglés la oración siempre lleva sujeto: It is raining.',
    });
  });

  it('adds nothing for other wrong answers or for right ones', () => {
    expect(grade(ex, 'It rains').mistakeNote).toBeUndefined();
    expect(grade(ex, "It's raining").mistakeNote).toBeUndefined();
  });
});

describe('Spanish answers', () => {
  it('accepts missing accents as correct, with a spelling notice (not a typo)', () => {
    expect(grade(toSpanish(['Tú eres mi amigo.']), 'tu eres mi amigo')).toEqual({
      result: 'correct',
      usedHint: false,
      correctAnswer: 'Tú eres mi amigo.',
      diacriticsFallback: true,
    });
    expect(grade(toSpanish(['¿Cómo estás?']), 'Como estas').diacriticsFallback).toBe(true);
  });

  it('accepts an extra accent the same way', () => {
    expect(grade(toSpanish(['Es mi casa.']), 'És mi casa')).toMatchObject({ result: 'correct', diacriticsFallback: true });
  });

  it('accepts ü typed as u with a notice', () => {
    expect(grade(toSpanish(['Veo un pingüino.']), 'veo un pinguino')).toMatchObject({ result: 'correct', diacriticsFallback: true });
  });

  it('needs no notice when the accents are right, and ignores ¿ ¡', () => {
    expect(grade(toSpanish(['¿Cómo estás?']), 'cómo estás')).toEqual({ result: 'correct', usedHint: false, correctAnswer: '¿Cómo estás?' });
    expect(grade(toSpanish(['¡Hola!']), 'Hola')).toMatchObject({ result: 'correct' });
  });

  it('counts n for ñ as a typo, even in a short word', () => {
    expect(grade(toSpanish(['Feliz año nuevo.']), 'Feliz ano nuevo')).toEqual({
      result: 'correctWithTypo',
      usedHint: false,
      correctAnswer: 'Feliz año nuevo.',
      fixedAnswer: 'Feliz año nuevo.',
      typoWords: ['año'],
    });
  });

  it('accepts an ordinary typo in a long word, combined with missing accents', () => {
    expect(grade(toSpanish(['Están cansados.']), 'Estan cansdos')).toMatchObject({
      result: 'correctWithTypo',
      typoWords: ['cansados'],
      diacriticsFallback: true,
    });
  });

  it('never accepts a "typo" that forms another course word (buena/bueno)', () => {
    expect(grade(toSpanish(['Es una buena idea.']), 'Es una bueno idea').result).toBe('wrong');
  });

  it('accepts the answer without its leading subject pronoun (pro-drop)', () => {
    const ex = toSpanish(['Yo soy estudiante.']);
    expect(grade(ex, 'Soy estudiante')).toMatchObject({ result: 'correct', correctAnswer: 'Yo soy estudiante.' });
    expect(grade(ex, 'yo soy estudiante')).toMatchObject({ result: 'correct' });
  });

  it('does not accept a different subject pronoun', () => {
    const ex = toSpanish(['Ella es María.']);
    expect(grade(ex, 'Es María').result).toBe('correct');
    expect(grade(ex, 'Él es María').result).toBe('wrong');
  });

  it('accepts a dropped accented pronoun typed without its accent', () => {
    expect(grade(toSpanish(['Él es alto.']), 'El es alto')).toMatchObject({ result: 'correct', diacriticsFallback: true });
    expect(grade(toSpanish(['Él es alto.']), 'Es alto').result).toBe('correct');
  });
});
