import { useRouter } from 'expo-router';
import { sceneArt } from '../../content/art';
import { LINES, VERSES, verseName } from '../../content/chalisa';
import { dayKey } from '../../lib/dates';
import { lineToResume } from '../../state/app-data';
import { useApp } from '../../state/app-state';
import { Lotus } from '../flowers';
import { PaathCard } from '../paath-card';
import { Button } from '../ui';
import { Tile, TileRow } from './tile';

/** Today's paath as the one large choice, with the two other ways to read below it. */
export function TodaysPaath() {
  const { data, now } = useApp();
  const router = useRouter();
  const resume = lineToResume(data, now);
  const doneToday = data.completedDays.includes(dayKey(now));
  return (
    <>
      <PaathCard gradient={['#C9A23A', '#B5601F', '#8E2A10']} source={sceneArt.home} window={<Lotus size={60} />}
        title={resume ? 'Continue your Paath' : doneToday ? 'Read once more' : 'Begin your Paath'}
        detail={resume ? `From ${verseName(VERSES[LINES[resume].verseIndex])}` : doneToday ? 'Today’s paath is done' : 'Your daily paath is waiting'}
        onPress={() => router.push('/reader')} />
      {resume > 0 && <Button kind="text" size="medium" label="Start from the beginning" onPress={() => router.push('/reader?fresh=1')} />}
      <TileRow style={{ marginTop: resume ? 4 : 12 }}>
        <Tile icon="text" title="Text only" detail="About 8 minutes" href="/text" />
        <Tile icon="sound" title="Follow the tanpura" detail="Hands free" href="/follow" />
      </TileRow>
    </>
  );
}
