import { getRuns } from './healthSource';
import { ActivityOptions, RUNS_ONLY, totalsByDay, Unit } from './runs';

export * from './runs';
export {
  askHealth,
  getRuns,
  hasAnyRuns,
  openHealthSettings,
  HEALTH_APP_NAME,
  HEALTH_ACCESS_HELP,
} from './healthSource';

export async function getRunTotalsByDay(
  start: Date,
  end: Date,
  unit: Unit,
  options: ActivityOptions = RUNS_ONLY,
): Promise<Record<string, number>> {
  return totalsByDay(await getRuns(start, end, unit, options));
}
