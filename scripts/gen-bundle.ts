// npm run gen:bundle – writes src/data/bundledContent.generated.ts from the
// course folder of langpair.json. With --check it only reports whether the
// file is up to date (part of npm run check).
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

import { langPair } from '../src/config/langPair';
import { renderBundle } from './bundle/render';

const root = join(__dirname, '..');
const courseFile = join(root, 'content', langPair.pairId, 'course.json');
const course = JSON.parse(readFileSync(courseFile, 'utf8')) as {
  sections: { unitFiles: string[] }[];
  sheetFiles?: string[];
};
const out = renderBundle({
  pairId: langPair.pairId,
  unitFiles: course.sections.flatMap((s) => s.unitFiles),
  sheetFiles: course.sheetFiles ?? [],
});
const target = join(root, 'src', 'data', 'bundledContent.generated.ts');
const current = existsSync(target) ? readFileSync(target, 'utf8').replace(/\r\n/g, '\n') : '';

if (process.argv.includes('--check')) {
  if (current !== out) {
    console.error('src/data/bundledContent.generated.ts is out of date: run npm run gen:bundle');
    process.exit(1);
  }
  console.log('bundled content is up to date');
} else if (current !== out) {
  writeFileSync(target, out);
  console.log(`wrote ${target}`);
} else {
  console.log('bundled content is up to date');
}
