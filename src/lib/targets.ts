import { CHALLENGE_DAYS } from './dates';

export type Order = 'progressive' | 'random';

/** targets[i] is the distance for day i + 1. Random order arrives in issue 005. */
export function targetsFor(order: Order): number[] {
  if (order === 'random') {
    throw new Error('Random order not implemented yet (issue 005)');
  }
  return Array.from({ length: CHALLENGE_DAYS }, (_, i) => i + 1);
}
