// npm run draft-lessons -- <unit, e.g. u02> [course folder, default content/<pairId>]
// Fills a unit's lessons with draft exercises (scripts/lessons/draft.ts), keeps
// hand-written ones, writes the file back and runs the content validator.
// Start a unit with its lessons' newItemIds and "exercises": [].
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import type { CourseFiles } from '../src/core/content/schema';
import { validateCourse } from '../src/core/content/validate';
import { knownDatasetsFrom, loadCourseFilesFromDisk } from './contentFiles';
import { draftUnit, formatUnit } from './lessons/draft';
import { langPair } from '../src/config/langPair';

const root = join(__dirname, '..');
const [unitArg, courseArg] = process.argv.slice(2);
if (!unitArg) {
  console.error('Usage: npm run draft-lessons -- <unit, e.g. u02> [course folder]');
  process.exit(1);
}
const unitFile = unitArg.endsWith('.json') ? unitArg : `${unitArg}.json`;
const courseDir = courseArg ? resolve(courseArg) : join(root, 'content', langPair.pairId);

// Not validated yet: a new unit's lessons may still have no exercises.
const files = loadCourseFilesFromDisk(courseDir) as CourseFiles;
if (!files.course.sections.some((s) => s.unitFiles.includes(unitFile))) {
  console.error(`${unitFile} is not listed in course.json; add it to a section first.`);
  process.exit(1);
}

files.units[unitFile] = draftUnit(files, unitFile);
writeFileSync(join(courseDir, 'units', unitFile), formatUnit(files.units[unitFile]));

const knownDatasets = knownDatasetsFrom(readFileSync(join(root, 'docs', 'CONTENT_SOURCES.md'), 'utf8'));
const { errors, warnings } = validateCourse(files, { knownDatasets });
const counts = files.units[unitFile].lessons.map((l) => `${l.id.split('.').pop()}: ${l.exercises.length}`).join(', ');
console.log(`${unitFile} drafted (${counts}). ${errors.length} error(s), ${warnings.length} warning(s).`);
[...warnings, ...errors].forEach((i) => console.log(`  ${i.file}${i.id ? ` [${i.id}]` : ''} (${i.rule}): ${i.message}`));
process.exit(errors.length ? 1 : 0);
