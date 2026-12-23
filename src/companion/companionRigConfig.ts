import { AVATAR_IDENTITIES } from '../data/avatars';

export interface EyeLidConfig {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export interface CompanionRigConfig {
  id: string;
  artwork: string;
  portraitAspectRatio: number;
  rigKind: 'layered' | 'segmented';
  /** Source-canvas pivot points, normalized to the original portrait. */
  anchors: { body: [number, number]; head: [number, number]; eyes: [number, number] };
  eyelids: EyeLidConfig[];
  eyelidColor: string;
  eyelidOutline: string;
  idleIntensity: number;
  headMovementLimitDeg: number;
  /** Features carried by the independently moving head cutout; body accessories remain with the body. */
  headAttachments: Array<'ears' | 'antlers' | 'feathers'>;
  celebrationIntensity: number;
  gentleReactionIntensity: number;
}

type CharacterConfig = Omit<CompanionRigConfig, 'id' | 'artwork' | 'portraitAspectRatio' | 'rigKind'>;

const CONFIG: Record<string, CharacterConfig> = {
  'fox-ranger': {
    anchors: { body: [0.51, 0.57], head: [0.51, 0.28], eyes: [0.52, 0.22] }, eyelids: [], eyelidColor: '#d69b68', eyelidOutline: '#6e4934',
    idleIntensity: 0.55, headMovementLimitDeg: 2.5, headAttachments: ['ears'], celebrationIntensity: 0.9, gentleReactionIntensity: 0.45,
  },
  'owl-mage': {
    anchors: { body: [0.51, 0.62], head: [0.5, 0.34], eyes: [0.54, 0.23] },
    eyelids: [{ x: 463, y: 373, rx: 51, ry: 39 }, { x: 650, y: 349, rx: 47, ry: 40 }], eyelidColor: '#d9c69f', eyelidOutline: '#5c4436',
    idleIntensity: 0.54, headMovementLimitDeg: 1.7, headAttachments: ['feathers'], celebrationIntensity: 0.72, gentleReactionIntensity: 0.34,
  },
  'deer-druid': {
    anchors: { body: [0.5, 0.61], head: [0.5, 0.35], eyes: [0.56, 0.22] },
    eyelids: [{ x: 499, y: 358, rx: 40, ry: 47 }, { x: 653, y: 320, rx: 39, ry: 44 }], eyelidColor: '#c88342', eyelidOutline: '#704528',
    idleIntensity: 0.48, headMovementLimitDeg: 1.5, headAttachments: ['ears', 'antlers'], celebrationIntensity: 0.62, gentleReactionIntensity: 0.32,
  },
  'beaver-artificer': {
    anchors: { body: [0.51, 0.62], head: [0.52, 0.35], eyes: [0.54, 0.18] },
    eyelids: [{ x: 448, y: 292, rx: 53, ry: 48 }, { x: 652, y: 239, rx: 48, ry: 44 }], eyelidColor: '#c99b68', eyelidOutline: '#624832',
    idleIntensity: 0.52, headMovementLimitDeg: 1.55, headAttachments: ['ears'], celebrationIntensity: 0.7, gentleReactionIntensity: 0.34,
  },
  'squirrel-bard': {
    anchors: { body: [0.5, 0.61], head: [0.52, 0.35], eyes: [0.56, 0.22] },
    eyelids: [{ x: 468, y: 375, rx: 52, ry: 47 }, { x: 676, y: 332, rx: 46, ry: 43 }], eyelidColor: '#d77e43', eyelidOutline: '#6d3929',
    idleIntensity: 0.6, headMovementLimitDeg: 1.85, headAttachments: ['ears'], celebrationIntensity: 0.82, gentleReactionIntensity: 0.34,
  },
  'rabbit-sorcerer': {
    anchors: { body: [0.5, 0.62], head: [0.45, 0.4], eyes: [0.54, 0.3] },
    eyelids: [{ x: 446, y: 499, rx: 46, ry: 43 }, { x: 638, y: 456, rx: 43, ry: 39 }], eyelidColor: '#e5aaa5', eyelidOutline: '#754852',
    idleIntensity: 0.49, headMovementLimitDeg: 1.45, headAttachments: ['ears'], celebrationIntensity: 0.7, gentleReactionIntensity: 0.38,
  },
  'bear-paladin': {
    anchors: { body: [0.5, 0.64], head: [0.5, 0.34], eyes: [0.53, 0.15] },
    eyelids: [{ x: 461, y: 234, rx: 42, ry: 38 }, { x: 612, y: 210, rx: 39, ry: 36 }], eyelidColor: '#c27a3e', eyelidOutline: '#70422b',
    idleIntensity: 0.42, headMovementLimitDeg: 1.35, headAttachments: ['ears'], celebrationIntensity: 0.58, gentleReactionIntensity: 0.28,
  },
  'cat-monk': {
    anchors: { body: [0.5, 0.62], head: [0.5, 0.34], eyes: [0.54, 0.19] },
    eyelids: [{ x: 465, y: 288, rx: 51, ry: 47 }, { x: 633, y: 286, rx: 47, ry: 45 }], eyelidColor: '#d5c4a7', eyelidOutline: '#625247',
    idleIntensity: 0.42, headMovementLimitDeg: 1.35, headAttachments: ['ears'], celebrationIntensity: 0.54, gentleReactionIntensity: 0.28,
  },
  'wolf-warrior': {
    anchors: { body: [0.5, 0.62], head: [0.51, 0.35], eyes: [0.56, 0.2] },
    eyelids: [{ x: 499, y: 303, rx: 47, ry: 44 }, { x: 663, y: 292, rx: 45, ry: 42 }], eyelidColor: '#aaa8a2', eyelidOutline: '#4d4c4b',
    idleIntensity: 0.54, headMovementLimitDeg: 1.7, headAttachments: ['ears'], celebrationIntensity: 0.76, gentleReactionIntensity: 0.36,
  },
  'black-cat-rogue': {
    anchors: { body: [0.5, 0.62], head: [0.51, 0.35], eyes: [0.55, 0.2] },
    eyelids: [{ x: 492, y: 324, rx: 46, ry: 45 }, { x: 653, y: 306, rx: 46, ry: 42 }], eyelidColor: '#81777b', eyelidOutline: '#38323b',
    idleIntensity: 0.45, headMovementLimitDeg: 1.4, headAttachments: ['ears'], celebrationIntensity: 0.56, gentleReactionIntensity: 0.29,
  },
};

export const COMPANION_RIG_CONFIGS: CompanionRigConfig[] = AVATAR_IDENTITIES.map((avatar) => ({
  id: avatar.id,
  artwork: avatar.illustrationPath ?? '',
  portraitAspectRatio: 2 / 3,
  rigKind: avatar.id === 'fox-ranger' ? 'layered' : 'segmented',
  ...CONFIG[avatar.id],
}));

export function getCompanionRigConfig(id: string): CompanionRigConfig {
  return COMPANION_RIG_CONFIGS.find((config) => config.id === id) ?? COMPANION_RIG_CONFIGS[0];
}
