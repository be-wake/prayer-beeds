import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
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
import { useApp } from '../state/app-state';
import { useStayAwake } from '../state/use-stay-awake';
import { useTanpura } from '../state/use-tanpura';

/** Seconds per line: 92 lines come to a little over nine minutes. */
const PACE = 6;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Lines move by themselves over the tanpura, at a steady chanting pace. */
export default function FollowAlong() {
  const { colors } = useApp();
  const router = useRouter();
  const tanpura = useTanpura();
  const [second, setSecond] = useState(0);
  const [playing, setPlaying] = useState(false);
  const total = LINES.length * PACE;
  const index = Math.min(LINES.length - 1, Math.floor(second / PACE));
  const { verseIndex, lineIndex } = LINES[index];
  const verse = VERSES[verseIndex];
  const ended = second >= total;
  useStayAwake(playing && !ended);

  useEffect(() => {
    if (!playing || ended) return;
    const timer = setInterval(() => setSecond((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [playing, ended]);
  useEffect(() => { if (ended) router.replace('/prayer'); }, [ended, router]);

  const toggle = () => {
    if (playing === tanpura.on) tanpura.toggle(); // start and stop the drone together, unless it was set by hand
    setPlaying(!playing);
  };
  return (
    <Screen header={<Header title="Follow along" hindi="श्रवण" detail={`${clock(second)} of ${clock(total)}`} right={<TanpuraControls tanpura={tanpura} />} />}>
      <View style={{ alignItems: 'center', marginTop: 28, marginBottom: 22 }}><Avatar id="lotus" size={150} /></View>
      <View style={{ marginHorizontal: -8 }}><FlowerProgress reached={verseIndex + 1} /></View>
      <T kind="strong" color={colors.tealText} center style={{ marginTop: 18, marginBottom: 6 }}>{verseName(verse)}</T>
      <View style={{ minHeight: 268 }}><VerseLines verse={verse} current={lineIndex} onSelect={(i) => setSecond((index - lineIndex + i) * PACE)} /></View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
        <IconButton icon="back" kind="outline" label="Previous line" disabled={index === 0} onPress={() => setSecond((index - 1) * PACE)} />
        <Press aria-label={playing ? 'Pause' : 'Play'} onPress={toggle} style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name={playing ? 'pause' : 'play'} size={30} color="#FFFFFF" />
        </Press>
        <IconButton icon="forward" kind="learn" label="Next line" onPress={() => setSecond((index + 1) * PACE)} />
      </View>
    </Screen>
  );
}
