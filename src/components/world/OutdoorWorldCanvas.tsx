import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DoorOpen } from 'lucide-react';
import { CompanionEmotion } from '../../companion/companionStates';
import { AvatarIdentity } from '../../types/elucchi';
import { CompanionDialogue } from '../CompanionDialogue';
import { WorldBackgroundLayer } from './WorldBackgroundLayer';
import { WorldCameraControls } from './WorldCameraControls';
import { WorldCompanionLayer } from './WorldCompanionLayer';
import { WorldForegroundLayer } from './WorldForegroundLayer';
import {
  COTTAGE_PLACEMENT,
  OUTDOOR_COMPANION_HOME,
  OUTDOOR_HOTSPOTS,
  OUTDOOR_WALKABLE_POLYGON,
  OutdoorHotspot,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  isPointInPolygon,
} from './worldLayout';

interface WorldCamera {
  x: number;
  y: number;
  scale: number;
}

interface DragGesture {
  pointerId: number;
  startX: number;
  startY: number;
  cameraX: number;
  cameraY: number;
  moved: boolean;
}

interface PinchGesture {
  startDist: number;
  startScale: number;
  worldCenterX: number;
  worldCenterY: number;
}

const CAMERA_MAX_SCALE = 2.2;
const WORLD_FOCUS_CENTER = { x: 745, y: 560 };

interface OutdoorWorldCanvasProps {
  avatar: AvatarIdentity;
  emotion: CompanionEmotion;
  dialogueSeed: number;
  isSpeaking: boolean;
  gentleAnimationsEnabled: boolean;
  onTapCompanion: () => void;
  onEnterArrange: () => void;
  onEnterCottage: () => void;
}

