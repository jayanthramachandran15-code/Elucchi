import { useEffect, useMemo, useRef, useState } from 'react';
import { Coins, Settings, Sparkles } from 'lucide-react';
import { DailyProgressCard } from './components/DailyProgressCard';
import { PhasePlaceholderView } from './components/PhasePlaceholderView';
import { ProfileHeader } from './components/ProfileHeader';
import { SettingsModal } from './components/SettingsModal';
import { StreakCard } from './components/StreakCard';
import { StreakModal } from './components/StreakModal';
import { TaskChecklist } from './components/TaskChecklist';
import { WoodenBottomNav } from './components/WoodenBottomNav';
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
  configureAndroidStatusBar,
  exitAndroidApp,
  registerAndroidLifecycleHandlers,
} from './platform/android';
import { loadAppState, resetToSampleState, saveAppState } from './state/storage';
import { ElucchiAppState, NavTab, UserProfile } from './types/elucchi';

export function App() {
  const [appState, setAppState] = useState<ElucchiAppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [isStreakModalOpen, setIsStreakModalOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [celebratingTaskId, setCelebratingTaskId] = useState<string | null>(null);
  const celebrationTimerRef = useRef<number | null>(null);
  const uiStateRef = useRef({ activeTab, isStreakModalOpen, isSettingsOpen });

  useEffect(() => {
    uiStateRef.current = { activeTab, isStreakModalOpen, isSettingsOpen };
  }, [activeTab, isStreakModalOpen, isSettingsOpen]);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  // Configure Android status bar and native lifecycle (back button + resume)
  useEffect(() => {
    void configureAndroidStatusBar();

    const refreshForCurrentDate = () => {
      const currentStr = formatLocalDate(new Date());
      setAppState((prev) =>
        prev.lastEvaluatedDate === currentStr
          ? prev
          : reconcileStateForDate(prev, currentStr),
      );
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshForCurrentDate();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);

    const cleanupNative = registerAndroidLifecycleHandlers({
      onResume: refreshForCurrentDate,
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
  const todayFormatted = useMemo(() => {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
    }).format(new Date());
  }, []);

  const activeAvatar = getAvatarById(appState.selectedAvatarId);
  const activeProgress =
    appState.avatarProgressMap[activeAvatar.id] ??
    createEmptyAvatarProgress(activeAvatar.id);

  const todaysTasks = useMemo(
    () => getTasksForDate(appState.tasks, todayStr),
    [appState.tasks, todayStr],
  );

  const completedTodayCount = useMemo(() => {
    return todaysTasks.filter((task) => {
      const key = getCompletionKey(activeAvatar.id, todayStr, task.id);
      return Boolean(activeProgress.completionRecords[key]);
    }).length;
  }, [todaysTasks, activeAvatar.id, todayStr, activeProgress.completionRecords]);

  const handleToggleTask = (taskId: string) => {
    const result = toggleTaskCompletion(appState, taskId, todayStr);
    if (!result) return;

    setAppState(result.nextState);

    if (result.action === 'completed') {
      setCelebratingTaskId(taskId);
      if (celebrationTimerRef.current) {
        window.clearTimeout(celebrationTimerRef.current);
      }
      celebrationTimerRef.current = window.setTimeout(() => {
        setCelebratingTaskId(null);
      }, 1050);
    } else if (celebratingTaskId === taskId) {
      setCelebratingTaskId(null);
    }
  };

  const handleSaveProfile = (updates: Partial<UserProfile>) => {
    setAppState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        ...updates,
      },
    }));
  };

  const handleResetDemo = () => {
    const fresh = resetToSampleState();
    setAppState(fresh);
    setCelebratingTaskId(null);
  };

  return (
    <div className="app-shell">
      <WoodlandBackdrop />

      <header className="mobile-top-bar">
        <div className="mobile-top-bar-inner">
          <div className="brand-mark">
            <div className="brand-seal" aria-hidden="true">
              <Sparkles size={17} />
            </div>
            <div>
              <div className="brand-title">Elucchi</div>
              <div className="brand-subtitle">Cozy Habit World</div>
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
                <Coins size={13} />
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
              <Settings size={19} />
            </button>
          </div>
        </div>
      </header>

      <main className="app-container">
        {activeTab === 'home' ? (
          <div className="home-grid">
            <div className="home-sidebar-stack">
              <ProfileHeader
                profile={appState.profile}
                avatar={activeAvatar}
                progress={activeProgress}
                todayFormatted={todayFormatted}
              />

              <div className="metrics-pair">
                <DailyProgressCard
                  completedCount={completedTodayCount}
                  totalCount={todaysTasks.length}
                />

                <StreakCard
                  currentStreak={activeProgress.currentStreak}
                  bestStreak={activeProgress.bestStreak}
                  config={appState.config}
                  onOpenDetails={() => setIsStreakModalOpen(true)}
                />
              </div>
            </div>

            <TaskChecklist
              tasks={todaysTasks}
              dateStr={todayStr}
              progress={activeProgress}
              config={appState.config}
              celebratingTaskId={celebratingTaskId}
              gentleAnimationsEnabled={appState.profile.gentleAnimationsEnabled}
              onToggleTask={handleToggleTask}
            />
          </div>
        ) : (
          <PhasePlaceholderView
            tab={activeTab}
            avatar={activeAvatar}
            progress={activeProgress}
            todayCompletedCount={completedTodayCount}
            todayTotalCount={todaysTasks.length}
            onBackHome={() => setActiveTab('home')}
          />
        )}
      </main>

      <WoodenBottomNav activeTab={activeTab} onSelectTab={setActiveTab} />

      <StreakModal
        isOpen={isStreakModalOpen}
        currentStreak={activeProgress.currentStreak}
        bestStreak={activeProgress.bestStreak}
        config={appState.config}
        onClose={() => setIsStreakModalOpen(false)}
      />

      <SettingsModal
        key={isSettingsOpen ? 'open' : 'closed'}
        isOpen={isSettingsOpen}
        profile={appState.profile}
        recentTransactions={activeProgress.transactions}
        onSaveProfile={handleSaveProfile}
        onResetDemoData={handleResetDemo}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
