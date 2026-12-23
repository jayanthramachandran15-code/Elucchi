export type NavTab = 'home' | 'calendar' | 'world' | 'shop' | 'stats';

export type TaskDifficulty = 'easy' | 'medium' | 'hard';
export type TaskGrade = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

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
  /** Automatically assigned grade for tasks created or edited with the current grader. */
  grade?: TaskGrade;
  /** Optional estimated duration in minutes; never sufficient by itself to raise a task grade. */
  estimatedDurationMinutes?: number;
  /** Optional custom point override; falls back to config.difficultyPoints[difficulty] */
  customPoints?: number;
  schedule: TaskSchedule;
  createdAt: string;
  /** First calendar date this definition is active; absent on legacy tasks. */
  startsOn?: string;
  archived?: boolean;
}

/** Immutable task definition used to reconstruct scheduled occurrences over time. */
export interface TaskScheduleVersion {
  task: Omit<HabitTask, 'startsOn'>;
  startsOn: string;
  endsOn: string | null;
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
  /** Grade recorded at completion; absent on legacy task records. */
  grade?: TaskGrade;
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

export type FurnitureCategory =
  | 'beds'
  | 'tables'
  | 'chairs'
  | 'bookshelves'
  | 'rugs'
  | 'plants'
  | 'lighting'
  | 'wall-decor'
  | 'magical';

export type PlacementSurface = 'floor' | 'rug' | 'wall-left' | 'wall-right';

export interface FurnitureItem {
  id: string;
  name: string;
  category: FurnitureCategory;
  surface: PlacementSurface;
  price: number;
  description: string;
  isStarter?: boolean;
}

export interface PlacedFurnitureItem {
  instanceId: string;
  itemId: string;
  surface: PlacementSurface;
  /** Floor/rug: 0..3; Wall: 0..2 slot index */
  col: number;
  /** Floor/rug: 0..3; Wall: 0 */
  row: number;
  /** Optional isometric facing / rotation angle in degrees (0, 90, 180, 270). */
  rotation?: number;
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
  /** Saved isometric room arrangement; undefined falls back to default starter room */
  roomPlacements?: PlacedFurnitureItem[];
  /** Internal layout version used for safe architecture-coordinate normalization. */
  roomLayoutVersion?: number;
  /** Optional, version-1-compatible record of earned progress milestones. */
  unlockedAchievementIds?: string[];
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
  /** True once the user has confirmed their initial companion choice. */
  avatarSelectionComplete: boolean;
  tasks: HabitTask[];
  /** Optional for older saved states; populated during storage normalization. */
  taskScheduleHistory?: TaskScheduleVersion[];
  avatarProgressMap: Record<string, AvatarProgress>;
  config: EconomyConfig;
  lastEvaluatedDate: string;
}
