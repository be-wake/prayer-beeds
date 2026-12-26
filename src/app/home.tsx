import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Avatar } from '../components/avatar';
import { Lotus } from '../components/flowers';
import type { IconName } from '../components/icon';
import { Icon } from '../components/icon';
import { MenuDrawer } from '../components/menu-drawer';
import { PaathCard } from '../components/paath-card';
import { Screen } from '../components/screen';
import { StreakWeek } from '../components/streak-week';
import { T } from '../components/text';
import { Button, Card, IconButton, Press, ProgressBar, Row, SectionHeader } from '../components/ui';
import { sceneArt } from '../content/art';
import { LINES, VERSES, verseName } from '../content/chalisa';
import { CHARACTERS } from '../content/glossary';
import { clockLabel, dayKey } from '../lib/dates';
import { remindersSupported } from '../lib/notifications';
import { daysLabel } from '../lib/reminders';
import { useApp } from '../state/app-state';
import { art, radius } from '../theme/tokens';

const HANUMAN_DAYS: Record<number, string> = { 2: 'Tuesday · Hanuman’s day', 6: 'Saturday · Hanuman’s day' };

export default function Home() {
  const { data, colors, now, access } = useApp();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const today = dayKey(now);
  const resume = data.resume?.day === today && data.resume.line > 0 ? data.resume.line : null;
  const doneToday = data.completedDays.includes(today);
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
        <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={290} decelerationRate="fast" style={{ marginHorizontal: -20, marginBottom: -20 }} contentContainerStyle={{ gap: 14, paddingHorizontal: 20, paddingBottom: 26 }}>
          <PaathCard tone="read" hindi="दर्शन पाठ" eyebrow={sceneArt.home ? 'With art' : 'Line by line'} gradient={['#C9A23A', '#B5601F', '#8E2A10']} source={sceneArt.home} drift window={<Lotus size={118} />}
            title={resume ? 'Continue your Paath' : doneToday ? 'Read once more' : 'Begin your Paath'}
            detail={resume ? `From ${verseName(VERSES[LINES[resume].verseIndex])}` : doneToday ? 'Today’s paath is done' : 'Your daily paath is waiting'}
            onPress={() => router.push('/reader')} />
          <PaathCard tone="read" hindi="केवल पाठ" eyebrow="Short on time" gradient={['#A63C17', '#7E2A0E', '#5E1E09']} title="Read the text only" detail="One scroll · about 8 minutes" window={<Manuscript />} onPress={() => router.push('/text')} />
          <PaathCard tone="listen" hindi="श्रवण" eyebrow="9 min" gradient={['#14716C', '#0B4F4C', '#083937']} title="Follow the tanpura" detail="Line by line, hands free" window={<Waves />} onPress={() => router.push('/follow')} />
        </ScrollView>
        {resume !== null && <Button kind="text" label="Start from the beginning" style={{ marginTop: 14 }} onPress={() => router.push('/reader?fresh=1')} />}

        {access.trialUsed && !data.subscribed && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 22, paddingVertical: 14, paddingHorizontal: 16, borderRadius: radius.card, backgroundColor: colors.actionTint }}>
            <View style={{ flex: 1 }}>
              <T kind="strong" color={colors.onTint}>{access.trialDaysLeft ? `${access.trialDaysLeft} ${access.trialDaysLeft === 1 ? 'day' : 'days'} left in your trial` : 'Your trial has ended'}</T>
              <T kind="small" color={colors.onTint}>Meanings, study and quizzes</T>
            </View>
            <Button size="medium" label="Choose plan" onPress={() => router.push('/trial')} />
          </View>
        )}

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
        {remindersSupported && <Card style={{ paddingVertical: 4 }}>
          <Row first icon="clock" title={reminder.on ? clockLabel(reminder.hour, reminder.minute) : 'No reminder set'} detail={reminder.on ? daysLabel(reminder.days) : 'Choose a time to read each day'} onPress={() => router.push('/reminders')} />
        </Card>}
      </Screen>
      <MenuDrawer open={menu} onClose={() => setMenu(false)} />
    </>
  );
}

function Tile({ icon, title, detail, href }: { icon: IconName; title: string; detail: string; href: Href }) {
  const { colors } = useApp();
  const router = useRouter();
  return (
    <View style={{ flex: 1 }}>
      <Card padded={false}>
        <Press onPress={() => router.push(href)} aria-label={title} style={{ padding: 14, gap: 6, minHeight: 116 }}>
          <Icon name={icon} color={colors.tealText} />
          <T kind="title">{title}</T>
          <T kind="small">{detail}</T>
        </Press>
      </Card>
    </View>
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
