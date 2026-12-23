import { createSampleState } from '../data/sampleData';
import { AVATAR_IDENTITIES } from '../data/avatars';
import { COTTAGE_LAYOUT_VERSION, migrateRoomPlacementsForCottage } from '../engine/roomEngine';
import { createEmptyAvatarProgress, formatLocalDate, getCompletionKey, reconcileStateForDate } from '../engine/habitEngine';
import { AvatarProgress, ElucchiAppState, HabitTask, PlacedFurnitureItem, PointTransaction, TaskCompletionRecord, TaskScheduleVersion } from '../types/elucchi';

const STORAGE_KEY = 'elucchi_app_state_v1';
const CORRUPT_BACKUP_KEY = `${STORAGE_KEY}_corrupt_backup`;

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTask(value: unknown): value is HabitTask {
  if (!isObject(value) || typeof value.id !== 'string' || typeof value.title !== 'string' || typeof value.createdAt !== 'string') return false;
  if (value.description !== undefined && typeof value.description !== 'string') return false;
  if (value.startsOn !== undefined && (typeof value.startsOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.startsOn))) return false;
  if (value.customPoints !== undefined && (!Number.isInteger(value.customPoints) || Number(value.customPoints) < 1)) return false;
  if (value.archived !== undefined && typeof value.archived !== 'boolean') return false;
  if (value.grade !== undefined && !['E', 'D', 'C', 'B', 'A', 'S'].includes(String(value.grade))) return false;
  if (value.estimatedDurationMinutes !== undefined &&
    (!Number.isInteger(value.estimatedDurationMinutes) || Number(value.estimatedDurationMinutes) < 1 || Number(value.estimatedDurationMinutes) > 1440)) return false;
  if (!['easy', 'medium', 'hard'].includes(String(value.difficulty))) return false;
  if (!isObject(value.schedule)) return false;
  if (value.schedule.type === 'one-time') return typeof value.schedule.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.schedule.date);
  return value.schedule.type === 'recurring' && Array.isArray(value.schedule.daysOfWeek) &&
    value.schedule.daysOfWeek.every((day) => Number.isInteger(day) && Number(day) >= 0 && Number(day) <= 6);
}

function isTaskScheduleVersion(value: unknown): value is TaskScheduleVersion {
  if (!isObject(value) || typeof value.startsOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.startsOn) ||
    !(value.endsOn === null || (typeof value.endsOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.endsOn))) ||
    !isTask(value.task)) return false;
  return value.endsOn === null || value.endsOn >= value.startsOn;
}

function taskStartDate(task: HabitTask): string {
  const created = new Date(task.createdAt);
  return Number.isNaN(created.getTime()) ? formatLocalDate() : formatLocalDate(created);
}

function isEconomyConfig(value: unknown): boolean {
  if (!isObject(value) || !isObject(value.difficultyPoints) || !Array.isArray(value.streakTiers) ||
    !Number.isInteger(value.dailyActiveTaskThreshold) || Number(value.dailyActiveTaskThreshold) < 1) return false;
  const points = value.difficultyPoints;
  if (!['easy', 'medium', 'hard'].every((key) => Number.isFinite(points[key]) && Number(points[key]) > 0)) return false;
  return value.streakTiers.length > 0 && value.streakTiers.every((tier) =>
    isObject(tier) && Number.isFinite(tier.minDays) && Number(tier.minDays) >= 1 &&
    (tier.maxDays === null || Number.isFinite(tier.maxDays)) &&
    Number.isFinite(tier.multiplier) && Number(tier.multiplier) > 0 && typeof tier.label === 'string',
  );
}

function isCompletionRecord(value: unknown): value is TaskCompletionRecord {
  return isObject(value) && typeof value.key === 'string' && typeof value.taskId === 'string' &&
    typeof value.avatarId === 'string' && typeof value.date === 'string' &&
    typeof value.completedAt === 'string' && Number.isFinite(value.basePoints) &&
    Number.isFinite(value.streakMultiplier) && Number.isFinite(value.awardedPoints) &&
    (value.grade === undefined || ['E', 'D', 'C', 'B', 'A', 'S'].includes(String(value.grade)));
}

function isTransaction(value: unknown): value is PointTransaction {
  return isObject(value) && typeof value.id === 'string' && typeof value.avatarId === 'string' &&
    ['task_reward', 'task_reversal', 'shop_purchase'].includes(String(value.type)) &&
    Number.isFinite(value.amount) && typeof value.description === 'string' &&
    typeof value.relatedId === 'string' && typeof value.timestamp === 'string';
}

