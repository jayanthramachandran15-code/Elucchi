import { AvatarProgress, HabitTask, TaskScheduleVersion } from '../types/elucchi';
import { addDays, formatLocalDate, getCompletionKey, getTasksForDate, parseLocalDate } from './habitEngine';

export interface CalendarViewState {
  /** The day whose schedule, completion state, and actions are being shown. */
  selectedDate: string;
  /** The first local calendar day of the month currently shown in the grid. */
  displayedMonth: string;
}

function getMonthStart(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return formatLocalDate(new Date(date.getFullYear(), date.getMonth(), 1, 12));
}

export function createCalendarViewState(today: string): CalendarViewState {
  return { selectedDate: today, displayedMonth: getMonthStart(today) };
}

/** Selecting a day intentionally synchronizes the month grid to that day. */
export function selectCalendarDate(date: string): CalendarViewState {
  return { selectedDate: date, displayedMonth: getMonthStart(date) };
}

export function moveCalendarSelectedDate(state: CalendarViewState, days: number): CalendarViewState {
  return selectCalendarDate(addDays(state.selectedDate, days));
}

/** Month browsing changes the grid cursor only; selected-day details stay put. */
export function moveCalendarDisplayedMonth(state: CalendarViewState, months: number): CalendarViewState {
  const month = parseLocalDate(state.displayedMonth);
  month.setMonth(month.getMonth() + months);
  return { ...state, displayedMonth: getMonthStart(formatLocalDate(month)) };
}

export function resetCalendarViewToToday(today: string): CalendarViewState {
  return createCalendarViewState(today);
}

/** Returns 42 local-calendar dates, beginning with the Sunday before the month. */
export function getMonthCalendarDates(month: Date): string[] {
  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const first = new Date(year, monthIndex, 1, 12);
  first.setDate(first.getDate() - first.getDay());
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(first);
    date.setDate(first.getDate() + index);
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });
}

export interface CalendarDaySummary {
  tasks: HabitTask[];
  completedCount: number;
  earnedPoints: number;
}

/** Uses the saved completion records as the source of truth for a selected date. */
export function getCalendarDaySummary(
  tasks: HabitTask[],
  progress: AvatarProgress,
  dateStr: string,
  history?: TaskScheduleVersion[],
): CalendarDaySummary {
  const scheduledTasks = history
    ? history.filter((version) => version.startsOn <= dateStr && (version.endsOn === null || version.endsOn >= dateStr) &&
      getTasksForDate([version.task as HabitTask], dateStr).length > 0)
      .map((version) => version.task as HabitTask)
      .filter((task, index, list) => list.findIndex((candidate) => candidate.id === task.id) === index)
    : getTasksForDate(tasks, dateStr);
  let completedCount = 0;
  let earnedPoints = 0;

  for (const task of scheduledTasks) {
    const record = progress.completionRecords[getCompletionKey(progress.avatarId, dateStr, task.id)];
    if (record) {
      completedCount += 1;
      earnedPoints += record.awardedPoints;
    }
  }

  return { tasks: scheduledTasks, completedCount, earnedPoints };
}

export function isDateInMonth(dateStr: string, month: Date): boolean {
  const date = parseLocalDate(dateStr);
  return date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth();
}
