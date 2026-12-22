import { describe, expect, it } from 'vitest';
import { createEmptyAvatarProgress, getCompletionKey } from './habitEngine';
import { ACHIEVEMENTS, getAchievementProgress, getActiveHabitCount, getAverageDailyCompletions, getDayStats, getMonthlyStats, getOverallCompletionPercent, getOverviewStats, getWeeklyStats, unlockEarnedAchievements } from './statsEngine';
import { HabitTask, TaskScheduleVersion } from '../types/elucchi';

const dailyTask: HabitTask = {
  id: 'daily', title: 'Daily walk', difficulty: 'easy',
  schedule: { type: 'recurring', daysOfWeek: [0, 1, 2, 3, 4, 5, 6] },
  createdAt: '2026-01-05T12:00:00.000Z',
};

function addRecord(progress: ReturnType<typeof createEmptyAvatarProgress>, taskId: string, date: string, points: number) {
  const key = getCompletionKey(progress.avatarId, date, taskId);
  progress.completionRecords[key] = {
    key, taskId, avatarId: progress.avatarId, date,
    completedAt: `${date}T12:00:00.000Z`, basePoints: points,
    streakMultiplier: 1, awardedPoints: points,
  };
}

describe('statsEngine', () => {
  it('uses saved records for daily completion and points, including removed-task history', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    addRecord(progress, 'daily', '2026-01-05', 10);
    addRecord(progress, 'deleted-task', '2026-01-05', 13);
    const stats = getDayStats([dailyTask], progress, '2026-01-05');
    expect(stats).toMatchObject({ completedCount: 2, scheduledCount: 2, pointsEarned: 23, completionPercent: 100, hasScheduledTasks: true });
  });

  it('handles a day with no scheduled tasks without dividing by zero', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    const stats = getDayStats([], progress, '2026-01-06');
    expect(stats).toMatchObject({ completedCount: 0, scheduledCount: 0, pointsEarned: 0, completionPercent: 0, hasScheduledTasks: false });
  });

  it('aggregates weekly and monthly totals from each date, without leaking other months', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    addRecord(progress, 'daily', '2026-01-05', 10);
    addRecord(progress, 'daily', '2026-01-06', 12);
    addRecord(progress, 'daily', '2025-12-31', 30);
    const week = getWeeklyStats([dailyTask], progress, '2026-01-07');
    expect(week.map((day) => day.date)).toEqual([
      '2026-01-04', '2026-01-05', '2026-01-06', '2026-01-07', '2026-01-08', '2026-01-09', '2026-01-10',
    ]);
    expect(week.reduce((sum, day) => sum + day.pointsEarned, 0)).toBe(22);
    const month = getMonthlyStats([dailyTask], progress, new Date(2026, 0, 12));
    expect(month.completedCount).toBe(2);
    expect(month.pointsEarned).toBe(22);
    expect(month.scheduledCount).toBe(27);
    expect(month.completionPercent).toBe(7);
    expect(month.days).toHaveLength(31);
  });

  it('calculates lifetime completion from schedule dates and persisted completed records', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    addRecord(progress, 'daily', '2026-01-05', 10);
    addRecord(progress, 'daily', '2026-01-06', 10);
    expect(getOverallCompletionPercent([dailyTask], progress, '2026-01-07')).toBe(67);
    expect(getOverallCompletionPercent([], progress, '2026-01-07')).toBe(100);
  });

  it('unlocks achievement milestones once and preserves them after progress changes', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    addRecord(progress, 'a', '2026-01-01', 1);
    progress.bestStreak = 7;
    const unlocked = unlockEarnedAchievements(progress, '2026-01-11');
    expect(unlocked.unlockedAchievementIds).toContain('first-quest');
    expect(unlocked.unlockedAchievementIds).toContain('seven-day-streak');
    const preserved = unlockEarnedAchievements({ ...unlocked, bestStreak: 0, completionRecords: {} });
    expect(preserved.unlockedAchievementIds).toEqual(unlocked.unlockedAchievementIds);
  });

  it('calculates daily rate and points from scheduled occurrences and ignores dates after today', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    addRecord(progress, 'daily', '2026-01-05', 11);
    const daily = getDayStats([dailyTask], progress, '2026-01-05', undefined, '2026-01-05');
    expect(daily).toMatchObject({ completedCount: 1, scheduledCount: 1, completionPercent: 100, pointsEarned: 11 });
    expect(getDayStats([dailyTask], progress, '2026-01-06', undefined, '2026-01-05')).toMatchObject({
      completedCount: 0, scheduledCount: 0, completionPercent: 0, pointsEarned: 0, hasScheduledTasks: false,
    });
  });

  it('calculates weekly rate and points only through the as-of date', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    addRecord(progress, 'daily', '2026-01-05', 10);
    addRecord(progress, 'daily', '2026-01-06', 12);
    const week = getWeeklyStats([dailyTask], progress, '2026-01-07', undefined, '2026-01-06');
    expect(week.reduce((sum, day) => sum + day.completedCount, 0)).toBe(2);
    expect(week.reduce((sum, day) => sum + day.scheduledCount, 0)).toBe(2);
    expect(week.reduce((sum, day) => sum + day.pointsEarned, 0)).toBe(22);
    expect(week.find((day) => day.date === '2026-01-07')).toMatchObject({ scheduledCount: 0, completionPercent: 0, pointsEarned: 0 });
  });

  it('calculates monthly completion and marks future days as empty', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    addRecord(progress, 'daily', '2024-02-28', 10);
    const sinceJan = { ...dailyTask, createdAt: '2024-01-05T12:00:00.000Z' };
    const month = getMonthlyStats([sinceJan], progress, new Date(2024, 1, 15, 12), undefined, '2024-02-28');
    expect(month).toMatchObject({ completedCount: 1, scheduledCount: 28, pointsEarned: 10, completionPercent: 4 });
    expect(month.days).toHaveLength(29);
    expect(month.days.find((day) => day.date === '2024-02-29')).toMatchObject({ scheduledCount: 0, completedCount: 0, pointsEarned: 0 });
  });

  it('counts edited and deleted definitions from their effective schedule ranges', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    const previous: TaskScheduleVersion = {
      task: { ...dailyTask, title: 'Old daily walk' }, startsOn: '2026-01-01', endsOn: '2026-01-05',
    };
    const revised: TaskScheduleVersion = {
      task: { ...dailyTask, title: 'Monday walk', schedule: { type: 'recurring', daysOfWeek: [1] } },
      startsOn: '2026-01-06', endsOn: null,
    };
    const history = [previous, revised];
    expect(getDayStats([dailyTask], progress, '2026-01-05', history).scheduledCount).toBe(1);
    expect(getDayStats([dailyTask], progress, '2026-01-06', history).scheduledCount).toBe(0);
    expect(getDayStats([dailyTask], progress, '2026-01-12', history).scheduledCount).toBe(1);

    const deletedHistory = [{ ...previous, endsOn: '2026-01-05' }];
    expect(getDayStats([], progress, '2026-01-05', deletedHistory).scheduledCount).toBe(1);
    expect(getDayStats([], progress, '2026-01-06', deletedHistory).scheduledCount).toBe(0);
  });

  it('counts one-time occurrences only when their dated version is active', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    const oneTime: HabitTask = {
      id: 'visit', title: 'Appointment', difficulty: 'easy', schedule: { type: 'one-time', date: '2026-01-08' },
      createdAt: '2026-01-01T12:00:00.000Z',
    };
    const version: TaskScheduleVersion = { task: oneTime, startsOn: '2026-01-05', endsOn: '2026-01-10' };
    expect(getDayStats([oneTime], progress, '2026-01-07', [version]).scheduledCount).toBe(0);
    expect(getDayStats([oneTime], progress, '2026-01-08', [version]).scheduledCount).toBe(1);
    expect(getDayStats([oneTime], progress, '2026-01-11', [version]).scheduledCount).toBe(0);
  });

  it('calculates overview metrics from persisted progress without mixing earned and spendable points', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    progress.activeDates = ['2026-01-01', '2026-01-02', '2026-01-03'];
    progress.bestStreak = 2;
    progress.totalPointsEarned = 125;
    progress.pointsSpent = 90;
    progress.pointsBalance = 35;
    addRecord(progress, 'daily', '2026-01-02', 10);
    addRecord(progress, 'daily', '2026-01-03', 10);
    const tasks: HabitTask[] = [
      dailyTask,
      { ...dailyTask, id: 'future', startsOn: '2026-01-05' },
      { ...dailyTask, id: 'archived', archived: true },
      { ...dailyTask, id: 'past-once', schedule: { type: 'one-time', date: '2025-12-31' } },
    ];
    expect(getActiveHabitCount(tasks, '2026-01-03')).toBe(2);
    expect(getOverviewStats(tasks, progress, '2026-01-03')).toMatchObject({
      totalCompletedTasks: 2, currentStreak: 3, bestStreak: 3,
      totalPointsEarned: 125, totalPointsSpent: 90, currentPointBalance: 35, activeHabits: 2,
    });
  });

  it('tracks point and weekly achievement progress and never duplicates unlocked milestones', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    progress.totalPointsEarned = 250;
    progress.activeDates = ['2026-01-05', '2026-01-06', '2026-01-08', '2026-01-10', '2026-01-11'];
    expect(getAchievementProgress(progress, ACHIEVEMENTS.find((entry) => entry.id === 'earned-250-points')!)).toBe(250);
    expect(getAchievementProgress(progress, ACHIEVEMENTS.find((entry) => entry.id === 'five-active-days')!)).toBe(5);
    const unlocked = unlockEarnedAchievements(progress);
    expect(unlocked.unlockedAchievementIds).toContain('earned-250-points');
    expect(unlocked.unlockedAchievementIds).toContain('five-active-days');
    expect(unlockEarnedAchievements(unlocked, '2026-01-11').unlockedAchievementIds).toEqual(unlocked.unlockedAchievementIds);
  });

  it('does not count future completions or activity towards achievements', () => {
    const progress = createEmptyAvatarProgress('fox-ranger');
    addRecord(progress, 'future-task', '2026-01-12', 300);
    progress.activeDates = ['2026-01-12', '2026-01-13', '2026-01-14', '2026-01-15', '2026-01-16'];
    expect(getAchievementProgress(progress, ACHIEVEMENTS.find((entry) => entry.id === 'first-quest')!, '2026-01-11')).toBe(0);
    expect(getAchievementProgress(progress, ACHIEVEMENTS.find((entry) => entry.id === 'earned-250-points')!, '2026-01-11')).toBe(0);
    expect(getAchievementProgress(progress, ACHIEVEMENTS.find((entry) => entry.id === 'five-active-days')!, '2026-01-11')).toBe(0);
    expect(unlockEarnedAchievements(progress, '2026-01-11').unlockedAchievementIds).not.toContain('first-quest');
  });

  it('computes missedCount and averageDailyCompletions accurately and handles zero activity', () => {
    const emptyProgress = createEmptyAvatarProgress('fox-ranger');
    expect(getAverageDailyCompletions([dailyTask], emptyProgress, '2026-01-07')).toBe(0);
    expect(getOverviewStats([dailyTask], emptyProgress, '2026-01-07').averageDailyCompletions).toBe(0);

    const progress = createEmptyAvatarProgress('fox-ranger');
    addRecord(progress, 'daily', '2026-01-05', 10);
    addRecord(progress, 'daily', '2026-01-06', 10);
    // Days Jan 5, Jan 6, Jan 7 = 3 days; 2 completions => 2/3 = 0.7
    expect(getAverageDailyCompletions([dailyTask], progress, '2026-01-07')).toBe(0.7);
    expect(getDayStats([dailyTask], progress, '2026-01-07', undefined, '2026-01-07').missedCount).toBe(1);
    const month = getMonthlyStats([dailyTask], progress, new Date(2026, 0, 12), undefined, '2026-01-07');
    expect(month.missedCount).toBe(1);
    expect(month.scheduledCount).toBe(3);
  });
});
