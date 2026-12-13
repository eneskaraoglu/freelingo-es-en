# Freelingo course map: Pre-A1 → B2 (en-tr)

Status: plan, 2026-10-18. Based on `phase8-curriculum-research.md` (cited
there). Replaces the 6-unit MVP map (`phase6-course-plan.md` keeps the
authoring workflow, which still applies). Unit titles, can-do goals and all
content are our own.

## 1. Structure

Like the research describes (§1): **Course → Section (one CEFR band, one
can-do goal) → Unit (one communication goal, 1–2 grammar points, guidebook)
→ Lesson (10–15 exercises) → Exercise**.

| Section | Title (TR) | CEFR | Units | New words (≈) | Learn lessons + reviews |
|---|---|---|---|---|---|
| 1 | Başlangıç | Pre-A1 | u01–u03 (done) | 99 | 14 + 3 |
| 2 | Temel 1 | A1 | u04–u10 | 300 | 42 + 7 |
| 3 | Temel 2 | A1 | u11–u17 | 330 | 42 + 7 |
| 4 | Günlük hayat 1 | A2 | u18–u25 | 420 | 48 + 8 |
| 5 | Günlük hayat 2 | A2 | u26–u33 | 440 | 48 + 8 |
| 6 | Bağımsız 1 | B1 | u34–u45 | 720 | 84 + 12 |
| 7 | Bağımsız 2 | B1 | u46–u57 | 720 | 84 + 12 |
| 8 | İleri 1 | B2 | u58–u69 | 780 | 84 + 12 |
| 9 | İleri 2 | B2 | u70–u80 | 720 | 77 + 11 |
| | **Total** | | **80 units** | **≈ 4,500** | **≈ 520 + 80** |

- Words per level: A1 ≈ 730 (with Section 1), A2 ≈ 860, B1 ≈ 1,440,
  B2 ≈ 1,500, all from the CEFR-J Wordlist level of the section or below
  (checked with `npm run wordlist`). Duolingo's ≈ 800 per level is the floor
  [research §4].
- Each section ends with a **section review** (a longer review lesson that
  mixes all its units) before the next section opens.
- Lesson size stays SPEC §4.1 (10–15 exercises, 6–10 new words); later units
  have more lessons, not bigger ones.

## 2. Progression rules (every level builds on the previous one)

1. **Only known words in sentences.** An exercise uses words introduced in
   the same or an earlier lesson (validator rule 5). New grammar is first met
   with known words.
2. **One new grammar point at a time,** first implicitly through examples,
   then explained in the guidebook, then contrasted with what came before
   (e.g. present perfect vs past simple).
3. **Recycling:** every unit reuses at least a third of its sentences' words
   from earlier units; reviews and mixed-in due words (SPEC §5.4) bring each
   word back ≥ 7 times (research §4).
4. **Ramp inside a unit:** recognition → production; listening and speaking
   from lesson 1; longer sentences toward the end; the unit review is
   hardest.
5. **Turkish-speaker focus** (research §3) gets its own contrast exercises
   and guidebook notes: articles, he/she, present perfect, prepositions,
   relative clauses, phrasal verbs, passive, conditionals, /θ ð w v/.
6. **Input grows with level:** from Section 4 short dialogues, from Section 6
   short reading texts (stories) with comprehension questions, using ≥ 98 %
   known words.

## 3. Units

Grammar levels follow research §2; "TR" marks a Turkish-speaker focus.

### Section 1 – Başlangıç (Pre-A1) – done
| Unit | Title | Can do | Grammar |
|---|---|---|---|
| u01 | Merhaba! | Greet, say my name, ask how someone is | I am / you are, my / your |
| u02 | Sayılar ve renkler | Count to 20, say my age and colours | plural -s, How old…? |
| u03 | Ailem | Introduce family, friends, pets | he / she / it (TR), his / her, this / that |

