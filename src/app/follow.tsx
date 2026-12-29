import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { ChalisaScroll } from '../components/chalisa-scroll';
import { FlowerProgress } from '../components/flowers';
import { Header, Screen } from '../components/screen';
import { TanpuraControls } from '../components/tanpura-controls';
import { Button, IconButton, Press } from '../components/ui';
import { Icon } from '../components/icon';
import { LINES } from '../content/chalisa';
import { dayKey } from '../lib/dates';
import { clock, FOLLOW_SECONDS } from '../lib/follow';
import { lineToFollow } from '../state/app-data';
import { useApp } from '../state/app-state';
import { useFollowAlong } from '../state/use-follow-along';
import { prayerAfter } from '../state/use-paath-end';
import { useStayAwake } from '../state/use-stay-awake';
import { useTanpura } from '../state/use-tanpura';
import { useTheme } from '../theme/theme';

/** Lines move by themselves over the tanpura, at a steady chanting pace. */
export default function FollowAlong() {
  const { colors, reducedMotion } = useTheme();
  const router = useRouter();
  const tanpura = useTanpura();
  const { data, update } = useApp();
  const [start] = useState(() => lineToFollow(data, new Date()));
  const { second, index, playing, ended, setPlaying, goTo } = useFollowAlong(start);
  useStayAwake(playing && !ended);

  const saved = useRef(start);
  useEffect(() => {
    if (saved.current === index) return;
    saved.current = index;
    update({ follow: { day: dayKey(new Date()), line: index } });
  }, [index, update]);
  useEffect(() => { if (ended) router.replace(prayerAfter('follow')); }, [ended, router]);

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
      {index > 0 && !playing && <Button kind="text" size="medium" label="Start from the beginning" onPress={() => goTo(0)} />}
      <ChalisaScroll index={index} animated={!reducedMotion} bottom={0} onMove={goTo} />
    </Screen>
  );
}
