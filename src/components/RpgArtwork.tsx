import brandLogo from '../assests/ui-rpg/elucchi-logo.webp';
import homeCottage from '../assests/ui-rpg/home-cottage.png';
import calendarPlanner from '../assests/ui-rpg/calendar-planner.png';
import worldMap from '../assests/ui-rpg/world-map-scroll.png';
import shopStall from '../assests/ui-rpg/shop-stall.png';
import questBook from '../assests/ui-rpg/quest-book.png';
import settingsGear from '../assests/ui-rpg/settings-gear.png';
import questAdd from '../assests/ui-rpg/quest-add.png';
import taskComplete from '../assests/ui-rpg/task-complete.png';
import taskUndo from '../assests/ui-rpg/task-undo.png';
import daybreak from '../assests/ui-rpg/daybreak.png';
import calendarDaily from '../assests/ui-rpg/calendar-daily.png';
import calendarRest from '../assests/ui-rpg/calendar-rest.png';
import pointsGems from '../assests/ui-rpg/points-gems.png';
import durationWatch from '../assests/ui-rpg/duration-watch.png';
import streakCampfire from '../assests/ui-rpg/streak-campfire.png';
import pointsAcorn from '../assests/ui-rpg/points-acorn.png';
import rewardChest from '../assests/ui-rpg/reward-chest.png';
import furnitureChair from '../assests/ui-rpg/furniture-chair.png';
import experienceCrystal from '../assests/ui-rpg/experience-crystal.png';
import achievementStar from '../assests/ui-rpg/achievement-star.png';
import achievementMedal from '../assests/ui-rpg/achievement-medal.png';
import rewardChestMystery from '../assests/ui-rpg/reward-chest-mystery.png';
import questScroll from '../assests/ui-rpg/quest-scroll.png';
import rewardTrophy from '../assests/ui-rpg/reward-trophy.png';
import badgeFirst from '../assests/ui-rpg/badge-first-completion.png';
import badgeStreak7 from '../assests/ui-rpg/badge-streak-7.png';
import badgeTasks30 from '../assests/ui-rpg/badge-tasks-30.png';
import badgeTasks100 from '../assests/ui-rpg/badge-tasks-100.png';
import badgeLearning from '../assests/ui-rpg/badge-learning.png';
import badgeFitness from '../assests/ui-rpg/badge-fitness.png';
import badgeCreative from '../assests/ui-rpg/badge-creative.png';
import badgeConsistency from '../assests/ui-rpg/badge-consistency.png';
import badgeMastery from '../assests/ui-rpg/badge-mastery.png';
import questBoard from '../assests/ui-rpg/quest-board.png';
import taskScroll from '../assests/ui-rpg/task-scroll.png';
import marketStall from '../assests/ui-rpg/market-stall.png';
import badgeShield from '../assests/ui-rpg/badge-shield.png';
import offlineShield from '../assests/ui-rpg/offline-shield.png';
import warning from '../assests/ui-rpg/warning.png';
import levelUpHorn from '../assests/ui-rpg/level-up-horn.png';
import levelUpArrow from '../assests/ui-rpg/level-up-arrow.png';
import streakTorch from '../assests/ui-rpg/streak-torch.png';

export const RPG_ARTWORK = {
  brand: brandLogo,
  brandSymbol: daybreak,
  home: homeCottage,
  calendar: calendarPlanner,
  world: worldMap,
  shop: shopStall,
  stats: questBook,
  settings: settingsGear,
  addQuest: questAdd,
  complete: taskComplete,
  undo: taskUndo,
  daybreak,
  calendarDaily,
  calendarRest,
  pointsGems,
  duration: durationWatch,
  streak: streakCampfire,
  points: pointsAcorn,
  rewardChest,
  furniture: furnitureChair,
  experience: experienceCrystal,
  achievementStar,
  achievementMedal,
  mysteryChest: rewardChestMystery,
  questScroll,
  trophy: rewardTrophy,
  badgeFirst,
  badgeStreak7,
  badgeTasks30,
  badgeTasks100,
  badgeLearning,
  badgeFitness,
  badgeCreative,
  badgeConsistency,
  badgeMastery,
  questBoard,
  taskScroll,
  marketStall,
  badgeShield,
  offline: offlineShield,
  warning,
  levelUpHorn,
  levelUpArrow,
  streakTorch,
} as const;

export type RpgArtworkName = keyof typeof RPG_ARTWORK;

export function RpgArtwork({
  name,
  size,
  className,
  alt,
}: {
  name: RpgArtworkName;
  size?: number;
  className?: string;
  alt?: string;
}) {
  const isBrand = name === 'brand';
  return (
    <img
      src={RPG_ARTWORK[name]}
      width={size}
      height={size}
      className={`rpg-artwork${className ? ` ${className}` : ''}`}
      alt={alt ?? (isBrand ? 'Elucchi' : '')}
      aria-hidden={alt ? undefined : true}
      draggable={false}
      loading={isBrand ? 'eager' : 'lazy'}
      fetchPriority={isBrand ? 'high' : 'auto'}
      decoding="async"
    />
  );
}
