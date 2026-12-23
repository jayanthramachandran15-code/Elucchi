export interface CottagePoint {
  x: number;
  y: number;
}

/** Visible floor quad in the 1536 × 1024 foundation artwork, clockwise. */
export const COTTAGE_FLOOR_CORNERS: [CottagePoint, CottagePoint, CottagePoint, CottagePoint] = [
  { x: 696, y: 455 }, // back wall corner
  { x: 1448, y: 724 }, // right wall / entry end
  { x: 784, y: 1010 }, // front tip
  { x: 94, y: 706 }, // left wall end
];

/** Ground contact areas of the fixed fireplace, bookcase, and entry. */
export const COTTAGE_FIXED_COLLISION_POLYGONS: CottagePoint[][] = [
  // Fireplace hearth and stone base.
  [{ x: 688, y: 478 }, { x: 990, y: 532 }, { x: 1004, y: 620 }, { x: 704, y: 612 }],
  // Built-in bookcase plinth.
  [{ x: 1004, y: 574 }, { x: 1190, y: 625 }, { x: 1182, y: 681 }, { x: 1000, y: 643 }],
  // Door threshold and the stone feet of the entry frame.
  [{ x: 1236, y: 608 }, { x: 1448, y: 670 }, { x: 1448, y: 759 }, { x: 1272, y: 720 }],
];

/** Non-walkable decorative mats already painted into the architecture image. */
export const COTTAGE_FIXED_RUG_POLYGONS: CottagePoint[][] = [
  [{ x: 612, y: 566 }, { x: 896, y: 626 }, { x: 902, y: 659 }, { x: 628, y: 598 }],
  [{ x: 1278, y: 669 }, { x: 1374, y: 696 }, { x: 1368, y: 719 }, { x: 1272, y: 692 }],
];
