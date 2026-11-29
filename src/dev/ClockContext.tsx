import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from 'react';
import { Clock, ClockOverride, NO_OVERRIDE, resolveClock } from '../lib/clock';

type Value = Clock & {
  override: ClockOverride;
  setOverride: (o: ClockOverride) => void;
};

const ClockContext = createContext<Value | null>(null);

export function ClockProvider({ children }: { children: ReactNode }) {
  const [override, setOverride] = useState<ClockOverride>(NO_OVERRIDE);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);

  const active = __DEV__ ? override : NO_OVERRIDE;
  const value = useMemo(
    () => ({ ...resolveClock(active, now), override: active, setOverride }),
    [active.month, active.today, active.evening, now],
  );
  return <ClockContext.Provider value={value}>{children}</ClockContext.Provider>;
}

export function useClock(): Value {
  const v = useContext(ClockContext);
  if (!v) throw new Error('useClock must be used inside ClockProvider');
  return v;
}