### Section 2 – Temel 1 (A1)
| Unit | Title | Can do | Grammar |
|---|---|---|---|
| u04 | Evim ve eşyalarım *(done 2026-10-18, 40 words)* | Say what is in my home and where | a / an / the (TR), there is / are, in / on / under |
| u05 | Yiyecek ve içecek *(done 2026-10-19, 42 words)* | Say what I like and want to eat | present simple I / you, like / don't like, some / any |
| u06 | Günüm *(done 2026-10-19, 43 words)* | Describe my day and times | present simple he / she + -s, always … never, at + time |
| u07 | Giysiler ve alışveriş *(done 2026-10-19, 42 words)* | Buy clothes, ask prices | How much…?, this / these, can I have…? |
| u08 | Şehrim *(done 2026-10-19, 42 words)* | Name places and give simple directions | imperatives, next to / opposite, there is / are (review) |
| u09 | Yapabilirim *(done 2026-10-19, 42 words)* | Talk about abilities and hobbies | can / can't, questions with can |
| u10 | Hava ve mevsimler *(done 2026-10-19, 42 words)* | Talk about weather, months and dates | it is + adjective, ordinal numbers, in / on (dates) |

### Section 3 – Temel 2 (A1)
| Unit | Title | Can do | Grammar |
|---|---|---|---|
| u11 | Şu an ne yapıyorsun? *(done 2026-10-19, 42 words)* | Say what is happening now | present continuous; vs present simple |
| u12 | Vücut ve sağlık *(done 2026-10-19, 42 words)* | Say what hurts, describe people | have got, adjectives order (basic) |
| u13 | İş ve meslekler *(done 2026-10-19, 42 words)* | Talk about jobs and workplaces | do / does questions and negatives |
| u14 | Okul ve dersler *(done 2026-10-19, 42 words)* | Talk about school and timetables | wh-questions, object pronouns |
| u15 | Neredeydin? *(done 2026-10-19, 42 words)* | Say where I was | past of be (was / were), yesterday, ago |
| u16 | Dün ne yaptın? *(done 2026-10-19, 42 words)* | Tell what I did | past simple regular, questions with did |
| u17 | Hafta sonu planı *(done 2026-10-19, 42 words)* | Talk about plans | going to |

### Section 4 – Günlük hayat 1 (A2)
| Unit | Title | Can do | Grammar |
|---|---|---|---|
| u18 | Geçen yaz *(done 2026-10-19, 42 words)* | Tell a short story about the past | past simple irregular |
| u19 | Karşılaştırma *(done 2026-10-19, 42 words)* | Compare things, places, people | comparatives, superlatives, as … as |
| u20 | Yolculuk *(done 2026-10-19, 42 words)* | Buy tickets, use transport | prepositions of movement (TR), how long / how far |
| u21 | Restoranda *(done 2026-10-19, 42 words)* | Order food, ask for the bill | would like, countable / uncountable, much / many / a lot of |
| u22 | Gelecek *(done 2026-10-19, 42 words)* | Predict, promise, offer | will vs going to |
| u23 | Randevular *(done 2026-10-19, 42 words)* | Make arrangements by phone | present continuous for future, time prepositions (TR) |
| u24 | Kurallar *(done 2026-10-19, 42 words)* | Talk about rules and duties | have to / must / don't have to |
| u25 | Tavsiye *(done 2026-10-19, 42 words)* | Give and ask for advice | should / shouldn't, imperatives (review) |

### Section 5 – Günlük hayat 2 (A2)
| Unit | Title | Can do | Grammar |
|---|---|---|---|
| u26 | O sırada… *(done 2026-10-19, 42 words)* | Say what was happening | past continuous vs past simple, when / while |
| u27 | Hiç … mi? *(done 2026-10-19, 42 words)* | Talk about life experiences | present perfect: ever / never (TR) |
| u28 | Az önce, henüz *(done 2026-10-19, 42 words)* | Talk about recent news | present perfect: just / already / yet vs past simple (TR) |
| u29 | Eskiden *(done 2026-10-19, 42 words)* | Compare past and present habits | used to |
| u30 | Eğer… *(done 2026-10-19, 42 words)* | Talk about real possibilities | first conditional, unless |
| u31 | Sevdiğim şeyler *(done 2026-10-19, 42 words)* | Talk about likes and plans | verb + -ing / to-infinitive |
| u32 | Para ve alışveriş *(done 2026-10-19, 42 words)* | Shop, return things, pay | first phrasal verbs (TR), few / little |
| u33 | Teknoloji *(done 2026-10-19, 42 words)* | Talk about phones, apps, internet | might / may (possibility) |

