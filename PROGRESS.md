# Progress – Freelingo es -> en

The roadmap and the project's memory. One task per session (CLAUDE.md).
Full plan: language-pair architecture, security, Play identity, curriculum
(approved 2026-12-13).

## Current phase

Phase 2 – Language-pair architecture

## Decisions

- 2026-12-13: Source `es` (neutral Latin American Spanish, "tú"/"ustedes"),
  target `en`, package `com.freelingo.es.en`, TTS `en-US`.
- 2026-12-13: First scope Basic + A1 (19 units). Staged releases: 1.0.0
  (versionCode 1) ships section 1 only (u01–u03); sections 2 and 3 follow in
  updates.
- 2026-12-13: Spanish text is written natively by Claude from the English
  original (never translated from Turkish) and reviewed by a native Latin
  American Spanish speaker before release.
- 2026-12-13: Code Apache-2.0, content CC BY-SA 4.0, brand in TRADEMARKS.md.
- 2026-12-13: No ads, Firebase, analytics or in-app purchases.
- 2026-12-13: Android only for now (no iOS bundle ID, no iOS-specific work).
- 2026-12-13: App name "Freelingo: Aprende inglés".
- 2026-12-19: Icon (replaces the "ES→EN" badge without flags of
  2026-12-13): the mark shared by every Freelingo app, with the Spanish flag
  (small, behind) and the US flag (large, in front; the app speaks en-US).
- 2026-12-13: Repository is public from the start.
- 2026-12-13: Store listings in es-419 (default), es-ES and en-US.
- 2026-12-13: Spain variants (vosotros, ordenador, coche, móvil) are accepted
  silently in typed answers, never shown.
- 2026-12-13: The new upload keystore is kept outside the repo.

## Open questions (owner)

- [x] Privacy policy hosting: the owner's site repo eneskaraoglu.github.io, like the other
      Freelingo apps (owner, 2026-12-19); same URL as in langpair.json

## Phase 1 – Scaffold

- [x] Export the reference stack (tracked files only, no `.git`, build output
      or Turkish content)
- [x] `.gitignore`, `.env.example`, `gradle.properties.example`, LICENSE,
      NOTICE, `content/LICENSE`, TRADEMARKS.md, CLAUDE.md, README.md,
      no-attribution Claude settings
- [x] Remove `tr -> en`-only files and references or mark them for rewrite:
      Turkish curriculum doc replaced by `docs/curriculum-es-en.md`; review
      checklist, content sources and store listing rewritten; SPEC and
      RELEASE marked as being adapted. Still to rewrite (see their phases):
      `src/` + tests + `jest/globalSetup.js` time zone (Phase 2),
      `e2e/`, `release-tests/`, `store/flows/` (Phase 2, after i18n),
      Tatoeba `tur` scripts and `scripts/review/reviewSheet.ts` (Phase 2),
      `store/check-listing.ts`, `store/graphics/feature-graphic.html`,
      `docs/RELEASE.md` (Phase 4), `docs/SPEC.md` (with each feature)

## Phase 2 – Language-pair architecture (TDD)

- [x] `langpair.json` + `app.config.ts` (replaces `app.json`; versionCode 1,
      version 1.0.0; Android only) + `src/config/langPair.ts`; signing
      prefix, DB name, privacy URL and smoke-test appId from langpair
- [x] Language profiles `src/core/lang/profiles/{en,es}.ts`; generic
      `normalize`, `typeAnswer` (accent fold with notice, ñ/n as typo,
      optional subject pronouns, `¿ ¡`, English -ed and his/her/their strict),
      `hints` (Spanish stems)
- [x] Neutral schema: `direction: toSource|toTarget`, `pairs{target,source}`,
      `example{target,source}`, `fromLang/toLang` and course id checked
      against langpair (rule 13); optional `commonMistakes` with feedback
- [x] `src/i18n/es.ts` with typed `UiStrings` (plural forms, percent format);
      UI tests match text through `t.*` and `src/testing/match.ts`
