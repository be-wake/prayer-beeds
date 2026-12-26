import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { Avatar } from '../components/avatar';
import { FlowerProgress } from '../components/flowers';
import { Header, Screen } from '../components/screen';
import { TanpuraControls } from '../components/tanpura-controls';
import { T } from '../components/text';
import { IconButton, Press } from '../components/ui';
import { Icon } from '../components/icon';
import { VerseLines } from '../components/verse-lines';
import { LINES, VERSES, verseName } from '../content/chalisa';
import { clock, FOLLOW_SECONDS } from '../lib/follow';
import { useFollowAlong } from '../state/use-follow-along';
import { useStayAwake } from '../state/use-stay-awake';
import { useTanpura } from '../state/use-tanpura';
import { useTheme } from '../theme/theme';

/** Lines move by themselves over the tanpura, at a steady chanting pace. */
export default function FollowAlong() {
  const { colors } = useTheme();
  const router = useRouter();
  const tanpura = useTanpura();
  const { second, index, playing, ended, setPlaying, goTo } = useFollowAlong();
  const { verseIndex, lineIndex } = LINES[index];
  const verse = VERSES[verseIndex];
  useStayAwake(playing && !ended);

  useEffect(() => { if (ended) router.replace('/prayer'); }, [ended, router]);

  const toggle = () => {
    if (playing === tanpura.on) tanpura.toggle(); // start and stop the drone together, unless it was set by hand
    setPlaying(!playing);
  };
  return (
    <Screen header={<Header title="Follow along" hindi="श्रवण" detail={`${clock(second)} of ${clock(FOLLOW_SECONDS)}`} right={<TanpuraControls tanpura={tanpura} />} />}>
      <View style={{ alignItems: 'center', marginTop: 28, marginBottom: 22 }}><Avatar id="lotus" size={150} /></View>
      <View style={{ marginHorizontal: -8 }}><FlowerProgress reached={verseIndex + 1} /></View>
      <T kind="strong" color={colors.tealText} center style={{ marginTop: 18, marginBottom: 6 }}>{verseName(verse)}</T>
      <View style={{ minHeight: 268 }}><VerseLines verse={verse} current={lineIndex} onSelect={(i) => goTo(index - lineIndex + i)} /></View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
        <IconButton icon="back" kind="outline" label="Previous line" disabled={index === 0} onPress={() => goTo(index - 1)} />
        <Press aria-label={playing ? 'Pause' : 'Play'} onPress={toggle} style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={playing ? 'pause' : 'play'} size={30} color="#FFFFFF" />
        </Press>
        <IconButton icon="forward" kind="learn" label="Next line" onPress={() => goTo(index + 1)} />
      </View>
    </Screen>
  );
}
