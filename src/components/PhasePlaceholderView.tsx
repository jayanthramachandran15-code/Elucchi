import React from 'react';
import { ArrowLeft, BarChart3, Calendar } from 'lucide-react';
import { AvatarIdentity, AvatarProgress, NavTab } from '../types/elucchi';

interface PhasePlaceholderViewProps {
  tab: Exclude<NavTab, 'home' | 'world' | 'shop'>;
  avatar: AvatarIdentity;
  progress: AvatarProgress;
  todayCompletedCount: number;
  todayTotalCount: number;
  onBackHome: () => void;
}

const TAB_DETAILS: Record<
  Exclude<NavTab, 'home' | 'world' | 'shop'>,
  {
    title: string;
    subtitle: string;
    phaseLabel: string;
    icon: React.ReactNode;
  }
> = {
  calendar: {
    title: 'Quest Calendar',
    subtitle:
      'Monthly scheduling, day-by-day quest customization, and completion history are planned for the next build phase.',
    phaseLabel: 'Coming in Phase 4',
    icon: <Calendar size={28} />,
  },
  stats: {
    title: 'Adventure Chronicle',
    subtitle:
      'Weekly activity charts, monthly completion overviews, and deeper habit insights will grow here.',
    phaseLabel: 'Coming in Phase 4',
    icon: <BarChart3 size={28} />,
  },
};

export const PhasePlaceholderView: React.FC<PhasePlaceholderViewProps> = ({
  tab,
  avatar,
  progress,
  todayCompletedCount,
  todayTotalCount,
  onBackHome,
}) => {
  const details = TAB_DETAILS[tab];
  const totalCompletedAllTime = Object.keys(progress.completionRecords).length;

  return (
    <section className="parchment-card preview-card" aria-label={details.title}>
      <div className="preview-icon-circle">{details.icon}</div>

      <span className="level-seal" style={{ display: 'inline-flex', marginBottom: 10 }}>
        {details.phaseLabel}
      </span>

      <h1 style={{ fontSize: '1.52rem', marginBottom: 8 }}>{details.title}</h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: 460, margin: '0 auto', fontSize: '0.9rem' }}>
        {details.subtitle}
      </p>

      <div className="preview-metrics-row">
        {tab === 'calendar' && (
          <>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Today&apos;s Quests</div>
              <div className="preview-stat-value">
                {todayCompletedCount} / {todayTotalCount}
              </div>
            </div>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Active Days Logged</div>
              <div className="preview-stat-value">{progress.activeDates.length} days</div>
            </div>
          </>
        )}

        {tab === 'stats' && (
          <>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Companion</div>
              <div className="preview-stat-value" style={{ fontSize: '1rem' }}>
                {avatar.displayName}
              </div>
            </div>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Total Completed</div>
              <div className="preview-stat-value">{totalCompletedAllTime}</div>
            </div>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Total Points Earned</div>
              <div className="preview-stat-value">{progress.totalPointsEarned} pts</div>
            </div>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Best Streak</div>
              <div className="preview-stat-value">{progress.bestStreak} days</div>
            </div>
          </>
        )}
      </div>

      <button type="button" className="wood-button" onClick={onBackHome}>
        <ArrowLeft size={16} />
        Return to Home
      </button>
    </section>
  );
};
