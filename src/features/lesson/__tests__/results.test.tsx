/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import type { DailyActivity, Profile } from '../../../core/types';
import { upsertDailyActivity } from '../../../data/dailyActivityRepo';
import { t } from '../../strings';
import { contains } from '../../../testing/match';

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

// Lesson 1 = one selectMeaning exercise; introduces 2 words.
function course() {
  const files = validCourse();
  files.units['u01.json']!.lessons[0]!.exercises = [files.units['u01.json']!.lessons[0]!.exercises[0]!];
  return buildCourse(files);
}

async function playLesson1(options: Parameters<typeof renderApp>[0] = {}) {
  const app = await renderApp({ profile, course: course(), ...options });
  fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
  fireEvent.press(await screen.findByRole('radio', { name: 'merhaba' }));
  fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
  fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
  await screen.findByText(t.lesson.done);
  return app;
}

describe('results screen (SPEC §8.5, §7)', () => {
  it('shows XP with its breakdown, accuracy, new words, goal and streak', async () => {
    await playLesson1();
    expect(screen.getByText(t.results.xp(11))).toBeOnTheScreen();
    expect(screen.getByText(t.results.breakdown(10, 1, false, 'lesson'))).toBeOnTheScreen();
    expect(screen.getByText(t.results.accuracy(100 / 100))).toBeOnTheScreen();
    expect(screen.getByText(t.results.newWords(2))).toBeOnTheScreen();
    expect(screen.getByText(t.results.goal(1, 1, true))).toBeOnTheScreen();
    expect(screen.getByText(t.results.streak(1))).toBeOnTheScreen();
    // Nothing went wrong, so no mistakes block.
    expect(screen.queryByText(t.results.mistakesTitle)).toBeNull();
  });

  it('lists the words answered wrong (English – Turkish), Phase 12 R2', async () => {
    await renderApp({ profile, course: course() });
    fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
    fireEvent.press(await screen.findByRole('radio', { name: 'evet' }));
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
    // The exercise comes back once (SPEC §5.4); the retry does not clear the list.
    fireEvent.press(await screen.findByRole('radio', { name: 'merhaba' }));
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
    await screen.findByText(t.lesson.done);
    expect(screen.getByText(t.results.mistakesTitle)).toBeOnTheScreen();
    expect(screen.getByText('hello – merhaba')).toBeOnTheScreen();
    expect(screen.getByText(t.results.accuracy(0 / 100))).toBeOnTheScreen();
  });

  it('returns to the path, which now shows the streak', async () => {
    await playLesson1();
    fireEvent.press(await screen.findByRole('button', { name: t.lesson.toPath }));
    expect(await screen.findByText(t.streak.header(1))).toBeOnTheScreen();
    expect(screen.getByText(t.path.today(1, 1))).toBeOnTheScreen();
  });

  it('celebrates a streak milestone before going back to the path', async () => {
    await playLesson1({
      prepare: async (db) => {
        await upsertDailyActivity(db, learned('2026-10-16'));
        await upsertDailyActivity(db, learned('2026-10-17'));
      },
    });
    fireEvent.press(await screen.findByRole('button', { name: t.lesson.toPath }));
    expect(await screen.findByText(t.celebrate.streak(3))).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    expect(await screen.findByText(t.streak.header(3))).toBeOnTheScreen();
  });

  it('shows total days learned instead of the streak when the streak is hidden', async () => {
    await renderApp({
      profile: { ...profile, showStreak: false },
      course: course(),
      prepare: async (db) => {
        await upsertDailyActivity(db, learned('2026-10-10'));
        await upsertDailyActivity(db, learned('2026-10-18'));
      },
    });
    expect(await screen.findByText(t.results.totalDays(2))).toBeOnTheScreen();
    expect(screen.queryByText(contains(t.results.streak(1).replace(/^1 /, '')))).toBeNull();
  });
});

describe('streak freezes on opening the app (SPEC §7.5)', () => {
  it('uses a freeze for a missed day and says so calmly', async () => {
    await renderApp({
      profile,
      course: course(),
      prepare: async (db) => {
        await upsertDailyActivity(db, learned('2026-10-15'));
        await upsertDailyActivity(db, learned('2026-10-16'));
      },
    });
    expect(await screen.findByText(t.streak.freezeNote(1))).toBeOnTheScreen();
    expect(screen.getByText(t.streak.header(3))).toBeOnTheScreen();
  });
});
