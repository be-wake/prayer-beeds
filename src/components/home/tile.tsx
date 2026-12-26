import { useRouter, type Href } from 'expo-router';
import type { PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Icon, type IconName } from '../icon';
import { T } from '../text';
import { Card, Press } from '../ui';

/** Tiles side by side, all as tall as the tallest. */
export function TileRow({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  return <View style={[{ flexDirection: 'row', alignItems: 'stretch', gap: 12 }, style]}>{children}</View>;
}

export function Tile({ icon, title, detail, href }: { icon: IconName; title: string; detail: string; href: Href }) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={{ flex: 1 }}>
      <Card fill padded={false}>
        <Press onPress={() => router.push(href)} aria-label={title} style={{ flexGrow: 1, padding: 14, gap: 4 }}>
          <Icon name={icon} color={colors.tealText} />
          <T kind="title">{title}</T>
          <T kind="small">{detail}</T>
        </Press>
      </Card>
    </View>
  );
}
