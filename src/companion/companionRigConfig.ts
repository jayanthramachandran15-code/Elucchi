import { AVATAR_IDENTITIES } from '../data/avatars';

export interface CompanionRigConfig {
  id: string;
  artwork: string;
  portraitAspectRatio: number;
  rigKind: 'layered' | 'flattened';
  /** Relative reference points; only animated when the matching layer exists. */
  anchors: { body: [number, number]; head: [number, number]; eyes: [number, number] };
  idleIntensity: number;
  headMovementLimitDeg: number;
  secondaryMovements: Array<'ears' | 'tail' | 'wings' | 'arms' | 'legs' | 'paws'>;
  celebrationIntensity: number;
  gentleReactionIntensity: number;
}

const CONFIG: Record<string, Omit<CompanionRigConfig, 'id' | 'artwork'>> = {
  'fox-ranger': {
    portraitAspectRatio: 2 / 3, rigKind: 'layered', anchors: { body: [0.51, 0.57], head: [0.51, 0.28], eyes: [0.52, 0.22] },
    idleIntensity: 0.55, headMovementLimitDeg: 2.5, secondaryMovements: ['ears', 'tail', 'arms', 'legs', 'paws'],
    celebrationIntensity: 0.9, gentleReactionIntensity: 0.45,
  },
  'owl-mage': { portraitAspectRatio: 2 / 3, rigKind: 'flattened', anchors: { body: [0.5, 0.62], head: [0.5, 0.25], eyes: [0.5, 0.22] }, idleIntensity: 0.7, headMovementLimitDeg: 0, secondaryMovements: [], celebrationIntensity: 0.75, gentleReactionIntensity: 0.4 },
  'deer-druid': { portraitAspectRatio: 2 / 3, rigKind: 'flattened', anchors: { body: [0.5, 0.6], head: [0.5, 0.25], eyes: [0.5, 0.22] }, idleIntensity: 0.6, headMovementLimitDeg: 0, secondaryMovements: [], celebrationIntensity: 0.65, gentleReactionIntensity: 0.35 },
  'beaver-artificer': { portraitAspectRatio: 2 / 3, rigKind: 'flattened', anchors: { body: [0.5, 0.61], head: [0.5, 0.26], eyes: [0.5, 0.23] }, idleIntensity: 0.7, headMovementLimitDeg: 0, secondaryMovements: [], celebrationIntensity: 0.7, gentleReactionIntensity: 0.35 },
  'squirrel-bard': { portraitAspectRatio: 2 / 3, rigKind: 'flattened', anchors: { body: [0.5, 0.59], head: [0.5, 0.24], eyes: [0.5, 0.21] }, idleIntensity: 0.8, headMovementLimitDeg: 0, secondaryMovements: [], celebrationIntensity: 1, gentleReactionIntensity: 0.35 },
  'rabbit-sorcerer': { portraitAspectRatio: 2 / 3, rigKind: 'flattened', anchors: { body: [0.5, 0.61], head: [0.5, 0.24], eyes: [0.5, 0.21] }, idleIntensity: 0.65, headMovementLimitDeg: 0, secondaryMovements: [], celebrationIntensity: 0.7, gentleReactionIntensity: 0.4 },
  'bear-paladin': { portraitAspectRatio: 2 / 3, rigKind: 'flattened', anchors: { body: [0.5, 0.62], head: [0.5, 0.24], eyes: [0.5, 0.21] }, idleIntensity: 0.5, headMovementLimitDeg: 0, secondaryMovements: [], celebrationIntensity: 0.6, gentleReactionIntensity: 0.3 },
  'cat-monk': { portraitAspectRatio: 2 / 3, rigKind: 'flattened', anchors: { body: [0.5, 0.6], head: [0.5, 0.24], eyes: [0.5, 0.21] }, idleIntensity: 0.5, headMovementLimitDeg: 0, secondaryMovements: [], celebrationIntensity: 0.55, gentleReactionIntensity: 0.3 },
  'wolf-warrior': { portraitAspectRatio: 2 / 3, rigKind: 'flattened', anchors: { body: [0.5, 0.6], head: [0.5, 0.24], eyes: [0.5, 0.21] }, idleIntensity: 0.7, headMovementLimitDeg: 0, secondaryMovements: [], celebrationIntensity: 0.85, gentleReactionIntensity: 0.4 },
  'black-cat-rogue': { portraitAspectRatio: 2 / 3, rigKind: 'flattened', anchors: { body: [0.5, 0.6], head: [0.5, 0.24], eyes: [0.5, 0.21] }, idleIntensity: 0.55, headMovementLimitDeg: 0, secondaryMovements: [], celebrationIntensity: 0.6, gentleReactionIntensity: 0.3 },
};

export const COMPANION_RIG_CONFIGS: CompanionRigConfig[] = AVATAR_IDENTITIES.map((avatar) => ({
  id: avatar.id,
  artwork: avatar.illustrationPath ?? '',
  ...CONFIG[avatar.id],
}));

export function getCompanionRigConfig(id: string): CompanionRigConfig {
  return COMPANION_RIG_CONFIGS.find((config) => config.id === id) ?? COMPANION_RIG_CONFIGS[0];
}
