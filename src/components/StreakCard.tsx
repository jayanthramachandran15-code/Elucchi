import React from 'react';
import { ChevronRight, Sparkles } from 'lucide-react';
import { getStreakTier } from '../engine/habitEngine';
import { EconomyConfig } from '../types/elucchi';
import { RpgArtwork } from './RpgArtwork';

interface StreakCardProps {
  currentStreak: number;
  bestStreak: number;
  config: EconomyConfig;
  onOpenDetails: () => void;
}

export const StreakCard: React.FC<StreakCardProps> = ({
  currentStreak,
  bestStreak,
  config,
  onOpenDetails,
}) => {
  const tier = getStreakTier(currentStreak, config);
  const multiplierText =
    currentStreak > 0 ? `${tier.multiplier.toFixed(1)}x Bonus` : '1.0x Starter';

  return (
    <button
      type="button"
      className="parchment-card streak-card-btn"
      onClick={onOpenDetails}
      aria-label={`Current streak ${currentStreak} days, ${multiplierText}. Open streak details`}
    >
      <div className="card-kicker">
        <RpgArtwork name="streak" size={20} />
        Lantern Streak
      </div>

      <div className="streak-main-row">
        <div className="streak-left">
          <div className="streak-lantern-medallion" aria-hidden="true">
            <RpgArtwork name="streakTorch" size={44} />
          </div>
          <div>
            <div className="streak-days">
              {currentStreak} {currentStreak === 1 ? 'Day' : 'Days'}
            </div>
            <div className="streak-bonus-pill">
              <Sparkles size={11} />
              {multiplierText} · {tier.label}
            </div>
          </div>
        </div>

        <span className="streak-chevron-hint">
          Guide
          <ChevronRight size={15} />
        </span>
      </div>

      <p className="progress-caption">
        Best: <strong>{bestStreak} days</strong> · Points stay safe if you rest a day.
      </p>
    </button>
  );
};
