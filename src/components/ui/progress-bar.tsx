import { View } from 'react-native';
import { useTheme } from '../../theme/theme';

export function ProgressBar({ value, label, tone = 'action' }: { value: number; label: string; tone?: 'action' | 'learn' }) {
  const { colors } = useTheme();
  return (
    <View role="progressbar" aria-label={label} aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} style={{ height: 8, borderRadius: 4, backgroundColor: colors.deep, overflow: 'hidden' }}>
      <View style={{ width: `${value * 100}%`, height: '100%', borderRadius: 4, backgroundColor: tone === 'learn' ? colors.tealFill : colors.action }} />
    </View>
  );
}
