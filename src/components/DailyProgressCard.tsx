import React from 'react';
import { Leaf, Sparkles, Sprout } from 'lucide-react';

interface DailyProgressCardProps {
  completedCount: number;
  totalCount: number;
}

export const DailyProgressCard: React.FC<DailyProgressCardProps> = ({
  completedCount,
  totalCount,
}) => {
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const isAllDone = totalCount > 0 && completedCount === totalCount;

  let caption = 'Begin with one small quest when you are ready.';
  if (totalCount === 0) {
    caption = 'No quests scheduled today — enjoy a peaceful rest day.';
  } else if (isAllDone) {
    caption = 'Every quest complete! Your little world feels brighter.';
  } else if (completedCount > 0) {
    caption = `${totalCount - completedCount} quest${totalCount - completedCount === 1 ? '' : 's'} remaining today.`;
  }

  return (
    <section className="parchment-card progress-journal-card" aria-label="Daily task progress">
      <div className="card-kicker">
        <Sprout size={14} color="var(--forest-green)" />
        Daily Journey
      </div>

      <div className="progress-header">
        <span className="progress-count">
          {completedCount} / {totalCount} Quests
        </span>
        <span className={`progress-percent-badge ${isAllDone ? 'complete' : ''}`}>
          {isAllDone && <Sparkles size={12} />}
          {percentage}%
        </span>
      </div>

      <div className="progress-meter-wrap">
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Today's habit completion progress"
        >
          <div className="progress-fill" style={{ width: `${percentage}%` }}>
            {percentage > 8 && <span className="progress-fill-glint" aria-hidden="true" />}
          </div>
        </div>
        <span
          className={`progress-end-crest ${isAllDone ? 'lit' : ''}`}
          aria-hidden="true"
        >
          <Leaf size={13} />
        </span>
      </div>

      <p className="progress-caption">{caption}</p>
    </section>
  );
};
