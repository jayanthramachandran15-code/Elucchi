import React from 'react';
import { Award, Flame, ShieldCheck, X } from 'lucide-react';
import { getStreakTier } from '../engine/habitEngine';
import { EconomyConfig } from '../types/elucchi';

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
            <Flame size={22} color="#c57429" />
            Streak & Bonus Guide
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
            <div className="preview-stat-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Award size={18} color="var(--gold-accent)" />
              {bestStreak} days
            </div>
          </div>
        </div>

        <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', margin: '0 0 10px' }}>
          Complete at least <strong>{config.dailyActiveTaskThreshold} scheduled quest</strong> per
          day to keep your lantern lit. Higher streaks gently boost task points:
        </p>

        <div className="tier-table">
          {config.streakTiers.map((tier) => {
            const isCurrent = currentStreak > 0 && activeTier.minDays === tier.minDays;
            const rangeLabel =
              tier.maxDays === null ? `${tier.minDays}+ days` : `${tier.minDays}–${tier.maxDays} days`;

            return (
              <div
                key={tier.minDays}
                className={`tier-row ${isCurrent ? 'current' : ''}`}
              >
                <div>
                  <div>{tier.label}</div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-soft)' }}>{rangeLabel}</div>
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
            <strong>Cozy guarantee:</strong> Missing a day resets only your current streak counter.
            All points you have already earned remain yours forever.
          </span>
        </div>
      </div>
    </div>
  );
};
