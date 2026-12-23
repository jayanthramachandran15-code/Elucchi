import { describe, expect, it } from 'vitest';
import { AVATAR_IDENTITIES } from '../data/avatars';
import { createSampleState } from '../test/fixtures/sampleData';
import { confirmAvatarSelection } from './avatarSelection';

describe('initial avatar selection', () => {
  it('provides all ten original identities with image assets', () => {
    expect(AVATAR_IDENTITIES).toHaveLength(10);
    expect(AVATAR_IDENTITIES.every((avatar) => Boolean(avatar.illustrationPath))).toBe(true);
  });

  it('confirms a selected avatar without changing existing user data', () => {
    const state = createSampleState(new Date(2026, 11, 12, 10));
    const next = confirmAvatarSelection(state, 'owl-mage');

    expect(next.selectedAvatarId).toBe('owl-mage');
    expect(next.avatarSelectionComplete).toBe(true);
    expect(next.tasks).toBe(state.tasks);
    expect(next.avatarProgressMap['fox-ranger']).toBe(state.avatarProgressMap['fox-ranger']);
    expect(next.avatarProgressMap['owl-mage']).toBe(state.avatarProgressMap['owl-mage']);
  });

  it('initializes progress for the selected identity and ignores invalid IDs', () => {
    const state = createSampleState();
    const next = confirmAvatarSelection(state, 'deer-druid');
    expect(next.avatarProgressMap['deer-druid'].avatarId).toBe('deer-druid');
    expect(confirmAvatarSelection(state, 'unknown-avatar')).toBe(state);
  });
});
