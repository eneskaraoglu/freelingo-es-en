import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { VoiceStatus } from '../../core/voice';
import { t } from '../strings';
import { Button } from '../ui/Button';
import { space, useThemedStyles, type Palette } from '../ui/theme';
import { openVoiceSettings, targetVoiceStatus } from './speech';

// Whether the phone can speak the target language, with a way to the
// text-to-speech settings when it cannot (docs/spikes/tts.md). `show` lists
// the statuses that render anything.
export function VoiceNotice({ show }: { show: readonly VoiceStatus[] }) {
  const styles = useThemedStyles(makeStyles);
  const [status, setStatus] = useState<VoiceStatus | null>(null);

  useEffect(() => {
    let live = true;
    targetVoiceStatus().then((s) => live && setStatus(s));
    return () => {
      live = false;
    };
  }, []);

  if (!status || !show.includes(status)) return null;
  return (
    <View style={styles.box} testID="voice-notice">
      <Text style={styles.text}>{t.settings.voiceStatus[status]}</Text>
      {status !== 'ok' && (
        <Button
          label={t.settings.openVoiceSettings}
          variant="secondary"
          onPress={async () => {
            await openVoiceSettings();
            setStatus(await targetVoiceStatus());
          }}
        />
      )}
    </View>
  );
}

const makeStyles = (colors: Palette) =>
  StyleSheet.create({
    box: { gap: space.sm },
    text: { color: colors.text, fontSize: 15, lineHeight: 21 },
  });
