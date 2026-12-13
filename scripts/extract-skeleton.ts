// npm run extract-skeleton -- <reference course folder> <section id>... [--renames <file.json>]
// Writes the target-language skeleton of the given sections and an empty
// source-language worksheet to .generated/skeleton/<pairId>/ (scripts/skeleton/extract.ts).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';

import { langPair } from '../src/config/langPair';
import { loadCourseFilesFromDisk } from './contentFiles';
import { extractSkeleton, type RefCourse } from './skeleton/extract';

const args = process.argv.slice(2);
const renamesAt = args.indexOf('--renames');
const renames = renamesAt >= 0 ? (JSON.parse(readFileSync(resolve(args[renamesAt + 1]!), 'utf8')) as Record<string, string>) : {};
const positional = args.filter((_, i) => renamesAt < 0 || (i !== renamesAt && i !== renamesAt + 1));
const [refDir, ...sectionIds] = positional;
if (!refDir || sectionIds.length === 0) {
  console.error('usage: npm run extract-skeleton -- <reference course folder> <section id>... [--renames <file.json>]');
  process.exit(1);
}
const [refTarget, refSource] = basename(resolve(refDir)).split('-') as [string, string];
const ref = loadCourseFilesFromDisk(resolve(refDir)) as unknown as RefCourse;
const { files, worksheet } = extractSkeleton(ref, {
  pairId: langPair.pairId,
  sourceLang: langPair.sourceLang,
  targetLang: langPair.targetLang,
  refTarget,
  refSource,
  sectionIds,
  renames,
});

const out = join(__dirname, '..', '.generated', 'skeleton', langPair.pairId);
mkdirSync(join(out, 'units'), { recursive: true });
const write = (path: string, data: unknown) => writeFileSync(join(out, path), `${JSON.stringify(data, null, 2)}\n`);
write('course.json', files.course);
write('items.json', files.items);
for (const [file, unit] of Object.entries(files.units)) write(join('units', file), unit);
write('worksheet.json', worksheet);
console.log(`${Object.keys(files.units).length} units, ${files.items.items.length} items, ${Object.keys(worksheet.texts).length} sentences → ${out}`);
