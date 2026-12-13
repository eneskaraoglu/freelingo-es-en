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
    expect(hintFor('¡Sí,', 'toTarget', items)).toBe('yes');
    expect(hintFor('Yo', 'toTarget', items)).toBe('I');
  });

  it('finds the dictionary form of a conjugated verb or inflected adjective', () => {
    expect(hintFor('Hablo', 'toTarget', items)).toBe('speak');
    expect(hintFor('hablamos.', 'toTarget', items)).toBe('speak');
    expect(hintFor('rojos', 'toTarget', items)).toBe('red');
  });

  it('translates an English prompt word into Spanish', () => {
    expect(hintFor('I', 'toSource', items)).toBe('yo');
    expect(hintFor('Please!', 'toSource', items)).toBe('por favor');
  });

  it('returns null for a word the exercise does not teach', () => {
    expect(hintFor('María', 'toTarget', items)).toBeNull();
    expect(hintFor('casa', 'toTarget', items)).toBeNull();
  });
});
