import { useCallback, useEffect, useState } from 'react';
import { loadSettings, saveSettings, Settings } from '../lib/settings';

export function useSettings() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadSettings()
      .then(setSettings)
      .finally(() => setLoaded(true));
  }, []);

  const save = useCallback(async (s: Settings) => {
    await saveSettings(s);
    setSettings(s);
  }, []);

  return { settings, loaded, save };
}
