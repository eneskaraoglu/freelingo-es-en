/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse, validSheet } from '../../../core/content/__tests__/fixtures';
import type { Profile } from '../../../core/types';
import { getDailyActivity } from '../../../data/dailyActivityRepo';
import { listMemories } from '../../../data/memoryRepo';
import { t } from '../../strings';
import { contains, endsWith } from '../../../testing/match';

const profile: Profile = {
  courseId: 'es-en',
  createdAt: '2026-10-17T09:00:00.000Z',
  dailyGoal: 1,
  startingPoint: 'new',
  reminderEnabled: false,
  reminderTime: null,
  freezesHeld: 1,
  showStreak: true,
  speechRate: 'normal',
  soundEffects: false,
  reminderAsked: true,
  theme: 'system',
};

// The fixture sheet: 4 rows, a "meaning" drill (English word → Turkish choice).
function courseWithSheet() {
  const files = validCourse();
  files.course.sheetFiles = ['greetings.json'];
  files.sheets = { 'greetings.json': validSheet() };
  return buildCourse(files);
}

async function openSheet() {
  const app = await renderApp({ profile, course: courseWithSheet() });
  fireEvent.press(await screen.findByRole('button', { name: t.sheets.open }));
  fireEvent.press(await screen.findByRole('button', { name: t.sheets.openA11y('Selamlaşma') }));
  await screen.findByTestId('sheet-screen');
  return app;
}

// Answers whatever is on screen until the results appear.
async function playThrough() {
  const over = () => screen.queryByText(t.lesson.saving) || screen.queryByText(t.results.practiceDone);
  for (let step = 0; step < 12 && !over(); step++) {
    if (!screen.queryByRole('button', { name: t.lesson.check })) {
      await new Promise((r) => setTimeout(r, 20));
      continue;
    }
    const radio = screen.queryAllByRole('radio')[0];
    const tile = screen.queryAllByRole('button', { name: endsWith(`, ${t.lesson.add}`) })[0];
    const input = screen.queryByLabelText(t.lesson.typeHere);
    if (radio) fireEvent.press(radio);
    else if (tile) fireEvent.press(tile);
    else if (input) fireEvent.changeText(input, 'x');
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
    await new Promise((r) => setTimeout(r, 0));
  }
  await screen.findByText(t.results.practiceDone);
}

describe('"Pratik yap" on a sheet (SPEC §8.12, Phase 12 K4)', () => {
  it('runs a drill, gives XP, counts as a session and leaves word memory untouched', async () => {
    const { db } = await openSheet();
    fireEvent.press(screen.getByRole('button', { name: t.sheets.practiceA11y('Selamlaşma') }));
    expect(await screen.findByTestId('sheet-practice-screen')).toBeOnTheScreen();
    expect(await screen.findByLabelText(t.lesson.progress(0, 4))).toBeOnTheScreen();
    await playThrough();
    expect(screen.getByText(contains(t.results.breakdown(10, 0, false, 'practice').replace(/ \+ 0 .*/, '')))).toBeOnTheScreen();
    expect(screen.getByText(t.results.newWords(0))).toBeOnTheScreen();
    expect(await listMemories(db)).toEqual([]);
    expect((await getDailyActivity(db, '2026-10-18'))?.reviewsCompleted).toBe(1);

    // "Devam" returns to the sheet page.
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    expect(await screen.findByTestId('sheet-screen')).toBeOnTheScreen();
  });

  it('shows no practice button on a sheet without a drill', async () => {
    const files = validCourse();
    files.course.sheetFiles = ['greetings.json'];
    files.sheets = { 'greetings.json': { ...validSheet(), drill: undefined } };
    await renderApp({ profile, course: buildCourse(files) });
    fireEvent.press(await screen.findByRole('button', { name: t.sheets.open }));
    fireEvent.press(await screen.findByRole('button', { name: t.sheets.openA11y('Selamlaşma') }));
    await screen.findByTestId('sheet-screen');
    expect(screen.queryByRole('button', { name: contains(t.sheets.practice) })).toBeNull();
  });
});
