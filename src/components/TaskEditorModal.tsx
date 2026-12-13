import { FormEvent, useState } from 'react';
import { CalendarDays, Check, Repeat, X } from 'lucide-react';
import { TaskDraft, validateTaskDraft } from '../engine/taskManagement';
import { formatLocalDate } from '../engine/habitEngine';
import { EconomyConfig, HabitTask, TaskDifficulty } from '../types/elucchi';

interface TaskEditorModalProps {
  task: HabitTask | null;
  initialDate?: string;
  config: EconomyConfig;
  onSave: (draft: TaskDraft) => void;
  onClose: () => void;
}

const DAYS = [
  { label: 'S', full: 'Sunday', value: 0 }, { label: 'M', full: 'Monday', value: 1 },
  { label: 'T', full: 'Tuesday', value: 2 }, { label: 'W', full: 'Wednesday', value: 3 },
  { label: 'T', full: 'Thursday', value: 4 }, { label: 'F', full: 'Friday', value: 5 },
  { label: 'S', full: 'Saturday', value: 6 },
];

export function TaskEditorModal({ task, initialDate, config, onSave, onClose }: TaskEditorModalProps) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [difficulty, setDifficulty] = useState<TaskDifficulty>(task?.difficulty ?? 'easy');
  const [pointReward, setPointReward] = useState(String(task?.customPoints ?? config.difficultyPoints[task?.difficulty ?? 'easy']));
  const [hasCustomReward, setHasCustomReward] = useState(Boolean(task?.customPoints));
  const [scheduleKind, setScheduleKind] = useState<'daily' | 'weekdays' | 'one-time'>(() => {
    if (task?.schedule.type === 'one-time') return 'one-time';
    if (task?.schedule.type === 'recurring' && task.schedule.daysOfWeek.length !== 7) return 'weekdays';
    return 'daily';
  });
  const [weekdays, setWeekdays] = useState<number[]>(() =>
    task?.schedule.type === 'recurring' ? task.schedule.daysOfWeek : [1, 2, 3, 4, 5],
  );
  const [oneTimeDate, setOneTimeDate] = useState(() =>
    task?.schedule.type === 'one-time' ? task.schedule.date : initialDate ?? formatLocalDate(),
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const reward = Number(pointReward);
    const schedule = scheduleKind === 'one-time'
      ? { type: 'one-time' as const, date: oneTimeDate }
      : {
          type: 'recurring' as const,
          daysOfWeek: scheduleKind === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : weekdays,
        };
    const draft: TaskDraft = { title, description, difficulty, pointReward: reward, schedule };
    const validationError = validateTaskDraft(draft);
    if (validationError) {
      setError(validationError);
      return;
    }
    onSave(draft);
  };

  return (
    <div className="modal-backdrop task-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="task-editor-title" onClick={onClose}>
      <section className="modal-card task-editor-card" onClick={(event) => event.stopPropagation()}>
        <header className="modal-header">
          <h2 id="task-editor-title">{task ? 'Edit Quest' : 'Create a Quest'}</h2>
          <button type="button" className="icon-parchment-btn" onClick={onClose} aria-label="Close task editor"><X size={18} /></button>
        </header>
        <form onSubmit={handleSubmit} className="task-editor-form">
          <label className="form-field">
            <span>Task name</span>
            <input autoFocus className="parchment-input" maxLength={80} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Take a morning walk" />
          </label>
          <label className="form-field">
            <span>Description <small>(optional)</small></span>
            <textarea className="parchment-input task-description-input" maxLength={240} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="A small note to help you remember" />
          </label>

          <div className="task-editor-two-col">
            <label className="form-field">
              <span>Difficulty</span>
              <select className="parchment-input" value={difficulty} onChange={(event) => {
                const nextDifficulty = event.target.value as TaskDifficulty;
                setDifficulty(nextDifficulty);
                if (!hasCustomReward) setPointReward(String(config.difficultyPoints[nextDifficulty]));
              }}>
                <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
              </select>
            </label>
            <label className="form-field">
              <span>Base point reward</span>
              <input className="parchment-input" type="number" min="1" max="9999" step="1" inputMode="numeric" value={pointReward} onChange={(event) => {
                setHasCustomReward(true);
                setPointReward(event.target.value);
              }} />
            </label>
          </div>
          <p className="task-reward-note">Streak bonuses are added when you complete the quest, using the existing reward rules.</p>

          <fieldset className="task-schedule-fieldset">
            <legend>Schedule</legend>
            <div className="task-schedule-options">
              <button type="button" className={`task-schedule-option ${scheduleKind === 'daily' ? 'active' : ''}`} onClick={() => setScheduleKind('daily')}><Repeat size={15} /> Daily</button>
              <button type="button" className={`task-schedule-option ${scheduleKind === 'weekdays' ? 'active' : ''}`} onClick={() => setScheduleKind('weekdays')}><CalendarDays size={15} /> Choose days</button>
              <button type="button" className={`task-schedule-option ${scheduleKind === 'one-time' ? 'active' : ''}`} onClick={() => setScheduleKind('one-time')}><CalendarDays size={15} /> One time</button>
            </div>
            {scheduleKind === 'weekdays' && (
              <div className="task-weekday-picker" aria-label="Choose recurring weekdays">
                {DAYS.map((day) => {
                  const selected = weekdays.includes(day.value);
                  return <button key={day.value} type="button" aria-label={day.full} aria-pressed={selected} className={selected ? 'selected' : ''} onClick={() => setWeekdays((current) => selected ? current.filter((value) => value !== day.value) : [...current, day.value].sort())}>{day.label}</button>;
                })}
              </div>
            )}
            {scheduleKind === 'one-time' && (
              <label className="form-field task-date-field"><span>Scheduled date</span><input className="parchment-input" type="date" value={oneTimeDate} onChange={(event) => setOneTimeDate(event.target.value)} /></label>
            )}
          </fieldset>

          {error && <p className="task-editor-error" role="alert">{error}</p>}
          <div className="task-editor-actions">
            <button type="button" className="icon-parchment-btn task-cancel-btn" onClick={onClose}>Cancel</button>
            <button type="submit" className="wood-button wood-button-sm"><Check size={15} /> {task ? 'Save Quest' : 'Create Quest'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

interface TaskDeleteConfirmProps {
  task: HabitTask;
  onConfirm: () => void;
  onCancel: () => void;
}

export function TaskDeleteConfirm({ task, onConfirm, onCancel }: TaskDeleteConfirmProps) {
  return (
    <div className="modal-backdrop task-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-task-title" onClick={onCancel}>
      <section className="modal-card task-delete-card" onClick={(event) => event.stopPropagation()}>
        <header className="modal-header"><h2 id="delete-task-title">Remove this quest?</h2><button type="button" className="icon-parchment-btn" onClick={onCancel} aria-label="Cancel deletion"><X size={18} /></button></header>
        <p><strong>{task.title}</strong> will no longer appear on its scheduled dates. Existing completion history and earned points will be kept.</p>
        <div className="task-editor-actions"><button type="button" className="icon-parchment-btn task-cancel-btn" onClick={onCancel}>Keep Quest</button><button type="button" className="room-remove-btn" onClick={onConfirm}>Remove Quest</button></div>
      </section>
    </div>
  );
}
