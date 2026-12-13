export type CompanionEmotion =
  | 'idle'
  | 'happy'
  | 'task_completed'
  | 'celebrating'
  | 'task_streak'
  | 'disappointed'
  | 'speaking'
  | 'sleeping'
  | 'listening';

export interface CompanionStateMeta {
  emotion: CompanionEmotion;
  label: string;
  /** Milliseconds before automatically returning to 'idle'; null means persistent until event. */
  durationMs: number | null;
  overlay: 'none' | 'sparkles' | 'sleep' | 'warm-aura';
}

export const COMPANION_STATE_META: Record<CompanionEmotion, CompanionStateMeta> = {
  idle: {
    emotion: 'idle',
    label: 'Resting Peacefully',
    durationMs: null,
    overlay: 'none',
  },
  happy: {
    emotion: 'happy',
    label: 'Happy',
    durationMs: 2800,
    overlay: 'sparkles',
  },
  task_completed: {
    emotion: 'task_completed',
    label: 'Quest Complete!',
    durationMs: 3200,
    overlay: 'sparkles',
  },
  celebrating: {
    emotion: 'celebrating',
    label: 'Celebrating!',
    durationMs: 3600,
    overlay: 'sparkles',
  },
  task_streak: {
    emotion: 'task_streak',
    label: 'Streak Proud',
    durationMs: 3400,
    overlay: 'warm-aura',
  },
  disappointed: {
    emotion: 'disappointed',
    label: 'Gentle Encouragement',
    durationMs: 4000,
    overlay: 'none',
  },
  speaking: {
    emotion: 'speaking',
    label: 'Speaking',
    durationMs: 3000,
    overlay: 'warm-aura',
  },
  sleeping: {
    emotion: 'sleeping',
    label: 'Napping',
    durationMs: null,
    overlay: 'sleep',
  },
  listening: {
    emotion: 'listening',
    label: 'Listening',
    durationMs: 1400,
    overlay: 'none',
  },
};
