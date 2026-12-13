import { langPair } from '../config/langPair';
import { es, type UiStrings } from './es';

// Interface text in the source language (langpair.json "sourceLang").
// A new source language adds src/i18n/<code>.ts typed as UiStrings.
const byLanguage: Record<string, UiStrings> = { es };

function stringsFor(code: string): UiStrings {
  const strings = byLanguage[code];
  if (!strings) throw new Error(`No interface text for "${code}": add src/i18n/${code}.ts and list it in src/i18n/index.ts`);
  return strings;
}

export const t: UiStrings = stringsFor(langPair.sourceLang);
export type { UiStrings };
