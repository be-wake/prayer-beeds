import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '../components/avatar';
import { PaathCount } from '../components/home/paath-count';
import { TodaysPaath } from '../components/home/todays-paath';
import { TrialBanner } from '../components/home/trial-banner';
import { MenuDrawer } from '../components/menu-drawer';
import { ReminderNotice } from '../components/reminder-notice';
import { Screen } from '../components/screen';
import { StreakWeek } from '../components/streak-week';
import { T } from '../components/text';
import { IconButton, ListCard, Press, Row, SectionHeader } from '../components/ui';
import { VERSES } from '../content/chalisa';
import { CHARACTERS } from '../content/glossary';
import { remindersSupported } from '../lib/notifications';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';

const HANUMAN_DAYS: Record<number, string> = { 2: 'Tuesday · Hanuman’s day', 6: 'Saturday · Hanuman’s day' };

/** Today's paath first and largest. Reminders and Settings are at the top, feedback is in the menu. */
export default function Home() {
  const { data, now, access } = useApp();
  const { colors } = useTheme();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const firstName = data.name.split(' ')[0];

  return (
    <>
      <Screen header={
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8, paddingTop: 8 }}>
          <IconButton icon="menu" label="Open menu" onPress={() => setMenu(true)} />
          <View style={{ flexDirection: 'row' }}>
            {remindersSupported && <IconButton icon="bell" label="Reminders" onPress={() => router.push('/reminders')} />}
            <IconButton icon="settings" label="Settings" onPress={() => router.push('/settings')} />
          </View>
        </View>
      }>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <View style={{ flex: 1 }}>
            <T kind="small" color={colors.caption}>{HANUMAN_DAYS[now.getDay()] ?? now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</T>
            <T kind="h2">{firstName ? `Jai Shri Ram, ${firstName}` : 'Jai Shri Ram'}</T>
          </View>
          <Press aria-label="Your profile" onPress={() => router.push('/profile')}><Avatar id={data.avatar} size={48} /></Press>
        </View>
        <ReminderNotice dismissible />
        {access.trialUsed && !data.subscribed && <TrialBanner daysLeft={access.trialDaysLeft} />}
        <TodaysPaath />

        <SectionHeader title="Your days" />
        <StreakWeek><PaathCount count={data.paathCount} /></StreakWeek>

        <SectionHeader title="Learn" />
        <ListCard>
          <Row first icon="heart" title="Study with meaning" detail={data.understood.length ? `${data.understood.length} of ${VERSES.length} verses understood` : 'Every verse, word by word'} onPress={() => router.push('/study')} />
          <Row icon="quiz" title="Recall games" detail="Learn the lines by heart" onPress={() => router.push('/quiz')} />
          <Row icon="people" title="About Hanuman" detail={`${CHARACTERS.length} names and stories`} onPress={() => router.push('/glossary')} />
        </ListCard>
      </Screen>
      <MenuDrawer open={menu} onClose={() => setMenu(false)} />
    </>
  );
}
