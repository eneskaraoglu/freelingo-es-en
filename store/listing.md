# Freelingo es -> en – Google Play store listing

Texts for the first upload (2026-12-19), describing only what is in the app
today; update "Contenido actual" / "In the app today" with every content
release. The Spanish texts were written natively for Latin American readers
(tú) and still need the native-speaker review (PROGRESS.md) before the
public release. Screenshot captions come with the phone screenshots.

Copy each block into **Play Console → Grow users → Store presence → Main
store listing**. Languages (owner, 2026-12-13): **Spanish – Latin America
(es-419)** is the default; add **Spanish – Spain (es-ES)** with the same
Spanish texts and **English (en-US)** under "Manage translations". Limits:
app name 30, short description 80, full description 4,000 characters
(checked with `npx tsx store/check-listing.ts`).

Rules: no other apps' names, no "best/#1" claims, no promises about content
that is not in the app yet, and no price or promotion words (gratis,
gratuito, oferta, descuento, rebaja, free, sale, discount) in the app name,
icon or graphics (Play metadata policy). The descriptions may say that the
app is free.

---

## Español (es-419) – default; also es-ES

### Nombre de la app
```
Freelingo: Aprende inglés
```

### Descripción breve
```
Aprende inglés con lecciones cortas. Gratis, sin anuncios y sin crear cuenta.
```

### Descripción completa
```
Freelingo es una aplicación gratuita para hispanohablantes que quieren aprender inglés. Aprende palabras y oraciones con lecciones cortas de pocos minutos al día: escucha, escribe y habla.

GRATIS DE VERDAD
• Sin anuncios, sin suscripción, sin compras.
• No necesitas crear una cuenta.
• Sin vidas ni límites de energía: haz todas las lecciones que quieras.

TUS DATOS SON TUYOS
• Tu progreso se guarda solo en tu teléfono.
• No se recopilan datos personales ni hay seguimiento.
• Funciona sin conexión.

¿CÓMO APRENDES?
• Elige el significado: encuentra el español o el inglés de cada palabra.
• Une las parejas de palabras.
• Arma oraciones con fichas de palabras.
• Escucha y arma la oración que oyes; si quieres, más despacio.
• Escribe tu respuesta: los errores pequeños de escritura se corrigen con paciencia y las contracciones (I'm, don't) se aceptan.
• Dilo en voz alta: di la oración, escucha cómo se dice y evalúate. No se usa el micrófono.

REPASO INTELIGENTE
• Las palabras que empiezas a olvidar vuelven justo a tiempo.
• Los ejercicios que fallaste se repiten al final de la lección.

PENSADO PARA HISPANOHABLANTES
• Todas las explicaciones están en español.
• Cada unidad tiene una guía breve que compara el inglés con el español.

MOTIVACIÓN
• Meta diaria, racha y XP.
• Recordatorio diario opcional (notificación local).

CONTENIDO ACTUAL
• Primeros pasos: saludos, números y colores, y la familia (3 unidades, 17 lecciones).
• Las nuevas unidades llegan con actualizaciones; las lecciones que terminaste se conservan.

El inglés se escucha con el motor de texto a voz de tu teléfono; si no tienes una voz en inglés instalada, la aplicación te muestra cómo agregarla.

Freelingo está pensada para personas de 13 años o más.

Política de privacidad: https://eneskaraoglu.github.io/freelingo-es-en/privacy/
```

---

## English (en-US)

### App name
```
Freelingo: Learn English
```

### Short description
```
Learn English in short lessons. Free, no ads, no account needed.
```

### Full description
```
Freelingo is a free app for Spanish speakers who want to learn English. Learn words and sentences in short lessons of a few minutes a day: listen, type and speak.

COMPLETELY FREE
• No ads, no subscription, no purchases.
• No account needed.
• No hearts or energy limits: do as many lessons as you like.

YOUR DATA STAYS WITH YOU
• Your progress is stored only on your phone.
• No personal data is collected, no tracking.
• Works offline.

HOW YOU LEARN
• Choose the meaning: find the Spanish or English for each word.
• Match: join the word pairs.
• Build sentences from word tiles.
• Listen and build the sentence you hear; slow playback if you like.
• Type your answer: small typos are corrected gently and contractions (I'm, don't) are accepted.
• Speak: say the sentence aloud, hear the model and rate yourself. The microphone is not used.

SMART REVIEW
• Words you start to forget come back at the right time.
• Exercises you got wrong come back at the end of the lesson.

MADE FOR SPANISH SPEAKERS
• All explanations are in Spanish.
• Every unit has a short guide that compares English with Spanish.

MOTIVATION
• Daily goal, streak and XP.
• Optional daily reminder (local notification).

IN THE APP TODAY
• First steps: greetings, numbers and colours, and family (3 units, 17 lessons).
• New units arrive with updates; the lessons you finished are kept.

English is spoken by your phone's text-to-speech engine; if no English voice is installed, the app shows how to add one.

Freelingo is intended for users aged 13 and over.

Privacy policy: https://eneskaraoglu.github.io/freelingo-es-en/privacy/
```

---

## Other fields

| Field | Value |
|---|---|
| App category | Education |
| Tags | Education, Language learning |
| Website | https://eneskaraoglu.github.io |
| Privacy policy | https://eneskaraoglu.github.io/freelingo-es-en/privacy/ |

## Graphics

| Asset | Size | Status |
|---|---|---|
| Phone screenshots | 1080×2160 PNG, at least 2 | To do (phone) |
| App icon | 512×512 PNG, 32-bit with alpha | Ready: `store/icon-512.png` |
| Feature graphic | 1024×500 24-bit PNG, no alpha | Ready: `store/feature-graphic.png` |

The pair-specific part of the icon and feature graphic is `store/brand.json`;
`npm run store:graphics` renders them (Chrome and ffmpeg).
