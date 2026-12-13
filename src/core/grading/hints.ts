import type { ContentItem } from '../content/schema';
import { answerSide, otherSide, profileOf, type Direction } from '../lang/pair';
import { normalizeAnswer } from './normalize';

// Free word hints (SPEC §6.6): tap a word of the prompt to see its
// translation from the exercise's own items.

export const promptWords = (prompt: string): string[] => prompt.split(/\s+/).filter(Boolean);

const MIN_STEM = 3;

export function hintFor(word: string, direction: Direction, items: readonly ContentItem[]): string | null {
  const promptSide = otherSide(answerSide(direction));
  const lang = profileOf(promptSide);
  const w = normalizeAnswer(word, lang);
  if (promptSide === 'target') {
    return items.find((i) => normalizeAnswer(i.text, lang) === w)?.translations[0] ?? null;
  }
  // Source-language prompt: exact translation first, then a one-word
  // translation whose stem the word starts with (Spanish "hablo" → "hablar",
  // "rojos" → "rojo").
  const exact = items.find((i) => i.translations.some((tr) => normalizeAnswer(tr, lang) === w));
  if (exact) return exact.text;
  const stem = items.find((i) =>
    i.translations.some((tr) => {
      const t = normalizeAnswer(tr, lang);
      if (t.includes(' ')) return false;
      const s = lang.stem ? lang.stem(t) : t;
      return s.length >= MIN_STEM && w.startsWith(s);
    }),
  );
  return stem?.text ?? null;
}
