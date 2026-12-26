import { memo, useMemo, type ReactNode } from 'react';
import { Animated, Platform, Pressable, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import type { PagerStrip } from '../state/use-line-pager';
import { useTheme } from '../theme/theme';
import { radius } from '../theme/tokens';

/** How the cards sit at 0, 1, 2 and 3 places from the middle. Offsets are in card widths. */
const STACK = { offset: [0, 0.5, 0.74, 0.86], scale: [1, 0.76, 0.56, 0.4], veil: [0, 0.35, 0.6, 0.8], opacity: [1, 1, 1, 0] };
const REACH = STACK.offset.length - 1;
const mirrored = ([middle, ...rest]: number[], sign = 1) => [...[...rest].reverse(), middle, ...rest.map((n) => n * sign)];

/** How far the strip is dragged from one card to the next. */
export const carouselStep = (size: number) => Math.round(size * 0.55);

const StackedCard = memo(function StackedCard({ at, x, step, size, depth, children }: {
  at: number; x: Animated.Value; step: number; size: number; depth: number; children: ReactNode;
}) {
  const { colors } = useTheme();
  const motion = useMemo(() => {
    const follow = (outputRange: number[]) => x.interpolate({ inputRange: mirrored([0, 1, 2, 3], -1).map((d) => (at - d) * step), outputRange, extrapolate: 'clamp' });
    return {
      card: { opacity: follow(mirrored(STACK.opacity)), transform: [{ translateX: follow(mirrored(STACK.offset, -1).map((o) => o * size)) }, { scale: follow(mirrored(STACK.scale)) }] },
      veil: { opacity: follow(mirrored(STACK.veil)) },
    };
  }, [at, x, step, size]);
  return (
    <Animated.View aria-hidden={depth > 0} style={[{ position: 'absolute', width: size, height: size, zIndex: REACH - depth }, motion.card]}>
      {children}
      <Animated.View style={[{ position: 'absolute', inset: 0, borderRadius: radius.card, backgroundColor: colors.ground, pointerEvents: 'none' }, motion.veil]} />
    </Animated.View>
  );
});

/** One stop for each card: what the strip snaps to, and what a tap on a card behind reaches. */
const Stops = memo(function Stops({ count, step, onSelect }: { count: number; step: number; onSelect: (index: number) => void }) {
  return Array.from({ length: count }, (_, i) => (
    <Pressable key={i} aria-hidden focusable={false} tabIndex={-1} onPress={() => onSelect(i)}
      style={[{ width: step, height: '100%' }, Platform.OS === 'web' && ({ scrollSnapAlign: 'center' } as object)]} />
  ));
});

/**
 * A stack of square cards: one in the middle, its neighbours smaller and dimmer behind it.
 * An empty strip on top takes the swipes, and its position moves the cards, so they glide with the finger.
 */
export function ArtCarousel({ strip, count, size, width, onSelect, renderCard }: {
  strip: PagerStrip; count: number; size: number; width: number; onSelect: (index: number) => void; renderCard: (index: number) => ReactNode;
}) {
  const { x, front, track, hold, place, ref } = strip;
  const step = carouselStep(size);
  const onScroll = useMemo(() => Animated.event([{ nativeEvent: { contentOffset: { x } } }], {
    useNativeDriver: Platform.OS !== 'web',
    listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => track(e.nativeEvent.contentOffset.x),
  }), [x, track]);
  const first = Math.max(0, front - REACH);
  const shown = Array.from({ length: Math.min(count - 1, front + REACH) - first + 1 }, (_, i) => first + i);
  return (
    <View style={{ height: size, width, alignItems: 'center', overflow: 'hidden' }}>
      {shown.map((i) => (
        <StackedCard key={i} at={i} x={x} step={step} size={size} depth={Math.abs(i - front)}>{renderCard(i)}</StackedCard>
      ))}
      <Animated.ScrollView
        key={step} ref={ref as never} horizontal showsHorizontalScrollIndicator={false}
        onLayout={place} onScroll={onScroll} onScrollBeginDrag={hold} scrollEventThrottle={16}
        snapToInterval={step} decelerationRate="fast"
        style={[{ position: 'absolute', inset: 0, zIndex: REACH + 1 }, Platform.OS === 'web' && ({ scrollSnapType: 'x mandatory' } as object)]}
        contentContainerStyle={{ paddingHorizontal: (width - step) / 2 }}
      >
        <Stops count={count} step={step} onSelect={onSelect} />
      </Animated.ScrollView>
    </View>
  );
}
