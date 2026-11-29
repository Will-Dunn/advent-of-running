import { useCallback, useEffect, useState } from 'react';
import { loadRevealed, saveRevealed } from '../lib/revealed';

export function useRevealed() {
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadRevealed().then(keys => setRevealed(new Set(keys)));
  }, []);

  const reveal = useCallback((key: string) => {
    setRevealed(prev => {
      if (prev.has(key)) return prev;
      const next = new Set(prev).add(key);
      saveRevealed([...next]).catch(() => {});
      return next;
    });
  }, []);

  return { revealed, reveal };
}
