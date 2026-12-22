import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState, type PropsWithChildren, type ReactNode } from 'react';
import { ActivityIndicator, Animated, Modal, Pressable, ScrollView, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '../state/app-state';
import { goldEdge, MAX_WIDTH, radius, shadow, space } from '../theme/tokens';
import { Icon, type IconName } from './icon';
import { T } from './text';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Every button and card presses to 97%. */
export function Press({ style, children, ...props }: Omit<PressableProps, 'style' | 'children'> & { style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  const { reducedMotion } = useApp();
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

type ButtonKind = 'primary' | 'learning' | 'secondary' | 'text';
export function Button({ label, kind = 'primary', size = 'large', disabled, loading, onPress, style }: {
  label: string; kind?: ButtonKind; size?: 'large' | 'medium' | 'small'; disabled?: boolean; loading?: boolean;
  onPress: () => void; style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useApp();
  const [pressed, setPressed] = useState(false);
  const fill = {
    primary: pressed ? colors.actionPressed : colors.action,
    learning: pressed ? colors.tealPressed : colors.teal,
    secondary: pressed ? colors.deep : colors.card,
    text: 'transparent',
  }[kind];
  const ink = { primary: '#FFFFFF', learning: '#FFFFFF', secondary: colors.actionText, text: colors.muted }[kind];
  return (
    <Press
      disabled={disabled || loading}
      aria-disabled={disabled || loading}
      aria-label={label}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        {
          height: { large: 54, medium: 44, small: 36 }[size], borderRadius: radius.button, backgroundColor: fill,
          borderWidth: kind === 'secondary' ? 1 : 0, borderColor: colors.gold,
          alignItems: 'center', justifyContent: 'center', paddingHorizontal: size === 'large' ? 20 : 14,
          opacity: disabled ? 0.42 : 1,
        },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={ink} /> : (
        <T kind="button" color={ink} style={size !== 'large' && { fontSize: size === 'medium' ? 14 : 13 }}>{label}</T>
      )}
    </Press>
  );
}

export function IconButton({ icon, label, kind = 'plain', onPress, disabled, size = 44, active }: {
  icon: IconName; label: string; kind?: 'go' | 'learn' | 'outline' | 'close' | 'plain'; onPress: () => void;
  disabled?: boolean; size?: number; active?: boolean;
}) {
  const { colors } = useApp();
  const fill = { go: colors.action, learn: colors.teal, outline: colors.card, close: colors.deep, plain: 'transparent' }[kind];
  const ink = { go: '#FFFFFF', learn: '#FFFFFF', outline: colors.actionText, close: colors.ink, plain: active ? colors.tealText : colors.ink }[kind];
  return (
    <Press aria-label={label} aria-disabled={disabled} disabled={disabled} onPress={onPress} hitSlop={size < 44 ? 6 : 0}
      style={{ width: size, height: size, borderRadius: radius.full, backgroundColor: fill, borderWidth: kind === 'outline' ? 1 : 0, borderColor: colors.gold, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.42 : 1 }}>
      <Icon name={icon} size={20} color={ink} />
    </Press>
  );
}

/** Light parchment card with the 1.5 px gold gradient edge. */
export function Card({ children, style, padded = true }: PropsWithChildren<{ style?: StyleProp<ViewStyle>; padded?: boolean }>) {
  const { colors } = useApp();
  return (
    <LinearGradient {...goldEdge} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={[{ borderRadius: radius.card, padding: 1.5 }, shadow.card]}>
      <View style={[{ flexGrow: 1, borderRadius: radius.card - 1.5, backgroundColor: colors.card, overflow: 'hidden' }, padded && { paddingVertical: 16, paddingHorizontal: 18 }, style]}>
        {children}
      </View>
    </LinearGradient>
  );
}

export function SectionHeader({ title, hindi, action }: { title: string; hindi: string; action?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.sectionTop, marginBottom: space.sectionBottom }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8, flexShrink: 1, flexWrap: 'wrap' }}>
        <T kind="section">{title}</T>
        <T kind="hindi">{hindi}</T>
      </View>
      {action}
    </View>
  );
}

