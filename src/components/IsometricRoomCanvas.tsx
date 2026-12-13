import React, { useEffect, useRef, useState } from 'react';
import { CompanionEmotion } from '../companion/companionStates';
import { getFurnitureById } from '../data/roomCatalog';
import {
  COMPANION_HOME_TILE,
  ROOM_GRID_SIZE,
  WALL_SLOT_COUNT,
  canPlaceFurnitureAt,
} from '../engine/roomEngine';
import {
  AvatarIdentity,
  FurnitureItem,
  PlacedFurnitureItem,
  PlacementSurface,
} from '../types/elucchi';
import { CompanionCharacter } from './CompanionCharacter';
import { CompanionDialogue } from './CompanionDialogue';
import { FurnitureArtworkGroup } from './FurnitureSprite';

interface RoomGeometry {
  svgWidth: number;
  svgHeight: number;
  originX: number;
  originY: number;
  halfW: number;
  halfH: number;
  wallHeight: number;
  itemScale: number;
  characterWidth: number;
  windowScale: number;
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
  svgWidth: 1320,
  svgHeight: 720,
  originX: 660,
  originY: 70,
  halfW: 145,
  halfH: 72.5,
  wallHeight: 90,
  itemScale: 1.85,
  characterWidth: 112,
  windowScale: 1.8,
};
const ROOM_CAMERA_MAX_SCALE = 1.28;

function tileToIso(col: number, row: number, geometry: RoomGeometry): { x: number; y: number } {
  return {
    x: geometry.originX + (col - row) * geometry.halfW,
    y: geometry.originY + (col + row) * geometry.halfH,
  };
}

function tileCenterIso(col: number, row: number, geometry: RoomGeometry): { x: number; y: number } {
  return tileToIso(col + 0.5, row + 0.5, geometry);
}

function wallSlotIso(surface: 'wall-left' | 'wall-right', slot: number, geometry: RoomGeometry): { x: number; y: number } {
  if (surface === 'wall-left') {
    const base = tileToIso(0, slot + 0.7, geometry);
    return { x: base.x + geometry.halfW * 0.1, y: base.y - geometry.wallHeight * 0.62 };
  }
  const base = tileToIso(slot + 0.7, 0, geometry);
  return { x: base.x - geometry.halfW * 0.1, y: base.y - geometry.wallHeight * 0.62 };
}

interface IsometricRoomCanvasProps {
  avatar: AvatarIdentity;
  emotion: CompanionEmotion;
  dialogueSeed: number;
  isSpeaking: boolean;
  gentleAnimationsEnabled: boolean;
  placements: PlacedFurnitureItem[];
  isEditing: boolean;
  /** Item waiting to be placed or moved */
  pendingItem: FurnitureItem | null;
  selectedInstanceId: string | null;
  onSelectPlacedItem: (instanceId: string) => void;
  onSelectSlot: (surface: PlacementSurface, col: number, row: number) => void;
  onTapCompanion: () => void;
}

