import React from 'react';
import { CompanionEmotion } from '../companion/companionStates';
import {
  AvatarIdentity,
  FurnitureItem,
  PlacedFurnitureItem,
  PlacementSurface,
} from '../types/elucchi';
import { CottageInteriorCanvas } from './world/CottageInteriorCanvas';
import { OutdoorWorldCanvas } from './world/OutdoorWorldCanvas';

export type WorldSceneView = 'outdoor' | 'interior';

interface IsometricRoomCanvasProps {
  sceneView: WorldSceneView;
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
  onEnterArrange: () => void;
  onEnterCottage: () => void;
  onExitCottage: () => void;
}

export const IsometricRoomCanvas: React.FC<IsometricRoomCanvasProps> = ({
  sceneView,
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
  onEnterArrange,
  onEnterCottage,
  onExitCottage,
}) => {
  if (sceneView === 'interior') {
    return (
      <CottageInteriorCanvas
        avatar={avatar}
        emotion={emotion}
        dialogueSeed={dialogueSeed}
        isSpeaking={isSpeaking}
        gentleAnimationsEnabled={gentleAnimationsEnabled}
        placements={placements}
        isEditing={isEditing}
        pendingItem={pendingItem}
        selectedInstanceId={selectedInstanceId}
        onSelectPlacedItem={onSelectPlacedItem}
        onSelectSlot={onSelectSlot}
        onTapCompanion={onTapCompanion}
        onEnterArrange={onEnterArrange}
        onExitCottage={onExitCottage}
      />
    );
  }

  return (
    <OutdoorWorldCanvas
      avatar={avatar}
      emotion={emotion}
      dialogueSeed={dialogueSeed}
      isSpeaking={isSpeaking}
      gentleAnimationsEnabled={gentleAnimationsEnabled}
      onTapCompanion={onTapCompanion}
      onEnterArrange={onEnterArrange}
      onEnterCottage={onEnterCottage}
    />
  );
};
