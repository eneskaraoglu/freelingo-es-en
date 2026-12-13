import raw from '../../langpair.json';
import { parseLangPair } from './langPairSchema';

// Pair-specific settings for the whole app (langpair.json). Import this
// instead of hard-coding a language, locale, package or app name.
export const langPair = parseLangPair(raw);
