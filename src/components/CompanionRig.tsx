import React from 'react';
import { Sparkles } from 'lucide-react';
import { getCompanionDialogue } from '../companion/companionDialogue';
import { getCompanionRigConfig } from '../companion/companionRigConfig';
import { COMPANION_STATE_META, CompanionEmotion } from '../companion/companionStates';
import { AvatarIdentity } from '../types/elucchi';
import { BrambleFoxRig } from './rig/BrambleFoxRig';
import { PortraitCompanionRig } from './rig/PortraitCompanionRig';

export interface CompanionRigProps {
  avatar: AvatarIdentity;
  emotion: CompanionEmotion;
  dialogueSeed?: number;
  isSpeaking?: boolean;
  gentleAnimationsEnabled: boolean;
  isWalking?: boolean;
  facingLeft?: boolean;
  width?: number;
  onTapCompanion?: () => void;
}

/** Shared rendering and emotion layer for all companions; only layered art moves its parts. */
export const CompanionRig: React.FC<CompanionRigProps> = ({
  avatar,
  emotion,
  dialogueSeed = 0,
  isSpeaking = false,
  gentleAnimationsEnabled,
  isWalking = false,
  facingLeft = false,
  width = 110,
  onTapCompanion,
}) => {
  const config = getCompanionRigConfig(avatar.id);
  const height = Math.round(width / config.portraitAspectRatio);
  const stateMeta = COMPANION_STATE_META[emotion];
  const dialogueLength = getCompanionDialogue(avatar.id, emotion, dialogueSeed).length;
  const rigStyle = {
    width,
    height,
    '--companion-idle-intensity': config.idleIntensity,
    '--companion-celebration-intensity': config.celebrationIntensity,
    '--companion-reaction-intensity': config.gentleReactionIntensity,
  } as React.CSSProperties;

  return (
    <button
      type="button"
      className={`companion-interactive-wrap companion-rig-shell${isWalking ? ' companion-walking' : ''}${facingLeft ? ' companion-facing-left' : ''}`}
      data-companion-rig={config.rigKind}
      data-companion-id={avatar.id}
      data-companion-state={emotion}
      data-animation-enabled={gentleAnimationsEnabled ? 'true' : 'false'}
      data-action-pose={emotion}
      onClick={(event) => {
        event.stopPropagation();
        onTapCompanion?.();
      }}
      style={rigStyle}
      aria-label={`${avatar.displayName} (${avatar.animal} ${avatar.rpgClass}) — ${stateMeta.label}. Tap to interact`}
    >
      <span className={`companion-aura-layer aura-${stateMeta.overlay} emotion-${emotion}`} aria-hidden="true" />
      <span className="companion-meadow-shadow" aria-hidden="true" />
      <div
        className={`companion-bare-sprite companion-sprite-layer companion-portrait-layer ${config.rigKind === 'layered' ? 'is-layered' : 'is-segmented'}`}
        style={{ width, height }}
        data-asset-slot={config.rigKind === 'layered' ? 'bramble-puppet' : 'segmented-avatar-puppet'}
      >
        {config.rigKind === 'layered' && avatar.id === 'fox-ranger' ? (
          <BrambleFoxRig
            emotion={emotion}
            isSpeaking={isSpeaking}
            dialogueLength={dialogueLength}
            gentleAnimationsEnabled={gentleAnimationsEnabled}
            isWalking={isWalking}
            width={width}
          />
        ) : (
          <PortraitCompanionRig
            avatarId={avatar.id}
            displayName={avatar.displayName}
            emotion={emotion}
            gentleAnimationsEnabled={gentleAnimationsEnabled}
            width={width}
          />
        )}
      </div>

      {stateMeta.overlay === 'sparkles' && (
        <span className="companion-overlay-sparkles" aria-hidden="true">
          <Sparkles size={15} className="sparkle-mote mote-1" />
          <Sparkles size={12} className="sparkle-mote mote-2" />
          <span className="sparkle-dot mote-3" />
        </span>
      )}
      {stateMeta.overlay === 'sleep' && (
        <span className="companion-overlay-sleep" aria-hidden="true">
          <span className="sleep-z z-1">z</span><span className="sleep-z z-2">Z</span>
        </span>
      )}
      {config.rigKind === 'segmented' && isSpeaking && (
        <span className="companion-speaking-motes" aria-hidden="true"><i /><i /><i /></span>
      )}
    </button>
  );
};
