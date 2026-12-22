import { useEffect, useRef } from 'react';
import { Animated, Image, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';
import { useApp } from '../state/app-state';
import { motion, radius } from '../theme/tokens';
import { Lotus } from './flowers';
import { T, VerseText } from './text';

/** Square verse art: always whole, nothing laid over it. Shows a quiet lotus until the painting is added. */
export function ArtFrame({ source, label, size, caption, verse }: { source?: ImageSourcePropType; label: string; size: number; caption?: string; verse?: string }) {
  const { colors } = useApp();
  return (
    <View role="img" aria-label={source ? label : `${label}. Painting to come`} style={{ width: size, height: size, borderRadius: radius.card, overflow: 'hidden', backgroundColor: colors.artCream, borderWidth: 1.5, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center' }}>
      {source ? <Image source={source} resizeMode="contain" style={{ width: '100%', height: '100%' }} /> : <Placeholder size={size} caption={caption} verse={verse} />}
    </View>
  );
}

function Placeholder({ size, caption, verse }: { size: number; caption?: string; verse?: string }) {
  const { colors } = useApp();
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: '88%', height: '88%', borderWidth: 1, borderColor: colors.divider, borderRadius: radius.chip, gap: 6 }}>
      <Lotus size={size * 0.34} />
      {caption && <T kind="title" color={colors.actionText}>{caption}</T>}
      {verse && <VerseText center color={colors.actionText} scale={size / 190}>{verse}</VerseText>}
    </View>
  );
}

/** The temple-doorway window. Illustrations here may be cropped to fill it. */
export function Arch({ source, label, width, height, drift, children, style }: {
  source?: ImageSourcePropType; label?: string; width: number; height: number; drift?: boolean; children?: React.ReactNode; style?: StyleProp<ViewStyle>;
}) {
  const { colors, reducedMotion } = useApp();
  const scale = useRef(new Animated.Value(1)).current;
  const moving = !!drift && !!source && !reducedMotion;
  useEffect(() => {
    if (!moving) return;
    const half = (toValue: number) => Animated.timing(scale, { toValue, duration: motion.kenBurns, useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([half(1.07), half(1)]));
    loop.start();
    return () => loop.stop();
  }, [moving, scale]);
  return (
    <View role={label ? 'img' : undefined} aria-label={label} style={[{ width, height, borderTopLeftRadius: width / 2, borderTopRightRadius: width / 2, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, overflow: 'hidden', borderWidth: 1.5, borderColor: colors.gold, backgroundColor: colors.artCream, alignItems: 'center', justifyContent: 'center' }, style]}>
      {source ? <Animated.Image source={source} resizeMode="cover" style={{ width: '100%', height: '100%', transform: [{ scale }] }} /> : children ?? <Lotus size={Math.min(width, height) * 0.42} />}
      <View style={{ pointerEvents: 'none', position: 'absolute', inset: 5, borderWidth: 1, borderColor: 'rgba(224, 190, 116, 0.55)', borderTopLeftRadius: width / 2, borderTopRightRadius: width / 2, borderBottomLeftRadius: 5, borderBottomRightRadius: 5 }} />
    </View>
  );
}
