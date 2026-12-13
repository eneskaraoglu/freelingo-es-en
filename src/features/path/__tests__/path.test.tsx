/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import { buildCourse } from '../../../core/content/buildCourse';
import { validCourse } from '../../../core/content/__tests__/fixtures';
import type { Profile } from '../../../core/types';
import { upsertDailyActivity } from '../../../data/dailyActivityRepo';
import { recordLessonCompletion } from '../../../data/lessonProgressRepo';
import { upsertMemory } from '../../../data/memoryRepo';
import { t } from '../../strings';
import { startsWith } from '../../../testing/match';

const profile: Profile = {
  courseId: 'es-en',
  createdAt: '2026-10-17T09:00:00.000Z',
  dailyGoal: 2,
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

describe('PathScreen (SPEC §8.3)', () => {
  it('shows the section with its CEFR label and progress, and the unit', async () => {
    await renderApp({ profile });
    expect(await screen.findByText('Başlangıç')).toBeOnTheScreen();
    expect(screen.getByText(t.path.sectionProgress('Pre-A1', 0, 1))).toBeOnTheScreen();
    expect(screen.getByText('Merhaba!')).toBeOnTheScreen();
    expect(screen.getByText('Selam verebilirim.')).toBeOnTheScreen();
  });

  it('marks the first lesson current and the next one locked', async () => {
    await renderApp({ profile });
    expect(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: `${t.path.lessonLabel('learn', 2)}, ${t.path.status.locked}` })).toBeOnTheScreen();
  });

  it('explains what unlocks a locked lesson', async () => {
    await renderApp({ profile });
    fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 2)}, ${t.path.status.locked}` }));
    expect(await screen.findByText(t.path.lockedNote)).toBeOnTheScreen();
  });

  it('opens the lesson player for the current lesson', async () => {
    await renderApp({ profile });
    fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
    expect(await screen.findByTestId('lesson-screen')).toBeOnTheScreen();
  });

  it('reflects completed lessons, due reviews and today’s sessions from storage', async () => {
    const { db } = await renderApp({ profile, prepare: async (database) => {
      await recordLessonCompletion(database, 'es-en.u01.l01', 0.9, '2026-10-17T10:00:00.000Z');
      await upsertMemory(database, {
        itemId: 'item.hello',
        state: 'review',
        difficulty: 5,
        stability: 1,
        due: '2026-10-18T08:00:00.000Z',
        lastReview: '2026-10-17T10:00:00.000Z',
        reps: 1,
        lapses: 0,
      });
      await upsertDailyActivity(database, {
        date: '2026-10-18',
        xp: 10,
        lessonsCompleted: 1,
        reviewsCompleted: 0,
        goalMet: false,
        freezeUsed: false,
      });
    } });
    expect(db).toBeDefined();

    expect(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.completed}` })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: `${t.path.lessonLabel('learn', 2)}, ${t.path.status.current}` })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: t.path.reviewA11y(1) })).toBeOnTheScreen();
    expect(screen.getByText(t.path.today(1, 2))).toBeOnTheScreen();
  });

  it('keeps the review button enabled when nothing is due', async () => {
    await renderApp({ profile });
    const review = await screen.findByRole('button', { name: t.path.reviewA11y(0) });
    expect(review).toBeEnabled();
  });

  it('folds every section except the one with the current lesson; a tap opens or closes it', async () => {
    const files = validCourse();
    files.course.sections.push({ id: 'es-en.s2', order: 2, cefr: 'A1', title: 'Temel 1', unitFiles: ['u02.json'] });
    files.units['u02.json'] = {
      id: 'es-en.u02',
      sectionId: 'es-en.s2',
      order: 1,
      title: 'Evim',
      canDo: 'Evimi anlatabilirim.',
      guidebook: '',
      lessons: [{ id: 'es-en.u02.l01', order: 1, kind: 'learn', newItemIds: [], exercises: [files.units['u01.json']!.lessons[0]!.exercises[0]!] }],
    };
    await renderApp({
      profile,
      course: buildCourse(files),
      prepare: async (db) => {
        await recordLessonCompletion(db, 'es-en.u01.l01', 1, '2026-10-17T08:00:00.000Z');
        await recordLessonCompletion(db, 'es-en.u01.l02', 1, '2026-10-17T08:30:00.000Z');
      },
    });
    expect(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` })).toBeOnTheScreen();
    expect(screen.getByText('Evim')).toBeOnTheScreen();
    expect(screen.queryByText('Merhaba!')).toBeNull();
    expect(screen.getByText(t.path.sectionProgress('Pre-A1', 1, 1))).toBeOnTheScreen();

    fireEvent.press(screen.getByRole('button', { name: t.path.sectionToggleA11y('Başlangıç', false) }));
    expect(await screen.findByText('Merhaba!')).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.path.sectionToggleA11y('Başlangıç', true) }));
    expect(screen.queryByText('Merhaba!')).toBeNull();
  });
});

describe('PathScreen: finding the current lesson (SPEC §8.3, Phase 12 R0)', () => {
  it('shows where the learner left off and opens that lesson from the card', async () => {
    await renderApp({
      profile,
      prepare: (db) => recordLessonCompletion(db, 'es-en.u01.l01', 1, '2026-10-17T08:00:00.000Z'),
    });
    expect(await screen.findByText(t.path.continueWhere('Merhaba!', t.path.lessonLabel('learn', 2)))).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.path.continueA11y('Merhaba!', t.path.lessonLabel('learn', 2)) }));
    expect(await screen.findByTestId('lesson-screen')).toBeOnTheScreen();
  });

  it('hides the card once the course is finished', async () => {
    await renderApp({
      profile,
      prepare: async (db) => {
        await recordLessonCompletion(db, 'es-en.u01.l01', 1, '2026-10-17T08:00:00.000Z');
        await recordLessonCompletion(db, 'es-en.u01.l02', 1, '2026-10-17T08:30:00.000Z');
      },
    });
    expect(await screen.findByText('Başlangıç')).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: startsWith(t.path.continue) })).toBeNull();
    expect(screen.queryByText(startsWith(t.path.continueWhere('', '').split(':')[0]!))).toBeNull();
  });

  it('folds a finished unit to one row until it is tapped; the unit in progress stays open', async () => {
    const files = validCourse();
    files.course.sections.push({ id: 'es-en.s2', order: 2, cefr: 'A1', title: 'Temel 1', unitFiles: ['u02.json'] });
    files.units['u02.json'] = {
      id: 'es-en.u02',
      sectionId: 'es-en.s2',
      order: 1,
      title: 'Evim',
      canDo: 'Evimi anlatabilirim.',
      guidebook: '',
      lessons: [{ id: 'es-en.u02.l01', order: 1, kind: 'learn', newItemIds: [], exercises: [files.units['u01.json']!.lessons[0]!.exercises[0]!] }],
    };
    await renderApp({
      profile,
      course: buildCourse(files),
      prepare: async (db) => {
        await recordLessonCompletion(db, 'es-en.u01.l01', 1, '2026-10-17T08:00:00.000Z');
        await recordLessonCompletion(db, 'es-en.u01.l02', 1, '2026-10-17T08:30:00.000Z');
      },
    });
    // The unit in progress shows its lessons straight away.
    expect(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` })).toBeOnTheScreen();

    fireEvent.press(screen.getByRole('button', { name: t.path.sectionToggleA11y('Başlangıç', false) }));
    expect(await screen.findByText('Merhaba!')).toBeOnTheScreen();
    expect(screen.getByText(t.path.unitDone(2))).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.completed}` })).toBeNull();
    // The guidebook stays reachable from the folded row (SPEC §8.7).
    expect(screen.getByRole('button', { name: t.guidebook.openA11y('Merhaba!') })).toBeOnTheScreen();

    fireEvent.press(screen.getByRole('button', { name: t.path.unitToggleA11y('Merhaba!', false) }));
    expect(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.completed}` })).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.path.unitToggleA11y('Merhaba!', true) }));
    expect(screen.queryByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.completed}` })).toBeNull();
  });
});
