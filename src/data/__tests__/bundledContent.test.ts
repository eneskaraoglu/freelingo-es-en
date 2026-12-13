import { langPair } from '../../config/langPair';
import { checkReleased, type ReleasedContent } from '../../core/content/released';
import { validateCourse } from '../../core/content/validate';
import { buildSheetDrill, DRILL_SIZE } from '../../core/sheets/sheetDrills';
import { bundledSheets, bundledUnits, loadBundledCourse } from '../bundledContent';
import { course, items, released } from '../bundledContent.generated';

describe('loadBundledCourse', () => {
  it('loads and validates the course shipped with the app', () => {
    const course = loadBundledCourse();
    expect(course.id).toBe(langPair.pairId);
    expect(course.lessons.length).toBeGreaterThan(0);
    expect(course.exercises.size).toBeGreaterThan(0);
  });

  it('bundles every unit, with no content warnings (lesson sizes, SPEC §9.4)', () => {
    const sections = (course as { sections: { unitFiles: string[] }[] }).sections;
    expect(Object.keys(bundledUnits).sort()).toEqual(sections.flatMap((s) => s.unitFiles).sort());
    expect(validateCourse({ course, items, units: bundledUnits }).warnings).toEqual([]);
  });

  it('keeps every lesson and word of every Google Play release, so updates never lose progress', () => {
    // JSON imports type each release separately; the file's shape is ReleasedContent.
    expect(checkReleased(loadBundledCourse(), released as ReleasedContent)).toEqual([]);
  });

  it('returns the same course object on repeated calls', () => {
    expect(loadBundledCourse()).toBe(loadBundledCourse());
  });
});

describe('bundled sheets (SPEC §9.5)', () => {
  it('bundles every sheet listed in course.json', () => {
    const built = loadBundledCourse();
    const listed = (course as { sheetFiles?: string[] }).sheetFiles ?? [];
    expect(Object.keys(bundledSheets).sort()).toEqual([...listed].sort());
    expect(built.sheets.map((s) => s.id)).toHaveLength(listed.length);
  });

  it('every bundled sheet with a drill fills three consecutive sessions (Phase 12 K5)', () => {
    const built = loadBundledCourse();
    for (const sheet of built.sheets.filter((s) => s.drill)) {
      for (let rotation = 0; rotation < 3; rotation++) {
        expect(buildSheetDrill(sheet, { rotation, seed: `t${rotation}` })).toHaveLength(DRILL_SIZE);
      }
    }
  });
});
