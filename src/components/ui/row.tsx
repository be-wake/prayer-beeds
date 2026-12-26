import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Icon, type IconName } from '../icon';
import { T } from '../text';
import { Press } from './press';

export function Row({ title, detail, icon, onPress, trailing, first, disabled }: {
  title: string; detail?: string; icon?: IconName; onPress?: () => void; trailing?: ReactNode; first?: boolean; disabled?: boolean;
}) {
  const { colors } = useTheme();
  const content = (
    <>
      {icon && <Icon name={icon} size={22} color={colors.actionText} />}
      <View style={{ flex: 1, opacity: disabled ? 0.55 : 1 }}>
        <T kind="strong">{title}</T>
        {detail ? <T kind="small">{detail}</T> : null}
      </View>
      {trailing ?? (onPress && <Icon name="chevron" size={18} color={colors.caption} />)}
    </>
  );
  const style: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, borderTopWidth: first ? 0 : 1, borderTopColor: colors.divider };
  return onPress ? <Press onPress={onPress} aria-label={title} style={style}>{content}</Press> : <View style={style}>{content}</View>;
}
