import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import cottageInteriorImg from '../../assests/world/cottage-interior-storybook.png';
import { CompanionEmotion } from '../../companion/companionStates';
import { getFurnitureById } from '../../data/roomCatalog';
import {
  COMPANION_HOME_TILE,
  ROOM_GRID_SIZE,
  WALL_SLOT_COUNT,
  canPlaceFurnitureAt,
} from '../../engine/roomEngine';
import {
  AvatarIdentity,
  FurnitureItem,
  PlacedFurnitureItem,
  PlacementSurface,
} from '../../types/elucchi';
import { CompanionCharacter } from '../CompanionCharacter';
import { CompanionDialogue } from '../CompanionDialogue';
import { FurnitureArtworkGroup } from '../FurnitureSprite';
import { WorldCameraControls } from './WorldCameraControls';

interface RoomGeometry {
  svgWidth: number;
  svgHeight: number;
  floorCorners: [
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number },
    { x: number; y: number },
  ];
  wallHeight: number;
  itemScale: number;
  characterWidth: number;
}

interface RoomCamera {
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

const ROOM_GEOMETRY: RoomGeometry = {
  svgWidth: 1536,
  svgHeight: 1024,
  // Calibrated to the four visible floor corners in the approved illustration:
  // back, right, front, left. Bilinear interpolation follows the slight hand-painted
  // perspective asymmetry while retaining the existing 4x4 saved tile coordinates.
  floorCorners: [
    { x: 770, y: 390 },
    { x: 1518, y: 682 },
    { x: 770, y: 1004 },
    { x: 16, y: 608 },
  ],
  wallHeight: 360,
  itemScale: 1.85,
  characterWidth: 112,
};

const ROOM_CAMERA_MAX_SCALE = 1.75;

function tileToIso(
  col: number,
  row: number,
  geometry: RoomGeometry,
): { x: number; y: number } {
  const [back, right, front, left] = geometry.floorCorners;
  const u = col / ROOM_GRID_SIZE;
  const v = row / ROOM_GRID_SIZE;
  const backWeight = (1 - u) * (1 - v);
  const rightWeight = u * (1 - v);
  const frontWeight = u * v;
  const leftWeight = (1 - u) * v;
  return {
    x: back.x * backWeight + right.x * rightWeight + front.x * frontWeight + left.x * leftWeight,
    y: back.y * backWeight + right.y * rightWeight + front.y * frontWeight + left.y * leftWeight,
  };
}

function tileCenterIso(
  col: number,
  row: number,
  geometry: RoomGeometry,
): { x: number; y: number } {
  return tileToIso(col + 0.5, row + 0.5, geometry);
}

function wallSlotIso(
  surface: 'wall-left' | 'wall-right',
  slot: number,
  geometry: RoomGeometry,
): { x: number; y: number } {
  if (surface === 'wall-left') {
    const base = tileToIso(0, slot + 0.7, geometry);
    return {
      x: base.x + 18,
      y: base.y - geometry.wallHeight * 0.5,
    };
  }
  const base = tileToIso(slot + 0.7, 0, geometry);
  return {
    x: base.x - 18,
    y: base.y - geometry.wallHeight * 0.5,
  };
}

function getIsometricFlip(rotation?: number): number {
  if (!rotation) return 1;
  const normalized = ((rotation % 360) + 360) % 360;
  return normalized === 90 || normalized === 270 ? -1 : 1;
}

interface CottageInteriorCanvasProps {
  avatar: AvatarIdentity;
  emotion: CompanionEmotion;
  dialogueSeed: number;
  isSpeaking: boolean;
  gentleAnimationsEnabled: boolean;
  placements: PlacedFurnitureItem[];
  isEditing: boolean;
  pendingItem: FurnitureItem | null;
  selectedInstanceId: string | null;
  onSelectPlacedItem: (instanceId: string) => void;
  onSelectSlot: (surface: PlacementSurface, col: number, row: number) => void;
  onTapCompanion: () => void;
  onExitCottage: () => void;
}

export const CottageInteriorCanvas: React.FC<CottageInteriorCanvasProps> = ({
  avatar,
  emotion,
  dialogueSeed,
  isSpeaking,
  gentleAnimationsEnabled,
  placements,
  isEditing,
  pendingItem,
  selectedInstanceId,
  onSelectPlacedItem,
  onSelectSlot,
  onTapCompanion,
  onExitCottage,
}) => {
  const geometry = ROOM_GEOMETRY;
  const { svgWidth: SVG_W, svgHeight: SVG_H } = geometry;
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<SVGSVGElement | null>(null);
  const cameraRef = useRef<RoomCamera>({ x: 0, y: 0, scale: 1 });
  const minScaleRef = useRef(0.5);
  const dragGestureRef = useRef<DragGesture | null>(null);
  const suppressClickUntilRef = useRef(0);
  const cameraInitializedRef = useRef(false);

  const [zoomLimits, setZoomLimits] = useState({ canZoomIn: true, canZoomOut: true });
  const [companionTile, setCompanionTile] = useState(COMPANION_HOME_TILE);
  const [isCompanionWalking, setIsCompanionWalking] = useState(false);
  const [roomDialogue, setRoomDialogue] = useState<string | null>(null);
  const [showCompanionDialogue, setShowCompanionDialogue] = useState(false);
  const walkTimerRef = useRef<number | null>(null);
  const dialogueTimerRef = useRef<number | null>(null);
  const companionDialogueTimerRef = useRef<number | null>(null);

  const computeMinScale = useCallback(
    (width: number, height: number) => {
      if (!width || !height) return 0.5;
      return Math.min(
        ROOM_CAMERA_MAX_SCALE,
        Math.min(width / SVG_W, height / SVG_H) * 0.9,
      );
    },
    [SVG_H, SVG_W],
  );

  const clampCamera = useCallback(
    (camera: RoomCamera): RoomCamera => {
      const viewport = viewportRef.current;
      if (!viewport) return camera;
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      const minScale = computeMinScale(width, height);
      minScaleRef.current = minScale;
      const scale = Math.max(minScale, Math.min(ROOM_CAMERA_MAX_SCALE, camera.scale));
      const scaledWidth = SVG_W * scale;
      const scaledHeight = SVG_H * scale;
      return {
        scale,
        x:
          scaledWidth <= width
            ? (width - scaledWidth) / 2
            : Math.max(width - scaledWidth, Math.min(0, camera.x)),
        y:
          scaledHeight <= height
            ? (height - scaledHeight) / 2
            : Math.max(height - scaledHeight, Math.min(0, camera.y)),
      };
    },
    [SVG_H, SVG_W, computeMinScale],
  );

  const applyCamera = useCallback(
    (camera: RoomCamera) => {
      const next = clampCamera(camera);
      cameraRef.current = next;
      if (sceneRef.current) {
        sceneRef.current.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.scale})`;
      }
      setZoomLimits({
        canZoomIn: next.scale < ROOM_CAMERA_MAX_SCALE - 0.02,
        canZoomOut: next.scale > minScaleRef.current + 0.02,
      });
    },
    [clampCamera],
  );

  const getDefaultCamera = useCallback(
    (width: number, height: number): RoomCamera => {
      const isPhone = width < 768;
      const fitScale = Math.min(width / SVG_W, height / SVG_H, ROOM_CAMERA_MAX_SCALE);
      const scale = Math.min(
        ROOM_CAMERA_MAX_SCALE,
        fitScale * (isPhone ? 1.32 : 1),
      );
      return {
        x: width / 2 - (SVG_W / 2) * scale,
        y: height / 2 - (SVG_H / 2) * scale,
        scale,
      };
    },
    [SVG_H, SVG_W],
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
      if (dialogueTimerRef.current !== null) window.clearTimeout(dialogueTimerRef.current);
      if (companionDialogueTimerRef.current !== null) {
        window.clearTimeout(companionDialogueTimerRef.current);
      }
    },
    [],
  );

  const handleZoomByFactor = (factor: number) => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const width = viewport.clientWidth;
    const height = viewport.clientHeight;
    const current = cameraRef.current;
    const nextScale = Math.max(
      minScaleRef.current,
      Math.min(ROOM_CAMERA_MAX_SCALE, current.scale * factor),
    );
    const worldX = (width / 2 - current.x) / current.scale;
    const worldY = (height / 2 - current.y) / current.scale;
    applyCamera({
      scale: nextScale,
      x: width / 2 - worldX * nextScale,
      y: height / 2 - worldY * nextScale,
    });
  };

  const handleRecenter = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    applyCamera(getDefaultCamera(viewport.clientWidth, viewport.clientHeight));
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    handleZoomByFactor(event.deltaY < 0 ? 1.12 : 0.89);
  };

  const handleCameraPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (
      (event.target as Element).closest(
        '.room-panel-card, .arrange-sheet-toggle, .companion-interactive-wrap, .world-camera-controls, .cottage-back-btn',
      )
    ) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    dragGestureRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX - rect.left,
      startY: event.clientY - rect.top,
      cameraX: cameraRef.current.x,
      cameraY: cameraRef.current.y,
      moved: false,
    };
  };

  const handleCameraPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const gesture = dragGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = event.clientX - rect.left - gesture.startX;
    const dy = event.clientY - rect.top - gesture.startY;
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
    const gesture = dragGestureRef.current;
    if (gesture?.pointerId === event.pointerId && gesture.moved) {
      suppressClickUntilRef.current = Date.now() + 280;
    }
    dragGestureRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const companionPosition = tileCenterIso(companionTile.col, companionTile.row, geometry);
  const faceLeft =
    companionTile.col - companionTile.row <
    COMPANION_HOME_TILE.col - COMPANION_HOME_TILE.row;

  const moveCompanionTo = (col: number, row: number) => {
    if (isEditing || Date.now() < suppressClickUntilRef.current) return;
    const occupied = placements.some(
      (placed) => placed.surface === 'floor' && placed.col === col && placed.row === row,
    );
    if (occupied || (companionTile.col === col && companionTile.row === row)) return;
    setCompanionTile({ col, row });
    setIsCompanionWalking(true);
    if (walkTimerRef.current !== null) window.clearTimeout(walkTimerRef.current);
    walkTimerRef.current = window.setTimeout(() => setIsCompanionWalking(false), 450);
  };

  const handleTapCompanion = () => {
    if (isEditing || Date.now() < suppressClickUntilRef.current) return;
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

  const handleRoomObjectTap = (placed: PlacedFurnitureItem) => {
    if (Date.now() < suppressClickUntilRef.current) return;
    if (isEditing) {
      onSelectPlacedItem(placed.instanceId);
      return;
    }
    const objectPosition =
      placed.surface === 'wall-left' || placed.surface === 'wall-right'
        ? wallSlotIso(placed.surface, placed.col, geometry)
        : tileCenterIso(placed.col, placed.row, geometry);
    const openTiles = Array.from({ length: ROOM_GRID_SIZE })
      .flatMap((_, col) =>
        Array.from({ length: ROOM_GRID_SIZE }, (__, row) => ({ col, row })),
      )
      .filter(
        ({ col, row }) =>
          !placements.some(
            (item) => item.surface === 'floor' && item.col === col && item.row === row,
          ),
      );
    const nearestTile = openTiles.sort((a, b) => {
      const pointA = tileCenterIso(a.col, a.row, geometry);
      const pointB = tileCenterIso(b.col, b.row, geometry);
      return (
        Math.hypot(pointA.x - objectPosition.x, pointA.y - objectPosition.y) -
        Math.hypot(pointB.x - objectPosition.x, pointB.y - objectPosition.y)
      );
    })[0];
    if (nearestTile) moveCompanionTo(nearestTile.col, nearestTile.row);
    const itemName = getFurnitureById(placed.itemId)?.name ?? 'this cozy corner';
    setRoomDialogue(
      `I love my ${itemName.toLowerCase()}! It makes this cottage feel like home.`,
    );
    if (dialogueTimerRef.current !== null) window.clearTimeout(dialogueTimerRef.current);
    dialogueTimerRef.current = window.setTimeout(() => setRoomDialogue(null), 3200);
    onTapCompanion();
  };

  const rugItems = placements
    .filter((p) => p.surface === 'rug')
    .sort((a, b) => a.col + a.row - (b.col + b.row));

  const wallItems = placements.filter(
    (p) => p.surface === 'wall-left' || p.surface === 'wall-right',
  );

  const floorItems = placements
    .filter((p) => p.surface === 'floor')
    .sort((a, b) => {
      const aPosition = tileCenterIso(a.col, a.row, geometry);
      const bPosition = tileCenterIso(b.col, b.row, geometry);
      return aPosition.y - bPosition.y;
    });

  const companionDepth = companionPosition.y;
  const floorItemsBehind = floorItems.filter(
    (placed) => tileCenterIso(placed.col, placed.row, geometry).y < companionDepth,
  );
  const floorItemsInFront = floorItems.filter(
    (placed) => tileCenterIso(placed.col, placed.row, geometry).y >= companionDepth,
  );

  const renderFloorItem = (placed: PlacedFurnitureItem) => {
    if (!getFurnitureById(placed.itemId)) return null;
    const pos = tileCenterIso(placed.col, placed.row, geometry);
    const isSelected = isEditing && selectedInstanceId === placed.instanceId;
    const flip = getIsometricFlip(placed.rotation);
    return (
      <g
        key={placed.instanceId}
        transform={`translate(${pos.x}, ${pos.y}) scale(${geometry.itemScale * flip}, ${geometry.itemScale})`}
        className={`${isEditing ? 'iso-item-editable' : ''} ${isSelected ? 'is-selected' : ''}`}
        onClick={(event) => {
          event.stopPropagation();
          handleRoomObjectTap(placed);
        }}
      >
        <FurnitureArtworkGroup itemId={placed.itemId} />
        {isSelected && (
          <ellipse
            cx="0"
            cy="2"
            rx="24"
            ry="11"
            fill="none"
            stroke="#D9A54A"
            strokeWidth="2.4"
            strokeDasharray="4 2"
          />
        )}
      </g>
    );
  };

  const activePlacementIgnoreId = selectedInstanceId ?? undefined;

  return (
    <div
      ref={viewportRef}
      className="world-play-area cottage-interior-stage world-camera-viewport"
      onPointerDown={handleCameraPointerDown}
      onPointerMove={handleCameraPointerMove}
      onPointerUp={handleCameraPointerUp}
      onPointerCancel={handleCameraPointerUp}
      onWheel={handleWheel}
    >
      <button
        type="button"
        className="cottage-back-btn"
        onClick={(event) => {
          event.stopPropagation();
          onExitCottage();
        }}
      >
        <ArrowLeft size={15} />
        Back to Glade
      </button>

      <svg
        ref={sceneRef}
        width={SVG_W}
        height={SVG_H}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="world-landscape-svg cottage-room-scene world-camera-scene"
        style={{ transform: 'translate3d(0, 0, 0) scale(1)' }}
        role="group"
        aria-label={`${avatar.displayName}'s cozy isometric cottage interior`}
      >
        {/* Permanent room architecture from the approved illustration.
            Movable furniture, floor interaction, and Bramble render above it. */}
        <image
          href={cottageInteriorImg}
          x="0"
          y="0"
          width={SVG_W}
          height={SVG_H}
          preserveAspectRatio="none"
          pointerEvents="none"
        />

        {/* Walkable floor tiles */}
        {!isEditing &&
          Array.from({ length: ROOM_GRID_SIZE }).flatMap((_, col) =>
            Array.from({ length: ROOM_GRID_SIZE }).map((__, row) => {
              const t0 = tileToIso(col, row, geometry);
              const t1 = tileToIso(col + 1, row, geometry);
              const t2 = tileToIso(col + 1, row + 1, geometry);
              const t3 = tileToIso(col, row + 1, geometry);
              return (
                <polygon
                  key={`room-walk-${col}-${row}`}
                  points={`${t0.x},${t0.y} ${t1.x},${t1.y} ${t2.x},${t2.y} ${t3.x},${t3.y}`}
                  fill="rgba(255,255,255,0.001)"
                  stroke="transparent"
                  className="room-walk-tile"
                  onClick={() => moveCompanionTo(col, row)}
                />
              );
            }),
          )}

        {/* Arrange mode floor/rug placement grid */}
        {isEditing &&
          pendingItem &&
          (pendingItem.surface === 'floor' || pendingItem.surface === 'rug') &&
          Array.from({ length: ROOM_GRID_SIZE }).map((_, col) =>
            Array.from({ length: ROOM_GRID_SIZE }).map((__, row) => {
              const valid = canPlaceFurnitureAt(
                placements,
                pendingItem,
                col,
                row,
                activePlacementIgnoreId,
              );
              const t0 = tileToIso(col, row, geometry);
              const t1 = tileToIso(col + 1, row, geometry);
              const t2 = tileToIso(col + 1, row + 1, geometry);
              const t3 = tileToIso(col, row + 1, geometry);
              return (
                <polygon
                  key={`slot-${col}-${row}`}
                  points={`${t0.x},${t0.y} ${t1.x},${t1.y} ${t2.x},${t2.y} ${t3.x},${t3.y}`}
                  fill={valid ? 'rgba(242, 204, 116, 0.36)' : 'rgba(61, 42, 29, 0.08)'}
                  stroke={valid ? '#D9A54A' : 'rgba(61, 42, 29, 0.18)'}
                  strokeWidth={valid ? '1.6' : '0.8'}
                  style={{ cursor: valid ? 'pointer' : 'not-allowed' }}
                  onClick={() => {
                    if (valid && Date.now() >= suppressClickUntilRef.current) {
                      onSelectSlot(pendingItem.surface, col, row);
                    }
                  }}
                />
              );
            }),
          )}

        {/* Arrange mode wall slots */}
        {isEditing &&
          pendingItem &&
          (pendingItem.surface === 'wall-left' || pendingItem.surface === 'wall-right') &&
          Array.from({ length: WALL_SLOT_COUNT }).map((_, slot) => {
            const wallSurface = pendingItem.surface as 'wall-left' | 'wall-right';
            const valid = canPlaceFurnitureAt(
              placements,
              pendingItem,
              slot,
              0,
              activePlacementIgnoreId,
            );
            const pos = wallSlotIso(wallSurface, slot, geometry);
            return (
              <circle
                key={`wall-slot-${wallSurface}-${slot}`}
                cx={pos.x}
                cy={pos.y}
                r="14"
                fill={valid ? 'rgba(242, 204, 116, 0.55)' : 'rgba(61, 42, 29, 0.1)'}
                stroke={valid ? '#B77B20' : 'transparent'}
                strokeWidth="2"
                strokeDasharray="3 2"
                style={{ cursor: valid ? 'pointer' : 'default' }}
                onClick={() => {
                  if (valid && Date.now() >= suppressClickUntilRef.current) {
                    onSelectSlot(wallSurface, slot, 0);
                  }
                }}
              />
            );
          })}

        {/* Rugs */}
        {rugItems.map((placed) => {
          const pos = tileCenterIso(placed.col, placed.row, geometry);
          const isSelected = isEditing && selectedInstanceId === placed.instanceId;
          const flip = getIsometricFlip(placed.rotation);
          return (
            <g
              key={placed.instanceId}
              transform={`translate(${pos.x}, ${pos.y}) scale(${geometry.itemScale * flip}, ${geometry.itemScale})`}
              className={`${isEditing ? 'iso-item-editable' : ''} ${isSelected ? 'is-selected' : ''}`}
              onClick={(event) => {
                event.stopPropagation();
                handleRoomObjectTap(placed);
              }}
            >
              <FurnitureArtworkGroup itemId={placed.itemId} />
              {isSelected && (
                <ellipse
                  cx="0"
                  cy="0"
                  rx="29"
                  ry="15"
                  fill="none"
                  stroke="#D9A54A"
                  strokeWidth="2.4"
                  strokeDasharray="4 2"
                />
              )}
            </g>
          );
        })}

        {/* Wall Decor */}
        {wallItems.map((placed) => {
          const wallSurface = placed.surface as 'wall-left' | 'wall-right';
          const pos = wallSlotIso(wallSurface, placed.col, geometry);
          const isSelected = isEditing && selectedInstanceId === placed.instanceId;
          return (
            <g
              key={placed.instanceId}
              transform={`translate(${pos.x}, ${pos.y}) scale(${geometry.itemScale})`}
              className={`${isEditing ? 'iso-item-editable' : ''} ${isSelected ? 'is-selected' : ''}`}
              onClick={(event) => {
                event.stopPropagation();
                handleRoomObjectTap(placed);
              }}
            >
              <FurnitureArtworkGroup itemId={placed.itemId} />
              {isSelected && (
                <circle
                  cx="0"
                  cy="-4"
                  r="16"
                  fill="none"
                  stroke="#D9A54A"
                  strokeWidth="2.2"
                  strokeDasharray="4 2"
                />
              )}
            </g>
          );
        })}

        {/* Floor Furniture & Companion */}
        {floorItemsBehind.map(renderFloorItem)}
        <g
          style={{ transition: 'transform 420ms cubic-bezier(.2,.75,.25,1)' }}
          transform={`translate(${companionPosition.x}, ${companionPosition.y})`}
        >
          <foreignObject
            x={-geometry.characterWidth * 0.62}
            y={-geometry.characterWidth * 1.5}
            width={geometry.characterWidth * 1.25}
            height={geometry.characterWidth * 1.5}
          >
            <div className="cottage-avatar-anchor">
              <CompanionCharacter
                avatar={avatar}
                emotion={emotion}
                dialogueSeed={dialogueSeed}
                isSpeaking={isSpeaking}
                gentleAnimationsEnabled={gentleAnimationsEnabled}
                isWalking={isCompanionWalking}
                facingLeft={faceLeft}
                width={geometry.characterWidth}
                onTapCompanion={handleTapCompanion}
              />
            </div>
          </foreignObject>
          {roomDialogue && (
            <foreignObject x={-95} y={-220} width="230" height="68">
              <div className="room-object-dialogue" role="status" aria-live="polite">
                {roomDialogue}
              </div>
            </foreignObject>
          )}
        </g>
        {floorItemsInFront.map(renderFloorItem)}
      </svg>

      <WorldCameraControls
        onZoomIn={() => handleZoomByFactor(1.2)}
        onZoomOut={() => handleZoomByFactor(0.83)}
        onRecenter={handleRecenter}
        canZoomIn={zoomLimits.canZoomIn}
        canZoomOut={zoomLimits.canZoomOut}
      />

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
