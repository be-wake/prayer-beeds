import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { Flower } from '../components/flowers';
import { Header, Screen } from '../components/screen';
import { TanpuraControls } from '../components/tanpura-controls';
import { T, VerseText } from '../components/text';
import { Button, Card } from '../components/ui';
import { VERSES } from '../content/chalisa';
import { useApp } from '../state/app-state';
import { useTanpura } from '../state/use-tanpura';
import { art } from '../theme/tokens';

/** The whole Chalisa on one scroll, for short days. */
export default function TextPaath() {
  const { data, colors } = useApp();
  const router = useRouter();
  const tanpura = useTanpura();
  const roman = data.showRoman && data.script !== 'roman';
  return (
    <Screen header={<Header title="Text only" hindi="केवल पाठ" detail="About 8 minutes" right={<TanpuraControls tanpura={tanpura} />} />}>
      <T center kind="hindi" style={{ marginTop: 18, marginBottom: 10 }}>॥ श्री ॥</T>
      <Card style={{ gap: 18, paddingVertical: 22 }}>
        {VERSES.map((verse) => (
          <View key={verse.id} style={{ alignItems: 'center', gap: 2 }}>
            <View aria-hidden style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 2 }}>
              <Flower size={12} fill={verse.kind === 'doha' ? art.lotus : art.marigold} open />
              <T kind="small" color={colors.caption}>{verse.kind === 'doha' ? 'Doha' : verse.number}</T>
            </View>
            {verse.lines.map((line) => (
              <View key={line}>
                <VerseText center>{line}</VerseText>
                {roman && <VerseText center script="roman" scale={13 / 15} color={colors.caption}>{line}</VerseText>}
              </View>
            ))}
          </View>
        ))}
      </Card>
      <Button label="Offer your prayer" style={{ marginTop: 22 }} onPress={() => router.replace('/prayer')} />
    </Screen>
  );
}
