import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ClockProvider, useClock } from './src/dev/ClockContext';
import { useSettings } from './src/hooks/useSettings';
import { askHealth } from './src/lib/health';
import { isLocked, Settings } from './src/lib/settings';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { SetupScreen } from './src/screens/SetupScreen';

export default function App() {
  return (
    <ClockProvider>
      <Root />
      <StatusBar style="light" />
    </ClockProvider>
  );
}

function Root() {
  const { settings, loaded, save } = useSettings();
  const { today } = useClock();
  const [editing, setEditing] = useState(false);

  if (!loaded) return null;

  if (!settings || editing) {
    const onSave = async (s: Settings) => {
      await save(s);
      setEditing(false);
      askHealth().catch(() => {});
    };
    return (
      <SetupScreen
        initial={settings}
        locked={!!settings && isLocked(today)}
        onSave={onSave}
        onClose={settings ? () => setEditing(false) : undefined}
      />
    );
  }

  return <CalendarScreen settings={settings} onOpenSettings={() => setEditing(true)} />;
}
