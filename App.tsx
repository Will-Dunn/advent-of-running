import { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ClockProvider, useClock } from './src/dev/ClockContext';
import { useReminders } from './src/hooks/useReminders';
import { useSettings } from './src/hooks/useSettings';
import { askHealth } from './src/lib/health';
import { configureNotifications } from './src/lib/notifications';
import { isLocked, Settings } from './src/lib/settings';
import { CalendarScreen } from './src/screens/CalendarScreen';
import { SetupScreen } from './src/screens/SetupScreen';

configureNotifications();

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
  useReminders(settings);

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
