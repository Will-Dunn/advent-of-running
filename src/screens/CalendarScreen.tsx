import { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  RefreshControl,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { ChristmasTree } from '../components/ChristmasTree';
import { DayDetail } from '../components/DayDetail';
import { Door } from '../components/Door';
import { NightSky } from '../components/NightSky';
import { Trail } from '../components/Trail';
import { DevPanel } from '../dev/DevPanel';
import { useClock } from '../dev/ClockContext';
import { useRevealed } from '../hooks/useRevealed';
import { useRunTotals } from '../hooks/useRunTotals';
import { CHALLENGE_DAYS, dateForDay } from '../lib/dates';
import { dayState } from '../lib/dayState';
import { formatDistance } from '../lib/format';
import { dateKey, HEALTH_ACCESS_HELP, HEALTH_APP_NAME, openHealthSettings } from '../lib/health';
import { PATH_HEIGHT, scrollTarget, stonePoint } from '../lib/pathLayout';
import type { Settings } from '../lib/settings';
import { summarize } from '../lib/summary';
import { targetsFor } from '../lib/targets';
import { colors, festiveFont } from '../theme';

const TREE_HEIGHT = 500;
const GROUND_HEIGHT = 170;

type Props = { settings: Settings; onOpenSettings: () => void };

export function CalendarScreen({ settings, onOpenSettings }: Props) {
  const { width, height } = useWindowDimensions();
  const { challenge, today, evening } = useClock();
  const targets = targetsFor(settings);
  const { runs, totals, noRunsEver, loading, error, refresh } = useRunTotals(challenge, settings.unit, settings);
  const { revealed, reveal } = useRevealed();
  const [openDay, setOpenDay] = useState<number | null>(null);
  const [pathY, setPathY] = useState<number | null>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const scrolledFor = useRef<number | null>(null);

  const days = Array.from({ length: CHALLENGE_DAYS }, (_, i) => i + 1);
  const keyFor = (day: number) => dateKey(dateForDay(challenge, day));
  const totalFor = (day: number) => totals[keyFor(day)] ?? 0;
  const states = days.map(day => dayState(day, today, totalFor(day), targets[day - 1], evening));
  const doneCount = states.filter(s => s === 'complete').length;
  const distanceSoFar = days.filter(d => d <= today).reduce((sum, d) => sum + totalFor(d), 0);
  const summary = today > CHALLENGE_DAYS ? summarize(targets, days.map(totalFor)) : null;
  const openRuns = openDay === null ? [] : runs.filter(r => dateKey(r.start) === keyFor(openDay));

  const subtitle =
    today < 1
      ? `Starts in ${1 - today} ${1 - today === 1 ? 'day' : 'days'}`
      : today > CHALLENGE_DAYS
        ? `Finished · ${doneCount} of 24 days`
        : `Day ${today} of 24 · ${doneCount} ${doneCount === 1 ? 'day' : 'days'} done`;

  useEffect(() => {
    if (pathY === null || scrolledFor.current === today) return;
    const animated = scrolledFor.current !== null;
    scrolledFor.current = today;
    const target = scrollTarget(today, width, pathY, height);
    requestAnimationFrame(() => {
      if (target === 'end') scrollRef.current?.scrollToEnd({ animated });
      else scrollRef.current?.scrollTo({ y: target, animated });
    });
  }, [pathY, today, width, height]);

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.screen}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} tintColor={colors.white} />}
    >
      <View style={{ height: TREE_HEIGHT }}>
        <NightSky width={width} height={TREE_HEIGHT} count={40} seed={7} />
        <View style={styles.moon} />
        <View style={styles.header}>
          <View style={styles.titleBlock}>
            <Text style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
              Advent of Running
            </Text>
            <Text style={styles.subtitle}>{subtitle}</Text>
          </View>
          <Pressable onPress={onOpenSettings} accessibilityRole="button" accessibilityLabel="Settings" style={styles.gear}>
            <Text style={styles.gearText}>⚙︎</Text>
          </Pressable>
        </View>
        <ChristmasTree centerX={width / 2} lit={doneCount} />
        <Text style={styles.caption}>Every finished day hangs a bauble on the tree</Text>
      </View>

      <View style={styles.cards}>
        {error && <Text style={styles.error}>{error}</Text>}
        {summary && (
          <View style={styles.summary}>
            <Text style={styles.summaryBig}>
              {summary.completed}/{summary.days} days
            </Text>
            <Text style={styles.summarySmall}>
              {formatDistance(summary.distance)} {settings.unit} run Dec 1–24
            </Text>
          </View>
        )}
        {noRunsEver && !loading && (
          <View style={styles.hint}>
            <Text style={styles.hintText}>
              No runs found in {HEALTH_APP_NAME}. If you track runs, check access. {HEALTH_ACCESS_HELP}
            </Text>
            <Pressable style={styles.hintBtn} onPress={openHealthSettings}>
              <Text style={styles.hintBtnText}>Open {HEALTH_APP_NAME}</Text>
            </Pressable>
          </View>
        )}
      </View>

      <View style={{ height: PATH_HEIGHT }} onLayout={e => setPathY(e.nativeEvent.layout.y)}>
        <NightSky width={width} height={PATH_HEIGHT} count={45} seed={19} />
        <Trail width={width} />
        {days.map((day, i) => {
          const p = stonePoint(day, width);
          const key = keyFor(day);
          return (
            <Door
              key={day}
              day={day}
              state={states[i]}
              target={targets[i]}
              total={totalFor(day)}
              unit={settings.unit}
              revealed={revealed.has(key)}
              onReveal={() => reveal(key)}
              onOpen={() => setOpenDay(day)}
              left={p.x}
              top={p.y}
            />
          );
        })}
      </View>

      <View style={{ height: GROUND_HEIGHT }}>
        <View style={[styles.ground, { width: width + 120 }]} />
        <View style={styles.sign}>
          <Text style={styles.signText}>START</Text>
          <View style={styles.post} />
        </View>
        <Text style={styles.total}>
          {formatDistance(distanceSoFar)} {settings.unit} run so far
        </Text>
      </View>

      <View style={styles.dev}>
        <DevPanel settings={settings} />
      </View>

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
  screen: { flex: 1, backgroundColor: colors.night },
  moon: {
    position: 'absolute',
    left: 28,
    top: 92,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.moon,
    shadowColor: colors.moon,
    shadowOpacity: 0.5,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 0 },
  },
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 54,
    paddingLeft: 84,
    paddingRight: 20,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  titleBlock: { flex: 1 },
  title: { fontFamily: festiveFont, fontSize: 30, fontWeight: '700', color: colors.gold },
  subtitle: { fontSize: 14, color: colors.textSoft, marginTop: 2 },
  gear: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.25)',
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gearText: { fontSize: 22, color: colors.white },
  caption: { position: 'absolute', left: 0, right: 0, top: 472, textAlign: 'center', fontSize: 13, color: colors.textSoft },
  cards: { paddingHorizontal: 16, gap: 10 },
  error: { color: '#ff8a80', textAlign: 'center', marginTop: 8 },
  summary: { backgroundColor: colors.nightBlue, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: colors.gold },
  summaryBig: { fontFamily: festiveFont, color: colors.gold, fontSize: 30, fontWeight: '700' },
  summarySmall: { color: colors.textSoft, fontSize: 16, marginTop: 4 },
  hint: { backgroundColor: '#3a2a10', borderRadius: 12, padding: 14 },
  hintText: { color: '#f8e2b0', fontSize: 14 },
  hintBtn: { alignSelf: 'flex-start', marginTop: 10, backgroundColor: colors.gold, paddingVertical: 8, paddingHorizontal: 14, borderRadius: 8 },
  hintBtnText: { color: '#3a2a10', fontWeight: '700' },
  ground: { position: 'absolute', left: -60, top: 30, height: 260, borderRadius: 255, backgroundColor: colors.snow },
  sign: { position: 'absolute', left: 22, top: 46, alignItems: 'flex-start' },
  signText: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: colors.bark, color: '#fff3dc', fontSize: 13, fontWeight: '800', letterSpacing: 1 },
  post: { width: 6, height: 26, marginLeft: 20, backgroundColor: colors.barkDark },
  total: { position: 'absolute', right: 22, top: 60, fontSize: 13, fontWeight: '800', color: colors.night },
  dev: { backgroundColor: colors.snow, paddingHorizontal: 12, paddingBottom: 40 },
});
