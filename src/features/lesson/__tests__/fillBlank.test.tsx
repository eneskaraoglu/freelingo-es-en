/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import type { Exercise } from '../../../core/content/schema';
import type { Profile } from '../../../core/types';
import { t } from '../../strings';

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

const choose: Exercise = {
  id: 'es-en.u01.l01.f01',
  type: 'fillBlank',
  itemIds: ['item.yes'],
  targetItemIds: ['item.yes'],
  sentence: '___, please.',
  translation: 'Evet, lütfen.',
  choices: ['Yes', 'No', 'Hello'],
  answers: ['Yes'],
};
const typed: Exercise = {
  id: 'es-en.u01.l01.f02',
  type: 'fillBlank',
  itemIds: ['item.hello'],
  targetItemIds: ['item.hello'],
  sentence: '___, Ali!',
  answers: ['Hello', 'Hi'],
};

async function openLesson() {
  const files = validCourse();
  files.units['u01.json']!.lessons[0]!.exercises = [choose, typed];
  await renderApp({ profile, course: buildCourse(files) });
  fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
  await screen.findByText(t.lesson.fillBlank);
}

describe('fill in the blank (SPEC §6.10)', () => {
  it('shows the sentence with a blank and its meaning; a wrong choice shows the whole sentence', async () => {
    await openLesson();
    expect(screen.getByText('____, please.')).toBeOnTheScreen();
    expect(screen.getByText('Evet, lütfen.')).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('radio', { name: 'No' }));
    expect(screen.getByText('No, please.')).toBeOnTheScreen(); // the choice fills the blank
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    expect(await screen.findByText(t.lesson.wrong)).toBeOnTheScreen();
    expect(screen.getByText(t.lesson.correctAnswer('Yes, please.'))).toBeOnTheScreen();
  });

  it('accepts any typed answer for a blank without choices', async () => {
    await openLesson();
    fireEvent.press(screen.getByRole('radio', { name: 'Yes' }));
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
    fireEvent.changeText(await screen.findByLabelText(t.lesson.fillBlankType), 'hi');
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    expect(await screen.findByText(t.lesson.correct)).toBeOnTheScreen();
  });
});
