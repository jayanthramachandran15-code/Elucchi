import { AvatarProgress, ElucchiAppState, HabitTask, TaskCompletionRecord, TaskScheduleVersion } from '../types/elucchi';
import { addDays, computeBestStreak, computeCurrentStreak, formatLocalDate, getTasksForDate, isTaskScheduledForDate, parseLocalDate } from './habitEngine';

export const ACHIEVEMENTS = [
  { id: 'first-quest', title: 'First Quest', description: 'Complete your first task.', target: 1, kind: 'tasks' as const },
  { id: 'seven-day-streak', title: 'Steady Steps', description: 'Reach a 7-day best streak.', target: 7, kind: 'streak' as const },
  { id: 'thirty-quests', title: 'Quest Keeper', description: 'Complete 30 tasks.', target: 30, kind: 'tasks' as const },
  { id: 'thirty-day-streak', title: 'Woodland Rhythm', description: 'Reach a 30-day best streak.', target: 30, kind: 'streak' as const },
  { id: 'earned-250-points', title: 'Golden Acorn', description: 'Earn 250 net quest points.', target: 250, kind: 'points' as const },
  { id: 'five-active-days', title: 'A Week of Small Steps', description: 'Complete quests on 5 days in any 7-day span.', target: 5, kind: 'weekly' as const },
] as const;

type AchievementDefinition = typeof ACHIEVEMENTS[number];

export function getBestWeeklyActivity(activeDates: string[], asOfDate = formatLocalDate()): number {
  const dates = [...new Set(activeDates.filter((date) => date <= asOfDate))].sort();
  let best = 0;
  for (const start of dates) {
    const end = addDays(start, 6);
    const count = dates.filter((date) => date >= start && date <= end).length;
    best = Math.max(best, count);
  }
  return best;
}

export function getAchievementProgress(progress: AvatarProgress, achievement: AchievementDefinition, asOfDate = formatLocalDate()): number {
  switch (achievement.kind) {
    case 'tasks':
      return new Set(Object.values(progress.completionRecords).filter((record) => record.date <= asOfDate)
        .map((record) => `${record.taskId}:${record.date}`)).size;
    case 'streak':
      return progress.bestStreak;
    case 'points':
      return progress.totalPointsEarned;
    case 'weekly':
      return getBestWeeklyActivity(progress.activeDates, asOfDate);
  }
}

export function unlockEarnedAchievements(progress: AvatarProgress, asOfDate = formatLocalDate()): AvatarProgress {
  const earnedIds = ACHIEVEMENTS.filter((achievement) =>
    getAchievementProgress(progress, achievement, asOfDate) >= achievement.target,
  ).map((achievement) => achievement.id);
  const unlocked = new Set(progress.unlockedAchievementIds ?? []);
  let changed = false;
  for (const id of earnedIds) {
    if (!unlocked.has(id)) {
      unlocked.add(id);
      changed = true;
    }
  }
  if (!changed && progress.unlockedAchievementIds) return progress;
  return { ...progress, unlockedAchievementIds: [...unlocked] };
}

export function unlockStateAchievements(state: ElucchiAppState, asOfDate = formatLocalDate()): ElucchiAppState {
  let nextMap = state.avatarProgressMap;
  for (const [avatarId, progress] of Object.entries(state.avatarProgressMap)) {
    const nextProgress = unlockEarnedAchievements(progress, asOfDate);
    if (nextProgress !== progress) {
      if (nextMap === state.avatarProgressMap) nextMap = { ...state.avatarProgressMap };
      nextMap[avatarId] = nextProgress;
    }
  }
  return nextMap === state.avatarProgressMap ? state : { ...state, avatarProgressMap: nextMap };
}

export interface PeriodStats {
  completedCount: number;
  scheduledCount: number;
  missedCount: number;
  pointsEarned: number;
  completionPercent: number;
  hasScheduledTasks: boolean;
}

export interface OverviewStats {
  totalCompletedTasks: number;
  overallCompletionPercent: number;
  averageDailyCompletions: number;
  currentStreak: number;
  bestStreak: number;
  totalPointsEarned: number;
  totalPointsSpent: number;
  currentPointBalance: number;
  activeHabits: number;
}

function getDateRecords(progress: AvatarProgress, dateStr: string): TaskCompletionRecord[] {
  return Object.values(progress.completionRecords).filter((record) => record.date === dateStr);
}

function getTaskFirstDate(task: HabitTask): string {
  const date = new Date(task.createdAt);
  return Number.isNaN(date.getTime())
    ? task.schedule.type === 'one-time' ? task.schedule.date : '0001-01-01'
    : formatLocalDate(date);
}

