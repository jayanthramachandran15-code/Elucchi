import { AVATAR_IDENTITIES } from '../data/avatars';
import { createEmptyAvatarProgress } from './habitEngine';
import { ElucchiAppState } from '../types/elucchi';

/** Confirms the initial companion while leaving all other saved data untouched. */
export function confirmAvatarSelection(
  state: ElucchiAppState,
  avatarId: string,
): ElucchiAppState {
  if (!AVATAR_IDENTITIES.some((avatar) => avatar.id === avatarId)) return state;

  return {
    ...state,
    selectedAvatarId: avatarId,
    avatarSelectionComplete: true,
    avatarProgressMap: state.avatarProgressMap[avatarId]
      ? state.avatarProgressMap
      : { ...state.avatarProgressMap, [avatarId]: createEmptyAvatarProgress(avatarId) },
  };
}
