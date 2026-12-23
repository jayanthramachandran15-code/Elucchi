import { describe, expect, it } from 'vitest';
import { createEmptyAvatarProgress, formatLocalDate, getCompletionKey, getTasksForDate, toggleTaskCompletion } from './habitEngine';
import { createSampleState } from '../test/fixtures/sampleData';
import { createCustomTask, deleteHabitTask, TaskDraft, updateHabitTask } from './taskManagement';
import { getDayStats } from './statsEngine';
import { getCalendarDaySummary } from './calendarEngine';
import { gradeTask } from './taskGrading';

const recurringDraft: TaskDraft = {
  title: 'Morning walk',
  description: 'Walk around the block',
  estimatedDurationMinutes: 30,
  schedule: { type: 'recurring', daysOfWeek: [1, 3, 5] },
};

describe('taskManagement', () => {
  it('creates a custom recurring task with a unique stable id and configured base reward', () => {
    const now = new Date(2026, 0, 5, 10);
    const state = createCustomTask(createSampleState(now), recurringDraft, now, 'custom-walk');
    const task = state.tasks.find((entry) => entry.id === 'custom-walk');
    expect(task).toMatchObject({
      title: 'Morning walk',
      grade: gradeTask('Morning walk', 30, 'Walk around the block').grade,
      customPoints: gradeTask('Morning walk', 30, 'Walk around the block').basePoints,
      estimatedDurationMinutes: 30,
      createdAt: now.toISOString(),
    });
    expect(task?.startsOn).toBe(formatLocalDate(now));
    expect(state.taskScheduleHistory?.at(-1)?.startsOn).toBe(formatLocalDate(now));
    expect(getTasksForDate(state.tasks, '2026-01-05').some((entry) => entry.id === 'custom-walk')).toBe(true);
    expect(getTasksForDate(state.tasks, '2026-01-06').some((entry) => entry.id === 'custom-walk')).toBe(false);
  });

  it('creates a one-time task on the Calendar selected date only', () => {
    const now = new Date(2026, 0, 10, 10);
    const base = createSampleState(now);
    const state = createCustomTask({ ...base, tasks: [], taskScheduleHistory: [] }, {
      ...recurringDraft, title: 'Doctor visit', schedule: { type: 'one-time', date: '2026-01-08' },
    }, now, 'custom-visit', '2026-01-08');
    expect(getTasksForDate(state.tasks, '2026-01-07')).toHaveLength(0);
    expect(getTasksForDate(state.tasks, '2026-01-08').map((task) => task.id)).toEqual(['custom-visit']);
    expect(getTasksForDate(state.tasks, '2026-01-09')).toHaveLength(0);
  });

  it('shares Calendar completion state with Home and can reverse the exact reward', () => {
    const now = new Date(2026, 0, 5, 10);
    const base = createSampleState(now);
    const initial = createCustomTask({ ...base, tasks: [], taskScheduleHistory: [], avatarProgressMap: { [base.selectedAvatarId]: createEmptyAvatarProgress(base.selectedAvatarId) } }, recurringDraft, now, 'custom-walk');
    const date = formatLocalDate(now);
    const calendarTask = getCalendarDaySummary(initial.tasks, initial.avatarProgressMap[initial.selectedAvatarId], date, initial.taskScheduleHistory).tasks[0];
    const completed = toggleTaskCompletion(initial, calendarTask.id, date, now, calendarTask)!;
    const homeTask = getTasksForDate(completed.nextState.tasks, date).find((task) => task.id === calendarTask.id)!;
    const recordKey = getCompletionKey(completed.nextState.selectedAvatarId, date, homeTask.id);
    expect(completed.nextState.avatarProgressMap[completed.nextState.selectedAvatarId].completionRecords[recordKey].basePoints)
      .toBe(gradeTask('Morning walk', 30, 'Walk around the block').basePoints);
    expect(completed.nextState.avatarProgressMap[completed.nextState.selectedAvatarId].completionRecords[recordKey].grade)
      .toBe(gradeTask('Morning walk', 30, 'Walk around the block').grade);
    expect(getCalendarDaySummary(completed.nextState.tasks, completed.nextState.avatarProgressMap[completed.nextState.selectedAvatarId], date, completed.nextState.taskScheduleHistory).completedCount).toBe(1);
    const undone = toggleTaskCompletion(completed.nextState, homeTask.id, date, now)!;
    expect(undone.action).toBe('reversed');
    expect(undone.pointsDelta).toBe(-completed.pointsDelta);
  });

  it('edits task fields without changing its id, creation date, or prior completion record', () => {
    const now = new Date(2026, 0, 5, 10);
    const initial = createCustomTask(createSampleState(now), recurringDraft, now, 'custom-walk');
    const date = formatLocalDate(now);
    const completed = toggleTaskCompletion(initial, 'custom-walk', date, now)!;
    const before = completed.nextState.avatarProgressMap[completed.nextState.selectedAvatarId];
    const key = getCompletionKey(before.avatarId, date, 'custom-walk');
    const revised = updateHabitTask(completed.nextState, 'custom-walk', {
      ...recurringDraft,
      title: 'Evening walk',
    });
    const after = revised.avatarProgressMap[before.avatarId];
    expect(revised.tasks.find((task) => task.id === 'custom-walk')).toMatchObject({
      title: 'Evening walk', grade: gradeTask('Evening walk', 30, 'Walk around the block').grade,
      customPoints: gradeTask('Evening walk', 30, 'Walk around the block').basePoints, createdAt: now.toISOString(),
    });
    expect(after.completionRecords[key]).toEqual(before.completionRecords[key]);

    const reversed = toggleTaskCompletion(revised, 'custom-walk', date, now);
    expect(reversed?.action).toBe('reversed');
    expect(reversed?.pointsDelta).toBe(-completed.pointsDelta);
  });

  it('keeps the old recurring schedule for earlier dates when edited', () => {
    const now = new Date(2026, 0, 5, 10);
    const base = createSampleState(now);
    const initial = createCustomTask({ ...base, tasks: [], taskScheduleHistory: [], avatarProgressMap: { [base.selectedAvatarId]: createEmptyAvatarProgress(base.selectedAvatarId) } }, recurringDraft, now, 'custom-walk');
    const revised = updateHabitTask(initial, 'custom-walk', {
      ...recurringDraft, schedule: { type: 'recurring', daysOfWeek: [1] }, title: 'Monday walk',
    }, '2026-01-07');
    const history = revised.taskScheduleHistory!;
    expect(history).toHaveLength(2);
    expect(getCalendarDaySummary(revised.tasks, revised.avatarProgressMap[revised.selectedAvatarId], '2026-01-05', history).tasks[0].title)
      .toBe('Morning walk');
    expect(getCalendarDaySummary(revised.tasks, revised.avatarProgressMap[revised.selectedAvatarId], '2026-01-07', history).tasks)
      .toHaveLength(0);
    expect(getDayStats(revised.tasks, revised.avatarProgressMap[revised.selectedAvatarId], '2026-01-05', history).scheduledCount).toBe(1);
    expect(getDayStats(revised.tasks, revised.avatarProgressMap[revised.selectedAvatarId], '2026-01-07', history).scheduledCount).toBe(0);
    const completedHistoricalOccurrence = toggleTaskCompletion(revised, 'custom-walk', '2026-01-05', now, history[0].task as typeof revised.tasks[number]);
    expect(completedHistoricalOccurrence?.nextState.avatarProgressMap[revised.selectedAvatarId].completionRecords[
      getCompletionKey(revised.selectedAvatarId, '2026-01-05', 'custom-walk')
    ].basePoints).toBe(gradeTask('Morning walk', 30, 'Walk around the block').basePoints);
  });

  it('retains the deleted task schedule in Calendar and Stats history', () => {
    const now = new Date(2026, 0, 5, 10);
    const base = createSampleState(now);
    const initial = createCustomTask({ ...base, tasks: [], taskScheduleHistory: [], avatarProgressMap: { [base.selectedAvatarId]: createEmptyAvatarProgress(base.selectedAvatarId) } }, recurringDraft, now, 'custom-walk');
    const deleted = deleteHabitTask(initial, 'custom-walk', '2026-01-06');
    const progress = deleted.avatarProgressMap[deleted.selectedAvatarId];
    expect(deleted.tasks).toHaveLength(0);
    expect(getCalendarDaySummary(deleted.tasks, progress, '2026-01-05', deleted.taskScheduleHistory).tasks[0].title).toBe('Morning walk');
    expect(getDayStats(deleted.tasks, progress, '2026-01-05', deleted.taskScheduleHistory).scheduledCount).toBe(1);
    expect(getDayStats(deleted.tasks, progress, '2026-01-07', deleted.taskScheduleHistory).scheduledCount).toBe(0);
  });

  it('deletes only the schedule and preserves completion and point history', () => {
    const now = new Date(2026, 0, 5, 10);
    const initial = createCustomTask(createSampleState(now), recurringDraft, now, 'custom-walk');
    const completed = toggleTaskCompletion(initial, 'custom-walk', formatLocalDate(now), now)!;
    const avatarId = completed.nextState.selectedAvatarId;
    const history = completed.nextState.avatarProgressMap[avatarId];
    const deleted = deleteHabitTask(completed.nextState, 'custom-walk');
    expect(deleted.tasks.some((task) => task.id === 'custom-walk')).toBe(false);
    expect(deleted.avatarProgressMap[avatarId].completionRecords).toEqual(history.completionRecords);
    expect(deleted.avatarProgressMap[avatarId].pointsBalance).toBe(history.pointsBalance);
  });

  it('prevents a second reward for the same task occurrence', () => {
    const now = new Date(2026, 0, 5, 10);
    const initial = createCustomTask(createSampleState(now), recurringDraft, now, 'custom-walk');
    const date = formatLocalDate(now);
    const first = toggleTaskCompletion(initial, 'custom-walk', date, now)!;
    const second = toggleTaskCompletion(first.nextState, 'custom-walk', date, now)!;
    expect(second.action).toBe('reversed');
    expect(second.nextState.avatarProgressMap[second.nextState.selectedAvatarId].pointsBalance)
      .toBe(initial.avatarProgressMap[initial.selectedAvatarId].pointsBalance);
  });

  it('rejects empty names, invalid duration estimates, and recurring schedules without weekdays', () => {
    const state = createSampleState(new Date(2026, 0, 5, 10));
    expect(() => createCustomTask(state, { ...recurringDraft, title: ' ' })).toThrow('task name');
    expect(() => createCustomTask(state, { ...recurringDraft, estimatedDurationMinutes: 0 })).toThrow('Estimated duration');
    expect(() => createCustomTask(state, { ...recurringDraft, schedule: { type: 'recurring', daysOfWeek: [] } })).toThrow('weekday');
  });
});
