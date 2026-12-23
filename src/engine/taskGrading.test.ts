import { describe, expect, it } from 'vitest';
import { gradeTask } from './taskGrading';

describe('taskGrading', () => {
  it('grades representative everyday, learning, physical, and complex activities', () => {
    expect(gradeTask('Drink water').grade).toBe('E');
    expect(gradeTask('Read for 20 minutes', 20).grade).toBe('D');
    expect(gradeTask('Study Python for 1 hour', 60).grade).toBe('C');
    expect(gradeTask('Solve 30 advanced maths problems').grade).toBe('B');
    expect(gradeTask('Run 5 km').grade).toBe('B');
    expect(gradeTask('Complete a substantial project milestone').grade).toBe('A');
    expect(gradeTask('Defend doctoral thesis and ship production platform').grade).toBe('S');
  });

  it('keeps every reward within the configured provisional grade band', () => {
    const cases = [
      ['Drink water', 2, 4], ['Read for 20 minutes', 5, 7], ['Study Python for 1 hour', 8, 12],
      ['Solve 30 advanced maths problems', 13, 18], ['Complete a substantial project milestone', 19, 25],
      ['Defend doctoral thesis and ship production platform', 26, 35],
    ] as const;
    for (const [name, min, max] of cases) {
      const points = gradeTask(name).basePoints;
      expect(points).toBeGreaterThanOrEqual(min);
      expect(points).toBeLessThanOrEqual(max);
    }
  });

  it('grades vague tasks conservatively and never lets duration alone create a high grade', () => {
    expect(gradeTask('Do something').grade).toBe('E');
    expect(gradeTask('Do something', 1440).grade).toBe('E');
    expect(gradeTask('Do something', 1440).basePoints).toBeLessThanOrEqual(4);
  });

  it('is deterministic for repeated tasks and ignores scheduling frequency', () => {
    expect(gradeTask('Read for 20 minutes', 20)).toEqual(gradeTask('Read for 20 minutes', 20));
    // No schedule is accepted by the grader, so recurrence cannot change the result.
    expect(gradeTask('Read for 20 minutes', 20).basePoints).toBe(gradeTask('Read for 20 minutes', 20).basePoints);
  });

  it('uses duration only as a small supporting factor for a recognized activity', () => {
    const short = gradeTask('Read for 20 minutes');
    const long = gradeTask('Read for 20 minutes', 1440);
    expect(long.score - short.score).toBeLessThanOrEqual(0.15);
    expect(long.grade).toBe('D');
  });
});
