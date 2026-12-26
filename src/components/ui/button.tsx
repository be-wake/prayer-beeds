import { useState } from 'react';
import { ActivityIndicator, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme';
import { radius } from '../../theme/tokens';
import { T } from '../text';
import { Press } from './press';

type ButtonKind = 'primary' | 'learning' | 'secondary' | 'text';
export function Button({ label, kind = 'primary', size = 'large', disabled, loading, expanded, onPress, style }: {
  label: string; kind?: ButtonKind; size?: 'large' | 'medium' | 'small'; disabled?: boolean; loading?: boolean;
  /** For a button that opens and closes something: whether it is open. */
  expanded?: boolean;
  onPress: () => void; style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useTheme();
  const [pressed, setPressed] = useState(false);
  const fill = {
    primary: pressed ? colors.actionPressed : colors.action,
    learning: pressed ? colors.tealPressed : colors.teal,
    secondary: pressed ? colors.deep : colors.card,
    text: 'transparent',
  }[kind];
  const ink = { primary: '#FFFFFF', learning: '#FFFFFF', secondary: colors.actionText, text: colors.muted }[kind];
  return (
    <Press
      disabled={disabled || loading}
      aria-disabled={disabled || loading}
      aria-expanded={expanded}
      aria-label={label}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        {
          height: { large: 54, medium: 44, small: 36 }[size], borderRadius: radius.button, backgroundColor: fill,
          borderWidth: kind === 'secondary' ? 1 : 0, borderColor: colors.gold,
          alignItems: 'center', justifyContent: 'center', paddingHorizontal: size === 'large' ? 20 : 14,
          opacity: disabled ? 0.42 : 1,
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={ink} /> : (
        <T kind="button" color={ink} style={size !== 'large' && { fontSize: size === 'medium' ? 14 : 13 }}>{label}</T>
      )}
    </Press>
  );
}
