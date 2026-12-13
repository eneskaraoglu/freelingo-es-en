import { strFromU8, unzipSync } from 'fflate';

// Reads one sheet of an .xlsx file as rows of cell text. Enough for plain
// data sheets (shared and inline strings, numbers); formulas and styles are
// ignored.
export function readSheetRows(xlsx: Uint8Array, sheetName: string): string[][] {
  const files = unzipSync(xlsx);
  const text = (path: string) => {
    const file = files[path];
    if (!file) throw new Error(`${path} missing from the workbook`);
    return strFromU8(file);
  };

  const sheet = [...text('xl/workbook.xml').matchAll(/<sheet\b[^>]*>/g)]
    .map((m) => m[0])
    .find((tag) => attr(tag, 'name') === sheetName);
  if (!sheet) throw new Error(`Sheet "${sheetName}" not found`);
  const relId = attr(sheet, 'r:id');
  const rel = [...text('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\b[^>]*>/g)]
    .map((m) => m[0])
    .find((tag) => attr(tag, 'Id') === relId);
  const target = rel && attr(rel, 'Target');
  if (!target) throw new Error(`Sheet "${sheetName}" has no file`);
  const sheetPath = target.startsWith('/') ? target.slice(1) : `xl/${target}`;

  const shared = files['xl/sharedStrings.xml']
    ? [...text('xl/sharedStrings.xml').matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) => joinedText(m[1]!))
    : [];

  return [...text(sheetPath).matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)].map((row) => {
    const cells: string[] = [];
    for (const cell of row[1]!.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cell[1]!;
      const body = cell[2] ?? '';
      const ref = attr(attrs, 'r');
      const index = ref ? columnIndex(ref) : cells.length;
      const type = attr(attrs, 't');
      const value = /<v>([\s\S]*?)<\/v>/.exec(body)?.[1];
      const content =
        type === 's' ? (shared[Number(value)] ?? '') : type === 'inlineStr' ? joinedText(body) : decode(value ?? '');
      while (cells.length < index) cells.push('');
      cells[index] = content;
    }
    return cells;
  });
}

function attr(tag: string, name: string): string | undefined {
  return new RegExp(`\\s${name}="([^"]*)"`).exec(` ${tag}`)?.[1];
}

// "C12" → 2
function columnIndex(ref: string): number {
  const letters = /^[A-Z]+/.exec(ref)?.[0] ?? 'A';
  return [...letters].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
}

// Text of all <t> runs (rich text has several).
const joinedText = (xml: string) => [...xml.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((m) => decode(m[1]!)).join('');

const decode = (s: string) =>
  s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
