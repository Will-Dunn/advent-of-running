export type DoorState = 'locked' | 'peek' | 'today' | 'complete' | 'missed';

export const round2 = (n: number) => Math.round(n * 100) / 100;

export function dayState(
  day: number,
  today: number,
  total: number,
  target: number,
  evening = false,
): DoorState {
  if (day > today + 1) return 'locked';
  if (day === today + 1) return evening ? 'peek' : 'locked';
  const done = round2(total) >= target;
  if (done) return 'complete';
  return day === today ? 'today' : 'missed';
}