function getScheduleVersions(tasks: HabitTask[], history?: TaskScheduleVersion[]): TaskScheduleVersion[] {
  if (history) return history;
  return tasks.map((task) => ({
    task: { id: task.id, title: task.title, description: task.description, difficulty: task.difficulty,
      grade: task.grade, estimatedDurationMinutes: task.estimatedDurationMinutes,
      customPoints: task.customPoints, schedule: task.schedule, createdAt: task.createdAt, archived: task.archived },
    startsOn: getTaskFirstDate(task), endsOn: null,
  }));
}

export function getScheduledTasksForStatsDate(tasks: HabitTask[], dateStr: string, history?: TaskScheduleVersion[]): HabitTask[] {
  const found = new Map<string, HabitTask>();
  for (const version of getScheduleVersions(tasks, history)) {
    if (version.startsOn <= dateStr && (version.endsOn === null || version.endsOn >= dateStr) &&
      isTaskScheduledForDate(version.task as HabitTask, dateStr)) found.set(version.task.id, version.task as HabitTask);
  }
  if (!history) {
    for (const task of getTasksForDate(tasks, dateStr)) {
      if (getTaskFirstDate(task) <= dateStr) found.set(task.id, task);
    }
  }
  return [...found.values()];
}

/**
 * Counts current scheduled tasks plus recorded completions for removed/edited tasks.
 * Completion and points always come from saved records; deleted task occurrences remain visible.
 */
export function getDayStats(
  tasks: HabitTask[], progress: AvatarProgress, dateStr: string,
  history?: TaskScheduleVersion[], asOfDate = formatLocalDate(),
): PeriodStats {
  if (dateStr > asOfDate) {
    return { completedCount: 0, scheduledCount: 0, missedCount: 0, pointsEarned: 0, completionPercent: 0, hasScheduledTasks: false };
  }
  const completedByTask = new Map(getDateRecords(progress, dateStr).map((record) => [record.taskId, record]));
  const completedRecords = [...completedByTask.values()];
  const knownTaskIds = new Set(getScheduledTasksForStatsDate(tasks, dateStr, history).map((task) => task.id));
  for (const record of completedRecords) knownTaskIds.add(record.taskId);
  const scheduledCount = knownTaskIds.size;
  const completedCount = completedRecords.length;
  const missedCount = Math.max(0, scheduledCount - completedCount);
  const pointsEarned = completedRecords.reduce((sum, record) => sum + record.awardedPoints, 0);
  return {
    completedCount,
    scheduledCount,
    missedCount,
    pointsEarned,
    completionPercent: scheduledCount ? Math.round(completedCount / scheduledCount * 100) : 0,
    hasScheduledTasks: scheduledCount > 0,
  };
}

export interface DatedPeriodStats extends PeriodStats {
  date: string;
  weekday: string;
}

export function getWeeklyStats(
  tasks: HabitTask[], progress: AvatarProgress, selectedDate: string,
  history?: TaskScheduleVersion[], asOfDate = formatLocalDate(),
): DatedPeriodStats[] {
  const selected = parseLocalDate(selectedDate);
  const sunday = addDays(selectedDate, -selected.getDay());
  return Array.from({ length: 7 }, (_, index) => {
    const date = addDays(sunday, index);
    return {
      date,
      weekday: parseLocalDate(date).toLocaleDateString(undefined, { weekday: 'short' }),
      ...getDayStats(tasks, progress, date, history, asOfDate),
    };
  });
}

function countTaskOccurrences(task: HabitTask, fromDate: string, toDate: string): number {
  const start = parseLocalDate(fromDate);
  const end = parseLocalDate(toDate);
  if (start > end) return 0;
  if (task.schedule.type === 'one-time') {
    return task.schedule.date >= fromDate && task.schedule.date <= toDate && !task.archived ? 1 : 0;
  }
  if (task.archived || task.schedule.daysOfWeek.length === 0) return 0;
  const totalDays = Math.floor((Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) - Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) / 86_400_000) + 1;
  const fullWeeks = Math.floor(totalDays / 7);
  let occurrences = fullWeeks * new Set(task.schedule.daysOfWeek).size;
  const remainderStart = new Date(start);
  remainderStart.setDate(start.getDate() + fullWeeks * 7);
  for (let index = 0; index < totalDays % 7; index += 1) {
    const date = new Date(remainderStart);
    date.setDate(remainderStart.getDate() + index);
    if (task.schedule.daysOfWeek.includes(date.getDay())) occurrences += 1;
  }
  return occurrences;
}

export function getOverallCompletionPercent(tasks: HabitTask[], progress: AvatarProgress, today: string, history?: TaskScheduleVersion[]): number {
  const versions = getScheduleVersions(tasks, history);
  const scheduledOccurrences = versions.reduce((sum, version) => {
    if (version.startsOn > today) return sum;
    const to = version.endsOn && version.endsOn < today ? version.endsOn : today;
    return sum + countTaskOccurrences(version.task as HabitTask, version.startsOn, to);
  }, 0);
  const completedRecords = [...new Map(Object.values(progress.completionRecords)
    .filter((record) => record.date <= today)
    .map((record) => [`${record.taskId}:${record.date}`, record])).values()];
  const unmodeledCompletedOccurrences = new Set(completedRecords.filter((record) =>
    !versions.some((version) => version.task.id === record.taskId && version.startsOn <= record.date &&
      (version.endsOn === null || version.endsOn >= record.date) &&
      isTaskScheduledForDate(version.task as HabitTask, record.date)),
  ).map((record) => `${record.taskId}:${record.date}`)).size;
  const denominator = scheduledOccurrences + unmodeledCompletedOccurrences;
  return denominator ? Math.round(completedRecords.length / denominator * 100) : 0;
}

