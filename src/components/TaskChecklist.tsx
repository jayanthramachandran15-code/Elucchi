import React, { useState } from 'react';
import { Sparkles } from 'lucide-react';
import {
  getCompletionKey,
  getEffectiveRewardPreview,
  getStreakTier,
} from '../engine/habitEngine';
import { AvatarProgress, EconomyConfig, HabitTask } from '../types/elucchi';
import { TaskItemCard } from './TaskItemCard';
import { RpgArtwork } from './RpgArtwork';

type TaskFilter = 'all' | 'pending' | 'completed';

interface TaskChecklistProps {
  tasks: HabitTask[];
  dateStr: string;
  progress: AvatarProgress;
  config: EconomyConfig;
  completionFeedback: { taskId: string; pointsDelta: number } | null;
  gentleAnimationsEnabled: boolean;
  onToggleTask: (taskId: string) => void;
  onOpenStreakDetails: () => void;
  onCreateTask: () => void;
  onEditTask: (task: HabitTask) => void;
  onDeleteTask: (task: HabitTask) => void;
}

export const TaskChecklist: React.FC<TaskChecklistProps> = ({
  tasks,
  dateStr,
  progress,
  config,
  completionFeedback,
  gentleAnimationsEnabled,
  onToggleTask,
  onOpenStreakDetails,
  onCreateTask,
  onEditTask,
  onDeleteTask,
}) => {
  const [filter, setFilter] = useState<TaskFilter>('all');

  const tasksWithStatus = tasks.map((task) => {
    const key = getCompletionKey(progress.avatarId, dateStr, task.id);
    const isCompleted = Boolean(progress.completionRecords[key]);
    const rewardInfo = getEffectiveRewardPreview(progress, task, dateStr, config);
    return { task, isCompleted, rewardInfo };
  });

  const totalCount = tasksWithStatus.length;
  const completedCount = tasksWithStatus.filter((item) => item.isCompleted).length;
  const pendingCount = totalCount - completedCount;
  const percentage = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const earnedToday = tasksWithStatus
    .filter((item) => item.isCompleted)
    .reduce((sum, item) => sum + item.rewardInfo.totalPoints, 0);

  const activeTier = getStreakTier(progress.currentStreak, config);

  const visibleTasks = tasksWithStatus.filter((item) => {
    if (filter === 'pending') return !item.isCompleted;
    if (filter === 'completed') return item.isCompleted;
    return true;
  });

  return (
    <section
      className="parchment-card checklist-card quest-panel-fixed"
      aria-label="Daily quest panel"
    >
      {/* Stationary Quest Panel Header: Title + Streak Pill + Progress Bar + Filters */}
      <div className="quest-panel-pinned">
        <div className="quest-panel-top-row">
          <div className="quest-heading-group">
            <div className="card-kicker">
              <RpgArtwork name="stats" size={17} />
              Daily Quests
            </div>
            <div className="quest-progress-summary">
              <h2>Today&apos;s Quests</h2>
              <span className="quest-progress-fraction">
                {completedCount}/{totalCount} · {percentage}%
              </span>
            </div>
          </div>

          {/* Do not pass React's click event as the task's optional effective date. */}
          <button type="button" className="task-add-button" onClick={() => onCreateTask()}>
            <RpgArtwork name="addQuest" size={20} /> <span>Add Quest</span>
          </button>

          <button
            type="button"
            className="streak-compact-pill"
            onClick={onOpenStreakDetails}
            aria-label={`Current streak: ${progress.currentStreak} days (${activeTier.multiplier.toFixed(1)}x bonus). Open streak guide`}
          >
            <RpgArtwork name="streakTorch" size={24} />
            <span className="streak-compact-count">{progress.currentStreak}</span>
            <span className="streak-compact-bonus">
              {progress.currentStreak > 0 ? `${activeTier.multiplier.toFixed(1)}x` : 'Streak'}
            </span>
          </button>
        </div>

        <div
          className="progress-track progress-track-compact"
          role="progressbar"
          aria-valuenow={percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Today's habit completion progress"
        >
          <div className="progress-fill" style={{ width: `${percentage}%` }}>
            {percentage > 8 && <span className="progress-fill-glint" aria-hidden="true" />}
          </div>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter today's tasks">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            className={`filter-tab-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({totalCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'pending'}
            className={`filter-tab-btn ${filter === 'pending' ? 'active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            To Do ({pendingCount})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'completed'}
            className={`filter-tab-btn ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Done ({completedCount})
          </button>
        </div>
      </div>

      {/* Independently Scrollable Quest List */}
      <div className="task-list task-list-scroll">
        {visibleTasks.length === 0 ? (
          <div className="empty-journal-box">
            {totalCount === 0 && filter === 'all' && <RpgArtwork name="questBoard" size={58} />}
            {filter === 'pending' && totalCount > 0
              ? 'All scheduled quests for today are complete!'
              : filter === 'completed'
                ? 'No quests completed yet today — pick any quest to begin.'
                : 'Your quest journal is empty. Tap Add Quest above to begin your adventure.'}
          </div>
        ) : (
          visibleTasks.map(({ task, isCompleted, rewardInfo }) => {
            const isCelebrating = completionFeedback?.taskId === task.id;
            return (
              <TaskItemCard
                key={task.id}
                task={task}
                isCompleted={isCompleted}
                isCelebrating={isCelebrating}
                celebratedPoints={isCelebrating ? completionFeedback.pointsDelta : null}
                rewardInfo={rewardInfo}
                gentleAnimationsEnabled={gentleAnimationsEnabled}
                onToggle={onToggleTask}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            );
          })
        )}
      </div>

      <div className="checklist-footer-note quest-footer-compact">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Sparkles size={13} color="var(--gold-accent)" />
          <strong>{earnedToday} pts</strong> earned today
        </span>
        <span>Best streak: {progress.bestStreak}d</span>
      </div>
    </section>
  );
};
