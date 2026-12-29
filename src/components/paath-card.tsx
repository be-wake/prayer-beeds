import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import { useTheme } from '../theme/theme';
import { MAX_WIDTH, radius, shadow, space } from '../theme/tokens';
import { Arch } from './art-frame';
import { Icon } from './icon';
import { T } from './text';
import { Press } from './ui';

const PADDING = 10;

/** The one large way to begin: a painting, where the paath stands, and what a press will do. All of it is the button. */
export function PaathCard({ title, detail, badge, source, window: art, gradient, onPress }: {
  title: string; detail: string;
  /** A few words on the art, such as which paath this will be. */
  badge: string; source?: ImageSourcePropType; window: ReactNode; gradient: readonly [string, string, string]; onPress: () => void;
}) {
  const { colors } = useTheme();
  const width = Math.min(useWindowDimensions().width, MAX_WIDTH) - 2 * (space.side + PADDING);
  return (
    <Press onPress={onPress} aria-label={`${title}. ${detail}`} style={[{ padding: PADDING, gap: 10, borderRadius: radius.card, backgroundColor: colors.card }, shadow.card]}>
      <Arch source={source} drift width={width} height={190}>
        <LinearGradient colors={gradient} style={{ position: 'absolute', inset: 0 }} />
        <View>{art}</View>
      </Arch>
      <View style={{ position: 'absolute', top: 18, right: 18, paddingHorizontal: 12, paddingVertical: 3, borderRadius: radius.chip, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.gold }}>
        <T kind="small" color={colors.ink} maxFontSizeMultiplier={1.5}>{badge}</T>
      </View>
      <T center color={colors.muted}>{detail}</T>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 60, paddingVertical: 10, paddingHorizontal: 16, borderRadius: radius.card - 4, backgroundColor: colors.action }}>
        <T kind="section" center color="#FFFFFF" style={{ flexShrink: 1 }}>{title}</T>
        <Icon name="forward" size={22} color="#FFFFFF" />
      </View>
    </Press>
  );
}
