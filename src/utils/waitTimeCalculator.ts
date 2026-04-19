/**
 * Calculates estimated wait time in minutes based on queue length and processing rate.
 * @param queueLength Number of people in line
 * @param processingRate People processed per minute
 * @returns Estimated wait time in minutes
 */
export const calculateWaitTime = (queueLength: number, processingRate: number): number => {
  if (queueLength < 0 || processingRate <= 0) return 0;
  return Math.ceil(queueLength / processingRate);
};
