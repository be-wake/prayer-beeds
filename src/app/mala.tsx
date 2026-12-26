import { Redirect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, View } from 'react-native';
import { Bead } from '../components/mala/bead';
import { Header, Screen } from '../components/screen';
import { TanpuraControls } from '../components/tanpura-controls';
import { T } from '../components/text';
import { Button, Card, ProgressBar } from '../components/ui';
import { VerseLines } from '../components/verse-lines';
import { VERSES, verseName } from '../content/chalisa';
import { dayKey } from '../lib/dates';
import { malaOpensIn, placeAfterPress } from '../lib/mala';
import { malaPlace } from '../state/app-data';
import { useApp } from '../state/app-state';
import { useTanpura } from '../state/use-tanpura';
import { useTheme } from '../theme/theme';

/** Room left above the verse to recite, so the one before it stays in sight. */
const ABOVE = 90;

/** The Chalisa from memory: 43 flowers, each with only its verse's first words. */
export default function Mala() {
  const { data, now, access, update } = useApp();
  const { reducedMotion } = useTheme();
  const router = useRouter();
  const tanpura = useTanpura();
  const place = malaPlace(data, now);
  const done = place >= VERSES.length;
  const [shown, setShown] = useState<number | null>(null);

  const list = useRef<ComponentRef<typeof ScrollView>>(null);
  const tops = useRef<number[]>([]);
  const target = useRef(place);
  target.current = place;
  const settled = useRef(false);
  const bring = useCallback((animated: boolean) => {
    const y = tops.current[target.current];
    if (y !== undefined) list.current?.scrollTo({ y: Math.max(0, y - ABOVE), animated });
  }, []);
  useEffect(() => { if (settled.current) bring(!reducedMotion); }, [place, bring, reducedMotion]);
  const onLayout = useCallback((index: number, y: number) => { tops.current[index] = y; }, []);
  // Opens at the place the reader left.
  const onContentSizeChange = useCallback(() => { if (!settled.current) { settled.current = true; bring(false); } }, [bring]);

  const recitedTo = useCallback((next: (from: number) => number) => {
    setShown(null);
    update((d) => { const today = new Date(); return { ...d, mala: { day: dayKey(today), verses: next(malaPlace(d, today)) } }; });
  }, [update]);
  const onPress = useCallback((index: number) => recitedTo((from) => placeAfterPress(from, index)), [recitedTo]);
  const hide = useCallback(() => setShown(null), []);

  if (!access.full || malaOpensIn(data.paathCount) > 0) return <Redirect href="/quiz" />;
  return (
    <Screen scroll={false}
      header={<><Header title="Mala paath" detail={`${place} of ${VERSES.length} verses`} right={<TanpuraControls tanpura={tanpura} />} /><ProgressBar label="Verses recited" value={place / VERSES.length} /></>}
      footer={done ? <Button label="Offer your prayer" onPress={() => router.replace('/prayer')} /> : (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button kind="secondary" label={shown === place ? 'Hide verse' : 'Show verse'} expanded={shown === place} style={{ flex: 1, paddingHorizontal: 6 }} onPress={() => setShown(shown === place ? null : place)} />
          <Button label="Recited" style={{ flex: 1, paddingHorizontal: 6 }} onPress={() => recitedTo((from) => Math.min(from + 1, VERSES.length))} />
        </View>
      )}>
      <View style={{ flex: 1 }}>
        <ScrollView ref={list} onContentSizeChange={onContentSizeChange} contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}>
          <T kind="small" center style={{ marginVertical: 12 }}>Recite each verse from its first words. Forgotten one? Hold its flower.</T>
          {VERSES.map((verse, i) => (
            <Bead key={verse.id} index={i} recited={i < place} current={i === place} onPress={onPress} onHold={setShown} onRelease={hide} onLayout={onLayout} />
          ))}
        </ScrollView>
        {shown !== null && VERSES[shown] && (
          <View style={{ position: 'absolute', left: 16, right: 16, bottom: 8, pointerEvents: 'none' }}>
            <Card>
              <T kind="strong" center>{verseName(VERSES[shown])}</T>
              <VerseLines verse={VERSES[shown]} />
            </Card>
          </View>
        )}
      </View>
    </Screen>
  );
}
