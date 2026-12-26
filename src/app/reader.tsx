import * as Haptics from 'expo-haptics';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { FlatList, Platform, ScrollView, StyleSheet, View, useWindowDimensions, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { ArtFrame } from '../components/art-frame';
import { FlowerProgress } from '../components/flowers';
import { DRAWER_PEEK, MeaningDrawer } from '../components/meaning';
import { Header, Screen } from '../components/screen';
import { TanpuraControls } from '../components/tanpura-controls';
import { T } from '../components/text';
import { Button, IconButton } from '../components/ui';
import { VerseLines } from '../components/verse-lines';
import { artForLine } from '../content/art';
import { LINES, VERSES, verseName, type Line } from '../content/chalisa';
import { dayKey } from '../lib/dates';
import { useApp } from '../state/app-state';
import { useTanpura } from '../state/use-tanpura';
import { MAX_WIDTH } from '../theme/tokens';

const GAP = 12;

const Page = memo(function Page({ line, index, size }: { line: Line; index: number; size: number }) {
  const verse = VERSES[line.verseIndex];
  return (
    <View style={[{ width: size, marginRight: GAP }, Platform.OS === 'web' && ({ scrollSnapAlign: 'center' } as object)]}>
      <ArtFrame source={artForLine(index)} label={`${verseName(verse)}, line ${line.lineIndex + 1}`} size={size} verse={verse.lines[line.lineIndex].split(' ').slice(0, 2).join(' ')} />
    </View>
  );
});

export default function Reader() {
  const { data, colors, update, reducedMotion } = useApp();
  const { fresh } = useLocalSearchParams<{ fresh?: string }>();
  const router = useRouter();
  const tanpura = useTanpura();
  const window = useWindowDimensions();
  const width = Math.min(window.width, MAX_WIDTH);
  const size = Math.round(Math.min(310, width - 80, window.height * 0.37));
  const step = size + GAP;

  const [start] = useState(() => (!fresh && data.resume?.day === dayKey(new Date()) ? data.resume.line : 0));
  const [index, setIndex] = useState(start);
  const list = useRef<FlatList<Line>>(null);
  const lines = useRef<ComponentRef<typeof ScrollView>>(null);
  const { verseIndex, lineIndex } = LINES[index];
  const verse = VERSES[verseIndex];
  const last = index === LINES.length - 1;

  const go = (to: number) => {
    if (to < 0 || to >= LINES.length) return;
    list.current?.scrollToOffset({ offset: to * step, animated: !reducedMotion });
  };
  // Turning an iPad or resizing a window changes the page width, and the old scroll position
  // would then be read as a different line. The list starts afresh at the same line instead,
  // and its scroll events are ignored until it has settled there.
  const startAt = useMemo(() => index, [step]); // eslint-disable-line react-hooks/exhaustive-deps
  const settling = useRef(false);
  const lastStep = useRef(step);
  useLayoutEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    settling.current = true;
    const done = setTimeout(() => { settling.current = false; }, 400);
    return () => clearTimeout(done);
  }, [step]);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (settling.current) return;
    const at = Math.round(e.nativeEvent.contentOffset.x / step);
    setIndex(Math.min(LINES.length - 1, Math.max(0, at)));
  }, [step]);

  // Four-line dohas can be taller than the space: keep the current half in view.
  useEffect(() => {
    if (lineIndex >= 2) lines.current?.scrollToEnd({ animated: !reducedMotion });
    else lines.current?.scrollTo({ y: 0, animated: !reducedMotion });
  }, [verseIndex, lineIndex, reducedMotion]);

  // A light tick on each page turn, and remember the place for today.
  const seen = useRef(index);
  useEffect(() => {
    if (seen.current === index) return;
    seen.current = index;
    if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
    const timer = setTimeout(() => update({ resume: { day: dayKey(new Date()), line: index } }), 250);
    return () => clearTimeout(timer);
  }, [index, update]);

  return (
    <Screen scroll={false} header={<Header title={verseName(verse)} detail={`Line ${lineIndex + 1} of ${verse.lines.length}`} right={<TanpuraControls tanpura={tanpura} />} />}>
      <View style={{ paddingHorizontal: 12, paddingVertical: 12 }}><FlowerProgress reached={verseIndex + 1} /></View>
      <FlatList
        key={step} ref={list} data={LINES} horizontal showsHorizontalScrollIndicator={false}
        keyExtractor={(_, i) => String(i)}
        renderItem={({ item, index: i }) => <Page line={item} index={i} size={size} />}
        getItemLayout={(_, i) => ({ length: step, offset: step * i, index: i })}
        initialScrollIndex={startAt} initialNumToRender={3} windowSize={5}
        snapToInterval={step} decelerationRate="fast" disableIntervalMomentum
        onScroll={onScroll} scrollEventThrottle={16}
        style={[{ flexGrow: 0 }, Platform.OS === 'web' && ({ scrollSnapType: 'x mandatory' } as object)]}
        contentContainerStyle={{ paddingLeft: (width - size) / 2, paddingRight: (width - size) / 2 - GAP }}
      />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 10 }}>
        <IconButton icon="back" kind="outline" label="Previous line" disabled={index === 0} onPress={() => go(index - 1)} />
        <T kind="strong" color={colors.tealText} style={{ fontSize: 13 }}>{`Verse ${verseIndex + 1} of ${VERSES.length}`}</T>
        {last
          ? <Button size="medium" label="Offer your prayer" onPress={() => router.replace('/prayer')} />
          : <IconButton icon="forward" kind="go" label="Next line" onPress={() => go(index + 1)} />}
      </View>
      <ScrollView ref={lines} style={{ flex: 1, marginBottom: DRAWER_PEEK }} contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 8, gap: 10 }}>
        <VerseLines verse={verse} current={lineIndex} onSelect={(i) => go(index - lineIndex + i)} />
      </ScrollView>
      <View style={styles.drawerLayer}>
        <MeaningDrawer verse={verse} height={Math.round(window.height * 0.66)} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Taps pass through to the reader. `clip` (web) stops the lowered drawer from making the page scrollable.
  drawerLayer: { position: 'absolute', inset: 0, pointerEvents: 'box-none', overflow: Platform.OS === 'web' ? ('clip' as 'hidden') : 'hidden' },
});
