/**
 * @jest-environment node
 */
import { strToU8, zipSync } from 'fflate';

import { readSheetRows } from '../xlsx';

// The smallest workbook Excel writes: shared strings, a sheet found through
// the workbook relationships, an empty cell and a number.
function workbook(): Uint8Array {
  return zipSync({
    'xl/workbook.xml': strToU8(
      '<workbook><sheets><sheet name="README" sheetId="1" r:id="rId1"/><sheet name="A1_sep" sheetId="2" r:id="rId2"/></sheets></workbook>',
    ),
    'xl/_rels/workbook.xml.rels': strToU8(
      '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="/xl/worksheets/sheet7.xml"/></Relationships>',
    ),
    'xl/sharedStrings.xml': strToU8(
      '<sst><si><t>headword</t></si><si><t>pos</t></si><si><r><t>CE</t></r><r><t>FR</t></r></si><si><t>hello &amp; bye</t></si><si><t>A1</t></si></sst>',
    ),
    'xl/worksheets/sheet1.xml': strToU8('<worksheet><sheetData/></worksheet>'),
    'xl/worksheets/sheet7.xml': strToU8(
      '<worksheet><sheetData>' +
        '<row r="1"><c r="A1" t="s"><v>0</v></c><c r="B1" t="s"><v>1</v></c><c r="C1" t="s"><v>2</v></c></row>' +
        '<row r="2"><c r="A2" t="s"><v>3</v></c><c r="C2" t="s"><v>4</v></c></row>' +
        '<row r="3"><c r="A3" t="inlineStr"><is><t>ten</t></is></c><c r="B3"><v>10</v></c></row>' +
        '</sheetData></worksheet>',
    ),
  });
}

describe('readSheetRows', () => {
  it('reads a sheet by name, keeping empty cells in place', () => {
    expect(readSheetRows(workbook(), 'A1_sep')).toEqual([
      ['headword', 'pos', 'CEFR'],
      ['hello & bye', '', 'A1'],
      ['ten', '10'],
    ]);
  });

  it('fails clearly when the sheet is missing', () => {
    expect(() => readSheetRows(workbook(), 'B2')).toThrow('Sheet "B2" not found');
  });
});
