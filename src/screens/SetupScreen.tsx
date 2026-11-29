import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Unit } from '../lib/health';
import { newSeed, Settings } from '../lib/settings';
import type { Order } from '../lib/targets';

type Props = {
  initial: Settings | null;
  locked: boolean;
  onSave: (s: Settings) => void;
  onClose?: () => void;
};

export function SetupScreen({ initial, locked, onSave, onClose }: Props) {
  const [unit, setUnit] = useState<Unit>(initial?.unit ?? 'km');
  const [order, setOrder] = useState<Order>(initial?.order ?? 'progressive');

  const save = () => onSave({ unit, order, seed: initial?.seed ?? newSeed() });

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>{initial ? 'Settings' : 'Advent of Running'}</Text>
      {!initial && <Text style={styles.intro}>24 days. Run at least that day's distance.</Text>}
      {locked && <Text style={styles.locked}>🔒 Locked — the challenge has started.</Text>}

      <Text style={styles.label}>Units</Text>
      <Choice<Unit>
        value={unit}
        onChange={setUnit}
        disabled={locked}
        options={[{ value: 'km', label: 'Kilometres' }, { value: 'mi', label: 'Miles' }]}
      />

      <Text style={styles.label}>Order</Text>
      <Choice<Order>
        value={order}
        onChange={setOrder}
        disabled={locked}
        options={[
          { value: 'progressive', label: 'Progressive' },
          { value: 'random', label: 'Random (soon)', disabled: true },
        ]}
      />
      <Text style={styles.hint}>
        {order === 'progressive'
          ? 'Day 1 = 1, day 24 = 24.'
          : 'Each distance 1–24 once, in a surprise order.'}
      </Text>

      {!initial && (
        <Text style={styles.warn}>Settings can't be changed once December starts.</Text>
      )}

      {!locked && (
        <Pressable style={styles.primary} onPress={save}>
          <Text style={styles.primaryText}>{initial ? 'Save' : 'Start'}</Text>
        </Pressable>
      )}
      {onClose && (
        <Pressable style={styles.secondary} onPress={onClose}>
          <Text style={styles.secondaryText}>{locked ? 'Back' : 'Cancel'}</Text>
        </Pressable>
      )}
    </View>
  );
}

type Option<T> = { value: T; label: string; disabled?: boolean };

function Choice<T extends string>(p: {
  value: T;
  onChange: (v: T) => void;
  options: Option<T>[];
  disabled?: boolean;
}) {
  return (
    <View style={styles.choice}>
      {p.options.map(o => {
        const selected = o.value === p.value;
        const off = p.disabled || o.disabled;
        return (
          <Pressable
            key={o.value}
            disabled={off}
            onPress={() => p.onChange(o.value)}
            style={[styles.pill, selected && styles.pillOn, off && !selected && styles.pillOff]}
          >
            <Text style={[styles.pillText, selected && styles.pillTextOn]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0f2620', padding: 24, paddingTop: 96 },
  title: { fontSize: 30, fontWeight: '800', color: '#fff' },
  intro: { fontSize: 16, color: '#cfe', marginTop: 8 },
  locked: { fontSize: 15, color: '#f2c14e', marginTop: 12 },
  label: { fontSize: 14, fontWeight: '700', color: '#9cb', marginTop: 28, marginBottom: 8, textTransform: 'uppercase' },
  choice: { flexDirection: 'row', gap: 8 },
  pill: { flex: 1, paddingVertical: 12, borderRadius: 10, backgroundColor: '#1f3a33', alignItems: 'center' },
  pillOn: { backgroundColor: '#c0392b' },
  pillOff: { opacity: 0.4 },
  pillText: { color: '#cfe', fontSize: 15 },
  pillTextOn: { color: '#fff', fontWeight: '700' },
  hint: { color: '#9cb', marginTop: 8 },
  warn: { color: '#f2c14e', marginTop: 32 },
  primary: { marginTop: 24, backgroundColor: '#c0392b', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  primaryText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  secondary: { marginTop: 12, paddingVertical: 12, alignItems: 'center' },
  secondaryText: { color: '#cfe', fontSize: 16 },
});
