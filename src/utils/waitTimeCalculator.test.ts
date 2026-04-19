import { describe, it, expect } from 'vitest';
import { calculateWaitTime } from './waitTimeCalculator';

describe('waitTimeCalculator', () => {
  it('should calculate correct wait time', () => {
    expect(calculateWaitTime(10, 2)).toBe(5);
    expect(calculateWaitTime(15, 2)).toBe(8); // Math.ceil(7.5)
  });

  it('should return 0 for negative queue length', () => {
    expect(calculateWaitTime(-5, 2)).toBe(0);
  });

  it('should return 0 for 0 or negative processing rate', () => {
    expect(calculateWaitTime(10, 0)).toBe(0);
    expect(calculateWaitTime(10, -2)).toBe(0);
  });

  it('should return 0 when queue is empty', () => {
    expect(calculateWaitTime(0, 5)).toBe(0);
  });
});
