export const CHALLENGE_DAYS = 24;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type Challenge = { year: number; month: number };

export function currentChallenge(now: Date = new Date()): Challenge {
  return { year: now.getFullYear(), month: 11 };
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

export function dateForDay(c: Challenge, day: number): Date {
  return new Date(c.year, c.month, day);
}

export function challengeRange(c: Challenge): { start: Date; end: Date } {
  return { start: dateForDay(c, 1), end: dateForDay(c, CHALLENGE_DAYS + 1) };
}

export function todayNumber(c: Challenge, now: Date = new Date()): number {
  const diff = startOfDay(now).getTime() - dateForDay(c, 1).getTime();
  return Math.round(diff / MS_PER_DAY) + 1;
}

export function daysUntilStart(c: Challenge, now: Date = new Date()): number {
  return Math.max(0, 1 - todayNumber(c, now));
}
