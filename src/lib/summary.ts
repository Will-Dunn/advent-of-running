import { round2 } from './dayState';

export type Summary = { completed: number; days: number; distance: number };

export function summarize(targets: number[], dayTotals: number[]): Summary {
  let completed = 0;
  let distance = 0;
  targets.forEach((target, i) => {
    const total = dayTotals[i] ?? 0;
    distance += total;
    if (round2(total) >= target) completed++;
  });
  return { completed, days: targets.length, distance: round2(distance) };
}
