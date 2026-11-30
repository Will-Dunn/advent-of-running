jest.mock('react-native-health-connect', () => ({
  getSdkStatus: jest.fn(),
  initialize: jest.fn(),
  getGrantedPermissions: jest.fn(),
  requestPermission: jest.fn(),
  readRecords: jest.fn(),
  aggregateRecord: jest.fn(),
  openHealthConnectSettings: jest.fn(),
  ExerciseType: { RUNNING: 56, RUNNING_TREADMILL: 57, WALKING: 79 },
  SdkAvailabilityStatus: { SDK_UNAVAILABLE: 1, SDK_AVAILABLE: 3 },
}));

type Source = typeof import('../healthSource.android');

function setup() {
  let src!: Source;
  let hc!: Record<string, jest.Mock>;
  jest.isolateModules(() => {
    hc = require('react-native-health-connect');
    src = require('../healthSource.android');
  });
  hc.getSdkStatus.mockResolvedValue(3);
  hc.initialize.mockResolvedValue(true);
  return { src, hc };
}

const session = (startTime: string, exerciseType: number, endTime = startTime) => ({
  startTime,
  endTime,
  exerciseType,
});
const READ = [
  { accessType: 'read', recordType: 'ExerciseSession' },
  { accessType: 'read', recordType: 'Distance' },
];
const DEC_START = new Date('2026-12-01');
const DEC_END = new Date('2026-12-25');

describe('Health Connect: askHealth', () => {
  it('does not prompt when both permissions are already granted', async () => {
    const { src, hc } = setup();
    hc.getGrantedPermissions.mockResolvedValue(READ);
    await expect(src.askHealth()).resolves.toBe(true);
    expect(hc.requestPermission).not.toHaveBeenCalled();
  });

  it('prompts for exercise and distance when missing', async () => {
    const { src, hc } = setup();
    hc.getGrantedPermissions.mockResolvedValue([]);
    hc.requestPermission.mockResolvedValue(READ.slice(0, 1));
    await expect(src.askHealth()).resolves.toBe(false);
    expect(hc.requestPermission).toHaveBeenCalledWith(READ);
  });

  it('fails clearly when Health Connect is not installed', async () => {
    const { src, hc } = setup();
    hc.getSdkStatus.mockResolvedValue(1);
    await expect(src.askHealth()).rejects.toThrow('Health Connect unavailable');
  });

  it('tries again after a failed start', async () => {
    const { src, hc } = setup();
    hc.getSdkStatus.mockResolvedValueOnce(1);
    await expect(src.askHealth()).rejects.toThrow();
    hc.getGrantedPermissions.mockResolvedValue(READ);
    await expect(src.askHealth()).resolves.toBe(true);
  });
});

describe('Health Connect: getRuns', () => {
  it('keeps running and treadmill sessions, drops other exercise', async () => {
    const { src, hc } = setup();
    hc.readRecords.mockResolvedValue({
      records: [
        session('2026-12-03T14:00:00Z', 56, '2026-12-03T14:30:00Z'),
        session('2026-12-03T23:00:00Z', 79),
        session('2026-12-04T13:00:00Z', 57, '2026-12-04T13:20:00Z'),
      ],
    });
    hc.aggregateRecord
      .mockResolvedValueOnce({ DISTANCE: { inMeters: 5000 } })
      .mockResolvedValueOnce({ DISTANCE: { inMeters: 3000 } });

    const runs = await src.getRuns(DEC_START, DEC_END, 'km');
    expect(runs.map(r => r.distance)).toEqual([5, 3]);
    expect(hc.aggregateRecord).toHaveBeenCalledWith({
      recordType: 'Distance',
      timeRangeFilter: {
        operator: 'between',
        startTime: '2026-12-03T14:00:00Z',
        endTime: '2026-12-03T14:30:00Z',
      },
    });
  });

  it('converts to miles and treats missing distance as 0', async () => {
    const { src, hc } = setup();
    hc.readRecords.mockResolvedValue({
      records: [session('2026-12-03T14:00:00Z', 56), session('2026-12-04T14:00:00Z', 56)],
    });
    hc.aggregateRecord
      .mockResolvedValueOnce({ DISTANCE: { inMeters: 1609.344 } })
      .mockResolvedValueOnce({});
    const runs = await src.getRuns(DEC_START, DEC_END, 'mi');
    expect(runs.map(r => r.distance)).toEqual([1, 0]);
  });

  it('reads every page of results', async () => {
    const { src, hc } = setup();
    hc.readRecords
      .mockResolvedValueOnce({ records: [session('2026-12-02T14:00:00Z', 56)], pageToken: 'next' })
      .mockResolvedValueOnce({ records: [session('2026-12-03T14:00:00Z', 56)], pageToken: '' });
    hc.aggregateRecord.mockResolvedValue({ DISTANCE: { inMeters: 1000 } });
    const runs = await src.getRuns(DEC_START, DEC_END, 'km');
    expect(runs).toHaveLength(2);
    expect(hc.readRecords).toHaveBeenLastCalledWith(
      'ExerciseSession',
      expect.objectContaining({ pageToken: 'next' }),
    );
  });

  it('counts walking sessions only when walks are included', async () => {
    const { src, hc } = setup();
    hc.readRecords.mockResolvedValue({
      records: [session('2026-12-03T14:00:00Z', 56), session('2026-12-03T18:00:00Z', 79)],
    });
    hc.aggregateRecord.mockResolvedValue({ DISTANCE: { inMeters: 2000 } });
    expect(await src.getRuns(DEC_START, DEC_END, 'km')).toHaveLength(1);
    expect(await src.getRuns(DEC_START, DEC_END, 'km', { includeWalks: true })).toHaveLength(2);
  });
});

describe('Health Connect: hasAnyRuns', () => {
  it('ignores walks unless they are included', async () => {
    const { src, hc } = setup();
    hc.readRecords.mockResolvedValue({ records: [session('2026-11-01T10:00:00Z', 79)] });
    await expect(src.hasAnyRuns()).resolves.toBe(false);
    await expect(src.hasAnyRuns({ includeWalks: true })).resolves.toBe(true);
  });
});
