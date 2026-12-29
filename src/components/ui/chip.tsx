import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme';
import { radius } from '../../theme/tokens';
import { T } from '../text';
import { Press } from './press';

export function Chip({ label, name, selected, onPress, style }: { label: string; /** What a screen reader says, when the label alone is not enough. */ name?: string; selected: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return (
    <Press onPress={onPress} aria-pressed={selected} aria-label={name ?? label} hitSlop={2}
      style={[{ minWidth: 44, minHeight: 40, paddingVertical: 6, paddingHorizontal: 12, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: selected ? colors.action : colors.gold, backgroundColor: selected ? colors.action : colors.card }, style]}>
      <T kind="strong" color={selected ? '#FFFFFF' : colors.ink} style={{ fontSize: 14 }}>{label}</T>
    </Press>
  );
}
