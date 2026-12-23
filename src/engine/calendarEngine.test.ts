import { describe, expect, it } from 'vitest';
import { createEmptyAvatarProgress, getCompletionKey } from './habitEngine';
import {
  createCalendarViewState,
  getCalendarDaySummary,
  getMonthCalendarDates,
  isDateInMonth,
  moveCalendarDisplayedMonth,
  moveCalendarSelectedDate,
  resetCalendarViewToToday,
  selectCalendarDate,
} from './calendarEngine';
import { HabitTask } from '../types/elucchi';

const tasks: HabitTask[] = [
  { id: 'daily', title: 'Daily', difficulty: 'easy', schedule: { type: 'recurring', daysOfWeek: [0, 1, 2, 3, 4, 5, 6] }, createdAt: '2026-01-01T12:00:00.000Z' },
  { id: 'monday', title: 'Monday', difficulty: 'medium', schedule: { type: 'recurring', daysOfWeek: [1] }, createdAt: '2026-01-01T12:00:00.000Z' },
  { id: 'once', title: 'One time', difficulty: 'hard', schedule: { type: 'one-time', date: '2026-01-05' }, createdAt: '2026-01-01T12:00:00.000Z' },
];

describe('calendarEngine', () => {
  it('keeps today and the selected date distinct and selects the clicked date', () => {
    const initial = createCalendarViewState('2026-03-18');
    expect(initial).toEqual({ selectedDate: '2026-03-18', displayedMonth: '2026-03-01' });

    const selected = selectCalendarDate('2026-02-09');
    expect(selected).toEqual({ selectedDate: '2026-02-09', displayedMonth: '2026-02-01' });
    expect(initial.selectedDate).toBe('2026-03-18');
  });

  it('moves selected-day navigation across month, year, and leap-day boundaries', () => {
    const yearEnd = createCalendarViewState('2026-12-31');
    const newYear = moveCalendarSelectedDate(yearEnd, 1);
    expect(newYear).toEqual({ selectedDate: '2027-01-01', displayedMonth: '2027-01-01' });
    expect(moveCalendarSelectedDate(newYear, -1)).toEqual(yearEnd);

    const leapDay = moveCalendarSelectedDate(createCalendarViewState('2024-02-28'), 1);
    expect(leapDay.selectedDate).toBe('2024-02-29');
    expect(moveCalendarSelectedDate(leapDay, 1).selectedDate).toBe('2024-03-01');
  });

  it('browses months without changing the selected day, including December to January', () => {
    const selected = createCalendarViewState('2026-12-15');
    const January = moveCalendarDisplayedMonth(selected, 1);
    expect(January).toEqual({ selectedDate: '2026-12-15', displayedMonth: '2027-01-01' });
    expect(moveCalendarDisplayedMonth(January, -1)).toEqual(selected);
  });

  it('selects future dates and Today resets both the selected day and displayed month', () => {
    const future = selectCalendarDate('2026-05-22');
    expect(future).toEqual({ selectedDate: '2026-05-22', displayedMonth: '2026-05-01' });
    expect(resetCalendarViewToToday('2026-03-18')).toEqual({
      selectedDate: '2026-03-18',
      displayedMonth: '2026-03-01',
    });
    // A newly mounted Calendar, such as after refresh, starts on the actual current local date.
    expect(createCalendarViewState('2026-03-19').selectedDate).toBe('2026-03-19');
  });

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
