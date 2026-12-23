import { describe, expect, it } from 'vitest';
import { getBrambleMouthState } from './brambleMouthState';

describe('Bramble mouth state', () => {
  it('keeps idle and ended dialogue closed', () => {
    expect(getBrambleMouthState('idle', false)).toBe('neutral');
    expect(getBrambleMouthState('speaking', false)).toBe('neutral');
  });

  it('opens only while the speaking flag is active', () => {
    expect(getBrambleMouthState('speaking', true)).toBe('speaking-open');
    expect(getBrambleMouthState('listening', true)).toBe('speaking-open');
  });

  it('uses reaction expressions before the broad speaking flag', () => {
    expect(getBrambleMouthState('task_completed', true)).toBe('happy');
    expect(getBrambleMouthState('happy', false)).toBe('happy');
    expect(getBrambleMouthState('disappointed', false)).toBe('sad');
  });

  it('keeps the sleeping mouth closed', () => {
    expect(getBrambleMouthState('sleeping', true)).toBe('neutral');
  });
});
