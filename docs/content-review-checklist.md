# Native-speaker content review – checklist

Every unit is a draft until a native **Latin American Spanish** speaker with
good English has reviewed it. The reviewer should not be its author. A
teacher of English is ideal. Content is written natively in Spanish from the
English original, never translated from another language (CLAUDE.md).

## How to review a unit

1. `npm run review:export -- u01` writes `.generated/review/u01.md`: the
   unit's words with every accepted meaning, every sentence a learner sees
   with the answers the app accepts, and the guidebook.
2. Go through the sheet with the checklist below. Mark each line ✓ or write
   the correction next to it.
3. Play the unit once in the app (Expo Go or a test build): type a few
   natural alternatives and check they are accepted.
4. Give the sheet back. The author fixes the content, the reviewer checks
   the fixes, and the unit's entry in `content/es-en/review-status.json`
   becomes `reviewed` with the reviewer and date. `npm run content:release`
   refuses units that are not reviewed.

Fixing a released word: its English text cannot change (released-content
gate, `docs/RELEASE.md`). Add a new item and stop using the old one in new
exercises; meanings, notes and sentences can be corrected freely.

## Checklist

### Spanish
- [ ] Every Spanish sentence sounds natural to a native speaker from Latin America (not a word-by-word rendering of the English).
- [ ] Neutral Latin American usage: *tú* and *ustedes*, no *vosotros*, no regional slang; words understood across the region (*computadora*, *celular*, *carro / auto*).
- [ ] Spelling, accents (á é í ó ú ü ñ) and punctuation are correct, including opening `¿` and `¡`.
- [ ] Meanings of a word list every common translation a learner might type; Spain variants (*ordenador*, *coche*, *vosotros* forms) are accepted but never shown.
- [ ] When the English is neutral in gender or formality (*you*, *tired*), every Spanish variant is accepted (*cansado / cansada*, *tú / usted / ustedes*).
- [ ] Answers with and without a subject pronoun are both accepted (*Soy estudiante* / *Yo soy estudiante*).
- [ ] Grammar notes and the guidebook explain the point correctly and simply for Spanish speakers, with correct examples.
- [ ] The tone is friendly and neutral (*tú*); nothing childish, rude or culturally insensitive.

### English
- [ ] Every English word and sentence is correct US English; UK spellings are listed as accepted variants (`variants`).
- [ ] Sentences sound natural and are at the unit's level (CEFR-J level of the words, grammar of the unit).
- [ ] Typed answers accept every reasonable correct answer (word order variants, contractions, *mom / mother*), and nothing wrong.
- [ ] Word-bank and listening tiles: no wrong tile could also form a correct answer.
- [ ] Spoken sentences are sensible to say aloud.
- [ ] Names and places fit Latin American learners (no leftovers from other courses).

### Learning
- [ ] Each lesson only uses words taught in it or earlier (the validator checks IDs; the reviewer checks meaning).
- [ ] New words are not too many in one lesson; sentences repeat earlier words.
- [ ] Wrong choices in multiple choice are clearly wrong for a learner who knows the word.
- [ ] The guidebook covers what the lessons practise, including the Spanish-speaker difficulty of the unit (`docs/curriculum-es-en.md` §2) and its pronunciation section (§3).
- [ ] `commonMistakes` notes describe a mistake Spanish speakers really make and explain it briefly in Spanish.

### Rights and safety
- [ ] All text is original or comes from a dataset listed in `docs/CONTENT_SOURCES.md` with its `source`.
- [ ] No names of real people, brands or other apps; nothing unsuitable for ages 13+.
