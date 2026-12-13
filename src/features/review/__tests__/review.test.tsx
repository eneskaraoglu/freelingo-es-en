/**
 * @jest-environment node
 */
import { fireEvent, screen } from '@testing-library/react-native';

import { renderApp } from '../../../app/__tests__/testApp';
import type { ItemMemory, Profile } from '../../../core/types';
import { recordLessonCompletion } from '../../../data/lessonProgressRepo';
import { getMemory, upsertMemory } from '../../../data/memoryRepo';
import { appendReviewLog } from '../../../data/reviewLogRepo';
import type { Db } from '../../../data/db';
import { t } from '../../strings';
import { contains, endsWith } from '../../../testing/match';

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

const due: ItemMemory = {
  itemId: 'item.hello',
  state: 'review',
  difficulty: 5,
  stability: 2,
  due: '2026-10-17T08:00:00.000Z',
  lastReview: '2026-10-15T08:00:00.000Z',
  reps: 2,
  lapses: 0,
};

// Four learned words (fixture: hello, yes, no, please); only `hello` is due.
async function learnedWords(db: Db, helloDue = true) {
  await upsertMemory(db, helloDue ? due : { ...due, due: '2026-10-30T08:00:00.000Z' });
  for (const id of ['item.yes', 'item.no', 'item.please']) {
    await upsertMemory(db, { ...due, itemId: id, due: '2026-10-30T08:00:00.000Z' });
  }
  await recordLessonCompletion(db, 'es-en.u01.l01', 1, '2026-10-15T08:00:00.000Z');
}

describe('review hub (SPEC §5.5, Phase 12 R4)', () => {
  it('starts the due review from the hub, saves it and counts it as a session', async () => {
    const { db } = await renderApp({ profile, prepare: (database) => learnedWords(database) });

    fireEvent.press(await screen.findByRole('button', { name: t.path.reviewA11y(1) }));
    expect(await screen.findByTestId('review-hub')).toBeOnTheScreen();
    expect(screen.getByText(t.path.reviewDue(1))).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.welcome.start }));

    expect(await screen.findByTestId('practice-screen')).toBeOnTheScreen();
    expect(await screen.findByText('hello')).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('radio', { name: 'merhaba' }));
    fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
    fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));

    expect(await screen.findByText(t.results.reviewDone)).toBeOnTheScreen();
    expect(screen.getByText(t.results.breakdown(10, 1, false, 'review'))).toBeOnTheScreen();
    expect(await getMemory(db, 'item.hello')).toMatchObject({ reps: 3, lastReview: '2026-10-18T09:00:00.000Z' });

    // "Devam" returns to the hub, which reloads: nothing due any more.
    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    expect(await screen.findByTestId('review-hub')).toBeOnTheScreen();
    expect(await screen.findByText(t.path.reviewDue(0))).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.lesson.back }));
    expect(await screen.findByRole('button', { name: t.path.reviewA11y(0) })).toBeOnTheScreen();
    expect(screen.getByText(t.path.today(1, 1))).toBeOnTheScreen();
  });

  it('offers practice when nothing is due: weak words play, update memory and count as a session', async () => {
    const { db } = await renderApp({ profile, prepare: (database) => learnedWords(database, false) });
    fireEvent.press(await screen.findByRole('button', { name: t.path.reviewA11y(0) }));
    expect(await screen.findByText(t.path.reviewDue(0))).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: t.welcome.start })).toBeNull();

    fireEvent.press(screen.getByRole('button', { name: `${t.review.weak}, ${t.review.weakHint(4)}` }));
    expect(await screen.findByTestId('practice-screen')).toBeOnTheScreen();
    // Four words → four exercises (choices or tiles, authored or generated);
    // answer anything, wrong ones come back once (SPEC §5.4).
    await screen.findByLabelText(t.lesson.progress(0, 4));
    const over = () => screen.queryByText(t.lesson.saving) || screen.queryByText(t.results.practiceDone);
    for (let step = 0; step < 10 && !over(); step++) {
      if (!screen.queryByRole('button', { name: t.lesson.check })) {
        await new Promise((r) => setTimeout(r, 20));
        continue;
      }
      const radio = screen.queryAllByRole('radio')[0];
      const tile = screen.queryAllByRole('button', { name: endsWith(`, ${t.lesson.add}`) })[0];
      if (radio) fireEvent.press(radio);
      else if (tile) fireEvent.press(tile);
      fireEvent.press(screen.getByRole('button', { name: t.lesson.check }));
      fireEvent.press(await screen.findByRole('button', { name: t.dailyGoal.continue }));
      await new Promise((r) => setTimeout(r, 0));
    }
    expect(await screen.findByText(t.results.practiceDone)).toBeOnTheScreen();
    expect(screen.getByText(contains(t.results.breakdown(10, 0, false, 'practice').replace(/ \+ 0 .*/, '')))).toBeOnTheScreen();
    expect(await getMemory(db, 'item.hello')).toMatchObject({ lastReview: '2026-10-18T09:00:00.000Z' });

    fireEvent.press(screen.getByRole('button', { name: t.dailyGoal.continue }));
    expect(await screen.findByTestId('review-hub')).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.lesson.back }));
    expect(await screen.findByText(t.path.today(1, 1))).toBeOnTheScreen();
  });

  it('practises recent mistakes, most recent first', async () => {
    await renderApp({
      profile,
      prepare: async (database) => {
        await learnedWords(database, false);
        await appendReviewLog(database, {
          itemId: 'item.yes',
          exerciseId: 'e',
          reviewedAt: '2026-10-16T08:00:00.000Z',
          rating: 1,
          correct: false,
          usedHint: false,
          hadTypo: false,
          durationMs: 0,
        });
      },
    });
    fireEvent.press(await screen.findByRole('button', { name: t.path.reviewA11y(0) }));
    fireEvent.press(await screen.findByRole('button', { name: `${t.review.mistakes}, ${t.review.mistakesHint(1)}` }));
    expect(await screen.findByTestId('practice-screen')).toBeOnTheScreen();
    expect(await screen.findByText('yes')).toBeOnTheScreen();
  });

  it('says so calmly when there are no learned words yet', async () => {
    await renderApp({ profile });
    fireEvent.press(await screen.findByRole('button', { name: t.path.reviewA11y(0) }));
    expect(await screen.findByText(t.review.noWords)).toBeOnTheScreen();
    expect(screen.queryByRole('button', { name: contains(t.review.weak) })).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: t.lesson.back }));
    expect(await screen.findByTestId('path-screen')).toBeOnTheScreen();
  });

  it('shows the mistakes card as empty when there were none in 14 days', async () => {
    await renderApp({ profile, prepare: (database) => learnedWords(database, false) });
    fireEvent.press(await screen.findByRole('button', { name: t.path.reviewA11y(0) }));
    expect(await screen.findByText(t.review.mistakesHint(0))).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: `${t.review.mistakes}, ${t.review.mistakesHint(0)}` })).toBeDisabled();
  });
});

