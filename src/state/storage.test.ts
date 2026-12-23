import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSampleState } from '../test/fixtures/sampleData';
import { getCompletionKey } from '../engine/habitEngine';
import { confirmAvatarSelection } from '../engine/avatarSelection';
import { ElucchiAppState } from '../types/elucchi';
import { loadAppState, resetToFreshState, saveAppState } from './storage';

const STATE_KEY = 'elucchi_app_state_v1';
const CORRUPT_KEY = `${STATE_KEY}_corrupt_backup`;

function makeMemoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() { return values.size; },
    clear: () => values.clear(),
    getItem: (key) => values.get(key) ?? null,
    key: (index) => [...values.keys()][index] ?? null,
    removeItem: (key) => { values.delete(key); },
    setItem: (key, value) => { values.set(key, String(value)); },
  };
}

let storage: Storage;

beforeEach(() => {
  storage = makeMemoryStorage();
  vi.stubGlobal('window', { localStorage: storage });
});

afterEach(() => vi.unstubAllGlobals());

describe('local app storage', () => {
  it('saves synchronously under the existing key and restores tasks, history, economy, avatar, room, and settings', () => {
    const now = new Date(2026, 11, 12, 10);
    const state = createSampleState(now);
    state.profile.name = 'Saved Adventurer';
    state.profile.timezone = 'Asia/Calcutta';
    state.profile.dailyReminderEnabled = false;
    state.profile.gentleAnimationsEnabled = false;
    state.selectedAvatarId = 'owl-mage';
    state.tasks.push({
      id: 'custom-evening', title: 'Evening stretch', description: 'A quiet reset', difficulty: 'medium',
      grade: 'C', estimatedDurationMinutes: 30,
      customPoints: 10, schedule: { type: 'recurring', daysOfWeek: [1, 3, 5] },
      createdAt: '2026-12-01T10:00:00.000Z',
    });
    const progress = state.avatarProgressMap['owl-mage'];
    progress.pointsBalance = 317;
    progress.totalPointsEarned = 402;
    progress.currentStreak = 4;
    progress.bestStreak = 11;
    progress.activeDates = ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
    progress.purchasedItemIds = ['table-herbalist-desk'];
    progress.roomPlacements = [{ instanceId: 'saved-bed', itemId: 'bed-mossy-cot', surface: 'floor', col: 2, row: 2 }];
    progress.unlockedAchievementIds = ['first-quest'];
    const date = '2026-12-12';
    const recordKey = getCompletionKey('owl-mage', date, 'custom-evening');
    progress.completionRecords[recordKey] = {
      key: recordKey, taskId: 'custom-evening', avatarId: 'owl-mage', date,
      completedAt: `${date}T08:30:00.000Z`, basePoints: 10, grade: 'C', streakMultiplier: 1.1, awardedPoints: 11,
    };

    saveAppState(state);
    const storedImmediately = storage.getItem(STATE_KEY);
    expect(storedImmediately).not.toBeNull();
    const restored = loadAppState(now);
    const restoredProgress = restored.avatarProgressMap['owl-mage'];

    expect(restored.profile.name).toBe('Saved Adventurer');
    expect(restored.profile.timezone).toBe('Asia/Calcutta');
    expect(restored.profile.dailyReminderEnabled).toBe(false);
    expect(restored.profile.gentleAnimationsEnabled).toBe(false);
    expect(restored.selectedAvatarId).toBe('owl-mage');
    expect(restored.tasks.find((task) => task.id === 'custom-evening')).toMatchObject({
      grade: 'C', estimatedDurationMinutes: 30, customPoints: 10,
      schedule: { type: 'recurring', daysOfWeek: [1, 3, 5] },
    });
    expect(restored.taskScheduleHistory?.find((version) => version.task.id === 'custom-evening')?.task)
      .toMatchObject({ grade: 'C', estimatedDurationMinutes: 30, customPoints: 10 });
    expect(restoredProgress).toMatchObject({ pointsBalance: 317, totalPointsEarned: 402, currentStreak: 4, bestStreak: 11, activeDates: ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'], purchasedItemIds: ['table-herbalist-desk'] });
    expect(restoredProgress.completionRecords[recordKey]).toMatchObject({ awardedPoints: 11, grade: 'C', basePoints: 10 });
    expect(restoredProgress.unlockedAchievementIds).toEqual(['first-quest']);
    expect(restoredProgress.roomPlacements).toEqual(state.avatarProgressMap['owl-mage'].roomPlacements);
  });

  it('initializes a genuinely fresh install without development tasks or progress', () => {
    const now = new Date(2026, 11, 12, 10);
    const loaded = loadAppState(now);
    expect(loaded.version).toBe(1);
    expect(loaded.avatarSelectionComplete).toBe(false);
    expect(loaded.tasks).toEqual([]);
    expect(loaded.taskScheduleHistory).toEqual([]);
    expect(JSON.parse(storage.getItem(STATE_KEY) ?? 'null').selectedAvatarId).toBe(loaded.selectedAvatarId);
    for (const progress of Object.values(loaded.avatarProgressMap)) {
      expect(progress).toMatchObject({
        pointsBalance: 0, totalPointsEarned: 0, pointsSpent: 0,
        currentStreak: 0, bestStreak: 0, activeDates: [], completionRecords: {},
        transactions: [], purchasedItemIds: [],
      });
    }
    expect(JSON.stringify(loaded)).not.toContain('task-water');
    expect(JSON.stringify(loaded)).not.toContain('tx-seed');
    expect(loadAppState(now).avatarSelectionComplete).toBe(false);
  });

  it('resets only after explicit reset action and returns to clean companion onboarding', () => {
    const fresh = resetToFreshState(new Date(2026, 11, 12, 10));
    expect(fresh.avatarSelectionComplete).toBe(false);
    expect(fresh.tasks).toEqual([]);
    expect(fresh.taskScheduleHistory).toEqual([]);
    expect(fresh.avatarProgressMap[fresh.selectedAvatarId].pointsBalance).toBe(0);
    expect(loadAppState(new Date(2026, 11, 12, 10))).toMatchObject({
      selectedAvatarId: fresh.selectedAvatarId,
      avatarSelectionComplete: false,
      tasks: [],
      taskScheduleHistory: [],
      avatarProgressMap: {
        [fresh.selectedAvatarId]: { pointsBalance: 0, transactions: [], purchasedItemIds: [] },
      },
    });
  });

  it('replaces the exact untouched legacy demo snapshot with a clean first-launch state', () => {
    const now = new Date(2026, 11, 12, 10);
    saveAppState(createSampleState(now));

    const restored = loadAppState(now);
    expect(restored.avatarSelectionComplete).toBe(false);
    expect(restored.tasks).toEqual([]);
    expect(restored.taskScheduleHistory).toEqual([]);
    expect(restored.avatarProgressMap['fox-ranger']).toMatchObject({
      pointsBalance: 0, totalPointsEarned: 0, currentStreak: 0, bestStreak: 0,
      activeDates: [], completionRecords: {}, transactions: [], purchasedItemIds: [],
    });
  });

  it('keeps legacy demo-shaped state when the user has changed their profile or progress', () => {
    const now = new Date(2026, 11, 12, 10);
    const saved = createSampleState(now);
    saved.profile.name = 'My Adventurer';
    saved.avatarProgressMap['fox-ranger'].pointsBalance += 3;
    saveAppState(saved);

    const restored = loadAppState(now);
    expect(restored.profile.name).toBe('My Adventurer');
    expect(restored.tasks).toHaveLength(5);
    expect(restored.avatarProgressMap['fox-ranger'].pointsBalance).toBe(98);
  });

  it('does not onboard an existing saved user with a valid avatar ID', () => {
    const legacyState = createSampleState(new Date(2026, 11, 12, 10));
    legacyState.selectedAvatarId = 'owl-mage';
    delete (legacyState as Partial<ElucchiAppState>).avatarSelectionComplete;
    saveAppState(legacyState);

    const restored = loadAppState(new Date(2026, 11, 12, 10));
    expect(restored.selectedAvatarId).toBe('owl-mage');
    expect(restored.avatarSelectionComplete).toBe(true);
  });

  it('backfills task schedule history for existing saved tasks without changing the storage key or task data', () => {
    const now = new Date(2026, 11, 12, 10);
    const legacy = createSampleState(now);
    const priorProgress = legacy.avatarProgressMap[legacy.selectedAvatarId];
    priorProgress.pointsBalance = 245;
    priorProgress.purchasedItemIds = ['chair-toadstool-stool'];
    const priorTransactions = structuredClone(priorProgress.transactions);
    delete (legacy as Partial<ElucchiAppState>).taskScheduleHistory;
    const task = legacy.tasks[0];
    saveAppState(legacy);

    const restored = loadAppState(now);
    expect(storage.getItem(STATE_KEY)).not.toBeNull();
    expect(restored.tasks).toEqual(legacy.tasks);
    expect(restored.taskScheduleHistory?.some((version) => version.task.id === task.id && version.endsOn === null)).toBe(true);
    expect(restored.avatarProgressMap[legacy.selectedAvatarId].pointsBalance).toBe(245);
    expect(restored.avatarProgressMap[legacy.selectedAvatarId].purchasedItemIds).toEqual(['chair-toadstool-stool']);
    expect(restored.avatarProgressMap[legacy.selectedAvatarId].transactions).toEqual(priorTransactions);
  });

  it('persists a confirmed avatar and restores it on the next load', () => {
    const initial = { ...createSampleState(new Date(2026, 11, 12, 10)), avatarSelectionComplete: false };
    saveAppState(initial);
    const confirmed = confirmAvatarSelection(initial, 'bear-paladin');
    saveAppState(confirmed);

    const restored = loadAppState(new Date(2026, 11, 12, 10));
    expect(restored.selectedAvatarId).toBe('bear-paladin');
    expect(restored.avatarSelectionComplete).toBe(true);
  });

  it('normalizes legacy room placements for the new architecture and preserves furniture identity', () => {
    const now = new Date(2026, 11, 12, 10);
    const state = createSampleState(now);
    const progress = state.avatarProgressMap[state.selectedAvatarId];
    progress.roomPlacements = [
      { instanceId: 'legacy-bed', itemId: 'bed-mossy-cot', surface: 'floor', col: 0, row: 0 },
    ];
    delete progress.roomLayoutVersion;
    saveAppState(state);

    const restored = loadAppState(now).avatarProgressMap[state.selectedAvatarId];
    expect(restored.roomPlacements?.[0]).toMatchObject({ instanceId: 'legacy-bed', itemId: 'bed-mossy-cot' });
    expect(restored.roomPlacements?.[0]).not.toMatchObject({ col: 0, row: 0 });
    expect(restored.roomLayoutVersion).toBe(2);
    expect(JSON.parse(storage.getItem(STATE_KEY) ?? 'null').avatarProgressMap[state.selectedAvatarId].roomPlacements)
      .toEqual(restored.roomPlacements);
  });

  it('falls back to selection for an invalid ID while preserving saved progress', () => {
    const saved = createSampleState(new Date(2026, 11, 12, 10));
    saved.selectedAvatarId = 'removed-avatar';
    saved.profile.name = 'Keep this profile';
    saved.avatarProgressMap['fox-ranger'].pointsBalance = 432;
    saveAppState(saved);

    const restored = loadAppState(new Date(2026, 11, 12, 10));
    expect(restored.selectedAvatarId).toBe('fox-ranger');
    expect(restored.avatarSelectionComplete).toBe(false);
    expect(restored.profile.name).toBe('Keep this profile');
    expect(restored.avatarProgressMap['fox-ranger'].pointsBalance).toBe(432);
    expect(restored.tasks).toEqual(saved.tasks);
  });

  it('reconciles streaks across an offline reopen without changing earned points', () => {
    const beforeRollover = createSampleState(new Date(2026, 11, 12, 10));
    const progress = beforeRollover.avatarProgressMap[beforeRollover.selectedAvatarId];
    progress.activeDates = ['2026-12-10', '2026-12-11'];
    progress.currentStreak = 2;
    progress.bestStreak = 7;
    progress.pointsBalance = 245;
    saveAppState(beforeRollover);

    const reopenedSameDay = loadAppState(new Date(2026, 11, 12, 21));
    expect(reopenedSameDay.avatarProgressMap[reopenedSameDay.selectedAvatarId].currentStreak).toBe(2);
    const reopenedAfterMissedDay = loadAppState(new Date(2026, 11, 13, 8));
    const after = reopenedAfterMissedDay.avatarProgressMap[reopenedAfterMissedDay.selectedAvatarId];
    expect(after.currentStreak).toBe(0);
    expect(after.bestStreak).toBe(7);
    expect(after.pointsBalance).toBe(245);
  });

  it('restores completion rewards and transactions without awarding or deducting points again', () => {
    const now = new Date(2026, 11, 12, 10);
    const state = createSampleState(now);
    const progress = state.avatarProgressMap[state.selectedAvatarId];
    progress.pointsBalance += 1;
    const before = {
      balance: progress.pointsBalance,
      earned: progress.totalPointsEarned,
      spent: progress.pointsSpent,
      completions: JSON.stringify(progress.completionRecords),
      transactions: JSON.stringify(progress.transactions),
    };
    saveAppState(state);

    const restored = loadAppState(now).avatarProgressMap[state.selectedAvatarId];
    expect(restored.pointsBalance).toBe(before.balance);
    expect(restored.totalPointsEarned).toBe(before.earned);
    expect(restored.pointsSpent).toBe(before.spent);
    expect(JSON.stringify(restored.completionRecords)).toBe(before.completions);
    expect(JSON.stringify(restored.transactions)).toBe(before.transactions);
  });

  it('repairs colliding legacy transaction IDs without dropping or changing ledger amounts', () => {
    const now = new Date(2026, 11, 12, 10);
    const state = createSampleState(now);
    const progress = state.avatarProgressMap[state.selectedAvatarId];
    progress.transactions = [
      { id: 'legacy-collision', avatarId: progress.avatarId, type: 'task_reward', amount: 10, description: 'Reward A', relatedId: 'a', timestamp: now.toISOString() },
      { id: 'legacy-collision', avatarId: progress.avatarId, type: 'task_reversal', amount: -10, description: 'Undo A', relatedId: 'a', timestamp: now.toISOString() },
    ];
    saveAppState(state);

    const restored = loadAppState(now).avatarProgressMap[state.selectedAvatarId].transactions;
    expect(restored).toHaveLength(2);
    expect(new Set(restored.map((transaction) => transaction.id)).size).toBe(2);
    expect(restored.map((transaction) => transaction.amount)).toEqual([10, -10]);
  });

  it('backs up invalid JSON before restoring a clean state instead of crashing', () => {
    const corrupt = '{ this is not valid json';
    storage.setItem(STATE_KEY, corrupt);
    const loaded = loadAppState(new Date(2026, 11, 12, 10));
    expect(loaded.version).toBe(1);
    expect(loaded.tasks).toEqual([]);
    expect(loaded.avatarProgressMap[loaded.selectedAvatarId].transactions).toEqual([]);
    expect(storage.getItem(CORRUPT_KEY)).toBe(corrupt);
    expect(JSON.parse(storage.getItem(STATE_KEY) ?? 'null').version).toBe(1);
  });

  it('normalizes malformed fields safely while retaining valid profile and task data', () => {
    const base = createSampleState(new Date(2026, 11, 12, 10));
    const validTask = base.tasks[0];
    const malformed = {
      ...base,
      profile: { ...base.profile, name: 'Keep me' },
      tasks: [validTask, null, { id: 4, schedule: 'bad' }],
      avatarProgressMap: {
        'fox-ranger': { pointsBalance: 'broken', completionRecords: 'broken', activeDates: null },
      },
      config: null,
    };
    storage.setItem(STATE_KEY, JSON.stringify(malformed));
    const restored: ElucchiAppState = loadAppState(new Date(2026, 11, 12, 10));
    expect(restored.profile.name).toBe('Keep me');
    expect(restored.tasks).toEqual([validTask]);
    expect(restored.avatarProgressMap['fox-ranger'].pointsBalance).toBe(0);
    expect(restored.avatarProgressMap['fox-ranger'].completionRecords).toEqual({});
    expect(restored.config.difficultyPoints.easy).toBeGreaterThan(0);
  });

  it('does not throw when storage writes fail', () => {
    const brokenStorage = makeMemoryStorage();
    brokenStorage.setItem = () => { throw new Error('quota'); };
    vi.stubGlobal('window', { localStorage: brokenStorage });
    expect(() => saveAppState(createSampleState())).not.toThrow();
    expect(() => loadAppState()).not.toThrow();
  });

  it('persists updated profile settings, animation preference, and clean reset', () => {
    const now = new Date(2026, 11, 12, 10);
    const state = createSampleState(now);
    state.profile = {
      ...state.profile,
      name: 'Lyra',
      gentleAnimationsEnabled: false,
    };
    state.avatarProgressMap[state.selectedAvatarId].purchasedItemIds.push('chair-toadstool-stool');
    saveAppState(state);

    const restored = loadAppState(now);
    expect(restored.profile.name).toBe('Lyra');
    expect(restored.profile.gentleAnimationsEnabled).toBe(false);
    expect(restored.avatarProgressMap[restored.selectedAvatarId].purchasedItemIds).toContain(
      'chair-toadstool-stool',
    );
  });
});
