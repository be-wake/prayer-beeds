import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, View, useWindowDimensions } from 'react-native';
import { Lotus } from '../components/flowers';
import { Screen } from '../components/screen';
import { StreakWeek } from '../components/streak-week';
import { T } from '../components/text';
import { Button } from '../components/ui';
import { currentStreak } from '../lib/streak';
import { useApp } from '../state/app-state';
import { art, MAX_WIDTH, motion } from '../theme/tokens';

export default function Done() {
  const { data, colors, now, reducedMotion } = useApp();
  const router = useRouter();
  const streak = currentStreak(data.completedDays, now);
  return (
    <Screen scroll={false} contentStyle={{ justifyContent: 'center', paddingHorizontal: 20 }} footer={<Button label="Return home" onPress={() => router.dismissTo('/home')} />}>
      <View style={{ alignItems: 'center' }}>
        <Lotus size={120} />
        <T kind="hindi" style={{ fontSize: 24, lineHeight: 36, marginTop: 12 }}>जय श्री राम</T>
        <T kind="h1" center>Your paath is complete</T>
        <T kind="lead" center color={colors.muted} style={{ marginTop: 6, marginBottom: 24 }}>
          {streak > 1 ? `${streak} days in a row with Hanuman.` : 'A lotus has opened for today.'}
        </T>
      </View>
      <StreakWeek />
      {!reducedMotion && <PetalShower />}
    </Screen>
  );
}

/** One pass of 72 petals. All of them share a single native-driven clock. */
function PetalShower() {
  const { width, height } = useWindowDimensions();
  const fall = useRef(new Animated.Value(0)).current;
  const petals = useMemo(() => Array.from({ length: 72 }, (_, i) => ({
    left: Math.random() * Math.min(width, MAX_WIDTH), delay: Math.random() * 0.45, size: 7 + Math.random() * 7,
    drift: (Math.random() - 0.5) * 90, turns: Math.random() * 540, color: [art.marigold, art.lotus, art.lotusLight][i % 3],
  })), []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    Animated.timing(fall, { toValue: 1, duration: motion.petals, easing: Easing.linear, useNativeDriver: true }).start();
  }, [fall]);
  return (
    <View aria-hidden style={{ pointerEvents: 'none', position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {petals.map((p, i) => {
        const range = (from: number | string, to: number | string) =>
          fall.interpolate({ inputRange: [p.delay, p.delay + 0.55], outputRange: [from, to] as number[], extrapolate: 'clamp' });
        return (
          <Animated.View key={i} style={{ position: 'absolute', top: -20, left: p.left, width: p.size, height: p.size * 1.5, borderRadius: p.size, borderTopLeftRadius: 1, backgroundColor: p.color, transform: [{ translateY: range(0, height + 40) }, { translateX: range(0, p.drift) }, { rotate: range('0deg', `${p.turns}deg`) }] }} />
        );
      })}
    </View>
  );
}
