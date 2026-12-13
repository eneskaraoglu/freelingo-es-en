import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Speech from 'expo-speech';
import { Linking, Platform } from 'react-native';

import { t } from '../../strings';
import { speakTarget } from '../speech';
import { VoiceNotice } from '../VoiceNotice';

const voices = Speech.getAvailableVoicesAsync as jest.Mock;

describe('VoiceNotice', () => {
  it('explains a missing voice and opens the text-to-speech settings', async () => {
    voices.mockResolvedValue([{ identifier: 'es-mx-x-local', language: 'es-MX' }]);
    jest.replaceProperty(Platform, 'OS', 'android');
    const sendIntent = jest.spyOn(Linking, 'sendIntent').mockResolvedValue(undefined);
    render(<VoiceNotice show={['missing']} />);

    expect(await screen.findByText(t.settings.voiceStatus.missing)).toBeOnTheScreen();
    voices.mockResolvedValue([{ identifier: 'en-us-x-tpf-local', language: 'en-US' }]);
    fireEvent.press(screen.getByRole('button', { name: t.settings.openVoiceSettings }));

    // Back from the settings with the voice installed: the notice goes away.
    await waitFor(() => expect(screen.queryByTestId('voice-notice')).toBeNull());
    expect(sendIntent).toHaveBeenCalledWith('com.android.settings.TTS_SETTINGS');
  });

  it('shows nothing for a status it is not asked to show', async () => {
    voices.mockResolvedValue([{ identifier: 'en-us-x-tpf-local', language: 'en-US' }]);
    render(<VoiceNotice show={['missing']} />);
    await new Promise((r) => setTimeout(r, 0));
    expect(screen.queryByTestId('voice-notice')).toBeNull();
  });
});

describe('speakTarget', () => {
  it('speaks in the locale of langpair.json with the best voice', async () => {
    await speakTarget('Hello!', 1);
    expect(Speech.speak).toHaveBeenCalledWith('Hello!', expect.objectContaining({ language: 'en-US', rate: 1 }));
  });
});
