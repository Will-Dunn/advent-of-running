export type DoorState = 'locked' | 'peek' | 'today' | 'complete' | 'missed';

/** Round to 0.01 so 4.999 km from GPS counts as 5. */
export const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * @param day   door number, 1–24
 * @param today today's day number (see todayNumber — may be <1 or >24)
 * @param total distance run that day, in the chosen unit
 * @param target distance required that day
 */
export function dayState(day: number, today: number, total: number, target: number): DoorState {
  if (day > today + 1) return 'locked';
  if (day === today + 1) return 'peek';
  const done = round2(total) >= target;
  if (done) return 'complete';
  return day === today ? 'today' : 'missed';
}
