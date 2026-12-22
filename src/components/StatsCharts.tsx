import React from 'react';
import { Coins, PieChart, TrendingUp } from 'lucide-react';

export interface ChartPoint {
  date: string;
  label: string;
  completedCount: number;
  scheduledCount: number;
  missedCount: number;
  pointsEarned: number;
  completionPercent: number;
}

interface StatsChartsProps {
  periodLabel: string;
  completedCount: number;
  scheduledCount: number;
  missedCount: number;
  pointsEarned: number;
  points: ChartPoint[];
}

export const StatsCharts: React.FC<StatsChartsProps> = ({
  periodLabel,
  completedCount,
  scheduledCount,
  missedCount,
  pointsEarned,
  points,
}) => {
  const completedRatio = scheduledCount > 0 ? Math.round((completedCount / scheduledCount) * 100) : 0;
  const missedRatio = scheduledCount > 0 ? 100 - completedRatio : 0;

  // SVG dimensions for lightweight responsive charts
  const W = 320;
  const H = 96;
  const PAD_X = 14;
  const PAD_Y = 14;
  const plotW = W - PAD_X * 2;
  const plotH = H - PAD_Y * 2;

  const safePoints = points.length > 0 ? points : [];
  const stepX = safePoints.length > 1 ? plotW / (safePoints.length - 1) : 0;

  const trendCoords = safePoints.map((pt, idx) => {
    const x = safePoints.length === 1 ? W / 2 : PAD_X + idx * stepX;
    const y = PAD_Y + plotH - (Math.min(100, Math.max(0, pt.completionPercent)) / 100) * plotH;
    return { x, y, pt };
  });

  const polylinePoints = trendCoords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
  const areaPath =
    trendCoords.length > 1
      ? `M ${trendCoords[0].x.toFixed(1)},${(PAD_Y + plotH).toFixed(1)} ` +
        trendCoords.map((c) => `L ${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ') +
        ` L ${trendCoords[trendCoords.length - 1].x.toFixed(1)},${(PAD_Y + plotH).toFixed(1)} Z`
      : '';

  const maxPoints = Math.max(10, ...safePoints.map((p) => p.pointsEarned));
  const barSlotW = safePoints.length > 0 ? plotW / safePoints.length : plotW;
  const barW = Math.max(4, Math.min(22, barSlotW * 0.62));

  return (
    <div className="stats-charts-stack" aria-label={`${periodLabel} visual analytics`}>
      {/* 1. Completed vs. Missed Tasks */}
      <div className="stats-chart-card">
        <div className="stats-chart-header">
          <span>
            <PieChart size={14} /> Completed vs. Missed ({periodLabel})
          </span>
          <strong>{scheduledCount > 0 ? `${completedRatio}%` : 'No quests'}</strong>
        </div>

        <div
          className="stats-split-bar"
          role="img"
          aria-label={
            scheduledCount > 0
              ? `${completedCount} completed, ${missedCount} missed out of ${scheduledCount} scheduled`
              : 'No scheduled tasks in this period'
          }
        >
          {scheduledCount > 0 ? (
            <>
              <span className="split-completed" style={{ width: `${completedRatio}%` }} />
              <span className="split-missed" style={{ width: `${missedRatio}%` }} />
            </>
          ) : (
            <span className="split-empty" style={{ width: '100%' }} />
          )}
        </div>

        <div className="stats-split-legend">
          <span>
            <i className="legend-dot completed" /> Completed: <strong>{completedCount}</strong>
          </span>
          <span>
            <i className="legend-dot missed" /> Missed: <strong>{missedCount}</strong>
          </span>
          <span>
            Scheduled: <strong>{scheduledCount}</strong>
          </span>
        </div>
      </div>

      {/* 2. Daily Task Completion Trend */}
      <div className="stats-chart-card">
        <div className="stats-chart-header">
          <span>
            <TrendingUp size={14} /> Completion Trend
          </span>
          <small>{safePoints.length}d window</small>
        </div>

        {safePoints.length === 0 ? (
          <p className="stats-chart-empty">No activity days recorded yet.</p>
        ) : (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="stats-svg-chart"
            role="img"
            aria-label="Daily task completion percentage trend"
          >
            <defs>
              <linearGradient id="trend-area-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#84A57D" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#84A57D" stopOpacity="0.04" />
              </linearGradient>
            </defs>
            <line
              x1={PAD_X}
              y1={PAD_Y + plotH}
              x2={W - PAD_X}
              y2={PAD_Y + plotH}
              stroke="rgba(109, 71, 44, 0.2)"
              strokeWidth="1"
            />
            <line
              x1={PAD_X}
              y1={PAD_Y + plotH / 2}
              x2={W - PAD_X}
              y2={PAD_Y + plotH / 2}
              stroke="rgba(109, 71, 44, 0.12)"
              strokeDasharray="3 3"
              strokeWidth="1"
            />
            {areaPath && <path d={areaPath} fill="url(#trend-area-fill)" />}
            {trendCoords.length > 1 && (
              <polyline
                fill="none"
                stroke="#38583E"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />
            )}
            {trendCoords.map(({ x, y, pt }) => (
              <circle
                key={pt.date}
                cx={x}
                cy={y}
                r={safePoints.length > 14 ? 2.5 : 3.6}
                fill={pt.completedCount > 0 ? '#D9A54A' : '#EFE0C2'}
                stroke="#38583E"
                strokeWidth="1.4"
              >
                <title>{`${pt.label}: ${pt.completedCount}/${pt.scheduledCount} (${pt.completionPercent}%)`}</title>
              </circle>
            ))}
          </svg>
        )}
      </div>

      {/* 3. Points Earned Over Time */}
      <div className="stats-chart-card">
        <div className="stats-chart-header">
          <span>
            <Coins size={14} color="#b77b20" /> Points Earned Over Time
          </span>
          <strong>{pointsEarned} pts</strong>
        </div>

        {safePoints.length === 0 ? (
          <p className="stats-chart-empty">No points earned in this period yet.</p>
        ) : (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="stats-svg-chart"
            role="img"
            aria-label={`Points earned over ${safePoints.length} days, total ${pointsEarned} points`}
          >
            <line
              x1={PAD_X}
              y1={PAD_Y + plotH}
              x2={W - PAD_X}
              y2={PAD_Y + plotH}
              stroke="rgba(109, 71, 44, 0.2)"
              strokeWidth="1"
            />
            {safePoints.map((pt, idx) => {
              const barH = pt.pointsEarned > 0 ? Math.max(4, (pt.pointsEarned / maxPoints) * plotH) : 2;
              const x = PAD_X + idx * barSlotW + (barSlotW - barW) / 2;
              const y = PAD_Y + plotH - barH;
              return (
                <rect
                  key={pt.date}
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  rx={Math.min(4, barW / 2)}
                  fill={pt.pointsEarned > 0 ? '#D9A54A' : 'rgba(139, 94, 60, 0.16)'}
                >
                  <title>{`${pt.label}: ${pt.pointsEarned} pts`}</title>
                </rect>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
};
