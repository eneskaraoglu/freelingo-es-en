// npx tsx store/check-listing.ts – checks store/listing.md against Google Play's
// length limits (app name 30, short description 80, full description 4000)
// for every language block it has (Turkish, English and Spanish headings).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const text = readFileSync(join(__dirname, 'listing.md'), 'utf8').replace(/\r\n/g, '\n');
const fence = '```';
const limits: Record<string, number> = {
  'Uygulama adı': 30,
  'App name': 30,
  'Nombre de la app': 30,
  'Kısa açıklama': 80,
  'Short description': 80,
  'Descripción breve': 80,
  'Tam açıklama': 4000,
  'Full description': 4000,
  'Descripción completa': 4000,
};

// Play's Metadata policy: no price or promotion words in the app name.
// Whole words only, so the brand name "Freelingo" stays valid.
const nameHeadings = ['Uygulama adı', 'App name', 'Nombre de la app'];
const priceWords = [
  'ücretsiz', 'bedava', 'indirim', 'kampanya',
  'free', 'sale', 'discount',
  'gratis', 'gratuito', 'gratuita', 'oferta', 'descuento', 'rebaja',
];
const priceWord = new RegExp(`(?<![\\p{L}\\p{N}])(${priceWords.join('|')})(?![\\p{L}\\p{N}])`, 'iu');

let failed = false;
let names = 0;
for (const [heading, limit] of Object.entries(limits)) {
  const marker = `### ${heading}\n${fence}\n`;
  let start = text.indexOf(marker);
  while (start >= 0) {
    const bodyStart = start + marker.length;
    const body = text.slice(bodyStart, text.indexOf(`\n${fence}`, bodyStart));
    const length = [...body].length;
    if (length > limit) failed = true;
    console.log(`${length <= limit ? 'ok' : 'TOO LONG'}  ${heading}: ${length}/${limit}`);
    if (nameHeadings.includes(heading)) {
      names++;
      // Both lower-casings: Turkish for "ÜCRETSİZ" (İ → i), default for "DISCOUNT" (I → i).
      const found = priceWord.exec(body.toLocaleLowerCase('tr')) ?? priceWord.exec(body.toLowerCase());
      if (found) {
        failed = true;
        console.log(`PRICE WORD  ${heading}: "${found[1]}" is not allowed in the app name`);
      }
    }
    start = text.indexOf(marker, bodyStart);
  }
}
if (names === 0) {
  failed = true;
  console.log('No app name block found');
}
process.exit(failed ? 1 : 0);
