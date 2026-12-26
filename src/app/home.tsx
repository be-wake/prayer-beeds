import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '../components/avatar';
import { SankalpRow } from '../components/home/sankalp-row';
import { Tile, TileRow } from '../components/home/tile';
import { TodaysPaath } from '../components/home/todays-paath';
import { TrialBanner } from '../components/home/trial-banner';
import { MenuDrawer } from '../components/menu-drawer';
import { Screen } from '../components/screen';
import { StreakWeek } from '../components/streak-week';
import { T } from '../components/text';
import { IconButton, ListCard, Press, Row, SectionHeader } from '../components/ui';
import { config } from '../config';
import { VERSES } from '../content/chalisa';
import { CHARACTERS } from '../content/glossary';
import { remindersSupported } from '../lib/notifications';
import { daysLabel, timesLabel } from '../lib/reminders';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';

const HANUMAN_DAYS: Record<number, string> = { 2: 'Tuesday · Hanuman’s day', 6: 'Saturday · Hanuman’s day' };

/** Today's paath first and largest; everything else is one press away below it. */
export default function Home() {
  const { data, now, access } = useApp();
  const { colors } = useTheme();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const { reminder } = data;
  const firstName = data.name.split(' ')[0];

  return (
    <>
      <Screen header={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingLeft: 8, paddingRight: 20, paddingVertical: 10 }}>
          <IconButton icon="menu" label="Open menu" onPress={() => setMenu(true)} />
          <View style={{ flex: 1 }}>
            <T kind="section" numberOfLines={1}>{firstName ? `Jai Shri Ram, ${firstName}` : 'Jai Shri Ram'}</T>
            <T kind="small" color={colors.caption}>{HANUMAN_DAYS[now.getDay()] ?? now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</T>
          </View>
          <Press aria-label="Your profile" onPress={() => router.push('/profile')}><Avatar id={data.avatar} size={44} /></Press>
        </View>
      }>
        <TodaysPaath />

        <View style={{ marginTop: 12 }}><StreakWeek onPress={() => router.push('/profile')} /></View>

        {access.trialUsed && !data.subscribed && <TrialBanner daysLeft={access.trialDaysLeft} />}

        <SectionHeader title="Learn by heart" />
        <TileRow>
          <Tile icon="book" title="Study with meaning" detail={data.understood.length ? `${data.understood.length} of ${VERSES.length} verses` : 'Word by word'} href="/study" />
          <Tile icon="quiz" title="Recall games" detail="Quizzes and mala" href="/quiz" />
        </TileRow>

        <SectionHeader title="More" />
        <ListCard>
          <SankalpRow />
          <Row icon="people" title="About Hanuman" detail={`${CHARACTERS.length} names and stories`} onPress={() => router.push('/glossary')} />
          {remindersSupported && <Row icon="clock" title={reminder.on ? `Reminder, ${timesLabel(reminder)}` : 'Daily reminder'} detail={reminder.on ? daysLabel(reminder.days) : 'Choose a time to read each day'} onPress={() => router.push('/reminders')} />}
          <Row icon="settings" title="Settings" detail="Script, sound and appearance" onPress={() => router.push('/settings')} />
          {config.supportEmail && <Row icon="message" title="Send feedback" detail="Tell us what felt wrong, slow or lovely" onPress={() => router.push('/feedback')} />}
        </ListCard>
      </Screen>
      <MenuDrawer open={menu} onClose={() => setMenu(false)} />
    </>
  );
}
