import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { askHealth, getRunTotalsByDay, Unit } from '../lib/health';
import { Challenge, challengeRange } from '../lib/dates';

/** Per-day running totals for the challenge month, refreshed on foreground. */
export function useRunTotals(challenge: Challenge, unit: Unit) {
  const [totals, setTotals] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { start, end } = challengeRange(challenge);
      setTotals(await getRunTotalsByDay(start, end, unit));
      setError(null);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }, [challenge.year, challenge.month, unit]);

  useEffect(() => {
    askHealth().then(refresh).catch(e => setError(String(e)));
    const sub = AppState.addEventListener('change', s => {
      if (s === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  return { totals, loading, error, refresh };
}
