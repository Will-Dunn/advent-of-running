jest.mock('@kingstinct/react-native-healthkit', () => ({
  requestAuthorization: jest.fn(),
  queryWorkoutSamples: jest.fn(),
  WorkoutActivityType: { running: 37, walking: 52 },
  WorkoutTypeIdentifier: 'HKWorkoutTypeIdentifier',
}));
import * as HK from '@kingstinct/react-native-healthkit';
import { getRunTotalsByDay, getRuns, hasAnyRuns, toUnit } from '../health';

const query = HK.queryWorkoutSamples as jest.Mock;
const w = (start: Date, quantity?: number, unit = 'm') => ({
  startDate: start,
  totalDistance: quantity === undefined ? undefined : { quantity, unit },
});

beforeEach(() => jest.clearAllMocks());

describe('toUnit', () => {
  it('converts between units', () => {
    expect(toUnit({ quantity: 5000, unit: 'm' }, 'km')).toBe(5);
    expect(toUnit({ quantity: 1, unit: 'mi' }, 'km')).toBeCloseTo(1.609, 3);
    expect(toUnit({ quantity: 10, unit: 'km' }, 'mi')).toBeCloseTo(6.214, 3);
    expect(toUnit(undefined, 'km')).toBe(0);
  });
});

describe('getRunTotalsByDay', () => {
  it('asks Health for running workouts only, in the date range', async () => {
    query.mockResolvedValue([]);
    const start = new Date(2026, 11, 1);
    const end = new Date(2026, 11, 25);
    await getRunTotalsByDay(start, end, 'km');
    expect(query).toHaveBeenCalledWith({
      limit: 0,
      filter: { workoutActivityType: 37, date: { startDate: start, endDate: end } },
    });
  });

  it('adds up runs per day, by the day each run started', async () => {
    query.mockResolvedValue([
      w(new Date(2026, 11, 3, 7), 3000),
      w(new Date(2026, 11, 3, 18), 2100),
      w(new Date(2026, 11, 4, 23, 50), 4000),
      w(new Date(2026, 11, 5, 9)),
    ]);
    const totals = await getRunTotalsByDay(new Date(2026, 11, 1), new Date(2026, 11, 25), 'km');
    expect(totals['2026-12-03']).toBeCloseTo(5.1);
    expect(totals['2026-12-04']).toBe(4);
    expect(totals['2026-12-05']).toBe(0);
  });
});

describe('walks setting', () => {
  it('asks Health for running or walking workouts when walks are included', async () => {
    query.mockResolvedValue([]);
    const start = new Date(2026, 11, 1);
    const end = new Date(2026, 11, 25);
    await getRuns(start, end, 'km', { includeWalks: true });
    expect(query).toHaveBeenCalledWith({
      limit: 0,
      filter: {
        OR: [{ workoutActivityType: 37 }, { workoutActivityType: 52 }],
        date: { startDate: start, endDate: end },
      },
    });
  });

  it('checks for any walk too when deciding whether to show the no-runs hint', async () => {
    query.mockResolvedValue([]);
    await hasAnyRuns({ includeWalks: true });
    expect(query).toHaveBeenCalledWith({
      limit: 1,
      filter: { OR: [{ workoutActivityType: 37 }, { workoutActivityType: 52 }] },
    });
  });
});

describe('getRuns', () => {
  it('returns runs oldest first', async () => {
    query.mockResolvedValue([w(new Date(2026, 11, 3, 18), 1000), w(new Date(2026, 11, 3, 7), 2000)]);
    const runs = await getRuns(new Date(2026, 11, 1), new Date(2026, 11, 25), 'km');
    expect(runs.map(r => r.distance)).toEqual([2, 1]);
  });
});

describe('hasAnyRuns', () => {
  it('is false when Health has no running workouts at all', async () => {
    query.mockResolvedValue([]);
    await expect(hasAnyRuns()).resolves.toBe(false);
  });
});
