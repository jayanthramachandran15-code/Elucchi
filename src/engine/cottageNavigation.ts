import { PlacedFurnitureItem } from '../types/elucchi';
import { getFurnitureById } from '../data/roomCatalog';
import {
  COTTAGE_FIXED_COLLISION_POLYGONS,
  COTTAGE_FIXED_RUG_POLYGONS,
  COTTAGE_FLOOR_CORNERS,
  CottagePoint,
} from './cottageGeometry';

/** Fine movement resolution. Furniture still uses the compatible 4×4 saved slots. */
export const COTTAGE_NAV_COLUMNS = 16;
export const COTTAGE_NAV_ROWS = 16;
export interface CottageNavCell { col: number; row: number }

const key = ({ col, row }: CottageNavCell) => `${col},${row}`;
const inside = ({ col, row }: CottageNavCell) =>
  col >= 0 && col < COTTAGE_NAV_COLUMNS && row >= 0 && row < COTTAGE_NAV_ROWS;

function floorPoint(u: number, v: number): CottagePoint {
  const [back, right, front, left] = COTTAGE_FLOOR_CORNERS;
  const backWeight = (1 - u) * (1 - v);
  const rightWeight = u * (1 - v);
  const frontWeight = u * v;
  const leftWeight = (1 - u) * v;
  return {
    x: back.x * backWeight + right.x * rightWeight + front.x * frontWeight + left.x * leftWeight,
    y: back.y * backWeight + right.y * rightWeight + front.y * frontWeight + left.y * leftWeight,
  };
}

