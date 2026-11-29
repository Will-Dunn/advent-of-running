import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatDistance, formatTime } from '../lib/format';
import type { Run, Unit } from '../lib/health';

type Props = {
  day: number | null;
  date: Date | null;
  target: number;
  runs: Run[];
  unit: Unit;
  onClose: () => void;
};

export function DayDetail({ day, date, target, runs, unit, onClose }: Props) {
  const total = runs.reduce((s, r) => s + r.distance, 0);
  return (
    <Modal visible={day !== null} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose} />
      <View style={styles.sheet}>
        <Text style={styles.title}>Day {day}</Text>
        {date && (
          <Text style={styles.date}>
            {date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
          </Text>
        )}
        <Text style={styles.progress}>
          {formatDistance(total)} / {formatDistance(target)} {unit}
        </Text>

        {runs.length === 0 ? (
          <Text style={styles.empty}>No runs this day.</Text>
        ) : (
          runs.map((r, i) => (
            <View key={i} style={styles.run}>
              <Text style={styles.runText}>{formatTime(r.start)}</Text>
              <Text style={styles.runText}>
                {formatDistance(r.distance)} {unit}
              </Text>
            </View>
          ))
        )}

        <Pressable style={styles.close} onPress={onClose}>
          <Text style={styles.closeText}>Close</Text>
        </Pressable>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { backgroundColor: '#163029', padding: 24, paddingBottom: 40, borderTopLeftRadius: 20, borderTopRightRadius: 20 },
  title: { color: '#fff', fontSize: 24, fontWeight: '800' },
  date: { color: '#9cb', marginTop: 2 },
  progress: { color: '#f2c14e', fontSize: 20, fontWeight: '700', marginVertical: 16 },
  empty: { color: '#9cb' },
  run: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#2f4a43' },
  runText: { color: '#fff', fontSize: 16 },
  close: { marginTop: 20, backgroundColor: '#2f6b57', paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  closeText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
