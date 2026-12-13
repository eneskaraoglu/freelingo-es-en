import { langPair } from '../../config/langPair';
import { getProfile } from './registry';
import type { LangProfile } from './types';

// The two languages of this app (langpair.json): the source language the
// interface and explanations are in, and the target language it teaches.
export const sourceLang: LangProfile = getProfile(langPair.sourceLang);
export const targetLang: LangProfile = getProfile(langPair.targetLang);

export type LangSide = 'source' | 'target';

export const profileOf = (side: LangSide): LangProfile => (side === 'source' ? sourceLang : targetLang);
export const otherSide = (side: LangSide): LangSide => (side === 'source' ? 'target' : 'source');

// In which language an exercise is answered. The legacy direction names
// read "<prompt>-<answer>" from the tr -> en course: 'tr-en' = source
// prompt, target answer; 'en-tr' = target prompt, source answer.
export type Direction = 'en-tr' | 'tr-en';
export const answerSide = (direction: Direction): LangSide => (direction === 'tr-en' ? 'target' : 'source');
