/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import type { Profile } from '../../../core/types';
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
  reminderEnabled: false,
  reminderTime: null,
  freezesHeld: 1,
  showStreak: true,
  speechRate: 'normal',
  soundEffects: true,
  reminderAsked: true,
  theme: 'system',
};

function twoSections() {
  const files = validCourse();
  files.course.sections.push({ id: 'es-en.s2', order: 2, cefr: 'A1', title: 'Temel 1', unitFiles: ['u02.json'] });
  files.units['u02.json'] = {
    id: 'es-en.u02',
    sectionId: 'es-en.s2',
    order: 1,
    title: 'Evim',
    canDo: 'x',
    guidebook: '',
    lessons: [{ id: 'es-en.u02.l01', order: 1, kind: 'learn', newItemIds: [], exercises: [files.units['u01.json']!.lessons[0]!.exercises[0]!] }],
  };
  return buildCourse(files);
}

// Answers whatever is on screen, wrongly where it can (typed "zzz", one tile).
async function answerWrong() {
  for (let step = 0; step < 12 && screen.queryByRole('button', { name: t.lesson.check }); step++) {
    const input = screen.queryByLabelText(t.lesson.typeHere);
    const tile = screen.queryAllByRole('button', { name: endsWith(`, ${t.lesson.add}`) })[0];
    const radio = screen.queryAllByRole('radio')[0];
    if (input) fireEvent.changeText(input, 'zzz');
    else if (tile) fireEvent.press(tile);
    else if (radio) fireEvent.press(radio);
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
    await new Promise((r) => setTimeout(r, 0));
  }
}

describe('jump ahead (SPEC §4.3)', () => {
  it('offers a jump only for a section not reached yet, and explains the test', async () => {
    await renderApp({ profile, course: twoSections() });
    expect(await screen.findByRole('button', { name: t.jump.buttonA11y('Temel 1') })).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: t.jump.buttonA11y('Başlangıç') })).toBeNull();

    fireEvent.press(screen.getByRole('button', { name: t.jump.buttonA11y('Temel 1') }));
    expect(await screen.findByText(t.jump.title)).toBeOnTheScreen();
    expect(screen.getByText(contains(t.review.weakHint(4)))).toBeOnTheScreen();
    expect(screen.getByText(contains(t.progress.percent(0.8).replace('\u00A0', ' ')))).toBeOnTheScreen();
  });

  it('a failed test changes nothing and says so kindly', async () => {
    await renderApp({ profile, course: twoSections() });
    fireEvent.press(await screen.findByRole('button', { name: t.jump.buttonA11y('Temel 1') }));
    fireEvent.press(await screen.findByRole('button', { name: t.jump.start }));
    await answerWrong();
    expect(await screen.findByText(t.results.reviewDone)).toBeOnTheScreen();
    expect(screen.getByText(contains(t.jump.failed.slice(0, 10)))).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    expect(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` })).toBeOnTheScreen();
  }, 20000);
});
