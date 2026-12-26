import { View } from 'react-native';
import { nextMilestone } from '../../lib/milestones';
import { useTheme } from '../../theme/theme';
import { T } from '../text';
import { Card, ProgressBar } from '../ui';

/** Every paath ever offered, and the milestone ahead. The count never goes down. */
export function PaathCount({ count }: { count: number }) {
  const { colors } = useTheme();
  const next = nextMilestone(count);
  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
        <T kind="display" color={colors.actionText}>{count.toLocaleString('en-IN')}</T>
        <T color={colors.muted} style={{ flex: 1 }}>{count === 1 ? 'paath so far' : 'paaths so far'}</T>
        {next && <T kind="strong" color={colors.actionText}>{`${next.toGo} to go`}</T>}
      </View>
      {next && <ProgressBar label={`Paaths towards ${next.milestone.count}`} value={next.progress} />}
      {next && <T kind="small">{next.milestone.line}</T>}
    </Card>
  );
}
