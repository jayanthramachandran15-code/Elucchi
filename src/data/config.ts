import { EconomyConfig } from '../types/elucchi';

export const DEFAULT_ECONOMY_CONFIG: EconomyConfig = {
  difficultyPoints: {
    easy: 10,
    medium: 20,
    hard: 30,
  },
  streakTiers: [
    { minDays: 1, maxDays: 2, multiplier: 1.0, label: 'Sprouting Start' },
    { minDays: 3, maxDays: 6, multiplier: 1.1, label: 'Warm Lantern' },
    { minDays: 7, maxDays: 13, multiplier: 1.2, label: 'Woodland Rhythm' },
    { minDays: 14, maxDays: 29, multiplier: 1.3, label: 'Starlit Devotion' },
    { minDays: 30, maxDays: null, multiplier: 1.5, label: 'Storybook Legend' },
  ],
  dailyActiveTaskThreshold: 1,
};

export const GREETING_MESSAGES: Array<{
  minHour: number;
  maxHour: number;
  headline: string;
  subtext: string;
}> = [
  {
    minHour: 5,
    maxHour: 11,
    headline: 'Good morning',
    subtext: 'Every small step counts on the path ahead.',
  },
  {
    minHour: 12,
    maxHour: 16,
    headline: 'Good afternoon',
    subtext: 'Your quiet woodland journey continues today.',
  },
  {
    minHour: 17,
    maxHour: 20,
    headline: 'Good evening',
    subtext: 'A gentle pace still grows a thriving world.',
  },
  {
    minHour: 21,
    maxHour: 23,
    headline: 'Restful evening',
    subtext: 'Celebrate the small quests you tended today.',
  },
  {
    minHour: 0,
    maxHour: 4,
    headline: 'Starlit hello',
    subtext: 'Take one calm step whenever you feel ready.',
  },
];