- [x] `scripts/gen-bundle.ts` → generated bundled content; check in `npm run check`
- [x] `speakTarget` + `voiceStatus` + missing-voice guidance (TTS settings intent)
- [ ] Logical (RTL-ready) styles: `marginStart/End` etc., target text pinned LTR
- [ ] Validator rules: placeholders, no Turkish-only letters, `¿?`/`¡!` pairs,
      review status in release mode; `content/schema.json`; gitleaks + content
      validation in CI
- [ ] Tests and Maestro flows moved to Spanish / pair-neutral fixtures

## Phase 3 – Content: Basic (section 1)

- [x] `scripts/extract-skeleton.ts` (English only, source fields as `__SOURCE__`
      markers) + `scripts/fill-source.ts` (worksheet → content)
- [x] u01, u02, u03 written natively in Spanish (guidebooks, notes, meanings,
      typical-mistake notes, pronunciation sections); cultural adaptation of
      English names/places
- [ ] Native-speaker review of section 1

## Phase 4 – Identity and store

- [x] Two-flag icon shared by every Freelingo app (adaptive icon, splash,
      store graphics) from `store/brand.json` (`npm run store:graphics`);
      the feature graphic's Spanish text needs the native review
- [x] Store listings es-419 (default), es-ES, en-US + `store/check-listing.ts`
      Spanish rules (texts need the native review; screenshots open)
- [x] Spanish privacy policy page
- [x] New upload keystore (outside the repo)

## Phase 5 – Release 1.0.0

- [ ] `npm run content:release`, AAB, phone smoke test (`com.freelingo.es.en`)
      (release recorded and AAB built 2026-12-19; phone smoke test open)

## Phase 6 – A1 (sections 2 and 3)

