import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Flower } from '../components/flowers';
import { Header, Screen } from '../components/screen';
import { TanpuraControls } from '../components/tanpura-controls';
import { RomanAid, T, VerseText } from '../components/text';
import { Button, Card, Press, ProgressBar } from '../components/ui';
import { recitedLines, VERSES, verseName } from '../content/chalisa';
import { textPlace, withTextPlace } from '../state/app-data';
import { useApp } from '../state/app-state';
import { prayerAfter, usePaathEnd } from '../state/use-paath-end';
import { useStayAwakeReading } from '../state/use-stay-awake';
import { useTextPlace } from '../state/use-text-place';
import { useTanpura } from '../state/use-tanpura';
import { useTheme } from '../theme/theme';
import { art } from '../theme/tokens';

/** The whole Chalisa on one scroll, for short days. A flower opens for each verse the reader marks. */
export default function TextPaath() {
  const { colors } = useTheme();
  const router = useRouter();
  const tanpura = useTanpura();
  const { data, now, change } = useApp();
  const { read } = textPlace(data, now);
  const [start] = useState(() => textPlace(data, now).verse);
  const [place, setPlace] = useState(start);
  const [atBottom, setAtBottom] = useState(false);
  const counted = usePaathEnd({ atEnd: atBottom || read.length === VERSES.length, continued: start > 0 });
  const { scrollProps, onCardLayout, onVerseLayout } = useTextPlace({
    start,
    onRest: (verse) => {
      setPlace(verse);
      if (!counted) change((d) => withTextPlace(d, { verse }, new Date())); // once done, there is no place to keep
    },
    onBottom: setAtBottom,
  });
  useStayAwakeReading(`${place} ${read.length}`);
  const setRead = (ids: string[]) => change((d) => withTextPlace(d, { read: ids }, new Date()));
  const mark = (id: string) => setRead(read.includes(id) ? read.filter((r) => r !== id) : [...read, id]);
  return (
    <Screen scrollProps={scrollProps} footer={<Button label="Offer your prayer" onPress={() => router.replace(prayerAfter('text', counted))} />} header={<><Header title="Text only" hindi="केवल पाठ" detail={read.length ? `${read.length} of ${VERSES.length} verses` : 'About 8 minutes'} right={<TanpuraControls tanpura={tanpura} />} /><ProgressBar label="Verses read" value={read.length / VERSES.length} /></>}>
      <T center kind="hindi" style={{ marginTop: 18, marginBottom: 10 }}>॥ श्री ॥</T>
      <T kind="small" center style={{ marginBottom: 12 }}>Tap a flower as you finish each verse</T>
      {read.length > 0 && <Button kind="text" size="small" label="Close all flowers" style={{ marginBottom: 8 }} onPress={() => setRead([])} />}
      <View onLayout={onCardLayout}>
        <Card style={{ gap: 18, paddingVertical: 22 }}>
          {VERSES.map((verse, v) => (
            <View key={verse.id} onLayout={(e) => onVerseLayout(v, e)} style={{ alignItems: 'center', gap: 2 }}>
              <Press role="checkbox" aria-checked={read.includes(verse.id)} aria-label={`${verseName(verse)} read`} onPress={() => mark(verse.id)}
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, minWidth: 88, minHeight: 44 }}>
                {read.includes(verse.id)
                  ? <Flower size={22} fill={verse.kind === 'doha' ? art.lotus : art.marigold} open />
                  : <Flower size={22} fill={colors.card} stroke={colors.gold} open={false} />}
                <T kind="small" color={colors.caption}>{verse.kind === 'doha' ? 'Doha' : verse.number}</T>
              </Press>
              {recitedLines(verse).map((line) => (
                <View key={line}>
                  <VerseText center>{line}</VerseText>
                  <RomanAid center scale={13 / 15} color={colors.caption}>{line}</RomanAid>
                </View>
              ))}
            </View>
          ))}
        </Card>
      </View>
    </Screen>
  );
}
