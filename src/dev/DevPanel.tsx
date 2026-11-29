import { Pressable, StyleSheet, Text, View } from 'react-native';
import { currentChallenge } from '../lib/dates';
import { scheduleTestNotification } from '../lib/notifications';
import { buildReminders } from '../lib/reminders';
import type { Settings } from '../lib/settings';
import { targetsFor } from '../lib/targets';
import { useClock } from './ClockContext';

const MONTHS = [null, 10, 9] as const;
const NAMES: Record<number, string> = { 9: 'Oct', 10: 'Nov', 11: 'Dec' };

export function DevPanel({ settings }: { settings: Settings }) {
  const { override, setOverride, challenge, today, evening } = useClock();
  if (!__DEV__) return null;

  const nextMonth = () => {
    const i = MONTHS.indexOf(override.month as (typeof MONTHS)[number]);
    setOverride({ ...override, month: MONTHS[(i + 1) % MONTHS.length] });
  };
  const shift = (n: number) => setOverride({ ...override, today: today + n });
  const nextEvening = () =>
    setOverride({ ...override, evening: override.evening === null ? true : override.evening ? false : null });
  const reset = () => setOverride({ month: null, today: null, evening: null });
  const testNotification = () => {
    const targets = targetsFor(settings.order, settings.seed, settings.max);
    const first = buildReminders(currentChallenge(), targets, settings.unit, new Date(0))[0];
    scheduleTestNotification(first.body).catch(() => {});
  };

  return (
    <View style={styles.panel}>
      <Text style={styles.title}>DEV · {NAMES[challenge.month]} {challenge.year} · today = day {today} · {evening ? 'after' : 'before'} 8pm</Text>
      <View style={styles.row}>
        <Btn label={`Month: ${override.month === null ? 'real' : NAMES[override.month]}`} onPress={nextMonth} />
        <Btn label="−1 day" onPress={() => shift(-1)} />
        <Btn label="+1 day" onPress={() => shift(1)} />
        <Btn label={`8pm: ${override.evening === null ? 'real' : override.evening ? 'after' : 'before'}`} onPress={nextEvening} />
        <Btn label="Reset" onPress={reset} />
        <Btn label="Test notification (10s)" onPress={testNotification} />
      </View>
    </View>
  );
}

function Btn({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable style={styles.btn} onPress={onPress}>
      <Text style={styles.btnText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  panel: { marginTop: 24, padding: 10, borderRadius: 10, borderWidth: 1, borderColor: '#f2c14e' },
  title: { color: '#f2c14e', fontSize: 12, fontWeight: '700', marginBottom: 8 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  btn: { backgroundColor: '#2f6b57', paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8 },
  btnText: { color: '#fff', fontSize: 12 },
});
