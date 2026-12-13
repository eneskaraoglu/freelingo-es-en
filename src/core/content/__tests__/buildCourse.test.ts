import { buildCourse } from '../buildCourse';
import { validCourse, validSheet } from './fixtures';

describe('buildCourse (SPEC §9.1)', () => {
  const course = buildCourse(validCourse());

  it('flattens units, lessons and exercises in path order', () => {
    expect(course.sections.map((s) => s.id)).toEqual(['es-en.s1']);
    expect(course.units.map((u) => u.id)).toEqual(['es-en.u01']);
    expect(course.lessons.map((l) => l.id)).toEqual(['es-en.u01.l01', 'es-en.u01.l02']);
  });

  it('fills in parent IDs the files leave out', () => {
    expect(course.lessons[1]).toMatchObject({ unitId: 'es-en.u01', order: 2 });
    expect(course.exercises.get('es-en.u01.l02.e02')).toMatchObject({ lessonId: 'es-en.u01.l02' });
  });

  it('keeps exercise IDs on the lesson, in order', () => {
    expect(course.lessons[1]!.exerciseIds).toEqual([
      'es-en.u01.l02.e01',
      'es-en.u01.l02.e02',
      'es-en.u01.l02.e03',
    ]);
  });

  it('indexes items by ID', () => {
    expect(course.items.get('item.please')?.translations).toEqual(['lütfen']);
  });

  it('keeps the content version', () => {
    expect(course.contentVersion).toBe(1);
  });
});

describe('buildCourse – sheets (SPEC §9.5, Phase 12 K1)', () => {
  it('lists the sheets in the order of course.json', () => {
    const files = validCourse();
    files.course.sheetFiles = ['b.json', 'a.json'];
    files.sheets = {
      'a.json': { ...validSheet(), id: 'es-en.sheet.a', order: 1 },
      'b.json': { ...validSheet(), id: 'es-en.sheet.b', order: 2 },
    };
    expect(buildCourse(files).sheets.map((s) => s.id)).toEqual(['es-en.sheet.a', 'es-en.sheet.b']);
  });

  it('has no sheets when course.json lists none', () => {
    expect(buildCourse(validCourse()).sheets).toEqual([]);
  });
});
