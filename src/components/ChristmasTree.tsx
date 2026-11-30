import { StyleSheet, Text, View } from 'react-native';
import { baublePoints } from '../lib/pathLayout';
import { colors } from '../theme';

const BAUBLE_COLORS = [colors.gold, '#e2574c', colors.white];
const TIERS = [
  { top: 150, half: 67, height: 100, color: colors.pine },
  { top: 200, half: 87, height: 120, color: colors.pineDark },
  { top: 265, half: 107, height: 127, color: colors.pineDeep },
];

type Props = { centerX: number; lit: number };

export function ChristmasTree({ centerX, lit }: Props) {
  const baubles = baublePoints(centerX);
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessible accessibilityLabel={`Christmas tree with ${lit} of 24 baubles lit`}>
      <View style={[styles.hill, { left: centerX - 160 }]} />
      {TIERS.map((t, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: centerX - t.half,
            top: t.top,
            width: 0,
            height: 0,
            borderLeftWidth: t.half,
            borderRightWidth: t.half,
            borderBottomWidth: t.height,
            borderLeftColor: 'transparent',
            borderRightColor: 'transparent',
            borderBottomColor: t.color,
          }}
        />
      ))}
      <View style={[styles.trunk, { left: centerX - 14 }]} />
      <Text style={[styles.star, { left: centerX - 30 }]}>★</Text>
      {baubles.map((b, i) => {
        const on = i < lit;
        return (
          <View
            key={i}
            style={[
              styles.bauble,
              { left: b.x - 6.5, top: b.y - 6.5 },
              on
                ? { backgroundColor: BAUBLE_COLORS[i % 3], shadowColor: colors.gold, shadowOpacity: 0.9, shadowRadius: 6, shadowOffset: { width: 0, height: 0 } }
                : { backgroundColor: 'rgba(255,255,255,0.18)' },
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  hill: { position: 'absolute', top: 392, width: 320, height: 70, borderRadius: 160, backgroundColor: colors.snow },
  trunk: { position: 'absolute', top: 390, width: 28, height: 28, borderRadius: 3, backgroundColor: colors.bark },
  star: { position: 'absolute', top: 104, width: 60, textAlign: 'center', fontSize: 52, color: colors.gold, textShadowColor: 'rgba(246,196,83,0.7)', textShadowRadius: 12 },
  bauble: { position: 'absolute', width: 13, height: 13, borderRadius: 6.5 },
});
