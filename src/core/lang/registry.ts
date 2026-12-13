import { en } from './profiles/en';
import { es } from './profiles/es';
import type { LangProfile } from './types';

// Every language the app can show or teach. A new pair needs a profile for
// any language not listed here.
export const profiles: Readonly<Record<string, LangProfile>> = { en, es };

export function getProfile(code: string): LangProfile {
  const profile = profiles[code];
  if (!profile) throw new Error(`No language profile for "${code}": add src/core/lang/profiles/${code}.ts and list it in registry.ts`);
  return profile;
}
