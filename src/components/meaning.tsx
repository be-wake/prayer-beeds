import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, PanResponder, ScrollView, View } from 'react-native';
import type { Verse } from '../content/chalisa';
import { useApp } from '../state/app-state';
import { font } from '../theme/fonts';
import { useTheme } from '../theme/theme';
import { motion, radius } from '../theme/tokens';
import { T, VerseText } from './text';
import { Button, IconButton } from './ui';

/** Slides up over the lower part of its container: word meanings, translation, and the story behind the verse. */
export function MeaningPanel({ verse, height, open, onClose }: { verse: Verse; height: number; open: boolean; onClose: () => void }) {
  const { access } = useApp();
  const { colors, reducedMotion, isDark } = useTheme();
  const router = useRouter();
  const lowered = useRef(new Animated.Value(open ? 0 : 1)).current; // 1 is out of sight

  const settle = (toValue: number) =>
    Animated.timing(lowered, { toValue, duration: reducedMotion ? 0 : motion.drawer, easing: (t) => 1 - (1 - t) ** 4, useNativeDriver: true }).start();
  useEffect(() => { settle(open ? 0 : 1); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => g.dy > 6 && g.dy > Math.abs(g.dx),
    onPanResponderMove: (_, g) => lowered.setValue(Math.min(1, Math.max(0, g.dy / height))),
    onPanResponderRelease: (_, g) => (g.dy > 50 || g.vy > 0.4 ? onClose() : settle(0)),
    onPanResponderTerminate: () => settle(0),
  }), [height, onClose]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    // Hidden from assistive tech, focus and taps while it is out of sight.
    <Animated.View aria-hidden={!open} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height, pointerEvents: open ? 'auto' : 'none', transform: [{ translateY: Animated.multiply(lowered, height) }], backgroundColor: colors.drawer, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, borderTopWidth: 1.5, borderColor: colors.gold }}>
      <View style={{ flex: 1, display: open ? 'flex' : 'none' }}>
        <View {...pan.panHandlers} style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 20, paddingRight: 10, paddingVertical: 6, touchAction: 'none' } as object}>
          <T kind="title" color={colors.drawerText}>Meaning</T>
          <IconButton icon="close" kind="close" label="Close meaning" onPress={onClose} />
        </View>
        <ScrollView key={verse.id} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 20, gap: 14 }}>
          {access.full ? (
            <>
              <T kind="lead" color={colors.drawerText}>{verse.meaning}</T>
              <View>
                {verse.words.map((w) => (
                  <View key={w.word} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: 'rgba(255, 227, 184, 0.22)' }}>
                    <VerseText color={colors.drawerLabel}>{w.word}</VerseText>
                    <T color={colors.drawerText}>{w.meaning}</T>
                  </View>
                ))}
              </View>
              {verse.note && (
                <View style={{ gap: 4, padding: 14, borderRadius: radius.card, backgroundColor: isDark ? colors.card : colors.actionPressed }}>
                  <T kind="label" color={colors.drawerLabel}>The story</T>
                  <T color={colors.drawerText} style={{ fontFamily: font.body }}>{verse.note}</T>
                </View>
              )}
            </>
          ) : (
            <>
              <T kind="lead" color={colors.drawerText} center>Meanings and stories are part of the free trial.</T>
              <Button kind="secondary" label="See what is included" onPress={() => router.push('/trial')} />
            </>
          )}
        </ScrollView>
      </View>
    </Animated.View>
  );
}
