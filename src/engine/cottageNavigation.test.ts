import { describe, expect, it } from 'vitest';
import { DEFAULT_ROOM_PLACEMENTS } from '../data/roomCatalog';
import {
  COTTAGE_NAV_COLUMNS,
  findCottageInteractionPath,
  findCottagePath,
  furnitureFootprint,
  getBlockedCottageCells,
} from './cottageNavigation';

describe('fine Cottage navigation', () => {
  it('uses a 16 × 16 movement grid while leaving saved placement coordinates untouched', () => {
    expect(COTTAGE_NAV_COLUMNS).toBe(16);
    expect(DEFAULT_ROOM_PLACEMENTS.every((item) => item.col < 4 && item.row < 4)).toBe(true);
  });

  it('gives small objects smaller collision footprints than large furniture', () => {
    expect(furnitureFootprint('plant-fern-pot')).toEqual({ width: 1, depth: 1 });
    expect(furnitureFootprint('bed-mossy-cot')).toEqual({ width: 4, depth: 3 });
    const blocked = getBlockedCottageCells(DEFAULT_ROOM_PLACEMENTS);
    expect(blocked.has('2,2')).toBe(true);
    // The starter fern occupies only its center fine cell, not a whole 4×4 slot.
    expect(blocked.has('3,10')).toBe(false);
    expect(blocked.has('2,1')).toBe(true); // hearth footprint
    expect(blocked.has('8,0')).toBe(true); // built-in bookcase footprint
  });

  it('routes around furniture without passing through it and rejects blocked cells', () => {
    const blocked = new Set(['4,4', '4,5', '5,4']);
    const path = findCottagePath({ col: 3, row: 4 }, { col: 6, row: 4 }, blocked);
    expect(path).not.toBeNull();
    expect(path?.some((cell) => blocked.has(`${cell.col},${cell.row}`))).toBe(false);
    expect(findCottagePath({ col: 3, row: 4 }, { col: 4, row: 4 }, blocked)).toBeNull();
  });

  it('finds a reachable approach beside furniture instead of targeting its center', () => {
    const target = DEFAULT_ROOM_PLACEMENTS.find((item) => item.itemId === 'bed-mossy-cot')!;
    const path = findCottageInteractionPath({ col: 10, row: 10 }, target, DEFAULT_ROOM_PLACEMENTS);
    expect(path).not.toBeNull();
    expect(path?.at(-1)).not.toEqual({ col: target.col * 4 + 2, row: target.row * 4 + 2 });
  });

  it('maps wall interactions to the corresponding inside edge of the floor', () => {
    const wallItem = {
      instanceId: 'banner', itemId: 'wall-leaf-tapestry', surface: 'wall-right' as const,
      col: 2, row: 0,
    };
    const path = findCottageInteractionPath({ col: 8, row: 8 }, wallItem, [wallItem]);
    expect(path).not.toBeNull();
    expect(path?.at(-1)?.row).toBeLessThan(4);
  });

  it('returns no path when a full row blocks the cottage', () => {
    const blocked = new Set(Array.from({ length: 16 }, (_, col) => `${col},8`));
    expect(findCottagePath({ col: 2, row: 3 }, { col: 2, row: 12 }, blocked)).toBeNull();
  });
});
