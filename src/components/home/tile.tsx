import { useRouter, type Href } from 'expo-router';
import { View } from 'react-native';
import { useTheme } from '../../theme/theme';
import { Icon, type IconName } from '../icon';
import { T } from '../text';
import { Card, Press } from '../ui';

export function Tile({ icon, title, detail, href }: { icon: IconName; title: string; detail: string; href: Href }) {
  const { colors } = useTheme();
  const router = useRouter();
  return (
    <View style={{ flex: 1 }}>
      <Card padded={false}>
        <Press onPress={() => router.push(href)} aria-label={title} style={{ padding: 14, gap: 6, minHeight: 116 }}>
          <Icon name={icon} color={colors.tealText} />
          <T kind="title">{title}</T>
          <T kind="small">{detail}</T>
        </Press>
      </Card>
    </View>
  );
}
