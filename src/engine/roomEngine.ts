import {
  DEFAULT_ROOM_PLACEMENTS,
  getFurnitureById,
  STARTER_FURNITURE_IDS,
} from '../data/roomCatalog';
import { createEmptyAvatarProgress, createUniqueTransactionId } from './habitEngine';
import {
  AvatarProgress,
  ElucchiAppState,
  FurnitureItem,
  PlacedFurnitureItem,
  PointTransaction,
} from '../types/elucchi';

export const ROOM_GRID_SIZE = 4;
export const WALL_SLOT_COUNT = 3;
/** Reserved tile where the companion rests so furniture never hides them */
export const COMPANION_HOME_TILE = { col: 1, row: 2 };

export function getOwnedFurnitureIds(progress: AvatarProgress): string[] {
  const combined = new Set([...STARTER_FURNITURE_IDS, ...progress.purchasedItemIds]);
  return Array.from(combined);
}

export function isFurnitureOwned(progress: AvatarProgress, itemId: string): boolean {
  return STARTER_FURNITURE_IDS.includes(itemId) || progress.purchasedItemIds.includes(itemId);
}

export function getEffectiveRoomPlacements(
  progress: AvatarProgress,
): PlacedFurnitureItem[] {
  return progress.roomPlacements ?? DEFAULT_ROOM_PLACEMENTS;
}

export function canPlaceFurnitureAt(
  placements: PlacedFurnitureItem[],
  item: FurnitureItem,
  col: number,
  row: number,
  ignoreInstanceId?: string,
): boolean {
  if (item.surface === 'wall-left' || item.surface === 'wall-right') {
    if (row !== 0 || col < 0 || col >= WALL_SLOT_COUNT) return false;
    // Left wall slot 1 holds the woodland window!
    if (item.surface === 'wall-left' && col === 1) return false;

    return !placements.some(
      (p) =>
        p.instanceId !== ignoreInstanceId &&
        p.surface === item.surface &&
        p.col === col,
    );
  }

  // Floor or Rug bounds
  if (col < 0 || col >= ROOM_GRID_SIZE || row < 0 || row >= ROOM_GRID_SIZE) {
    return false;
  }

  // Solid floor items cannot sit directly on the companion's standing tile
  if (
    item.surface === 'floor' &&
    col === COMPANION_HOME_TILE.col &&
    row === COMPANION_HOME_TILE.row
  ) {
    return false;
  }

  // Floor items collide only with other floor items; rugs collide only with other rugs
  return !placements.some(
    (p) =>
      p.instanceId !== ignoreInstanceId &&
      p.surface === item.surface &&
      p.col === col &&
      p.row === row,
  );
}

export interface PurchaseResult {
  ok: boolean;
  reason?: 'not_found' | 'already_owned' | 'insufficient_points';
  pointsNeeded?: number;
  nextState?: ElucchiAppState;
}

/**
 * Purchases a furniture item using the existing pointsBalance without creating
 * a second currency or altering task/streak records.
 */
export function purchaseFurnitureItem(
  state: ElucchiAppState,
  itemId: string,
  now: Date = new Date(),
): PurchaseResult {
  const item = getFurnitureById(itemId);
  if (!item) {
    return { ok: false, reason: 'not_found' };
  }

  const avatarId = state.selectedAvatarId;
  const currentProgress =
    state.avatarProgressMap[avatarId] ?? createEmptyAvatarProgress(avatarId);

  if (isFurnitureOwned(currentProgress, itemId)) {
    return { ok: false, reason: 'already_owned' };
  }

  if (currentProgress.pointsBalance < 0 || currentProgress.pointsBalance < item.price) {
    return {
      ok: false,
      reason: 'insufficient_points',
      pointsNeeded: Math.max(1, item.price - currentProgress.pointsBalance),
    };
  }

  const purchaseTx: PointTransaction = {
    id: createUniqueTransactionId('shop', now, item.id, currentProgress.transactions),
    avatarId,
    type: 'shop_purchase',
    amount: -item.price,
    description: `Purchased "${item.name}"`,
    relatedId: item.id,
    timestamp: now.toISOString(),
  };

  const nextProgress: AvatarProgress = {
    ...currentProgress,
    pointsBalance: currentProgress.pointsBalance - item.price,
    pointsSpent: currentProgress.pointsSpent + item.price,
    purchasedItemIds: [...currentProgress.purchasedItemIds, item.id],
    transactions: [purchaseTx, ...currentProgress.transactions],
  };

  return {
    ok: true,
    nextState: {
      ...state,
      avatarProgressMap: {
        ...state.avatarProgressMap,
        [avatarId]: nextProgress,
      },
    },
  };
}

export function saveRoomPlacements(
  state: ElucchiAppState,
  placements: PlacedFurnitureItem[],
): ElucchiAppState {
  const avatarId = state.selectedAvatarId;
  const currentProgress =
    state.avatarProgressMap[avatarId] ?? createEmptyAvatarProgress(avatarId);

  return {
    ...state,
    avatarProgressMap: {
      ...state.avatarProgressMap,
      [avatarId]: {
        ...currentProgress,
        roomPlacements: placements,
      },
    },
  };
}