### Section 6 – Bağımsız 1 (B1)
| Unit | Title | Can do | Grammar |
|---|---|---|---|
| u34 | Ne zamandır? *(done 2026-10-19, 42 words)* | Say how long something has gone on | present perfect continuous, for / since (TR) |
| u35 | Hikâye anlatmak *(done 2026-10-19, 42 words)* | Tell a story with background | past perfect, narrative tenses |
| u36 | Fikrim şu *(done 2026-10-19, 42 words)* | Give and ask for opinions | I think / I believe, agree / disagree, so / such |
| u37 | Çevre *(done 2026-10-19, 42 words)* | Talk about nature and the environment | present and past passive (TR) |
| u38 | İş görüşmesi *(done 2026-10-19, 42 words)* | Talk about work and skills | could you / would you mind (polite requests) |
| u39 | Haberler *(done 2026-10-19, 42 words)* | Report what people said | reported statements: say / tell |
| u40 | Hayaller *(done 2026-10-19, 42 words)* | Talk about imaginary situations | second conditional (TR) |
| u41 | Tahmin *(done 2026-10-19, 42 words)* | Guess and deduce | must / might / can't (present deduction) |
| u42 | İnsanlar ve ilişkiler *(done 2026-10-20, 42 words)* | Describe people and relationships | defining relative clauses who / which / that (TR) |
| u43 | Sağlıklı yaşam *(done 2026-10-20, 42 words)* | Talk about lifestyle | too / enough, adverbs of degree |
| u44 | Seyahat sorunları *(done 2026-10-20, 42 words)* | Complain and solve problems | question tags, polite complaints |
| u45 | Kültür ve gelenekler *(done 2026-10-20, 42 words)* | Explain customs and celebrations | passive (review), be used to |

### Section 7 – Bağımsız 2 (B1)
| Unit | Title | Can do | Grammar |
|---|---|---|---|
| u46 | Hedeflerim *(done 2026-10-20, 42 words)* | Talk about goals and future plans | future continuous, hope / plan to |
| u47 | Soru sormak *(done 2026-10-20, 42 words)* | Ask politely and report questions | indirect questions, reported questions |
| u48 | Bilim ve teknoloji *(done 2026-10-20, 42 words)* | Describe how things work | passive with modals (can be, must be) |
| u49 | Pişmanlıklar *(done 2026-10-20, 42 words)* | Talk about regrets and mistakes | should have / could have (TR) |
| u50 | Eğitim *(done 2026-10-20, 42 words)* | Talk about studying and exams | phrasal verbs for study (TR) |
| u51 | Spor *(done 2026-10-20, 42 words)* | Talk about sport and competitions | past perfect vs past simple (review) |
| u52 | Para *(done 2026-10-20, 42 words)* | Talk about money and spending | quantifiers, a few / a little / plenty of |
| u53 | Şehir mi köy mü? *(done 2026-10-20, 42 words)* | Compare lifestyles | the more … the more, comparison (review) |
| u54 | Duygular *(done 2026-10-20, 42 words)* | Describe feelings and reactions | -ed / -ing adjectives, make + object + adjective |
| u55 | Ünlü insanlar *(done 2026-10-20, 42 words)* | Talk about biographies | past tenses (review), relative clauses (review) |
| u56 | Sanat ve eğlence *(done 2026-10-20, 42 words)* | Talk about films, music, books | so do I / neither do I, connectors (although) |
| u57 | Yazışma *(done 2026-10-20, 42 words)* | Write messages and emails | formal vs informal register |

