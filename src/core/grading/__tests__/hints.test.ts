import type { ContentItem } from '../../content/schema';
import { hintFor, promptWords } from '../hints';

const items: ContentItem[] = [
  { id: 'item.yes', text: 'yes', translations: ['sí'], cefr: 'preA1' },
  { id: 'item.please', text: 'please', translations: ['por favor'], cefr: 'preA1' },
  { id: 'item.speak', text: 'speak', translations: ['hablar'], cefr: 'preA1' },
  { id: 'item.red', text: 'red', translations: ['rojo', 'roja'], cefr: 'preA1' },
  { id: 'item.i', text: 'I', translations: ['yo'], cefr: 'preA1' },
];

describe('promptWords', () => {
  it('splits the prompt into tappable words, keeping punctuation for display', () => {
    expect(promptWords('¡Sí, por favor!')).toEqual(['¡Sí,', 'por', 'favor!']);
  });
});

describe('hintFor (SPEC §6.6)', () => {
  it('translates a Spanish prompt word into English', () => {
    expect(hintFor('¡Sí,', 'tr-en', items)).toBe('yes');
    expect(hintFor('Yo', 'tr-en', items)).toBe('I');
  });

  it('finds the dictionary form of a conjugated verb or inflected adjective', () => {
    expect(hintFor('Hablo', 'tr-en', items)).toBe('speak');
    expect(hintFor('hablamos.', 'tr-en', items)).toBe('speak');
    expect(hintFor('rojos', 'tr-en', items)).toBe('red');
  });

  it('translates an English prompt word into Spanish', () => {
    expect(hintFor('I', 'en-tr', items)).toBe('yo');
    expect(hintFor('Please!', 'en-tr', items)).toBe('por favor');
  });

  it('returns null for a word the exercise does not teach', () => {
    expect(hintFor('María', 'tr-en', items)).toBeNull();
    expect(hintFor('casa', 'tr-en', items)).toBeNull();
  });
});
