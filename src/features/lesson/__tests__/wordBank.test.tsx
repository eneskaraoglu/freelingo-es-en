/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import type { Profile } from '../../../core/types';
import { listReviewLogForItem } from '../../../data/reviewLogRepo';
import { t } from '../../strings';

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
  soundEffects: true,
  reminderAsked: true,
  theme: 'system',
};

// Lesson 1 = one wordBank exercise.
function course() {
  const files = validCourse();
  const unit = files.units['u01.json']!;
  unit.lessons[0]!.newItemIds = ['item.hello', 'item.yes', 'item.please'];
  unit.lessons[1]!.newItemIds = ['item.no'];
  unit.lessons[0]!.exercises = [
    {
      id: 'es-en.u01.l01.e01',
      type: 'wordBank',
      itemIds: ['item.yes', 'item.please'],
      targetItemIds: ['item.please'],
      direction: 'toTarget',
      prompt: 'Evet, lütfen.',
      answer: 'Yes, please.',
      distractors: ['hello', 'and'],
    },
  ];
  return buildCourse(files);
}

async function openLesson() {
  const app = await renderApp({ profile, course: course() });
  fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
  await screen.findByTestId('lesson-screen');
  return app;
}

const bank = (word: string) => fireEvent.press(screen.getByRole('button', { name: `${word}, ${t.lesson.add}` }));
const placed = (word: string) => fireEvent.press(screen.getByRole('button', { name: `${word}, ${t.lesson.remove}` }));
const check = () => fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));

describe('wordBank exercise', () => {
  it('builds the sentence from tiles and accepts the right order', async () => {
    await openLesson();
    expect(screen.getByText(t.lesson.translateSentence)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: t.lesson.check })).toBeDisabled();

    bank('Yes');
    bank('please');
    expect(screen.getByRole('button', { name: t.lesson.check })).toBeEnabled();
    check();
    expect(await screen.findByText(t.lesson.correct)).toBeOnTheScreen();
  });

  it('marks the wrong order as wrong and shows the correct sentence', async () => {
    await openLesson();
    bank('please');
    bank('Yes');
    check();
    expect(await screen.findByText(t.lesson.wrong)).toBeOnTheScreen();
    expect(screen.getByText(t.lesson.correctAnswer('Yes, please.'))).toBeOnTheScreen();
  });

  it('moves a placed tile back to the bank when tapped', async () => {
    await openLesson();
    bank('hello');
    placed('hello');
    expect(screen.getByRole('button', { name: `hello, ${t.lesson.add}` })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: t.lesson.check })).toBeDisabled();
  });

  it('shows a free hint when a prompt word is tapped, and the answer then counts as Hard', async () => {
    const { db } = await openLesson();
    fireEvent.press(screen.getByRole('button', { name: `lütfen. ${t.lesson.hint}` }));
    expect(await screen.findByText('lütfen = please')).toBeOnTheScreen();

    bank('Yes');
    bank('please');
    check();
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
    await screen.findByText(t.lesson.done);

    expect(await listReviewLogForItem(db, 'item.please')).toEqual([
      expect.objectContaining({ rating: 2, usedHint: true, correct: true }),
    ]);
  });
});
