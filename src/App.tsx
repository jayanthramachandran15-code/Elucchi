import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  shouldTriggerStreakBrokenReaction,
  useCompanionController,
} from './companion/CompanionAnimationController';
import { CompanionStage } from './components/CompanionStage';
import { TaskChecklist } from './components/TaskChecklist';
import { AvatarSelectionScreen } from './components/AvatarSelectionScreen';
import { WoodenBottomNav } from './components/WoodenBottomNav';
import { RpgArtwork } from './components/RpgArtwork';
import { WoodlandBackdrop } from './components/WoodlandBackdrop';
import { getAvatarById } from './data/avatars';
import {
  createEmptyAvatarProgress,
  formatLocalDate,
  getCompletionKey,
  getTasksForDate,
  reconcileStateForDate,
  toggleTaskCompletion,
} from './engine/habitEngine';
import {
  purchaseFurnitureItem,
  saveRoomPlacements,
} from './engine/roomEngine';
import { getFurnitureById } from './data/roomCatalog';
import { unlockStateAchievements } from './engine/statsEngine';
import { confirmAvatarSelection } from './engine/avatarSelection';
import { createCustomTask, deleteHabitTask, TaskDraft, updateHabitTask } from './engine/taskManagement';
import {
  configureAndroidStatusBar,
  exitAndroidApp,
  registerAndroidLifecycleHandlers,
} from './platform/android';
import { loadAppState, resetToFreshState, saveAppState } from './state/storage';
import { ElucchiAppState, HabitTask, NavTab, PlacedFurnitureItem, UserProfile } from './types/elucchi';
import { StartupScreen } from './components/StartupScreen';

const MyRoomScreen = lazy(() => import('./components/MyRoomScreen').then((module) => ({ default: module.MyRoomScreen })));
const CalendarScreen = lazy(() => import('./components/CalendarScreen').then((module) => ({ default: module.CalendarScreen })));
const StatsScreen = lazy(() => import('./components/StatsScreen').then((module) => ({ default: module.StatsScreen })));
const SettingsModal = lazy(() => import('./components/SettingsModal').then((module) => ({ default: module.SettingsModal })));
const StreakModal = lazy(() => import('./components/StreakModal').then((module) => ({ default: module.StreakModal })));
const TaskEditorModal = lazy(() => import('./components/TaskEditorModal').then((module) => ({ default: module.TaskEditorModal })));
const TaskDeleteConfirm = lazy(() => import('./components/TaskEditorModal').then((module) => ({ default: module.TaskDeleteConfirm })));

