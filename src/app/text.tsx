import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Flower } from '../components/flowers';
import { Header, Screen } from '../components/screen';
import { TanpuraControls } from '../components/tanpura-controls';
import { RomanAid, T, VerseText } from '../components/text';
import { Button, Card, Press, ProgressBar } from '../components/ui';
import { recitedLines, VERSES, verseName } from '../content/chalisa';
import { useStayAwakeReading } from '../state/use-stay-awake';
import { useTanpura } from '../state/use-tanpura';
import { useTheme } from '../theme/theme';
import { art } from '../theme/tokens';

/** The whole Chalisa on one scroll, for short days. A flower opens for each verse the reader marks. */
export default function TextPaath() {
  const { colors } = useTheme();
  const router = useRouter();
  const tanpura = useTanpura();
  const [read, setRead] = useState<string[]>([]);
  useStayAwakeReading(read.length);
  const mark = (id: string) => setRead(read.includes(id) ? read.filter((r) => r !== id) : [...read, id]);
  return (
    <Screen footer={<Button label="Offer your prayer" onPress={() => router.replace('/prayer')} />} header={<><Header title="Text only" hindi="केवल पाठ" detail={read.length ? `${read.length} of ${VERSES.length} verses` : 'About 8 minutes'} right={<TanpuraControls tanpura={tanpura} />} /><ProgressBar label="Verses read" value={read.length / VERSES.length} /></>}>
      <T center kind="hindi" style={{ marginTop: 18, marginBottom: 10 }}>॥ श्री ॥</T>
      <T kind="small" center style={{ marginBottom: 12 }}>Tap a flower as you finish each verse</T>
      <Card style={{ gap: 18, paddingVertical: 22 }}>
        {VERSES.map((verse) => (
          <View key={verse.id} style={{ alignItems: 'center', gap: 2 }}>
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
    </Screen>
  );
}
