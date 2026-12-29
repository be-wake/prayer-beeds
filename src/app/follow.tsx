import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';
import { ChalisaScroll } from '../components/chalisa-scroll';
import { FlowerProgress } from '../components/flowers';
import { Header, Screen } from '../components/screen';
import { TanpuraControls } from '../components/tanpura-controls';
import { IconButton, Press } from '../components/ui';
import { Icon } from '../components/icon';
import { LINES } from '../content/chalisa';
import { clock, FOLLOW_SECONDS } from '../lib/follow';
import { useFollowAlong } from '../state/use-follow-along';
import { useStayAwake } from '../state/use-stay-awake';
import { useTanpura } from '../state/use-tanpura';
import { useTheme } from '../theme/theme';

/** Lines move by themselves over the tanpura, at a steady chanting pace. */
export default function FollowAlong() {
  const { colors, reducedMotion } = useTheme();
  const router = useRouter();
  const tanpura = useTanpura();
  const { second, index, playing, ended, setPlaying, goTo } = useFollowAlong();
  useStayAwake(playing && !ended);

  useEffect(() => { if (ended) router.replace('/prayer'); }, [ended, router]);

  const toggle = () => {
    if (playing === tanpura.on) tanpura.toggle(); // start and stop the drone together, unless it was set by hand
    setPlaying(!playing);
  };
  const controls = (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 26 }}>
      <IconButton icon="back" kind="outline" label="Previous line" disabled={index === 0} onPress={() => goTo(index - 1)} />
      <Press aria-label={playing ? 'Pause' : 'Play'} onPress={toggle} style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: colors.teal, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={playing ? 'pause' : 'play'} size={30} color="#FFFFFF" />
      </Press>
      <IconButton icon="forward" kind="learn" label="Next line" onPress={() => goTo(index + 1)} />
    </View>
  );
  // The buttons stay in the footer: whatever the text size, only the verses scroll.
  return (
    <Screen scroll={false} footer={controls} header={<Header title="Follow along" hindi="श्रवण" detail={`${clock(second)} of ${clock(FOLLOW_SECONDS)}`} right={<TanpuraControls tanpura={tanpura} />} />}>
      <View style={{ paddingHorizontal: 12, paddingVertical: 12 }}><FlowerProgress reached={LINES[index].verseIndex + 1} /></View>
      <ChalisaScroll index={index} animated={!reducedMotion} bottom={0} onMove={goTo} />
    </Screen>
  );
}
