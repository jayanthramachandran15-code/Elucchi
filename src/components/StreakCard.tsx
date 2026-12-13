import React from 'react';
import { ChevronRight, Flame, Sparkles } from 'lucide-react';
import { getStreakTier } from '../engine/habitEngine';
import { EconomyConfig } from '../types/elucchi';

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
        <Flame size={14} color="#c57429" />
        Lantern Streak
      </div>

      <div className="streak-main-row">
        <div className="streak-left">
          <div className="streak-lantern-medallion" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 36 36" fill="none">
              {/* Soft lantern aura */}
              <circle cx="18" cy="19" r="15" fill="#FFE6A3" fillOpacity="0.48" />
              {/* Lantern handle & cap */}
              <path
                d="M14 7 C14 4.5 22 4.5 22 7"
                stroke="#5E3C24"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M11 11 L18 7.5 L25 11 Z"
                fill="#7A4F30"
                stroke="#4D2F1A"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
              {/* Glass body */}
              <rect
                x="11.5"
                y="11"
                width="13"
                height="15"
                rx="3"
                fill="#FFF4CC"
                stroke="#6D472C"
                strokeWidth="1.5"
              />
              {/* Warm inner flame */}
              <path
                d="M18 14 C15.5 17 15 20.5 18 22.5 C21 20.5 20.5 17 18 14 Z"
                fill="#E88E38"
              />
              <path
                d="M18 16.5 C16.9 18.2 16.8 20.2 18 21.3 C19.2 20.2 19.1 18.2 18 16.5 Z"
                fill="#FFE082"
              />
              {/* Base */}
              <rect x="10.5" y="26" width="15" height="3" rx="1.5" fill="#6D472C" />
            </svg>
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
