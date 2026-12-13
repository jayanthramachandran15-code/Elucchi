import React from 'react';
import { CalendarDays, Feather, Shield } from 'lucide-react';
import { GREETING_MESSAGES } from '../data/config';
import { AvatarIdentity, AvatarProgress, UserProfile } from '../types/elucchi';
import { EnvironmentStagePlaceholder } from './EnvironmentStagePlaceholder';

interface ProfileHeaderProps {
  profile: UserProfile;
  avatar: AvatarIdentity;
  progress: AvatarProgress;
  todayFormatted: string;
}

function getGreetingForHour(hour: number) {
  return (
    GREETING_MESSAGES.find((g) => hour >= g.minHour && hour <= g.maxHour) ??
    GREETING_MESSAGES[0]
  );
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  avatar,
  progress,
  todayFormatted,
}) => {
  const hour = new Date().getHours();
  const greeting = getGreetingForHour(hour);
  const displayName = profile.name.trim() || 'Adventurer';

  return (
    <section className="parchment-card hero-world-card" aria-label="Companion showcase">
      <EnvironmentStagePlaceholder
        avatar={avatar}
        purchasedItemCount={progress.purchasedItemIds.length}
      />

      <div className="profile-body">
        <div className="profile-row">
          <div>
            <div className="character-name-row">
              <h1 className="character-name">{avatar.displayName}</h1>
              <span className="level-seal" title="Character level placeholder">
                <Shield size={11} />
                Lv. {progress.levelPlaceholder}
              </span>
            </div>
            <div className="character-meta">
              {avatar.animal} · {avatar.rpgClass} · <span>{avatar.personality}</span>
            </div>
          </div>

          <span className="date-chip-inline">
            <CalendarDays size={13} />
            <span>{todayFormatted}</span>
          </span>
        </div>

        <div className="greeting-journal-note">
          <div className="greeting-headline">
            <Feather size={15} color="var(--forest-green)" />
            <span>
              {greeting.headline}, {displayName}!
            </span>
          </div>
          <p className="greeting-subtext">{greeting.subtext}</p>
        </div>
      </div>
    </section>
  );
};
