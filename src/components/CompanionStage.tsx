import React from 'react';
import { Trees } from 'lucide-react';
import woodlandClearingImg from '../assests/environment/woodland-clearing.webp';
import { CompanionEmotion } from '../companion/companionStates';
import { AvatarIdentity, AvatarProgress, UserProfile } from '../types/elucchi';
import { CompanionCharacter } from './CompanionCharacter';
import { CompanionDialogue } from './CompanionDialogue';
import { RpgArtwork } from './RpgArtwork';

interface CompanionStageProps {
  profile: UserProfile;
  avatar: AvatarIdentity;
  progress: AvatarProgress;
  emotion: CompanionEmotion;
  dialogueSeed: number;
  isSpeaking: boolean;
  onTapCompanion: () => void;
}

/**
 * Multi-layered painted woodland stage with the living companion standing
 * naturally in the sunlit forest clearing above the scrollable quest panel.
 */
export const CompanionStage: React.FC<CompanionStageProps> = ({
  profile,
  avatar,
  progress,
  emotion,
  dialogueSeed,
  isSpeaking,
  onTapCompanion,
}) => {
  const backdropSrc = avatar.environmentIllustrationPath ?? woodlandClearingImg;

  return (
    <section
      className="parchment-card hero-world-card companion-stage-card"
      aria-label="Living companion and woodland stage"
    >
      <div
        className="environment-stage companion-stage-compact"
        data-asset-slot="environment-backdrop"
      >
        {/* Layer 1 & 2: Painted woodland clearing + soft atmospheric sunlight */}
        <img
          src={backdropSrc}
          alt=""
          aria-hidden="true"
          className="clearing-art-img"
          loading="eager"
          decoding="async"
        />
        <div className="clearing-lighting-layer" aria-hidden="true" />

        {/* Layer 4 (ambient motes): Lightweight golden fireflies */}
        <div className="clearing-fireflies" aria-hidden="true">
          <span className="firefly ff-1" />
          <span className="firefly ff-2" />
          <span className="firefly ff-3" />
        </div>

        <div className="environment-topbar">
          <span className="env-badge">
            <Trees size={12} />
            {avatar.environmentName}
          </span>

          <span className="level-seal" title="Character level placeholder">
            <RpgArtwork name="experience" size={20} />
            Lv. {progress.levelPlaceholder}
          </span>
        </div>

        {/* Layer 3: Independent Companion Layer + Nameplate & Dialogue */}
        <div className="companion-stage-row">
          <CompanionCharacter
            avatar={avatar}
            emotion={emotion}
            dialogueSeed={dialogueSeed}
            isSpeaking={isSpeaking}
            gentleAnimationsEnabled={profile.gentleAnimationsEnabled}
            width={110}
            onTapCompanion={onTapCompanion}
          />

          <div className="companion-stage-aside">
            <div className="companion-aside-nameplate">
              <h1 className="character-name">{avatar.displayName}</h1>
              <div className="character-meta">
                {avatar.animal} · {avatar.rpgClass} · {avatar.personality}
              </div>
            </div>

            <CompanionDialogue
              avatarId={avatar.id}
              emotion={emotion}
              dialogueSeed={dialogueSeed}
              isSpeaking={isSpeaking}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
