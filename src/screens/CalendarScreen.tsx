import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Door } from '../components/Door';
import { useRunTotals } from '../hooks/useRunTotals';
import { CHALLENGE_DAYS, currentChallenge, dateForDay, daysUntilStart, todayNumber } from '../lib/dates';
import { dayState } from '../lib/dayState';
import { dateKey, Unit } from '../lib/health';
import { Order, targetsFor } from '../lib/targets';

// TODO(004): replace with saved settings from setup.
const UNIT: Unit = 'km';
const ORDER: Order = 'progressive';
const COLUMNS = 4;

export function CalendarScreen() {
  const challenge = currentChallenge();
  const today = todayNumber(challenge);
  const targets = targetsFor(ORDER);
  const { totals, loading, error, refresh } = useRunTotals(challenge, UNIT);

  const days = Array.from({ length: CHALLENGE_DAYS }, (_, i) => i + 1);
  const rows = Array.from({ length: CHALLENGE_DAYS / COLUMNS }, (_, r) =>
    days.slice(r * COLUMNS, r * COLUMNS + COLUMNS),
  );
  const countdown = daysUntilStart(challenge);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor="#fff" />}
    >
      <Text style={styles.title}>Advent of Running</Text>
      {countdown > 0 && (
        <Text style={styles.subtitle}>
          Starts in {countdown} {countdown === 1 ? 'day' : 'days'}
        </Text>
      )}
      {error && <Text style={styles.error}>{error}</Text>}

      {rows.map((row, r) => (
        <View key={r} style={styles.row}>
          {row.map(day => {
            const target = targets[day - 1];
            const total = totals[dateKey(dateForDay(challenge, day))] ?? 0;
            return (
              <Door
                key={day}
                day={day}
                state={dayState(day, today, total, target)}
                target={target}
                total={total}
                unit={UNIT}
              />
            );
          })}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0f2620' },
  content: { padding: 12, paddingTop: 72, paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: '#fff', textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#f2c14e', textAlign: 'center', marginTop: 4 },
  error: { color: '#ff8a80', textAlign: 'center', marginTop: 8 },
  row: { flexDirection: 'row', marginTop: 4 },
});
