export type DensityLevel = 'green' | 'yellow' | 'red';

/**
 * Classifies crowd density into color zones based on occupancy percentage.
 * @param currentOccupancy Current number of people in the zone
 * @param maxCapacity Maximum capacity of the zone
 * @returns 'green' (low), 'yellow' (medium), or 'red' (high)
 */
export const classifyCrowdDensity = (currentOccupancy: number, maxCapacity: number): DensityLevel => {
  if (maxCapacity <= 0) return 'red';
  if (currentOccupancy < 0) return 'green';
  
  const percentage = currentOccupancy / maxCapacity;
  
  if (percentage < 0.5) return 'green';
  if (percentage < 0.8) return 'yellow';
  return 'red';
};
