import { TASK_CATEGORY_LABELS, TASK_REFERENCE_DATASET, TaskReference } from '../data/taskReferenceDataset';
import { TaskDifficulty, TaskGrade } from '../types/elucchi';

export interface TaskGradeResult {
  grade: TaskGrade;
  label: string;
  difficulty: TaskDifficulty;
  basePoints: number;
  score: number;
  category?: string;
  matchedTask?: string;
  explanation: string;
  durationMinutes?: number;
}

const BANDS: Array<{ grade: TaskGrade; label: string; min: number; max: number; points: [number, number] }> = [
  { grade: 'E', label: 'Very Easy', min: 0, max: 1.35, points: [2, 4] },
  { grade: 'D', label: 'Easy', min: 1.35, max: 2.15, points: [5, 7] },
  { grade: 'C', label: 'Moderate', min: 2.15, max: 3.05, points: [8, 12] },
  { grade: 'B', label: 'Hard', min: 3.05, max: 3.95, points: [13, 18] },
  { grade: 'A', label: 'Very Hard', min: 3.95, max: 4.65, points: [19, 25] },
  { grade: 'S', label: 'Exceptional', min: 4.65, max: 5.01, points: [26, 35] },
];

const STOP = new Set(['a','an','and','are','as','at','be','by','do','for','from','in','into','is','it','my','of','on','or','the','their','this','to','with','your','hour','hours','hr','hrs','minute','minutes','min','mins','one','two','three','four','five','ten','twenty','thirty']);
const SYNONYMS: Record<string, string> = {
  maths: 'math', mathematics: 'math', coding: 'programming', code: 'programming', jog: 'run', jogging: 'run',
  kilometres: 'km', kilometer: 'km', kilometers: 'km', kilometre: 'km', mins: 'minute', hrs: 'hour',
  tidy: 'organize', organise: 'organize', organised: 'organize', organized: 'organize',
  home: 'house', residence: 'house', deep: 'deep', focused: 'focus', studying: 'study', learning: 'learn',
  pages: 'page', problems: 'problem', assignments: 'assignment', tasks: 'task', projects: 'project',
};

