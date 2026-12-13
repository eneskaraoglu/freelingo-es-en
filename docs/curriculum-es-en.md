# Curriculum `es -> en`: Basic + A1

English for Spanish speakers (neutral Latin American Spanish interface).
Approved by the owner on 2026-12-13 as part of the project plan.

The English content (words, sentences, TTS) builds on the `tr -> en`
reference course. Its Turkish layer is **not** used: every Spanish meaning,
explanation, hint and translation sentence is written natively for Spanish
speakers from the English original (CLAUDE.md).

## 1. Scope and releases

| Section | CEFR | Units | Release |
|---|---|---|---|
| s1 Básico | Pre-A1 | u01–u03 (17 lessons) | 1.0.0 (versionCode 1) |
| s2 A1 · Parte 1 | A1 | u04–u10, u81 | update |
| s3 A1 · Parte 2 | A1 | u11–u17, u82 | update |

In total: 19 units, 131 lessons, about 1,940 exercises and 770 new words.
Higher levels (A2–B2) reuse the same schema later: new sections are added to
`course.json`, and released lesson and item IDs never change
(`content/es-en/released.json`).

## 2. What changes compared with the `tr -> en` course

The unit order stays the same. Explanations aimed at Turkish speakers are
dropped (SOV vs SVO, the "be" verb as a suffix, Turkish case endings).
Explanations for Spanish speakers are added:

| Unit | Topic | Emphasis for Spanish speakers |
|---|---|---|
| u01 | Greetings, *be* | **The subject is always written**: *Soy María* → *I am María* (not *Am María*). *ser* and *estar* are both *be*. Cognates for a confident start |
| u02 | Numbers, colors | **Age with *be***: *I am 20 (years old)*, not *I have 20 years*. **Adjective before the noun, never plural**: *red cars*, not *cars reds* / *reds cars* |
| u03 | Family | **his / her / their** for the one Spanish word *su*. Possessive *'s* (*María's brother*) |
| u04 | Home | *there is / there are* for *hay*. *in / on / at* for *en* |
| u05 | Food | **do / don't**: Spanish has no auxiliary in questions and negatives. *Me gusta el café* → *I like coffee* (no *the* for things in general). ***tener* → *be***: *I am hungry / thirsty* |
| u06 | My day | **Third-person -s and does / doesn't**. **make / do** (*make breakfast*, *do homework*). *It is three o'clock* (subject again) |
| u07 | Clothes, shopping | Adjective order again. False friend *large* ≠ *largo* (*long*) |
| u08 | My city | False friend *library* ≠ *librería* (*bookstore*). *Is there a bank?* |
| u09 | I can | *can* + verb: not *can to swim*, not *he cans*. *I like swimming* |
| u81 | Housework | make / do with chores (*do the dishes*, *make the bed*) |
| u10 | Weather | **Focus unit for dropped subjects**: *It is raining*, *It is cold* (not *Is raining*). *I am cold* (not *I have cold*) |
| u11 | Present continuous | Spanish has the same form (*estoy comiendo*): a helpful similarity; differences in use |
| u12 | Body, health | **Possessives with body parts**: *I wash my hands* (not *the hands*). False friend *embarrassed* ≠ *embarazada* (*pregnant*) |
| u13 | Jobs | **Article with jobs**: *I am a teacher* (*Soy profesor* has none) |
| u14 | School, question words | Questions with *do / does*. *make a mistake*. False friend *assist* ≠ *asistir* (*attend*) |
| u15 | was / were | *There was / there were* |
| u16 | Past simple | *did / didn't*. **-ed pronunciation** /t/ /d/ /ɪd/ (not *work-ed*) |
| u82 | Morning to night | Time phrases (*in the morning*, *at night*). False friend *actually* ≠ *actualmente* (*currently*) |
| u17 | Weekend plans | *going to* (Spanish *voy a*: a helpful similarity) |

## 3. Pronunciation

Every guidebook gets a short **Pronunciación** section, and listening
exercises add minimal pairs (listenTap with the other word as distractor):

- No extra *e* before *s* + consonant: *speak*, *school*, *student*
  (not *espeak*, *eschool*).
- *b* and *v* are different sounds in English: *very* / *berry*.
- *th*: /θ/ *think*, /ð/ *this*.
- Short and long vowels: *ship* / *sheep*, *live* / *leave*, *full* / *fool*.
- *h* is pronounced: *hello*, *house*.
- *-ed* endings: /t/ *worked*, /d/ *played*, /ɪd/ *wanted*.

## 4. Helpful similarities

- Same basic word order (subject + verb + object).
- Many Latin-based cognates: *hospital*, *animal*, *important*, *family*;
  patterns *-tion* / *-ción*, *-ity* / *-idad*, *-ly* / *-mente*,
  *-ous* / *-oso*.
- Same alphabet.
- Present continuous and *going to* have direct Spanish counterparts.

These are pointed out in the u01 and u02 guidebooks and in notes where they
help.

## 5. Typical-mistake feedback

Typed and word-bank exercises can list `commonMistakes`: a wrong answer a
Spanish speaker is likely to give and a short explanation in Spanish, shown
when the learner gives exactly that answer. For example, *Is raining.* →
"En inglés la oración siempre lleva sujeto: *It is raining.*"

## 6. Reference sheets

- `false-friends` (A1): *actually*, *embarrassed*, *assist*, *library*,
  *large*, *exit*, *carpet*, *sensible*, *realize*, … with a meaning drill.
- The reference course's sheets (irregular verbs, tenses, prepositions,
  phrasal verbs, linking words) come with A2+.

## 7. Spanish variety and accepted answers

- Shown form: neutral Latin American Spanish (*tú*, *ustedes*,
  *computadora*, *carro / auto*, *celular*).
- Accepted silently in typed answers (owner, 2026-12-13): Spain variants
  such as *vosotros* forms, *ordenador*, *coche*, *móvil*.
- When the English is neutral in gender or formality (*you are tired*),
  every Spanish variant is accepted (*estás cansado / cansada*,
  *está cansado*, *están cansados* …).
- A leading subject pronoun is optional (*Soy estudiante* = *Yo soy
  estudiante*).
- Missing accents (á é í ó ú ü) are accepted with a short notice; *n* for
  *ñ* counts as a typo.

## 8. Cultural adaptation of the English content

About 70 Turkish names and places in the reference sentences (Ali, Elif,
Zeynep, Emre, Deniz, Ayşe, Ankara, "Turkish") are replaced with names and
places familiar across Latin America (María, Carlos, Lucía, Diego,
Mexico City, Bogotá, Lima, Buenos Aires; "Spanish").
