import { useRouter } from 'expo-router';
import { View } from 'react-native';
import { sceneArt } from '../../content/art';
import { LINES, VERSES, verseName } from '../../content/chalisa';
import { dayKey } from '../../lib/dates';
import { lineToFollow, lineToResume, textPlace } from '../../state/app-data';
import { useApp } from '../../state/app-state';
import { Lotus } from '../flowers';
import { PaathCard } from '../paath-card';
import { Button, ListCard, Row } from '../ui';

const verseOfLine = (line: number) => verseName(VERSES[LINES[line].verseIndex]);

/** Today's paath, with one large way to begin and the two other ways to read below it. */
export function TodaysPaath() {
  const { data, now } = useApp();
  const router = useRouter();
  const resume = lineToResume(data, now);
  const text = textPlace(data, now);
  const follow = lineToFollow(data, now);
  const doneToday = data.completedDays.includes(dayKey(now));
  return (
    <View style={{ gap: 14 }}>
      <PaathCard gradient={['#C9A23A', '#B5601F', '#8E2A10']} badge={`Paath ${(data.paathCount + 1).toLocaleString('en-IN')}`} source={sceneArt.home} window={<Lotus size={104} />}
        title={resume ? 'Continue your Paath' : doneToday ? 'Read once more' : 'Begin your Paath'}
        detail={resume ? `From ${verseOfLine(resume)}` : doneToday ? 'Today’s paath is done' : 'Your daily paath is waiting'}
        onPress={() => router.push('/reader')} />
      {resume > 0 && <Button kind="text" label="Start from the beginning" onPress={() => router.push('/reader?fresh=1')} />}
      <ListCard>
        <Row first icon="book" title="Read the text only" detail={text.verse || text.read.length ? `Continue from ${verseName(VERSES[text.verse])}` : 'One long page, about 8 minutes'} onPress={() => router.push('/text')} />
        <Row icon="sound" title="Follow the tanpura" detail={follow ? `Continue from ${verseOfLine(follow)}` : 'Moves by itself, about 9 minutes'} onPress={() => router.push('/follow')} />
      </ListCard>
    </View>
  );
}
