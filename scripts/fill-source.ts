// npm run fill-source -- <worksheet.json>
// Combines .generated/skeleton/<pairId>/ with a written worksheet into
// content/<pairId>/ (scripts/skeleton/fill.ts). Writes nothing while the
// worksheet lacks anything.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { langPair } from '../src/config/langPair';
import type { UnitFile } from '../src/core/content/schema';
import { formatUnit } from './lessons/draft';
import type { Worksheet } from './skeleton/extract';
import { fillSkeleton, type Skeleton } from './skeleton/fill';

const worksheetPath = process.argv[2];
if (!worksheetPath) {
  console.error('usage: npm run fill-source -- <worksheet.json>');
  process.exit(1);
}
const root = join(__dirname, '..');
const skeletonDir = join(root, '.generated', 'skeleton', langPair.pairId);
const read = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as unknown;
const skeleton: Skeleton = {
  course: read(join(skeletonDir, 'course.json')) as Skeleton['course'],
  items: read(join(skeletonDir, 'items.json')) as Skeleton['items'],
  units: Object.fromEntries(
    readdirSync(join(skeletonDir, 'units')).map((f) => [f, read(join(skeletonDir, 'units', f)) as Skeleton['course']]),
  ),
};
const { files, missing } = fillSkeleton(skeleton, read(resolve(worksheetPath)) as Worksheet);
if (missing.length) {
  console.error(`The worksheet still lacks ${missing.length} entries:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}
const out = join(root, 'content', langPair.pairId);
mkdirSync(join(out, 'units'), { recursive: true });
const write = (path: string, data: unknown) => writeFileSync(join(out, path), `${JSON.stringify(data, null, 2)}\n`);
write('course.json', files.course);
write('items.json', files.items);
// Units use the one-exercise-per-line layout of hand-written unit files.
for (const [file, unit] of Object.entries(files.units)) writeFileSync(join(out, 'units', file), formatUnit(unit as UnitFile));
if (!existsSync(join(out, 'released.json'))) write('released.json', { releases: [] });
console.log(`wrote ${out}`);
