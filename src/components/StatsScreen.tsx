import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Sprout,
  Target,
  Wallet,
} from 'lucide-react';
import {
  addDays,
  computeCurrentStreak,
  formatLocalDate,
  parseLocalDate,
} from '../engine/habitEngine';
import { getMonthCalendarDates, isDateInMonth } from '../engine/calendarEngine';
import {
  ACHIEVEMENTS,
  getAchievementProgress,
  getDayStats,
  getMonthlyStats,
  getOverviewStats,
  getScheduledTasksForStatsDate,
  getWeeklyStats,
} from '../engine/statsEngine';
import { AvatarProgress, HabitTask, TaskScheduleVersion } from '../types/elucchi';
import { ChartPoint, StatsCharts } from './StatsCharts';
import { RpgArtwork, RpgArtworkName } from './RpgArtwork';

const ACHIEVEMENT_ART: Record<string, RpgArtworkName> = {
  'first-quest': 'badgeFirst',
  'seven-day-streak': 'badgeStreak7',
  'thirty-quests': 'badgeTasks30',
  'thirty-day-streak': 'badgeMastery',
  'earned-250-points': 'achievementMedal',
  'five-active-days': 'badgeConsistency',
};

type StatsPeriod = 'daily' | 'weekly' | 'monthly';

interface StatsScreenProps {
  tasks: HabitTask[];
  progress: AvatarProgress;
  taskScheduleHistory?: TaskScheduleVersion[];
}

function shiftDate(dateStr: string, amount: number): string {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + amount);
  return formatLocalDate(date);
}

function shiftMonth(date: Date, amount: number): Date {
  return new Date(date.getFullYear(), date.getMonth() + amount, 1, 12);
}

