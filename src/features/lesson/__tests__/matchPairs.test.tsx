/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import type { Profile } from '../../../core/types';
import { getMemory } from '../../../data/memoryRepo';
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

// Lesson 1 = one matchPairs exercise over its four items.
function course() {
  const files = validCourse();
  const unit = files.units['u01.json']!;
  unit.lessons[0]!.newItemIds = ['item.hello', 'item.yes', 'item.no', 'item.please'];
  unit.lessons[1]!.newItemIds = [];
  unit.lessons[0]!.exercises = [
    {
      id: 'es-en.u01.l01.e01',
      type: 'matchPairs',
      itemIds: ['item.hello', 'item.yes', 'item.no', 'item.please'],
      targetItemIds: ['item.hello', 'item.yes', 'item.no', 'item.please'],
      pairs: [
        { itemId: 'item.hello', target: 'hello', source: 'merhaba' },
        { itemId: 'item.yes', target: 'yes', source: 'evet' },
        { itemId: 'item.no', target: 'no', source: 'hayır' },
        { itemId: 'item.please', target: 'please', source: 'lütfen' },
      ],
    },
  ];
  return buildCourse(files);
}

const tap = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const pair = (target: string, source: string) => {
  tap(target);
  tap(source);
};

async function openLesson() {
  const app = await renderApp({ profile, course: course() });
  fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
  await screen.findByTestId('lesson-screen');
  return app;
}

describe('matchPairs exercise', () => {
  it('shows both columns and enables Check once every pair is matched', async () => {
    await openLesson();
    expect(screen.getByText(t.lesson.matchPairs)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: t.lesson.check })).toBeDisabled();

    pair('hello', 'merhaba');
    expect(screen.getByRole('button', { name: `hello, ${t.lesson.matched}` })).toBeDisabled();
    pair('yes', 'evet');
    pair('no', 'hayır');
    expect(screen.getByRole('button', { name: t.lesson.check })).toBeDisabled();
    pair('please', 'lütfen');
    expect(screen.getByRole('button', { name: t.lesson.check })).toBeEnabled();

    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    expect(await screen.findByText(t.lesson.correct)).toBeOnTheScreen();
    expect(screen.getByText(t.lesson.pairsRight('4/4'))).toBeOnTheScreen();
  });

  it('rates mismatched words Again and the others Good', async () => {
    const { db } = await openLesson();
    pair('hello', 'evet'); // mismatch: hello and yes
    pair('hello', 'merhaba');
    pair('yes', 'evet');
    pair('no', 'hayır');
    pair('please', 'lütfen');
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    expect(await screen.findByText(t.lesson.wrong)).toBeOnTheScreen();
    expect(screen.getByText(t.lesson.pairsRight('2/4'))).toBeOnTheScreen();

    // Finish the lesson: the exercise comes back once at the end.
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    pair('hello', 'merhaba');
    pair('yes', 'evet');
    pair('no', 'hayır');
    pair('please', 'lütfen');
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
    await screen.findByText(t.lesson.done);

    const hello = await getMemory(db, 'item.hello');
    const no = await getMemory(db, 'item.no');
    expect(Date.parse(hello!.due)).toBeLessThan(Date.parse(no!.due));
  });
});
