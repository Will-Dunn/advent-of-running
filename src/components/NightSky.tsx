import { useMemo } from 'react';
import { View } from 'react-native';
import { scatter } from '../lib/pathLayout';
import { colors } from '../theme';

type Props = { width: number; height: number; count: number; seed: number };

export function NightSky({ width, height, count, seed }: Props) {
  const stars = useMemo(() => scatter(count, width, height, seed), [count, width, height, seed]);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, width, height }}>
      {stars.map((s, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: s.x,
            top: s.y,
            width: s.size,
            height: s.size,
            borderRadius: s.size / 2,
            backgroundColor: colors.starlight,
            opacity: s.opacity,
          }}
        />
      ))}
    </View>
  );
}
