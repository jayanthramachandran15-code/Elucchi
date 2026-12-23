import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { getStreakTier } from '../engine/habitEngine';
import { EconomyConfig } from '../types/elucchi';
import { RpgArtwork } from './RpgArtwork';

interface StreakModalProps {
  isOpen: boolean;
  currentStreak: number;
  bestStreak: number;
  config: EconomyConfig;
  onClose: () => void;
}

export const StreakModal: React.FC<StreakModalProps> = ({
  isOpen,
  currentStreak,
  bestStreak,
  config,
  onClose,
}) => {
  if (!isOpen) return null;

  const activeTier = getStreakTier(currentStreak, config);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="streak-modal-title"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 id="streak-modal-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <RpgArtwork name="streak" size={30} />
            Streak &amp; Bonus Guide
          </h3>
          <button
            type="button"
            className="icon-parchment-btn"
            onClick={onClose}
            aria-label="Close streak guide"
          >
            <X size={18} />
          </button>
        </div>

        <div className="preview-metrics-row" style={{ marginTop: 8, marginBottom: 14 }}>
          <div className="preview-stat-box">
            <div className="preview-stat-label">Current Streak</div>
            <div className="preview-stat-value">{currentStreak} days</div>
          </div>
          <div className="preview-stat-box">
            <div className="preview-stat-label">Best Streak</div>
            <div
              className="preview-stat-value"
              style={{ display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <RpgArtwork name="badgeStreak7" size={24} />
              {bestStreak} days
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 12 }}>
          <p style={{ margin: 0 }}>
            <strong>What a streak means:</strong> Your count of consecutive active days tending
            your habits.
          </p>
          <p style={{ margin: 0 }}>
            <strong>How it increases:</strong> Complete at least{' '}
            <strong>{config.dailyActiveTaskThreshold} scheduled quest</strong> per day to keep your
            streak growing.
          </p>
          <p style={{ margin: 0 }}>
            <strong>How streak bonuses work:</strong> Longer streaks apply a gentle multiplier to
            eligible task points:
          </p>
        </div>

        <div className="tier-table">
          {config.streakTiers.map((tier) => {
            const isCurrent = currentStreak > 0 && activeTier.minDays === tier.minDays;
            const rangeLabel =
              tier.maxDays === null
                ? `${tier.minDays}+ days`
                : `${tier.minDays}–${tier.maxDays} days`;

            return (
              <div key={tier.minDays} className={`tier-row ${isCurrent ? 'current' : ''}`}>
                <div>
                  <div>{tier.label}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-soft)' }}>
                    {rangeLabel}
                  </div>
                </div>
                <span className="streak-bonus-pill" style={{ marginTop: 0 }}>
                  {tier.multiplier.toFixed(1)}x points
                </span>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: 14,
            padding: '10px 12px',
            borderRadius: 12,
            background: 'var(--sage-soft)',
            border: '1px solid rgba(56, 88, 62, 0.25)',
            display: 'flex',
            alignItems: 'flex-start',
            gap: 9,
            fontSize: '0.83rem',
            color: 'var(--forest-deep)',
          }}
        >
          <ShieldCheck size={18} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>
            <strong>Missed days &amp; protected points:</strong> If you miss a day, only your
            current streak counter resets to 0. Your best streak record and all previously earned
            points stay safely yours.
          </span>
        </div>
      </div>
    </div>
  );
};
