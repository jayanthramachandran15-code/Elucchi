import { ElucchiAppState, HabitTask, TaskSchedule, TaskScheduleVersion } from '../types/elucchi';
import { formatLocalDate } from './habitEngine';
import { gradeTask } from './taskGrading';

export interface TaskDraft {
  title: string;
  description: string;
  estimatedDurationMinutes?: number;
  schedule: TaskSchedule;
}

export function validateTaskDraft(draft: TaskDraft): string | null {
  if (!draft.title.trim()) return 'Enter a task name.';
  if (draft.title.trim().length > 80) return 'Task names can be up to 80 characters.';
  if (draft.description.trim().length > 240) return 'Descriptions can be up to 240 characters.';
  if (draft.estimatedDurationMinutes !== undefined &&
    (!Number.isInteger(draft.estimatedDurationMinutes) || draft.estimatedDurationMinutes < 1 || draft.estimatedDurationMinutes > 1440)) {
    return 'Estimated duration must be a whole number from 1 to 1,440 minutes.';
  }
  if (draft.schedule.type === 'recurring') {
    const days = new Set(draft.schedule.daysOfWeek);
    if (days.size === 0 || [...days].some((day) => !Number.isInteger(day) || day < 0 || day > 6)) {
      return 'Choose at least one valid weekday.';
    }
  } else {
    const dateParts = draft.schedule.date.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!dateParts) return 'Choose a valid date.';
    const [, year, month, day] = dateParts;
    const parsed = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
    if (parsed.toISOString().slice(0, 10) !== draft.schedule.date) return 'Choose a valid date.';
  }
  return null;
}

function createTaskId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return `custom-${crypto.randomUUID()}`;
  }
  return `custom-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function toTaskFields(draft: TaskDraft) {
  const grade = gradeTask(draft.title, draft.estimatedDurationMinutes, draft.description);
  return {
    title: draft.title.trim(),
    description: draft.description.trim() || undefined,
    difficulty: grade.difficulty,
    grade: grade.grade,
    customPoints: grade.basePoints,
    estimatedDurationMinutes: draft.estimatedDurationMinutes,
    schedule: draft.schedule.type === 'recurring'
      ? { type: 'recurring' as const, daysOfWeek: [...new Set(draft.schedule.daysOfWeek)].sort() }
      : { ...draft.schedule },
  };
}

function taskVersion(task: HabitTask): TaskScheduleVersion['task'] {
  return {
    id: task.id, title: task.title, description: task.description,
    difficulty: task.difficulty, grade: task.grade, customPoints: task.customPoints,
    estimatedDurationMinutes: task.estimatedDurationMinutes,
    archived: task.archived,
    schedule: task.schedule.type === 'recurring'
      ? { type: 'recurring', daysOfWeek: [...task.schedule.daysOfWeek] }
      : { ...task.schedule },
    createdAt: task.createdAt,
  };
}

function previousDate(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00`);
  date.setDate(date.getDate() - 1);
  return formatLocalDate(date);
}

function ensureTaskVersion(history: TaskScheduleVersion[], task: HabitTask): TaskScheduleVersion[] {
  if (history.some((entry) => entry.task.id === task.id && entry.endsOn === null)) return history;
  const created = new Date(task.createdAt);
  const startsOn = task.startsOn ?? (Number.isNaN(created.getTime()) ? formatLocalDate() : formatLocalDate(created));
  return [...history, { task: taskVersion(task), startsOn, endsOn: null }];
}

function completeHistory(state: ElucchiAppState): TaskScheduleVersion[] {
  let history = [...(state.taskScheduleHistory ?? [])];
  for (const task of state.tasks) history = ensureTaskVersion(history, task);
  return history;
}

/** Adds a task definition without changing any avatar progress or history. */
export function createCustomTask(
  state: ElucchiAppState,
  draft: TaskDraft,
  now: Date = new Date(),
  id = createTaskId(),
  startsOn = formatLocalDate(now),
): ElucchiAppState {
  const error = validateTaskDraft(draft);
  if (error) throw new Error(error);
  if (state.tasks.some((task) => task.id === id)) throw new Error('Task id must be unique.');
  const task: HabitTask = { id, ...toTaskFields(draft), createdAt: now.toISOString(), startsOn };
  const version: TaskScheduleVersion = { task: taskVersion(task), startsOn, endsOn: null };
  return { ...state, tasks: [...state.tasks, task], taskScheduleHistory: [...completeHistory(state), version] };
}

/** Updates a task in place by id, retaining its id and creation date for old records. */
export function updateHabitTask(
  state: ElucchiAppState,
  taskId: string,
  draft: TaskDraft,
  requestedEffectiveDate = formatLocalDate(),
): ElucchiAppState {
  const error = validateTaskDraft(draft);
  if (error) throw new Error(error);
  if (!state.tasks.some((task) => task.id === taskId)) return state;
  const current = state.tasks.find((task) => task.id === taskId)!;
  const complete = completeHistory(state);
  const firstVersionDate = complete.filter((entry) => entry.task.id === taskId)
    .map((entry) => entry.startsOn).sort()[0] ?? requestedEffectiveDate;
  const effectiveDate = requestedEffectiveDate < firstVersionDate ? firstVersionDate : requestedEffectiveDate;
  const history = complete
    .filter((entry) => entry.task.id !== taskId || entry.startsOn < effectiveDate)
    .map((entry) => entry.task.id === taskId && (entry.endsOn === null || entry.endsOn >= effectiveDate)
      ? { ...entry, endsOn: previousDate(effectiveDate) }
      : entry);
  const nextTask = { ...current, ...toTaskFields(draft), startsOn: effectiveDate };
  history.push({ task: taskVersion(nextTask), startsOn: effectiveDate, endsOn: null });
  return {
    ...state,
    tasks: state.tasks.map((task) => task.id === taskId ? nextTask : task),
    taskScheduleHistory: history,
  };
}

/** Removes the schedule while leaving all avatar completion and reward history untouched. */
export function deleteHabitTask(state: ElucchiAppState, taskId: string, effectiveDate = formatLocalDate()): ElucchiAppState {
  const current = state.tasks.find((task) => task.id === taskId);
  if (!current) return state;
  const history = completeHistory(state).flatMap((entry) => {
    if (entry.task.id !== taskId || entry.endsOn !== null) return [entry];
    if (effectiveDate < entry.startsOn) return [];
    return [{ ...entry, endsOn: effectiveDate }];
  });
  return { ...state, tasks: state.tasks.filter((task) => task.id !== taskId), taskScheduleHistory: history };
}
