import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Unit } from '../lib/health';
import { newSeed, Settings } from '../lib/settings';
import { DEFAULT_MAX, MIN_MAX, normalizeMax, Order, stepFor } from '../lib/targets';

type Props = {
  initial: Settings | null;
  locked: boolean;
  onSave: (s: Settings) => void;
  onClose?: () => void;
};

export function SetupScreen({ initial, locked, onSave, onClose }: Props) {
  const [unit, setUnit] = useState<Unit>(initial?.unit ?? 'km');
  const [order, setOrder] = useState<Order>(initial?.order ?? 'progressive');
  const [maxText, setMaxText] = useState(String(initial?.max ?? DEFAULT_MAX));

  const max = normalizeMax(Number(maxText.replace(',', '.')));
  const step = max === null ? 1 : stepFor(max);

  const save = () => {
    if (max === null) return;
    onSave({ unit, order, max, seed: initial?.seed ?? newSeed() });
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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
          { value: 'random', label: 'Random' },
        ]}
      />

      <Text style={styles.label}>Longest day</Text>
      <View style={styles.maxRow}>
        <TextInput
          style={[styles.input, max === null && styles.inputBad]}
          value={maxText}
          onChangeText={setMaxText}
          editable={!locked}
          keyboardType="decimal-pad"
          selectTextOnFocus
        />
        <Text style={styles.unit}>{unit}</Text>
      </View>
      <Text style={styles.hint}>
        {max === null
          ? `Enter a distance of at least ${MIN_MAX}.`
          : `Days range from 1 to ${max} ${unit} in ${step === 1 ? '1' : '0.25'} ${unit} steps, ${
              order === 'progressive' ? 'getting longer each day' : 'in a surprise order'
            }.`}
      </Text>

      {!initial && (
        <Text style={styles.warn}>Settings can't be changed once December starts.</Text>
      )}

      {!locked && (
        <Pressable style={[styles.primary, max === null && styles.pillOff]} onPress={save} disabled={max === null}>
          <Text style={styles.primaryText}>{initial ? 'Save' : 'Start'}</Text>
        </Pressable>
      )}
      {onClose && (
        <Pressable style={styles.secondary} onPress={onClose}>
          <Text style={styles.secondaryText}>{locked ? 'Back' : 'Cancel'}</Text>
        </Pressable>
      )}
    </ScrollView>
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
  screen: { flex: 1, backgroundColor: '#0f2620' },
  content: { padding: 24, paddingTop: 96, paddingBottom: 48 },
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
  maxRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  input: { flex: 1, backgroundColor: '#1f3a33', color: '#fff', fontSize: 18, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10 },
  inputBad: { borderWidth: 2, borderColor: '#ff8a80' },
  unit: { color: '#cfe', fontSize: 18 },
  warn: { color: '#f2c14e', marginTop: 32 },
  primary: { marginTop: 24, backgroundColor: '#c0392b', paddingVertical: 14, borderRadius: 12, alignItems: 'center' },
  primaryText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  secondary: { marginTop: 12, paddingVertical: 12, alignItems: 'center' },
  secondaryText: { color: '#cfe', fontSize: 16 },
});
