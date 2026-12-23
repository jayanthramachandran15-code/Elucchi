import React from 'react';
import { Sparkles } from 'lucide-react';
import { getCompanionDialogue } from '../companion/companionDialogue';
import { COMPANION_STATE_META, CompanionEmotion } from '../companion/companionStates';
import { AvatarIdentity } from '../types/elucchi';
import { BrambleFoxRig } from './rig/BrambleFoxRig';

interface CompanionCharacterProps {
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

export const CompanionCharacter: React.FC<CompanionCharacterProps> = ({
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
  const height = Math.round(width * (avatar.id === 'fox-ranger' ? 1.5 : 1.46));
  const stateMeta = COMPANION_STATE_META[emotion];
  const isBramble = avatar.id === 'fox-ranger';
  const dialogueLength = getCompanionDialogue(avatar.id, emotion, dialogueSeed).length;
  const actionPose: Record<CompanionEmotion, string> = {
    idle: 'idle',
    happy: 'happy',
    task_completed: 'celebrate',
    // `companion-motion-excited` is the existing strong celebration keyframe.
    celebrating: 'excited',
    task_streak: 'proud',
    disappointed: 'encourage',
    speaking: 'welcome',
    sleeping: 'sleeping',
    listening: 'listen',
  };
  const motionClass = isBramble
    ? ''
    : gentleAnimationsEnabled
    ? `companion-motion-${actionPose[emotion]}`
    : `companion-motion-static companion-pose-${actionPose[emotion]}`;

  return (
    <button
      type="button"
      className={`companion-interactive-wrap ${motionClass}${isWalking ? ' companion-walking' : ''}${facingLeft ? ' companion-facing-left' : ''}`}
      data-companion-rig={isBramble ? 'bramble' : undefined}
      data-action-pose={actionPose[emotion]}
      onClick={(event) => {
        event.stopPropagation();
        onTapCompanion?.();
      }}
      aria-label={`${avatar.displayName} (${avatar.animal} ${avatar.rpgClass}) — ${stateMeta.label}. Tap to interact`}
    >
      {/* Layer 1: Soft emotional aura & grounded meadow shadow */}
      <span
        className={`companion-aura-layer aura-${stateMeta.overlay} emotion-${emotion}`}
        aria-hidden="true"
      />
      <span className="companion-meadow-shadow" aria-hidden="true" />

      {/* Bramble uses the articulated pilot; the other avatars keep their painted portraits. */}
      <div
        className="companion-bare-sprite companion-sprite-layer"
        style={{ width, height }}
        data-asset-slot={isBramble ? 'bramble-puppet' : 'avatar-portrait'}
        data-emotion={emotion}
      >
        {isBramble ? (
          <BrambleFoxRig
            emotion={emotion}
            isSpeaking={isSpeaking}
            dialogueLength={dialogueLength}
            gentleAnimationsEnabled={gentleAnimationsEnabled}
            isWalking={isWalking}
            width={width}
          />
        ) : avatar.illustrationPath ? (
          <img
            src={avatar.illustrationPath}
            alt={`${avatar.personality} — ${avatar.animal} ${avatar.rpgClass}`}
            className="companion-bare-img"
            loading="eager"
            decoding="async"
          />
        ) : null}
      </div>

      {/* Layer 3: Independent effect overlays */}
      {stateMeta.overlay === 'sparkles' && (
        <span className="companion-overlay-sparkles" aria-hidden="true">
          <Sparkles size={15} className="sparkle-mote mote-1" />
          <Sparkles size={12} className="sparkle-mote mote-2" />
          <span className="sparkle-dot mote-3" />
        </span>
      )}

      {stateMeta.overlay === 'sleep' && (
        <span className="companion-overlay-sleep" aria-hidden="true">
          <span className="sleep-z z-1">z</span>
          <span className="sleep-z z-2">Z</span>
        </span>
      )}
    </button>
  );
};
