import React from 'react';
import { MessageCircleHeart, Volume2 } from 'lucide-react';
import { getCompanionDialogue } from '../companion/companionDialogue';
import { COMPANION_STATE_META, CompanionEmotion } from '../companion/companionStates';

interface CompanionDialogueProps {
  avatarId: string;
  emotion: CompanionEmotion;
  dialogueSeed: number;
  isSpeaking?: boolean;
}

export const CompanionDialogue: React.FC<CompanionDialogueProps> = ({
  avatarId,
  emotion,
  dialogueSeed,
  isSpeaking = false,
}) => {
  const message = getCompanionDialogue(avatarId, emotion, dialogueSeed);
  const stateLabel = COMPANION_STATE_META[emotion].label;

  return (
    <div
      className={`companion-dialogue-bubble emotion-${emotion}`}
      role="status"
      aria-live="polite"
    >
      <div className="dialogue-meta-row">
        <span className="dialogue-mood-tag">
          {isSpeaking ? <Volume2 size={12} /> : <MessageCircleHeart size={12} />}
          {stateLabel}
        </span>
      </div>
      <p className="dialogue-text">&ldquo;{message}&rdquo;</p>
    </div>
  );
};
