# Project: Freelingo es -> en

Free, offline-first app that teaches English (target language) to Spanish
speakers (source language). The interface is neutral Latin American Spanish
("tú", "ustedes"). One language pair per app and per public repository;
this repo was derived from the `tr -> en` reference app (`com.freelingo.app`).

## Session rules (read every time)

1. At the start of every session, read `PROGRESS.md` and `docs/SPEC.md`.
2. Work on exactly ONE unchecked task from `PROGRESS.md` per session.
3. Before writing code or documents, present a short plan and wait for approval.
4. For code: write tests first, then the implementation (TDD).
5. A task is only "done" when all checks pass (`npm run check`).
6. When a task is done: tick it in `PROGRESS.md`, add a one-line note under
   "Log", and make a git commit (see Git rules).
7. If something in the spec is unclear or contradictory, ask instead of guessing.
8. Keep `PROGRESS.md` and the docs up to date; they are the project's memory.

## Language pair rules

- Terminology: always `source -> target`, e.g. `es -> en`, `pt -> en`,
  `tr -> en`. Pair IDs in files and content IDs use the same order: `es-en`.
- All pair-specific values (source/target language, package name, TTS locale,
  app name, signing prefix, privacy URL, UI direction) live in
  `langpair.json`. Never hard-code a language code, locale, language name,
  package name or app name in code.
- Two layers: interface text and explanations depend on SOURCE_LANG
  (`src/i18n/<source>.ts`, explanation fields in content); lesson content
  depends on TARGET_LANG (English items and sentences, TTS).
- Never produce language content by mechanical or machine translation, and
  never translate from another pair's source language (e.g. Turkish). Write
  source-language text natively from the English original, for the needs of
  source-language speakers, following that language's own grammar and style
  norms. Every unit needs a native-speaker review before release
  (`content/<pairId>/review-status.json`).
- Spanish: neutral Latin American Spanish, correct accents and `¿…?` / `¡…!`.

## Git rules

- Commit messages and PR descriptions are in English and follow Conventional
  Commits: `feat:`, `fix:`, `content:`, `docs:`, `chore:`, `test:`,
  `refactor:`, `build:`, `ci:` (optional scope, e.g. `fix(grading): …`).
- No AI or Claude attribution anywhere: no `Co-Authored-By: Claude …`
  trailer, no "Generated with Claude Code" line, in commits or PRs. This is
  also turned off in `.claude/settings.json` (`attribution`).
- Never commit secrets: keystores (`*.jks`, `*.keystore`), Gradle properties
  with passwords, `.env`, `google-services.json`, `GoogleService-Info.plist`,
  service-account keys, real ad/IAP IDs. Only `.example` templates are
  committed.
- Never push without the owner's explicit approval.

## Legal and ethical guardrails

- Never decompile, unpack, or inspect another app's binaries, private APIs, or
  network traffic.
- Never copy another app's code, lesson content, sentences, audio, images,
  mascots, colors-as-brand, names, or logos.
- Lesson content must be original or come from openly licensed sources.
  Record the license of every external dataset in `docs/CONTENT_SOURCES.md`.
- Code is Apache-2.0, content is CC BY-SA 4.0; the "Freelingo" name and logo
  are not licensed (`TRADEMARKS.md`).

## Tech stack

- Expo + React Native + TypeScript (strict mode)
- Local-first: SQLite on device; no backend, ads, analytics or accounts
- Tests: Jest (unit/logic), React Native Testing Library (components),
  Maestro (end-to-end flows)
- Text-to-speech: on-device TTS only (locale from `langpair.json`), no paid APIs
- Node.js >= 22.13 (required by Expo SDK 58)

## Environment

- Developer machine is Windows. Prefer cross-platform npm scripts over
  bash-only commands.

## Commands

- Install: `npm install`
- Unit tests: `npm test`
- Type check: `npx tsc --noEmit`
- Lint: `npm run lint` (warnings fail)
- Content validation: `npm run validate:content`
- All checks: `npm run check`
- Start app: `npx expo start`
- End-to-end (Maestro, needs a running emulator and Metro): `npm run e2e`
  (see `e2e/README.md`)

## Code style

- Small, pure functions for learning logic (spaced repetition, scoring, XP,
  answer normalization) so they are easy to unit test.
- Keep UI and learning logic separate: `src/core/` for logic,
  `src/features/` for screens, `src/data/` for storage.
- No hard-coded lesson content or UI text in components; content lives in
  `content/` as JSON validated by a schema, UI text in `src/i18n/`.
