/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import type { Profile } from '../../../core/types';
import { t } from '../../strings';
import { contains, oneOf } from '../../../testing/match';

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
  soundEffects: false,
  reminderAsked: true,
  theme: 'system',
};

// Lesson 1 = one selectMeaning exercise (hello → merhaba / evet / lütfen).
function course() {
  const files = validCourse();
  files.units['u01.json']!.lessons[0]!.exercises = [files.units['u01.json']!.lessons[0]!.exercises[0]!];
  return buildCourse(files);
}

describe('feedback on the choice itself (SPEC §6.5, Phase 12 S2)', () => {
  it('marks a wrong pick and reveals the right choice after Check', async () => {
    await renderApp({ profile, course: course() });
    fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
    fireEvent.press(await screen.findByRole('radio', { name: 'evet' }));
    // Nothing is marked before Check.
    expect(screen.queryByRole('radio', { name: oneOf(t.lesson.choiceCorrect, t.lesson.choiceWrong) })).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    expect(await screen.findByRole('radio', { name: `evet, ${t.lesson.choiceWrong}` })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: `merhaba, ${t.lesson.choiceCorrect}` })).toBeOnTheScreen();
    expect(screen.getByRole('radio', { name: 'lütfen' })).toBeOnTheScreen();
  });

  it('marks a right pick correct', async () => {
    await renderApp({ profile, course: course() });
    fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
    fireEvent.press(await screen.findByRole('radio', { name: 'merhaba' }));
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    expect(await screen.findByRole('radio', { name: `merhaba, ${t.lesson.choiceCorrect}` })).toBeOnTheScreen();
    expect(screen.queryByRole('radio', { name: contains(t.lesson.choiceWrong) })).toBeNull();
  });
});
