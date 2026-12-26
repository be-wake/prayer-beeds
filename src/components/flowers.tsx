import { memo, useEffect, useRef } from 'react';
import { Animated, View, useWindowDimensions } from 'react-native';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { VERSES } from '../content/chalisa';
import { useTheme } from '../theme/theme';
import { art, motion } from '../theme/tokens';

const PETALS = [[10, 4.6], [15.1, 8.3], [13.2, 14.4], [6.8, 14.4], [4.9, 8.3]];

export function Flower({ size, fill, stroke, open }: { size: number; fill: string; stroke?: string; open: boolean }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <G fill={fill} stroke={stroke} strokeWidth={stroke ? 1 : 0}>
        {PETALS.map(([x, y]) => <Circle key={x} cx={x} cy={y} r={3.9} />)}
      </G>
      {open && <Circle cx={10} cy={10} r={2.7} fill={art.flowerCentre} />}
    </Svg>
  );
}

function Bloom({ children }: { children: React.ReactNode }) {
  const { reducedMotion } = useTheme();
  const scale = useRef(new Animated.Value(reducedMotion ? 1 : 0.6)).current;
  useEffect(() => {
    Animated.timing(scale, { toValue: 1, duration: motion.bloom, useNativeDriver: true }).start();
  }, [scale]);
  return <Animated.View style={{ transform: [{ scale }] }}>{children}</Animated.View>;
}

/** 43 flowers, one per verse: lotus pink for dohas, marigold for chaupais. */
export const FlowerProgress = memo(function FlowerProgress({ reached }: { reached: number }) {
  const { colors } = useTheme();
  const narrow = useWindowDimensions().width < 380;
  const sizes = narrow ? [10, 7] : [11, 8];
  return (
    <View
      role="progressbar"
      aria-label={`Verse ${reached} of ${VERSES.length}`}
      aria-valuenow={reached}
      aria-valuemin={0}
      aria-valuemax={VERSES.length}
      style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
    >
      {VERSES.map((verse, i) => {
        const doha = verse.kind === 'doha';
        const flower = i < reached
          ? <Flower size={sizes[doha ? 0 : 1]} fill={doha ? art.lotus : art.marigold} open />
          : <Flower size={sizes[doha ? 0 : 1]} fill={colors.card} stroke={colors.gold} open={false} />;
        return i === reached - 1 ? <Bloom key={`${verse.id}-now`}>{flower}</Bloom> : <View key={verse.id}>{flower}</View>;
      })}
    </View>
  );
});

export function Lotus({ size = 30 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M5.6 5.2C8.6 6.8 10.6 10 11.4 15.2C7.9 13.2 5.9 10 5.6 5.2Z" fill={art.lotusLight} />
      <Path d="M18.4 5.2C15.4 6.8 13.4 10 12.6 15.2C16.1 13.2 18.1 10 18.4 5.2Z" fill={art.lotusLight} />
      <Path d="M2.6 9.4C7.2 9.8 10.4 12.6 12 16.2C7.4 16.4 3.8 13.8 2.6 9.4Z" fill={art.lotus} />
      <Path d="M21.4 9.4C16.8 9.8 13.6 12.6 12 16.2C16.6 16.4 20.2 13.8 21.4 9.4Z" fill={art.lotus} />
      <Path d="M12 3.4C14.8 7 14.8 11.8 12 16.2C9.2 11.8 9.2 7 12 3.4Z" fill={art.lotusDeep} />
      <Path d="M4.6 17.4Q12 21.4 19.4 17.4Q12 19.2 4.6 17.4Z" fill={art.tulsi} />
    </Svg>
  );
}

/** A grace day: a tulsi leaf holds the place. */
export function TulsiLeaf({ size = 30 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 3C17 7 18 13 12 20C6 13 7 7 12 3Z" fill={art.tulsi} />
      <Path d="M12 6V22" stroke="#8FD3C8" strokeWidth={1.2} strokeLinecap="round" />
    </Svg>
  );
}

export function Bud({ size = 30, today = false }: { size?: number; today?: boolean }) {
  const { colors } = useTheme();
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path d="M12 22V16.5" stroke={art.stem} strokeWidth={1.4} strokeLinecap="round" />
      <Path d="M12 4.2C15.6 7.8 15.8 12.8 12 16.8C8.2 12.8 8.4 7.8 12 4.2Z" fill={colors.card} stroke={today ? colors.sindoor : colors.gold} strokeWidth={1.3} strokeDasharray={today ? '2 2' : undefined} />
      <Path d="M12 16.8C9.6 16.2 8 14.6 7.4 12.4C9.2 13.6 10.6 14.6 12 16.8Z" fill={art.sepal} />
      <Path d="M12 16.8C14.4 16.2 16 14.6 16.6 12.4C14.8 13.6 13.4 14.6 12 16.8Z" fill={art.sepal} />
    </Svg>
  );
}
