import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Lotus } from '../components/flowers';
import { PetalShower } from '../components/petal-shower';
import { Screen } from '../components/screen';
import { StreakWeek } from '../components/streak-week';
import { T } from '../components/text';
import { Button, Tag } from '../components/ui';
import { config } from '../config';
import { milestoneAt } from '../lib/milestones';
import { currentStreak } from '../lib/streak';
import { useApp } from '../state/app-state';
import { standingLabel } from '../lib/sankalp';
import { useSankalp } from '../state/use-sankalp';
import { useTheme } from '../theme/theme';

export default function Done() {
  const { data, now } = useApp();
  const { colors, reducedMotion } = useTheme();
  const router = useRouter();
  const streak = currentStreak(data.completedDays, now);
  const vow = useSankalp();
  const milestone = milestoneAt(data.paathCount);
  return (
    <Screen scroll={false} contentStyle={{ justifyContent: 'center', paddingHorizontal: 20 }} footer={<Button label="Return home" onPress={() => router.dismissTo('/home')} />}>
      <View style={{ alignItems: 'center' }}>
        <Lotus size={120} />
        <T kind="hindi" style={{ fontSize: 24, lineHeight: 36, marginTop: 12 }}>जय श्री राम</T>
        <T kind="h1" center>Your paath is complete</T>
        <T kind="lead" center color={colors.muted} style={{ marginTop: 6, marginBottom: 24 }}>
          {streak > 1 ? `${streak} days in a row with Hanuman.` : 'A lotus has opened for today.'}
        </T>
        {milestone && <View style={{ marginTop: -8, marginBottom: 24 }}><Tag tone="action" label={milestone.line} /></View>}
      </View>
      <StreakWeek />
      {vow && vow.now.status !== 'ahead' && (
        <View style={{ alignItems: 'center', marginTop: 14 }}>
          <T kind="strong" center>{`${vow.kind.name}: ${vow.now.kept} of ${vow.kind.days}`}</T>
          <T kind="small" center>{standingLabel(vow.now, vow.sankalp.perDay)}</T>
          {vow.now.status === 'complete' && <Button kind="secondary" size="medium" label="See your certificate" style={{ marginTop: 10 }} onPress={() => router.push('/sankalp/certificate')} />}
        </View>
      )}
      {config.supportEmail && <Button kind="text" label="How did this paath feel? Tell us" style={{ marginTop: 12 }} onPress={() => router.push('/feedback')} />}
      {!reducedMotion && <PetalShower />}
    </Screen>
  );
}
