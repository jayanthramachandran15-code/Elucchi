import React from 'react';
import { CompanionEmotion } from '../../companion/companionStates';
import { AvatarIdentity } from '../../types/elucchi';
import { CompanionCharacter } from '../CompanionCharacter';
import { CLEARING_GRID, WORLD_HEIGHT, WORLD_WIDTH } from './worldLayout';

interface WorldCompanionLayerProps {
  avatar: AvatarIdentity;
  emotion: CompanionEmotion;
  dialogueSeed: number;
  isSpeaking: boolean;
  gentleAnimationsEnabled: boolean;
  position: { x: number; y: number };
  isWalking: boolean;
  facingLeft: boolean;
  roomDialogue: string | null;
  onTapCompanion: () => void;
}

/**
 * Independent HTML layer for the companion so all 10 avatars and Bramble's
 * articulated rig render without SVG foreignObject clipping.
 */
export const WorldCompanionLayer: React.FC<WorldCompanionLayerProps> = ({
  avatar,
  emotion,
  dialogueSeed,
  isSpeaking,
  gentleAnimationsEnabled,
  position,
  isWalking,
  facingLeft,
  roomDialogue,
  onTapCompanion,
}) => {
  return (
    <div
      className="world-player-layer"
      style={{ width: WORLD_WIDTH, height: WORLD_HEIGHT }}
    >
      <div
        className="world-player-anchor"
        style={{
          left: position.x,
          top: position.y,
          transform: 'translate(-50%, -88%)',
          transition: 'left 420ms cubic-bezier(.2,.75,.25,1), top 420ms cubic-bezier(.2,.75,.25,1)',
        }}
      >
        {roomDialogue && (
          <div className="world-object-dialogue" role="status" aria-live="polite">
            {roomDialogue}
          </div>
        )}
        <CompanionCharacter
          avatar={avatar}
          emotion={emotion}
          dialogueSeed={dialogueSeed}
          isSpeaking={isSpeaking}
          gentleAnimationsEnabled={gentleAnimationsEnabled}
          isWalking={isWalking}
          facingLeft={facingLeft}
          width={CLEARING_GRID.characterWidth}
          onTapCompanion={onTapCompanion}
        />
      </div>
    </div>
  );
};
