import { Challenge, currentChallenge, todayNumber } from './dates';

export const REVEAL_HOUR = 20;

export type ClockOverride = {
  month: number | null;
  today: number | null;
  evening: boolean | null;
};

export const NO_OVERRIDE: ClockOverride = { month: null, today: null, evening: null };

export type Clock = { challenge: Challenge; today: number; evening: boolean };

export function resolveClock(o: ClockOverride, now: Date = new Date()): Clock {
  const challenge =
    o.month === null ? currentChallenge(now) : { year: now.getFullYear(), month: o.month };
  const today = o.today ?? todayNumber(challenge, now);
  const evening = o.evening ?? now.getHours() >= REVEAL_HOUR;
  return { challenge, today, evening };
}
