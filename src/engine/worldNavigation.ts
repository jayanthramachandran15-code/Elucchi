export const WORLD_COLUMNS = 14;
export const WORLD_ROWS = 12;
export const WORLD_HALF_W = 56;
export const WORLD_HALF_H = 30.8;
export const WORLD_ORIGIN_X = 800;
export const WORLD_ORIGIN_Y = 276.4;

export interface WorldPoint {
  x: number;
  y: number;
}

export interface WorldTile {
  col: number;
  row: number;
}

export function worldTileCenter(col: number, row: number): WorldPoint {
  return {
    x: WORLD_ORIGIN_X + (col - row) * WORLD_HALF_W,
    y: WORLD_ORIGIN_Y + (col + row + 1) * WORLD_HALF_H,
  };
}

export function worldPointToTile(point: WorldPoint): WorldTile {
  const colMinusRow = (point.x - WORLD_ORIGIN_X) / WORLD_HALF_W;
  const colPlusRow = (point.y - WORLD_ORIGIN_Y) / WORLD_HALF_H - 1;
  return {
    col: Math.round((colMinusRow + colPlusRow) / 2),
    row: Math.round((colPlusRow - colMinusRow) / 2),
  };
}

export function findWorldPath(
  start: WorldTile,
  target: WorldTile,
  blockedTiles: ReadonlySet<string>,
): WorldTile[] | null {
  const isInside = (tile: WorldTile) =>
    tile.col >= 0 &&
    tile.col < WORLD_COLUMNS &&
    tile.row >= 0 &&
    tile.row < WORLD_ROWS;
  const key = ({ col, row }: WorldTile) => `${col},${row}`;

  if (!isInside(start) || !isInside(target) || blockedTiles.has(key(target))) return null;
  if (start.col === target.col && start.row === target.row) return [];

  const queue = [start];
  const previous = new Map<string, WorldTile | null>([[key(start), null]]);
  const neighbors = [
    { col: 1, row: 0 },
    { col: -1, row: 0 },
    { col: 0, row: 1 },
    { col: 0, row: -1 },
  ];

  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const current = queue[cursor];
    if (!current) continue;

    for (const direction of neighbors) {
      const next = { col: current.col + direction.col, row: current.row + direction.row };
      const nextKey = key(next);
      if (!isInside(next) || previous.has(nextKey) || blockedTiles.has(nextKey)) continue;
      previous.set(nextKey, current);

      if (next.col === target.col && next.row === target.row) {
        const path: WorldTile[] = [target];
        let step: WorldTile | null = current;
        while (step && key(step) !== key(start)) {
          path.unshift(step);
          step = previous.get(key(step)) ?? null;
        }
        return path;
      }

      queue.push(next);
    }
  }

  return null;
}
