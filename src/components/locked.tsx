import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { useApp } from '../state/app-state';
import { TRIAL_DAYS } from '../lib/access';
import { useTheme } from '../theme/theme';
import { Icon } from './icon';
import { T } from './text';
import { Button, Card } from './ui';

/** Shown in place of learning features when there is no trial or plan. */
export function Locked({ what }: { what: string }) {
  const { access } = useApp();
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={{ marginTop: 24 }}>
      <Card style={{ alignItems: 'center', gap: 10, paddingVertical: 26 }}>
        <Icon name="lock" size={28} color={colors.actionText} />
        <T kind="section" center>{what}</T>
        <T center color={colors.muted}>{access.trialUsed ? 'Your trial has ended. Choose a plan to continue learning.' : `Open with your ${TRIAL_DAYS} free days.`}</T>
        <Button label={access.trialUsed ? 'See plans' : 'See the free trial'} style={{ alignSelf: 'stretch', marginTop: 6 }} onPress={() => router.push('/trial')} />
      </Card>
    </View>
  );
}