- [ ] u04–u10, u81 (section 2), then u11–u17, u82 (section 3), each with
      native review; `false-friends` reference sheet (and an e2e flow that
      opens it, like the reference's `open-sheet.yaml`)

## Phase 7 – Hearing the target language (owner request 2026-12-19, ported from the tr -> en app)

- [x] A1 Word audio in every exercise: 🔊 next to target-language prompts, target choices / pair words / tiles spoken on tap, 🔊 next to the target-language answer in the feedback panel (SPEC §8.4)
- [ ] A2 Autoplay: speak a target-language prompt once when it appears; Settings switch (profile schema change), default on, follows "can't listen now"

## Log

- 2026-12-13: Scaffold exported from the reference stack; repo, security and
  license files added.
- 2026-12-13: Owner answered the open questions (Decisions); Phase 1 done:
  tr-only docs replaced or marked for rewrite.
- 2026-12-13: langpair.json + app.config.ts (com.freelingo.es.en, 1.0.0 / 1,
  Android only); signing plugin takes the pair's prefix. Known red until the
  content tasks: tsc (content/en-tr imports) and 4 content-backed test suites.
- 2026-12-13: Language profiles (en, es) drive normalization, typo rules and
  hints; legacy 'en-tr'/'tr-en' directions are read through answerSide()
  until the neutral schema task. English strict targets live in the en
  profile (shared by every pair) instead of a per-pair grading.json.
- 2026-12-13: Neutral content schema (toSource/toTarget, target/source
  fields), rule 13 ties course.json to langpair.json, commonMistakes notes
  shown on matching wrong answers. Test IDs renamed en-tr.* → es-en.*.
- 2026-12-13: Spanish interface text (`src/i18n/es.ts`, chosen by
  `langPair.sourceLang`); UI tests now build expected text from `t.*`, so they
  hold for any source language.
- 2026-12-13: gen-bundle replaces the 120 hand-written content imports;
  extract-skeleton/fill-source derive a course from the reference without
  carrying its source language; section 1 (u01–u03, 17 lessons, 240
  exercises, 99 items) written in Spanish with typical-mistake notes and
  names adapted (Carlos, Diego, Lucía, Sofía, Luna). Status: draft, awaiting
  native review. Reference release SQL fixtures removed (es-en has no
  release yet).
- 2026-12-13: Speech uses langpair ttsLocale (other variants of the language
  as fallback); Settings shows the voice status, the path warns when no
  English voice is installed, with a button to the TTS settings.
- 2026-12-13: First phone test: release APK (debug-signed, no upload key yet)
  installed on an LG phone as com.freelingo.es.en next to the other apps;
  release-tests/phone-smoke.yaml (now Spanish) passes: onboarding, lesson 1,
  results, reminders, streak. e2e/complete-first-lesson.yaml moved to
  Spanish; open-sheet.yaml removed until a sheet exists. Still open in the
  flows task: store/flows/screenshots.yaml (Phase 4).
- 2026-12-19: Two-flag icon – owner standardised the icon of all five
  Freelingo apps: same mark and blue, launcher name "Freelingo", and the
  source flag (Spain, small, behind) and target flag (USA, large, in front)
  at the bubble's bottom right. Shared `store/graphics/{flags,build}.ts`,
  `store/render-graphics.ts` and `store/__tests__/graphics.test.ts` (same as
  `tr -> de`) build the sources from `store/brand.json`; the feature graphic
  was Turkish ("Kısa derslerle İngilizce öğren") and is now Spanish
  ("Aprende inglés con lecciones cortas"; Sin anuncios, Sin cuenta, Sin
  conexión). 14 tests.
- 2026-12-19: First upload prepared – owner asked to prepare the first Google Play upload with an AAB although the course is still small (it freezes today's lesson and item IDs). Upload key `freelingo-es-en-upload` (PKCS12, RSA 2048, CN=Freelingo es-en, SHA-256 BD:AA:E7:…:2F:E7) created in D:/CODE-BASE/MOBIL/freelingo-signing next to the other Freelingo keys, random password never printed, README without the password there; Gradle reads it from `FREELINGO_ES_EN_UPLOAD_*` in ~/.gradle/gradle.properties. Privacy policy page published on the site repo (eneskaraoglu.github.io/freelingo-es-en/privacy/). `content:release` recorded 1.0.0 (1), then prebuild and `bundleRelease assembleRelease` signed with the new key (checked); `release/freelingo-es-en-1.0.0-1.aab` and `.apk`. Still open: phone screenshots and smoke test (phone not connected), creating the app in Play Console and the upload (owner; no browser or Play API access here). `store/check-listing.ts` now also checks the Spanish headings and Spanish price words. The section 1 native review is still a release blocker.
- 2026-12-19: Play Console – app "Freelingo: Aprende inglés" (com.freelingo.es.en,
  es-419, free) created; 1.0.0 (1) published on internal testing; store
  listing draft (es-419 texts, icon, feature graphic; screenshots and the
  es-ES/en-US translations missing). App content (privacy URL, no ads, no sign-in, no advertising ID (APK has no AD_ID permission), not government/financial/health, target ages 13-15/16-17/18+, data safety: nothing collected or shared) and the IARC content rating (All Other App Types, educational, no other content: ClassInd L, ESRB Everyone) were completed in Play Console through Claude in Chrome at the owner's request.
- 2026-12-19: Folder move – the Freelingo checkouts and the signing folder now live under `D:\CODE-BASE\MOBIL\freelingo\` (`freelingo-tr-en` is the `codeek-lang` checkout, renamed locally; the GitHub repo keeps its name); the upload key paths in `~/.gradle/gradle.properties` and tr-es `keystore.properties` point to `freelingo\freelingo-signing`.
- 2026-12-19: A1 Word audio – owner asked to hear words, not only read them (same change as tr -> en `ee423a6`): `useSpeakTarget` (Settings speed), 🔊 on target-language prompts in selectMeaning / wordBank / typeAnswer, target choices, matchPairs target words, wordBank target tiles and fillBlank choices spoken on tap, 🔊 next to the target-language answer in FeedbackPanel (`targetAnswer` in src/core/lesson/spokenAnswer.ts); AudioButton now follows the speed setting; 16 new tests, `npm run check` green. Autoplay (A2) is next.
- 2026-12-19: Release 1.0.1 (versionCode 2) – owner asked to ship the word-audio change (A1) to Google Play: version raised, prebuild and `bundleRelease assembleRelease` signed with the upload key (certificate checked against the previous AAB), `release/freelingo-es-en-1.0.1-2.aab` and `.apk`, `content:release` recorded, `npm run check` green. Target track: internal testing. Not smoke-tested on a phone.
- 2026-12-19: Play Console – 1.0.1 (2) published on internal testing with es-419 release notes (AAB dropped in by the owner, the rest through Claude in Chrome).
