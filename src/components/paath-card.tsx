import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { View, type ImageSourcePropType } from 'react-native';
import { useTheme } from '../theme/theme';
import { radius, shadow } from '../theme/tokens';
import { Arch } from './art-frame';
import { Icon } from './icon';
import { T } from './text';
import { Press } from './ui';

export const PAATH_CARD_WIDTH = 276;

/** One of the matched "Today's paath" cards: arch window, Hindi eyebrow, title, round action. */
export function PaathCard({ hindi, eyebrow, title, detail, tone, badge, source, drift, window, gradient, onPress }: {
  hindi: string; eyebrow: string; title: string; detail: string; tone: 'read' | 'listen';
  /** A few words on the art, such as which paath this will be. */
  badge?: string; source?: ImageSourcePropType; drift?: boolean; window?: ReactNode; gradient: readonly [string, string, string]; onPress: () => void;
}) {
  const { colors } = useTheme();
  const accent = tone === 'read' ? colors.actionText : colors.tealText;
  return (
    <Press onPress={onPress} aria-label={`${title}. ${detail}`} style={[{ width: PAATH_CARD_WIDTH, height: 336, padding: 10, borderRadius: radius.card, backgroundColor: colors.card, justifyContent: 'space-between' }, shadow.card]}>
      <Arch source={source} drift={drift} width={256} height={212}>
        <LinearGradient colors={gradient} style={{ position: 'absolute', inset: 0 }} />
        <View>{window}</View>
      </Arch>
      {badge && (
        <View style={{ position: 'absolute', top: 18, right: 18, paddingHorizontal: 10, borderRadius: radius.chip, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.gold }}>
          <T kind="hindi" style={{ fontSize: 14, lineHeight: 26 }}>{badge}</T>
        </View>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 4 }}>
        <T kind="hindi" color={accent} style={{ fontSize: 14, lineHeight: 20 }}>{hindi}</T>
        <View style={{ width: 3, height: 3, borderRadius: 2, backgroundColor: '#C9A660' }} />
        <T kind="label" color={colors.caption}>{eyebrow}</T>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', gap: 8, paddingHorizontal: 4, paddingBottom: 2 }}>
        <View style={{ flex: 1 }}>
          <T kind="section" style={{ lineHeight: 25, letterSpacing: -0.24 }} numberOfLines={1} adjustsFontSizeToFit>{title}</T>
          <T kind="small">{detail}</T>
        </View>
        <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: tone === 'read' ? colors.action : colors.teal, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={tone === 'read' ? 'forward' : 'play'} size={20} color="#FFFFFF" />
        </View>
      </View>
    </Press>
  );
}
