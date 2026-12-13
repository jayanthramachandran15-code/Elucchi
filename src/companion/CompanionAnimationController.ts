import { useCallback, useEffect, useRef, useState } from 'react';
import { COMPANION_STATE_META, CompanionEmotion } from './companionStates';

const INACTIVITY_SLEEP_MS = 60_000;
const SESSION_WELCOME_KEY = 'elucchi_session_welcomed_v1';
const STREAK_BROKEN_NOTIFIED_PREFIX = 'elucchi_streak_broken_notified_';

export interface CompletionReactionInput {
  action: 'completed' | 'reversed';
  recentCompletionsInSession: number;
  streakBefore: number;
  streakAfter: number;
  allTodayComplete: boolean;
}

/**
 * Pure event-to-emotion resolver driven by real habit engine outcomes.
 */
export function resolveCompletionEmotion(
  input: CompletionReactionInput,
): CompanionEmotion | null {
  if (input.action === 'reversed') {
    return 'idle';
  }

  if (input.streakAfter > input.streakBefore && input.streakAfter >= 2) {
    return 'task_streak';
  }

  if (input.allTodayComplete || input.recentCompletionsInSession >= 2) {
    return 'celebrating';
  }

  return 'task_completed';
}

export function shouldTriggerStreakBrokenReaction(
  avatarId: string,
  dateStr: string,
  streakBefore: number,
  streakAfter: number,
): boolean {
  if (!(streakBefore > 0 && streakAfter === 0)) {
    return false;
  }

  try {
    const key = `${STREAK_BROKEN_NOTIFIED_PREFIX}${avatarId}`;
    const alreadyNotifiedDate = window.localStorage.getItem(key);
    if (alreadyNotifiedDate === dateStr) {
      return false;
    }
    window.localStorage.setItem(key, dateStr);
  } catch {
    // Graceful fallback if storage is unavailable
  }

  return true;
}

export function shouldTriggerInitialWelcome(): boolean {
  try {
    if (window.sessionStorage.getItem(SESSION_WELCOME_KEY) === '1') {
      return false;
    }
    window.sessionStorage.setItem(SESSION_WELCOME_KEY, '1');
    return true;
  } catch {
    return true;
  }
}

export interface CompanionControllerState {
  emotion: CompanionEmotion;
  dialogueSeed: number;
  isSpeaking: boolean;
  triggerEmotion: (next: CompanionEmotion) => void;
  recordCompletionReaction: (input: CompletionReactionInput) => void;
  notifyAppResumed: (awayDurationMs: number) => void;
  handleCompanionTap: () => void;
  wakeIfSleeping: () => void;
}

export function useCompanionController(): CompanionControllerState {
  const [emotion, setEmotion] = useState<CompanionEmotion>(() =>
    shouldTriggerInitialWelcome() ? 'speaking' : 'idle',
  );
  const [dialogueSeed, setDialogueSeed] = useState(0);

  const returnTimerRef = useRef<number | null>(null);
  const followUpTimerRef = useRef<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);
  const emotionRef = useRef<CompanionEmotion>(emotion);

  useEffect(() => {
    emotionRef.current = emotion;
  }, [emotion]);

  const clearTimers = useCallback(() => {
    if (returnTimerRef.current !== null) {
      window.clearTimeout(returnTimerRef.current);
      returnTimerRef.current = null;
    }
    if (followUpTimerRef.current !== null) {
      window.clearTimeout(followUpTimerRef.current);
      followUpTimerRef.current = null;
    }
  }, []);

  const resetSleepTimer = useCallback(() => {
    if (sleepTimerRef.current !== null) {
      window.clearTimeout(sleepTimerRef.current);
    }
    sleepTimerRef.current = window.setTimeout(() => {
      if (emotionRef.current === 'idle') {
        setEmotion('sleeping');
        setDialogueSeed((s) => s + 1);
      }
    }, INACTIVITY_SLEEP_MS);
  }, []);

  const triggerEmotion = useCallback(
    (next: CompanionEmotion) => {
      clearTimers();
      setEmotion(next);
      setDialogueSeed((s) => s + 1);
      resetSleepTimer();

      const duration = COMPANION_STATE_META[next].durationMs;
      if (duration !== null) {
        returnTimerRef.current = window.setTimeout(() => {
          setEmotion('idle');
          returnTimerRef.current = null;
        }, duration);
      }
    },
    [clearTimers, resetSleepTimer],
  );

  useEffect(() => {
    if (emotion === 'speaking') {
      const duration = COMPANION_STATE_META.speaking.durationMs;
      if (duration !== null) {
        returnTimerRef.current = window.setTimeout(() => {
          setEmotion('idle');
          returnTimerRef.current = null;
        }, duration);
      }
    }
    resetSleepTimer();

    const handleUserActivity = () => {
      if (emotionRef.current === 'sleeping') {
        triggerEmotion('speaking');
      } else {
        resetSleepTimer();
      }
    };

    window.addEventListener('pointerdown', handleUserActivity, { passive: true });
    window.addEventListener('keydown', handleUserActivity);

    return () => {
      clearTimers();
      if (sleepTimerRef.current !== null) {
        window.clearTimeout(sleepTimerRef.current);
      }
      window.removeEventListener('pointerdown', handleUserActivity);
      window.removeEventListener('keydown', handleUserActivity);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const recordCompletionReaction = useCallback(
    (input: CompletionReactionInput) => {
      const resolved = resolveCompletionEmotion(input);
      if (resolved) {
        triggerEmotion(resolved);
      }
    },
    [triggerEmotion],
  );

  const notifyAppResumed = useCallback(
    (awayDurationMs: number) => {
      if (awayDurationMs >= 30_000 || emotionRef.current === 'sleeping') {
        triggerEmotion('speaking');
      }
    },
    [triggerEmotion],
  );

  const wakeIfSleeping = useCallback(() => {
    if (emotionRef.current === 'sleeping') {
      triggerEmotion('speaking');
    }
  }, [triggerEmotion]);

  /**
   * Talking-Tom-style tap interaction:
   * - If sleeping: wakes up and speaks.
   * - Otherwise: briefly listens attentively, then speaks with mouth animation.
   */
  const handleCompanionTap = useCallback(() => {
    if (emotionRef.current === 'sleeping') {
      triggerEmotion('speaking');
      return;
    }

    clearTimers();
    setEmotion('listening');
    setDialogueSeed((s) => s + 1);
    resetSleepTimer();

    followUpTimerRef.current = window.setTimeout(() => {
      triggerEmotion('speaking');
      followUpTimerRef.current = null;
    }, 650);
  }, [clearTimers, resetSleepTimer, triggerEmotion]);

  return {
    emotion,
    dialogueSeed,
    isSpeaking:
      emotion === 'speaking' ||
      emotion === 'happy' ||
      emotion === 'task_completed' ||
      emotion === 'celebrating' ||
      emotion === 'task_streak',
    triggerEmotion,
    recordCompletionReaction,
    notifyAppResumed,
    handleCompanionTap,
    wakeIfSleeping,
  };
}
