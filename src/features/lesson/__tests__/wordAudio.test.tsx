/**
 * @jest-environment node
 */
import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as Speech from 'expo-speech';

import { renderApp } from '../../../app/__tests__/testApp';
import { langPair } from '../../../config/langPair';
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
const speak = jest.mocked(Speech.speak);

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
  soundEffects: false,
  reminderAsked: true,
  theme: 'system',
};

const base = { itemIds: ['item.yes', 'item.please'], targetItemIds: ['item.please'] };
const id = (n: number) => `es-en.u01.l01.e0${n}`;

async function openLesson(exercises: Exercise[], overrides: Partial<Profile> = {}) {
  const files = validCourse();
  const unit = files.units['u01.json']!;
  unit.lessons[0]!.newItemIds = ['item.hello', 'item.yes', 'item.no', 'item.please'];
  unit.lessons[1]!.newItemIds = [];
  unit.lessons[0]!.exercises = exercises;
  await renderApp({ profile: { ...profile, ...overrides }, course: buildCourse(files) });
  fireEvent.press(await screen.findByRole('button', { name: `${t.path.lessonLabel('learn', 1)}, ${t.path.status.current}` }));
  await screen.findByTestId('lesson-screen');
}

const press = (role: 'button' | 'radio', name: string) => fireEvent.press(screen.getByRole(role, { name }));
const play = (text: string) => press('button', t.guidebook.play(text));
const spoke = (text: string, rate = 1) =>
  waitFor(() => expect(speak).toHaveBeenCalledWith(text, expect.objectContaining({ language: langPair.ttsLocale, rate })));
const check = () => press('button', t.lesson.check);
const playName = new RegExp(`^${t.guidebook.play('')}`);

beforeEach(() => speak.mockClear());

describe('hearing target-language words in every exercise (SPEC §8.4)', () => {
  describe('selectMeaning', () => {
    it('has a play button next to a target-language prompt', async () => {
      await openLesson([
        { ...base, id: id(1), type: 'selectMeaning', direction: 'toSource', prompt: 'please', choices: ['sí', 'por favor'], answerIndex: 1 },
      ]);
      expect(speak).not.toHaveBeenCalled();
      play('please');
      await spoke('please');
    });

    it('speaks a target-language choice when it is tapped, and has no button for a source-language prompt', async () => {
      await openLesson([
        { ...base, id: id(1), type: 'selectMeaning', direction: 'toTarget', prompt: 'por favor', choices: ['yes', 'please'], answerIndex: 1 },
      ]);
      expect(screen.queryByRole('button', { name: t.guidebook.play('por favor') })).toBeNull();
      press('radio', 'yes');
      await spoke('yes');
    });

    it('does not speak source-language choices', async () => {
      await openLesson([
        { ...base, id: id(1), type: 'selectMeaning', direction: 'toSource', prompt: 'please', choices: ['sí', 'por favor'], answerIndex: 1 },
      ]);
      press('radio', 'sí');
      expect(speak).not.toHaveBeenCalled();
    });
  });

  it('matchPairs: speaks the target word of a pair, not the source one', async () => {
    await openLesson([
      {
        ...base,
        id: id(1),
        type: 'matchPairs',
        pairs: [
          { itemId: 'item.yes', target: 'yes', source: 'sí' },
          { itemId: 'item.please', target: 'please', source: 'por favor' },
        ],
      },
    ]);
    press('button', 'please');
    await spoke('please');
    speak.mockClear();
    press('button', 'por favor');
    expect(speak).not.toHaveBeenCalled();
  });

  describe('wordBank', () => {
    it('speaks a target-language tile when it is added, not when it is removed', async () => {
      await openLesson([
        { ...base, id: id(1), type: 'wordBank', direction: 'toTarget', prompt: 'Sí, por favor.', answer: 'Yes, please.', distractors: ['hello'] },
      ]);
      expect(screen.queryByRole('button', { name: playName })).toBeNull();
      press('button', `please, ${t.lesson.add}`);
      await spoke('please');
      speak.mockClear();
      press('button', `please, ${t.lesson.remove}`);
      expect(speak).not.toHaveBeenCalled();
    });

    it('has a play button for a target-language sentence and keeps source tiles silent', async () => {
      await openLesson([
        { ...base, id: id(1), type: 'wordBank', direction: 'toSource', prompt: 'Yes, please.', answer: 'Sí, por favor.', distractors: ['hola'] },
      ]);
      play('Yes, please.');
      await spoke('Yes, please.');
      speak.mockClear();
      press('button', `por, ${t.lesson.add}`);
      expect(speak).not.toHaveBeenCalled();
    });
  });

  it('typeAnswer: has a play button for a target-language prompt', async () => {
    await openLesson([{ ...base, id: id(1), type: 'typeAnswer', direction: 'toSource', prompt: 'Yes, please.', answers: ['Sí, por favor.'] }]);
    play('Yes, please.');
    await spoke('Yes, please.');
  });

  it('fillBlank: speaks the chosen word', async () => {
    await openLesson([{ ...base, id: id(1), type: 'fillBlank', sentence: '___, please.', choices: ['Yes', 'Hello'], answers: ['Yes'] }]);
    press('radio', 'Hello');
    await spoke('Hello');
  });

  describe('feedback panel', () => {
    it('reads the correct target-language answer after a wrong answer', async () => {
      await openLesson([
        { ...base, id: id(1), type: 'wordBank', direction: 'toTarget', prompt: 'Sí, por favor.', answer: 'Yes, please.', distractors: ['hello'] },
      ]);
      press('button', `hello, ${t.lesson.add}`);
      check();
      expect(await screen.findByText(t.lesson.correctAnswer('Yes, please.'))).toBeOnTheScreen();
      speak.mockClear();
      play('Yes, please.');
      await spoke('Yes, please.');
    });

    it('offers the target-language answer after a right answer too', async () => {
      await openLesson([{ ...base, id: id(1), type: 'fillBlank', sentence: '___, please.', choices: ['Yes', 'Hello'], answers: ['Yes'] }]);
      press('radio', 'Yes');
      check();
      await screen.findByText(t.lesson.correct);
      speak.mockClear();
      play('Yes, please.');
      await spoke('Yes, please.');
    });

    it('has no play button when the answer is in the source language', async () => {
      await openLesson([
        { ...base, id: id(1), type: 'selectMeaning', direction: 'toSource', prompt: 'please', choices: ['sí', 'por favor'], answerIndex: 1 },
      ]);
      press('radio', 'sí');
      check();
      await screen.findByText(t.lesson.wrong);
      // Only the prompt's own button.
      expect(screen.getAllByRole('button', { name: playName })).toHaveLength(1);
    });
  });

  it('follows the speech speed setting', async () => {
    await openLesson(
      [{ ...base, id: id(1), type: 'selectMeaning', direction: 'toSource', prompt: 'please', choices: ['sí', 'por favor'], answerIndex: 1 }],
      { speechRate: 'slow' },
    );
    play('please');
    await spoke('please', 0.7);
  });
});
