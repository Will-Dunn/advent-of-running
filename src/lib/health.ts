import {
  requestAuthorization,
  queryWorkoutSamples,
  WorkoutActivityType,
  WorkoutTypeIdentifier,
} from '@kingstinct/react-native-healthkit';

export type Unit = 'km' | 'mi';
export type Run = { start: Date; distance: number };

const METERS_PER: Record<string, number> = {
  m: 1,
  km: 1000,
  mi: 1609.344,
  yd: 0.9144,
  ft: 0.3048,
};

export function askHealth(): Promise<boolean> {
  return requestAuthorization({ toRead: [WorkoutTypeIdentifier] });
}

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function toUnit(q: { quantity: number; unit: string } | undefined, unit: Unit): number {
  if (!q) return 0;
  const meters = q.quantity * (METERS_PER[q.unit] ?? 1);
  return meters / METERS_PER[unit];
}

export async function getRuns(start: Date, end: Date, unit: Unit): Promise<Run[]> {
  const workouts = await queryWorkoutSamples({
    limit: 0,
    filter: {
      workoutActivityType: WorkoutActivityType.running,
      date: { startDate: start, endDate: end },
    },
  });
  return workouts
    .map(w => ({ start: new Date(w.startDate), distance: toUnit(w.totalDistance, unit) }))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

export function totalsByDay(runs: Run[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const r of runs) {
    const key = dateKey(r.start);
    totals[key] = (totals[key] ?? 0) + r.distance;
  }
  return totals;
}

export async function getRunTotalsByDay(
  start: Date,
  end: Date,
  unit: Unit,
): Promise<Record<string, number>> {
  return totalsByDay(await getRuns(start, end, unit));
}

export async function hasAnyRuns(): Promise<boolean> {
  const workouts = await queryWorkoutSamples({
    limit: 1,
    filter: { workoutActivityType: WorkoutActivityType.running },
  });
  return workouts.length > 0;
}
