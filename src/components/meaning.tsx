import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, PanResponder, Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Verse } from '../content/chalisa';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';
import { motion, radius } from '../theme/tokens';
import { ReadingText, T, VerseText } from './text';
import { Button } from './ui';

export const DRAWER_PEEK = 56;

/** Pull-up drawer over the reader: word meanings, translation, and the story behind the verse. */
export function MeaningDrawer({ verse, height, open, onOpen }: { verse: Verse; height: number; open: boolean; onOpen: (open: boolean) => void }) {
  const { access } = useApp();
  const { colors, reducedMotion, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const travel = height - DRAWER_PEEK - insets.bottom;
  const y = useRef(new Animated.Value(travel)).current;

  const slide = (toOpen: boolean) => {
    Animated.timing(y, { toValue: toOpen ? 0 : travel, duration: reducedMotion ? 0 : motion.drawer, easing: (t) => 1 - (1 - t) ** 4, useNativeDriver: true }).start();
  };
  const settle = (toOpen: boolean) => { onOpen(toOpen); slide(toOpen); };
  // Closed from outside, by a Back button.
  const wasOpen = useRef(open);
  useEffect(() => {
    if (wasOpen.current !== open) slide(open);
    wasOpen.current = open;
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  // Keep the resting place right when the window or insets change.
  useEffect(() => { y.setValue(open ? 0 : travel); }, [travel]); // eslint-disable-line react-hooks/exhaustive-deps

  const pan = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
    onPanResponderMove: (_, g) => y.setValue(Math.min(travel, Math.max(0, (open ? 0 : travel) + g.dy))),
    onPanResponderRelease: (_, g) => settle(Math.abs(g.dy) > 50 || Math.abs(g.vy) > 0.4 ? g.dy < 0 : open),
    onPanResponderTerminate: () => settle(open),
  }), [open, travel]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Animated.View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height, transform: [{ translateY: y }], backgroundColor: colors.drawer, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, borderTopWidth: 1.5, borderColor: colors.gold }}>
      <View {...pan.panHandlers} style={{ touchAction: 'none' } as object}>
        <Pressable role="button" aria-expanded={open} aria-label={open ? 'Close meaning' : 'Open meaning'} onPress={() => settle(!open)} style={{ alignItems: 'center', height: DRAWER_PEEK, paddingTop: 8, gap: 4 }}>
          <View style={{ width: 40, height: 4, borderRadius: 2, backgroundColor: colors.gold }} />
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
            <T kind="title" color={colors.drawerText} maxFontSizeMultiplier={1.4}>{open ? 'Close meaning' : 'Meaning'}</T>
          </View>
        </Pressable>
      </View>
      {/* Hidden from assistive tech and focus while it is off screen. */}
      <View aria-hidden={!open} style={{ flex: 1, display: open ? 'flex' : 'none' }}>
        <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 24, gap: 14 }}>
          {access.full ? (
            <>
              <ReadingText kind="lead" color={colors.drawerText}>{verse.meaning}</ReadingText>
              <View>
                {verse.words.map((w) => (
                  <View key={w.word} style={{ paddingVertical: 8, borderTopWidth: 1, borderTopColor: 'rgba(255, 227, 184, 0.22)' }}>
                    <VerseText color={colors.drawerLabel}>{w.word}</VerseText>
                    <ReadingText color={colors.drawerText}>{w.meaning}</ReadingText>
                  </View>
                ))}
              </View>
              {verse.note && (
                <View style={{ gap: 4, padding: 14, borderRadius: radius.card, backgroundColor: isDark ? colors.card : colors.actionPressed }}>
                  <T kind="label" color={colors.drawerLabel}>The story</T>
                  <ReadingText color={colors.drawerText}>{verse.note}</ReadingText>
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
