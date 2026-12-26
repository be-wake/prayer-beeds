import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { plural } from '../../lib/labels';
import { useTheme } from '../../theme/theme';
import { radius } from '../../theme/tokens';
import { T } from '../text';
import { Button } from '../ui';

export function TrialBanner({ daysLeft }: { daysLeft: number }) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22, paddingVertical: 14, paddingHorizontal: 16, borderRadius: radius.card, backgroundColor: colors.actionTint }}>
      <View style={{ flex: 1 }}>
        <T kind="strong" color={colors.onTint}>{daysLeft ? `${plural(daysLeft, 'day')} left in your trial` : 'Your trial has ended'}</T>
        <T kind="small" color={colors.onTint}>Meanings, study and quizzes</T>
      </View>
      <Button size="medium" label="Choose plan" onPress={() => router.push('/trial')} />
    </View>
  );
}
