import { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Circle, MoveLeft, MoveRight, Pencil, Trash2 } from 'lucide-react';
import { formatLocalDate, parseLocalDate } from '../engine/habitEngine';
import {
  createCalendarViewState,
  getCalendarDaySummary,
  getMonthCalendarDates,
  isDateInMonth,
  moveCalendarDisplayedMonth,
  moveCalendarSelectedDate,
  resetCalendarViewToToday,
  selectCalendarDate,
} from '../engine/calendarEngine';
import { AvatarProgress, EconomyConfig, HabitTask, TaskScheduleVersion } from '../types/elucchi';
import { RpgArtwork } from './RpgArtwork';

interface CalendarScreenProps {
  tasks: HabitTask[];
  progress: AvatarProgress;
  config: EconomyConfig;
  taskScheduleHistory?: TaskScheduleVersion[];
  onCreateTask: (date: string) => void;
  onEditTask: (task: HabitTask, date: string) => void;
  onDeleteTask: (task: HabitTask) => void;
  onToggleTask: (task: HabitTask, date: string) => void;
}

const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const GRADE_NAME: Record<NonNullable<HabitTask['grade']>, string> = {
  E: 'Very Easy', D: 'Easy', C: 'Moderate', B: 'Hard', A: 'Very Hard', S: 'Exceptional',
};

