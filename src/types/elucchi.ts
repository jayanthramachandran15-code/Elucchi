export type NavTab = 'home' | 'calendar' | 'avatar' | 'shop' | 'stats';

export type TaskDifficulty = 'easy' | 'medium' | 'hard';

export type TaskSchedule =
  | {
      type: 'recurring';
      /** 0 = Sunday, 1 = Monday, ..., 6 = Saturday */
      daysOfWeek: number[];
    }
  | {
      type: 'one-time';
      /** YYYY-MM-DD local calendar date */
      date: string;
    };

export interface HabitTask {
  id: string;
  title: string;
  description?: string;
  difficulty: TaskDifficulty;
  /** Optional custom point override; falls back to config.difficultyPoints[difficulty] */
  customPoints?: number;
  schedule: TaskSchedule;
  createdAt: string;
  archived?: boolean;
}

export interface TaskCompletionRecord {
  /** Unique composite key: `${avatarId}:${date}:${taskId}` */
  key: string;
  taskId: string;
  avatarId: string;
  /** YYYY-MM-DD */
  date: string;
  completedAt: string;
  basePoints: number;
  streakMultiplier: number;
  awardedPoints: number;
}

export type TransactionType = 'task_reward' | 'task_reversal' | 'shop_purchase';

export interface PointTransaction {
  id: string;
  avatarId: string;
  type: TransactionType;
  /** Positive for earned, negative for reversal or purchase */
  amount: number;
  description: string;
  relatedId: string;
  timestamp: string;
}

export interface StreakTier {
  minDays: number;
  maxDays: number | null;
  multiplier: number;
  label: string;
}

export interface EconomyConfig {
  difficultyPoints: Record<TaskDifficulty, number>;
  streakTiers: StreakTier[];
  dailyActiveTaskThreshold: number;
}

export type EnvironmentTheme =
  | 'woodland-cottage'
  | 'starlit-library'
  | 'meadow-grove'
  | 'riverside-workshop'
  | 'lantern-hollow';

export interface EnvironmentSlot {
  slotId: string;
  label: string;
  category: 'plants' | 'furniture' | 'decorations' | 'lighting' | 'upgrades';
  occupiedItemId?: string;
}

export interface AvatarIdentity {
  id: string;
  personality: string;
  animal: string;
  rpgClass: string;
  displayName: string;
  shortTitle: string;
  tagline: string;
  environmentName: string;
  environmentTheme: EnvironmentTheme;
  /** Replaceable asset hook for future final character illustrations */
  illustrationPath: string | null;
  /** Replaceable asset hook for future environment illustration */
  environmentIllustrationPath: string | null;
  placeholderMotif: string;
  accentColor: string;
}

export interface AvatarProgress {
  avatarId: string;
  levelPlaceholder: number;
  pointsBalance: number;
  totalPointsEarned: number;
  pointsSpent: number;
  currentStreak: number;
  bestStreak: number;
  /** Tracks dates where dailyActiveTaskThreshold was met (YYYY-MM-DD) */
  activeDates: string[];
  /** Keyed by `${avatarId}:${date}:${taskId}` to prevent duplicate rewards */
  completionRecords: Record<string, TaskCompletionRecord>;
  transactions: PointTransaction[];
  purchasedItemIds: string[];
}

export interface UserProfile {
  name: string;
  title: string;
  timezone: string;
  dailyReminderEnabled: boolean;
  gentleAnimationsEnabled: boolean;
}

export interface ElucchiAppState {
  version: number;
  profile: UserProfile;
  selectedAvatarId: string;
  tasks: HabitTask[];
  avatarProgressMap: Record<string, AvatarProgress>;
  config: EconomyConfig;
  lastEvaluatedDate: string;
}
