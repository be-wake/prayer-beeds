import { useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import { font } from '../theme/fonts';
import { useTheme } from '../theme/theme';
import { radius } from '../theme/tokens';
import { Icon, type IconName } from './icon';
import { T } from './text';

export function Field({ label, error, icon, hideLabel, style, ...props }: TextInputProps & { label: string; error?: string; icon?: IconName; hideLabel?: boolean }) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 4 }}>
      {!hideLabel && <T kind="strong">{label}</T>}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 46, paddingHorizontal: 14, borderRadius: radius.button, backgroundColor: colors.card, borderWidth: focused ? 2 : 1, margin: focused ? -1 : 0, borderColor: error || focused ? colors.sindoor : colors.gold }}>
        {icon && <Icon name={icon} size={18} color={colors.caption} />}
        <TextInput
          aria-label={label} placeholderTextColor={colors.caption} {...props}
          onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
          style={[{ flex: 1, fontFamily: font.body, fontSize: 16, color: colors.ink, paddingVertical: 10, outlineStyle: 'none' as 'solid' }, style]}
        />
      </View>
      {error && <T kind="small" role="alert" color={colors.sindoor}>{error}</T>}
    </View>
  );
}