export const OutdoorWorldCanvas: React.FC<OutdoorWorldCanvasProps> = ({
  avatar,
  emotion,
  dialogueSeed,
  isSpeaking,
  gentleAnimationsEnabled,
  onTapCompanion,
  onEnterArrange,
  onEnterCottage,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const cameraRef = useRef<WorldCamera>({ x: 0, y: 0, scale: 1 });
  const minScaleRef = useRef(0.5);
  const dragGestureRef = useRef<DragGesture | null>(null);
  const pinchGestureRef = useRef<PinchGesture | null>(null);
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const suppressClickUntilRef = useRef(0);
  const cameraInitializedRef = useRef(false);

  const [zoomLimits, setZoomLimits] = useState({ canZoomIn: true, canZoomOut: true });
  const [companionPos, setCompanionPos] = useState(OUTDOOR_COMPANION_HOME);
  const [facingLeft, setFacingLeft] = useState(false);
  const [isCompanionWalking, setIsCompanionWalking] = useState(false);
  const [outdoorDialogue, setOutdoorDialogue] = useState<string | null>(null);
  const [showCompanionDialogue, setShowCompanionDialogue] = useState(false);

  const walkTimerRef = useRef<number | null>(null);
  const outdoorDialogueTimerRef = useRef<number | null>(null);
  const companionDialogueTimerRef = useRef<number | null>(null);

  const computeMinScale = useCallback((width: number, height: number) => {
    if (!width || !height) return 0.5;
    return Math.min(
      CAMERA_MAX_SCALE,
      Math.max(width / WORLD_WIDTH, height / WORLD_HEIGHT),
    );
  }, []);

  const clampCamera = useCallback(
    (camera: WorldCamera): WorldCamera => {
      const viewport = viewportRef.current;
      if (!viewport) return camera;
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      const minScale = computeMinScale(width, height);
      minScaleRef.current = minScale;
      const scale = Math.max(minScale, Math.min(CAMERA_MAX_SCALE, camera.scale));
      const scaledWidth = WORLD_WIDTH * scale;
      const scaledHeight = WORLD_HEIGHT * scale;

      const x =
        scaledWidth <= width
          ? (width - scaledWidth) / 2
          : Math.max(width - scaledWidth, Math.min(0, camera.x));
      const y =
        scaledHeight <= height
          ? (height - scaledHeight) / 2
          : Math.max(height - scaledHeight, Math.min(0, camera.y));

      return { x, y, scale };
    },
    [computeMinScale],
  );

  const applyCamera = useCallback(
    (camera: WorldCamera) => {
      const next = clampCamera(camera);
      cameraRef.current = next;
      if (sceneRef.current) {
        sceneRef.current.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.scale})`;
      }
      setZoomLimits({
        canZoomIn: next.scale < CAMERA_MAX_SCALE - 0.02,
        canZoomOut: next.scale > minScaleRef.current + 0.02,
      });
    },
    [clampCamera],
  );

  const getDefaultCamera = useCallback(
    (width: number, height: number): WorldCamera => {
      const minScale = computeMinScale(width, height);
      const isPhone = width < 768;
      const preferredScale = isPhone
        ? Math.max(minScale, 0.72)
        : Math.max(minScale, Math.min(1.0, (width / WORLD_WIDTH) * 1.05));
      const scale = Math.min(CAMERA_MAX_SCALE, preferredScale);
      return {
        x: width / 2 - WORLD_FOCUS_CENTER.x * scale,
        y: height / 2 - WORLD_FOCUS_CENTER.y * scale,
        scale,
      };
    },
    [computeMinScale],
  );

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const resizeObserver = new ResizeObserver(() => {
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      if (!width || !height) return;

      if (!cameraInitializedRef.current) {
        cameraInitializedRef.current = true;
        applyCamera(getDefaultCamera(width, height));
      } else {
        applyCamera(cameraRef.current);
      }
    });

    resizeObserver.observe(viewport);
    return () => resizeObserver.disconnect();
  }, [applyCamera, getDefaultCamera]);

  useEffect(
    () => () => {
      if (walkTimerRef.current !== null) window.clearTimeout(walkTimerRef.current);
      if (outdoorDialogueTimerRef.current !== null) {
        window.clearTimeout(outdoorDialogueTimerRef.current);
      }
      if (companionDialogueTimerRef.current !== null) {
        window.clearTimeout(companionDialogueTimerRef.current);
      }
    },
    [],
  );

  const zoomAtPoint = useCallback(
    (nextScale: number, clientX: number, clientY: number) => {
      const viewport = viewportRef.current;
      if (!viewport) return;
      const rect = viewport.getBoundingClientRect();
      const vx = clientX - rect.left;
      const vy = clientY - rect.top;
      const current = cameraRef.current;
      const clampedScale = Math.max(
        minScaleRef.current,
        Math.min(CAMERA_MAX_SCALE, nextScale),
      );
      const worldX = (vx - current.x) / current.scale;
      const worldY = (vy - current.y) / current.scale;
      applyCamera({
        scale: clampedScale,
        x: vx - worldX * clampedScale,
        y: vy - worldY * clampedScale,
      });
    },
    [applyCamera],
  );

  const handleZoomByFactor = (factor: number) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const rect = viewport.getBoundingClientRect();
    zoomAtPoint(
      cameraRef.current.scale * factor,
      rect.left + rect.width / 2,
      rect.top + rect.height / 2,
    );
  };

  const handleRecenterCamera = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    applyCamera(getDefaultCamera(viewport.clientWidth, viewport.clientHeight));
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    const factor = event.deltaY < 0 ? 1.12 : 0.89;
    zoomAtPoint(cameraRef.current.scale * factor, event.clientX, event.clientY);
  };

  const handleCameraPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (
      (event.target as Element).closest(
        '.world-camera-controls, .cottage-enter-hotspot, .cottage-arrange-entry',
      )
    ) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    activePointersRef.current.set(event.pointerId, { x: px, y: py });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const current = cameraRef.current;
      pinchGestureRef.current = {
        startDist: Math.max(1, dist),
        startScale: current.scale,
        worldCenterX: (midX - current.x) / current.scale,
        worldCenterY: (midY - current.y) / current.scale,
      };
      dragGestureRef.current = null;
      suppressClickUntilRef.current = Date.now() + 300;
      return;
    }

    if ((event.target as Element).closest('.companion-interactive-wrap')) {
      return;
    }

    dragGestureRef.current = {
      pointerId: event.pointerId,
      startX: px,
      startY: py,
      cameraX: cameraRef.current.x,
      cameraY: cameraRef.current.y,
      moved: false,
    };
  };

  const handleCameraPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;

    if (activePointersRef.current.has(event.pointerId)) {
      activePointersRef.current.set(event.pointerId, { x: px, y: py });
    }

    if (pinchGestureRef.current && activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const midX = (pts[0].x + pts[1].x) / 2;
      const midY = (pts[0].y + pts[1].y) / 2;
      const pinch = pinchGestureRef.current;
      const nextScale = Math.max(
        minScaleRef.current,
        Math.min(CAMERA_MAX_SCALE, pinch.startScale * (dist / pinch.startDist)),
      );
      applyCamera({
        scale: nextScale,
        x: midX - pinch.worldCenterX * nextScale,
        y: midY - pinch.worldCenterY * nextScale,
      });
      suppressClickUntilRef.current = Date.now() + 300;
      event.preventDefault();
      return;
    }

    const gesture = dragGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const dx = px - gesture.startX;
    const dy = py - gesture.startY;
    if (Math.hypot(dx, dy) > 5 && !gesture.moved) {
      gesture.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!gesture.moved) return;

    applyCamera({
      ...cameraRef.current,
      x: gesture.cameraX + dx,
      y: gesture.cameraY + dy,
    });
    event.preventDefault();
  };

  const handleCameraPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(event.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchGestureRef.current = null;
    }

    const gesture = dragGestureRef.current;
    if (gesture?.pointerId === event.pointerId && gesture.moved) {
      suppressClickUntilRef.current = Date.now() + 280;
    }
    dragGestureRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const handleSceneClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (Date.now() < suppressClickUntilRef.current) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    const rect = viewport.getBoundingClientRect();
    const current = cameraRef.current;
    const worldX = (event.clientX - rect.left - current.x) / current.scale;
    const worldY = (event.clientY - rect.top - current.y) / current.scale;

    if (isPointInPolygon({ x: worldX, y: worldY }, OUTDOOR_WALKABLE_POLYGON)) {
      setFacingLeft(worldX < companionPos.x);
      setCompanionPos({ x: worldX, y: worldY });
      setIsCompanionWalking(true);
      if (walkTimerRef.current !== null) window.clearTimeout(walkTimerRef.current);
      walkTimerRef.current = window.setTimeout(() => setIsCompanionWalking(false), 450);
    }
  };

  const handleTapCompanion = () => {
    if (Date.now() < suppressClickUntilRef.current) return;
    onTapCompanion();
    setShowCompanionDialogue(true);
    if (companionDialogueTimerRef.current !== null) {
      window.clearTimeout(companionDialogueTimerRef.current);
    }
    companionDialogueTimerRef.current = window.setTimeout(() => {
      setShowCompanionDialogue(false);
      companionDialogueTimerRef.current = null;
    }, 3600);
  };

  const handleHotspotClick = (
    event: React.MouseEvent<HTMLButtonElement>,
    hotspot: OutdoorHotspot,
  ) => {
    event.stopPropagation();
    if (Date.now() < suppressClickUntilRef.current) return;
    setFacingLeft(hotspot.walkTarget.x < companionPos.x);
    setCompanionPos(hotspot.walkTarget);
    setIsCompanionWalking(true);
    if (walkTimerRef.current !== null) window.clearTimeout(walkTimerRef.current);
    walkTimerRef.current = window.setTimeout(() => setIsCompanionWalking(false), 450);

    setOutdoorDialogue(hotspot.dialogue);
    if (outdoorDialogueTimerRef.current !== null) {
      window.clearTimeout(outdoorDialogueTimerRef.current);
    }
    outdoorDialogueTimerRef.current = window.setTimeout(
      () => setOutdoorDialogue(null),
      3400,
    );
    onTapCompanion();
  };

  const handleCottageClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (Date.now() < suppressClickUntilRef.current) return;
    onEnterCottage();
  };

  return (
    <div
      ref={viewportRef}
      className="world-play-area world-camera-viewport"
      onPointerDown={handleCameraPointerDown}
      onPointerMove={handleCameraPointerMove}
      onPointerUp={handleCameraPointerUp}
      onPointerCancel={handleCameraPointerUp}
      onWheel={handleWheel}
      onClick={handleSceneClick}
      role="region"
      aria-label={`${avatar.displayName}'s woodland glade`}
    >
      <div
        ref={sceneRef}
        className="world-camera-scene"
        style={{
          width: WORLD_WIDTH,
          height: WORLD_HEIGHT,
          transform: 'translate3d(0, 0, 0) scale(1)',
        }}
      >
        <WorldBackgroundLayer gentleAnimationsEnabled={gentleAnimationsEnabled} />

        {/* Tappable cottage entrance hotspot */}
        <button
          type="button"
          className="cottage-enter-hotspot"
          style={{
            left: COTTAGE_PLACEMENT.x + 85,
            top: COTTAGE_PLACEMENT.y + 115,
            width: 440,
            height: 430,
          }}
          onClick={handleCottageClick}
          aria-label={`Enter ${avatar.displayName}'s cottage interior`}
        >
          <span className="cottage-enter-badge">
            <DoorOpen size={15} />
            Enter Cottage
          </span>
        </button>

        {/* Interactive outdoor scenery hotspots (bridge/stream & garden) */}
        {OUTDOOR_HOTSPOTS.map((hotspot) => (
          <button
            key={hotspot.id}
            type="button"
            className="world-scenery-hotspot"
            style={{
              left: hotspot.x,
              top: hotspot.y,
              width: hotspot.width,
              height: hotspot.height,
            }}
            onClick={(event) => handleHotspotClick(event, hotspot)}
            aria-label={hotspot.label}
          />
        ))}

        <WorldCompanionLayer
          avatar={avatar}
          emotion={emotion}
          dialogueSeed={dialogueSeed}
          isSpeaking={isSpeaking}
          gentleAnimationsEnabled={gentleAnimationsEnabled}
          position={companionPos}
          isWalking={isCompanionWalking}
          facingLeft={facingLeft}
          roomDialogue={outdoorDialogue}
          onTapCompanion={handleTapCompanion}
        />

        <WorldForegroundLayer />
      </div>

      <WorldCameraControls
        onZoomIn={() => handleZoomByFactor(1.2)}
        onZoomOut={() => handleZoomByFactor(0.83)}
        onRecenter={handleRecenterCamera}
        canZoomIn={zoomLimits.canZoomIn}
        canZoomOut={zoomLimits.canZoomOut}
      />

      <button type="button" className="cottage-arrange-entry" onClick={onEnterArrange}>
        Arrange Cottage
      </button>

      {showCompanionDialogue && (
        <div className="world-companion-dialogue-overlay">
          <CompanionDialogue
            avatarId={avatar.id}
            emotion={emotion}
            dialogueSeed={dialogueSeed}
            isSpeaking={isSpeaking}
          />
        </div>
      )}
    </div>
  );
};