function isPlacement(value: unknown): value is PlacedFurnitureItem {
  if (!isObject(value) || typeof value.instanceId !== 'string' || typeof value.itemId !== 'string' ||
    !['floor', 'rug', 'wall-left', 'wall-right'].includes(String(value.surface)) ||
    !Number.isInteger(value.col) || !Number.isInteger(value.row)) return false;
  const surface = value.surface;
  const col = Number(value.col);
  const row = Number(value.row);
  return surface === 'wall-left' || surface === 'wall-right'
    ? col >= 0 && col < 3 && row === 0
    : col >= 0 && col < 4 && row >= 0 && row < 4;
}

function normalizeProgress(avatarId: string, value: unknown): AvatarProgress {
  const empty = createEmptyAvatarProgress(avatarId);
  if (!isObject(value)) return empty;
  const records: Record<string, TaskCompletionRecord> = {};
  if (isObject(value.completionRecords)) {
    for (const [key, record] of Object.entries(value.completionRecords)) {
      if (isCompletionRecord(record) && record.avatarId === avatarId && record.key === key &&
        key === getCompletionKey(record.avatarId, record.date, record.taskId)) records[key] = record;
    }
  }
  const stringArray = (candidate: unknown): string[] =>
    Array.isArray(candidate) ? candidate.filter((item): item is string => typeof item === 'string') : [];
  const finiteNumber = (candidate: unknown, fallback = 0): number =>
    typeof candidate === 'number' && Number.isFinite(candidate) ? candidate : fallback;
  const transactions: PointTransaction[] = [];
  const transactionIds = new Set<string>();
  if (Array.isArray(value.transactions)) {
    for (const transaction of value.transactions.filter(isTransaction)) {
      let id = transaction.id;
      let suffix = 2;
      while (transactionIds.has(id)) {
        id = `${transaction.id}-restore-${suffix}`;
        suffix += 1;
      }
      transactionIds.add(id);
      transactions.push(id === transaction.id ? transaction : { ...transaction, id });
    }
  }
  const savedPlacements = Array.isArray(value.roomPlacements)
    ? value.roomPlacements.filter(isPlacement)
    : undefined;
  const storedLayoutVersion = Number.isInteger(value.roomLayoutVersion)
    ? Number(value.roomLayoutVersion)
    : 1;
  const roomPlacements = savedPlacements && storedLayoutVersion < COTTAGE_LAYOUT_VERSION
    ? migrateRoomPlacementsForCottage(savedPlacements)
    : savedPlacements;

  return {
    ...empty,
    levelPlaceholder: finiteNumber(value.levelPlaceholder, 1),
    pointsBalance: finiteNumber(value.pointsBalance),
    totalPointsEarned: finiteNumber(value.totalPointsEarned),
    pointsSpent: finiteNumber(value.pointsSpent),
    currentStreak: finiteNumber(value.currentStreak),
    bestStreak: finiteNumber(value.bestStreak),
    activeDates: stringArray(value.activeDates),
    completionRecords: records,
    transactions,
    purchasedItemIds: stringArray(value.purchasedItemIds),
    roomPlacements,
    roomLayoutVersion: COTTAGE_LAYOUT_VERSION,
    unlockedAchievementIds: stringArray(value.unlockedAchievementIds),
  };
}

