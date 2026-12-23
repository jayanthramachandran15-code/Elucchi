import { describe, expect, it } from 'vitest';
import { AVATAR_IDENTITIES } from '../data/avatars';
import { COMPANION_RIG_CONFIGS, getCompanionRigConfig } from './companionRigConfig';
import { PORTRAIT_RIG_ARTWORK } from '../components/rig/portraitRigArtwork';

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

  it('preserves Bramble on its existing detailed puppet rig', () => {
    expect(getCompanionRigConfig('fox-ranger')).toMatchObject({
      rigKind: 'layered',
      headAttachments: ['ears'],
    });
  });

  it('provides source-aligned body/head cutouts and face blink positions for every other companion', () => {
    const portraits = AVATAR_IDENTITIES.filter((avatar) => avatar.id !== 'fox-ranger');
    expect(Object.keys(PORTRAIT_RIG_ARTWORK).sort()).toEqual(portraits.map((avatar) => avatar.id).sort());
    for (const avatar of portraits) {
      const config = getCompanionRigConfig(avatar.id);
      expect(config.rigKind).toBe('segmented');
      expect(config.headMovementLimitDeg).toBeGreaterThan(0);
      expect(config.eyelids).toHaveLength(2);
      expect(PORTRAIT_RIG_ARTWORK[avatar.id].body).toMatch(/\.webp$/);
      expect(PORTRAIT_RIG_ARTWORK[avatar.id].head).toMatch(/\.webp$/);
      expect(config.headAttachments.length).toBeGreaterThan(0);
    }
  });
});
