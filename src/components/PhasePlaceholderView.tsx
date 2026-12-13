import React from 'react';
import { ArrowLeft, BarChart3, Calendar, ShoppingBag, Sparkles } from 'lucide-react';
import { AVATAR_IDENTITIES } from '../data/avatars';
import { AvatarIdentity, AvatarProgress, NavTab } from '../types/elucchi';

interface PhasePlaceholderViewProps {
  tab: Exclude<NavTab, 'home'>;
  avatar: AvatarIdentity;
  progress: AvatarProgress;
  todayCompletedCount: number;
  todayTotalCount: number;
  onBackHome: () => void;
}

const TAB_DETAILS: Record<
  Exclude<NavTab, 'home'>,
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
    phaseLabel: 'Coming in Phase 2',
    icon: <Calendar size={28} />,
  },
  avatar: {
    title: 'Companion Sanctuary',
    subtitle:
      'Personality quiz recommendations, switching between the 10 RPG animal companions with separate progress, and final illustrations arrive in an upcoming phase.',
    phaseLabel: 'Coming in Phase 3',
    icon: <Sparkles size={28} />,
  },
  shop: {
    title: 'Woodland Shop',
    subtitle:
      'Spend your earned points on plants, warm lighting, furniture, and cozy decorations for your companion’s home.',
    phaseLabel: 'Coming in Phase 3',
    icon: <ShoppingBag size={28} />,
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

      <span className="level-pill" style={{ display: 'inline-block', marginBottom: 8 }}>
        {details.phaseLabel}
      </span>

      <h1 style={{ fontSize: '1.6rem', marginBottom: 8 }}>{details.title}</h1>
      <p style={{ color: 'var(--text-muted)', maxWidth: 480, margin: '0 auto' }}>
        {details.subtitle}
      </p>

      <div className="preview-metrics-row">
        {tab === 'shop' && (
          <>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Available Points</div>
              <div className="preview-stat-value">{progress.pointsBalance} pts</div>
            </div>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Owned Decor</div>
              <div className="preview-stat-value">{progress.purchasedItemIds.length} items</div>
            </div>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Environment</div>
              <div className="preview-stat-value" style={{ fontSize: '1rem' }}>
                {avatar.environmentName}
              </div>
            </div>
          </>
        )}

        {tab === 'avatar' && (
          <>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Active Companion</div>
              <div className="preview-stat-value">{avatar.displayName}</div>
            </div>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Identity</div>
              <div className="preview-stat-value" style={{ fontSize: '1rem' }}>
                {avatar.shortTitle}
              </div>
            </div>
            <div className="preview-stat-box">
              <div className="preview-stat-label">Registered Roster</div>
              <div className="preview-stat-value">{AVATAR_IDENTITIES.length} companions</div>
            </div>
          </>
        )}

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