describe('unit / section picker (SPEC §5.5 "Ünite seç", Phase 12 R5)', () => {
  it('lists sections and units with learned words and starts a practice on them', async () => {
    await renderApp({ profile, prepare: (database) => learnedWords(database, false) });
    fireEvent.press(await screen.findByRole('button', { name: t.path.reviewA11y(0) }));
    fireEvent.press(await screen.findByRole('button', { name: `${t.review.pickUnit}, ${t.review.pickUnitHint}` }));

    // Sections fold like the path; the first one opens by default.
    expect(await screen.findByRole('button', { name: t.review.wholeSection(4) })).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: t.review.unitRow('Merhaba!', 4) })).toBeOnTheScreen();
    fireEvent.press(screen.getByRole('button', { name: t.path.sectionToggleA11y('Başlangıç', true) }));
    expect(screen.queryByRole('button', { name: t.review.unitRow('Merhaba!', 4) })).toBeNull();
    fireEvent.press(screen.getByRole('button', { name: t.path.sectionToggleA11y('Başlangıç', false) }));

    fireEvent.press(await screen.findByRole('button', { name: t.review.unitRow('Merhaba!', 4) }));
    expect(await screen.findByTestId('practice-screen')).toBeOnTheScreen();
    expect(await screen.findByLabelText(t.lesson.progress(0, 4))).toBeOnTheScreen();
  });

  it('practises a whole section', async () => {
    await renderApp({ profile, prepare: (database) => learnedWords(database, false) });
    fireEvent.press(await screen.findByRole('button', { name: t.path.reviewA11y(0) }));
    fireEvent.press(await screen.findByRole('button', { name: `${t.review.pickUnit}, ${t.review.pickUnitHint}` }));
    fireEvent.press(await screen.findByRole('button', { name: t.review.wholeSection(4) }));
    expect(await screen.findByLabelText(t.lesson.progress(0, 4))).toBeOnTheScreen();
  });

  it('hides the picker when nothing is learned yet', async () => {
    await renderApp({ profile });
    fireEvent.press(await screen.findByRole('button', { name: t.path.reviewA11y(0) }));
    await screen.findByText(t.review.noWords);
    expect(screen.queryByRole('button', { name: contains(t.review.pickUnit) })).toBeNull();
  });
});
