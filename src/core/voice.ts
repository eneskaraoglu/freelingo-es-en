import type { SpeechRate } from './types';

// Voice and speed choices for on-device speech (docs/spikes/tts.md).

type Voice = { identifier: string; language: string };

const norm = (code: string) => code.replace('_', '-').toLowerCase();
const languageOf = (code: string) => norm(code).split('-')[0]!;
const offlineFirst = (voices: Voice[]) => voices.find((v) => v.identifier.endsWith('-local')) ?? voices[0];

// Prefer a voice of the exact locale, then another variant of the language
// (en-GB for en-US); offline voices (identifier ending in "-local") first.
// Undefined = let the platform choose by language.
export function pickVoice(voices: readonly Voice[], locale: string): string | undefined {
  const exact = voices.filter((v) => norm(v.language) === norm(locale));
  const variant = voices.filter((v) => languageOf(v.language) === languageOf(locale));
  return (offlineFirst(exact) ?? offlineFirst(variant))?.identifier;
}

// Whether the phone can speak the target language. "unknown": the platform
// listed no voices at all, which some engines do before first use.
export type VoiceStatus = 'ok' | 'otherVariant' | 'missing' | 'unknown';

export function voiceStatus(voices: readonly Voice[], locale: string): VoiceStatus {
  if (voices.length === 0) return 'unknown';
  if (voices.some((v) => norm(v.language) === norm(locale))) return 'ok';
  if (voices.some((v) => languageOf(v.language) === languageOf(locale))) return 'otherVariant';
  return 'missing';
}

// Normal 1.0, "slow" setting 0.7 (SPEC §8.8); the slow-play button is
// slower than either (SPEC §8.4).
export function speechRate(setting: SpeechRate, slowButton: boolean): number {
  if (slowButton) return 0.6;
  return setting === 'slow' ? 0.7 : 1;
}
