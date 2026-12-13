import * as Speech from 'expo-speech';
import { Linking, Platform } from 'react-native';

import { langPair } from '../../config/langPair';
import { pickVoice, voiceStatus, type VoiceStatus } from '../../core/voice';

// On-device speech in the target language (langpair.json "ttsLocale",
// docs/spikes/tts.md). The voice list is read once and cached; if it cannot
// be read, the platform picks a voice by language.
const LOCALE = langPair.ttsLocale;
type Voice = { identifier: string; language: string };
let voicesPromise: Promise<Voice[]> | null = null;

function voices(): Promise<Voice[]> {
  voicesPromise ??= Promise.resolve()
    .then(() => Speech.getAvailableVoicesAsync())
    .catch(() => []);
  return voicesPromise;
}

export async function speakTarget(text: string, rate: number): Promise<void> {
  const voice = pickVoice(await voices(), LOCALE);
  await Speech.stop();
  Speech.speak(text, { language: LOCALE, rate, ...(voice ? { voice } : {}) });
}

export async function targetVoiceStatus(): Promise<VoiceStatus> {
  return voiceStatus(await voices(), LOCALE);
}

// Text-to-speech settings, where the learner can install the voice data.
// Android has no public constant for this screen in every version, so fall
// back to the voice-data installer and then to the app's settings.
export async function openVoiceSettings(): Promise<void> {
  voicesPromise = null; // read the list again after the learner returns
  if (Platform.OS === 'android') {
    for (const action of ['com.android.settings.TTS_SETTINGS', 'android.speech.tts.engine.INSTALL_TTS_DATA']) {
      try {
        await Linking.sendIntent(action);
        return;
      } catch {
        // try the next one
      }
    }
  }
  await Linking.openSettings();
}
