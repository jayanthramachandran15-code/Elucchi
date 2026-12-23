import foundation from '../../assests/world/cottage-architecture-foundation.png';
import { COTTAGE_FLOOR_CORNERS } from '../../engine/cottageGeometry';

export interface CottageArchitectureLayer {
  id: string;
  image: string;
  x: number;
  y: number;
  width: number;
  height: number;
  transform?: string;
}

/** One transparent, scene-aligned fixed foundation; interactive objects stay separate. */
export const COTTAGE_ARCHITECTURE_LAYERS: CottageArchitectureLayer[] = [
  { id: 'complete-cottage-foundation', image: foundation, x: 0, y: 0, width: 1536, height: 1024 },
];

export { COTTAGE_FLOOR_CORNERS };
