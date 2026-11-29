import { REVEAL_HOUR } from './clock';
import { Challenge } from './dates';
import { formatDistance } from './format';
import type { Unit } from './health';

export type Reminder = { date: Date; title: string; body: string };

export function buildReminders(
  challenge: Challenge,
  targets: number[],
  unit: Unit,
  now: Date,
): Reminder[] {
  return targets
    .map((target, i) => {
      const day = i + 1;
      return {
        date: new Date(challenge.year, challenge.month, day - 1, REVEAL_HOUR),
        title: 'Advent of Running',
        body: `Tomorrow: Day ${day} — ${formatDistance(target)} ${unit}`,
      };
    })
    .filter(r => r.date.getTime() > now.getTime());
}
