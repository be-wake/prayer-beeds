import { LinearGradient } from 'expo-linear-gradient';
import type { PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme';
import { goldEdge, radius, shadow } from '../../theme/tokens';

/** Light parchment card with the 1.5 px gold gradient edge. `fill` stretches it to the height of its container. */
export function Card({ children, style, padded = true, fill }: PropsWithChildren<{ style?: StyleProp<ViewStyle>; padded?: boolean; fill?: boolean }>) {
  const { colors } = useTheme();
  return (
    <LinearGradient {...goldEdge} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={[{ borderRadius: radius.card, padding: 1.5 }, fill && { flexGrow: 1 }, shadow.card]}>
      <View style={[{ flexGrow: 1, borderRadius: radius.card - 1.5, backgroundColor: colors.card, overflow: 'hidden' }, padded && { paddingVertical: 16, paddingHorizontal: 18 }, style]}>
        {children}
      </View>
    </LinearGradient>
  );
}

/** A card that holds rows, which bring their own spacing. */
export function ListCard({ children }: PropsWithChildren) {
  return <Card style={{ paddingVertical: 4 }}>{children}</Card>;
}
