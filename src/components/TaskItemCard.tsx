import React from 'react';
import { CalendarClock, Check, Repeat, Sparkles } from 'lucide-react';
import { HabitTask } from '../types/elucchi';

interface TaskItemCardProps {
  task: HabitTask;
  isCompleted: boolean;
  isCelebrating: boolean;
  rewardInfo: {
    basePoints: number;
    multiplier: number;
    totalPoints: number;
    bonusPoints: number;
  };
  gentleAnimationsEnabled: boolean;
  onToggle: (taskId: string) => void;
}

const DIFFICULTY_LABEL: Record<HabitTask['difficulty'], string> = {
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
};

export const TaskItemCard: React.FC<TaskItemCardProps> = ({
  task,
  isCompleted,
  isCelebrating,
  rewardInfo,
  gentleAnimationsEnabled,
  onToggle,
}) => {
  const showCelebration = isCelebrating && gentleAnimationsEnabled;

  return (
    <article
      className={`quest-entry ${isCompleted ? 'completed' : ''} ${
        showCelebration ? 'celebrating' : ''
      }`}
    >
      {showCelebration && (
        <div className="floating-reward" aria-hidden="true">
          <Sparkles size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: '-2px' }} />
          +{rewardInfo.totalPoints} pts!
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
          <Check size={16} strokeWidth={3} />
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
              ★
            </span>
            <span>
              {isCompleted
                ? `+${rewardInfo.totalPoints} earned`
                : `+${rewardInfo.totalPoints}`}
            </span>
          </span>
        </div>

        {task.description && <p className="task-desc">{task.description}</p>}

        <div className="task-badges-row">
          <span className={`difficulty-badge difficulty-${task.difficulty}`}>
            {DIFFICULTY_LABEL[task.difficulty]}
          </span>

          <span className="schedule-badge">
            {task.schedule.type === 'recurring' ? (
              <>
                <Repeat size={11} /> Daily Quest
              </>
            ) : (
              <>
                <CalendarClock size={11} /> Today Only
              </>
            )}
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
