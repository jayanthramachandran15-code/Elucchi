import { describe, expect, it } from 'vitest';
import { AVATAR_IDENTITIES } from '../data/avatars';
import { COMPANION_RIG_CONFIGS, getCompanionRigConfig } from './companionRigConfig';

describe('shared companion rig configuration', () => {
  it('provides a matching shared rig configuration for all ten existing avatars', () => {
    expect(COMPANION_RIG_CONFIGS).toHaveLength(10);
    expect(COMPANION_RIG_CONFIGS.map((config) => config.id)).toEqual(AVATAR_IDENTITIES.map((avatar) => avatar.id));
    for (const avatar of AVATAR_IDENTITIES) {
      const config = getCompanionRigConfig(avatar.id);
      expect(config.artwork).toBe(avatar.illustrationPath);
      expect(config.portraitAspectRatio).toBeCloseTo(2 / 3);
      expect(config.anchors).toHaveProperty('body');
      expect(config.anchors).toHaveProperty('head');
      expect(config.anchors).toHaveProperty('eyes');
    }
  });

  it('enables articulated parts only for Bramble, whose matching layers exist', () => {
    expect(getCompanionRigConfig('fox-ranger')).toMatchObject({
      rigKind: 'layered',
      secondaryMovements: ['ears', 'tail', 'arms', 'legs', 'paws'],
    });
    for (const avatar of AVATAR_IDENTITIES.filter((candidate) => candidate.id !== 'fox-ranger')) {
      expect(getCompanionRigConfig(avatar.id).rigKind).toBe('flattened');
      expect(getCompanionRigConfig(avatar.id).secondaryMovements).toEqual([]);
      expect(getCompanionRigConfig(avatar.id).headMovementLimitDeg).toBe(0);
    }
  });
});
