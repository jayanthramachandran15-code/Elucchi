import cottageCutawayImg from '../../assests/world/cottage-cutaway.png';
import woodlandGladeMapImg from '../../assests/world/woodland-glade-map.png';

/**
 * World coordinate system matching the 4:3 hand-painted woodland glade map
 * (`woodland-glade-map.png` 1152x864 scaled cleanly to 1600x1200).
 */
export const WORLD_WIDTH = 1600;
export const WORLD_HEIGHT = 1200;

export const WORLD_ASSETS = {
  map: woodlandGladeMapImg,
  cottage: cottageCutawayImg,
} as const;

export const CLEARING_GRID = {
  characterWidth: 108,
} as const;

export const COTTAGE_PLACEMENT = {
  x: 478,
  y: 158,
  width: 612,
  height: 610,
} as const;

/**
 * Outdoor companion home position on the sunlit cobblestone path in front of
 * the cottage porch steps (completely clear of walls, trees, and water).
 */
export const OUTDOOR_COMPANION_HOME = { x: 648, y: 748 };

/**
 * Walkable outdoor ground polygon (sunlit clearing + cobblestone path + bridge approach)
 * so the companion never walks onto the cottage roof/walls, trees, or stream.
 */
export const OUTDOOR_WALKABLE_POLYGON: Array<{ x: number; y: number }> = [
  { x: 470, y: 695 },
  { x: 625, y: 660 },
  { x: 820, y: 695 },
  { x: 935, y: 765 },
  { x: 855, y: 900 },
  { x: 705, y: 1095 },
  { x: 495, y: 1090 },
  { x: 468, y: 860 },
];

export interface OutdoorHotspot {
  id: 'bridge' | 'garden';
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  walkTarget: { x: number; y: number };
  dialogue: string;
}

export const OUTDOOR_HOTSPOTS: OutdoorHotspot[] = [
  {
    id: 'bridge',
    label: 'Inspect wooden bridge and stream',
    x: 915,
    y: 720,
    width: 340,
    height: 220,
    walkTarget: { x: 885, y: 805 },
    dialogue: 'The forest stream is crystal clear today—I love watching ripples drift under the wooden bridge.',
  },
  {
    id: 'garden',
    label: 'Inspect woodland wildflowers',
    x: 280,
    y: 660,
    width: 240,
    height: 230,
    walkTarget: { x: 515, y: 775 },
    dialogue: 'The clover, ferns, and wildflowers along the path are thriving in this golden sunlight!',
  },
];

export function isPointInPolygon(
  point: { x: number; y: number },
  polygon: Array<{ x: number; y: number }>,
): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].x;
    const yi = polygon[i].y;
    const xj = polygon[j].x;
    const yj = polygon[j].y;
    const intersect =
      yi > point.y !== yj > point.y &&
      point.x < ((xj - xi) * (point.y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}
