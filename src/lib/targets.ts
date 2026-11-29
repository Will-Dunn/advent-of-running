import { CHALLENGE_DAYS } from './dates';

export type Order = 'progressive' | 'random';

export function targetsFor(order: Order): number[] {
  if (order === 'random') {
    throw new Error('Random order not implemented yet (issue 005)');
  }
  return Array.from({ length: CHALLENGE_DAYS }, (_, i) => i + 1);
}
