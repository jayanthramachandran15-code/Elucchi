import {
  AvatarProgress,
  EconomyConfig,
  ElucchiAppState,
  HabitTask,
  PointTransaction,
  StreakTier,
  TaskCompletionRecord,
} from '../types/elucchi';

/** Formats a Date object as YYYY-MM-DD in the user's local timezone. */
export function formatLocalDate(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Parses YYYY-MM-DD into a local Date set to noon to avoid DST edge shifts. */
export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

/** Shifts a YYYY-MM-DD date string by delta days in local calendar time. */
export function addDays(dateStr: string, delta: number): string {
  const dt = parseLocalDate(dateStr);
  dt.setDate(dt.getDate() + delta);
  return formatLocalDate(dt);
}

export function getCompletionKey(avatarId: string, dateStr: string, taskId: string): string {
  return `${avatarId}:${dateStr}:${taskId}`;
}

export function isTaskScheduledForDate(task: HabitTask, dateStr: string): boolean {
  if (task.archived) return false;
  if (task.schedule.type === 'one-time') {
    return task.schedule.date === dateStr;
  }
  const weekday = parseLocalDate(dateStr).getDay();
  return task.schedule.daysOfWeek.includes(weekday);
}

export function getTasksForDate(tasks: HabitTask[], dateStr: string): HabitTask[] {
  return tasks.filter((task) => isTaskScheduledForDate(task, dateStr));
}

export function getBaseTaskPoints(task: HabitTask, config: EconomyConfig): number {
  return task.customPoints ?? config.difficultyPoints[task.difficulty];
}

export function getStreakTier(streakDays: number, config: EconomyConfig): StreakTier {
  if (streakDays <= 0) {
    return config.streakTiers[0];
  }
  const matched = config.streakTiers.find(
    (tier) =>
      streakDays >= tier.minDays && (tier.maxDays === null || streakDays <= tier.maxDays),
  );
  return matched ?? config.streakTiers[config.streakTiers.length - 1];
}

export function getStreakMultiplier(streakDays: number, config: EconomyConfig): number {
  if (streakDays <= 0) return 1.0;
  return getStreakTier(streakDays, config).multiplier;
}

/**
 * Computes consecutive active days ending at `todayStr` (if today is active)
 * or `yesterdayStr` (if today is still in progress). If neither today nor
 * yesterday is active, the streak resets to 0.
 */
export function computeCurrentStreak(activeDates: string[], todayStr: string): number {
  const activeSet = new Set(activeDates);
  const yesterdayStr = addDays(todayStr, -1);

  let cursor: string | null = null;
  if (activeSet.has(todayStr)) {
    cursor = todayStr;
  } else if (activeSet.has(yesterdayStr)) {
    cursor = yesterdayStr;
  } else {
    return 0;
  }

  let streak = 0;
  while (cursor && activeSet.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

/**
 * Computes the effective streak multiplier that will apply when a task is
 * completed on `dateStr`.
 */
export function getEffectiveRewardPreview(
  progress: AvatarProgress,
  task: HabitTask,
  dateStr: string,
  config: EconomyConfig,
): { basePoints: number; multiplier: number; totalPoints: number; bonusPoints: number } {
  const basePoints = getBaseTaskPoints(task, config);
  const key = getCompletionKey(progress.avatarId, dateStr, task.id);
  const existingRecord = progress.completionRecords[key];

  if (existingRecord) {
    return {
      basePoints: existingRecord.basePoints,
      multiplier: existingRecord.streakMultiplier,
      totalPoints: existingRecord.awardedPoints,
      bonusPoints: Math.max(0, existingRecord.awardedPoints - existingRecord.basePoints),
    };
  }

  const activeSet = new Set(progress.activeDates);
  const streakIfCompleted = activeSet.has(dateStr)
    ? Math.max(1, computeCurrentStreak(progress.activeDates, dateStr))
    : computeCurrentStreak([...progress.activeDates, dateStr], dateStr);

  const multiplier = getStreakMultiplier(streakIfCompleted, config);
  const totalPoints = Math.round(basePoints * multiplier);

  return {
    basePoints,
    multiplier,
    totalPoints,
    bonusPoints: Math.max(0, totalPoints - basePoints),
  };
}

export function createEmptyAvatarProgress(avatarId: string): AvatarProgress {
  return {
    avatarId,
    levelPlaceholder: 1,
    pointsBalance: 0,
    totalPointsEarned: 0,
    pointsSpent: 0,
    currentStreak: 0,
    bestStreak: 0,
    activeDates: [],
    completionRecords: {},
    transactions: [],
    purchasedItemIds: [],
  };
}

function countCompletionsOnDate(progress: AvatarProgress, dateStr: string): number {
  return Object.values(progress.completionRecords).filter((rec) => rec.date === dateStr).length;
}

/**
 * Re-evaluates all avatars' currentStreak when the calendar day changes,
 * strictly preserving pointsBalance, totalPointsEarned, and bestStreak.
 */
export function reconcileStateForDate(
  state: ElucchiAppState,
  todayStr: string,
): ElucchiAppState {
  const nextProgressMap: Record<string, AvatarProgress> = {};
  for (const [avatarId, progress] of Object.entries(state.avatarProgressMap)) {
    const currentStreak = computeCurrentStreak(progress.activeDates, todayStr);
    nextProgressMap[avatarId] = {
      ...progress,
      currentStreak,
      bestStreak: Math.max(progress.bestStreak, currentStreak),
    };
  }

  return {
    ...state,
    avatarProgressMap: nextProgressMap,
    lastEvaluatedDate: todayStr,
  };
}

export interface ToggleTaskResult {
  nextState: ElucchiAppState;
  action: 'completed' | 'reversed';
  pointsDelta: number;
}

/**
 * Completes or reverses a task for the currently selected avatar on `dateStr`.
 * Guarantees no duplicate rewards and exact point reversal on uncheck.
 */
export function toggleTaskCompletion(
  state: ElucchiAppState,
  taskId: string,
  dateStr: string,
  now: Date = new Date(),
): ToggleTaskResult | null {
  const task = state.tasks.find((t) => t.id === taskId);
  if (!task) return null;

  const avatarId = state.selectedAvatarId;
  const currentProgress =
    state.avatarProgressMap[avatarId] ?? createEmptyAvatarProgress(avatarId);

  const key = getCompletionKey(avatarId, dateStr, taskId);
  const existingRecord = currentProgress.completionRecords[key];

  if (existingRecord) {
    // Reverse exact previously awarded points
    const nextRecords = { ...currentProgress.completionRecords };
    delete nextRecords[key];

    const tempProgress: AvatarProgress = {
      ...currentProgress,
      completionRecords: nextRecords,
    };

    const remainingTodayCount = countCompletionsOnDate(tempProgress, dateStr);
    const nextActiveDates =
      remainingTodayCount >= state.config.dailyActiveTaskThreshold
        ? currentProgress.activeDates
        : currentProgress.activeDates.filter((d) => d !== dateStr);

    const nextStreak = computeCurrentStreak(nextActiveDates, dateStr);
    const reversalTx: PointTransaction = {
      id: `tx-rev-${now.getTime()}-${taskId}`,
      avatarId,
      type: 'task_reversal',
      amount: -existingRecord.awardedPoints,
      description: `Unchecked "${task.title}"`,
      relatedId: key,
      timestamp: now.toISOString(),
    };

    const nextProgress: AvatarProgress = {
      ...tempProgress,
      activeDates: nextActiveDates,
      currentStreak: nextStreak,
      pointsBalance: Math.max(0, currentProgress.pointsBalance - existingRecord.awardedPoints),
      totalPointsEarned: Math.max(
        0,
        currentProgress.totalPointsEarned - existingRecord.awardedPoints,
      ),
      transactions: [reversalTx, ...currentProgress.transactions].slice(0, 100),
    };

    return {
      action: 'reversed',
      pointsDelta: -existingRecord.awardedPoints,
      nextState: {
        ...state,
        avatarProgressMap: {
          ...state.avatarProgressMap,
          [avatarId]: nextProgress,
        },
      },
    };
  }

  // Complete task (guaranteed unique by `key`)
  const basePoints = getBaseTaskPoints(task, state.config);
  const existingTodayCount = countCompletionsOnDate(currentProgress, dateStr);
  const meetsThreshold = existingTodayCount + 1 >= state.config.dailyActiveTaskThreshold;

  const nextActiveDates =
    meetsThreshold && !currentProgress.activeDates.includes(dateStr)
      ? [...currentProgress.activeDates, dateStr].sort()
      : currentProgress.activeDates;

  const nextStreak = computeCurrentStreak(nextActiveDates, dateStr);
  const multiplier = getStreakMultiplier(nextStreak, state.config);
  const awardedPoints = Math.round(basePoints * multiplier);

  const newRecord: TaskCompletionRecord = {
    key,
    taskId,
    avatarId,
    date: dateStr,
    completedAt: now.toISOString(),
    basePoints,
    streakMultiplier: multiplier,
    awardedPoints,
  };

  const rewardTx: PointTransaction = {
    id: `tx-rew-${now.getTime()}-${taskId}`,
    avatarId,
    type: 'task_reward',
    amount: awardedPoints,
    description: `Completed "${task.title}"`,
    relatedId: key,
    timestamp: now.toISOString(),
  };

  const nextProgress: AvatarProgress = {
    ...currentProgress,
    activeDates: nextActiveDates,
    currentStreak: nextStreak,
    bestStreak: Math.max(currentProgress.bestStreak, nextStreak),
    pointsBalance: currentProgress.pointsBalance + awardedPoints,
    totalPointsEarned: currentProgress.totalPointsEarned + awardedPoints,
    completionRecords: {
      ...currentProgress.completionRecords,
      [key]: newRecord,
    },
    transactions: [rewardTx, ...currentProgress.transactions].slice(0, 100),
  };

  return {
    action: 'completed',
    pointsDelta: awardedPoints,
    nextState: {
      ...state,
      avatarProgressMap: {
        ...state.avatarProgressMap,
        [avatarId]: nextProgress,
      },
    },
  };
}
