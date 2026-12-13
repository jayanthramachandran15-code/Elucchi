import { useMemo, useState } from 'react';
import { Award, Check, ChevronLeft, ChevronRight, Coins, Flame, Target, TrendingUp, Wallet, ShoppingBag, Sprout } from 'lucide-react';
import { addDays, computeCurrentStreak, formatLocalDate, parseLocalDate } from '../engine/habitEngine';
import { getMonthCalendarDates, isDateInMonth } from '../engine/calendarEngine';
import { ACHIEVEMENTS, getAchievementProgress, getDayStats, getMonthlyStats, getOverviewStats, getScheduledTasksForStatsDate, getWeeklyStats } from '../engine/statsEngine';
import { AvatarProgress, HabitTask, TaskScheduleVersion } from '../types/elucchi';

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
  const [selectedDate, setSelectedDate] = useState(today);
  const [monthCursor, setMonthCursor] = useState(() => parseLocalDate(today));
  const daily = useMemo(() => getDayStats(tasks, progress, selectedDate, taskScheduleHistory, today), [tasks, progress, selectedDate, taskScheduleHistory, today]);
  const weekly = useMemo(() => getWeeklyStats(tasks, progress, selectedDate, taskScheduleHistory, today), [tasks, progress, selectedDate, taskScheduleHistory, today]);
  const monthly = useMemo(() => getMonthlyStats(tasks, progress, monthCursor, taskScheduleHistory, today), [tasks, progress, monthCursor, taskScheduleHistory, today]);
  const overview = getOverviewStats(tasks, progress, today, taskScheduleHistory);
  const monthDates = useMemo(() => getMonthCalendarDates(monthCursor), [monthCursor]);
  const unlocked = new Set(progress.unlockedAchievementIds ?? []);
  const dateTitle = parseLocalDate(selectedDate).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const monthTitle = monthCursor.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const weekTitle = `${parseLocalDate(weekly[0].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} – ${parseLocalDate(weekly[6].date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
  const dailyTasks = getScheduledTasksForStatsDate(tasks, selectedDate, taskScheduleHistory);
  const monthlyDays = new Map(monthly.days.map((day) => [day.date, day]));
  const weekCompleted = weekly.reduce((sum, day) => sum + day.completedCount, 0);
  const weekScheduled = weekly.reduce((sum, day) => sum + day.scheduledCount, 0);
  const weekPoints = weekly.reduce((sum, day) => sum + day.pointsEarned, 0);
  const weekPercent = weekScheduled ? Math.round(weekCompleted / weekScheduled * 100) : 0;
  const currentWeekStart = addDays(today, -parseLocalDate(today).getDay());
  const canAdvanceWeek = addDays(weekly[0].date, 7) <= currentWeekStart;
  const currentMonthStart = new Date(parseLocalDate(today).getFullYear(), parseLocalDate(today).getMonth(), 1, 12);
  const canAdvanceMonth = monthCursor.getFullYear() < currentMonthStart.getFullYear() ||
    (monthCursor.getFullYear() === currentMonthStart.getFullYear() && monthCursor.getMonth() < currentMonthStart.getMonth());

  const selectDate = (date: string) => {
    setSelectedDate(date);
    setMonthCursor(parseLocalDate(date));
  };

  return (
    <section className="stats-screen" aria-label="Adventure progress dashboard">
      <header className="stats-page-heading">
        <span className="stats-page-icon"><TrendingUp size={20} /></span>
        <div><h1>Adventure Chronicle</h1><p>Your saved quests, points, and steady progress.</p></div>
      </header>

      <section className="stats-panel" aria-labelledby="stats-overview-title">
        <h2 id="stats-overview-title">Overview</h2>
        <div className="stats-overview-grid">
          <article className="stats-metric"><span><Check size={15} /> Tasks completed</span><strong>{overview.totalCompletedTasks}</strong></article>
          <article className="stats-metric"><span><Target size={15} /> Overall completion</span><strong>{overview.overallCompletionPercent}%</strong><div className="stats-progress-track"><span style={{ width: `${overview.overallCompletionPercent}%` }} /></div></article>
          <article className="stats-metric"><span><Flame size={15} /> Current streak</span><strong>{overview.currentStreak} <small>days</small></strong></article>
          <article className="stats-metric"><span><Award size={15} /> Best streak</span><strong>{overview.bestStreak} <small>days</small></strong></article>
          <article className="stats-metric"><span><Coins size={15} /> Total points earned</span><strong>{overview.totalPointsEarned}</strong></article>
          <article className="stats-metric"><span><ShoppingBag size={15} /> Total points spent</span><strong>{overview.totalPointsSpent}</strong></article>
          <article className="stats-metric"><span><Wallet size={15} /> Spendable balance</span><strong>{overview.currentPointBalance}</strong></article>
          <article className="stats-metric"><span><Sprout size={15} /> Active habits</span><strong>{overview.activeHabits}</strong></article>
        </div>
      </section>

      <section className="stats-panel" aria-labelledby="stats-daily-title">
        <div className="stats-section-heading">
          <div><h2 id="stats-daily-title">Daily progress</h2><p>{dateTitle}</p></div>
          <div className="stats-date-controls">
            <button type="button" className="icon-parchment-btn" aria-label="Previous day" onClick={() => selectDate(shiftDate(selectedDate, -1))}><ChevronLeft size={18} /></button>
            <button type="button" className="stats-today-button" onClick={() => selectDate(today)}>Today</button>
            <button type="button" className="icon-parchment-btn" aria-label="Next day" disabled={selectedDate >= today} onClick={() => selectDate(shiftDate(selectedDate, 1))}><ChevronRight size={18} /></button>
          </div>
        </div>
        <div className="stats-daily-summary">
          <strong>{daily.hasScheduledTasks ? `${daily.completedCount} / ${daily.scheduledCount}` : '—'}</strong>
          <span>{daily.hasScheduledTasks ? `${daily.completionPercent}% of quests complete` : 'No tasks scheduled'}</span>
          <span className="stats-streak-chip"><Flame size={14} /> {computeCurrentStreak(progress.activeDates, selectedDate)} day streak on this date</span>
          <span className="stats-points-chip"><Coins size={14} /> {daily.pointsEarned} pts</span>
        </div>
        {dailyTasks.length > 0 && (
          <ul className="stats-daily-task-list">
            {dailyTasks.map((task) => {
              const record = progress.completionRecords[`${progress.avatarId}:${selectedDate}:${task.id}`];
              return <li key={task.id} className={record ? 'done' : ''}><span className="stats-task-dot">{record ? <Check size={13} /> : null}</span><span>{task.title}</span><small>{record ? `+${record.awardedPoints} pts` : 'Not completed'}</small></li>;
            })}
          </ul>
        )}
      </section>

      <section className="stats-panel" aria-labelledby="stats-weekly-title">
        <div className="stats-section-heading">
          <div><h2 id="stats-weekly-title">Weekly progress</h2><p>{weekTitle}</p></div>
          <div className="stats-period-controls">
            <button type="button" className="icon-parchment-btn" aria-label="Previous week" onClick={() => selectDate(shiftDate(selectedDate, -7))}><ChevronLeft size={18} /></button>
            <button type="button" className="stats-today-button" onClick={() => selectDate(today)}>This week</button>
            <button type="button" className="icon-parchment-btn" aria-label="Next week" disabled={!canAdvanceWeek} onClick={() => selectDate(shiftDate(selectedDate, 7))}><ChevronRight size={18} /></button>
          </div>
        </div>
        <div className="stats-period-summary"><strong>{weekPercent}%</strong><span>{weekCompleted} / {weekScheduled} quests complete</span><span className="stats-points-chip"><Coins size={14} /> {weekPoints} pts</span></div>
        <div className="stats-week-chart" role="group" aria-label={`Weekly activity chart, ${weekTitle}`}>
          {weekly.map((day) => (
            <button type="button" key={day.date} disabled={day.date > today} className={`stats-week-column ${selectedDate === day.date ? 'selected' : ''} ${day.date > today ? 'future' : ''}`} onClick={() => selectDate(day.date)} aria-label={day.date > today ? `${day.weekday}: upcoming` : `${day.weekday}: ${day.completedCount} of ${day.scheduledCount} quests, ${day.pointsEarned} points`}>
              <span className="stats-bar-track"><span className="stats-bar-fill" style={{ height: `${day.hasScheduledTasks ? Math.max(day.completionPercent, day.completedCount ? 8 : 0) : 0}%` }} /></span>
              <strong>{day.weekday}</strong>
              <small>{day.hasScheduledTasks ? `${day.completedCount}/${day.scheduledCount}` : '—'}</small>
              <small>{day.date <= today ? `${day.pointsEarned} pts` : 'soon'}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="stats-panel" aria-labelledby="stats-monthly-title">
        <div className="stats-section-heading stats-month-heading">
          <div><h2 id="stats-monthly-title">Monthly progress</h2><p>{monthly.hasScheduledTasks ? `${monthly.completionPercent}% · ${monthly.completedCount} complete · ${monthly.pointsEarned} pts` : 'No quests were scheduled during this month'}</p></div>
          <div className="stats-date-controls stats-month-controls">
            <button type="button" className="icon-parchment-btn" aria-label="Previous month" onClick={() => setMonthCursor((month) => shiftMonth(month, -1))}><ChevronLeft size={18} /></button>
            <span className="stats-month-title">{monthTitle}</span>
            <button type="button" className="stats-today-button" onClick={() => setMonthCursor(currentMonthStart)}>This month</button>
            <button type="button" className="icon-parchment-btn" aria-label="Next month" disabled={!canAdvanceMonth} onClick={() => setMonthCursor((month) => shiftMonth(month, 1))}><ChevronRight size={18} /></button>
          </div>
        </div>
        <div className="stats-calendar-weekdays" aria-hidden="true">{['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>
        <div className="stats-activity-calendar" aria-label={`${monthTitle} activity calendar`}>
          {monthDates.map((date) => {
            const dateValue = monthlyDays.get(date);
            const inMonth = isDateInMonth(date, monthCursor);
            const active = (dateValue?.completedCount ?? 0) > 0;
            const isFuture = date > today;
            const intensity = dateValue?.completionPercent ?? 0;
            return <button key={date} type="button" disabled={!inMonth || isFuture} className={`stats-activity-day ${!inMonth ? 'outside' : ''} ${active ? `active intensity-${intensity >= 75 ? 'high' : intensity >= 40 ? 'medium' : 'low'}` : ''} ${isFuture ? 'future' : ''} ${selectedDate === date ? 'selected' : ''}`} onClick={() => selectDate(date)} aria-label={isFuture ? `${parseLocalDate(date).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}: upcoming` : `${parseLocalDate(date).toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}: ${dateValue?.completedCount ?? 0} tasks complete, ${dateValue?.pointsEarned ?? 0} points`} title={isFuture ? 'Upcoming day' : `${dateValue?.completedCount ?? 0} tasks · ${dateValue?.pointsEarned ?? 0} pts`}><span>{parseLocalDate(date).getDate()}</span>{active && <small>{dateValue?.completedCount}</small>}</button>;
          })}
        </div>
      </section>

      <section className="stats-panel" aria-labelledby="stats-achievements-title">
        <div className="stats-section-heading"><div><h2 id="stats-achievements-title">Milestones</h2><p>Earned milestones stay with your adventure.</p></div><Award size={19} color="var(--gold-accent)" /></div>
        <div className="stats-achievement-list">
          {ACHIEVEMENTS.map((achievement) => {
            const progressValue = getAchievementProgress(progress, achievement, today);
            const isUnlocked = unlocked.has(achievement.id);
            const percent = Math.min(100, Math.round(progressValue / achievement.target * 100));
            return <article key={achievement.id} className={`stats-achievement ${isUnlocked ? 'unlocked' : ''}`}>
              <span className="stats-achievement-icon">{isUnlocked ? <Check size={16} /> : <Award size={16} />}</span>
              <div className="stats-achievement-copy"><strong>{achievement.title}</strong><small>{achievement.description}</small>{!isUnlocked && <span className="stats-achievement-track"><i style={{ width: `${percent}%` }} /></span>}</div>
              <span className="stats-achievement-status">{isUnlocked ? 'Earned' : `${Math.min(progressValue, achievement.target)}/${achievement.target}`}</span>
            </article>;
          })}
        </div>
      </section>
    </section>
  );
}
