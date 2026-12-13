/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import type { Profile } from '../../../core/types';
import { listAnswerReports } from '../../../data/answerReportRepo';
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

// Lesson 1 = two typeAnswer exercises.
function course() {
  const files = validCourse();
  const unit = files.units['u01.json']!;
  files.items.items.push({ id: 'item.thank_you', text: 'thank you', translations: ['gracias'], cefr: 'preA1' });
  unit.lessons[0]!.newItemIds = ['item.hello', 'item.yes', 'item.thank_you'];
  unit.lessons[0]!.exercises = [
    {
      id: 'es-en.u01.l01.e01',
      type: 'typeAnswer',
      itemIds: ['item.thank_you'],
      targetItemIds: ['item.thank_you'],
      direction: 'toTarget',
      prompt: 'Teşekkürler.',
      answers: ['Thank you.'],
      commonMistakes: [{ answer: 'Thanks you.', note: 'Se dice thank you o thanks, nunca thanks you.' }],
    },
    {
      id: 'es-en.u01.l01.e02',
      type: 'typeAnswer',
      itemIds: ['item.thank_you'],
      targetItemIds: ['item.thank_you'],
      direction: 'toSource',
      prompt: 'Yes, thank you.',
      answers: ['Sí, gracias.'],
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

const type = (text: string) => fireEvent.changeText(screen.getByLabelText(t.lesson.typeHere), text);
const check = () => fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));

describe('typeAnswer exercise', () => {
  it('enables Check once something is typed and accepts the right answer', async () => {
    await openLesson();
    expect(screen.getByText(t.lesson.typeAnswer.toTarget)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: t.lesson.check })).toBeDisabled();
    type('thank you');
    check();
    expect(await screen.findByText(t.lesson.correct)).toBeOnTheScreen();
  });

  it('accepts a small typo, says so and shows the corrected word', async () => {
    const { db } = await openLesson();
    type('Thnak you');
    check();
    expect(await screen.findByText(t.lesson.correctWithTypo)).toBeOnTheScreen();
    expect(screen.getByText(t.lesson.typoFixed('thank'))).toBeOnTheScreen();

    // The typo makes the rating Hard (SPEC §3.3).
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    type('Sí, gracias');
    check();
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
    await screen.findByText(t.lesson.done);
    expect(await listReviewLogForItem(db, 'item.thank_you')).toEqual([
      expect.objectContaining({ rating: 2, hadTypo: true, correct: true }),
    ]);
  });

  it('accepts a source-language answer typed without accents and shows the spelling', async () => {
    await openLesson();
    type('thank you');
    check();
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
    type('si, gracias');
    check();
    expect(await screen.findByText(t.lesson.correct)).toBeOnTheScreen();
    expect(screen.getByText(t.lesson.spellingWithDiacritics('Sí, gracias.'))).toBeOnTheScreen();
  });

  it('explains a typical mistake', async () => {
    await openLesson();
    type('Thanks you');
    check();
    expect(await screen.findByText('Se dice thank you o thanks, nunca thanks you.')).toBeOnTheScreen();
  });

  it('lets the learner report a rejected answer, saved on the device', async () => {
    const { db } = await openLesson();
    type('Thanks');
    check();
    expect(await screen.findByText(t.lesson.wrong)).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.lesson.report }));
    expect(await screen.findByText(t.lesson.reported)).toBeOnTheScreen();
    expect(await listAnswerReports(db)).toEqual([
      { exerciseId: 'es-en.u01.l01.e01', answer: 'Thanks', reportedAt: '2026-10-18T09:00:00.000Z' },
    ]);
  });
});
