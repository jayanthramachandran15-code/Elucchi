import builderImg from '../assests/avatars/builder.webp';
import bramblePortraitImg from '../assests/avatars/bramble/portrait.webp';
import dreamerImg from '../assests/avatars/transparent/dreamer.webp';
import guardianImg from '../assests/avatars/guardian.webp';
import harmonizerImg from '../assests/avatars/harmonizer.webp';
import sparkImg from '../assests/avatars/spark.webp';
import steadfastImg from '../assests/avatars/transparent/steadfast.webp';
import challengerImg from '../assests/avatars/the challenger.webp';
import independentImg from '../assests/avatars/the independant.webp';
import thinkerImg from '../assests/avatars/transparent/thinker.webp';
import { AvatarIdentity } from '../types/elucchi';

/**
 * Centralized configuration for all 10 canonical Elucchi companions,
 * mapped to their original 1024x1536 (2:3 portrait) illustrations.
 */
export const AVATAR_IDENTITIES: AvatarIdentity[] = [
  {
    id: 'fox-ranger',
    personality: 'Explorer',
    animal: 'Fox',
    rpgClass: 'Ranger',
    displayName: 'Bramble',
    shortTitle: 'Fox · Ranger',
    tagline:
      'Curious and light-footed, always ready to turn a small daily habit into a new woodland trail.',
    environmentName: 'Sunlit Forest Clearing',
    environmentTheme: 'woodland-cottage',
    illustrationPath: bramblePortraitImg,
    environmentIllustrationPath: null,
    placeholderMotif: 'compass-leaf',
    accentColor: '#DF957B',
  },
  {
    id: 'owl-mage',
    personality: 'Thinker',
    animal: 'Owl',
    rpgClass: 'Mage',
    displayName: 'Pippin',
    shortTitle: 'Owl · Mage',
    tagline:
      'Calm and observant, finding quiet magic in focused study, reading, and thoughtful routines.',
    environmentName: 'Mossy Owlery Library',
    environmentTheme: 'starlit-library',
    illustrationPath: thinkerImg,
    environmentIllustrationPath: null,
    placeholderMotif: 'star-quill',
    accentColor: '#8AA882',
  },
  {
    id: 'deer-druid',
    personality: 'Guardian',
    animal: 'Deer',
    rpgClass: 'Druid',
    displayName: 'Clover',
    shortTitle: 'Deer · Druid',
    tagline:
      'Gentle and nurturing, tending to balance, wellness, and steady care for mind and body.',
    environmentName: 'Peaceful Blossom Grove',
    environmentTheme: 'meadow-grove',
    illustrationPath: guardianImg,
    environmentIllustrationPath: null,
    placeholderMotif: 'sprout-antler',
    accentColor: '#7C9A74',
  },
  {
    id: 'beaver-artificer',
    personality: 'Builder',
    animal: 'Beaver',
    rpgClass: 'Artificer',
    displayName: 'Timber',
    shortTitle: 'Beaver · Artificer',
    tagline:
      'Practical and resourceful, crafting big projects one brick and one checklist item at a time.',
    environmentName: 'Riverside Timber Workshop',
    environmentTheme: 'riverside-workshop',
    illustrationPath: builderImg,
    environmentIllustrationPath: null,
    placeholderMotif: 'acorn-gear',
    accentColor: '#D9A84E',
  },
  {
    id: 'squirrel-bard',
    personality: 'Spark',
    animal: 'Squirrel',
    rpgClass: 'Bard',
    displayName: 'Pip',
    shortTitle: 'Squirrel · Bard',
    tagline:
      'Cheerful and creative, bringing playful warmth and melody to everyday chores.',
    environmentName: 'Acorn Lantern Hollow',
    environmentTheme: 'lantern-hollow',
    illustrationPath: sparkImg,
    environmentIllustrationPath: null,
    placeholderMotif: 'lute-acorn',
    accentColor: '#E5A38C',
  },
  {
    id: 'rabbit-sorcerer',
    personality: 'Dreamer',
    animal: 'Rabbit',
    rpgClass: 'Sorcerer',
    displayName: 'Mallow',
    shortTitle: 'Rabbit · Sorcerer',
    tagline:
      'Imaginative and hopeful, weaving big dreams into gentle, achievable daily rituals.',
    environmentName: 'Moonpetal Tea Cottage',
    environmentTheme: 'woodland-cottage',
    illustrationPath: dreamerImg,
    environmentIllustrationPath: null,
    placeholderMotif: 'moon-clover',
    accentColor: '#E7BE67',
  },
  {
    id: 'bear-paladin',
    personality: 'Steadfast',
    animal: 'Bear',
    rpgClass: 'Paladin',
    displayName: 'Barnaby',
    shortTitle: 'Bear · Paladin',
    tagline:
      'Warm-hearted and dependable, standing strong for consistency even on quiet, tiring days.',
    environmentName: 'Hearthstone Pine Cabin',
    environmentTheme: 'woodland-cottage',
    illustrationPath: steadfastImg,
    environmentIllustrationPath: null,
    placeholderMotif: 'shield-honey',
    accentColor: '#8B5E3C',
  },
  {
    id: 'cat-monk',
    personality: 'Harmonizer',
    animal: 'Cat',
    rpgClass: 'Monk',
    displayName: 'Mochi',
    shortTitle: 'Cat · Monk',
    tagline:
      'Peaceful and mindful, cherishing unhurried rhythms, tea breaks, and calm reflection.',
    environmentName: 'Tranquil Garden Veranda',
    environmentTheme: 'meadow-grove',
    illustrationPath: harmonizerImg,
    environmentIllustrationPath: null,
    placeholderMotif: 'tea-leaf',
    accentColor: '#8AA882',
  },
  {
    id: 'wolf-warrior',
    personality: 'Challenger',
    animal: 'Wolf',
    rpgClass: 'Warrior',
    displayName: 'Rowan',
    shortTitle: 'Wolf · Warrior',
    tagline:
      'Focused and courageous, stepping up to tough goals with steady determination.',
    environmentName: 'Highland Campfire Glade',
    environmentTheme: 'lantern-hollow',
    illustrationPath: challengerImg,
    environmentIllustrationPath: null,
    placeholderMotif: 'banner-pine',
    accentColor: '#6F4A2E',
  },
  {
    id: 'black-cat-rogue',
    personality: 'Independent',
    animal: 'Black Cat',
    rpgClass: 'Rogue',
    displayName: 'Vesper',
    shortTitle: 'Black Cat · Rogue',
    tagline:
      'Clever and self-guided, thriving on personal freedom and quiet late-evening focus.',
    environmentName: 'Ivy Rooftop Nook',
    environmentTheme: 'starlit-library',
    illustrationPath: independentImg,
    environmentIllustrationPath: null,
    placeholderMotif: 'key-star',
    accentColor: '#5C4B51',
  },
];

export function getAvatarById(avatarId: string): AvatarIdentity {
  return AVATAR_IDENTITIES.find((a) => a.id === avatarId) ?? AVATAR_IDENTITIES[0];
}
