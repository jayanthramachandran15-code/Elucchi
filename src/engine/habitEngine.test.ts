import { describe, expect, it, vi } from 'vitest';
import { AVATAR_IDENTITIES } from '../data/avatars';
import { createSampleState } from '../test/fixtures/sampleData';
import {
  addDays,
  formatLocalDate,
  getCompletionKey,
  getTasksForDate,
  reconcileStateForDate,
  toggleTaskCompletion,
} from './habitEngine';

describe('habitEngine', () => {
  it('awards points once and reverses the exact awarded amount on uncheck', () => {
    const now = new Date(2026, 11, 7, 10, 0, 0);
    const todayStr = formatLocalDate(now);
    const initial = createSampleState(now);
    const avatarId = initial.selectedAvatarId;
    const startBalance = initial.avatarProgressMap[avatarId].pointsBalance;

    // Complete 'task-read' (easy = 10, active streak 5 -> 1.1x => 11 pts)
    const firstToggle = toggleTaskCompletion(initial, 'task-read', todayStr, now);
    expect(firstToggle).not.toBeNull();
    expect(firstToggle!.action).toBe('completed');
    expect(firstToggle!.pointsDelta).toBe(11);
    expect(firstToggle!.nextState.avatarProgressMap[avatarId].pointsBalance).toBe(
      startBalance + 11,
    );

    const recordKey = getCompletionKey(avatarId, todayStr, 'task-read');
    expect(
      firstToggle!.nextState.avatarProgressMap[avatarId].completionRecords[recordKey],
    ).toBeDefined();

    // Uncheck reverses exact 11 pts
    const secondToggle = toggleTaskCompletion(
      firstToggle!.nextState,
      'task-read',
      todayStr,
      now,
    );
    expect(secondToggle).not.toBeNull();
    expect(secondToggle!.action).toBe('reversed');
    expect(secondToggle!.pointsDelta).toBe(-11);
    expect(secondToggle!.nextState.avatarProgressMap[avatarId].pointsBalance).toBe(startBalance);
    expect(
      secondToggle!.nextState.avatarProgressMap[avatarId].completionRecords[recordKey],
    ).toBeUndefined();
  });

  it('allows re-completion after undo and gives every ledger event a unique id', () => {
    const now = new Date(2026, 11, 7, 10, 0, 0);
    const initial = createSampleState(now);
    const avatarId = initial.selectedAvatarId;
    const date = formatLocalDate(now);
    const first = toggleTaskCompletion(initial, 'task-study', date, now)!;
    const undone = toggleTaskCompletion(first.nextState, 'task-study', date, now)!;
    const redone = toggleTaskCompletion(undone.nextState, 'task-study', date, now)!;
    const transactions = redone.nextState.avatarProgressMap[avatarId].transactions;
    expect(redone.action).toBe('completed');
    expect(redone.pointsDelta).toBe(first.pointsDelta);
    expect(new Set(transactions.map((transaction) => transaction.id)).size).toBe(transactions.length);
    expect(transactions.filter((transaction) => transaction.relatedId === getCompletionKey(avatarId, date, 'task-study')))
      .toHaveLength(3);
  });

  it('increments streak once per active day and applies the configured tier once', () => {
    const now = new Date(2026, 11, 7, 10, 0, 0);
    const initial = createSampleState(now);
    const avatarId = initial.selectedAvatarId;
    initial.avatarProgressMap[avatarId].activeDates = Array.from({ length: 6 }, (_, index) => addDays(formatLocalDate(now), index - 6));
    initial.avatarProgressMap[avatarId].completionRecords = {};
    const first = toggleTaskCompletion(initial, 'task-water', formatLocalDate(now), now)!;
    const second = toggleTaskCompletion(first.nextState, 'task-read', formatLocalDate(now), now)!;
    const progress = second.nextState.avatarProgressMap[avatarId];
    const record = progress.completionRecords[getCompletionKey(avatarId, formatLocalDate(now), 'task-water')];
    expect(record.streakMultiplier).toBe(1.2);
    expect(record.awardedPoints).toBe(Math.round(record.basePoints * 1.2));
    expect(progress.currentStreak).toBe(7);
    expect(progress.bestStreak).toBe(7);
    expect(progress.activeDates.filter((date) => date === formatLocalDate(now))).toHaveLength(1);
    expect(second.nextState.avatarProgressMap[avatarId].currentStreak).toBe(7);
  });

  it('updates the present streak when an older occurrence is completed or undone', () => {
    const today = new Date(2026, 11, 13, 10, 0, 0);
    const initial = createSampleState(today);
    const avatarId = initial.selectedAvatarId;
    const progress = initial.avatarProgressMap[avatarId];
    progress.activeDates = ['2026-12-12', '2026-12-13'];
    progress.bestStreak = 2;
    progress.completionRecords = {};
    const completed = toggleTaskCompletion(initial, 'task-water', '2026-12-11', today)!;
    expect(completed.nextState.avatarProgressMap[avatarId].currentStreak).toBe(3);
    expect(completed.nextState.avatarProgressMap[avatarId].bestStreak).toBe(3);
    const undone = toggleTaskCompletion(completed.nextState, 'task-water', '2026-12-11', today)!;
    expect(undone.nextState.avatarProgressMap[avatarId].currentStreak).toBe(2);
    expect(undone.nextState.avatarProgressMap[avatarId].bestStreak).toBe(3);
  });

  it('uses local calendar dates safely across midnight and daylight-saving boundaries', () => {
    vi.stubEnv('TZ', 'America/Los_Angeles');
    try {
      expect(formatLocalDate(new Date('2026-03-08T07:59:59.000Z'))).toBe('2026-03-07');
      expect(formatLocalDate(new Date('2026-03-08T08:00:00.000Z'))).toBe('2026-03-08');
      expect(addDays('2026-03-08', 1)).toBe('2026-03-09');
      expect(addDays('2026-03-08', 0)).toBe('2026-03-08');
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it('preserves earned points and bestStreak when a user misses a day', () => {
    const day1 = new Date(2026, 11, 7, 10, 0, 0);
    const initial = createSampleState(day1);
    const avatarId = initial.selectedAvatarId;
    const savedBalance = initial.avatarProgressMap[avatarId].pointsBalance;
    const savedBest = initial.avatarProgressMap[avatarId].bestStreak;

    // Jump forward 3 days without completing any tasks in between
    const futureDateStr = addDays(formatLocalDate(day1), 3);
    const reconciled = reconcileStateForDate(initial, futureDateStr);

    expect(reconciled.avatarProgressMap[avatarId].currentStreak).toBe(0);
    expect(reconciled.avatarProgressMap[avatarId].bestStreak).toBe(savedBest);
    expect(reconciled.avatarProgressMap[avatarId].pointsBalance).toBe(savedBalance);
    expect(reconciled.avatarProgressMap[avatarId].totalPointsEarned).toBe(savedBalance);
  });

  it('keeps each avatar progress completely separate', () => {
    const now = new Date(2026, 11, 7, 10, 0, 0);
    const todayStr = formatLocalDate(now);
    const initial = createSampleState(now);
    const foxBefore = initial.avatarProgressMap['fox-ranger'].pointsBalance;

    // Switch to Owl Mage and complete a task
    const switched = { ...initial, selectedAvatarId: 'owl-mage' };
    const result = toggleTaskCompletion(switched, 'task-exercise', todayStr, now);
    expect(result).not.toBeNull();

    // Owl Mage earned 20 pts (1 day streak -> 1.0x)
    expect(result!.nextState.avatarProgressMap['owl-mage'].pointsBalance).toBe(20);
    expect(result!.nextState.avatarProgressMap['owl-mage'].currentStreak).toBe(1);
    // Fox Ranger remained untouched
    expect(result!.nextState.avatarProgressMap['fox-ranger'].pointsBalance).toBe(foxBefore);
  });

  it('schedules one-time tasks only on their designated date', () => {
    const now = new Date(2026, 11, 7, 10, 0, 0);
    const todayStr = formatLocalDate(now);
    const tomorrowStr = addDays(todayStr, 1);
    const state = createSampleState(now);

    const todayTasks = getTasksForDate(state.tasks, todayStr);
    const tomorrowTasks = getTasksForDate(state.tasks, tomorrowStr);

    expect(todayTasks.some((t) => t.id === 'task-tidy')).toBe(true);
    expect(tomorrowTasks.some((t) => t.id === 'task-tidy')).toBe(false);
  });

  it('maps all 10 canonical characters to non-empty illustration assets', () => {
    expect(AVATAR_IDENTITIES).toHaveLength(10);
    const ids = new Set(AVATAR_IDENTITIES.map((a) => a.id));
    expect(ids.size).toBe(10);
    for (const avatar of AVATAR_IDENTITIES) {
      expect(avatar.illustrationPath).toBeTruthy();
    }
  });
});