export const IsometricRoomCanvas: React.FC<IsometricRoomCanvasProps> = ({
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
}) => {
  const geometry = ROOM_GEOMETRY;
  const { svgWidth: SVG_W, svgHeight: SVG_H, wallHeight: WALL_H } = geometry;
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<SVGSVGElement | null>(null);
  const cameraRef = useRef<RoomCamera>({ x: 0, y: 0, scale: 1 });
  const dragGestureRef = useRef<DragGesture | null>(null);
  const suppressClickUntilRef = useRef(0);
  const cameraInitializedRef = useRef(false);
  const [companionTile, setCompanionTile] = useState(COMPANION_HOME_TILE);
  const [isCompanionWalking, setIsCompanionWalking] = useState(false);
  const [roomDialogue, setRoomDialogue] = useState<string | null>(null);
  const [showCompanionDialogue, setShowCompanionDialogue] = useState(false);
  const walkTimerRef = useRef<number | null>(null);
  const dialogueTimerRef = useRef<number | null>(null);
  const companionDialogueTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const clampCamera = (camera: RoomCamera): RoomCamera => {
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      const scaledWidth = SVG_W * camera.scale;
      const scaledHeight = SVG_H * camera.scale;
      return {
        ...camera,
        x: scaledWidth <= width ? (width - scaledWidth) / 2 : Math.max(width - scaledWidth, Math.min(0, camera.x)),
        y: scaledHeight <= height ? (height - scaledHeight) / 2 : Math.max(height - scaledHeight, Math.min(0, camera.y)),
      };
    };

    const applyCamera = (camera: RoomCamera) => {
      const next = clampCamera(camera);
      cameraRef.current = next;
      if (sceneRef.current) {
        sceneRef.current.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.scale})`;
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      const width = viewport.clientWidth;
      const height = viewport.clientHeight;
      if (!width || !height) return;

      if (!cameraInitializedRef.current) {
        cameraInitializedRef.current = true;
        const isPhone = width < 768;
        const fitScale = Math.min(width / SVG_W, height / SVG_H, ROOM_CAMERA_MAX_SCALE);
        const scale = isPhone ? 1 : fitScale;
        const companionHome = tileCenterIso(COMPANION_HOME_TILE.col, COMPANION_HOME_TILE.row, geometry);
        applyCamera({
          x: width / 2 - companionHome.x * scale,
          y: height / 2 - companionHome.y * scale,
          scale,
        });
      } else {
        applyCamera(cameraRef.current);
      }
    });

    resizeObserver.observe(viewport);
    return () => resizeObserver.disconnect();
  }, [SVG_H, SVG_W, geometry]);

  useEffect(() => () => {
    if (walkTimerRef.current !== null) window.clearTimeout(walkTimerRef.current);
    if (dialogueTimerRef.current !== null) window.clearTimeout(dialogueTimerRef.current);
    if (companionDialogueTimerRef.current !== null) window.clearTimeout(companionDialogueTimerRef.current);
  }, []);

  const handleCameraPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if ((event.target as Element).closest('.room-panel-card, .arrange-sheet-toggle, .companion-interactive-wrap')) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const gesture: DragGesture = {
      pointerId: event.pointerId,
      startX: event.clientX - rect.left,
      startY: event.clientY - rect.top,
      cameraX: cameraRef.current.x,
      cameraY: cameraRef.current.y,
      moved: false,
    };
    dragGestureRef.current = gesture;
  };

  const handleCameraPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const gesture = dragGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const pointerX = event.clientX - rect.left;
    const pointerY = event.clientY - rect.top;
    const dx = pointerX - gesture.startX;
    const dy = pointerY - gesture.startY;
    if (Math.hypot(dx, dy) > 4 && !gesture.moved) {
      gesture.moved = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (!gesture.moved) return;

    const next = { ...cameraRef.current, x: gesture.cameraX + dx, y: gesture.cameraY + dy };
    cameraRef.current = next;
    if (sceneRef.current) {
      sceneRef.current.style.transform = `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.scale})`;
    }
    event.preventDefault();
  };

  const handleCameraPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const gesture = dragGestureRef.current;
    if (gesture?.pointerId === event.pointerId && gesture.moved) {
      suppressClickUntilRef.current = Date.now() + 280;
      const viewport = viewportRef.current;
      if (viewport && sceneRef.current) {
        const rect = viewport.getBoundingClientRect();
        const scale = cameraRef.current.scale;
        const scaledWidth = SVG_W * scale;
        const scaledHeight = SVG_H * scale;
        const x = scaledWidth <= rect.width
          ? (rect.width - scaledWidth) / 2
          : Math.max(rect.width - scaledWidth, Math.min(0, cameraRef.current.x));
        const y = scaledHeight <= rect.height
          ? (rect.height - scaledHeight) / 2
          : Math.max(rect.height - scaledHeight, Math.min(0, cameraRef.current.y));
        cameraRef.current = { ...cameraRef.current, x, y };
        sceneRef.current.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
      }
    }
    dragGestureRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  // Floor polygon corners
  const p00 = tileToIso(0, 0, geometry);
  const p40 = tileToIso(ROOM_GRID_SIZE, 0, geometry);
  const p44 = tileToIso(ROOM_GRID_SIZE, ROOM_GRID_SIZE, geometry);
  const p04 = tileToIso(0, ROOM_GRID_SIZE, geometry);
  const bramblePosition = tileCenterIso(companionTile.col, companionTile.row, geometry);
  const faceBrambleLeft = companionTile.col - companionTile.row < COMPANION_HOME_TILE.col - COMPANION_HOME_TILE.row;

  const moveCompanionTo = (col: number, row: number) => {
    if (isEditing || Date.now() < suppressClickUntilRef.current) return;
    const occupied = placements.some((placed) =>
      placed.surface === 'floor' && placed.col === col && placed.row === row,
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
    const objectPosition = placed.surface === 'wall-left' || placed.surface === 'wall-right'
      ? wallSlotIso(placed.surface, placed.col, geometry)
      : tileCenterIso(placed.col, placed.row, geometry);
    const openTiles = Array.from({ length: ROOM_GRID_SIZE }).flatMap((_, col) =>
      Array.from({ length: ROOM_GRID_SIZE }, (__, row) => ({ col, row })),
    ).filter(({ col, row }) => !placements.some((item) =>
      item.surface === 'floor' && item.col === col && item.row === row,
    ));
    const nearestTile = openTiles.sort((a, b) => {
      const pointA = tileCenterIso(a.col, a.row, geometry);
      const pointB = tileCenterIso(b.col, b.row, geometry);
      return Math.hypot(pointA.x - objectPosition.x, pointA.y - objectPosition.y)
        - Math.hypot(pointB.x - objectPosition.x, pointB.y - objectPosition.y);
    })[0];
    if (nearestTile) moveCompanionTo(nearestTile.col, nearestTile.row);
    const itemName = getFurnitureById(placed.itemId)?.name ?? 'this cozy corner';
    setRoomDialogue(`I love my ${itemName.toLowerCase()}! It makes this cottage feel like home.`);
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
  const brambleDepth = bramblePosition.y;
  const floorItemsBehindBramble = floorItems.filter((placed) => {
    const position = tileCenterIso(placed.col, placed.row, geometry);
    return position.y < brambleDepth;
  });
  const floorItemsInFrontOfBramble = floorItems.filter((placed) => {
    const position = tileCenterIso(placed.col, placed.row, geometry);
    return position.y >= brambleDepth;
  });

  const renderFloorItem = (placed: PlacedFurnitureItem) => {
    if (!getFurnitureById(placed.itemId)) return null;
    const pos = tileCenterIso(placed.col, placed.row, geometry);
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
      className="world-play-area cottage-world-stage cottage-camera-viewport"
      onPointerDown={handleCameraPointerDown}
      onPointerMove={handleCameraPointerMove}
      onPointerUp={handleCameraPointerUp}
      onPointerCancel={handleCameraPointerUp}
    >
      <svg
        ref={sceneRef}
        width={SVG_W}
        height={SVG_H}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="world-landscape-svg cottage-room-scene cottage-camera-scene"
        style={{ transform: 'translate3d(0, 0, 0) scale(1)' }}
        role="group"
        aria-label={`${avatar.displayName}'s cozy isometric cottage interior`}
      >
        <defs>
          <radialGradient id="cottage-room-backdrop" cx="50%" cy="38%" r="78%">
            <stop offset="0%" stopColor="#f9edcf" />
            <stop offset="68%" stopColor="#d6c19c" />
            <stop offset="100%" stopColor="#806044" />
          </radialGradient>
          <linearGradient id="cottage-room-vignette" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8e6bc" stopOpacity=".12" />
            <stop offset="100%" stopColor="#422b1e" stopOpacity=".24" />
          </linearGradient>
        </defs>
        <rect width={SVG_W} height={SVG_H} fill="url(#cottage-room-backdrop)" />
        <rect width={SVG_W} height={SVG_H} fill="url(#cottage-room-vignette)" />
        <defs>
          <linearGradient id="iso-wall-left" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F8EED8" />
            <stop offset="100%" stopColor="#E9D8B8" />
          </linearGradient>
          <linearGradient id="iso-wall-right" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E6EDE0" />
            <stop offset="100%" stopColor="#CFDCC6" />
          </linearGradient>
          <linearGradient id="iso-floor-oak" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C9986B" />
            <stop offset="100%" stopColor="#A57249" />
          </linearGradient>
          <radialGradient id="iso-warm-glow" cx="55%" cy="46%" r="52%">
            <stop offset="0%" stopColor="#FFE9A8" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#FFE9A8" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="iso-wall-sheen" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FFF9EA" stopOpacity="0.42" />
            <stop offset="100%" stopColor="#FFF9EA" stopOpacity="0" />
          </linearGradient>
          <pattern id="iso-wallpaper" width="26" height="26" patternUnits="userSpaceOnUse">
            <path d="M13 4 C9 8 9 12 13 15 C17 12 17 8 13 4Z" fill="#78936C" fillOpacity="0.15" />
            <circle cx="13" cy="19" r="1.2" fill="#B88765" fillOpacity="0.24" />
          </pattern>
          <pattern id="iso-oak-grain" width="42" height="24" patternUnits="userSpaceOnUse" patternTransform="skewX(-28)">
            <path d="M3 5 H37 M10 17 H30" stroke="#754D31" strokeOpacity="0.13" strokeWidth="1" />
            <path d="M20 5 C24 4 25 7 21 8 C18 9 19 11 24 11" fill="none" stroke="#F1C99A" strokeOpacity="0.18" strokeWidth="1.2" />
          </pattern>
        </defs>

        {/* Left Wall */}
        <polygon
          points={`${p04.x},${p04.y} ${p00.x},${p00.y} ${p00.x},${p00.y - WALL_H} ${p04.x},${p04.y - WALL_H}`}
          fill="url(#iso-wall-left)"
          stroke="#8B5E3C"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Right Wall */}
        <polygon
          points={`${p00.x},${p00.y} ${p40.x},${p40.y} ${p40.x},${p40.y - WALL_H} ${p00.x},${p00.y - WALL_H}`}
          fill="url(#iso-wall-right)"
          stroke="#6D8468"
          strokeWidth="2"
          strokeLinejoin="round"
        />

        {/* Soft botanical wallpaper and plaster highlights add material depth. */}
        <polygon
          points={`${p04.x},${p04.y} ${p00.x},${p00.y} ${p00.x},${p00.y - WALL_H} ${p04.x},${p04.y - WALL_H}`}
          fill="url(#iso-wallpaper)"
        />
        <polygon
          points={`${p00.x},${p00.y} ${p40.x},${p40.y} ${p40.x},${p40.y - WALL_H} ${p00.x},${p00.y - WALL_H}`}
          fill="url(#iso-wallpaper)"
          opacity="0.72"
        />
        <polygon
          points={`${p04.x},${p04.y} ${p00.x},${p00.y} ${p00.x},${p00.y - WALL_H} ${p04.x},${p04.y - WALL_H}`}
          fill="url(#iso-wall-sheen)"
        />

        {/* Exposed cottage timber frame and inset wall wainscoting. */}
        <g fill="none" stroke="#80583B" strokeLinejoin="round">
          <path d={`M${p04.x + geometry.halfW * 0.3},${p04.y - 10} L${p00.x},${p00.y - 10} L${p40.x - geometry.halfW * 0.3},${p40.y - 10}`} strokeWidth="2.2" opacity="0.48" />
          <path d={`M${p04.x + geometry.halfW * 0.3},${p04.y - 10} L${p04.x + geometry.halfW * 0.3},${p04.y - WALL_H + 8}`} strokeWidth="3.2" opacity="0.5" />
          <path d={`M${p04.x + geometry.halfW * 1.6},${p04.y - 10} L${p04.x + geometry.halfW * 1.6},${p04.y - WALL_H + 8}`} strokeWidth="2.4" opacity="0.34" />
          <path d={`M${p40.x - geometry.halfW * 0.3},${p40.y - 10} L${p40.x - geometry.halfW * 0.3},${p40.y - WALL_H + 8}`} strokeWidth="3.2" opacity="0.42" />
          <path d={`M${p00.x + geometry.halfW * 1.6},${p00.y - 10} L${p00.x + geometry.halfW * 1.6},${p00.y - WALL_H + 8}`} strokeWidth="2.4" opacity="0.3" />
          <path d={`M${p04.x + geometry.halfW * 0.3},${p04.y - 28} L${p00.x},${p00.y - 28} L${p40.x - geometry.halfW * 0.3},${p40.y - 28}`} strokeWidth="1.4" opacity="0.28" />
        </g>

        {/* Timber baseboard trim */}
        <line
          x1={p04.x}
          y1={p04.y - 6}
          x2={p00.x}
          y2={p00.y - 6}
          stroke="#8B5E3C"
          strokeWidth="4"
        />
        <line
          x1={p00.x}
          y1={p00.y - 6}
          x2={p40.x}
          y2={p40.y - 6}
          stroke="#7A5233"
          strokeWidth="4"
        />

        {/* Woodland Window on Left Wall (slot 1) */}
        <g transform={`translate(${tileToIso(0, 1.45, geometry).x}, ${tileToIso(0, 1.45, geometry).y - geometry.wallHeight * 0.5}) scale(${geometry.windowScale})`}>
          <polygon points="-26,15 25,-12 25,-47 -26,-20" fill="#815A3C" opacity="0.18" />
          <polygon
            points="-22,12 22,-12 22,-44 -22,-20"
            fill="#DCEAD5"
            stroke="#6D472C"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <polygon points="-18,7 18,-12 18,-38 -18,-19" fill="#D9EBE0" opacity="0.84" />
          {/* Tiny painted trees outside window */}
          <polygon points="-10,2 -2,-16 6,-6" fill="#759B70" />
          <polygon points="4,-5 12,-24 18,-13" fill="#5E835A" />
          {/* Window mullions */}
          <line x1="0" y1="0" x2="0" y2="-32" stroke="#6D472C" strokeWidth="2" />
          <line x1="-22" y1="-4" x2="22" y2="-28" stroke="#6D472C" strokeWidth="2" />
          <path d="M-26 14 L25 -13" stroke="#4D2F1A" strokeWidth="4" strokeLinecap="round" />
          <path d="M-26 14 L25 -13" stroke="#C89968" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Wooden Floor Base + Thickness Edge */}
        <polygon
          points={`${p00.x},${p00.y} ${p40.x},${p40.y} ${p44.x},${p44.y} ${p04.x},${p04.y}`}
          fill="url(#iso-floor-oak)"
          stroke="#5A3921"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points={`${p00.x},${p00.y} ${p40.x},${p40.y} ${p44.x},${p44.y} ${p04.x},${p04.y}`}
          fill="url(#iso-oak-grain)"
          pointerEvents="none"
        />
        <polygon
          points={`${p04.x},${p04.y} ${p44.x},${p44.y} ${p44.x},${p44.y + 11} ${p04.x},${p04.y + 11}`}
          fill="#6D472C"
          stroke="#4A2D19"
          strokeWidth="1.5"
        />
        <polygon
          points={`${p44.x},${p44.y} ${p40.x},${p40.y} ${p40.x},${p40.y + 11} ${p44.x},${p44.y + 11}`}
          fill="#5A3921"
          stroke="#4A2D19"
          strokeWidth="1.5"
        />

        {/* Subtle Wooden Plank Grid Lines */}
        {[1, 2, 3].map((i) => {
          const a = tileToIso(i, 0, geometry);
          const b = tileToIso(i, ROOM_GRID_SIZE, geometry);
          const c = tileToIso(0, i, geometry);
          const d = tileToIso(ROOM_GRID_SIZE, i, geometry);
          return (
            <g key={`plank-${i}`} stroke="rgba(74, 45, 25, 0.16)" strokeWidth="0.8">
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
              <line x1={c.x} y1={c.y} x2={d.x} y2={d.y} />
            </g>
          );
        })}

        {/* Warm ambient lighting pool */}
        <polygon
          points={`${p00.x},${p00.y} ${p40.x},${p40.y} ${p44.x},${p44.y} ${p04.x},${p04.y}`}
          fill="url(#iso-warm-glow)"
          pointerEvents="none"
        />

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

        {/* Interactive Floor/Rug Placement Grid in Edit Mode */}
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
                if (valid && Date.now() >= suppressClickUntilRef.current) onSelectSlot(pendingItem.surface, col, row);
                  }}
                />
              );
            }),
          )}

        {/* Interactive Wall Slots in Edit Mode */}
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
                r="13"
                fill={valid ? 'rgba(242, 204, 116, 0.55)' : 'rgba(61, 42, 29, 0.1)'}
                stroke={valid ? '#B77B20' : 'transparent'}
                strokeWidth="2"
                strokeDasharray="3 2"
                style={{ cursor: valid ? 'pointer' : 'default' }}
                onClick={() => {
                  if (valid && Date.now() >= suppressClickUntilRef.current) onSelectSlot(wallSurface, slot, 0);
                }}
              />
            );
          })}

        {/* Layer 1: Rugs */}
        {rugItems.map((placed) => {
          const pos = tileCenterIso(placed.col, placed.row, geometry);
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

        {/* Layer 2: Wall Decorations */}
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

        {/* Layer 3: Floor Furniture */}
        {floorItemsBehindBramble.map(renderFloorItem)}
          <g style={{ transition: 'transform 420ms cubic-bezier(.2,.75,.25,1)' }} transform={`translate(${bramblePosition.x}, ${bramblePosition.y})`}>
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
                facingLeft={faceBrambleLeft}
                width={geometry.characterWidth}
                onTapCompanion={handleTapCompanion}
              />
            </div>
          </foreignObject>
          {roomDialogue && (
            <foreignObject x={-95} y={-220} width="230" height="68">
              <div className="room-object-dialogue" role="status" aria-live="polite">{roomDialogue}</div>
            </foreignObject>
          )}
          </g>
        {floorItemsInFrontOfBramble.map(renderFloorItem)}
      </svg>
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
    </div>  );
};





