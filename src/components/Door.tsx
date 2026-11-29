import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DoorState } from '../lib/dayState';
import { formatDistance as fmt } from '../lib/format';
import { Unit } from '../lib/health';

type Props = {
  day: number;
  state: DoorState;
  target: number;
  total: number;
  unit: Unit;
  revealed: boolean;
  onReveal: () => void;
  onOpen: () => void;
};

export function Door({ day, state, target, total, unit, revealed, onReveal, onOpen }: Props) {
  if ((state === 'peek' || state === 'today') && !revealed) {
    return (
      <Pressable style={[styles.door, styles.ready]} onPress={onReveal}>
        <Text style={styles.day}>{day}</Text>
        <View style={styles.body}>
          <Text style={styles.icon}>🎁</Text>
          <Text style={styles.sub}>tap to open</Text>
        </View>
      </Pressable>
    );
  }
  const openable = state === 'today' || state === 'complete' || state === 'missed';
  return (
    <Pressable style={[styles.door, styles[state]]} onPress={onOpen} disabled={!openable}>
      <Text style={[styles.day, state === 'locked' && styles.lockedText]}>{day}</Text>
      <View style={styles.body}>{content(state, target, total, unit)}</View>
    </Pressable>
  );
}

function content(state: DoorState, target: number, total: number, unit: Unit) {
  switch (state) {
    case 'locked':
      return <Text style={styles.icon}>🎁</Text>;
    case 'peek':
      return (
        <>
          <Text style={styles.target}>{fmt(target)} {unit}</Text>
          <Text style={styles.sub}>tomorrow</Text>
        </>
      );
    case 'today':
      return (
        <>
          <Text style={styles.target}>{fmt(target)} {unit}</Text>
          <Text style={styles.sub}>{fmt(total)} / {fmt(target)}</Text>
        </>
      );
    case 'complete':
      return (
        <>
          <Text style={styles.icon}>✅</Text>
          <Text style={styles.sub}>{fmt(target)} {unit}</Text>
        </>
      );
    case 'missed':
      return (
        <>
          <Text style={styles.icon}>❌</Text>
          <Text style={styles.sub}>{fmt(total)} / {fmt(target)}</Text>
        </>
      );
  }
}

const styles = StyleSheet.create({
  door: { flex: 1, aspectRatio: 0.85, margin: 4, borderRadius: 12, padding: 6 },
  day: { fontSize: 14, fontWeight: '700', color: '#fff' },
  body: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 26 },
  target: { fontSize: 16, fontWeight: '700', color: '#fff' },
  sub: { fontSize: 11, color: '#fff', marginTop: 2 },
  lockedText: { color: '#9aa' },
  locked: { backgroundColor: '#1f3a33' },
  peek: { backgroundColor: '#2f6b57', borderWidth: 2, borderColor: '#f2c14e', borderStyle: 'dashed' },
  ready: { backgroundColor: '#1f3a33', borderWidth: 2, borderColor: '#f2c14e' },
  today: { backgroundColor: '#c0392b', borderWidth: 3, borderColor: '#f2c14e' },
  complete: { backgroundColor: '#2e8b57' },
  missed: { backgroundColor: '#6b6b6b' },
});
