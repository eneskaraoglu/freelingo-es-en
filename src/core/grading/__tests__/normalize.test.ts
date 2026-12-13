import { en } from '../../lang/profiles/en';
import { es } from '../../lang/profiles/es';
import { normalizeAnswer, wordsOf } from '../normalize';

describe('normalizeAnswer (SPEC §6.3)', () => {
  it.each([
    ['Hello!', 'hello'],
    ['  I   am   fine.  ', 'i am fine'],
    ['Yes, please.', 'yes please'],
    ['“Hello” (María)', 'hello maría'],
    ['well-known — really', 'well known really'],
  ])('en: %j → %j', (input, expected) => {
    expect(normalizeAnswer(input, en)).toBe(expected);
  });

  it('turns curly apostrophes into straight ones and keeps them inside words', () => {
    expect(normalizeAnswer('María’s book', en)).toBe("maría's book");
    expect(normalizeAnswer("'tis 'quoted'", en)).toBe('tis quoted');
  });

  it.each([
    ["I'm fine.", 'i am fine'],
    ['I’m fine.', 'i am fine'],
    ["Don't go", 'do not go'],
    ["It's a cat", 'it is a cat'],
    ["I can't", 'i cannot'],
    ['I can not', 'i cannot'],
    ["They're here", 'they are here'],
  ])('en: expands contractions %j → %j', (input, expected) => {
    expect(normalizeAnswer(input, en)).toBe(expected);
  });

  it.each([
    ['¿Cómo estás?', 'cómo estás'],
    ['¡Hola, María!', 'hola maría'],
    ['«Buenos días»', 'buenos días'],
    ['  ÑANDÚ  ', 'ñandú'],
  ])('es: %j → %j (opening ¿ ¡ are punctuation, accents and ñ stay)', (input, expected) => {
    expect(normalizeAnswer(input, es)).toBe(expected);
  });

  it('does not expand English contractions in Spanish', () => {
    expect(normalizeAnswer("can't", es)).toBe("can't");
  });

  it('applies Unicode NFC so composed and decomposed letters match', () => {
    const decomposed = 'Cómo esta\u0301s'; // á as a + combining acute
    expect(normalizeAnswer(decomposed, es)).toBe(normalizeAnswer('Cómo estás', es));
  });

  it('splits into normalized words', () => {
    expect(wordsOf('¿Tú eres Ana?', es)).toEqual(['tú', 'eres', 'ana']);
  });
});
