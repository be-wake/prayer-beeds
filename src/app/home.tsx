import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '../components/avatar';
import { PaathCount } from '../components/home/paath-count';
import { SankalpSection } from '../components/home/sankalp-section';
import { Tile } from '../components/home/tile';
import { TodaysPaath } from '../components/home/todays-paath';
import { TrialBanner } from '../components/home/trial-banner';
import { MenuDrawer } from '../components/menu-drawer';
import { Screen } from '../components/screen';
import { StreakWeek } from '../components/streak-week';
import { T } from '../components/text';
import { Button, Card, IconButton, ListCard, Press, ProgressBar, Row, SectionHeader } from '../components/ui';
import { config } from '../config';
import { VERSES } from '../content/chalisa';
import { CHARACTERS } from '../content/glossary';
import { remindersSupported } from '../lib/notifications';
import { daysLabel, timesLabel } from '../lib/reminders';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';

const HANUMAN_DAYS: Record<number, string> = { 2: 'Tuesday · Hanuman’s day', 6: 'Saturday · Hanuman’s day' };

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
            <T kind="h2" lang="hi" style={{ fontFamily: 'Tiro', lineHeight: 34 }}>जय श्री राम</T>
            {firstName ? <T kind="small">{firstName}</T> : null}
          </View>
          <Press aria-label="Your profile" onPress={() => router.push('/profile')}><Avatar id={data.avatar} size={48} /></Press>
        </View>
        <StreakWeek />

        <SectionHeader title="Today’s paath" hindi="आज का पाठ" />
        <TodaysPaath />

        <SectionHeader title="Your paaths" hindi="पाठ गणना" />
        <PaathCount count={data.paathCount} />

        <SectionHeader title="Sankalp" hindi="संकल्प" />
        <SankalpSection />

        {access.trialUsed && !data.subscribed && <TrialBanner daysLeft={access.trialDaysLeft} />}

        <SectionHeader title="Study with meaning" hindi="अर्थ सहित" />
        <Card style={{ gap: 12 }}>
          <T>{data.understood.length ? `${data.understood.length} of ${VERSES.length} verses understood` : 'Every verse, word by word, with the story behind it.'}</T>
          <ProgressBar tone="learn" label="Verses understood" value={data.understood.length / VERSES.length} />
          <Button kind="learning" size="medium" label={data.understood.length ? 'Keep studying' : 'Begin studying'} onPress={() => router.push('/study')} />
        </Card>

        <SectionHeader title="Learn by heart" hindi="कंठस्थ" />
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Tile icon="quiz" title="Recall games" detail="Memorise line by line" href="/quiz" />
          <Tile icon="people" title="About Hanuman" detail={`${CHARACTERS.length} names and stories`} href="/glossary" />
        </View>

        {remindersSupported && <SectionHeader title="Reminder" hindi="स्मरण" />}
        {remindersSupported && <ListCard>
          <Row first icon="clock" title={reminder.on ? timesLabel(reminder) : 'No reminder set'} detail={reminder.on ? daysLabel(reminder.days) : 'Choose a time to read each day'} onPress={() => router.push('/reminders')} />
        </ListCard>}

        {config.supportEmail && <SectionHeader title="Help us shape Ek Yatra" hindi="सुझाव" />}
        {config.supportEmail && <ListCard>
          <Row first icon="message" title="Send feedback" detail="Tell us what felt wrong, slow or lovely" onPress={() => router.push('/feedback')} />
        </ListCard>}
      </Screen>
      <MenuDrawer open={menu} onClose={() => setMenu(false)} />
    </>
  );
}
