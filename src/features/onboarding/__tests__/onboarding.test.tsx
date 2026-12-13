/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import { getProfile } from '../../../data/profileRepo';
import { t } from '../../strings';
import { contains } from '../../../testing/match';

// SPEC §8.2: Welcome → Starting point → Daily goal → Path.
describe('onboarding', () => {
  it('starts on the welcome screen when there is no profile', async () => {
    await renderApp();
    expect(await screen.findByText(t.welcome.tagline)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: t.welcome.start })).toBeOnTheScreen();
  });

  it('walks through the three steps, saves the profile and opens the path', async () => {
    const { db } = await renderApp();

    fireEvent.press(await screen.findByRole('button', { name: t.welcome.start }));
    fireEvent.press(await screen.findByRole('button', { name: contains(t.startingPoint.newTitle) }));
    expect(await screen.findByText(t.dailyGoal.title)).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('radio', { name: contains(t.dailyGoal.option(2)) }));
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));

    expect(await screen.findByTestId('path-screen')).toBeOnTheScreen();
    expect(await getProfile(db)).toMatchObject({
      courseId: 'es-en',
      dailyGoal: 2,
      startingPoint: 'new',
      createdAt: '2026-10-18T09:00:00.000Z',
    });
  });

  it('pre-selects a daily goal of 1', async () => {
    await renderApp();
    fireEvent.press(await screen.findByRole('button', { name: t.welcome.start }));
    fireEvent.press(await screen.findByRole('button', { name: contains(t.startingPoint.newTitle) }));
    expect(await screen.findByRole('radio', { name: contains(t.dailyGoal.option(1)), checked: true })).toBeOnTheScreen();
  });

  it('hides "I know some basics" when the course has only one section', async () => {
    await renderApp();
    fireEvent.press(await screen.findByRole('button', { name: t.welcome.start }));
    await screen.findByRole('button', { name: contains(t.startingPoint.newTitle) });
    expect(screen.queryByRole('button', { name: contains(t.startingPoint.basicsTitle) })).toBeNull();
  });

  it('offers "I know some basics" when there is a second section, and saves it', async () => {
    const files = validCourse();
    files.course.sections.push({ id: 'es-en.s2', order: 2, cefr: 'A1', title: 'A1', unitFiles: [] });
    const { db } = await renderApp({ course: buildCourse(files) });

    fireEvent.press(await screen.findByRole('button', { name: t.welcome.start }));
    fireEvent.press(await screen.findByRole('button', { name: contains(t.startingPoint.basicsTitle) }));
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));

    await screen.findByTestId('path-screen');
    expect(await getProfile(db)).toMatchObject({ startingPoint: 'basics', dailyGoal: 1 });
  });

  it('skips onboarding when a profile already exists', async () => {
    await renderApp({
      profile: {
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
      },
    });
    expect(await screen.findByTestId('path-screen')).toBeOnTheScreen();
    expect(screen.queryByText(t.welcome.tagline)).toBeNull();
  });
});