export function getActiveHabitCount(tasks: HabitTask[], today: string): number {
  return tasks.filter((task) => {
    if (task.archived) return false;
    if (task.schedule.type === 'one-time') return task.schedule.date >= today;
    return task.schedule.daysOfWeek.some((day) => Number.isInteger(day) && day >= 0 && day <= 6);
  }).length;
}

export function getAverageDailyCompletions(
  tasks: HabitTask[],
  progress: AvatarProgress,
  today: string,
  history?: TaskScheduleVersion[],
): number {
  const completedRecords = Object.values(progress.completionRecords).filter((record) => record.date <= today);
  const uniqueCompleted = new Set(completedRecords.map((record) => `${record.taskId}:${record.date}`)).size;
  if (uniqueCompleted === 0) return 0;

  const candidateDates: string[] = [];
  for (const version of getScheduleVersions(tasks, history)) {
    if (version.startsOn <= today && version.startsOn > '0001-01-01') {
      candidateDates.push(version.startsOn);
    }
  }
  for (const record of completedRecords) {
    candidateDates.push(record.date);
  }
  for (const date of progress.activeDates) {
    if (date <= today) candidateDates.push(date);
  }

  if (candidateDates.length === 0) return 0;
  candidateDates.sort();
  const earliest = parseLocalDate(candidateDates[0]);
  const end = parseLocalDate(today);
  const trackedDays = Math.max(
    1,
    Math.floor(
      (Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
        Date.UTC(earliest.getFullYear(), earliest.getMonth(), earliest.getDate())) /
        86_400_000,
    ) + 1,
  );
  return Math.round((uniqueCompleted / trackedDays) * 10) / 10;
}

export function getOverviewStats(tasks: HabitTask[], progress: AvatarProgress, today: string, history?: TaskScheduleVersion[]): OverviewStats {
  const completedCount = new Set(Object.values(progress.completionRecords)
    .filter((record) => record.date <= today)
    .map((record) => `${record.taskId}:${record.date}`)).size;
  return {
    totalCompletedTasks: completedCount,
    overallCompletionPercent: getOverallCompletionPercent(tasks, progress, today, history),
    averageDailyCompletions: getAverageDailyCompletions(tasks, progress, today, history),
    currentStreak: computeCurrentStreak(progress.activeDates, today),
    bestStreak: Math.max(progress.bestStreak, computeBestStreak(progress.activeDates)),
    totalPointsEarned: progress.totalPointsEarned,
    totalPointsSpent: progress.pointsSpent,
    currentPointBalance: progress.pointsBalance,
    activeHabits: getActiveHabitCount(tasks, today),
  };
}

export interface MonthlyStats extends PeriodStats {
  month: string;
  days: Array<{ date: string; completedCount: number; scheduledCount: number; missedCount: number; pointsEarned: number; completionPercent: number }>;
}

export function getMonthlyStats(tasks: HabitTask[], progress: AvatarProgress, monthDate: Date, history?: TaskScheduleVersion[], asOfDate = formatLocalDate()): MonthlyStats {
  const year = monthDate.getFullYear();
  const monthIndex = monthDate.getMonth();
  const lastDay = new Date(year, monthIndex + 1, 0, 12).getDate();
  const days = Array.from({ length: lastDay }, (_, index) => {
    const date = formatLocalDate(new Date(year, monthIndex, index + 1, 12));
    const stats = getDayStats(tasks, progress, date, history, asOfDate);
    return { date, completedCount: stats.completedCount, scheduledCount: stats.scheduledCount, missedCount: stats.missedCount, pointsEarned: stats.pointsEarned, completionPercent: stats.completionPercent };
  });
  const completedCount = days.reduce((sum, day) => sum + day.completedCount, 0);
  const scheduledCount = days.reduce((sum, day) => sum + day.scheduledCount, 0);
  const missedCount = days.reduce((sum, day) => sum + day.missedCount, 0);
  const pointsEarned = days.reduce((sum, day) => sum + day.pointsEarned, 0);
  return {
    month: `${year}-${String(monthIndex + 1).padStart(2, '0')}`,
    days,
    completedCount,
    scheduledCount,
    missedCount,
    pointsEarned,
    completionPercent: scheduledCount ? Math.round(completedCount / scheduledCount * 100) : 0,
    hasScheduledTasks: scheduledCount > 0,
  };
}

