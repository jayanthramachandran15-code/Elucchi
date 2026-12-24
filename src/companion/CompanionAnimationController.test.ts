import { beforeEach, describe, expect, it } from 'vitest';
import { AVATAR_IDENTITIES } from '../data/avatars';
import {
  resolveCompletionEmotion,
  shouldTriggerStreakBrokenReaction,
} from './CompanionAnimationController';
import { getCompanionDialogue } from './companionDialogue';
import { COMPANION_STATE_META, CompanionEmotion } from './companionStates';

const ALL_EMOTIONS: CompanionEmotion[] = [
  'idle',
  'happy',
  'task_completed',
  'celebrating',
  'task_streak',
  'disappointed',
  'speaking',
  'sleeping',
  'listening',
];

describe('CompanionAnimationController & Dialogue', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    Object.defineProperty(globalThis, 'window', {
      configurable: true,
      value: {
        localStorage: {
          getItem: (k: string) => store.get(k) ?? null,
          setItem: (k: string, v: string) => store.set(k, v),
          removeItem: (k: string) => store.delete(k),
        },
      },
    });
  });

  it('defines metadata and return-to-idle rules for all 9 emotional states', () => {
    for (const emotion of ALL_EMOTIONS) {
      expect(COMPANION_STATE_META[emotion]).toBeDefined();
      expect(COMPANION_STATE_META[emotion].label.length).toBeGreaterThan(0);
    }
    expect(COMPANION_STATE_META.idle.durationMs).toBeNull();
    expect(COMPANION_STATE_META.sleeping.durationMs).toBeNull();
    expect(COMPANION_STATE_META.happy.durationMs).toBeGreaterThan(0);
    expect(COMPANION_STATE_META.task_completed.durationMs).toBeGreaterThan(0);
    expect(COMPANION_STATE_META.celebrating.durationMs).toBeGreaterThan(0);
    expect(COMPANION_STATE_META.task_streak.durationMs).toBeGreaterThan(0);
    expect(COMPANION_STATE_META.disappointed.durationMs).toBeGreaterThan(0);
    expect(COMPANION_STATE_META.speaking.durationMs).toBeGreaterThan(0);
    expect(COMPANION_STATE_META.listening.durationMs).toBeGreaterThan(0);
  });

  it('resolves task completion reactions accurately', () => {
    expect(
      resolveCompletionEmotion({
        action: 'completed',
        recentCompletionsInSession: 1,
        streakBefore: 2,
        streakAfter: 2,
        allTodayComplete: false,
      }),
    ).toBe('task_completed');

    expect(
      resolveCompletionEmotion({
        action: 'completed',
        recentCompletionsInSession: 1,
        streakBefore: 2,
        streakAfter: 3,
        allTodayComplete: false,
      }),
    ).toBe('task_streak');

    expect(
      resolveCompletionEmotion({
        action: 'completed',
        recentCompletionsInSession: 2,
        streakBefore: 2,
        streakAfter: 2,
        allTodayComplete: false,
      }),
    ).toBe('celebrating');

    expect(
      resolveCompletionEmotion({
        action: 'completed',
        recentCompletionsInSession: 1,
        streakBefore: 2,
        streakAfter: 2,
        allTodayComplete: true,
      }),
    ).toBe('celebrating');

    expect(
      resolveCompletionEmotion({
        action: 'reversed',
        recentCompletionsInSession: 1,
        streakBefore: 3,
        streakAfter: 2,
        allTodayComplete: false,
      }),
    ).toBe('idle');
  });

  it('triggers disappointed reaction only once per day when an existing streak breaks', () => {
    for (const avatar of AVATAR_IDENTITIES) {
      expect(shouldTriggerStreakBrokenReaction(avatar.id, '2026-12-08', 0, 0)).toBe(false);
      expect(shouldTriggerStreakBrokenReaction(avatar.id, '2026-12-08', 5, 0)).toBe(true);
      expect(shouldTriggerStreakBrokenReaction(avatar.id, '2026-12-08', 5, 0)).toBe(false);
    }
  });

  it('provides encouraging dialogue for all 10 characters across all 9 states', () => {
    for (const avatar of AVATAR_IDENTITIES) {
      for (const emotion of ALL_EMOTIONS) {
        const line = getCompanionDialogue(avatar.id, emotion, 0);
        expect(line.trim().length).toBeGreaterThan(8);
      }
    }
  });
});
