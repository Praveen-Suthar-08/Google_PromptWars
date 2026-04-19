import { describe, it, expect } from 'vitest';
import { classifyCrowdDensity } from './crowdDensityClassifier';

describe('crowdDensityClassifier', () => {
  it('should return green for < 50% capacity', () => {
    expect(classifyCrowdDensity(40, 100)).toBe('green');
    expect(classifyCrowdDensity(0, 100)).toBe('green');
  });

  it('should return yellow for 50% to 79% capacity', () => {
    expect(classifyCrowdDensity(50, 100)).toBe('yellow');
    expect(classifyCrowdDensity(79, 100)).toBe('yellow');
  });

  it('should return red for >= 80% capacity', () => {
    expect(classifyCrowdDensity(80, 100)).toBe('red');
    expect(classifyCrowdDensity(100, 100)).toBe('red');
    expect(classifyCrowdDensity(120, 100)).toBe('red'); // Over capacity
  });

  it('should return red if maxCapacity is 0 or negative', () => {
    expect(classifyCrowdDensity(10, 0)).toBe('red');
    expect(classifyCrowdDensity(10, -5)).toBe('red');
  });

  it('should return green if currentOccupancy is negative', () => {
    expect(classifyCrowdDensity(-5, 100)).toBe('green');
  });
});