function normalize(value: string): string {
  return value.toLocaleLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function tokens(value: string): Set<string> {
  return new Set(normalize(value).split(/\s+/).filter((word) => word.length > 1 && !/^\d+$/.test(word) && !STOP.has(word))
    .map((word) => SYNONYMS[word] ?? word));
}

function durationFromText(text: string): number | undefined {
  const normalized = normalize(text);
  const numberDuration = /\b(\d+(?:\.\d+)?)\s*(hours?|hrs?|h)\b/.exec(normalized);
  if (numberDuration) return Math.round(Number(numberDuration[1]) * 60);
  const minuteDuration = /\b(\d+)\s*(minutes?|mins?|m)\b/.exec(normalized);
  if (minuteDuration) return Number(minuteDuration[1]);
  const wordHours: Record<string, number> = { one: 60, two: 120, three: 180, four: 240, half: 30 };
  const words = /\b(one|two|three|four|half)\s+hours?\b/.exec(normalized);
  return words ? wordHours[words[1]] : undefined;
}

function similarity(query: Set<string>, reference: Set<string>): number {
  if (!query.size || !reference.size) return 0;
  let overlap = 0;
  for (const token of query) if (reference.has(token)) overlap += 1;
  const union = query.size + reference.size - overlap;
  return union ? overlap / union : 0;
}

function matchReference(queryTexts: string[]): { reference: TaskReference; similarity: number } | undefined {
  const queries = queryTexts.map(tokens);
  let best: { reference: TaskReference; similarity: number } | undefined;
  for (const reference of TASK_REFERENCE_DATASET) {
    for (const phrase of [reference.name, ...reference.aliases]) {
      const referenceTokens = tokens(phrase);
      for (const query of queries) {
        const score = similarity(query, referenceTokens);
        const threshold = query.size <= 2 ? 0.5 : 0.32;
        if (score >= threshold && (!best || score > best.similarity)) best = { reference, similarity: score };
      }
    }
  }
  return best;
}

function fromGrade(grade: TaskGrade): number {
  return ({ E: 0.95, D: 1.75, C: 2.6, B: 3.5, A: 4.3, S: 4.85 })[grade];
}

function contextualAdjustment(text: string): number {
  const normalized = normalize(text);
  let adjustment = 0;
  if (/\b(deep|advanced|complex|difficult|challenging|intensive|substantial|major|entire|whole|comprehensive|high stakes)\b/.test(normalized)) adjustment += 0.25;
  if (/\b(simple|brief|short|basic|few|one page|five pages|quick)\b/.test(normalized)) adjustment -= 0.2;
  if (/\b(passively watch|background video|listen casually)\b/.test(normalized)) adjustment -= 0.25;
  return adjustment;
}

function durationAdjustment(minutes: number | undefined, reference: TaskReference | undefined, text: string): number {
  if (!minutes || minutes < 1) return 0;
  const passive = /\b(watch|listen|sit through|movie|show|podcast)\b/.test(normalize(text));
  if (passive) return minutes > 120 ? -0.05 : 0;
  if (reference) {
    const [, typicalHigh] = reference.typicalDurationMinutes;
    const ratio = minutes / Math.max(1, typicalHigh);
    if (ratio < 0.45) return -0.12;
    if (ratio < 1.5) return 0;
    if (ratio < 2.5) return 0.12;
    return 0.22;
  }
  if (minutes < 30) return 0;
  if (minutes < 60) return 0.08;
  if (minutes < 120) return 0.16;
  if (minutes < 240) return 0.22;
  return 0.26;
}

function classifyFallback(text: string): number {
  const normalized = normalize(text);
  if (/\b(drink water|take medication|brush teeth|make bed|thank someone|reply to a message)\b/.test(normalized)) return fromGrade('E');
  if (/\b(read|walk|stretch|journal|tidy|study|learn|practice|cook|clean|write|exercise|plan)\b/.test(normalized)) return fromGrade('D');
  return 0.95; // Unknown and vague work stays conservative.
}

function taskDifficulty(grade: TaskGrade): TaskDifficulty {
  return grade === 'E' || grade === 'D' ? 'easy' : grade === 'C' ? 'medium' : 'hard';
}

/**
 * Deterministic reference-based local grading. No schedule data is accepted, so
 * recurrence cannot affect rewards. Text duration is read before the optional
 * estimate, and duration contributes only after a recognizable activity match.
 */
export function gradeTask(title: string, estimatedDurationMinutes?: number, description?: string): TaskGradeResult {
  const combined = `${title} ${description ?? ''}`;
  const extractedDuration = durationFromText(combined);
  const durationMinutes = extractedDuration ?? estimatedDurationMinutes;
  const match = matchReference([title, description ?? '', combined]);
  const textScore = match ? fromGrade(match.reference.expectedGrade) : classifyFallback(combined);
  const profile = match?.reference;
  const effort = profile
    ? profile.mentalEffort * 0.27 + profile.physicalEffort * 0.16 + profile.complexity * 0.23 +
      profile.executionDifficulty * 0.20 + profile.preparation * 0.06 + textScore * 0.08
    : textScore;
  const sustainedCognitiveAdjustment = !profile && durationMinutes && durationMinutes >= 60 &&
    /\b(study|learn|practice|research|program|programming|write|draft)\b/.test(normalize(combined))
    ? (durationMinutes >= 120 ? 0.35 : 0.25)
    : 0;
  const contextAdjustment = match && match.similarity >= 0.72 ? 0 : contextualAdjustment(combined);
  const score = Math.max(0.5, Math.min(4.99, effort + contextAdjustment +
    durationAdjustment(durationMinutes, profile, combined) + sustainedCognitiveAdjustment));
  const band = BANDS.find((candidate) => score < candidate.max) ?? BANDS[BANDS.length - 1];
  const withinBand = Math.max(0, Math.min(1, (score - band.min) / (band.max - band.min)));
  const basePoints = Math.round(band.points[0] + withinBand * (band.points[1] - band.points[0]));
  const explanation = profile
    ? `${TASK_CATEGORY_LABELS[profile.category]} activity matched “${profile.name}”; its effort and complexity set the grade${durationMinutes ? `, with ${durationMinutes} min duration considered` : ''}.`
    : 'No close activity match was found, so Elucchi used a conservative estimate; duration alone does not raise the grade.';
  return {
    grade: band.grade, label: band.label, difficulty: taskDifficulty(band.grade), basePoints, score,
    category: profile?.category, matchedTask: profile?.name, explanation, durationMinutes,
  };
}
