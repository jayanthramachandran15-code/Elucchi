import { describe, expect, it } from 'vitest';
import { DEFAULT_ROOM_PLACEMENTS, getFurnitureById } from '../data/roomCatalog';
import { createSampleState } from '../test/fixtures/sampleData';
import { formatLocalDate, getCompletionKey, toggleTaskCompletion } from './habitEngine';
import {
  canPlaceFurnitureAt,
  isFurnitureOwned,
  purchaseFurnitureItem,
  saveRoomPlacements,
  migrateRoomPlacementsForCottage,
} from './roomEngine';

describe('roomEngine', () => {
  it('purchases furniture, deducts exact points, and prevents duplicate purchase', () => {
    const now = new Date(2026, 11, 8, 10, 0, 0);
    const state = createSampleState(now);
    const avatarId = state.selectedAvatarId;
    const startBalance = state.avatarProgressMap[avatarId].pointsBalance;
    const startStreak = state.avatarProgressMap[avatarId].currentStreak;

    // Toadstool Stool costs 35 pts
    const res = purchaseFurnitureItem(state, 'chair-toadstool-stool', now);
    expect(res.ok).toBe(true);
    expect(res.nextState).toBeDefined();

    const updated = res.nextState!.avatarProgressMap[avatarId];
    expect(updated.pointsBalance).toBe(startBalance - 35);
    expect(updated.pointsSpent).toBe(35);
    expect(updated.transactions[0]).toMatchObject({ type: 'shop_purchase', amount: -35, relatedId: 'chair-toadstool-stool' });
    expect(isFurnitureOwned(updated, 'chair-toadstool-stool')).toBe(true);
    expect(updated.currentStreak).toBe(startStreak);
    expect(res.nextState!.tasks).toHaveLength(state.tasks.length);

    // Duplicate purchase prevented
    const dup = purchaseFurnitureItem(res.nextState!, 'chair-toadstool-stool', now);
    expect(dup.ok).toBe(false);
    expect(dup.reason).toBe('already_owned');
  });

  it('blocks purchase when points are insufficient', () => {
    const now = new Date(2026, 11, 8, 10, 0, 0);
    const state = createSampleState(now);
    // Star Globe costs 110 pts; starter sample balance is 95 pts
    const res = purchaseFurnitureItem(state, 'magic-star-globe', now);
    expect(res.ok).toBe(false);
    expect(res.reason).toBe('insufficient_points');
    expect(res.pointsNeeded).toBe(15);
    expect(res.nextState).toBeUndefined();
    expect(state.avatarProgressMap[state.selectedAvatarId].pointsBalance).toBe(95);
  });

  it('keeps balance changes equal to task and shop ledger deltas, including an undo after spending', () => {
    const now = new Date(2026, 11, 8, 10, 0, 0);
    const state = createSampleState(now);
    const avatarId = state.selectedAvatarId;
    const progress = state.avatarProgressMap[avatarId];
    progress.pointsBalance = 29;
    progress.activeDates = [];
    progress.completionRecords = {};
    const startingBalance = progress.pointsBalance;
    const startingIds = new Set(progress.transactions.map((transaction) => transaction.id));

    const completed = toggleTaskCompletion(state, 'task-tidy', formatLocalDate(now), now)!;
    const purchased = purchaseFurnitureItem(completed.nextState, 'chair-toadstool-stool', now);
    expect(purchased.ok).toBe(true);
    const undone = toggleTaskCompletion(purchased.nextState!, 'task-tidy', formatLocalDate(now), now)!;
    const finalProgress = undone.nextState.avatarProgressMap[avatarId];
    const newTransactions = finalProgress.transactions.filter((transaction) => !startingIds.has(transaction.id));
    expect(finalProgress.pointsBalance).toBe(-6);
    expect(newTransactions.reduce((sum, transaction) => sum + transaction.amount, 0))
      .toBe(finalProgress.pointsBalance - startingBalance);
    expect(finalProgress.transactions.map((transaction) => transaction.id).length)
      .toBe(new Set(finalProgress.transactions.map((transaction) => transaction.id)).size);
    expect(finalProgress.completionRecords[getCompletionKey(avatarId, formatLocalDate(now), 'task-tidy')]).toBeUndefined();
  });

  it('enforces room bounds, window slot, companion tile, and collision rules', () => {
    const chair = getFurnitureById('chair-toadstool-stool')!;
    const rug = getFurnitureById('rug-sunburst-hearth')!;
    const wallLeft = getFurnitureById('wall-owl-wreath')!;

    // Out of bounds
    expect(canPlaceFurnitureAt(DEFAULT_ROOM_PLACEMENTS, chair, -1, 0)).toBe(false);
    expect(canPlaceFurnitureAt(DEFAULT_ROOM_PLACEMENTS, chair, 4, 0)).toBe(false);

    // Occupied by starter bed at (0,3)
    expect(canPlaceFurnitureAt(DEFAULT_ROOM_PLACEMENTS, chair, 0, 3)).toBe(false);

    // Reserved companion tile (1,2)
    expect(canPlaceFurnitureAt(DEFAULT_ROOM_PLACEMENTS, chair, 1, 2)).toBe(false);

    // Valid empty floor tile (2,1)
    expect(canPlaceFurnitureAt(DEFAULT_ROOM_PLACEMENTS, chair, 2, 1)).toBe(true);

    // The starter rug is at (2,2); rugs stay on their own placement surface.
    expect(canPlaceFurnitureAt(DEFAULT_ROOM_PLACEMENTS, rug, 2, 2)).toBe(false);
    expect(canPlaceFurnitureAt(DEFAULT_ROOM_PLACEMENTS, rug, 1, 3)).toBe(true);

    // Left wall slot 1 is reserved for woodland window
    expect(canPlaceFurnitureAt(DEFAULT_ROOM_PLACEMENTS, wallLeft, 1, 0)).toBe(false);
    expect(canPlaceFurnitureAt(DEFAULT_ROOM_PLACEMENTS, wallLeft, 0, 0)).toBe(true);
  });

  it('keeps the revised starter layout on clear floor areas in the new foundation', () => {
    const accepted: typeof DEFAULT_ROOM_PLACEMENTS = [];
    for (const placement of DEFAULT_ROOM_PLACEMENTS) {
      const item = getFurnitureById(placement.itemId)!;
      expect(canPlaceFurnitureAt(accepted, item, placement.col, placement.row)).toBe(true);
      accepted.push(placement);
    }
  });

  it('persists custom room layout without altering tasks or points', () => {
    const now = new Date(2026, 11, 8, 10, 0, 0);
    const state = createSampleState(now);
    const customLayout = [
      ...DEFAULT_ROOM_PLACEMENTS,
      {
        instanceId: 'custom-chair',
        itemId: 'chair-toadstool-stool',
        surface: 'floor' as const,
        col: 2,
        row: 1,
      },
    ];
    const next = saveRoomPlacements(state, customLayout);
    expect(next.avatarProgressMap[state.selectedAvatarId].roomPlacements).toHaveLength(
      DEFAULT_ROOM_PLACEMENTS.length + 1,
    );
    expect(next.avatarProgressMap[state.selectedAvatarId].pointsBalance).toBe(
      state.avatarProgressMap[state.selectedAvatarId].pointsBalance,
    );
  });

  it('moves only architecture-conflicting saved furniture and preserves its IDs', () => {
    const legacy = [
      { instanceId: 'old-bed', itemId: 'bed-mossy-cot', surface: 'floor' as const, col: 0, row: 0 },
      { instanceId: 'old-plant', itemId: 'plant-fern-pot', surface: 'floor' as const, col: 0, row: 2 },
    ];
    const migrated = migrateRoomPlacementsForCottage(legacy);
    expect(migrated.map((item) => [item.instanceId, item.itemId])).toEqual(
      legacy.map((item) => [item.instanceId, item.itemId]),
    );
    expect(migrated[0]).not.toMatchObject({ col: 0, row: 0 });
    expect(migrated[1]).toMatchObject({ col: 0, row: 2 });
  });

  it('blocks purchases when pointsBalance is negative and keeps purchased items unplaced until arranged', () => {
    const now = new Date(2026, 11, 8, 10, 0, 0);
    const state = createSampleState(now);
    const avatarId = state.selectedAvatarId;
    state.avatarProgressMap[avatarId].pointsBalance = -10;

    const blocked = purchaseFurnitureItem(state, 'chair-toadstool-stool', now);
    expect(blocked.ok).toBe(false);
    expect(blocked.reason).toBe('insufficient_points');
    expect(blocked.pointsNeeded).toBe(45);
    expect(state.avatarProgressMap[avatarId].purchasedItemIds).toEqual([]);

    // Restore enough points, buy item, and confirm it is owned in inventory but NOT auto-placed
    state.avatarProgressMap[avatarId].pointsBalance = 50;
    const bought = purchaseFurnitureItem(state, 'chair-toadstool-stool', now);
    expect(bought.ok).toBe(true);
    const nextProgress = bought.nextState!.avatarProgressMap[avatarId];
    expect(nextProgress.purchasedItemIds).toEqual(['chair-toadstool-stool']);
    expect(nextProgress.roomPlacements).toBeUndefined();
  });
});
