import { describe, expect, it } from 'vitest';
import { createSampleState } from '../data/sampleData';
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
});
