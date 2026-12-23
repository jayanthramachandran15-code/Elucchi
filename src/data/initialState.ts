import { AVATAR_IDENTITIES } from './avatars';
import { DEFAULT_ECONOMY_CONFIG } from './config';
import { createEmptyAvatarProgress, formatLocalDate } from '../engine/habitEngine';
import { ElucchiAppState } from '../types/elucchi';

/** Minimal production state for a new installation; no demo tasks or progress. */
export function createInitialAppState(now: Date = new Date()): ElucchiAppState {
  const firstAvatarId = AVATAR_IDENTITIES[0].id;
  const avatarProgressMap = Object.fromEntries(
    AVATAR_IDENTITIES.map(({ id }) => [id, createEmptyAvatarProgress(id)]),
  );

  return {
    version: 1,
    profile: {
      name: 'Adventurer',
      title: 'Woodland Apprentice',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local',
      dailyReminderEnabled: true,
      gentleAnimationsEnabled: true,
    },
    selectedAvatarId: firstAvatarId,
    avatarSelectionComplete: false,
    tasks: [],
    taskScheduleHistory: [],
    avatarProgressMap,
    config: DEFAULT_ECONOMY_CONFIG,
    lastEvaluatedDate: formatLocalDate(now),
  };
}
