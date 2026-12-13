/**
 * @jest-environment node
 */
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Speech from 'expo-speech';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import type { Exercise } from '../../../core/content/schema';
import type { Profile } from '../../../core/types';
import { t } from '../../strings';
import { contains } from '../../../testing/match';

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

const speak = (n: number, text: string, translation?: string): Exercise => ({
  id: `es-en.u01.l01.s0${n}`,
  type: 'speak',
  itemIds: ['item.hello'],
  targetItemIds: ['item.hello'],
  text,
  ...(translation ? { translation } : {}),
});

// Lesson 1 = speak "Hello!", the selectMeaning "hello", speak "Yes, please."
function course() {
  const files = validCourse();
  const lesson = files.units['u01.json']!.lessons[0]!;
  lesson.exercises = [speak(1, 'Hello!', 'Merhaba!'), lesson.exercises[0]!, speak(2, 'Yes, please.')];
  return buildCourse(files);
}

async function openLesson1() {
  const app = await renderApp({ profile, course: course() });
  fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
  await screen.findByText(t.lesson.speak);
  return app;
}

const answerHelloRight = async () => {
  fireEvent.press(await screen.findByRole('radio', { name: 'merhaba' }));
  fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
  fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
};

beforeEach(() => jest.mocked(Speech.speak).mockClear());

describe('"Sesli söyle" speaking exercise with self-check (SPEC §6.9)', () => {
  it('shows the sentence and its meaning; rating buttons appear after hearing the model', async () => {
    await openLesson1();
    expect(screen.getByText('Hello!')).toBeOnTheScreen();
    expect(screen.getByText('Merhaba!')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: t.lesson.saidRight })).toBeNull();
    expect(screen.queryByRole('button', { name: t.lesson.check })).toBeNull();

    fireEvent.press(screen.getByRole('button', { name: t.lesson.listenModel }));
    const saidRight = await screen.findByRole('button', { name: t.lesson.saidRight });
    await waitFor(() => expect(Speech.speak).toHaveBeenCalledWith('Hello!', expect.anything()));
    fireEvent.press(saidRight);
    expect(await screen.findByText(t.lesson.speakGood)).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    expect(await screen.findByRole('radio', { name: 'merhaba' })).toBeOnTheScreen();
  });

  it('"Tekrar denemeliyim" is answered kindly, never repeated and does not lower accuracy', async () => {
    await openLesson1();
    fireEvent.press(screen.getByRole('button', { name: t.lesson.listenModel }));
    fireEvent.press(await screen.findByRole('button', { name: t.lesson.tryAgain }));
    expect(await screen.findByText(contains(t.lesson.speakRetry))).toBeOnTheScreen();
    expect(screen.queryByText(t.lesson.wrong)).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    await answerHelloRight();
    fireEvent.press(screen.getByRole('button', { name: t.lesson.listenModel }));
    fireEvent.press(await screen.findByRole('button', { name: t.lesson.tryAgain }));
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
    expect(await screen.findByText(t.lesson.done)).toBeOnTheScreen();
    expect(screen.getByText(t.results.accuracy(100 / 100))).toBeOnTheScreen();
  });

  it('"Şimdi konuşamıyorum" skips speaking now and in lessons started in the next 15 minutes', async () => {
    await openLesson1();
    fireEvent.press(screen.getByRole('button', { name: t.lesson.cantSpeak }));
    await answerHelloRight();
    expect(await screen.findByText(t.lesson.done)).toBeOnTheScreen();

    fireEvent.press(await screen.findByRole('button', { name: t.lesson.toPath }));
    fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.completed}` }));
    expect(await screen.findByRole('radio', { name: 'merhaba' })).toBeOnTheScreen();
    expect(screen.queryByText(t.lesson.speak)).toBeNull();
  });
});