export function StatsScreen({ tasks, progress, taskScheduleHistory }: StatsScreenProps) {
  const today = formatLocalDate();
  const [period, setPeriod] = useState<StatsPeriod>('weekly');
  const [selectedDate, setSelectedDate] = useState(today);
  const [monthCursor, setMonthCursor] = useState(() => parseLocalDate(today));

  const daily = useMemo(
    () => getDayStats(tasks, progress, selectedDate, taskScheduleHistory, today),
    [tasks, progress, selectedDate, taskScheduleHistory, today],
  );
  const weekly = useMemo(
    () => getWeeklyStats(tasks, progress, selectedDate, taskScheduleHistory, today),
    [tasks, progress, selectedDate, taskScheduleHistory, today],
  );
  const monthly = useMemo(
    () => getMonthlyStats(tasks, progress, monthCursor, taskScheduleHistory, today),
    [tasks, progress, monthCursor, taskScheduleHistory, today],
  );
  const overview = useMemo(
    () => getOverviewStats(tasks, progress, today, taskScheduleHistory),
    [tasks, progress, today, taskScheduleHistory],
  );
  const monthDates = useMemo(() => getMonthCalendarDates(monthCursor), [monthCursor]);

  const unlocked = new Set(progress.unlockedAchievementIds ?? []);
  const dateTitle = parseLocalDate(selectedDate).toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
  const monthTitle = monthCursor.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
  const weekTitle = `${parseLocalDate(weekly[0].date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })} – ${parseLocalDate(weekly[6].date).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })}`;

  const dailyTasks = getScheduledTasksForStatsDate(tasks, selectedDate, taskScheduleHistory);
  const monthlyDays = new Map(monthly.days.map((day) => [day.date, day]));

  const weekCompleted = weekly.reduce((sum, day) => sum + day.completedCount, 0);
  const weekScheduled = weekly.reduce((sum, day) => sum + day.scheduledCount, 0);
  const weekMissed = weekly.reduce((sum, day) => sum + day.missedCount, 0);
  const weekPoints = weekly.reduce((sum, day) => sum + day.pointsEarned, 0);
  const weekPercent = weekScheduled ? Math.round((weekCompleted / weekScheduled) * 100) : 0;

  const currentWeekStart = addDays(today, -parseLocalDate(today).getDay());
  const canAdvanceWeek = addDays(weekly[0].date, 7) <= currentWeekStart;
  const currentMonthStart = new Date(
    parseLocalDate(today).getFullYear(),
    parseLocalDate(today).getMonth(),
    1,
    12,
  );
  const canAdvanceMonth =
    monthCursor.getFullYear() < currentMonthStart.getFullYear() ||
    (monthCursor.getFullYear() === currentMonthStart.getFullYear() &&
      monthCursor.getMonth() < currentMonthStart.getMonth());

  const selectDate = (date: string) => {
    setSelectedDate(date);
    setMonthCursor(parseLocalDate(date));
  };

  // Build chart series for the active time period (excluding future dates)
  const chartData = useMemo((): {
    label: string;
    completedCount: number;
    scheduledCount: number;
    missedCount: number;
    pointsEarned: number;
    points: ChartPoint[];
  } => {
    if (period === 'daily') {
      const trailing7 = Array.from({ length: 7 }, (_, i) => {
        const d = addDays(selectedDate, i - 6);
        const s = getDayStats(tasks, progress, d, taskScheduleHistory, today);
        return {
          date: d,
          label: parseLocalDate(d).toLocaleDateString(undefined, { weekday: 'short' }),
          completedCount: s.completedCount,
          scheduledCount: s.scheduledCount,
          missedCount: s.missedCount,
          pointsEarned: s.pointsEarned,
          completionPercent: s.completionPercent,
        };
      }).filter((p) => p.date <= today);

      return {
        label: 'Daily',
        completedCount: daily.completedCount,
        scheduledCount: daily.scheduledCount,
        missedCount: daily.missedCount,
        pointsEarned: daily.pointsEarned,
        points: trailing7,
      };
    }

    if (period === 'weekly') {
      const weekPointsList: ChartPoint[] = weekly
        .filter((d) => d.date <= today)
        .map((d) => ({
          date: d.date,
          label: d.weekday,
          completedCount: d.completedCount,
          scheduledCount: d.scheduledCount,
          missedCount: d.missedCount,
          pointsEarned: d.pointsEarned,
          completionPercent: d.completionPercent,
        }));

      return {
        label: 'Weekly',
        completedCount: weekCompleted,
        scheduledCount: weekScheduled,
        missedCount: weekMissed,
        pointsEarned: weekPoints,
        points: weekPointsList,
      };
    }

    const monthPointsList: ChartPoint[] = monthly.days
      .filter((d) => d.date <= today)
      .map((d) => ({
        date: d.date,
        label: String(parseLocalDate(d.date).getDate()),
        completedCount: d.completedCount,
        scheduledCount: d.scheduledCount,
        missedCount: d.missedCount,
        pointsEarned: d.pointsEarned,
        completionPercent: d.completionPercent,
      }));

    return {
      label: 'Monthly',
      completedCount: monthly.completedCount,
      scheduledCount: monthly.scheduledCount,
      missedCount: monthly.missedCount,
      pointsEarned: monthly.pointsEarned,
      points: monthPointsList,
    };
  }, [
    period,
    selectedDate,
    tasks,
    progress,
    taskScheduleHistory,
    today,
    daily,
    weekly,
    weekCompleted,
    weekScheduled,
    weekMissed,
    weekPoints,
    monthly,
  ]);

  return (
    <section className="stats-screen" aria-label="Adventure progress dashboard">
      <header className="stats-page-heading">
        <span className="stats-page-icon">
          <RpgArtwork name="questScroll" size={31} />
        </span>
        <div>
          <h1>Adventure Chronicle</h1>
          <p>Your quests, steady days, and keepsakes, gathered in one place.</p>
        </div>
      </header>

      {tasks.length === 0 && Object.keys(progress.completionRecords).length === 0 && (
        <p className="empty-journal-box" role="status">
          Your chronicle is ready to begin. Add your first quest on Home to start tracking progress.
        </p>
      )}

      {/* A. Overview */}
      <section className="stats-panel" aria-labelledby="stats-overview-title">
        <h2 id="stats-overview-title">Overview</h2>
        <div className="stats-overview-grid">
          <article className="stats-metric">
            <span>
              <Check size={15} /> Tasks completed
            </span>
            <strong>{overview.totalCompletedTasks}</strong>
          </article>
          <article className="stats-metric">
            <span>
              <Target size={15} /> Overall completion
            </span>
            <strong>{overview.overallCompletionPercent}%</strong>
            <div className="stats-progress-track">
              <span style={{ width: `${overview.overallCompletionPercent}%` }} />
            </div>
          </article>
          <article className="stats-metric">
            <span>
              <RpgArtwork name="streak" size={22} /> Current streak
            </span>
            <strong>
              {overview.currentStreak} <small>days</small>
            </strong>
          </article>
          <article className="stats-metric">
            <span>
              <RpgArtwork name="badgeStreak7" size={22} /> Best streak
            </span>
            <strong>
              {overview.bestStreak} <small>days</small>
            </strong>
          </article>
          <article className="stats-metric">
            <span>
              <RpgArtwork name="points" size={22} /> Total points earned
            </span>
            <strong>{overview.totalPointsEarned}</strong>
          </article>
          <article className="stats-metric">
            <span>
              <RpgArtwork name="stats" size={22} /> Avg. daily quests
            </span>
            <strong>
              {overview.averageDailyCompletions} <small>/ day</small>
            </strong>
          </article>
          <article className="stats-metric">
            <span>
              <RpgArtwork name="rewardChest" size={22} /> Points spent
            </span>
            <strong>{overview.totalPointsSpent}</strong>
          </article>
          <article className="stats-metric">
            <span>
              <Wallet size={15} /> Spendable balance
            </span>
            <strong>{overview.currentPointBalance}</strong>
          </article>
          <article className="stats-metric stats-metric-wide">
            <span>
              <Sprout size={15} /> Active habits
            </span>
            <strong>{overview.activeHabits}</strong>
          </article>
        </div>
      </section>

      {/* B & C. Time-based Statistics + Visual Analytics */}
      <section className="stats-panel" aria-labelledby="stats-period-title">
        <div className="stats-period-top">
          <h2 id="stats-period-title">Activity &amp; Analytics</h2>

          <div className="stats-period-switcher" role="tablist" aria-label="Time period">
            <button
              type="button"
              role="tab"
              aria-selected={period === 'daily'}
              className={`stats-period-tab ${period === 'daily' ? 'active' : ''}`}
              onClick={() => setPeriod('daily')}
            >
              Daily
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={period === 'weekly'}
              className={`stats-period-tab ${period === 'weekly' ? 'active' : ''}`}
              onClick={() => setPeriod('weekly')}
            >
              Weekly
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={period === 'monthly'}
              className={`stats-period-tab ${period === 'monthly' ? 'active' : ''}`}
              onClick={() => setPeriod('monthly')}
            >
              Monthly
            </button>
          </div>
        </div>

        {/* Daily Period View */}
        {period === 'daily' && (
          <div className="stats-period-body">
            <div className="stats-section-heading">
              <div>
                <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-brown)' }}>{dateTitle}</p>
              </div>
              <div className="stats-date-controls">
                <button
                  type="button"
                  className="icon-parchment-btn"
                  aria-label="Previous day"
                  onClick={() => selectDate(shiftDate(selectedDate, -1))}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="stats-today-button"
                  onClick={() => selectDate(today)}
                >
                  Today
                </button>
                <button
                  type="button"
                  className="icon-parchment-btn"
                  aria-label="Next day"
                  disabled={selectedDate >= today}
                  onClick={() => selectDate(shiftDate(selectedDate, 1))}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="stats-period-kpis">
              <div className="stats-kpi-chip">
                <span>Scheduled</span>
                <strong>{daily.scheduledCount}</strong>
              </div>
              <div className="stats-kpi-chip">
                <span>Completed</span>
                <strong>{daily.completedCount}</strong>
              </div>
              <div className="stats-kpi-chip">
                <span>Missed</span>
                <strong>{daily.missedCount}</strong>
              </div>
              <div className="stats-kpi-chip">
                <span>Rate</span>
                <strong>{daily.completionPercent}%</strong>
              </div>
            </div>

            <div className="stats-daily-summary" style={{ marginTop: 8 }}>
              <span className="stats-streak-chip">
                <RpgArtwork name="streakTorch" size={20} /> {computeCurrentStreak(progress.activeDates, selectedDate)}d streak on this date
              </span>
              <span className="stats-points-chip">
                <RpgArtwork name="points" size={20} /> {daily.pointsEarned} pts
              </span>
            </div>

            {dailyTasks.length > 0 && (
              <ul className="stats-daily-task-list">
                {dailyTasks.map((task) => {
                  const record =
                    progress.completionRecords[`${progress.avatarId}:${selectedDate}:${task.id}`];
                  return (
                    <li key={task.id} className={record ? 'done' : ''}>
                      <span className="stats-task-dot">
                        {record ? <Check size={13} /> : null}
                      </span>
                      <span>{task.title}</span>
                      <small>{record ? `+${record.awardedPoints} pts` : 'Missed / pending'}</small>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* Weekly Period View */}
        {period === 'weekly' && (
          <div className="stats-period-body">
            <div className="stats-section-heading">
              <div>
                <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-brown)' }}>{weekTitle}</p>
              </div>
              <div className="stats-period-controls">
                <button
                  type="button"
                  className="icon-parchment-btn"
                  aria-label="Previous week"
                  onClick={() => selectDate(shiftDate(selectedDate, -7))}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="stats-today-button"
                  onClick={() => selectDate(today)}
                >
                  This week
                </button>
                <button
                  type="button"
                  className="icon-parchment-btn"
                  aria-label="Next week"
                  disabled={!canAdvanceWeek}
                  onClick={() => selectDate(shiftDate(selectedDate, 7))}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="stats-period-kpis">
              <div className="stats-kpi-chip">
                <span>Scheduled</span>
                <strong>{weekScheduled}</strong>
              </div>
              <div className="stats-kpi-chip">
                <span>Completed</span>
                <strong>{weekCompleted}</strong>
              </div>
              <div className="stats-kpi-chip">
                <span>Missed</span>
                <strong>{weekMissed}</strong>
              </div>
              <div className="stats-kpi-chip">
                <span>Rate</span>
                <strong>{weekPercent}%</strong>
              </div>
            </div>

            <div
              className="stats-week-chart"
              role="group"
              aria-label={`Weekly activity chart, ${weekTitle}`}
            >
              {weekly.map((day) => (
                <button
                  type="button"
                  key={day.date}
                  disabled={day.date > today}
                  className={`stats-week-column ${selectedDate === day.date ? 'selected' : ''} ${
                    day.date > today ? 'future' : ''
                  }`}
                  onClick={() => selectDate(day.date)}
                  aria-label={
                    day.date > today
                      ? `${day.weekday}: upcoming`
                      : `${day.weekday}: ${day.completedCount} of ${day.scheduledCount} quests, ${day.pointsEarned} points`
                  }
                >
                  <span className="stats-bar-track">
                    <span
                      className="stats-bar-fill"
                      style={{
                        height: `${
                          day.hasScheduledTasks
                            ? Math.max(day.completionPercent, day.completedCount ? 8 : 0)
                            : 0
                        }%`,
                      }}
                    />
                  </span>
                  <strong>{day.weekday}</strong>
                  <small>{day.hasScheduledTasks ? `${day.completedCount}/${day.scheduledCount}` : '—'}</small>
                  <small>{day.date <= today ? `${day.pointsEarned}p` : 'soon'}</small>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Monthly Period View */}
        {period === 'monthly' && (
          <div className="stats-period-body">
            <div className="stats-section-heading stats-month-heading">
              <div>
                <p style={{ margin: 0, fontWeight: 700, color: 'var(--text-brown)' }}>{monthTitle}</p>
              </div>
              <div className="stats-date-controls stats-month-controls">
                <button
                  type="button"
                  className="icon-parchment-btn"
                  aria-label="Previous month"
                  onClick={() => setMonthCursor((month) => shiftMonth(month, -1))}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  className="stats-today-button"
                  onClick={() => setMonthCursor(currentMonthStart)}
                >
                  This month
                </button>
                <button
                  type="button"
                  className="icon-parchment-btn"
                  aria-label="Next month"
                  disabled={!canAdvanceMonth}
                  onClick={() => setMonthCursor((month) => shiftMonth(month, 1))}
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>

            <div className="stats-period-kpis">
              <div className="stats-kpi-chip">
                <span>Scheduled</span>
                <strong>{monthly.scheduledCount}</strong>
              </div>
              <div className="stats-kpi-chip">
                <span>Completed</span>
                <strong>{monthly.completedCount}</strong>
              </div>
              <div className="stats-kpi-chip">
                <span>Missed</span>
                <strong>{monthly.missedCount}</strong>
              </div>
              <div className="stats-kpi-chip">
                <span>Rate</span>
                <strong>{monthly.completionPercent}%</strong>
              </div>
            </div>

            <div className="stats-calendar-weekdays" aria-hidden="true">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                <span key={`${day}-${index}`}>{day}</span>
              ))}
            </div>
            <div className="stats-activity-calendar" aria-label={`${monthTitle} activity calendar`}>
              {monthDates.map((date) => {
                const dateValue = monthlyDays.get(date);
                const inMonth = isDateInMonth(date, monthCursor);
                const active = (dateValue?.completedCount ?? 0) > 0;
                const isFuture = date > today;
                const intensity = dateValue?.completionPercent ?? 0;
                return (
                  <button
                    key={date}
                    type="button"
                    disabled={!inMonth || isFuture}
                    className={`stats-activity-day ${!inMonth ? 'outside' : ''} ${
                      active
                        ? `active intensity-${
                            intensity >= 75 ? 'high' : intensity >= 40 ? 'medium' : 'low'
                          }`
                        : ''
                    } ${isFuture ? 'future' : ''} ${selectedDate === date ? 'selected' : ''}`}
                    onClick={() => {
                      selectDate(date);
                      setPeriod('daily');
                    }}
                    aria-label={
                      isFuture
                        ? `${parseLocalDate(date).toLocaleDateString(undefined, {
                            month: 'long',
                            day: 'numeric',
                          })}: upcoming`
                        : `${parseLocalDate(date).toLocaleDateString(undefined, {
                            month: 'long',
                            day: 'numeric',
                          })}: ${dateValue?.completedCount ?? 0} tasks complete, ${
                            dateValue?.pointsEarned ?? 0
                          } points`
                    }
                    title={
                      isFuture
                        ? 'Upcoming day'
                        : `${dateValue?.completedCount ?? 0} tasks · ${
                            dateValue?.pointsEarned ?? 0
                          } pts`
                    }
                  >
                    <span>{parseLocalDate(date).getDate()}</span>
                    {active && <small>{dateValue?.completedCount}</small>}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Visual Analytics Charts */}
        <StatsCharts
          periodLabel={chartData.label}
          completedCount={chartData.completedCount}
          scheduledCount={chartData.scheduledCount}
          missedCount={chartData.missedCount}
          pointsEarned={chartData.pointsEarned}
          points={chartData.points}
        />
      </section>

      {/* D. Achievements and Milestones */}
      <section className="stats-panel" aria-labelledby="stats-achievements-title">
        <div className="stats-section-heading">
          <div>
            <h2 id="stats-achievements-title">Milestones</h2>
            <p>Earned milestones stay with your adventure.</p>
          </div>
          <RpgArtwork name="achievementStar" size={30} />
        </div>
        <div className="stats-achievement-list">
          {ACHIEVEMENTS.map((achievement) => {
            const progressValue = getAchievementProgress(progress, achievement, today);
            const isUnlocked = unlocked.has(achievement.id);
            const percent = Math.min(100, Math.round((progressValue / achievement.target) * 100));
            return (
              <article
                key={achievement.id}
                className={`stats-achievement ${isUnlocked ? 'unlocked' : ''}`}
              >
                <span className="stats-achievement-icon">
                  <RpgArtwork name={ACHIEVEMENT_ART[achievement.id] ?? 'badgeShield'} size={29} />
                </span>
                <div className="stats-achievement-copy">
                  <strong>{achievement.title}</strong>
                  <small>{achievement.description}</small>
                  {!isUnlocked && (
                    <span className="stats-achievement-track">
                      <i style={{ width: `${percent}%` }} />
                    </span>
                  )}
                </div>
                <span className="stats-achievement-status">
                  {isUnlocked
                    ? 'Earned'
                    : `${Math.min(progressValue, achievement.target)}/${achievement.target}`}
                </span>
              </article>
            );
          })}
        </div>
      </section>
    </section>
  );
}
