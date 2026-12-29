import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, Platform, StyleSheet, View, useWindowDimensions } from 'react-native';
import { ArtFrame } from '../components/art-frame';
import { ChalisaScroll } from '../components/chalisa-scroll';
import { FlowerProgress } from '../components/flowers';
import { DRAWER_PEEK, MeaningDrawer } from '../components/meaning';
import { Header, Screen } from '../components/screen';
import { TanpuraControls } from '../components/tanpura-controls';
import { T } from '../components/text';
import { Button, IconButton } from '../components/ui';
import { artForLine } from '../content/art';
import { linePlace, LINES, VERSES, verseName, type Line } from '../content/chalisa';
import { dayKey } from '../lib/dates';
import { lineToResume } from '../state/app-data';
import { useApp } from '../state/app-state';
import { useBackCloses } from '../state/use-back-closes';
import { useLinePager } from '../state/use-line-pager';
import { prayerAfter, usePaathEnd } from '../state/use-paath-end';
import { useStayAwakeReading } from '../state/use-stay-awake';
import { useTanpura } from '../state/use-tanpura';
import { useTheme } from '../theme/theme';
import { MAX_WIDTH } from '../theme/tokens';

const GAP = 12;
/** The picture's share of the screen height. The verses get the rest. */
const ART_SHARE = 0.24;

const Page = memo(function Page({ line, index, size }: { line: Line; index: number; size: number }) {
  const verse = VERSES[line.verseIndex];
  return (
    <View style={[{ width: size, marginRight: GAP }, Platform.OS === 'web' && ({ scrollSnapAlign: 'center' } as object)]}>
      <ArtFrame source={artForLine(index)} label={`${verseName(verse)}, line ${line.lineIndex + 1}`} size={size} verse={line.text.split(' ').slice(0, 2).join(' ')} />
    </View>
  );
});

export default function Reader() {
  const { data, update } = useApp();
  const { colors, reducedMotion } = useTheme();
  const { fresh } = useLocalSearchParams<{ fresh?: string }>();
  const router = useRouter();
  const tanpura = useTanpura();
  const window = useWindowDimensions();
  const width = Math.min(window.width, MAX_WIDTH);
  const size = Math.round(Math.min(240, width - 80, window.height * ART_SHARE));
  const step = size + GAP;

  const [start] = useState(() => (fresh ? 0 : lineToResume(data, new Date())));
  const { index, go, jump, listKey, listProps } = useLinePager<Line>({ count: LINES.length, step, start, animated: !reducedMotion });
  const { verseIndex, lineIndex } = LINES[index];
  const verse = VERSES[verseIndex];
  const last = index === LINES.length - 1;
  useStayAwakeReading(index);
  // Someone brought back to the very last line has nothing left to read; the usual time applies to them.
  const counted = usePaathEnd({ atEnd: last, continued: start > 0 && start < LINES.length - 1 });
  const [meaning, setMeaning] = useState(false);
  const closeMeaning = useCallback(() => setMeaning(false), []);
  useBackCloses(meaning, closeMeaning);

  // A light tick on each page turn, and remember the place for today.
  const seen = useRef(index);
  useEffect(() => {
    if (seen.current === index) return;
    seen.current = index;
    if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
    if (counted) return; // this paath is done; there is no place to keep
    const timer = setTimeout(() => update({ resume: { day: dayKey(new Date()), line: index } }), 250);
    return () => clearTimeout(timer);
  }, [index, update, counted]);

  return (
    <Screen scroll={false} header={<Header onBack={meaning ? closeMeaning : undefined} title={verseName(verse)} detail={linePlace(verse, lineIndex)} right={<TanpuraControls tanpura={tanpura} />} />}>
      <View style={{ paddingHorizontal: 12, paddingVertical: 12 }}><FlowerProgress reached={verseIndex + 1} /></View>
      <FlatList testID="pictures"
        key={listKey} {...listProps} data={LINES} horizontal showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item, index: i }) => <Page line={item} index={i} size={size} />}
        initialNumToRender={3} windowSize={5}
        decelerationRate="fast" disableIntervalMomentum
        scrollEventThrottle={16}
        style={[{ flexGrow: 0 }, Platform.OS === 'web' && ({ scrollSnapType: 'x mandatory' } as object)]}
        contentContainerStyle={{ paddingLeft: (width - size) / 2, paddingRight: (width - size) / 2 - GAP }}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10 }}>
        <IconButton icon="back" kind="outline" label="Previous line" disabled={index === 0} onPress={() => go(index - 1)} />
        <T kind="strong" color={colors.tealText} style={{ fontSize: 13 }}>{`Verse ${verseIndex + 1} of ${VERSES.length}`}</T>
        {last
          ? <Button size="medium" label="Offer your prayer" onPress={() => router.replace(prayerAfter('reader', counted))} />
          : <IconButton icon="forward" kind="go" label="Next line" onPress={() => go(index + 1)} />}
      </View>
      <ChalisaScroll index={index} animated={!reducedMotion} bottom={DRAWER_PEEK} onMove={jump} />
      <View style={styles.drawerLayer}>
        <MeaningDrawer open={meaning} onOpen={setMeaning} verse={verse} height={Math.round(window.height * 0.66)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Taps pass through to the reader. `clip` (web) stops the lowered drawer from making the page scrollable.
  drawerLayer: { position: 'absolute', inset: 0, pointerEvents: 'box-none', overflow: Platform.OS === 'web' ? ('clip' as 'hidden') : 'hidden' },
});
