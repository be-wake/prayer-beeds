import { useRouter } from 'expo-router';
import { ScrollView, View } from 'react-native';
import { sceneArt } from '../../content/art';
import { LINES, VERSES, verseName } from '../../content/chalisa';
import { dayKey } from '../../lib/dates';
import { devanagariNumber } from '../../lib/labels';
import { lineToFollow, lineToResume, textPlace } from '../../state/app-data';
import { useApp } from '../../state/app-state';
import { art } from '../../theme/tokens';
import { Lotus } from '../flowers';
import { PaathCard } from '../paath-card';
import { T } from '../text';
import { Button } from '../ui';

/** The three ways to read today, side by side. */
export function TodaysPaath() {
  const { data, now } = useApp();
  const router = useRouter();
  const resume = lineToResume(data, now);
  const text = textPlace(data, now);
  const follow = lineToFollow(data, now);
  const doneToday = data.completedDays.includes(dayKey(now));
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={290} decelerationRate="fast" style={{ marginHorizontal: -20, marginBottom: -20 }} contentContainerStyle={{ gap: 14, paddingHorizontal: 20, paddingBottom: 26 }}>
        <PaathCard tone="read" hindi="दर्शन पाठ" eyebrow={sceneArt.home ? 'With art' : 'Line by line'} gradient={['#C9A23A', '#B5601F', '#8E2A10']} badge={`पाठ ${devanagariNumber(data.paathCount + 1)}`} source={sceneArt.home} drift window={<Lotus size={118} />}
          title={resume ? 'Continue your Paath' : doneToday ? 'Read once more' : 'Begin your Paath'}
          detail={resume ? `From ${verseName(VERSES[LINES[resume].verseIndex])}` : doneToday ? 'Today’s paath is done' : 'Your daily paath is waiting'}
          onPress={() => router.push('/reader')} />
        <PaathCard tone="read" hindi="केवल पाठ" eyebrow="Short on time" gradient={['#A63C17', '#7E2A0E', '#5E1E09']} title="Read the text only" detail={text.verse || text.read.length ? `Continue from ${verseName(VERSES[text.verse])}` : 'One scroll · about 8 minutes'} window={<Manuscript />} onPress={() => router.push('/text')} />
        <PaathCard tone="listen" hindi="श्रवण" eyebrow="9 min" gradient={['#14716C', '#0B4F4C', '#083937']} title="Follow the tanpura" detail={follow ? `Continue from ${verseName(VERSES[LINES[follow].verseIndex])}` : 'Line by line, hands free'} window={<Waves />} onPress={() => router.push('/follow')} />
      </ScrollView>
      {resume > 0 && <Button kind="text" label="Start from the beginning" style={{ marginTop: 14 }} onPress={() => router.push('/reader?fresh=1')} />}
    </>
  );
}

function Manuscript() {
  const line = (text: string, opacity = 1) => <T kind="hindi" color={art.goldLight} style={{ fontSize: 15, lineHeight: 25, opacity }}>{text}</T>;
  return (
    <View aria-hidden style={{ alignItems: 'center', paddingTop: 22 }}>
      <T kind="hindi" color={art.gold} style={{ fontSize: 13, lineHeight: 22 }}>॥ श्री ॥</T>
      {line('श्रीगुरु चरन सरोज रज')}
      {line('निज मनु मुकुरु सुधारि।')}
      <T color={art.gold} style={{ fontSize: 9, lineHeight: 16 }}>◆ ◆ ◆</T>
      {line('जय हनुमान ज्ञान गुन सागर।', 0.6)}
    </View>
  );
}

function Waves() {
  return (
    <View aria-hidden style={{ alignItems: 'center', gap: 26, paddingTop: 26 }}>
      <View style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: '#FFF1D6', borderWidth: 3, borderColor: art.gold, alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 0 9px rgba(224,190,116,0.18), 0 0 0 17px rgba(224,190,116,0.08)' }}><Lotus size={54} /></View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 3, height: 26 }}>
        {[8, 14, 22, 12, 26, 16, 20, 10, 18, 24, 14, 8, 16, 6].map((h, i) => <View key={i} style={{ width: 3, height: h, borderRadius: 2, backgroundColor: art.gold }} />)}
      </View>
    </View>
  );
}
