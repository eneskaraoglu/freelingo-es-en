// npm run wordlist -- <path to "CEFR-J Wordlist Ver1.6.xlsx"> [A1|A2|B1|B2] [--missing]
// Writes one CEFR-J level (A1 when none is given), marked with what the course already
// teaches, to .generated/cefrj-<level>.json for planning units. The CEFR-J file is
// downloaded by hand from cefr-j.org and is not committed (docs/CONTENT_SOURCES.md).
// --missing also prints the headwords the course does not teach yet.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { localDateString } from '../src/core/dates';
import { CEFRJ_SOURCE, entriesFromRows, levelSheet, markCoverage, missingReport, parseArgs } from './wordlist/cefrj';
import { readSheetRows } from './wordlist/xlsx';
import { langPair } from '../src/config/langPair';

const { xlsxPath, levelArg, missing } = parseArgs(process.argv.slice(2));
if (!xlsxPath) {
  console.error('Usage: npm run wordlist -- <path to the CEFR-J Wordlist .xlsx> [A1|A2|B1|B2] [--missing]');
  process.exit(1);
}

const { level, sheet } = levelSheet(levelArg);
const root = join(__dirname, '..');
const { items } = JSON.parse(readFileSync(join(root, 'content', langPair.pairId, 'items.json'), 'utf8')) as { items: { text: string; pos?: string }[] };

// "_sep" sheets list one headword per row ("a.m./A.M." split up).
const entries = markCoverage(entriesFromRows(readSheetRows(readFileSync(xlsxPath), sheet)), items);
const covered = entries.filter((e) => e.inCourse).length;

const outDir = join(root, '.generated');
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, `cefrj-${level.toLowerCase()}.json`);
const source = { ...CEFRJ_SOURCE, retrieved: localDateString(new Date()) };
writeFileSync(outPath, JSON.stringify({ source, level, entries }, null, 2) + '\n');

console.log(`${entries.length} ${level} entries, ${covered} already in the ${langPair.pairId} course → ${outPath}`);

if (missing) {
  const report = missingReport(entries);
  console.log(report.lines.join('\n'));
  console.log(`${level}: ${report.summary}`);
}
