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

export function askHealth(): Promise<boolean> {
  return requestAuthorization({ toRead: [WorkoutTypeIdentifier] });
}

export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function toUnit(q: { quantity: number; unit: string } | undefined, unit: Unit): number {
  if (!q) return 0;
  const meters = q.quantity * (METERS_PER[q.unit] ?? 1);
  return meters / METERS_PER[unit];
}

export async function getRunTotalsByDay(
  start: Date,
  end: Date,
  unit: Unit,
): Promise<Record<string, number>> {
  const workouts = await queryWorkoutSamples({
    limit: 0,
    filter: {
      workoutActivityType: WorkoutActivityType.running,
      date: { startDate: start, endDate: end },
    },
  });

  const totals: Record<string, number> = {};
  for (const w of workouts) {
    const key = dateKey(new Date(w.startDate));
    totals[key] = (totals[key] ?? 0) + toUnit(w.totalDistance, unit);
  }
  return totals;
}

export async function runDistanceToday(unit: Unit): Promise<number> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const totals = await getRunTotalsByDay(start, end, unit);
  return totals[dateKey(start)] ?? 0;
}
