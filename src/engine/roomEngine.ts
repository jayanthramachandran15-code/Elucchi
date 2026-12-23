import {
  DEFAULT_ROOM_PLACEMENTS,
  getFurnitureById,
  STARTER_FURNITURE_IDS,
} from '../data/roomCatalog';
import { createEmptyAvatarProgress, createUniqueTransactionId } from './habitEngine';
import {
  COTTAGE_NAV_COLUMNS,
  COTTAGE_NAV_ROWS,
  furnitureFootprint,
  getBlockedCottageCells,
  isCottageFixedRugCell,
} from './cottageNavigation';
import {
  AvatarProgress,
  ElucchiAppState,
  FurnitureItem,
  PlacedFurnitureItem,
  PointTransaction,
} from '../types/elucchi';

export const ROOM_GRID_SIZE = 4;
export const COTTAGE_LAYOUT_VERSION = 2;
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

  const sameSurfaceOccupied = placements.some(
    (p) =>
      p.instanceId !== ignoreInstanceId &&
      p.surface === item.surface &&
      p.col === col &&
      p.row === row,
  );
  if (sameSurfaceOccupied) return false;

  if (item.surface === 'rug') {
    // The architecture image has two permanent threshold/hearth mats.
    const width = 4;
    const depth = 3;
    const centerCol = col * 4 + 2;
    const centerRow = row * 4 + 2;
    const firstCol = centerCol - Math.floor(width / 2);
    const firstRow = centerRow - Math.floor(depth / 2);
    for (let dx = 0; dx < width; dx += 1) {
      for (let dy = 0; dy < depth; dy += 1) {
        if (isCottageFixedRugCell(firstCol + dx, firstRow + dy)) return false;
      }
    }
    return true;
  }

  const { width, depth } = furnitureFootprint(item.id);
  if (!width || !depth) return true;
  const centerCol = col * 4 + 2;
  const centerRow = row * 4 + 2;
  const firstCol = centerCol - Math.floor(width / 2);
  const firstRow = centerRow - Math.floor(depth / 2);
  const blocked = getBlockedCottageCells(placements.filter((p) => p.instanceId !== ignoreInstanceId));
  for (let dx = 0; dx < width; dx += 1) {
    for (let dy = 0; dy < depth; dy += 1) {
      const fineCol = firstCol + dx;
      const fineRow = firstRow + dy;
      if (fineCol < 0 || fineCol >= COTTAGE_NAV_COLUMNS || fineRow < 0 || fineRow >= COTTAGE_NAV_ROWS) return false;
      if (blocked.has(`${fineCol},${fineRow}`)) return false;
    }
  }
  return true;
}

/**
 * Keeps legacy item IDs and placements when valid, moving only objects that
 * would land in the new fixed architecture to their nearest available 4×4 slot.
 */
export function migrateRoomPlacementsForCottage(
  placements: PlacedFurnitureItem[],
): PlacedFurnitureItem[] {
  const accepted: PlacedFurnitureItem[] = [];
  for (const placement of placements) {
    const item = getFurnitureById(placement.itemId);
    if (!item || canPlaceFurnitureAt(accepted, item, placement.col, placement.row, placement.instanceId)) {
      accepted.push(placement);
      continue;
    }
    const candidates = Array.from({ length: ROOM_GRID_SIZE * ROOM_GRID_SIZE }, (_, index) => ({
      col: index % ROOM_GRID_SIZE,
      row: Math.floor(index / ROOM_GRID_SIZE),
    }))
      .filter((slot) => canPlaceFurnitureAt(accepted, item, slot.col, slot.row, placement.instanceId))
      .sort((a, b) =>
        Math.hypot(a.col - placement.col, a.row - placement.row) -
        Math.hypot(b.col - placement.col, b.row - placement.row));
    const nextSlot = candidates[0];
    accepted.push(nextSlot ? { ...placement, ...nextSlot } : placement);
  }
  return accepted;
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
        roomLayoutVersion: COTTAGE_LAYOUT_VERSION,
      },
    },
  };
}
