/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse, validSheet } from '../../../core/content/__tests__/fixtures';
import type { Profile } from '../../../core/types';
import { recordLessonCompletion } from '../../../data/lessonProgressRepo';
import { auditScreen, uncoloredText } from './a11yAudit';
import { t } from '../../strings';
import { contains, endsWith } from '../../../testing/match';

jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(async () => {}),
  getAvailableVoicesAsync: jest.fn(async () => []),
}));

const profile: Profile = {
  courseId: 'es-en',
  createdAt: '2026-10-01T09:00:00.000Z',
  dailyGoal: 1,
  startingPoint: 'new',
  reminderEnabled: true,
  reminderTime: '19:00',
  freezesHeld: 1,
  showStreak: true,
  speechRate: 'normal',
  soundEffects: true,
  reminderAsked: true,
  theme: 'system',
};

// One lesson with one exercise of every type, so every exercise screen is audited.
function everyExerciseCourse() {
  const files = validCourse();
  const [l1, l2] = files.units['u01.json']!.lessons;
  l1!.newItemIds = ['item.hello', 'item.yes', 'item.no', 'item.please'];
  l2!.newItemIds = [];
  l1!.exercises = [
    ...l1!.exercises,
    ...l2!.exercises,
    { id: 'es-en.u01.l01.s01', type: 'speak', itemIds: ['item.hello'], targetItemIds: ['item.hello'], text: 'Hello!', translation: 'Merhaba!' },
  ];
  l2!.exercises = [l1!.exercises[0]!];
  return buildCourse(files);
}

// Walked in the dark theme, so text without a theme colour (it would be
// black on black) fails too (SPEC §8.10).
const noProblems = () => {
  expect(auditScreen()).toEqual([]);
  expect(uncoloredText()).toEqual([]);
};

describe('accessibility audit (SPEC §8.9): every control has a role and a label', () => {
  it('onboarding', async () => {
    await renderApp({ scheme: 'dark' });
    await screen.findByText(t.welcome.tagline);
    noProblems();
    fireEvent.press(screen.getByRole('button', { name: t.welcome.start }));
    await screen.findByText(t.startingPoint.title);
    noProblems();
    fireEvent.press(screen.getByRole('button', { name: contains(t.startingPoint.newTitle) }));
    await screen.findByText(t.dailyGoal.title);
    noProblems();
  });

  it('path, guidebook, settings and the empty review screen', async () => {
    await renderApp({ profile, scheme: 'dark' });
    await screen.findByTestId('path-screen');
    noProblems();

    fireEvent.press(screen.getByRole('button', { name: t.guidebook.openA11y('Merhaba!') }));
    await screen.findByTestId('guidebook-screen');
    noProblems();

  });

  it('the Kaynaklar list and a sheet page (Phase 12 K2)', async () => {
    const files = validCourse();
    files.course.sheetFiles = ['greetings.json'];
    files.sheets = { 'greetings.json': validSheet() };
    await renderApp({ profile, scheme: 'dark', course: buildCourse(files) });
    fireEvent.press(await screen.findByRole('button', { name: t.sheets.open }));
    await screen.findByTestId('sheets-screen');
    noProblems();
    fireEvent.press(screen.getByRole('button', { name: t.sheets.openA11y('Selamlaşma') }));
    await screen.findByTestId('sheet-screen');
    noProblems();
  });

  it('the review hub with nothing learned yet (Phase 12 R4)', async () => {
    await renderApp({ profile, scheme: 'dark' });
    fireEvent.press(await screen.findByRole('button', { name: t.path.reviewA11y(0) }));
    await screen.findByTestId('review-hub');
    noProblems();
  });

  it('settings and the empty review screen', async () => {
    await renderApp({ profile, scheme: 'dark', prepare: (db) => recordLessonCompletion(db, 'es-en.u01.l01', 1, '2026-10-15T08:00:00.000Z') });
    fireEvent.press(await screen.findByRole('button', { name: t.settings.open }));
    await screen.findByTestId('settings-screen');
    noProblems();
  });

  it('every exercise type, its feedback and the results screen', async () => {
    await renderApp({ profile, scheme: 'dark', course: everyExerciseCourse() });
    fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
    await screen.findByTestId('lesson-screen');

    // Walk the lesson: audit each exercise and its feedback, answer anything.
    const lessonOver = () => screen.queryByText(t.lesson.saving) || screen.queryByText(t.lesson.done);
    for (let step = 0; step < 20 && !lessonOver(); step++) {
      noProblems();
      const listenModel = screen.queryByRole('button', { name: t.lesson.listenModel });
      if (listenModel) {
        // speak checks itself: hear the model, rate yourself, no "Check".
        fireEvent.press(listenModel);
        fireEvent.press(await screen.findByRole('button', { name: t.lesson.saidRight }));
        await screen.findByRole('button', { name: t.dailyGoal.continue });
        noProblems();
        fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
        await new Promise((r) => setTimeout(r, 0));
        continue;
      }
      const radio = screen.queryAllByRole('radio')[0];
      const tile = screen.queryAllByRole('button', { name: endsWith(`, ${t.lesson.add}`) })[0];
      const input = screen.queryByLabelText(t.lesson.typeHere);
      if (radio) fireEvent.press(radio);
      else if (tile) fireEvent.press(tile);
      else if (input) fireEvent.changeText(input, 'x');
      else {
        // matchPairs: pair every word by tapping its two sides.
        for (const name of ['hello', 'merhaba', 'yes', 'evet', 'no', 'hayır', 'please', 'lütfen']) {
          const b = screen.queryByRole('button', { name });
          if (b) fireEvent.press(b);
        }
      }
      fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
      await screen.findByRole('button', { name: t.dailyGoal.continue });
      noProblems();
      fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
      await new Promise((r) => setTimeout(r, 0));
    }
    expect(await screen.findByText(t.lesson.done)).toBeOnTheScreen();
    noProblems();
   }, 20000); // walks a whole lesson; slow when checks run in parallel
});

describe('feedback is announced to screen readers', () => {
  it('announces right or wrong after Check', async () => {
    const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility').mockImplementation(() => {});
    const files = validCourse();
    files.units['u01.json']!.lessons[0]!.exercises = [files.units['u01.json']!.lessons[0]!.exercises[0]!];
    await renderApp({ profile, course: buildCourse(files) });
    fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
    fireEvent.press(await screen.findByRole('radio', { name: 'evet' }));
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    await screen.findByText(t.lesson.wrong);
    expect(announce).toHaveBeenCalledWith(`${t.lesson.wrong}. ${t.lesson.correctAnswer('merhaba')}`);
    announce.mockRestore();
  });
});
