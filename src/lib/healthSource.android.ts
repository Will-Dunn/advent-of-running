import {
  aggregateRecord,
  ExerciseType,
  getGrantedPermissions,
  getSdkStatus,
  initialize,
  openHealthConnectSettings,
  readRecords,
  requestPermission,
  SdkAvailabilityStatus,
  type Permission,
  type ReadRecordsOptions,
} from 'react-native-health-connect';
import { ActivityOptions, metersTo, Run, RUNS_ONLY, Unit } from './runs';

export const HEALTH_APP_NAME = 'Health Connect';
export const HEALTH_ACCESS_HELP =
  'In Samsung Health: Settings → Health Connect → Allow all. Then in Health Connect: App permissions → advent-of-running → allow Exercise and Distance.';

const RUN_TYPES = [ExerciseType.RUNNING, ExerciseType.RUNNING_TREADMILL];
const WALK_TYPES = [ExerciseType.WALKING];

const countedTypes = ({ includeWalks }: ActivityOptions) =>
  new Set<number>(includeWalks ? [...RUN_TYPES, ...WALK_TYPES] : RUN_TYPES);

const PERMISSIONS: Permission[] = [
  { accessType: 'read', recordType: 'ExerciseSession' },
  { accessType: 'read', recordType: 'Distance' },
];

let ready: Promise<void> | null = null;

function ensureReady(): Promise<void> {
  if (!ready) {
    ready = (async () => {
      const status = await getSdkStatus();
      if (status !== SdkAvailabilityStatus.SDK_AVAILABLE) {
        throw new Error(`Health Connect unavailable (status ${status})`);
      }
      if (!(await initialize())) throw new Error('Health Connect failed to initialize');
    })();
    ready.catch(() => {
      ready = null;
    });
  }
  return ready;
}

const hasAll = (granted: { accessType: string; recordType?: string }[]) =>
  PERMISSIONS.every(p =>
    granted.some(g => g.accessType === p.accessType && g.recordType === p.recordType),
  );

export async function askHealth(): Promise<boolean> {
  await ensureReady();
  if (hasAll(await getGrantedPermissions())) return true;
  return hasAll(await requestPermission(PERMISSIONS));
}

async function readSessions(
  timeRangeFilter: ReadRecordsOptions['timeRangeFilter'],
  options: ActivityOptions,
) {
  const types = countedTypes(options);
  const sessions = [];
  let pageToken: string | undefined;
  do {
    const page = await readRecords('ExerciseSession', { timeRangeFilter, pageToken });
    sessions.push(...page.records);
    pageToken = page.pageToken || undefined;
  } while (pageToken);
  return sessions.filter(s => types.has(s.exerciseType));
}

export async function getRuns(
  start: Date,
  end: Date,
  unit: Unit,
  options: ActivityOptions = RUNS_ONLY,
): Promise<Run[]> {
  await ensureReady();
  const sessions = await readSessions(
    { operator: 'between', startTime: start.toISOString(), endTime: end.toISOString() },
    options,
  );
  const runs = await Promise.all(
    sessions.map(async s => {
      const distance = await aggregateRecord({
        recordType: 'Distance',
        timeRangeFilter: { operator: 'between', startTime: s.startTime, endTime: s.endTime },
      });
      return { start: new Date(s.startTime), distance: metersTo(distance.DISTANCE?.inMeters ?? 0, unit) };
    }),
  );
  return runs.sort((a, b) => a.start.getTime() - b.start.getTime());
}

export async function hasAnyRuns(options: ActivityOptions = RUNS_ONLY): Promise<boolean> {
  await ensureReady();
  const yearAgo = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000);
  const sessions = await readSessions({ operator: 'after', startTime: yearAgo.toISOString() }, options);
  return sessions.length > 0;
}

export function openHealthSettings(): void {
  openHealthConnectSettings();
}