function normalizeStoredState(value: unknown, now: Date): ElucchiAppState | null {
  if (!isObject(value) || value.version !== 1) return null;
  const defaults = createSampleState(now);
  const knownAvatarIds = new Set(AVATAR_IDENTITIES.map((avatar) => avatar.id));
  const hasValidSavedAvatar = typeof value.selectedAvatarId === 'string' && knownAvatarIds.has(value.selectedAvatarId);
  const selectedAvatarId: string = hasValidSavedAvatar
    ? String(value.selectedAvatarId)
    : defaults.selectedAvatarId;
  // Older saved states with a valid avatar were already in use, so preserve that
  // user's flow. A missing/unknown ID falls back safely and asks for a new choice.
  const avatarSelectionComplete = hasValidSavedAvatar
    ? (typeof value.avatarSelectionComplete === 'boolean' ? value.avatarSelectionComplete : true)
    : false;

  const avatarProgressMap: Record<string, AvatarProgress> = {};
  if (isObject(value.avatarProgressMap)) {
    for (const [avatarId, progress] of Object.entries(value.avatarProgressMap)) {
      if (knownAvatarIds.has(avatarId)) avatarProgressMap[avatarId] = normalizeProgress(avatarId, progress);
    }
  }
  if (!avatarProgressMap[selectedAvatarId]) {
    avatarProgressMap[selectedAvatarId] = createEmptyAvatarProgress(selectedAvatarId);
  }

  const profile = isObject(value.profile) ? value.profile : {};
  const profileName = typeof profile.name === 'string' ? profile.name : defaults.profile.name;
  const profileTitle = typeof profile.title === 'string' ? profile.title : defaults.profile.title;
  const profileTimezone = typeof profile.timezone === 'string' ? profile.timezone : defaults.profile.timezone;
  const economyConfig = isEconomyConfig(value.config) ? value.config : defaults.config;
  const lastEvaluatedDate = typeof value.lastEvaluatedDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value.lastEvaluatedDate)
    ? value.lastEvaluatedDate
    : formatLocalDate(now);
  const tasks = Array.isArray(value.tasks) ? value.tasks.filter(isTask) : [];
  const taskScheduleHistory = Array.isArray(value.taskScheduleHistory)
    ? value.taskScheduleHistory.filter(isTaskScheduleVersion)
    : tasks.map((task) => ({
        task: { id: task.id, title: task.title, description: task.description, difficulty: task.difficulty,
          grade: task.grade, estimatedDurationMinutes: task.estimatedDurationMinutes,
          customPoints: task.customPoints, schedule: task.schedule, createdAt: task.createdAt, archived: task.archived },
        startsOn: taskStartDate(task), endsOn: null,
      }));
  // Keep older states safe if a partially written history array omitted a currently active task.
  for (const task of tasks) {
    if (!taskScheduleHistory.some((version) => version.task.id === task.id && version.endsOn === null)) {
      taskScheduleHistory.push({
        task: { id: task.id, title: task.title, description: task.description, difficulty: task.difficulty,
          grade: task.grade, estimatedDurationMinutes: task.estimatedDurationMinutes,
          customPoints: task.customPoints, schedule: task.schedule, createdAt: task.createdAt, archived: task.archived },
        startsOn: taskStartDate(task), endsOn: null,
      });
    }
  }

  return {
    version: 1,
    profile: {
      name: profileName,
      title: profileTitle,
      timezone: profileTimezone,
      dailyReminderEnabled: typeof profile.dailyReminderEnabled === 'boolean' ? profile.dailyReminderEnabled : defaults.profile.dailyReminderEnabled,
      gentleAnimationsEnabled: typeof profile.gentleAnimationsEnabled === 'boolean' ? profile.gentleAnimationsEnabled : defaults.profile.gentleAnimationsEnabled,
    },
    selectedAvatarId,
    avatarSelectionComplete,
    tasks,
    taskScheduleHistory,
    avatarProgressMap,
    config: economyConfig as ElucchiAppState['config'],
    lastEvaluatedDate,
  };
}

function preserveCorruptData(raw: string): void {
  try {
    if (window.localStorage.getItem(CORRUPT_BACKUP_KEY) === null) {
      window.localStorage.setItem(CORRUPT_BACKUP_KEY, raw);
    }
  } catch {
    // Storage may be unavailable; loading the fallback remains safe.
  }
}

export function loadAppState(now: Date = new Date()): ElucchiAppState {
  const todayStr = formatLocalDate(now);
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = { ...createSampleState(now), avatarSelectionComplete: false };
      saveAppState(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    const normalized = normalizeStoredState(parsed, now);
    if (!normalized) {
      preserveCorruptData(raw);
      const fallback = { ...createSampleState(now), avatarSelectionComplete: false };
      saveAppState(fallback);
      return fallback;
    }
    const restored = reconcileStateForDate(normalized, todayStr);
    saveAppState(restored);
    return restored;
  } catch {
    if (raw !== null) preserveCorruptData(raw);
    const fallback = { ...createSampleState(now), avatarSelectionComplete: false };
    saveAppState(fallback);
    return fallback;
  }
}

export function saveAppState(state: ElucchiAppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing errors gracefully
  }
}

export function resetToSampleState(now: Date = new Date()): ElucchiAppState {
  const sample = createSampleState(now);
  saveAppState(sample);
  return sample;
}