### Section 8 – İleri 1 (B2)
| Unit | Title | Can do | Grammar |
|---|---|---|---|
| u58 | Keşke *(done 2026-10-20, 42 words)* | Talk about wishes | wish + past / past perfect |
| u59 | Olsaydı… *(done 2026-10-20, 42 words)* | Talk about the past differently | third and mixed conditionals (TR) |
| u60 | Toplum *(done 2026-10-20, 42 words)* | Add information about people and things | non-defining relative clauses, whose (TR) |
| u61 | Bilim haberleri *(done 2026-10-20, 42 words)* | Read and report science news | passive in all tenses, it is said that |
| u62 | İş dünyası *(done 2026-10-20, 42 words)* | Negotiate and make proposals | formal language, suggest / recommend + -ing |
| u63 | Tartışma *(done 2026-10-20, 42 words)* | Argue for and against | however, although, despite, in spite of |
| u64 | Gelecekte *(done 2026-10-20, 42 words)* | Talk about future achievements | future perfect, future continuous (review) |
| u65 | Hikâyenin devamı *(done 2026-10-20, 42 words)* | Tell detailed stories | past perfect continuous |
| u66 | Sağlık ve bilim *(done 2026-10-20, 42 words)* | Discuss health topics | reported speech (review), verbs + patterns |
| u67 | Çevre sorunları *(done 2026-10-20, 42 words)* | Explain causes and effects | cause / effect connectors, so that |
| u68 | Kariyer *(done 2026-10-20, 42 words)* | Talk about careers and change | have / get something done |
| u69 | Deyimler ve phrasal verbs *(done 2026-10-20, 42 words)* | Understand everyday idioms | three-part phrasal verbs (TR) |

### Section 9 – İleri 2 (B2)
| Unit | Title | Can do | Grammar |
|---|---|---|---|
| u70 | Medya okuryazarlığı *(done 2026-10-20, 42 words)* | Judge news and sources | modals of deduction in the past (must have) |
| u71 | Haklar ve kurallar *(done 2026-10-20, 42 words)* | Discuss rights and laws | passive reporting verbs, be supposed to |
| u72 | Küresel dünya *(done 2026-10-20, 42 words)* | Discuss travel and globalisation | articles with abstract nouns (TR) |
| u73 | Psikoloji *(done 2026-10-20, 42 words)* | Talk about behaviour and habits | gerunds and infinitives (advanced) |
| u74 | Ekonomi *(done 2026-10-20, 42 words)* | Discuss prices, work, economy | quantity and trend language |
| u75 | Teknoloji ve etik *(done 2026-10-20, 42 words)* | Discuss pros and cons of technology | conditionals (review), would rather |
| u76 | Akademik İngilizce *(done 2026-10-20, 42 words)* | Present and summarise ideas | linking and signposting |
| u77 | Mizah *(done 2026-10-20, 42 words)* | Understand jokes and wordplay | idioms, informal language |
| u78 | Edebiyat *(done 2026-10-20, 42 words)* | Talk about books and stories | narrative tenses (review) |
| u79 | Gelecek nesiller *(done 2026-10-20, 42 words)* | Speculate about the future | future forms (review) |
| u80 | Büyük tekrar *(done 2026-10-20, 42 words)* | Use everything together | all grammar (review) |

## 4. What higher levels need from the app

Planned in PROGRESS.md Phase 10 before the units that need them:
- **Fill-in-the-blank** (choose or type the missing word; grammar contrasts)
  – from Section 3.
- **Dialogues** (short conversations, choose the next line) – from Section 4.
- **Reading texts (stories)** with comprehension questions – from Section 6.
- **Section review** lesson type and a **placement / jump-ahead** test, so
  experienced learners can skip ahead (research §1.1).
- A path that stays fast with ~600 lessons (sections fold away).

## 5. Expansion units (Phase 11, planned 2026-10-21)

Added after the 80-unit map was complete (see
`phase11-course-expansion.md`): 40 topic units of 42 words that close the
A2–B2 vocabulary gap. Each unit is inserted **before the last unit of its
section** (the section review stays last) and recycles a grammar point from
that section ("touch-up"). Words come from the missing CEFR-J headwords of
the level (`npm run wordlist -- <xlsx> <level> --missing`); the candidate
words shown here are examples from that list, not the final choice.

### A1 (Sections 2–3)

