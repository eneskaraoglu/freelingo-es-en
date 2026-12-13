/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import type { DailyActivity, Profile } from '../../../core/types';
import { upsertDailyActivity } from '../../../data/dailyActivityRepo';
import { getLessonProgress, recordLessonCompletion } from '../../../data/lessonProgressRepo';
import { t } from '../../strings';

const profile: Profile = {
  courseId: 'es-en',
  createdAt: '2026-10-01T09:00:00.000Z',
  dailyGoal: 1,
  startingPoint: 'new',
  reminderEnabled: false,
  reminderTime: null,
  freezesHeld: 1,
  showStreak: true,
  speechRate: 'normal',
  soundEffects: true,
  reminderAsked: true,
  theme: 'system',
};
const learned = (date: string): DailyActivity => ({
  date,
  xp: 10,
  lessonsCompleted: 1,
  reviewsCompleted: 0,
  goalMet: true,
  freezeUsed: false,
});

// Lesson 1 = one selectMeaning exercise; lesson 2 starts with matchPairs.
function course() {
  const files = validCourse();
  files.units['u01.json']!.lessons[0]!.exercises = [files.units['u01.json']!.lessons[0]!.exercises[0]!];
  return buildCourse(files);
}

// `unfold`: a finished unit is folded on the path (SPEC §8.3), so its
// lessons need the unit row opened first.
async function finishLesson1(lessonLabel = `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}`, options: Parameters<typeof renderApp>[0] = {}, unfold?: string) {
  const app = await renderApp({ profile, course: course(), ...options });
  if (unfold) fireEvent.press(await screen.findByRole('button', { name: unfold }));
  fireEvent.press(await screen.findByRole('button', { name: lessonLabel }));
  fireEvent.press(await screen.findByRole('radio', { name: 'merhaba' }));
  fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
  fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
  await screen.findByText(t.lesson.done);
  return app;
}

describe('"Sonraki ders" after a lesson (SPEC §8.5)', () => {
  it('opens the next lesson of the path directly', async () => {
    const { db } = await finishLesson1();
    fireEvent.press(await screen.findByRole('button', { name: t.lesson.nextLesson }));
    expect(await screen.findByText(t.lesson.matchPairs)).toBeOnTheScreen();
    expect(screen.getByTestId('lesson-screen')).toBeOnTheScreen();
    expect(await getLessonProgress(db, 'es-en.u01.l01')).not.toBeNull();
  });

  it('shows milestones first, then opens the next lesson', async () => {
    await finishLesson1(`${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}`, {
      prepare: async (db) => {
        await upsertDailyActivity(db, learned('2026-10-16'));
        await upsertDailyActivity(db, learned('2026-10-17'));
      },
    });
    fireEvent.press(await screen.findByRole('button', { name: t.lesson.nextLesson }));
    expect(await screen.findByText(t.celebrate.streak(3))).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    expect(await screen.findByText(t.lesson.matchPairs)).toBeOnTheScreen();
  });

  it('asks the one-time reminder question first, then opens the next lesson', async () => {
    await finishLesson1(`${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}`, { profile: { ...profile, reminderAsked: false } });
    fireEvent.press(await screen.findByRole('button', { name: t.lesson.nextLesson }));
    fireEvent.press(await screen.findByRole('button', { name: t.reminders.notNow }));
    expect(await screen.findByText(t.lesson.matchPairs)).toBeOnTheScreen();
  });

  it('after a replay, opens the lesson the learner is up to', async () => {
    await finishLesson1(`${t.path.lessonLabel('learn', 1)}, ${t.path.status.completed}`, {
      prepare: (db) => recordLessonCompletion(db, 'es-en.u01.l01', 1, '2026-10-17T08:00:00.000Z'),
    });
    fireEvent.press(await screen.findByRole('button', { name: t.lesson.nextLesson }));
    expect(await screen.findByText(t.lesson.matchPairs)).toBeOnTheScreen();
  });

  it('is not offered when every lesson is done; "Devam" goes back to the path', async () => {
    await finishLesson1(
      `${t.path.lessonLabel('learn', 1)}, ${t.path.status.completed}`,
      {
        prepare: async (db) => {
          await recordLessonCompletion(db, 'es-en.u01.l01', 1, '2026-10-17T08:00:00.000Z');
          await recordLessonCompletion(db, 'es-en.u01.l02', 1, '2026-10-17T08:30:00.000Z');
        },
      },
      t.path.unitToggleA11y('Merhaba!', false),
    );
    expect(screen.queryByRole('button', { name: t.lesson.nextLesson })).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    expect(await screen.findByTestId('path-screen')).toBeOnTheScreen();
  });
});
