import { TaskDifficulty, TaskGrade } from '../types/elucchi';

export interface TaskGradeResult {
  grade: TaskGrade;
  label: string;
  difficulty: TaskDifficulty;
  basePoints: number;
  score: number;
}

interface ActivityProfile {
  pattern: RegExp;
  mental: number;
  physical: number;
  execution: number;
  contextBonus?: number;
}

const GRADE_BANDS: Array<{ grade: TaskGrade; label: string; min: number; max: number; low: number; high: number }> = [
  { grade: 'E', label: 'Very Easy', min: 0, max: 0.9, low: 2, high: 4 },
  { grade: 'D', label: 'Easy', min: 0.9, max: 1.8, low: 5, high: 7 },
  { grade: 'C', label: 'Moderate', min: 1.8, max: 2.8, low: 8, high: 12 },
  { grade: 'B', label: 'Hard', min: 2.8, max: 3.8, low: 13, high: 18 },
  { grade: 'A', label: 'Very Hard', min: 3.8, max: 4.6, low: 19, high: 25 },
  { grade: 'S', label: 'Exceptional', min: 4.6, max: 5.6, low: 26, high: 35 },
];

// Ordered by specificity: classify whole activity phrases and their demands,
// rather than counting isolated words such as "run", "study", or "project".
const ACTIVITY_PROFILES: ActivityProfile[] = [
  { pattern: /\b(?:defend|submit|publish|ship|launch)\b.*\b(?:doctoral thesis|dissertation|capstone|production platform|complete product)\b/, mental: 5, physical: 2.7, execution: 5, contextBonus: 0.35 },
  { pattern: /\b(?:complete|deliver|finish|present|launch|ship)\b.*\b(?:substantial|major|final)\b.*\b(?:project|milestone|release|presentation|prototype)\b|\bsubstantial project milestone\b/, mental: 5, physical: 1.2, execution: 5, contextBonus: 0.4 },
  { pattern: /\bsolve\s+(?:\d+\s+)?(?:advanced|challenging|complex)\s+(?:math|maths|mathematics)\s+problems?\b/, mental: 4.6, physical: 0.4, execution: 4.1, contextBonus: 0.3 },
  { pattern: /\b(?:run|jog)\s+(?:a\s+)?(?:5\s*(?:km|kilomet(?:er|re)s?)|5k)\b/, mental: 1.2, physical: 4.8, execution: 4, contextBonus: 0.1 },
  { pattern: /\b(?:study|learn|practice|review)\s+(?:\w+\s+){0,3}(?:python|programming|coding|mathematics|maths|a language|for an exam)\b/, mental: 3.3, physical: 0.2, execution: 2.6 },
  { pattern: /\b(?:read|review)\s+(?:a book|for|chapter|pages?|article|paper|novel)\b/, mental: 2, physical: 0.1, execution: 1.3 },
  { pattern: /\b(?:drink|have)\s+(?:a glass of\s+)?water\b|\btake\s+(?:my\s+)?medication\b|\bbrush\s+(?:my\s+)?teeth\b|\bmake\s+(?:my\s+)?bed\b/, mental: 0.4, physical: 0.2, execution: 0.6 },
  { pattern: /\b(?:run|jog|cycle|swim|hike|work out|exercise|strength train)\b/, mental: 1, physical: 3.2, execution: 2.8 },
  { pattern: /\b(?:clean|cook|meal prep|do laundry|grocery shop|organize|tidy)\b/, mental: 1.2, physical: 2.4, execution: 2.1 },
  { pattern: /\b(?:meditate|stretch|walk|journal|read|practice|study|learn|write)\b/, mental: 1.6, physical: 1.3, execution: 1.5 },
];

function normalizeTaskText(title: string, description?: string): string {
  return `${title} ${description ?? ''}`.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function getDurationSupport(minutes?: number): number {
  if (!Number.isFinite(minutes) || !minutes || minutes < 15) return 0;
  if (minutes < 30) return 0.06;
  if (minutes < 60) return 0.1;
  // Duration is strictly a small supporting factor and is capped here.
  return 0.15;
}

function getDifficulty(grade: TaskGrade): TaskDifficulty {
  if (grade === 'E' || grade === 'D') return 'easy';
  if (grade === 'C') return 'medium';
  return 'hard';
}

/**
 * Deterministic local grading. Schedule frequency is intentionally absent;
 * duration adds at most 0.15 score and an unrecognized/vague task defaults low.
 */
export function gradeTask(title: string, estimatedDurationMinutes?: number, description?: string): TaskGradeResult {
  const text = normalizeTaskText(title, description);
  const activity = ACTIVITY_PROFILES.find((candidate) => candidate.pattern.test(text));
  const profile: Omit<ActivityProfile, 'pattern'> = activity ?? { mental: 0.6, physical: 0.6, execution: 0.6 };
  const score = Math.min(
    5.59,
    profile.mental * 0.4 + profile.physical * 0.3 + profile.execution * 0.3 +
      (profile.contextBonus ?? 0) + getDurationSupport(estimatedDurationMinutes),
  );
  const band = GRADE_BANDS.find((candidate) => score < candidate.max) ?? GRADE_BANDS[GRADE_BANDS.length - 1];
  const withinBand = Math.max(0, Math.min(0.999, (score - band.min) / (band.max - band.min)));
  const basePoints = Math.round(band.low + withinBand * (band.high - band.low));
  return { grade: band.grade, label: band.label, difficulty: getDifficulty(band.grade), basePoints, score };
}