export function CalendarScreen({ tasks, progress, config, taskScheduleHistory, onCreateTask, onEditTask, onDeleteTask, onToggleTask }: CalendarScreenProps) {
  const today = formatLocalDate();
  const [calendarView, setCalendarView] = useState(() => createCalendarViewState(today));
  const { selectedDate } = calendarView;
  const selectedDateObject = useMemo(() => parseLocalDate(selectedDate), [selectedDate]);
  const displayedMonth = useMemo(() => parseLocalDate(calendarView.displayedMonth), [calendarView.displayedMonth]);
  const monthDates = useMemo(() => getMonthCalendarDates(displayedMonth), [displayedMonth]);
  const summary = useMemo(
    () => getCalendarDaySummary(tasks, progress, selectedDate, taskScheduleHistory),
    [tasks, progress, selectedDate, taskScheduleHistory],
  );
  const monthName = displayedMonth.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
  const selectedLabel = selectedDateObject.toLocaleDateString(undefined, {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });

  return (
    <section className="parchment-card calendar-screen" aria-label="Quest Calendar">
      <header className="calendar-heading">
        <div className="calendar-title-wrap">
          <span className="calendar-icon"><RpgArtwork name="calendar" size={27} /></span>
          <div>
            <h1>Quest Calendar</h1>
            <p>Browse scheduled quests and their saved progress.</p>
          </div>
        </div>
        <button type="button" className="calendar-today-btn" onClick={() => setCalendarView(resetCalendarViewToToday(today))}>Today</button>
      </header>

      <div className="calendar-month-controls">
        <button type="button" className="icon-parchment-btn calendar-arrow" aria-label="Previous month" onClick={() => setCalendarView((state) => moveCalendarDisplayedMonth(state, -1))}><ChevronLeft size={19} /></button>
        <strong aria-live="polite">{monthName}</strong>
        <button type="button" className="icon-parchment-btn calendar-arrow" aria-label="Next month" onClick={() => setCalendarView((state) => moveCalendarDisplayedMonth(state, 1))}><ChevronRight size={19} /></button>
      </div>

      <div className="calendar-month-grid" role="grid" aria-label={monthName}>
        {WEEKDAY_LABELS.map((label) => <div key={label} className="calendar-weekday" role="columnheader">{label}</div>)}
        {monthDates.map((dateStr) => {
          const date = parseLocalDate(dateStr);
          const daySummary = getCalendarDaySummary(tasks, progress, dateStr, taskScheduleHistory);
          const isSelected = dateStr === selectedDate;
          const isToday = dateStr === today;
          const inMonth = isDateInMonth(dateStr, displayedMonth);
          const hasTasks = daySummary.tasks.length > 0;
          const allDone = hasTasks && daySummary.completedCount === daySummary.tasks.length;
          return (
            <button
              key={dateStr}
              type="button"
              role="gridcell"
              aria-label={`${date.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}, ${daySummary.completedCount} of ${daySummary.tasks.length} quests complete`}
              aria-pressed={isSelected}
              className={`calendar-day ${!inMonth ? 'outside-month' : ''} ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''}`}
              onClick={() => setCalendarView(selectCalendarDate(dateStr))}
            >
              <span>{date.getDate()}</span>
              {hasTasks && <span className={`calendar-day-marker ${allDone ? 'complete' : ''}`} aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      <div className="calendar-day-navigation" aria-label="Selected date navigation">
        <button type="button" className="calendar-inline-nav" aria-label="Previous day" onClick={() => setCalendarView((state) => moveCalendarSelectedDate(state, -1))}><MoveLeft size={15} /> Previous day</button>
        <button type="button" className="calendar-inline-nav" aria-label="Next day" onClick={() => setCalendarView((state) => moveCalendarSelectedDate(state, 1))}>Next day <MoveRight size={15} /></button>
      </div>

      <section className="calendar-day-panel" aria-labelledby="calendar-selected-day">
        <div className="calendar-day-heading">
          <div>
            <h2 id="calendar-selected-day">{selectedLabel}</h2>
            <p>{summary.completedCount} of {summary.tasks.length} quests complete</p>
          </div>
          <div className="calendar-day-heading-actions"><span className="calendar-earned"><RpgArtwork name="points" size={20} /> {summary.earnedPoints} pts</span>
            <button type="button" className="wood-button wood-button-sm calendar-add-task" onClick={() => onCreateTask(selectedDate)}><RpgArtwork name="addQuest" size={20} /> Add quest</button></div>
        </div>
        {summary.tasks.length === 0 ? (
          <div className="calendar-empty"><RpgArtwork name="questBoard" size={62} /><p>No quests are scheduled for this day. Add a quest to begin your calendar.</p></div>
        ) : (
          <ul className="calendar-task-list">
            {summary.tasks.map((task) => {
              const activeTask = tasks.find((current) => current.id === task.id);
              const canToggle = Boolean(activeTask) && selectedDate <= today;
              const record = progress.completionRecords[`${progress.avatarId}:${selectedDate}:${task.id}`];
              const reward = record?.awardedPoints ?? task.customPoints ?? config.difficultyPoints[task.difficulty];
              return (
                <li key={`${task.id}-${task.schedule.type === 'one-time' ? task.schedule.date : 'recurring'}`} className={`calendar-task ${record ? 'completed' : ''}`}>
                  <button type="button" className="calendar-task-state" disabled={!canToggle} aria-label={record ? `Undo ${task.title} completion` : `Complete ${task.title}`} title={!activeTask ? 'This removed quest is kept for history' : selectedDate > today ? 'Future quests cannot be completed yet' : undefined} onClick={() => onToggleTask(task, selectedDate)}>
                    {record ? <Check size={16} /> : <Circle size={15} />}
                  </button>
                  <span className="calendar-task-copy">
                    <strong>{task.title}</strong>
                    <small>{task.schedule.type === 'one-time' ? 'Selected day' : task.schedule.daysOfWeek.length === 7 ? 'Daily' : 'Recurring'} · {task.grade ? `Grade ${task.grade} · ${GRADE_NAME[task.grade]}` : task.difficulty}</small>
                  </span>
                  <span className="calendar-task-points">{record ? `+${reward}` : `${reward}`} pts</span>
                  {activeTask && <span className="calendar-task-actions">
                    <button type="button" aria-label={`Edit ${task.title}`} title="Edit quest" onClick={() => onEditTask(activeTask, selectedDate)}><Pencil size={15} /></button>
                    <button type="button" aria-label={`Delete ${task.title}`} title="Delete quest" onClick={() => onDeleteTask(activeTask)}><Trash2 size={15} /></button>
                  </span>}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </section>
  );
}
