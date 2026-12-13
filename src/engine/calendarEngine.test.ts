import { describe, expect, it } from 'vitest';
import { createEmptyAvatarProgress, getCompletionKey } from './habitEngine';
import { getCalendarDaySummary, getMonthCalendarDates, isDateInMonth } from './calendarEngine';
import { HabitTask } from '../types/elucchi';

const tasks: HabitTask[] = [
  { id: 'daily', title: 'Daily', difficulty: 'easy', schedule: { type: 'recurring', daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }, createdAt: '2026-01-01T12:00:00.000Z' },
  { id: 'monday', title: 'Monday', difficulty: 'medium', schedule: { type: 'recurring', daysOfWeek: [1] }, createdAt: '2026-01-01T12:00:00.000Z' },
  { id: 'once', title: 'One time', difficulty: 'hard', schedule: { type: 'one-time', date: '2026-01-05' }, createdAt: '2026-01-01T12:00:00.000Z' },
];

describe('calendarEngine', () => {
  it('builds a stable six-week grid across month and year boundaries', () => {
    const dates = getMonthCalendarDates(new Date(2026, 0, 15, 12));
    expect(dates).toHaveLength(42);
    expect(dates[0]).toBe('2025-12-28');
    expect(dates[8]).toBe('2026-01-05');
    expect(dates.at(-1)).toBe('2026-02-07');
    expect(isDateInMonth('2026-01-05', new Date(2026, 0, 12))).toBe(true);
    expect(isDateInMonth('2025-12-31', new Date(2026, 0, 12))).toBe(false);
  });

  it('summarizes recurring and selected-day tasks from saved completion history', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    const date = '2026-01-05';
    const key = getCompletionKey(progress.avatarId, date, 'daily');
    progress.completionRecords[key] = {
      key,
      taskId: 'daily',
      avatarId: progress.avatarId,
      date,
      completedAt: `${date}T12:00:00.000Z`,
      basePoints: 10,
      streakMultiplier: 1.2,
      awardedPoints: 12,
    };

    const summary = getCalendarDaySummary(tasks, progress, date);
    expect(summary.tasks.map((task) => task.id)).toEqual(['daily', 'monday', 'once']);
    expect(summary.completedCount).toBe(1);
    expect(summary.earnedPoints).toBe(12);
    expect(getCalendarDaySummary(tasks, progress, '2026-01-06').tasks.map((task) => task.id))
      .toEqual(['daily']);
  });
});
