jest.mock('../../lib/health', () => ({
  ...jest.requireActual('../../lib/health'),
  askHealth: jest.fn(),
  getRuns: jest.fn(),
  hasAnyRuns: jest.fn(),
}));
jest.mock('@kingstinct/react-native-healthkit', () => ({}));
import { act, renderHook, waitFor } from '@testing-library/react-native';
import * as health from '../../lib/health';
import { HEALTH_ERROR, useRunTotals } from '../useRunTotals';

const h = health as jest.Mocked<typeof health>;
const dec = { year: 2026, month: 11 };
const runsOnly = { includeWalks: false };
const run = (day: number, distance: number) => ({ start: new Date(2026, 11, day, 8), distance });

function deferred<T>() {
  let resolve!: (v: T) => void;
  const promise = new Promise<T>(r => (resolve = r));
  return { promise, resolve };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  h.askHealth.mockResolvedValue(true);
  h.hasAnyRuns.mockResolvedValue(true);
});

describe('useRunTotals', () => {
  it('passes the walks setting through to Health', async () => {
    h.getRuns.mockResolvedValue([]);
    const walks = { includeWalks: true };
    const { result } = await renderHook(() => useRunTotals(dec, 'km', walks));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(h.getRuns).toHaveBeenCalledWith(expect.any(Date), expect.any(Date), 'km', walks);
    expect(h.hasAnyRuns).toHaveBeenCalledWith(walks);
  });

  it('loads runs and totals them per day', async () => {
    h.getRuns.mockResolvedValue([run(3, 2), run(3, 1.5)]);
    const { result } = await renderHook(() => useRunTotals(dec, 'km', runsOnly));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.totals['2026-12-03']).toBe(3.5);
    expect(result.current.error).toBeNull();
  });

  it('ignores an older request that finishes after a newer one', async () => {
    const slow = deferred<health.Run[]>();
    h.getRuns.mockReturnValueOnce(slow.promise).mockResolvedValueOnce([run(5, 9)]);

    const { result } = await renderHook(() => useRunTotals(dec, 'km', runsOnly));
    await waitFor(() => expect(h.getRuns).toHaveBeenCalledTimes(1));

    await act(() => result.current.refresh());
    expect(result.current.totals['2026-12-05']).toBe(9);

    await act(async () => slow.resolve([run(1, 1)]));
    expect(result.current.totals['2026-12-05']).toBe(9);
    expect(result.current.totals['2026-12-01']).toBeUndefined();
    expect(result.current.loading).toBe(false);
  });

  it('shows a friendly message instead of the raw error', async () => {
    h.getRuns.mockRejectedValue(new Error('HKErrorDomain Code=5 boom'));
    const { result } = await renderHook(() => useRunTotals(dec, 'km', runsOnly));
    await waitFor(() => expect(result.current.error).toBe(HEALTH_ERROR));
    expect(result.current.loading).toBe(false);
    expect(console.warn).toHaveBeenCalled();
  });

  it('shows the friendly message if the permission request fails', async () => {
    h.askHealth.mockRejectedValue(new Error('not available'));
    const { result } = await renderHook(() => useRunTotals(dec, 'km', runsOnly));
    await waitFor(() => expect(result.current.error).toBe(HEALTH_ERROR));
    expect(result.current.loading).toBe(false);
  });
});
