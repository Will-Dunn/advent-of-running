import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { dotsAlong, segmentsOf, trailPoints } from '../lib/pathLayout';

const TRAIL_WIDTH = 40;

export function Trail({ width }: { width: number }) {
  const { segments, dots } = useMemo(() => {
    const points = trailPoints(width);
    return { segments: segmentsOf(points, TRAIL_WIDTH), dots: dotsAlong(points, 13) };
  }, [width]);

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {segments.map((s, i) => (
        <View
          key={`s${i}`}
          style={[
            styles.segment,
            { left: s.left - TRAIL_WIDTH / 2, top: s.top, width: s.length + TRAIL_WIDTH, transform: [{ rotate: `${s.angle}deg` }] },
          ]}
        />
      ))}
      {dots.map((d, i) => (
        <View key={`d${i}`} style={[styles.dot, { left: d.x - 2, top: d.y - 2 }]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  segment: { position: 'absolute', height: TRAIL_WIDTH, borderRadius: TRAIL_WIDTH / 2, backgroundColor: 'rgba(233,240,251,0.10)' },
  dot: { position: 'absolute', width: 4, height: 4, borderRadius: 2, backgroundColor: 'rgba(233,240,251,0.55)' },
});
