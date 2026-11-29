import { useState } from 'react';
import { Linking, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { DayDetail } from '../components/DayDetail';
import { Door } from '../components/Door';
import { useRevealed } from '../hooks/useRevealed';
import { useRunTotals } from '../hooks/useRunTotals';
import { DevPanel } from '../dev/DevPanel';
import { useClock } from '../dev/ClockContext';
import { CHALLENGE_DAYS, dateForDay } from '../lib/dates';
import { dayState } from '../lib/dayState';
import { formatDistance } from '../lib/format';
import { dateKey } from '../lib/health';
import type { Settings } from '../lib/settings';
import { summarize } from '../lib/summary';
import { targetsFor } from '../lib/targets';

const COLUMNS = 4;

type Props = { settings: Settings; onOpenSettings: () => void };

export function CalendarScreen({ settings, onOpenSettings }: Props) {
  const { challenge, today, evening } = useClock();
  const targets = targetsFor(settings.order, settings.seed, settings.max);
  const { runs, totals, noRunsEver, loading, error, refresh } = useRunTotals(challenge, settings.unit);
  const { revealed, reveal } = useRevealed();
  const [openDay, setOpenDay] = useState<number | null>(null);

  const days = Array.from({ length: CHALLENGE_DAYS }, (_, i) => i + 1);
  const rows = Array.from({ length: CHALLENGE_DAYS / COLUMNS }, (_, r) =>
    days.slice(r * COLUMNS, r * COLUMNS + COLUMNS),
  );
  const countdown = Math.max(0, 1 - today);
  const keyFor = (day: number) => dateKey(dateForDay(challenge, day));
  const summary =
    today > CHALLENGE_DAYS ? summarize(targets, days.map(d => totals[keyFor(d)] ?? 0)) : null;
  const openRuns = openDay === null ? [] : runs.filter(r => dateKey(r.start) === keyFor(openDay));

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor="#fff" />}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Advent of Running</Text>
        <Pressable onPress={onOpenSettings} hitSlop={12}>
          <Text style={styles.gear}>⚙️</Text>
        </Pressable>
      </View>
      {countdown > 0 && (
        <Text style={styles.subtitle}>
          Starts in {countdown} {countdown === 1 ? 'day' : 'days'}
        </Text>
      )}
      {error && <Text style={styles.error}>{error}</Text>}

      {summary && (
        <View style={styles.summary}>
          <Text style={styles.summaryBig}>
            🎉 {summary.completed}/{summary.days} days
          </Text>
          <Text style={styles.summarySmall}>
            {formatDistance(summary.distance)} {settings.unit} run Dec 1–24
          </Text>
        </View>
      )}

      {noRunsEver && !loading && (
        <View style={styles.hint}>
          <Text style={styles.hintText}>
            No runs found in Apple Health. If you track runs, check access in the Health app: your
            profile → Apps → advent-of-running → turn on Workouts.
          </Text>
          <Pressable style={styles.hintBtn} onPress={() => Linking.openURL('x-apple-health://')}>
            <Text style={styles.hintBtnText}>Open Health</Text>
          </Pressable>
        </View>
      )}

      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map(day => {
            const target = targets[day - 1];
            const key = keyFor(day);
            const total = totals[key] ?? 0;
            return (
              <Door
                key={day}
                day={day}
                state={dayState(day, today, total, target, evening)}
                target={target}
                total={total}
                unit={settings.unit}
                revealed={revealed.has(key)}
                onReveal={() => reveal(key)}
                onOpen={() => setOpenDay(day)}
              />
            );
          })}
        </View>
      ))}

      <DevPanel settings={settings} />

      <DayDetail
        day={openDay}
        date={openDay === null ? null : dateForDay(challenge, openDay)}
        target={openDay === null ? 0 : targets[openDay - 1]}
        runs={openRuns}
        unit={settings.unit}
        onClose={() => setOpenDay(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0f2620' },
  content: { padding: 12, paddingTop: 72, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '800', color: '#fff', textAlign: 'center' },
  gear: { fontSize: 22, marginLeft: 12 },
  subtitle: { fontSize: 16, color: '#f2c14e', textAlign: 'center', marginTop: 4 },
  error: { color: '#ff8a80', textAlign: 'center', marginTop: 8 },
  row: { flexDirection: 'row', marginTop: 4 },
  summary: { backgroundColor: '#163029', borderRadius: 14, padding: 16, marginVertical: 12, alignItems: 'center' },
  summaryBig: { color: '#fff', fontSize: 26, fontWeight: '800' },
  summarySmall: { color: '#f2c14e', fontSize: 16, marginTop: 4 },
  hint: { backgroundColor: '#3a2a10', borderRadius: 12, padding: 14, marginVertical: 10 },
  hintText: { color: '#f8e2b0', fontSize: 14 },
  hintBtn: { alignSelf: 'flex-start', marginTop: 10, backgroundColor: '#f2c14e', paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  hintBtnText: { color: '#3a2a10', fontWeight: '700' },
});
