import { buildCourse, type Course } from '../core/content/buildCourse';
import type { CourseFiles } from '../core/content/schema';
import { validateCourse } from '../core/content/validate';
import { bundledSheets, bundledUnits, course, items } from './bundledContent.generated';

// Content ships inside the app (SPEC §9.1). The static imports Metro needs
// are generated from content/<pairId>/course.json (npm run gen:bundle).
export { bundledSheets, bundledUnits };
const files = { course, items, units: bundledUnits, sheets: bundledSheets };

let cached: Course | null = null;

export function loadBundledCourse(): Course {
  if (cached) return cached;
  const { errors } = validateCourse(files);
  if (errors.length > 0) {
    const first = errors[0]!;
    throw new Error(`Invalid bundled content (${errors.length} errors), first: ${first.file} ${first.id ?? ''} ${first.message}`);
  }
  cached = buildCourse(files as CourseFiles);
  return cached;
}