function pointInPolygon(point: CottagePoint, polygon: CottagePoint[]): boolean {
  let inside = false;
  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index, index += 1) {
    const a = polygon[index]!;
    const b = polygon[previous]!;
    if ((a.y > point.y) !== (b.y > point.y) &&
      point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

function cellOverlapsPolygons(cell: CottageNavCell, polygons: CottagePoint[][]): boolean {
  const point = floorPoint((cell.col + 0.5) / COTTAGE_NAV_COLUMNS, (cell.row + 0.5) / COTTAGE_NAV_ROWS);
  return polygons.some((polygon) => pointInPolygon(point, polygon));
}

export function isCottageFixedRugCell(col: number, row: number): boolean {
  return cellOverlapsPolygons({ col, row }, COTTAGE_FIXED_RUG_POLYGONS);
}

/** Approximate occupied floor footprint in fine-grid cells; rugs and wall decor are passable. */
export function furnitureFootprint(itemId: string, rotation = 0): { width: number; depth: number } {
  const item = getFurnitureById(itemId);
  if (!item || item.surface !== 'floor') return { width: 0, depth: 0 };
  let footprint = item.category === 'beds' || item.category === 'bookshelves'
    ? { width: 4, depth: 3 }
    : item.category === 'tables'
      ? { width: 3, depth: 3 }
      : item.category === 'chairs'
        ? { width: 2, depth: 2 }
        : item.category === 'magical'
          ? { width: 2, depth: 2 }
          : { width: 1, depth: 1 };
  if (rotation % 180 !== 0) footprint = { width: footprint.depth, depth: footprint.width };
  return footprint;
}

export function getBlockedCottageCells(placements: PlacedFurnitureItem[]): Set<string> {
  const blocked = new Set<string>();
  for (let col = 0; col < COTTAGE_NAV_COLUMNS; col += 1) {
    for (let row = 0; row < COTTAGE_NAV_ROWS; row += 1) {
      if (cellOverlapsPolygons({ col, row }, COTTAGE_FIXED_COLLISION_POLYGONS)) {
        blocked.add(key({ col, row }));
      }
    }
  }
  for (const placed of placements) {
    const { width, depth } = furnitureFootprint(placed.itemId, placed.rotation);
    if (!width || !depth) continue;
    const centerCol = placed.col * 4 + 2;
    const centerRow = placed.row * 4 + 2;
    const firstCol = centerCol - Math.floor(width / 2);
    const firstRow = centerRow - Math.floor(depth / 2);
    for (let dx = 0; dx < width; dx += 1) {
      for (let dy = 0; dy < depth; dy += 1) {
        const cell = { col: firstCol + dx, row: firstRow + dy };
        if (inside(cell)) blocked.add(key(cell));
      }
    }
  }
  return blocked;
}

/** Eight-way A* gives natural short routes while forbidding diagonal corner cutting. */
export function findCottagePath(
  start: CottageNavCell,
  target: CottageNavCell,
  blocked: ReadonlySet<string>,
): CottageNavCell[] | null {
  if (!inside(start) || !inside(target) || blocked.has(key(target))) return null;
  if (start.col === target.col && start.row === target.row) return [];
  const queue: Array<{ cell: CottageNavCell; cost: number }> = [{ cell: start, cost: 0 }];
  const cameFrom = new Map<string, string>();
  const costs = new Map<string, number>([[key(start), 0]]);
  const cells = new Map<string, CottageNavCell>([[key(start), start]]);
  const directions = [-1, 0, 1].flatMap((dx) => [-1, 0, 1]
    .filter((dy) => dx !== 0 || dy !== 0).map((dy) => [dx, dy] as const));
  while (queue.length) {
    queue.sort((a, b) => a.cost - b.cost);
    const current = queue.shift()!.cell;
    if (current.col === target.col && current.row === target.row) {
      const path: CottageNavCell[] = [];
      let cursor = key(target);
      while (cursor !== key(start)) {
        const cell = cells.get(cursor);
        if (!cell) return null;
        path.unshift(cell);
        cursor = cameFrom.get(cursor)!;
      }
      return path;
    }
    for (const [dx, dy] of directions) {
      const next = { col: current.col + dx, row: current.row + dy };
      const nextKey = key(next);
      if (!inside(next) || blocked.has(nextKey)) continue;
      if (dx && dy && (blocked.has(key({ col: current.col + dx, row: current.row })) ||
        blocked.has(key({ col: current.col, row: current.row + dy })))) continue;
      const cost = (costs.get(key(current)) ?? 0) + (dx && dy ? 1.414 : 1);
      if (cost >= (costs.get(nextKey) ?? Infinity)) continue;
      costs.set(nextKey, cost);
      cameFrom.set(nextKey, key(current));
      cells.set(nextKey, next);
      const heuristic = Math.hypot(target.col - next.col, target.row - next.row);
      queue.push({ cell: next, cost: cost + heuristic });
    }
  }
  return null;
}

export function findCottageInteractionPath(
  start: CottageNavCell,
  placed: PlacedFurnitureItem,
  placements: PlacedFurnitureItem[],
): CottageNavCell[] | null {
  const blocked = getBlockedCottageCells(placements);
  const footprint = furnitureFootprint(placed.itemId, placed.rotation);
  const centerCol = placed.surface === 'wall-left' ? 0
    : placed.surface === 'wall-right' ? Math.min(15, placed.col * 4 + 3) : placed.col * 4 + 2;
  const centerRow = placed.surface === 'wall-left' ? Math.min(15, placed.col * 4 + 3)
    : placed.surface === 'wall-right' ? 0 : placed.row * 4 + 2;
  const width = footprint.width || 1;
  const depth = footprint.depth || 1;
  const firstCol = centerCol - Math.floor(width / 2);
  const firstRow = centerRow - Math.floor(depth / 2);
  const approach = new Map<string, CottageNavCell>();
  for (let dx = -1; dx <= width; dx += 1) {
    for (let dy = -1; dy <= depth; dy += 1) {
      if (dx !== -1 && dx !== width && dy !== -1 && dy !== depth) continue;
      const cell = { col: firstCol + dx, row: firstRow + dy };
      if (inside(cell) && !blocked.has(key(cell))) approach.set(key(cell), cell);
    }
  }
  const candidates = Array.from(approach.values()).sort((a, b) =>
    Math.hypot(a.col - start.col, a.row - start.row) - Math.hypot(b.col - start.col, b.row - start.row));
  let best: CottageNavCell[] | null = null;
  for (const target of candidates) {
    const path = findCottagePath(start, target, blocked);
    if (path && (!best || path.length < best.length)) best = path;
  }
  return best;
}
