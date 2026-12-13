/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../app/__tests__/testApp';
import { buildCourse } from '../../core/content/buildCourse';
import { validCourse } from '../../core/content/__tests__/fixtures';
import type { ItemMemory, Profile } from '../../core/types';
import type { Db } from '../db';
import { recordLessonCompletion } from '../lessonProgressRepo';
import { upsertMemory } from '../memoryRepo';
import { t } from '../../features/strings';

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
  reminderEnabled: false,
  reminderTime: null,
  freezesHeld: 1,
  showStreak: true,
  speechRate: 'normal',
  soundEffects: true,
  reminderAsked: true,
  theme: 'system',
};

const due = (itemId: string): ItemMemory => ({
  itemId,
  state: 'review',
  difficulty: 5,
  stability: 3,
  due: '2026-10-10T08:00:00.000Z',
  lastReview: '2026-10-07T08:00:00.000Z',
  reps: 3,
  lapses: 0,
});

// Saved progress for a word and a lesson that are not in the course (e.g.
// restored from an older backup) next to real progress.
async function prepare(db: Db) {
  await upsertMemory(db, due('item.ghost'));
  await upsertMemory(db, due('item.hello'));
  await recordLessonCompletion(db, 'es-en.u99.l01', 1, '2026-10-07T08:00:00.000Z');
  await recordLessonCompletion(db, 'es-en.u01.l01', 1, '2026-10-07T08:00:00.000Z');
}

describe('saved progress for content that is gone is ignored safely', () => {
  it('counts only real words as due and keeps the path as it was', async () => {
    await renderApp({ profile, course: buildCourse(validCourse()), prepare });
    expect(await screen.findByText(t.path.reviewDue(1))).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.completed}` })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: `${t.path.lessonLabel('learn', 2)}, ${t.path.status.current}` })).toBeOnTheScreen();
  });

  it('reviews the real word only', async () => {
    await renderApp({ profile, course: buildCourse(validCourse()), prepare });
    fireEvent.press(await screen.findByRole('button', { name: t.path.reviewA11y(1) }));
    fireEvent.press(await screen.findByRole('button', { name: t.review.startA11y(1) }));
    expect(await screen.findByLabelText(t.lesson.progress(0, 1))).toBeOnTheScreen();
  });
});
