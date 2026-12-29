import { View } from 'react-native';
import { useTheme } from '../../theme/theme';
import { radius } from '../../theme/tokens';
import { T } from '../text';

export function Tag({ label, tone = 'learn' }: { label: string; tone?: 'learn' | 'action' }) {
  const { colors } = useTheme();
  return (
    <View style={{ minHeight: 24, paddingHorizontal: 10, borderRadius: radius.chip, justifyContent: 'center', alignSelf: 'flex-start', backgroundColor: tone === 'learn' ? colors.tealTint : colors.actionTint }}>
      <T kind="strong" color={tone === 'learn' ? colors.tealText : colors.actionText} style={{ fontSize: 12, lineHeight: 16 }}>{label}</T>
    </View>
  );
}
