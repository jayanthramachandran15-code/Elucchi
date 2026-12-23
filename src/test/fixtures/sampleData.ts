import { AVATAR_IDENTITIES } from '../../data/avatars';
import { DEFAULT_ECONOMY_CONFIG } from '../../data/config';
import {
  addDays,
  createEmptyAvatarProgress,
  formatLocalDate,
  getCompletionKey,
} from '../../engine/habitEngine';
import { AvatarProgress, ElucchiAppState, HabitTask } from '../../types/elucchi';

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];

export function createSampleState(today: Date = new Date()): ElucchiAppState {
  const todayStr = formatLocalDate(today);
  const yesterdayStr = addDays(todayStr, -1);
  const twoDaysAgoStr = addDays(todayStr, -2);
  const threeDaysAgoStr = addDays(todayStr, -3);
  const fourDaysAgoStr = addDays(todayStr, -4);

  const defaultAvatarId = 'fox-ranger';

  const sampleTasks: HabitTask[] = [
    {
      id: 'task-water',
      title: 'Drink enough water',
      description: 'Refill your woodland canteen and stay hydrated through the morning.',
      difficulty: 'easy',
      schedule: { type: 'recurring', daysOfWeek: ALL_DAYS },
      createdAt: `${fourDaysAgoStr}T08:00:00.000Z`,
    },
    {
      id: 'task-read',
      title: 'Read for 15 minutes',
      description: 'Curl up with a book or study notes without checking your phone.',
      difficulty: 'easy',
      schedule: { type: 'recurring', daysOfWeek: ALL_DAYS },
      createdAt: `${fourDaysAgoStr}T08:05:00.000Z`,
    },
    {
      id: 'task-exercise',
      title: 'Exercise for 20 minutes',
      description: 'Take a brisk walk, stretch, or follow a gentle movement routine.',
      difficulty: 'medium',
      schedule: { type: 'recurring', daysOfWeek: ALL_DAYS },
      createdAt: `${fourDaysAgoStr}T08:10:00.000Z`,
    },
    {
      id: 'task-study',
      title: 'Deep focus session (2 hours)',
      description: 'Work steadily on your main study module or creative craft.',
      difficulty: 'hard',
      schedule: { type: 'recurring', daysOfWeek: ALL_DAYS },
      createdAt: `${fourDaysAgoStr}T08:15:00.000Z`,
    },
    {
      id: 'task-tidy',
      title: 'Tidy desk & plan tomorrow',
      description: 'Clear your workspace so tomorrow begins calm and welcoming.',
      difficulty: 'easy',
      schedule: { type: 'one-time', date: todayStr },
      createdAt: `${todayStr}T07:30:00.000Z`,
    },
  ];

  // Build consistent historical progress for the starter Fox Ranger avatar
  const waterKeyToday = getCompletionKey(defaultAvatarId, todayStr, 'task-water');
  const waterKeyYest = getCompletionKey(defaultAvatarId, yesterdayStr, 'task-water');
  const readKeyYest = getCompletionKey(defaultAvatarId, yesterdayStr, 'task-read');
  const exKeyTwo = getCompletionKey(defaultAvatarId, twoDaysAgoStr, 'task-exercise');
  const studyKeyThree = getCompletionKey(defaultAvatarId, threeDaysAgoStr, 'task-study');
  const waterKeyFour = getCompletionKey(defaultAvatarId, fourDaysAgoStr, 'task-water');

  const foxProgress: AvatarProgress = {
    avatarId: defaultAvatarId,
    levelPlaceholder: 3,
    pointsBalance: 118,
    totalPointsEarned: 118,
    pointsSpent: 0,
    currentStreak: 5,
    bestStreak: 7,
    activeDates: [fourDaysAgoStr, threeDaysAgoStr, twoDaysAgoStr, yesterdayStr, todayStr],
    completionRecords: {
      [waterKeyFour]: {
        key: waterKeyFour,
        taskId: 'task-water',
        avatarId: defaultAvatarId,
        date: fourDaysAgoStr,
        completedAt: `${fourDaysAgoStr}T09:15:00.000Z`,
        basePoints: 10,
        streakMultiplier: 1.0,
        awardedPoints: 10,
      },
      [studyKeyThree]: {
        key: studyKeyThree,
        taskId: 'task-study',
        avatarId: defaultAvatarId,
        date: threeDaysAgoStr,
        completedAt: `${threeDaysAgoStr}T16:40:00.000Z`,
        basePoints: 30,
        streakMultiplier: 1.0,
        awardedPoints: 30,
      },
      [exKeyTwo]: {
        key: exKeyTwo,
        taskId: 'task-exercise',
        avatarId: defaultAvatarId,
        date: twoDaysAgoStr,
        completedAt: `${twoDaysAgoStr}T18:20:00.000Z`,
        basePoints: 20,
        streakMultiplier: 1.1,
        awardedPoints: 22,
      },
      [waterKeyYest]: {
        key: waterKeyYest,
        taskId: 'task-water',
        avatarId: defaultAvatarId,
        date: yesterdayStr,
        completedAt: `${yesterdayStr}T08:50:00.000Z`,
        basePoints: 10,
        streakMultiplier: 1.1,
        awardedPoints: 11,
      },
      [readKeyYest]: {
        key: readKeyYest,
        taskId: 'task-read',
        avatarId: defaultAvatarId,
        date: yesterdayStr,
        completedAt: `${yesterdayStr}T21:10:00.000Z`,
        basePoints: 10,
        streakMultiplier: 1.1,
        awardedPoints: 11,
      },
      // One task already completed today so user sees live progress & can also uncheck/check!
      [waterKeyToday]: {
        key: waterKeyToday,
        taskId: 'task-water',
        avatarId: defaultAvatarId,
        date: todayStr,
        completedAt: `${todayStr}T08:30:00.000Z`,
        basePoints: 10,
        streakMultiplier: 1.1,
        awardedPoints: 11,
      },
    },
    transactions: [
      {
        id: 'tx-seed-1',
        avatarId: defaultAvatarId,
        type: 'task_reward',
        amount: 11,
        description: 'Completed "Drink enough water"',
        relatedId: waterKeyToday,
        timestamp: `${todayStr}T08:30:00.000Z`,
      },
      {
        id: 'tx-seed-2',
        avatarId: defaultAvatarId,
        type: 'task_reward',
        amount: 11,
        description: 'Completed "Read for 15 minutes"',
        relatedId: readKeyYest,
        timestamp: `${yesterdayStr}T21:10:00.000Z`,
      },
      {
        id: 'tx-seed-3',
        avatarId: defaultAvatarId,
        type: 'task_reward',
        amount: 11,
        description: 'Completed "Drink enough water"',
        relatedId: waterKeyYest,
        timestamp: `${yesterdayStr}T08:50:00.000Z`,
      },
      {
        id: 'tx-seed-4',
        avatarId: defaultAvatarId,
        type: 'task_reward',
        amount: 22,
        description: 'Completed "Exercise for 20 minutes"',
        relatedId: exKeyTwo,
        timestamp: `${twoDaysAgoStr}T18:20:00.000Z`,
      },
      {
        id: 'tx-seed-5',
        avatarId: defaultAvatarId,
        type: 'task_reward',
        amount: 30,
        description: 'Completed "Deep focus session (2 hours)"',
        relatedId: studyKeyThree,
        timestamp: `${threeDaysAgoStr}T16:40:00.000Z`,
      },
      {
        id: 'tx-seed-6',
        avatarId: defaultAvatarId,
        type: 'task_reward',
        amount: 10,
        description: 'Completed "Drink enough water"',
        relatedId: waterKeyFour,
        timestamp: `${fourDaysAgoStr}T09:15:00.000Z`,
      },
    ],
    purchasedItemIds: [],
  };

  // Ensure seeded balance matches sum of seeded records (95) + prior starter bonus (23) -> let's keep it 100% exact!
  const seededSum = Object.values(foxProgress.completionRecords).reduce(
    (sum, rec) => sum + rec.awardedPoints,
    0,
  );
  foxProgress.pointsBalance = seededSum;
  foxProgress.totalPointsEarned = seededSum;

  const avatarProgressMap: Record<string, AvatarProgress> = {};
  for (const avatar of AVATAR_IDENTITIES) {
    avatarProgressMap[avatar.id] =
      avatar.id === defaultAvatarId ? foxProgress : createEmptyAvatarProgress(avatar.id);
  }

  return {
    version: 1,
    profile: {
      name: 'Adventurer',
      title: 'Woodland Apprentice',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local',
      dailyReminderEnabled: true,
      gentleAnimationsEnabled: true,
    },
    selectedAvatarId: defaultAvatarId,
    avatarSelectionComplete: true,
    tasks: sampleTasks,
    avatarProgressMap,
    config: DEFAULT_ECONOMY_CONFIG,
    lastEvaluatedDate: todayStr,
  };
}
