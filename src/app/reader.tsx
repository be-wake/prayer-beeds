import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ArtCarousel, carouselStep } from '../components/art-carousel';
import { ArtFrame } from '../components/art-frame';
import { ChalisaScroll } from '../components/chalisa-scroll';
import { FlowerProgress } from '../components/flowers';
import { MeaningPanel } from '../components/meaning';
import { Header, Screen } from '../components/screen';
import { TanpuraControls } from '../components/tanpura-controls';
import { Button, StepButton } from '../components/ui';
import { artForLine } from '../content/art';
import { linePlace, LINES, VERSES, verseName } from '../content/chalisa';
import { dayKey } from '../lib/dates';
import { lineToResume } from '../state/app-data';
import { useApp } from '../state/app-state';
import { useLinePager } from '../state/use-line-pager';
import { useTanpura } from '../state/use-tanpura';
import { useTheme } from '../theme/theme';
import { MAX_WIDTH } from '../theme/tokens';

/** The meaning covers this much of the text, so the line being read stays in sight above it. */
const MEANING_SHARE = 0.72;

export default function Reader() {
  const { data, update } = useApp();
  const { colors, reducedMotion } = useTheme();
  const { fresh } = useLocalSearchParams<{ fresh?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const tanpura = useTanpura();
  const window = useWindowDimensions();
  const width = Math.min(window.width, MAX_WIDTH);
  // The art keeps to under a quarter of the screen: the verses come first.
  const size = Math.round(Math.min(200, width * 0.48, window.height * 0.22));

  const [start] = useState(() => (fresh ? 0 : lineToResume(data, new Date())));
  const { index, go, strip } = useLinePager({ count: LINES.length, step: carouselStep(size), start, animated: !reducedMotion });
  const { verseIndex } = LINES[index];
  const verse = VERSES[verseIndex];
  const last = index === LINES.length - 1;

  const [textHeight, setTextHeight] = useState(0);
  const [meaning, setMeaning] = useState(false);
  const closeMeaning = useCallback(() => setMeaning(false), []);

  // A light tick on each page turn, and remember the place for today.
  const seen = useRef(index);
  useEffect(() => {
    if (seen.current === index) return;
    seen.current = index;
    if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
    const timer = setTimeout(() => update({ resume: { day: dayKey(new Date()), line: index } }), 250);
    return () => clearTimeout(timer);
  }, [index, update]);

  const renderCard = useCallback((i: number) => {
    const line = LINES[i];
    const of = VERSES[line.verseIndex];
    return <ArtFrame source={artForLine(i)} label={`${verseName(of)}, ${linePlace(of, line.lineIndex)}`} size={size} verse={line.text.split(' ').slice(0, 2).join(' ')} />;
  }, [size]);

  return (
    <Screen scroll={false} header={<Header title={verseName(verse)} detail={`Verse ${verseIndex + 1} of ${VERSES.length}`} right={<TanpuraControls tanpura={tanpura} />} />}>
      <View style={{ paddingHorizontal: 12, paddingVertical: 6 }}><FlowerProgress reached={verseIndex + 1} /></View>
      <ArtCarousel strip={strip} count={LINES.length} size={size} width={width} onSelect={go} renderCard={renderCard} />
      <View style={styles.text} onLayout={(e) => setTextHeight(e.nativeEvent.layout.height)}>
        <ChalisaScroll index={index} animated={!reducedMotion} onMove={go} />
        <MeaningPanel verse={verse} height={Math.round(textHeight * MEANING_SHARE)} open={meaning} onClose={closeMeaning} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingTop: 8, paddingBottom: insets.bottom + 10, borderTopWidth: 1, borderTopColor: colors.divider, backgroundColor: colors.ground }}>
        <StepButton to="previous" label="Previous line" disabled={index === 0} onPress={() => go(index - 1)} />
        <Button kind="secondary" label="Meaning" expanded={meaning} style={{ flex: 1, paddingHorizontal: 4 }} onPress={() => setMeaning(!meaning)} />
        {last
          ? <Button label="Offer your prayer" style={{ paddingHorizontal: 8 }} onPress={() => router.replace('/prayer')} />
          : <StepButton to="next" label="Next line" onPress={() => go(index + 1)} />}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // `clip` (web) stops the lowered meaning from making the page scrollable.
  text: { flex: 1, marginTop: 8, overflow: Platform.OS === 'web' ? ('clip' as 'hidden') : 'hidden' },
});
