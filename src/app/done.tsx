import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Lotus } from '../components/flowers';
import { PetalShower } from '../components/petal-shower';
import { Screen } from '../components/screen';
import { StreakWeek } from '../components/streak-week';
import { T } from '../components/text';
import { Button } from '../components/ui';
import { currentStreak } from '../lib/streak';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';

export default function Done() {
  const { data, now } = useApp();
  const { colors, reducedMotion } = useTheme();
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
