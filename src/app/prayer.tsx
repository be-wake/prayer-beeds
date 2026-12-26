import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, View, useWindowDimensions } from 'react-native';
import { Arch } from '../components/art-frame';
import { Icon } from '../components/icon';
import { Header, Screen } from '../components/screen';
import { T } from '../components/text';
import { Button, Press } from '../components/ui';
import { sceneArt } from '../content/art';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';

/** A place to pray aloud. The mic is a gesture only: nothing listens, records or asks for permission. */
export default function Prayer() {
  const { completePaath } = useApp();
  const { colors, reducedMotion } = useTheme();
  const router = useRouter();
  const { height } = useWindowDimensions();
  const [praying, setPraying] = useState(false);
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!praying || reducedMotion) { pulse.setValue(0); return; }
    const loop = Animated.loop(Animated.sequence([1, 0].map((toValue) => Animated.timing(pulse, { toValue, duration: 1600, useNativeDriver: true }))));
    loop.start();
    return () => loop.stop();
  }, [praying, reducedMotion, pulse]);
  const archHeight = Math.min(290, height * 0.33);
  return (
    <Screen header={<Header title="Prayer" hindi="प्रार्थना" />} contentStyle={{ alignItems: 'center' }}
      footer={<Button label="Mark this paath complete" onPress={() => { completePaath(); router.replace('/done'); }} />}>
      <View style={{ marginTop: 24 }}><Arch source={sceneArt.shrine} label="Hanuman at his shrine" width={archHeight * 0.8} height={archHeight} /></View>
      <T kind="h2" center style={{ marginTop: 24 }}>Say your prayers to Hanuman</T>
      <T center color={colors.muted} style={{ marginTop: 4, maxWidth: 290 }}>{praying ? 'Take your time. Speak from the heart.' : 'Tap the mic and offer a few words of your own.'}</T>
      <View style={{ width: 132, height: 132, alignItems: 'center', justifyContent: 'center', marginTop: 8 }}>
        {[1.12, 1.4].map((grow, i) => (
          <Animated.View key={grow} style={{ position: 'absolute', width: 84, height: 84, borderRadius: 42, borderWidth: 1.5, borderColor: colors.gold, opacity: praying ? 1 - i * 0.4 : 0.35, transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [1.1 + i * 0.2, grow + 0.12] }) }] }} />
        ))}
        <Press aria-label={praying ? 'Finish praying' : 'Begin praying'} aria-pressed={praying} onPress={() => setPraying(!praying)}
          style={{ width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: praying ? colors.action : colors.card, borderWidth: 1.5, borderColor: colors.gold }}>
          <Icon name="mic" size={30} color={praying ? '#FFFFFF' : colors.actionText} />
        </Press>
      </View>
      <T kind="small" center>Your prayer is never recorded or saved.</T>
    </Screen>
  );
}
