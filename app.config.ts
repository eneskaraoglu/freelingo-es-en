import type { ExpoConfig } from 'expo/config';

import raw from './langpair.json';
import type { LangPair } from './src/config/langPairSchema';

// Expo app config, built from langpair.json (the only pair-specific file).
// Native projects are generated from this by `expo prebuild` (docs/BUILD.md).
// Expo's config loader cannot import other TypeScript modules, so only a
// type is imported here; langpair.json is checked against its schema by
// src/config/__tests__/langPair.test.ts (npm run check) and at app start.

// Raise VERSION_CODE for every Google Play upload; APP_VERSION is shown to users.
export const APP_VERSION = '1.0.0';
export const VERSION_CODE = 1;

export function buildExpoConfig(pair: LangPair): ExpoConfig {
  return {
    name: pair.appName,
    slug: pair.slug,
    version: APP_VERSION,
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'automatic',
    // Android only for now (PROGRESS.md "Decisions", 2026-12-13).
    platforms: ['android'],
    android: {
      package: pair.packageName,
      versionCode: VERSION_CODE,
      adaptiveIcon: {
        backgroundColor: pair.brandColor,
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      predictiveBackGestureEnabled: false,
      blockedPermissions: [
        'android.permission.SYSTEM_ALERT_WINDOW',
        'android.permission.READ_EXTERNAL_STORAGE',
        'android.permission.WRITE_EXTERNAL_STORAGE',
      ],
    },
    plugins: [
      'expo-sqlite',
      'expo-asset',
      [
        'expo-splash-screen',
        { image: './assets/splash-icon.png', imageWidth: 200, resizeMode: 'contain', backgroundColor: pair.brandColor },
      ],
      ['./plugins/withReleaseSigning', { prefix: pair.signingPropPrefix }],
      './plugins/withLongPathCmake',
      ['expo-audio', { microphonePermission: false, recordAudioAndroid: false, enableBackgroundPlayback: false }],
    ],
  };
}

const config: ExpoConfig = buildExpoConfig(raw as LangPair);
export default config;
