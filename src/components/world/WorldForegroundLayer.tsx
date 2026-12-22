import React from 'react';
import { WORLD_HEIGHT, WORLD_WIDTH } from './worldLayout';

/**
 * Subtle foreground depth vignette / sunlit canopy framing that stays strictly
 * inside the 1600x1200 world bounds without pasting duplicate tree assets.
 */
export const WorldForegroundLayer: React.FC = () => {
  return (
    <div
      className="world-foreground-layer"
      style={{ width: WORLD_WIDTH, height: WORLD_HEIGHT }}
      aria-hidden="true"
    >
      <div className="world-canopy-vignette" />
    </div>
  );
};
