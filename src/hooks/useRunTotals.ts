import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';
import {
  ActivityOptions,
  askHealth,
  getRuns,
  hasAnyRuns,
  HEALTH_APP_NAME,
  Run,
  totalsByDay,
  Unit,
} from '../lib/health';
import { Challenge, challengeRange } from '../lib/dates';

export const HEALTH_ERROR = `Couldn't read ${HEALTH_APP_NAME}. Pull down to try again.`;

export function useRunTotals(challenge: Challenge, unit: Unit, options: ActivityOptions) {
  const [runs, setRuns] = useState<Run[]>([]);
  const [noRunsEver, setNoRunsEver] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef(0);

  const refresh = useCallback(async () => {
    const id = ++latestRequest.current;
    const isLatest = () => id === latestRequest.current;
    setLoading(true);
    try {
      const { start, end } = challengeRange(challenge);
      const found = await getRuns(start, end, unit, options);
      const none = found.length === 0 && !(await hasAnyRuns(options));
      if (!isLatest()) return;
      setRuns(found);
      setNoRunsEver(none);
      setError(null);
    } catch (e) {
      if (!isLatest()) return;
      console.warn('Health refresh failed', e);
      setError(HEALTH_ERROR);
    } finally {
      if (isLatest()) setLoading(false);
    }
  }, [challenge.year, challenge.month, unit, options.includeWalks]);

  useEffect(() => {
    askHealth()
      .then(refresh)
      .catch(e => {
        console.warn('Health permission request failed', e);
        setError(HEALTH_ERROR);
        setLoading(false);
      });
    const sub = AppState.addEventListener('change', s => {
      if (s === 'active') refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const totals = useMemo(() => totalsByDay(runs), [runs]);

  return { runs, totals, noRunsEver, loading, error, refresh };
}
