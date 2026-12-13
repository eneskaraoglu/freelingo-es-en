# Progress – Freelingo es -> en

The roadmap and the project's memory. One task per session (CLAUDE.md).
Full plan: language-pair architecture, security, Play identity, curriculum
(approved 2026-12-13).

## Current phase

Phase 1 – Scaffold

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

## Open questions (owner)

- [ ] iOS too, or Android only?
- [ ] Final app name ("Freelingo: Aprende inglés"?) and icon accent color
- [ ] Where the Spanish privacy policy is hosted
- [ ] GitHub repo name/owner; public now or after content review?
- [ ] Store languages: es-419 only, or also es-ES / en-US?
- [ ] Accept Spain variants (vosotros, ordenador, coche) silently in typed answers?
- [ ] Location of the new upload keystore (outside the repo)

## Phase 1 – Scaffold

- [x] Export the reference stack (tracked files only, no `.git`, build output
      or Turkish content)
- [x] `.gitignore`, `.env.example`, `gradle.properties.example`, LICENSE,
      NOTICE, `content/LICENSE`, TRADEMARKS.md, CLAUDE.md, README.md,
      no-attribution Claude settings
- [ ] Remove `tr -> en`-only files and references (docs, store text, Tatoeba
      `tur` scripts) or mark them for rewrite

## Phase 2 – Language-pair architecture (TDD)

- [ ] `langpair.json` + `app.config.ts` (replaces `app.json`; versionCode 1,
      version 1.0.0) + `src/config/langPair.ts`
- [ ] Language profiles `src/core/lang/profiles/{en,es}.ts`; generic
      `normalize`, `typeAnswer` (accent fold with notice, ñ/n as typo,
      optional subject pronouns, `¿ ¡`), `hints`
- [ ] Neutral schema: `direction: toSource|toTarget`, `pairs{target,source}`,
      `example{target,source}`, `fromLang/toLang` checked against langpair;
      optional `commonMistakes`
- [ ] `src/i18n/es.ts` with typed `UiStrings` (plural forms, percent format)
- [ ] `scripts/gen-bundle.ts` → generated bundled content; check in `npm run check`
- [ ] `speakTarget` + `voiceStatus` + missing-voice guidance (TTS settings intent)
- [ ] Signing prefix, DB name, privacy URL from langpair; logical (RTL-ready) styles
- [ ] Validator rules: placeholders, no Turkish-only letters, `¿?`/`¡!` pairs,
      review status in release mode; `content/schema.json`; gitleaks + content
      validation in CI
- [ ] Tests and Maestro flows moved to Spanish / pair-neutral fixtures

## Phase 3 – Content: Basic (section 1)

- [ ] `scripts/extract-skeleton.ts` (English only, Spanish fields as `__ES__`)
- [ ] u01, u02, u03 written natively in Spanish (guidebooks, notes, meanings,
      typical-mistake notes, pronunciation sections); cultural adaptation of
      English names/places
- [ ] Native-speaker review of section 1

## Phase 4 – Identity and store

- [ ] New icon, adaptive icon, splash and store graphics (ES→EN badge, no flags)
- [ ] Spanish store listing (es-419) + `store/check-listing.ts` Spanish rules
- [ ] Spanish privacy policy page
- [ ] New upload keystore (outside the repo)

## Phase 5 – Release 1.0.0

- [ ] `npm run content:release`, AAB, phone smoke test (`com.freelingo.es.en`)

## Phase 6 – A1 (sections 2 and 3)

- [ ] u04–u10, u81 (section 2), then u11–u17, u82 (section 3), each with
      native review; `false-friends` reference sheet

## Log

- 2026-12-13: Scaffold exported from the reference stack; repo, security and
  license files added.
