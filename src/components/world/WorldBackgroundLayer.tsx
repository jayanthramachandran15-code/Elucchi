import React from 'react';
import {
  COTTAGE_PLACEMENT,
  WORLD_ASSETS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './worldLayout';

interface WorldBackgroundLayerProps {
  gentleAnimationsEnabled: boolean;
}

const FIREFLIES = [
  { id: 'ff-1', left: '24%', top: '34%', delay: '0s', duration: '6.5s' },
  { id: 'ff-2', left: '38%', top: '58%', delay: '1.2s', duration: '7.4s' },
  { id: 'ff-3', left: '61%', top: '42%', delay: '2.1s', duration: '6.8s' },
  { id: 'ff-4', left: '72%', top: '66%', delay: '0.7s', duration: '8.1s' },
  { id: 'ff-5', left: '52%', top: '28%', delay: '3.0s', duration: '7.2s' },
  { id: 'ff-6', left: '81%', top: '52%', delay: '1.8s', duration: '6.9s' },
];

const FALLING_LEAVES = [
  { id: 'leaf-1', left: '18%', delay: '0s', duration: '11s' },
  { id: 'leaf-2', left: '44%', delay: '3.4s', duration: '12.5s' },
  { id: 'leaf-3', left: '73%', delay: '6.2s', duration: '10.8s' },
  { id: 'leaf-4', left: '86%', delay: '1.9s', duration: '13.2s' },
];

const STREAM_SHIMMERS = [
  { id: 'shim-1', left: '64%', top: '52%', width: 58, delay: '0s' },
  { id: 'shim-2', left: '58%', top: '60%', width: 72, delay: '1.1s' },
  { id: 'shim-3', left: '75%', top: '76%', width: 84, delay: '0.6s' },
  { id: 'shim-4', left: '81%', top: '85%', width: 68, delay: '1.8s' },
];

export const WorldBackgroundLayer: React.FC<WorldBackgroundLayerProps> = ({
  gentleAnimationsEnabled,
}) => {
  return (
    <div
      className="world-art-layer"
      style={{ width: WORLD_WIDTH, height: WORLD_HEIGHT }}
      aria-hidden="true"
    >
      {/* Full-bleed hand-painted isometric woodland glade map */}
      <img
        src={WORLD_ASSETS.map}
        alt=""
        className="world-map-base-img"
        draggable={false}
        loading="eager"
        decoding="async"
      />

      {/* Soft ground shadow & warm hearth glow beneath the cottage */}
      <div
        className="world-cottage-shadow"
        style={{
          left: COTTAGE_PLACEMENT.x + 64,
          top: COTTAGE_PLACEMENT.y + 390,
          width: 495,
          height: 195,
        }}
      />

      {/* Hand-painted fantasy cottage seated naturally in the clearing */}
      <img
        src={WORLD_ASSETS.cottage}
        alt="Companion's woodland cottage"
        className="world-cottage-img"
        style={{
          left: COTTAGE_PLACEMENT.x,
          top: COTTAGE_PLACEMENT.y,
          width: COTTAGE_PLACEMENT.width,
          height: COTTAGE_PLACEMENT.height,
        }}
        draggable={false}
        loading="eager"
        decoding="async"
      />

      {/* Subtle warm porch lantern glow */}
      <span
        className={`world-porch-lantern-glow ${gentleAnimationsEnabled ? 'is-animated' : ''}`}
        style={{
          left: COTTAGE_PLACEMENT.x + 150,
          top: COTTAGE_PLACEMENT.y + 358,
        }}
      />

      {/* Warm golden sunbeam wash */}
      <div className="world-sunbeams-overlay" />

      {/* Subtle ambient animations (stream highlights, fireflies, drifting leaves) */}
      {gentleAnimationsEnabled && (
        <>
          <div className="world-stream-shimmers">
            {STREAM_SHIMMERS.map((shimmer) => (
              <span
                key={shimmer.id}
                className="world-stream-shimmer"
                style={{
                  left: shimmer.left,
                  top: shimmer.top,
                  width: shimmer.width,
                  animationDelay: shimmer.delay,
                }}
              />
            ))}
          </div>

          <div className="world-fireflies-layer">
            {FIREFLIES.map((ff) => (
              <span
                key={ff.id}
                className="world-firefly"
                style={{
                  left: ff.left,
                  top: ff.top,
                  animationDelay: ff.delay,
                  animationDuration: ff.duration,
                }}
              />
            ))}
          </div>

          <div className="world-leaves-layer">
            {FALLING_LEAVES.map((leaf) => (
              <span
                key={leaf.id}
                className="world-falling-leaf"
                style={{
                  left: leaf.left,
                  animationDelay: leaf.delay,
                  animationDuration: leaf.duration,
                }}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
