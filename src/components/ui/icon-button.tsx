import { useTheme } from '../../theme/theme';
import { radius } from '../../theme/tokens';
import { Icon, type IconName } from '../icon';
import { Press } from './press';

export function IconButton({ icon, label, kind = 'plain', onPress, disabled, size = 44, active }: {
  icon: IconName; label: string; kind?: 'go' | 'learn' | 'outline' | 'close' | 'plain'; onPress: () => void;
  disabled?: boolean; size?: number; active?: boolean;
}) {
  const { colors } = useTheme();
  const fill = { go: colors.action, learn: colors.teal, outline: colors.card, close: colors.deep, plain: 'transparent' }[kind];
  const ink = { go: '#FFFFFF', learn: '#FFFFFF', outline: colors.actionText, close: colors.ink, plain: active ? colors.tealText : colors.ink }[kind];
  return (
    <Press aria-label={label} aria-disabled={disabled} disabled={disabled} onPress={onPress} hitSlop={size < 44 ? 6 : 0}
      style={{ width: size, height: size, borderRadius: radius.full, backgroundColor: fill, borderWidth: kind === 'outline' ? 1 : 0, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.42 : 1 }}>
      <Icon name={icon} size={Math.round(size * 0.46)} color={ink} />
    </Press>
  );
}
