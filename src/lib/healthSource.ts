import { Linking } from 'react-native';
import {
  requestAuthorization,
  queryWorkoutSamples,
  WorkoutActivityType,
  WorkoutTypeIdentifier,
} from '@kingstinct/react-native-healthkit';
import { ActivityOptions, Run, RUNS_ONLY, toUnit, Unit } from './runs';

export const HEALTH_APP_NAME = 'Apple Health';
export const HEALTH_ACCESS_HELP =
  'In the Health app: your profile → Apps → advent-of-running → turn on Workouts.';

export function askHealth(): Promise<boolean> {
  return requestAuthorization({ toRead: [WorkoutTypeIdentifier] });
}

const activityFilter = ({ includeWalks }: ActivityOptions) =>
  includeWalks
    ? {
        OR: [
          { workoutActivityType: WorkoutActivityType.running },
          { workoutActivityType: WorkoutActivityType.walking },
        ],
      }
    : { workoutActivityType: WorkoutActivityType.running };

export async function getRuns(
  start: Date,
  end: Date,
  unit: Unit,
  options: ActivityOptions = RUNS_ONLY,
): Promise<Run[]> {
  const workouts = await queryWorkoutSamples({
    limit: 0,
    filter: { ...activityFilter(options), date: { startDate: start, endDate: end } },
  });
  return workouts
    .map(w => ({ start: new Date(w.startDate), distance: toUnit(w.totalDistance, unit) }))
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

export async function hasAnyRuns(options: ActivityOptions = RUNS_ONLY): Promise<boolean> {
  const workouts = await queryWorkoutSamples({ limit: 1, filter: activityFilter(options) });
  return workouts.length > 0;
}

export function openHealthSettings(): void {
  Linking.openURL('x-apple-health://').catch(() => {});
}
