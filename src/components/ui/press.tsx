import { useRef, type ReactNode } from 'react';
import { Animated, Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Every button and card presses to 97%. */
export function Press({ style, children, ...props }: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const { reducedMotion } = useTheme();
  const scale = useRef(new Animated.Value(1)).current;
  const to = (toValue: number) => !reducedMotion && Animated.spring(scale, { toValue, speed: 40, bounciness: 4, useNativeDriver: true }).start();
  return (
    <AnimatedPressable
      role="button"
      {...props}
      onPressIn={(e) => { to(0.97); props.onPressIn?.(e); }}
      onPressOut={(e) => { to(1); props.onPressOut?.(e); }}
      style={[style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}
