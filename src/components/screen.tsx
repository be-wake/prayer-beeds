import { useRouter } from 'expo-router';
import { useEffect, useRef, type ComponentRef, type PropsWithChildren, type ReactNode, type RefAttributes } from 'react';
import { Animated, ScrollView, Text, View, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SCRIPTS } from '../content/scripts';
import { transliterate } from '../lib/transliterate';
import { scriptFont } from '../theme/fonts';
import { useTheme } from '../theme/theme';
import { motion, space } from '../theme/tokens';
import { T } from './text';
import { IconButton } from './ui';

// Ram once per distinct script: Marathi repeats Devanagari, Assamese differs from Bengali only in r.
const RAM = SCRIPTS.filter((s) => s.id !== 'marathi' && s.id !== 'assamese').map((s) => ({ id: s.id, text: transliterate('राम', s.id) }));

/** The 28 px strip pinned to the top of every screen but the splash. */
function RamStrip() {
  const { colors } = useTheme();
  return (
    <View role="img" aria-label="Ram, written in eleven scripts" style={{ height: 28, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', gap: 16, paddingLeft: 10, backgroundColor: colors.deep, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
      {[...RAM, ...RAM].map(({ id, text }, i) => (
        <Text key={i} aria-hidden numberOfLines={1} style={{ flexShrink: 0, fontFamily: scriptFont[id], fontSize: id === 'urdu' ? 11 : 13, lineHeight: 26, color: colors.actionText, opacity: 0.8 }}>{text}</Text>
      ))}
    </View>
  );
}

export function Header({ title, hindi, detail, right, onBack }: { title: string; hindi?: string; detail?: string; right?: ReactNode; onBack?: () => void }) {
  const { colors } = useTheme();
  const router = useRouter();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/home')));
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: 6, paddingVertical: 4, backgroundColor: colors.frost, borderBottomWidth: 1, borderBottomColor: colors.divider }}>
      <View style={{ width: right ? 96 : 50, alignItems: 'flex-start' }}><IconButton icon="back" label="Back" onPress={back} /></View>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6 }}>
          <T kind="title" center numberOfLines={2}>{title}</T>
          {hindi && <T kind="hindi" style={{ fontSize: 16, lineHeight: 24 }}>{hindi}</T>}
        </View>
        {detail && <T kind="small" center color={colors.caption} style={{ fontSize: 12, lineHeight: 16 }}>{detail}</T>}
      </View>
      <View style={{ width: right ? 96 : 50, flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' }}>{right}</View>
    </View>
  );
}

export function Screen({ children, header, footer, scroll = true, wide, contentStyle, scrollProps }: PropsWithChildren<{
  header?: ReactNode; footer?: ReactNode; scroll?: boolean; wide?: boolean; contentStyle?: StyleProp<ViewStyle>; scrollProps?: ScrollViewProps & RefAttributes<ComponentRef<typeof ScrollView>>;
}>) {
  const { colors, reducedMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const enter = useRef(new Animated.Value(reducedMotion ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: motion.screen, useNativeDriver: true }).start();
  }, [enter]);
  const side = wide ? space.sideWide : space.side;
  return (
    <View style={{ flex: 1, backgroundColor: colors.ground, paddingTop: insets.top }}>
      <RamStrip />
      {header}
      <Animated.View style={{ flex: 1, opacity: enter, transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] }}>
        {scroll ? (
          <ScrollView keyboardShouldPersistTaps="handled" {...scrollProps} contentContainerStyle={[{ paddingHorizontal: side, paddingBottom: footer ? 20 : insets.bottom + 32 }, contentStyle]}>{children}</ScrollView>
        ) : <View style={[{ flex: 1 }, contentStyle]}>{children}</View>}
        {footer && <View style={{ paddingHorizontal: side, paddingTop: 10, paddingBottom: insets.bottom + 16, gap: 4 }}>{footer}</View>}
      </Animated.View>
    </View>
  );
}
