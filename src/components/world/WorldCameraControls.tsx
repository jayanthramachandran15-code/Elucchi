import React from 'react';
import { LocateFixed, Minus, Plus } from 'lucide-react';

interface WorldCameraControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onRecenter: () => void;
  canZoomIn: boolean;
  canZoomOut: boolean;
}

export const WorldCameraControls: React.FC<WorldCameraControlsProps> = ({
  onZoomIn,
  onZoomOut,
  onRecenter,
  canZoomIn,
  canZoomOut,
}) => {
  return (
    <div
      className="world-camera-controls"
      role="group"
      aria-label="World camera controls"
      onPointerDown={(event) => event.stopPropagation()}
    >
      <button
        type="button"
        onClick={onZoomIn}
        disabled={!canZoomIn}
        aria-label="Zoom in"
        title="Zoom in"
      >
        <Plus size={18} />
      </button>
      <button
        type="button"
        onClick={onZoomOut}
        disabled={!canZoomOut}
        aria-label="Zoom out"
        title="Zoom out"
      >
        <Minus size={18} />
      </button>
      <button
        type="button"
        onClick={onRecenter}
        aria-label="Recenter camera"
        title="Recenter camera"
      >
        <LocateFixed size={17} />
      </button>
    </div>
  );
};
