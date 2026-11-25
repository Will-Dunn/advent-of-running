export const CHALLENGE_DAYS = 24;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

/** Which month the challenge runs in. December normally; issue 003 adds a dev override. */
export type Challenge = { year: number; month: number /* 0-based, 11 = Dec */ };

export function currentChallenge(now: Date = new Date()): Challenge {
  return { year: now.getFullYear(), month: 11 };
}

export function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

/** Local midnight of day N (1–24). */
export function dateForDay(c: Challenge, day: number): Date {
  return new Date(c.year, c.month, day);
}

/** [start, end) covering day 1 00:00 to day 25 00:00, local time. */
export function challengeRange(c: Challenge): { start: Date; end: Date } {
  return { start: dateForDay(c, 1), end: dateForDay(c, CHALLENGE_DAYS + 1) };
}

/**
 * Today's day number relative to the challenge.
 * 1–24 during it; 0 the day before; negative earlier; >24 after.
 * Math.round absorbs 23/25-hour days around DST changes.
 */
export function todayNumber(c: Challenge, now: Date = new Date()): number {
  const diff = startOfDay(now).getTime() - dateForDay(c, 1).getTime();
  return Math.round(diff / MS_PER_DAY) + 1;
}

/** Whole days until day 1 starts (0 once it has started). */
export function daysUntilStart(c: Challenge, now: Date = new Date()): number {
  return Math.max(0, 1 - todayNumber(c, now));
}