| Unit | Section | Title | Can do | Touch-up | Candidate words |
|---|---|---|---|---|---|
| u81 | 2 (before u10) | Evde yardım *(done 2026-10-21, 42 words)* | Say what I do around the house | imperatives, prepositions of place | brush, bucket, blow, bottom, above, below, beside, carefully |
| u82 | 3 (before u17) | Sabahtan akşama *(done 2026-10-21, 42 words)* | Describe a day in more detail | adverbs of time and frequency | a.m., p.m., begin, awake, bright, away, another, anybody |

### A2 (Sections 4–5)

| Unit | Section | Title | Can do | Touch-up | Candidate words |
|---|---|---|---|---|---|
| u83 | 4 (before u25) | Alışveriş merkezi *(done 2026-10-21, 42 words)* | Find my way in a mall, talk about ads | comparatives | aisle, advertisement, advertising, agency, attractive, appearance |
| u84 | 4 | Ev ve eşyalar *(done 2026-10-21, 42 words)* | Describe rooms and furniture | there is / are, prepositions | armchair, alarm clock, apart, background, appropriate, adjust |
| u85 | 4 | Kutlamalar *(done 2026-10-21, 42 words)* | Plan and describe celebrations | going to, invitations | anniversary, amusement, celebrate, decorate, guest, balloon |
| u86 | 4 | Hayvanlar ve doğa *(done 2026-10-21, 42 words)* | Talk about animals and the outdoors | present simple facts | among, alive, area, insect, nest, feather |
| u87 | 5 (before u33) | Duygular 1 *(done 2026-10-21, 42 words)* | Say how people react | adverbs of manner | annoy, angrily, asleep, anyway, calm down, cheer up |
| u88 | 5 | Dijital hayat *(done 2026-10-21, 42 words)* | Talk about devices and media | can / can't, how to | audio, automatically, download, upload, screen, volume |
| u89 | 5 | Yolda *(done 2026-10-21, 42 words)* | Give and follow fuller directions | imperatives, prepositions of movement | ahead, anywhere, across, along, corner, crossing |
| u90 | 5 | Boş zaman 2 *(done 2026-10-21, 42 words)* | Describe hobbies and games | past simple | amusement, board game, collect, puzzle, race, score |

### B1 (Sections 6–7)

| Unit | Section | Title | Can do | Touch-up | Candidate words |
|---|---|---|---|---|---|
| u91 | 6 (before u45) | Gönüllülük *(done 2026-10-21, 42 words)* | Talk about helping and community work | present perfect | accompany, acceptance, access, accessible, aid, donate |
| u92 | 6 | Ev taşımak *(done 2026-10-21, 42 words)* | Organise a move, describe a new home | will / going to | abandon, accommodate, apartment block, basement, landlord, lease |
| u93 | 6 | Trafik ve sürüş *(done 2026-10-21, 42 words)* | Describe driving and road events | past continuous | aboard, accidental, accidentally, brake, lane, overtake |
| u94 | 6 | Mutfakta *(done 2026-10-21, 42 words)* | Explain recipes and cooking | sequencing, imperatives | absorb, boil, chop, grate, ingredient, stir |
| u95 | 6 | Müzik ve ritim *(done 2026-10-21, 42 words)* | Talk about music and instruments | relative clauses | academy, acoustic, album, chorus, melody, rehearse |
| u96 | 6 | Banka ve bürokrasi *(done 2026-10-21, 42 words)* | Handle forms and offices | polite requests | accountant, administration, admission, apply, document, queue |
| u97 | 6 | Alışkanlıklar *(done 2026-10-21, 42 words)* | Describe habits and changes | used to, get used to | accustom, acquire, adapt, adopt, routine, gradually |
| u98 | 7 (before u57) | Doğal afetler *(done 2026-10-21, 42 words)* | Report events and their effects | passive | ache, alert, collapse, damage, evacuate, rescue |
| u99 | 7 | Moda ve görünüm *(done 2026-10-21, 42 words)* | Describe style and clothes | -ed / -ing adjectives | accessory, adorable, elegant, fabric, fashionable, outfit |
| u100 | 7 | Uzay ve gökyüzü *(done 2026-10-21, 42 words)* | Talk about space and the sky | future forms | advance, astronaut, crew, launch, orbit, telescope |
| u101 | 7 | Reklam ve tüketici *(done 2026-10-21, 42 words)* | Judge ads and offers | question tags | ad, advert, appeal, bargain, brand, consumer |
| u102 | 7 | Hobiler ve el işleri *(done 2026-10-21, 42 words)* | Describe crafts and DIY | have to / need to | adjust, assemble, carve, glue, knit, tool |
| u103 | 7 | Mahalle hayatı *(done 2026-10-21, 42 words)* | Talk about neighbours and local life | so do I / neither do I | addressee, acquaintance, neighbourhood, resident, gossip, noise |
| u104 | 7 | Zamanı yönetmek *(done 2026-10-21, 42 words)* | Plan time and priorities | the more … the more | accuracy, accurately, deadline, postpone, priority, schedule |

