# Freelingo – Learn English (for Spanish speakers)

Free, offline-first, ad-free mobile app that teaches English to Spanish
speakers (`es -> en`). No account and no tracking: progress stays on the
device. Built with Expo + React Native + TypeScript.

> **Status:** early development. The app is being derived from the
> `tr -> en` Freelingo app; the language-pair layer and the Spanish course
> are in progress (see `PROGRESS.md`). Some files below are planned and do not
> exist yet.

## Purpose

- Short lessons for absolute beginners up to CEFR A1 (first release: Basic).
- Explanations written natively for Spanish speakers (never machine
  translated), focused on their typical mistakes: dropped subjects
  ("Is raining"), missing do/does, third-person -s, adjective order and
  plural ("cars reds"), "I have 20 years", his/her, false friends,
  make/do, and pronunciation (*espeak*, b/v, th, ship/sheep, -ed).
- Everything works offline; speech uses the phone's own text-to-speech.

## Language-pair architecture

Every language pair is its own app and its own repository, built from the
same code. Only configuration and content differ.

| Path | What it holds |
|---|---|
| `langpair.json` | The only file with pair-specific settings: source/target language, package name, TTS locale, app name, signing prefix, privacy policy URL, UI direction (LTR/RTL) |
| `app.config.ts` | Expo config, built from `langpair.json` |
| `src/i18n/<source>.ts` | Interface text in the source language |
| `src/core/lang/profiles/` | Per-language answer normalization: case, accents, punctuation (e.g. `¿ ¡`), optional subject pronouns, plural forms, text direction |
| `content/<pairId>/` | Course JSON: English items and sentences (target) with Spanish meanings and explanations (source), validated by a zod schema |

## Setup

Requirements: Node.js >= 22.13; for release builds JDK 17 and the Android SDK.

```bash
npm install
cp .env.example .env        # no values are needed at the moment
npm run check               # type check, lint, content validation, tests
npx expo start              # run in Expo Go or an emulator
```

Release signing (only for publishing builds):

1. Create your own upload keystore **outside** the repository
   (`keytool -genkeypair -v -keystore <path>.jks -alias <alias> -keyalg RSA -keysize 2048 -validity 10000`).
2. Copy the entries of `gradle.properties.example` into your user-level
   Gradle file (`%USERPROFILE%\.gradle\gradle.properties` on Windows,
   `~/.gradle/gradle.properties` elsewhere) and fill in real values there.
3. Build as described in `docs/BUILD.md`.

Never commit keystores, filled-in property files or `.env`.

## Deriving a new language pair

1. Create a new repository from this one (start with a clean git history).
2. Edit `langpair.json`, e.g. `sourceLang: "pt"`, `targetLang: "en"`,
   `packageName: "com.freelingo.pt.en"`, `ttsLocale: "en-US"`, a new
   `signingPropPrefix`, `privacyPolicyUrl` and `uiDirection`
   (`"rtl"` for e.g. `ar -> en`).
3. Add `src/i18n/<source>.ts` and `src/core/lang/profiles/<source>.ts` if
   they do not exist yet.
4. Extract the English course skeleton and write the source-language layer
   natively for that language's speakers (no machine translation), then get a
   native-speaker review.
5. The pair's two flags and feature graphic text in `store/brand.json`
   (`npm run store:graphics`), store listing, privacy policy page and upload keystore.
6. Run `npm run check`.

## License

Code: [Apache-2.0](LICENSE). Course content in `content/`:
[CC BY-SA 4.0](content/LICENSE). The "Freelingo" name, logo and icons are not
covered by these licenses; see [TRADEMARKS.md](TRADEMARKS.md).
