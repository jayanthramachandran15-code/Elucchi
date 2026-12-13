import React, { useState } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import { getCompletionKey, getEffectiveRewardPreview } from '../engine/habitEngine';
import { AvatarProgress, EconomyConfig, HabitTask } from '../types/elucchi';
import { TaskItemCard } from './TaskItemCard';

type TaskFilter = 'all' | 'pending' | 'completed';

interface TaskChecklistProps {
  tasks: HabitTask[];
  dateStr: string;
  progress: AvatarProgress;
  config: EconomyConfig;
  celebratingTaskId: string | null;
  gentleAnimationsEnabled: boolean;
  onToggleTask: (taskId: string) => void;
}

export const TaskChecklist: React.FC<TaskChecklistProps> = ({
  tasks,
  dateStr,
  progress,
  config,
  celebratingTaskId,
  gentleAnimationsEnabled,
  onToggleTask,
}) => {
  const [filter, setFilter] = useState<TaskFilter>('all');

  const tasksWithStatus = tasks.map((task) => {
    const key = getCompletionKey(progress.avatarId, dateStr, task.id);
    const isCompleted = Boolean(progress.completionRecords[key]);
    const rewardInfo = getEffectiveRewardPreview(progress, task, dateStr, config);
    return { task, isCompleted, rewardInfo };
  });

  const completedCount = tasksWithStatus.filter((item) => item.isCompleted).length;
  const pendingCount = tasksWithStatus.length - completedCount;
  const earnedToday = tasksWithStatus
    .filter((item) => item.isCompleted)
    .reduce((sum, item) => sum + item.rewardInfo.totalPoints, 0);

  const visibleTasks = tasksWithStatus.filter((item) => {
    if (filter === 'pending') return !item.isCompleted;
    if (filter === 'completed') return item.isCompleted;
    return true;
  });

  return (
    <section className="parchment-card checklist-card journal-main-card" aria-label="Today's task checklist">
      <div className="checklist-header">
        <div className="checklist-title-wrap">
          <div className="card-kicker" style={{ marginBottom: 4 }}>
            <BookOpen size={14} color="var(--wood-main)" />
            Adventure Journal
          </div>
          <h2>Today&apos;s Quests</h2>
          <p className="checklist-subtitle">
            Complete habits to earn golden points · Unchecking safely reverses rewards
          </p>
        </div>

        <div className="filter-tabs" role="tablist" aria-label="Filter today's tasks">
          <button
            type="button"
            role="tab"
            aria-selected={filter === 'all'}
            className={`filter-tab-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All ({tasksWithStatus.length})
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

      <div className="task-list">
        {visibleTasks.length === 0 ? (
          <div className="empty-journal-box">
            {filter === 'pending' && tasksWithStatus.length > 0
              ? 'All scheduled quests for today are complete!'
              : filter === 'completed'
                ? 'No quests completed yet today — pick any quest to begin.'
                : 'No quests scheduled for today.'}
          </div>
        ) : (
          visibleTasks.map(({ task, isCompleted, rewardInfo }) => (
            <TaskItemCard
              key={task.id}
              task={task}
              isCompleted={isCompleted}
              isCelebrating={celebratingTaskId === task.id}
              rewardInfo={rewardInfo}
              gentleAnimationsEnabled={gentleAnimationsEnabled}
              onToggle={onToggleTask}
            />
          ))
        )}
      </div>

      <div className="checklist-footer-note">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <Sparkles size={14} color="var(--gold-accent)" />
          <strong>{earnedToday} pts</strong> earned from today&apos;s quests
        </span>
        <span>Custom quest creation arrives in Phase 2</span>
      </div>
    </section>
  );
};
