import { useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '../components/avatar';
import { Field } from '../components/field';
import { Header, Screen } from '../components/screen';
import { MonthCalendar } from '../components/month-calendar';
import { T } from '../components/text';
import { useToast } from '../components/toast';
import { Button, Card, Choice, ProgressBar, SectionHeader } from '../components/ui';
import { AVATARS } from '../content/avatars';
import { VERSES } from '../content/chalisa';
import { plural } from '../lib/labels';
import { nextMilestone } from '../lib/milestones';
import { bestStreak, currentStreak } from '../lib/streak';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';

export default function Profile() {
  const { data, now, update } = useApp();
  const { colors } = useTheme();
  const toast = useToast();
  const [name, setName] = useState(data.name);
  const next = nextMilestone(data.paathCount);
  const stats = [[data.paathCount, 'Paaths completed'], [currentStreak(data.completedDays, now), 'Current streak'], [bestStreak(data.completedDays), 'Longest streak']] as const;
  return (
    <Screen header={<Header title="Profile" />}>
      <View style={{ alignItems: 'center', gap: 6, marginVertical: 20 }}>
        <Avatar id={data.avatar} size={108} />
        <T kind="h2" center>{data.name || 'Your profile'}</T>
      </View>
      <Card style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row' }}>
          {stats.map(([n, label]) => <View key={label} style={{ flex: 1, alignItems: 'center' }}><T kind="h2" color={colors.actionText}>{n}</T><T kind="small" center>{label}</T></View>)}
        </View>
        {next && (
          <View style={{ gap: 6 }}>
            <T kind="small">{`${plural(next.toGo, 'paath')} to go to ${next.milestone.count.toLocaleString('en-IN')}`}</T>
            <ProgressBar label={`Paaths towards ${next.milestone.count}`} value={next.progress} />
          </View>
        )}
        <View style={{ gap: 6 }}>
          <T kind="small">{`Verses understood, ${data.understood.length} of ${VERSES.length}`}</T>
          <ProgressBar tone="learn" label="Verses understood" value={data.understood.length / VERSES.length} />
        </View>
      </Card>
      <SectionHeader title="Days of paath" />
      <MonthCalendar completed={data.completedDays} now={now} />
      <SectionHeader title="Your symbol" />
      <View role="radiogroup" aria-label="Avatar" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {AVATARS.map((a) => (
          <Choice key={a.id} label={a.name} selected={a.id === data.avatar} onPress={() => update({ avatar: a.id })}
            style={{ flexGrow: 1, flexBasis: '30%', alignItems: 'center', gap: 6, paddingVertical: 12 }}>
            <Avatar id={a.id} size={52} />
            <T kind="small" center>{a.name}</T>
          </Choice>
        ))}
      </View>
      <SectionHeader title="Your name" />
      <Field hideLabel label="Your name" value={name} onChangeText={setName} autoComplete="name" />
      <Button size="medium" label="Save name" disabled={name.trim() === data.name} style={{ marginTop: 12 }} onPress={() => { update({ name: name.trim() }); toast('Name saved'); }} />
    </Screen>
  );
}
