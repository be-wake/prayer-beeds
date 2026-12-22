import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, Platform, Pressable, View, useWindowDimensions } from 'react-native';
import { Arch } from '../components/art-frame';
import { Screen } from '../components/screen';
import { T, VerseText } from '../components/text';
import { Button } from '../components/ui';
import { sceneArt, type SceneId } from '../content/art';
import { useApp } from '../state/app-state';
import { MAX_WIDTH } from '../theme/tokens';

const SLIDES: { scene: SceneId; hindi: string; title: string; body: string }[] = [
  { scene: 'intro1', hindi: 'चित्रित श्री हनुमान चालीसा', title: 'The Chalisa, painted verse by verse', body: 'Contemporary paintings of Hanuman lead you through all 43 verses, in the script you read best.' },
  { scene: 'intro2', hindi: 'अर्थ सहित', title: 'Know what you are saying to Hanuman', body: 'Word-by-word meanings and the stories behind each line.' },
  { scene: 'intro3', hindi: 'अगली पीढ़ी के लिए', title: 'Pass it on to your children', body: 'Gentle recall games help the lines stay in memory, for you and for them.' },
  { scene: 'intro4', hindi: 'हर दिन एक पाठ', title: 'Through hard days, one paath at a time', body: 'A quiet daily reminder, and a lotus for every day you read.' },
];

export default function Intro() {
  const { colors, reducedMotion } = useApp();
  const router = useRouter();
  const window = useWindowDimensions();
  const width = Math.min(window.width, MAX_WIDTH);
  const artHeight = Math.min(330, window.height * 0.38);
  const x = useRef(new Animated.Value(0)).current;
  const list = useRef<{ scrollTo: (o: { x: number; animated: boolean }) => void }>(null);
  const [page, setPage] = useState(0);
  const last = page === SLIDES.length - 1;

  return (
    <Screen
      wide scroll={false}
      footer={
        <>
          <View aria-label={`Page ${page + 1} of ${SLIDES.length}`} style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginBottom: 16 }}>
            {SLIDES.map((s, i) => <View key={s.scene} style={{ width: i === page ? 22 : 6, height: 6, borderRadius: 3, backgroundColor: i === page ? colors.action : colors.gold }} />)}
          </View>
          <Button label={last ? 'Begin your yatra' : 'Continue'} onPress={() => (last ? router.push('/welcome') : list.current?.scrollTo({ x: (page + 1) * width, animated: !reducedMotion }))} />
        </>
      }
    >
      <Pressable role="button" onPress={() => router.push('/welcome')} hitSlop={8} style={{ alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center', paddingHorizontal: 24 }}>
        <T kind="strong" color={colors.muted}>Skip</T>
      </Pressable>
      <Animated.ScrollView
        ref={list as never}
        horizontal pagingEnabled showsHorizontalScrollIndicator={false} scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], {
          useNativeDriver: Platform.OS !== 'web',
          listener: (e: { nativeEvent: { contentOffset: { x: number } } }) => setPage(Math.min(SLIDES.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.x / width)))),
        })}
      >
        {SLIDES.map((slide, i) => {
          // Art travels least, body text most.
          const shift = (distance: number) => reducedMotion ? {} : {
            transform: [{ translateX: x.interpolate({ inputRange: [(i - 1) * width, i * width, (i + 1) * width], outputRange: [distance, 0, -distance] }) }],
          };
          return (
            <View key={slide.scene} style={{ width, alignItems: 'center', paddingHorizontal: 24, paddingTop: 8 }}>
              <Animated.View style={shift(-56)}>
                <Arch source={sceneArt[slide.scene]} label={slide.title} width={artHeight * 0.82} height={artHeight}>
                  <IntroMotif index={i} />
                </Arch>
              </Animated.View>
              <Animated.View style={[{ marginTop: 26 }, shift(60)]}><T kind="hindi" center>{slide.hindi}</T></Animated.View>
              <Animated.View style={[{ marginTop: 4 }, shift(110)]}><T kind="h1" center>{slide.title}</T></Animated.View>
              <Animated.View style={[{ marginTop: 10, maxWidth: 320 }, shift(180)]}><T kind="lead" color={colors.muted} center>{slide.body}</T></Animated.View>
            </View>
          );
        })}
      </Animated.ScrollView>
    </Screen>
  );
}

/** Until the scenes are painted, each window shows राम or a line in several scripts. */
function IntroMotif({ index }: { index: number }) {
  const lines = [
    ['devanagari', 'tamil', 'gujarati', 'bengali', 'urdu'],
    ['devanagari', 'roman'],
    ['gurmukhi', 'telugu', 'odia', 'kannada'],
    ['devanagari'],
  ][index] as ('devanagari' | 'tamil')[];
  const text = ['जय हनुमान', 'ज्ञान गुन सागर', 'पवनसुत', 'श्री राम'][index];
  return (
    <View style={{ alignItems: 'center', gap: 4, paddingTop: 30 }}>
      {lines.map((id) => <VerseText key={id} script={id} center scale={lines.length === 1 ? 2.2 : 1.3}>{text}</VerseText>)}
    </View>
  );
}
