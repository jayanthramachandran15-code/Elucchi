import React from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { HabitTask } from '../types/elucchi';
import { RpgArtwork } from './RpgArtwork';

interface TaskItemCardProps {
  task: HabitTask;
  isCompleted: boolean;
  isCelebrating: boolean;
  celebratedPoints: number | null;
  rewardInfo: {
    basePoints: number;
    multiplier: number;
    totalPoints: number;
    bonusPoints: number;
  };
  gentleAnimationsEnabled: boolean;
  onToggle: (taskId: string) => void;
  onEdit: (task: HabitTask) => void;
  onDelete: (task: HabitTask) => void;
}

const DIFFICULTY_LABEL: Record<HabitTask['difficulty'], string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

const GRADE_LABEL: Record<NonNullable<HabitTask['grade']>, string> = {
  E: 'Very Easy',
  D: 'Easy',
  C: 'Moderate',
  B: 'Hard',
  A: 'Very Hard',
  S: 'Exceptional',
};

function getScheduleLabel(task: HabitTask): string {
  if (task.schedule.type === 'one-time') return `Once · ${task.schedule.date}`;
  if (task.schedule.daysOfWeek.length === 7) return 'Daily Quest';
  const labels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return task.schedule.daysOfWeek.map((day) => labels[day]).join(', ');
}

export const TaskItemCard: React.FC<TaskItemCardProps> = ({
  task,
  isCompleted,
  isCelebrating,
  celebratedPoints,
  rewardInfo,
  gentleAnimationsEnabled,
  onToggle,
  onEdit,
  onDelete,
}) => {
  const showCelebration = isCelebrating && gentleAnimationsEnabled && celebratedPoints !== null;

  return (
    <article
      className={`quest-entry ${isCompleted ? 'completed' : ''} ${
        showCelebration ? 'celebrating' : ''
      }`}
    >
      {showCelebration && (
        <div className="floating-reward" aria-hidden="true">
          <RpgArtwork name="achievementStar" size={18} />
          +{celebratedPoints} pts!
        </div>
      )}

      <button
        type="button"
        role="checkbox"
        aria-checked={isCompleted}
        aria-label={`${isCompleted ? 'Uncheck' : 'Complete'} ${task.title} for ${
          rewardInfo.totalPoints
        } points`}
        className={`quest-seal-hit ${isCompleted ? 'checked' : ''}`}
        onClick={() => onToggle(task.id)}
      >
        <span className={`quest-seal-btn ${isCompleted ? 'checked' : ''}`} aria-hidden="true">
          <RpgArtwork name={isCompleted ? 'undo' : 'complete'} size={27} />
        </span>
      </button>

      <div className="task-content">
        <div className="task-top-line">
          <span className="task-title">{task.title}</span>
          <span
            className={`coin-reward-badge ${isCompleted ? 'earned' : ''}`}
            title={
              rewardInfo.bonusPoints > 0
                ? `${rewardInfo.basePoints} base + ${rewardInfo.bonusPoints} streak bonus (${rewardInfo.multiplier.toFixed(1)}x)`
                : `${rewardInfo.basePoints} base points`
            }
          >
            <span className="fantasy-coin-dot" aria-hidden="true">
              <RpgArtwork name="points" size={19} />
            </span>
            <span>
              {isCompleted
                ? `+${rewardInfo.totalPoints} earned`
                : `+${rewardInfo.totalPoints}`}
            </span>
          </span>
          <span className="task-management-actions">
            <button type="button" aria-label={`Edit ${task.title}`} title="Edit quest" onClick={() => onEdit(task)}><Pencil size={14} /></button>
            <button type="button" aria-label={`Delete ${task.title}`} title="Delete quest" onClick={() => onDelete(task)}><Trash2 size={14} /></button>
          </span>
        </div>

        {task.description && <p className="task-desc">{task.description}</p>}

        <div className="task-badges-row">
          <span className={`difficulty-badge difficulty-${task.difficulty}`}>
            {task.grade ? `Grade ${task.grade} · ${GRADE_LABEL[task.grade]}` : DIFFICULTY_LABEL[task.difficulty]}
          </span>

          <span className="schedule-badge">
            <RpgArtwork name={task.schedule.type === 'recurring' ? 'calendarDaily' : 'calendar'} size={17} />
            {getScheduleLabel(task)}
          </span>

          {rewardInfo.bonusPoints > 0 && (
            <span className="bonus-note">
              +{rewardInfo.bonusPoints} lantern bonus
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
