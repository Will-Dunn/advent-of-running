import { useCallback, useEffect, useMemo, useState } from 'react';
import { AppState } from 'react-native';
import { askHealth, getRuns, hasAnyRuns, Run, totalsByDay, Unit } from '../lib/health';
import { Challenge, challengeRange } from '../lib/dates';

export function useRunTotals(challenge: Challenge, unit: Unit) {
  const [runs, setRuns] = useState<Run[]>([]);
  const [noRunsEver, setNoRunsEver] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const { start, end } = challengeRange(challenge);
      const found = await getRuns(start, end, unit);
      setRuns(found);
      setNoRunsEver(found.length === 0 && !(await hasAnyRuns()));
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

  const totals = useMemo(() => totalsByDay(runs), [runs]);

  return { runs, totals, noRunsEver, loading, error, refresh };
}
