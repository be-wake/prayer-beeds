import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { View, useWindowDimensions, type ImageSourcePropType } from 'react-native';
import { useTheme } from '../theme/theme';
import { Arch } from './art-frame';
import { Icon } from './icon';
import { T } from './text';
import { Card, Press } from './ui';

/** The one large card that starts today's paath. All of it can be pressed. */
export function PaathCard({ title, detail, source, window, gradient, onPress }: {
  title: string; detail: string; source?: ImageSourcePropType; window?: ReactNode; gradient: readonly [string, string, string]; onPress: () => void;
}) {
  const { colors } = useTheme();
  // On the narrowest phones the words need the room more than the window does.
  const roomy = useWindowDimensions().width >= 360;
  return (
    <Card padded={false}>
      <Press onPress={onPress} aria-label={`${title}. ${detail}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}>
        {roomy && (
          <Arch source={source} drift width={92} height={116}>
            <LinearGradient colors={gradient} style={{ position: 'absolute', inset: 0 }} />
            <View>{window}</View>
          </Arch>
        )}
        <View style={{ flex: 1, gap: 4 }}>
          <T kind="h2">{title}</T>
          <T color={colors.muted}>{detail}</T>
        </View>
        <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.action, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="forward" size={24} color="#FFFFFF" />
        </View>
      </Press>
    </Card>
  );
}
