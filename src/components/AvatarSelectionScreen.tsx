import React, { useState } from 'react';
import { Check, Coins, Flame, ShieldCheck, Sparkles } from 'lucide-react';
import { AVATAR_IDENTITIES, getAvatarById } from '../data/avatars';
import { createEmptyAvatarProgress } from '../engine/habitEngine';
import { AvatarProgress } from '../types/elucchi';
import { AvatarPlaceholder } from './AvatarPlaceholder';

interface AvatarSelectionScreenProps {
  activeAvatarId: string;
  avatarProgressMap: Record<string, AvatarProgress>;
  onConfirmAvatar: (avatarId: string) => void;
}

export const AvatarSelectionScreen: React.FC<AvatarSelectionScreenProps> = ({
  activeAvatarId,
  avatarProgressMap,
  onConfirmAvatar,
}) => {
  const [draftAvatarId, setDraftAvatarId] = useState<string>(activeAvatarId);
  const selectedAvatar = getAvatarById(draftAvatarId);
  const selectedProgress =
    avatarProgressMap[selectedAvatar.id] ?? createEmptyAvatarProgress(selectedAvatar.id);
  const isAlreadyActive = selectedAvatar.id === activeAvatarId;

  return (
    <section className="avatar-select-page" aria-label="Choose your companion">
      <div className="parchment-card avatar-select-intro">
        <div className="card-kicker">
          <Sparkles size={14} color="var(--forest-green)" />
          Companion Sanctuary
        </div>
        <h1 className="avatar-select-heading">Choose Your Companion</h1>
        <p className="avatar-select-sub">
          Each companion keeps their own saved points and streak, while your daily quests
          stay safely with you.
        </p>

        {/* Highlighted Companion Confirmation Spotlight */}
        <div className="avatar-spotlight-box">
          <AvatarPlaceholder avatar={selectedAvatar} width={96} />

          <div className="avatar-spotlight-info">
            <div className="avatar-spotlight-badges">
              <span className="personality-pill">{selectedAvatar.personality}</span>
              {isAlreadyActive && (
                <span className="active-companion-pill">
                  <Check size={11} strokeWidth={3} /> Current
                </span>
              )}
            </div>

            <h2 className="avatar-spotlight-title">{selectedAvatar.displayName}</h2>
            <div className="avatar-grid-class">{selectedAvatar.animal} · {selectedAvatar.rpgClass}</div>
            <p className="avatar-spotlight-desc">{selectedAvatar.tagline}</p>

            <div className="avatar-spotlight-stats">
              <span>
                <Coins size={13} color="#b77b20" /> {selectedProgress.pointsBalance} pts
              </span>
              <span>
                <Flame size={13} color="#c57429" /> {selectedProgress.currentStreak}d streak
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* 10-Character Mobile Grid */}
      <div className="avatar-grid" role="radiogroup" aria-label="All 10 companions">
        {AVATAR_IDENTITIES.map((avatar) => {
          const isDraftSelected = avatar.id === draftAvatarId;
          const isCurrent = avatar.id === activeAvatarId;

          return (
            <button
              key={avatar.id}
              type="button"
              role="radio"
              aria-checked={isDraftSelected}
              className={`parchment-card avatar-grid-card ${
                isDraftSelected ? 'selected' : ''
              }`}
              onClick={() => setDraftAvatarId(avatar.id)}
            >
              <div className="avatar-grid-top-badges">
                <span className="personality-pill">{avatar.personality}</span>
                {isCurrent && (
                  <span className="active-dot-badge" title="Currently active companion">
                    Active
                  </span>
                )}
              </div>

              <div className="avatar-grid-portrait-wrap">
                <AvatarPlaceholder avatar={avatar} width={110} />
              </div>

              <div className="avatar-grid-meta">
                <strong className="avatar-grid-name">{avatar.displayName}</strong>
                <div className="avatar-grid-class">
                  {avatar.animal} · {avatar.rpgClass}
                </div>
                <p className="avatar-grid-desc">{avatar.tagline}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="avatar-confirm-footer">
        <button
          type="button"
          className="wood-button avatar-confirm-btn"
          onClick={() => onConfirmAvatar(selectedAvatar.id)}
        >
          <ShieldCheck size={18} />
          {isAlreadyActive
            ? `Keep ${selectedAvatar.personality} (${selectedAvatar.animal} ${selectedAvatar.rpgClass})`
            : `Confirm ${selectedAvatar.personality} (${selectedAvatar.animal} ${selectedAvatar.rpgClass})`}
        </button>
      </div>
    </section>
  );
};