export function Chip({ label, selected, onPress, style }: { label: string; selected: boolean; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  const { colors } = useApp();
  return (
    <Press onPress={onPress} aria-pressed={selected} aria-label={label} hitSlop={2}
      style={[{ minWidth: 44, height: 40, paddingHorizontal: 12, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: selected ? colors.action : colors.gold, backgroundColor: selected ? colors.action : colors.card }, style]}>
      <T kind="strong" color={selected ? '#FFFFFF' : colors.ink} style={{ fontSize: 14 }}>{label}</T>
    </Press>
  );
}

export function Tag({ label, tone = 'learn' }: { label: string; tone?: 'learn' | 'action' }) {
  const { colors } = useApp();
  return (
    <View style={{ height: 24, paddingHorizontal: 10, borderRadius: radius.chip, justifyContent: 'center', alignSelf: 'flex-start', backgroundColor: tone === 'learn' ? colors.tealTint : colors.actionTint }}>
      <T kind="strong" color={tone === 'learn' ? colors.tealText : colors.actionText} style={{ fontSize: 12, lineHeight: 16 }}>{label}</T>
    </View>
  );
}

export function Row({ title, detail, icon, onPress, trailing, first, disabled }: {
  title: string; detail?: string; icon?: IconName; onPress?: () => void; trailing?: ReactNode; first?: boolean; disabled?: boolean;
}) {
  const { colors } = useApp();
  const content = (
    <>
      {icon && <Icon name={icon} size={22} color={colors.actionText} />}
      <View style={{ flex: 1, opacity: disabled ? 0.55 : 1 }}>
        <T kind="strong">{title}</T>
        {detail ? <T kind="small">{detail}</T> : null}
      </View>
      {trailing ?? (onPress && <Icon name="chevron" size={18} color={colors.caption} />)}
    </>
  );
  const style: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 10, borderTopWidth: first ? 0 : 1, borderTopColor: colors.divider };
  return onPress ? <Press onPress={onPress} aria-label={title} style={style}>{content}</Press> : <View style={style}>{content}</View>;
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  const { colors } = useApp();
  return (
    <Pressable role="switch" aria-checked={on} aria-label={label} hitSlop={8} onPress={() => onChange(!on)}
      style={{ width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: on ? colors.action : colors.deep, borderWidth: 1, borderColor: on ? colors.action : colors.gold, alignItems: on ? 'flex-end' : 'flex-start' }}>
      <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: on ? '#FFFFFF' : colors.caption }} />
    </Pressable>
  );
}

export function ProgressBar({ value, label, tone = 'action' }: { value: number; label: string; tone?: 'action' | 'learn' }) {
  const { colors } = useApp();
  return (
    <View role="progressbar" aria-label={label} aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} style={{ height: 8, borderRadius: 4, backgroundColor: colors.deep, overflow: 'hidden' }}>
      <View style={{ width: `${value * 100}%`, height: '100%', borderRadius: 4, backgroundColor: tone === 'learn' ? colors.tealFill : colors.action }} />
    </View>
  );
}

/** Bottom sheet, 16 px top corners. */
export function Sheet({ open, onClose, title, hindi, children }: PropsWithChildren<{ open: boolean; onClose: () => void; title: string; hindi?: string }>) {
  const { colors, reducedMotion } = useApp();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType={reducedMotion ? 'none' : 'slide'} onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center' }}>
        <Pressable aria-label="Close" onPress={onClose} style={{ position: 'absolute', inset: 0, backgroundColor: colors.scrim }} />
        <View style={{ width: '100%', maxWidth: MAX_WIDTH, maxHeight: '85%', backgroundColor: colors.card, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet, paddingTop: 14, paddingBottom: insets.bottom + 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: space.side, paddingBottom: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
              <T kind="section">{title}</T>
              {hindi && <T kind="hindi">{hindi}</T>}
            </View>
            <IconButton icon="close" label="Close" kind="close" onPress={onClose} />
          </View>
          <ScrollView contentContainerStyle={{ paddingHorizontal: space.side, gap: 14 }}>{children}</ScrollView>
        </View>
      </View>
    </Modal>
  );
}

