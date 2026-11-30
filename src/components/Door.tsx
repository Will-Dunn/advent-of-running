import { Pressable, StyleSheet, Text, View } from 'react-native';
import { DoorState } from '../lib/dayState';
import { formatDistance as fmt } from '../lib/format';
import { Unit } from '../lib/health';
import { colors } from '../theme';

type Props = {
  day: number;
  state: DoorState;
  target: number;
  total: number;
  unit: Unit;
  revealed: boolean;
  onReveal: () => void;
  onOpen: () => void;
  left: number;
  top: number;
};

export const DOOR_BOX = 84;

export function Door({ day, state, target, total, unit, revealed, onReveal, onOpen, left, top }: Props) {
  const position = { left: left - DOOR_BOX / 2, top: top - 36 };
  const closed = (state === 'peek' || state === 'today') && !revealed;

  if (closed) {
    return (
      <View style={[styles.box, position]}>
        <Pressable onPress={onReveal} accessibilityRole="button" accessibilityLabel={`Open day ${day}`} style={[styles.stone, styles.gift]}>
          <GiftIcon />
          <Badge n={day} />
        </Pressable>
        <Text style={[styles.label, { color: colors.gold }]}>{state === 'today' ? 'Tap to open' : 'Tomorrow'}</Text>
      </View>
    );
  }

  if (state === 'locked') {
    return (
      <View style={[styles.box, position]}>
        <View style={styles.locked}>
          <Text style={styles.lockedText}>{day}</Text>
        </View>
      </View>
    );
  }

  if (state === 'peek') {
    return (
      <View style={[styles.box, position]}>
        <View style={[styles.stone, styles.peek]}>
          <Text style={styles.big}>{fmt(target)}</Text>
          <Text style={styles.unit}>{unit}</Text>
        </View>
        <Text style={[styles.label, { color: colors.gold }]}>Tomorrow</Text>
      </View>
    );
  }

  const pct = Math.min(1, target > 0 ? total / target : 0);
  return (
    <View style={[styles.box, position]}>
      <Pressable onPress={onOpen} accessibilityRole="button" accessibilityLabel={`Day ${day} details`} style={[styles.stone, styles[state]]}>
        {state === 'today' && (
          <>
            <Text style={styles.big}>{fmt(target)}</Text>
            <Text style={styles.unit}>{unit}</Text>
          </>
        )}
        {state === 'complete' && <Text style={styles.mark}>✓</Text>}
        {state === 'missed' && <Text style={[styles.mark, { color: '#c9d1e6' }]}>✕</Text>}
        {state !== 'today' && <Badge n={day} muted={state === 'missed'} />}
      </Pressable>
      {state === 'today' && (
        <View style={styles.bar}>
          <View style={[styles.barFill, { width: `${pct * 100}%` }]} />
        </View>
      )}
      <Text style={[styles.label, state === 'missed' && { color: colors.slateText }]}>
        {state === 'complete' ? `${fmt(target)} ${unit}` : `${fmt(total)} / ${fmt(target)} ${state === 'today' ? unit : ''}`.trim()}
      </Text>
    </View>
  );
}

function Badge({ n, muted }: { n: number; muted?: boolean }) {
  return (
    <View style={[styles.badge, muted && { backgroundColor: '#c9d1e6' }]}>
      <Text style={styles.badgeText}>{n}</Text>
    </View>
  );
}

function GiftIcon() {
  return (
    <View style={styles.giftIcon}>
      <View style={styles.giftLid} />
      <View style={styles.giftBody} />
      <View style={styles.giftRibbon} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', width: DOOR_BOX, alignItems: 'center', gap: 6 },
  stone: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  gift: {
    backgroundColor: colors.red,
    borderWidth: 3,
    borderColor: colors.gold,
    shadowColor: colors.gold,
    shadowOpacity: 0.6,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 0 },
  },
  today: { backgroundColor: colors.red, borderWidth: 4, borderColor: colors.gold },
  peek: { backgroundColor: colors.nightBlue, borderWidth: 2, borderColor: colors.gold, borderStyle: 'dashed' },
  complete: { backgroundColor: colors.pine, borderWidth: 2, borderColor: colors.gold },
  missed: { backgroundColor: colors.slate },
  locked: {
    width: 56,
    height: 56,
    marginTop: 4,
    borderRadius: 28,
    backgroundColor: colors.snow,
    borderBottomWidth: 5,
    borderBottomColor: colors.snowShade,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockedText: { fontSize: 20, fontWeight: '800', color: colors.night },
  big: { fontSize: 20, fontWeight: '800', color: colors.white, lineHeight: 22 },
  unit: { fontSize: 10, fontWeight: '800', color: colors.white },
  mark: { fontSize: 30, fontWeight: '900', color: colors.white },
  label: { fontSize: 12, fontWeight: '800', color: colors.textSoft, textAlign: 'center' },
  badge: {
    position: 'absolute',
    left: -6,
    top: -6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { fontSize: 12, fontWeight: '800', color: colors.night },
  bar: { width: 56, height: 4, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden', marginTop: -2 },
  barFill: { height: 4, backgroundColor: colors.gold },
  giftIcon: { width: 26, height: 24, alignItems: 'center' },
  giftLid: { width: 26, height: 7, borderRadius: 2, backgroundColor: colors.white },
  giftBody: { width: 22, height: 15, marginTop: 2, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, backgroundColor: colors.white },
  giftRibbon: { position: 'absolute', left: 11, top: 0, width: 4, height: 24, backgroundColor: colors.red },
});
