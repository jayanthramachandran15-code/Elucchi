import { describe, expect, it } from 'vitest';
import { TASK_REFERENCE_DATASET, TASK_REFERENCE_DATASET_VERSION } from '../data/taskReferenceDataset';
import { gradeTask } from './taskGrading';

describe('reference-based task grading', () => {
  it('ships a versioned 300-task corpus distributed across all ten categories', () => {
    expect(TASK_REFERENCE_DATASET_VERSION).toBe(2);
    expect(TASK_REFERENCE_DATASET).toHaveLength(300);
    expect(new Set(TASK_REFERENCE_DATASET.map((entry) => entry.category)).size).toBe(10);
    for (const category of new Set(TASK_REFERENCE_DATASET.map((entry) => entry.category))) {
      expect(TASK_REFERENCE_DATASET.filter((entry) => entry.category === category)).toHaveLength(30);
    }
    for (const entry of TASK_REFERENCE_DATASET) {
      expect(entry.aliases).toBeInstanceOf(Array);
      expect(entry.typicalDurationMinutes[0]).toBeGreaterThan(0);
      expect(entry.typicalDurationMinutes[1]).toBeGreaterThanOrEqual(entry.typicalDurationMinutes[0]);
      expect(entry.expectedBasePoints).toBeGreaterThanOrEqual(({ E: 2, D: 5, C: 8, B: 13, A: 19, S: 26 }[entry.expectedGrade]));
    }
  });

  it('matches the intended everyday, learning, exercise, and project calibration', () => {
    expect(gradeTask('Drink water').grade).toBe('E');
    expect(gradeTask('Read five pages').grade).toBe('E');
    expect(gradeTask('Read a book for 20 minutes').grade).toBe('D');
    expect(gradeTask('Study Python for 1 hour').grade).toBe('C');
    expect(gradeTask('Solve 30 advanced maths problems').grade).toBe('B');
    expect(gradeTask('Run 5 km').grade).toBe('B');
    expect(gradeTask('Deep clean an entire room').grade).toBe('C');
    expect(gradeTask('Complete a difficult programming assignment').grade).toBe('A');
    expect(gradeTask('Complete a substantial project milestone').grade).toBe('A');
  });

  it('understands duration in names, descriptions, and the optional estimate', () => {
    expect(gradeTask('Study Python for 1 hour').durationMinutes).toBe(60);
    expect(gradeTask('Deep focus session', undefined, 'Work steadily for 2 hours').durationMinutes).toBe(120);
    expect(gradeTask('Spend 120 minutes learning Python').durationMinutes).toBe(120);
    expect(gradeTask('Study Python', 60).durationMinutes).toBe(60);
    expect(gradeTask('Study Python deeply for two hours').grade).toBe('B');
    expect(gradeTask('Study for 2 hours').grade).toBe('C');
  });

  it('does not undergrade the two-hour deep-focus regression case', () => {
    const result = gradeTask('Deep focus session (2 hours)', undefined,
      'Work steadily on your main study module or creative craft.');
    expect(result.grade).toBe('B');
    expect(result.basePoints).toBe(17);
    expect(result.matchedTask).toBe('Study Python deeply for two hours');
  });

  it('uses the description and activity similarity to distinguish related tasks', () => {
    expect(gradeTask('Study', undefined, 'Study mathematics deeply for two hours').grade).toBe('B');
    expect(gradeTask('Clean the desk').grade).toBe('D');
    expect(gradeTask('Deep clean an entire room').grade).toBe('C');
    expect(gradeTask('Watch a documentary', 240).grade).toBe('E');
  });

  it('keeps vague tasks conservative and duration alone cannot create a high reward', () => {
    expect(gradeTask('Do something').grade).toBe('E');
    expect(gradeTask('Do something', 1440).grade).toBe('E');
    expect(gradeTask('Do something', 1440).basePoints).toBeLessThanOrEqual(4);
  });

  it('calibrates 100 varied tasks across all categories against their curated grades', () => {
    const selectedOffsets = new Set([0, 2, 5, 7, 10, 12, 15, 17, 20, 25]);
    const selected = TASK_REFERENCE_DATASET.filter((_, index) => selectedOffsets.has(index % 30));
    expect(selected).toHaveLength(100);
    expect(new Set(selected.map((example) => example.expectedGrade))).toEqual(new Set(['E', 'D', 'C', 'B', 'A', 'S']));
    const misses: string[] = [];
    for (const example of selected) {
      const actual = gradeTask(example.name);
      if (actual.grade !== example.expectedGrade) misses.push(`${example.name}: expected ${example.expectedGrade}, got ${actual.grade}`);
      expect(actual.basePoints).toBeGreaterThanOrEqual(({ E: 2, D: 5, C: 8, B: 13, A: 19, S: 26 }[actual.grade]));
      expect(actual.basePoints).toBeLessThanOrEqual(({ E: 4, D: 7, C: 12, B: 18, A: 25, S: 35 }[actual.grade]));
    }
    expect(misses).toEqual([]);
  });

  it('is deterministic, does not depend on schedule frequency, and explains the recommendation', () => {
    const first = gradeTask('Read a book for 20 minutes');
    expect(gradeTask('Read a book for 20 minutes')).toEqual(first);
    expect(first.explanation).toContain('Education and learning');
    expect(first.basePoints).toBeGreaterThanOrEqual(5);
  });
});