export function App() {
  const [appState, setAppState] = useState<ElucchiAppState>(() => loadAppState());
  const [startupVisible, setStartupVisible] = useState(true);
  const [startupExiting, setStartupExiting] = useState(false);
  const [startupFailed, setStartupFailed] = useState(false);
  const appStateRef = useRef(appState);
  const [isOffline, setIsOffline] = useState(() => !navigator.onLine);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [isStreakModalOpen, setIsStreakModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isTaskEditorOpen, setIsTaskEditorOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<HabitTask | null>(null);
  const [editingTaskEffectiveDate, setEditingTaskEffectiveDate] = useState(formatLocalDate());
  const [taskPendingDelete, setTaskPendingDelete] = useState<HabitTask | null>(null);
  const [completionFeedback, setCompletionFeedback] = useState<{
    taskId: string;
    pointsDelta: number;
  } | null>(null);
  const celebrationTimerRef = useRef<number | null>(null);
  const recentCompletionsRef = useRef(0);
  const lastHiddenAtRef = useRef<number | null>(null);
  const uiStateRef = useRef({ activeTab, isStreakModalOpen, isSettingsOpen });
  const companion = useCompanionController();

  useEffect(() => {
    let cancelled = false;
    const startedAt = performance.now();
    const revealHome = () => {
      const remaining = Math.max(0, 180 - (performance.now() - startedAt));
      window.setTimeout(() => {
        if (cancelled) return;
        setStartupExiting(true);
        window.setTimeout(() => { if (!cancelled) setStartupVisible(false); }, 240);
      }, remaining);
    };
    // State restoration is synchronous and complete before this component renders.
    // Give the first screen's key artwork a brief opportunity to decode, with a hard cap.
    const criticalImages = Array.from(document.querySelectorAll<HTMLImageElement>(
      '.brand-primary-logo, .clearing-art-img, .startup-logo, .startup-companion',
    ));
    const artworkReady = Promise.all(criticalImages.map(async (image) => {
      try {
        await image.decode();
        return true;
      } catch {
        return image.complete && image.naturalWidth > 0;
      }
    }));
    const timeout = window.setTimeout(() => {
      if (!cancelled) {
        setStartupFailed(true);
        setStartupVisible(false);
      }
    }, 5000);
    void artworkReady.then((results) => {
      window.clearTimeout(timeout);
      if (results.some((loaded) => !loaded)) setStartupFailed(true);
      revealHome();
    });
    return () => { cancelled = true; window.clearTimeout(timeout); };
  }, []);

  const updateAndPersistAppState = (update: (current: ElucchiAppState) => ElucchiAppState) => {
    const current = appStateRef.current;
    const updated = update(current);
    if (updated === current) return;
    const next = unlockStateAchievements(updated);
    appStateRef.current = next;
    saveAppState(next);
    setAppState(next);
  };

  useEffect(() => {
    uiStateRef.current = { activeTab, isStreakModalOpen, isSettingsOpen };
  }, [activeTab, isStreakModalOpen, isSettingsOpen]);

  useEffect(() => {
    const updateNetworkStatus = () => setIsOffline(!navigator.onLine);
    window.addEventListener('online', updateNetworkStatus);
    window.addEventListener('offline', updateNetworkStatus);
    return () => {
      window.removeEventListener('online', updateNetworkStatus);
      window.removeEventListener('offline', updateNetworkStatus);
    };
  }, []);

  useEffect(() => {
    const stateWithAchievements = unlockStateAchievements(appState);
    if (stateWithAchievements !== appState) {
      appStateRef.current = stateWithAchievements;
      saveAppState(stateWithAchievements);
      setAppState(stateWithAchievements);
      return;
    }
    appStateRef.current = appState;
    saveAppState(appState);
  }, [appState]);

  // Configure Android status bar and native lifecycle (back button + resume)
  useEffect(() => {
    void configureAndroidStatusBar();

    const refreshForCurrentDate = () => {
      const currentStr = formatLocalDate(new Date());
      updateAndPersistAppState((prev) => {
        if (prev.lastEvaluatedDate === currentStr) {
          return prev;
        }
        const avatarId = prev.selectedAvatarId;
        const streakBefore = prev.avatarProgressMap[avatarId]?.currentStreak ?? 0;
        const reconciled = reconcileStateForDate(prev, currentStr);
        const streakAfter = reconciled.avatarProgressMap[avatarId]?.currentStreak ?? 0;
        if (shouldTriggerStreakBrokenReaction(avatarId, currentStr, streakBefore, streakAfter)) {
          companion.triggerEmotion('disappointed');
        }
        return reconciled;
      });
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        lastHiddenAtRef.current = Date.now();
        saveAppState(appStateRef.current);
      } else if (document.visibilityState === 'visible') {
        refreshForCurrentDate();
        if (lastHiddenAtRef.current !== null) {
          companion.notifyAppResumed(Date.now() - lastHiddenAtRef.current);
          lastHiddenAtRef.current = null;
        }
      }
    };

    const handlePageHide = () => saveAppState(appStateRef.current);

    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);

    const cleanupNative = registerAndroidLifecycleHandlers({
      onResume: () => {
        refreshForCurrentDate();
        const awayMs =
          lastHiddenAtRef.current !== null ? Date.now() - lastHiddenAtRef.current : 60_000;
        lastHiddenAtRef.current = null;
        companion.notifyAppResumed(awayMs);
      },
      onBackPress: () => {
        const current = uiStateRef.current;
        if (current.isStreakModalOpen) {
          setIsStreakModalOpen(false);
          return;
        }
        if (current.isSettingsOpen) {
          setIsSettingsOpen(false);
          return;
        }
        if (current.activeTab !== 'home') {
          setActiveTab('home');
          return;
        }
        exitAndroidApp();
      },
    });

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
      cleanupNative();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current) {
        window.clearTimeout(celebrationTimerRef.current);
      }
    };
  }, []);

  const todayStr = formatLocalDate(new Date());

  const activeAvatar = getAvatarById(appState.selectedAvatarId);
  const activeProgress =
    appState.avatarProgressMap[activeAvatar.id] ??
    createEmptyAvatarProgress(activeAvatar.id);

  const todaysTasks = useMemo(
    () => getTasksForDate(appState.tasks, todayStr),
    [appState.tasks, todayStr],
  );

  const handleToggleTask = (taskId: string, dateStr = todayStr, scheduledDefinition?: HabitTask) => {
    const streakBefore = activeProgress.currentStreak;
    const result = toggleTaskCompletion(appStateRef.current, taskId, dateStr, new Date(), scheduledDefinition);
    if (!result) return;

    updateAndPersistAppState(() => result.nextState);

    const nextProgress =
      result.nextState.avatarProgressMap[activeAvatar.id] ?? activeProgress;
    const streakAfter = nextProgress.currentStreak;

    if (dateStr !== todayStr) return;

    if (result.action === 'completed') {
      recentCompletionsRef.current += 1;
      const completedAfter = todaysTasks.filter((task) => {
        const key = getCompletionKey(activeAvatar.id, todayStr, task.id);
        return Boolean(nextProgress.completionRecords[key]);
      }).length;

      companion.recordCompletionReaction({
        action: 'completed',
        recentCompletionsInSession: recentCompletionsRef.current,
        streakBefore,
        streakAfter,
        allTodayComplete: todaysTasks.length > 0 && completedAfter === todaysTasks.length,
      });

      setCompletionFeedback({ taskId, pointsDelta: result.pointsDelta });
      if (celebrationTimerRef.current) {
        window.clearTimeout(celebrationTimerRef.current);
      }
      celebrationTimerRef.current = window.setTimeout(() => {
        setCompletionFeedback(null);
      }, 1050);
    } else {
      companion.recordCompletionReaction({
        action: 'reversed',
        recentCompletionsInSession: recentCompletionsRef.current,
        streakBefore,
        streakAfter,
        allTodayComplete: false,
      });
      if (completionFeedback?.taskId === taskId) {
        setCompletionFeedback(null);
      }
    }
  };

  const handleSaveProfile = (updates: Partial<UserProfile>) => {
    updateAndPersistAppState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...updates,
      },
    }));
  };

  const handleConfirmAvatar = (avatarId: string) => {
    updateAndPersistAppState((prev) => confirmAvatarSelection(prev, avatarId));
  };

  const handleSaveTask = (draft: TaskDraft) => {
    updateAndPersistAppState((prev) => editingTask
      ? updateHabitTask(prev, editingTask.id, draft, editingTaskEffectiveDate)
      : createCustomTask(prev, draft, new Date(), undefined, editingTaskEffectiveDate));
    setIsTaskEditorOpen(false);
    setEditingTask(null);
  };

  const openNewTaskEditor = (effectiveDate = todayStr) => {
    setEditingTask(null);
    setEditingTaskEffectiveDate(effectiveDate);
    setIsTaskEditorOpen(true);
  };

  const openEditTaskEditor = (task: HabitTask, effectiveDate = todayStr) => {
    setEditingTask(task);
    setEditingTaskEffectiveDate(effectiveDate);
    setIsTaskEditorOpen(true);
  };

  const closeTaskEditor = () => {
    setIsTaskEditorOpen(false);
    setEditingTask(null);
  };

  const handleResetProgress = () => {
    const fresh = resetToFreshState();
    updateAndPersistAppState(() => fresh);
    setCompletionFeedback(null);
  };

  const handlePurchaseFurniture = (itemId: string) => {
    const res = purchaseFurnitureItem(appStateRef.current, itemId);
    if (!res.ok || !res.nextState) {
      if (res.reason === 'insufficient_points') {
        const item = getFurnitureById(itemId);
        return {
          ok: false,
          message: `You need ${res.pointsNeeded} more points for ${item?.name ?? 'this item'}!`,
        };
      }
      return { ok: false, message: 'This item is already in your cottage collection.' };
    }
    updateAndPersistAppState(() => res.nextState!);
    companion.triggerEmotion('happy');
    const bought = getFurnitureById(itemId);
    return {
      ok: true,
      message: `Brought "${bought?.name ?? 'new decor'}" home! Tap Arrange to place it.`,
    };
  };

  const handleSaveRoomLayout = (placements: PlacedFurnitureItem[]) => {
    updateAndPersistAppState((prev) => saveRoomPlacements(prev, placements));
    companion.triggerEmotion('task_streak');
  };

  return (
    <div className={`app-shell ${!appState.avatarSelectionComplete ? 'avatar-selection-shell' : ''} ${appState.avatarSelectionComplete && activeTab === 'home' ? 'home-viewport-shell' : ''} ${appState.avatarSelectionComplete && activeTab === 'world' ? 'world-viewport-shell' : ''}`}>
      {startupVisible && <StartupScreen exiting={startupExiting} onRetry={() => window.location.reload()} />}
      {startupFailed && !startupVisible && <div className="startup-recovery" role="status">Your world is ready, but some artwork took too long or could not load. <button type="button" onClick={() => window.location.reload()}>Retry</button></div>}
      <WoodlandBackdrop />

      {!appState.avatarSelectionComplete ? (
        <main className="app-container avatar-select-container screen-enter">
          <AvatarSelectionScreen
            activeAvatarId={appState.selectedAvatarId}
            avatarProgressMap={appState.avatarProgressMap}
            onConfirmAvatar={handleConfirmAvatar}
          />
        </main>
      ) : <>
      <header className="mobile-top-bar">
        <div className="mobile-top-bar-inner">
          <div className="brand-mark">
            <div className="brand-identity-stack">
              <RpgArtwork name="brand" className="brand-primary-logo" alt="Elucchi" />
              <div className="brand-subtitle">{appState.profile.name}&apos;s Cozy World</div>
            </div>
          </div>

          <div className="top-bar-actions">
            <button
              type="button"
              className="points-pill-btn"
              onClick={() => setActiveTab('shop')}
              aria-label={`Points balance: ${activeProgress.pointsBalance}. Open Shop`}
            >
              <span className="points-coin-icon" aria-hidden="true">
                <RpgArtwork name="points" size={21} />
              </span>
              <span>{activeProgress.pointsBalance}</span>
              <span className="points-shop-tag">Shop</span>
            </button>

            <button
              type="button"
              className="icon-parchment-btn"
              onClick={() => setIsSettingsOpen(true)}
              aria-label="Open settings"
              title="Settings"
            >
              <RpgArtwork name="settings" size={25} />
            </button>
          </div>
        </div>
      </header>

      {isOffline && (
        <div className="offline-status-banner" role="status" aria-live="polite">
          <RpgArtwork name="offline" size={22} />
          You&apos;re offline. Saved quests and progress are available on this device.
        </div>
      )}

      <main className={`app-container ${activeTab === 'home' ? 'home-viewport-container' : ''} ${activeTab === 'world' ? 'world-app-container' : ''}`}>
        {activeTab === 'home' ? (
          <div className="home-viewport-layout screen-enter" key="tab-home">
            <CompanionStage
              profile={appState.profile}
              avatar={activeAvatar}
              progress={activeProgress}
              emotion={companion.emotion}
              dialogueSeed={companion.dialogueSeed}
              isSpeaking={companion.isSpeaking}
              onTapCompanion={companion.handleCompanionTap}
            />

            <TaskChecklist
              tasks={todaysTasks}
              dateStr={todayStr}
              progress={activeProgress}
              config={appState.config}
              completionFeedback={completionFeedback}
              gentleAnimationsEnabled={appState.profile.gentleAnimationsEnabled}
              onToggleTask={handleToggleTask}
              onOpenStreakDetails={() => setIsStreakModalOpen(true)}
              onCreateTask={openNewTaskEditor}
              onEditTask={openEditTaskEditor}
              onDeleteTask={setTaskPendingDelete}
            />
          </div>
        ) : activeTab === 'world' || activeTab === 'shop' ? (
          <div className={`screen-enter ${activeTab === 'world' ? 'world-screen-enter' : ''}`} key={`tab-${activeTab}`}>
            <Suspense fallback={<div className="section-loading" role="status">Opening your cottage…</div>}><MyRoomScreen
              initialMode={activeTab === 'shop' ? 'shop' : 'view'}
              avatar={activeAvatar}
              progress={activeProgress}
              emotion={companion.emotion}
              dialogueSeed={companion.dialogueSeed}
              isSpeaking={companion.isSpeaking}
              gentleAnimationsEnabled={appState.profile.gentleAnimationsEnabled}
              onTapCompanion={companion.handleCompanionTap}
              onPurchaseItem={handlePurchaseFurniture}
              onSaveLayout={handleSaveRoomLayout}
            /></Suspense>
          </div>
        ) : activeTab === 'calendar' ? (
          <div className="screen-enter" key="tab-calendar">
          <Suspense fallback={<div className="section-loading" role="status">Opening your calendar…</div>}><CalendarScreen
              tasks={appState.tasks}
              progress={activeProgress}
              config={appState.config}
              taskScheduleHistory={appState.taskScheduleHistory}
              onCreateTask={openNewTaskEditor}
              onEditTask={openEditTaskEditor}
              onDeleteTask={setTaskPendingDelete}
              onToggleTask={(task, date) => handleToggleTask(task.id, date, task)}
          /></Suspense>
          </div>
        ) : (
          <div className="screen-enter" key="tab-stats">
          <Suspense fallback={<div className="section-loading" role="status">Gathering your stats…</div>}><StatsScreen tasks={appState.tasks} progress={activeProgress} taskScheduleHistory={appState.taskScheduleHistory} /></Suspense>
          </div>
        )}
      </main>

      <WoodenBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      {isStreakModalOpen && <Suspense fallback={null}><StreakModal
        isOpen={isStreakModalOpen}
        currentStreak={activeProgress.currentStreak}
        bestStreak={activeProgress.bestStreak}
        config={appState.config}
        onClose={() => setIsStreakModalOpen(false)}
      /></Suspense>}

      {isSettingsOpen && <Suspense fallback={null}><SettingsModal
        key={isSettingsOpen ? 'open' : 'closed'}
        isOpen={isSettingsOpen}
        profile={appState.profile}
        avatar={activeAvatar}
        progress={activeProgress}
        recentTransactions={activeProgress.transactions}
        onSaveProfile={handleSaveProfile}
        onResetProgress={handleResetProgress}
        onClose={() => setIsSettingsOpen(false)}
      /></Suspense>}

      {isTaskEditorOpen && (
        <Suspense fallback={null}><TaskEditorModal
          key={editingTask?.id ?? 'new-task'}
          task={editingTask}
          initialDate={editingTaskEffectiveDate}
          onSave={handleSaveTask}
          onClose={closeTaskEditor}
        /></Suspense>
      )}

      {taskPendingDelete && (
        <Suspense fallback={null}><TaskDeleteConfirm
          task={taskPendingDelete}
          onCancel={() => setTaskPendingDelete(null)}
          onConfirm={() => {
            const taskId = taskPendingDelete.id;
            updateAndPersistAppState((prev) => deleteHabitTask(prev, taskId));
            setTaskPendingDelete(null);
          }}
        /></Suspense>
      )}
      </>}
    </div>
  );
}

export default App;