### B2 (Sections 8–9)

| Unit | Section | Title | Can do | Touch-up | Candidate words |
|---|---|---|---|---|---|
| u105 | 8 (before u69) | Mimari ve tasarım *(done 2026-10-21, 42 words)* | Describe buildings and design | non-defining relative clauses | abstract, architect, concrete, façade, layout, spacious |
| u106 | 8 | Suç ve adalet *(done 2026-10-21, 42 words)* | Discuss crime and the law | passive reporting | abuse, accusation, burglary, convict, evidence, sentence |
| u107 | 8 | Tıp haberleri *(done 2026-10-21, 42 words)* | Read health news | passive in all tenses | acute, addict, adequate, chronic, dose, symptom |
| u108 | 8 | Girişimcilik *(done 2026-10-21, 42 words)* | Pitch and evaluate a business idea | suggest / recommend | affordable, adequately, asset, budget, revenue, startup |
| u109 | 8 | Konaklama ve seyahat *(done 2026-10-21, 42 words)* | Book and review accommodation | would rather | accommodation, accessibility, amenity, en suite, host, review |
| u110 | 8 | Kişilik ve ilişkiler 2 *(done 2026-10-21, 42 words)* | Describe character in depth | although / despite | affectionate, adventurous, adaptable, admirable, arrogant, assertive |
| u111 | 8 | Hükümet ve siyaset *(done 2026-10-21, 42 words)* | Discuss policy and elections | cause / effect connectors | administrative, accordingly, ballot, campaign, candidate, policy |
| u112 | 8 | Dil ve iletişim *(done 2026-10-21, 42 words)* | Talk about how people communicate | reporting verbs | abruptly, actual, actively, articulate, gesture, interrupt |
| u113 | 9 (before u80) | Felsefe ve inanç *(done 2026-10-21, 42 words)* | Discuss ideas and beliefs | past deduction | absurd, abstract, belief, ethics, moral, principle |
| u114 | 9 | Sanat eleştirisi *(done 2026-10-21, 42 words)* | Review art, film and music | linking words | admirable, admiringly, aesthetic, critique, masterpiece, portray |
| u115 | 9 | Bilim ve keşif 2 *(done 2026-10-21, 42 words)* | Explain discoveries and methods | passive reporting | accumulate, acid, adaptation, analyse, hypothesis, specimen |
| u116 | 9 | Çalışma hayatı 2 *(done 2026-10-21, 42 words)* | Discuss careers and workplace culture | have / get something done | advancement, appraisal, colleague, mentor, promotion, workload |
| u117 | 9 | Çevre ve enerji 2 *(done 2026-10-21, 42 words)* | Argue about energy and climate policy | conditionals | adverse, adversely, carbon, emission, renewable, sustainable |
| u118 | 9 | Tarih ve miras *(done 2026-10-21, 42 words)* | Tell history and heritage stories | narrative tenses | ancestor, archive, colonial, dynasty, heritage, monument |
| u119 | 9 | Dijital kültür *(done 2026-10-21, 42 words)* | Discuss online life and its ethics | gerunds and infinitives | additionally, adaptable, algorithm, anonymous, influencer, viral |
| u120 | 9 | Akademik ve resmi 2 *(done 2026-10-21, 42 words)* | Write formal and academic texts | signposting, register | abruptly, accordingly, adequate, cite, hypothesis, moreover |

Expected CEFR-J coverage after Phase 11: A2 ≈ 80 %, B1 ≈ 60 %, B2 ≈ 43 %.
