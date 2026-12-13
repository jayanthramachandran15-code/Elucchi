import { describe, expect, it } from 'vitest';
import {
  findWorldPath,
  worldPointToTile,
  worldTileCenter,
} from './worldNavigation';

describe('playable world navigation', () => {
  it('converts isometric tile centers back to the matching grid cell', () => {
    for (const tile of [
      { col: 0, row: 0 },
      { col: 1, row: 2 },
      { col: 9, row: 8 },
      { col: 13, row: 11 },
    ]) {
      expect(worldPointToTile(worldTileCenter(tile.col, tile.row))).toEqual(tile);
    }
  });

  it('routes around blocked furniture and terrain tiles', () => {
    const path = findWorldPath({ col: 1, row: 1 }, { col: 3, row: 1 }, new Set(['2,1']));

    expect(path).not.toBeNull();
    expect(path?.at(-1)).toEqual({ col: 3, row: 1 });
    expect(path?.some((tile) => tile.col === 2 && tile.row === 1)).toBe(false);
  });

  it('rejects destinations beyond the world edge and on blocked obstacles', () => {
    expect(findWorldPath({ col: 1, row: 1 }, { col: -1, row: 1 }, new Set())).toBeNull();
    expect(findWorldPath({ col: 1, row: 1 }, { col: 2, row: 2 }, new Set(['2,2']))).toBeNull();
  });
});
