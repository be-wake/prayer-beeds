import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Image, Text, View } from 'react-native';
import { Lotus } from '../components/flowers';
import { T } from '../components/text';
import { sceneArt } from '../content/art';
import { useApp } from '../state/app-state';
import { font } from '../theme/fonts';
import { art } from '../theme/tokens';

/** Splash: red cloth with rows of राम and the gold logo. */
export default function Splash() {
  const { data } = useApp();
  const router = useRouter();
  useEffect(() => {
    const timer = setTimeout(() => router.replace(data.onboarded ? '/home' : '/intro'), 1600);
    return () => clearTimeout(timer);
  }, [data.onboarded, router]);
  return (
    <View style={{ flex: 1, backgroundColor: art.splash, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <StatusBar style="light" />
      <View aria-hidden style={{ position: 'absolute', inset: 0, opacity: 0.13 }}>
        {Array.from({ length: 30 }, (_, i) => (
          <Text key={i} numberOfLines={1} ellipsizeMode="clip" style={{ fontFamily: font.hindi, fontSize: 18, lineHeight: 34, color: art.goldLight, marginLeft: i % 2 ? -22 : 0 }}>{'राम  '.repeat(18)}</Text>
        ))}
      </View>
      <View style={{ width: 168, height: 168, borderRadius: 84, borderWidth: 2, borderColor: art.gold, backgroundColor: '#8E2A10', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        {sceneArt.splash ? <Image source={sceneArt.splash} style={{ width: '100%', height: '100%' }} /> : <Lotus size={104} />}
      </View>
      {/* Solid cloth behind the name so the rows of राम do not run through it. */}
      <View style={{ alignItems: 'center', marginTop: 20, paddingHorizontal: 18, paddingVertical: 8, backgroundColor: art.splash }}>
        <T lang="hi" color={art.goldLight} style={{ fontFamily: font.hindi, fontSize: 34, lineHeight: 50 }}>हनुमान चालीसा</T>
        <T kind="title" color={art.gold}>Hanuman Chalisa</T>
      </View>
    </View>
  );
}
