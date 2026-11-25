import {
  requestAuthorization,
  queryWorkoutSamples,
  WorkoutActivityType,
  WorkoutTypeIdentifier,
} from '@kingstinct/react-native-healthkit';

export type Unit = 'km' | 'mi';

const METERS_PER: Record<string, number> = {
  m: 1,
  km: 1000,
  mi: 1609.344,
  yd: 0.9144,
  ft: 0.3048,
};

/** Ask for read access to workouts. Call once at startup / setup. */
export function askHealth(): Promise<boolean> {
  return requestAuthorization({ toRead: [WorkoutTypeIdentifier] });
}

/** Local calendar date key, e.g. "2026-12-03". */
export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toUnit(q: { quantity: number; unit: string } | undefined, unit: Unit): number {
  if (!q) return 0; // some treadmill workouts have no distance
  const meters = q.quantity * (METERS_PER[q.unit] ?? 1);
  return meters / METERS_PER[unit];
}

/**
 * Total running distance per local day, for runs that STARTED in [start, end).
 * Includes outdoor and indoor (treadmill) runs from any app synced to Health.
 * Returns e.g. { "2026-12-01": 1.4, "2026-12-03": 3.1 }.
 */
export async function getRunTotalsByDay(
  start: Date,
  end: Date,
  unit: Unit,
): Promise<Record<string, number>> {
  const workouts = await queryWorkoutSamples({
    limit: 0, // all
    filter: {
      workoutActivityType: WorkoutActivityType.running,
      date: { startDate: start, endDate: end },
    },
  });

  const totals: Record<string, number> = {};
  for (const w of workouts) {
    const key = dateKey(new Date(w.startDate)); // counts for the day it started
    totals[key] = (totals[key] ?? 0) + toUnit(w.totalDistance, unit);
  }
  return totals;
}

/** Convenience for the tracer bullet: today's running distance. */
export async function runDistanceToday(unit: Unit): Promise<number> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const totals = await getRunTotalsByDay(start, end, unit);
  return totals[dateKey(start)] ?? 0;
}
