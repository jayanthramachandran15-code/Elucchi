import { createSampleState } from '../data/sampleData';
import { formatLocalDate, reconcileStateForDate } from '../engine/habitEngine';
import { ElucchiAppState } from '../types/elucchi';

const STORAGE_KEY = 'elucchi_app_state_v1';

export function loadAppState(now: Date = new Date()): ElucchiAppState {
  const todayStr = formatLocalDate(now);
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createSampleState(now);
      saveAppState(initial);
      return initial;
    }
    const parsed = JSON.parse(raw) as ElucchiAppState;
    if (!parsed || typeof parsed !== 'object' || parsed.version !== 1) {
      const fallback = createSampleState(now);
      saveAppState(fallback);
      return fallback;
    }
    return reconcileStateForDate(parsed, todayStr);
  } catch {
    return createSampleState(now);
  }
}

export function saveAppState(state: ElucchiAppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-browsing errors gracefully
  }
}

export function resetToSampleState(now: Date = new Date()): ElucchiAppState {
  const sample = createSampleState(now);
  saveAppState(sample);
  return sample;
}
