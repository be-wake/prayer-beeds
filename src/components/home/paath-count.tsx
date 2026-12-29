import { View } from 'react-native';
import { nextMilestone } from '../../lib/milestones';
import { useTheme } from '../../theme/theme';
import { T } from '../text';
import { ProgressBar } from '../ui';

/** Every paath ever offered, and the milestone ahead. The count never goes down. */
export function PaathCount({ count }: { count: number }) {
  const { colors } = useTheme();
  const next = nextMilestone(count);
  return (
    <View style={{ gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.divider }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', columnGap: 8 }}>
        <T kind="strong">{`${count.toLocaleString('en-IN')} ${count === 1 ? 'paath' : 'paaths'} so far`}</T>
        {next && <T kind="small">{`${next.toGo} to go to ${next.milestone.count.toLocaleString('en-IN')}`}</T>}
      </View>
      {next && <ProgressBar label={`Paaths towards ${next.milestone.count}`} value={next.progress} />}
    </View>
  );
}
