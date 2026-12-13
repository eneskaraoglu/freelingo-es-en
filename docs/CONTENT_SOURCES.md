# Content sources

Every external dataset used in `content/` must be listed in the table
below with its license (CLAUDE.md). The content validator (rule 8) rejects
any `source.dataset` that is not in this table.

## Datasets

| Dataset | License | Link | Used for | Added |
|---|---|---|---|---|
| CEFR-J | CEFR-J Wordlist Version 1.6, © Tono Laboratory, Tokyo University of Foreign Studies. Free "for both research and commercial purposes with a proper acknowledgement of the source"; making a modified list is allowed with citation (Japanese terms). Redistribution of the file itself is not addressed, so it is not committed. | https://www.cefr-j.org/download.html | CEFR levels of English words; planning which words the course teaches (inherited from the `tr -> en` course plan) | 2026-12-13 |

Tatoeba (CC BY 2.0 FR) was used by the `tr -> en` reference course for
candidate sentences. The Basic + A1 units of this course use no Tatoeba
sentences. If English–Spanish pairs are used later, add Tatoeba to the
table, credit authors with `source.authors` and treat the Spanish side like
our own text (native review).

### CEFR-J Wordlist

Required acknowledgement (shown in the app's About text once CEFR-J levels
ship): *The CEFR-J Wordlist Version 1.6. Compiled by Yukio Tono, Tokyo
University of Foreign Studies. Retrieved from
https://www.cefr-j.org/download.html.*

To regenerate the planning list: download `CEFRJ_wordlist_ver1.6.zip` from
the link above, unzip it, then run
`npm run wordlist -- "<path>/CEFR-J Wordlist Ver1.6.xlsx" [A1|A2|B1|B2]`.
It writes that level's entries to `.generated/cefrj-<level>.json`
(not committed).

## Original content

All text in `content/es-en/` is written by this project and released with
the app under CC BY-SA 4.0 (`content/LICENSE`).

- **English** words and sentences build on the original (non-dataset)
  English content of the `tr -> en` Freelingo course by the same project,
  adapted for Latin American learners (names, places).
- **Spanish** meanings, explanations, guidebooks, notes and translation
  sentences are written natively for Spanish speakers from the English
  original. They are not translated from the Turkish course and are not
  machine translated.

Review process: `docs/content-review-checklist.md`. The review status of
every unit is kept in `content/es-en/review-status.json`.
