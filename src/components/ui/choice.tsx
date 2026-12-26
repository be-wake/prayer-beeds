import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme';
import { radius } from '../../theme/tokens';
import { Press } from './press';

/** One card in a group where a single choice is made. Put these inside a View with role="radiogroup". */
export function Choice({ label, selected, onPress, style, children }: {
  label: string; selected: boolean; onPress: () => void; style?: StyleProp<ViewStyle>; children: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <Press role="radio" aria-checked={selected} aria-label={label} onPress={onPress}
      style={[{ borderRadius: radius.card, backgroundColor: selected ? colors.actionTint : colors.card, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.actionText : colors.gold }, style]}>
      {children}
    </Press>
  );
}
