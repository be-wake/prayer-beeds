import { useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import { RhythmPicker, TimePicker } from '../components/pickers';
import { ReminderNotice } from '../components/reminder-notice';
import { Header, Screen } from '../components/screen';
import { T } from '../components/text';
import { useToast } from '../components/toast';
import { Button, Chip, ListCard, Row, SectionHeader, Sheet, Toggle } from '../components/ui';
import { addDays, clockLabel, dayKey } from '../lib/dates';
import { previewReminder, remindersSupported, requestNotifications } from '../lib/notifications';
import { pendingOverride, type Reminder } from '../lib/reminders';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';

const TONES = [{ id: 'bell', label: 'Temple bell' }, { id: 'default', label: 'Phone default' }, { id: 'silent', label: 'Silent' }] as const;

export default function Reminders() {
  const { data, now, update } = useApp();
  const { colors } = useTheme();
  const toast = useToast();
  const { reminder } = data;
  const [sheet, setSheet] = useState(false);
  const [draft, setDraft] = useState({ hour: reminder.hour, minute: reminder.minute });
  const [refused, setRefused] = useState(false);
  const set = (change: Partial<Reminder>) => update((d) => ({ reminder: { ...d.reminder, ...change } }));

  const tomorrow = dayKey(addDays(now, 1));
  const override = pendingOverride(reminder, new Date());
  const overrideDay = override?.date === tomorrow ? 'Tomorrow' : 'Today';

  const toggle = async (on: boolean) => {
    if (!on) return set({ on: false });
    if (Platform.OS === 'web') return toast('Reminders work in the phone app', 'note');
    const allowed = await requestNotifications().catch(() => false);
    setRefused(!allowed);
    if (allowed) set({ on: true });
  };
  const preview = async () => {
    const shown = await previewReminder(reminder.tone).catch(() => false);
    setRefused(!shown);
  };
  return (
    <Screen header={<Header title="Reminders" hindi="स्मरण" />}>
      <View style={{ height: 18 }} />
      <ListCard>
        <Row first icon="bell" title="Daily reminder" detail="Your daily paath is waiting" trailing={<Toggle label="Daily reminder" on={reminder.on} onChange={toggle} />} />
      </ListCard>
      <ReminderNotice />
      {refused && !reminder.on && (
        <View style={{ gap: 8, marginTop: 12 }}>
          <T color={colors.muted}>Notifications are turned off for this app in your phone’s settings.</T>
          <Button kind="secondary" size="medium" label="Open phone settings" onPress={() => Linking.openSettings()} />
        </View>
      )}

      <SectionHeader title="Every week" hindi="नित्य" />
      <RhythmPicker reminder={reminder} onChange={set} />

      <SectionHeader title="Just for tomorrow" hindi="कल के लिए" />
      <ListCard>
        <Row first icon="clock"
          title={override?.skip ? `No reminder ${overrideDay.toLowerCase()}` : override ? `${overrideDay} at ${clockLabel(override.hour, override.minute)}` : 'Usual time'}
          detail="Your regular time stays as it is"
          trailing={override
            ? <Button kind="secondary" size="small" label="Undo" onPress={() => set({ override: null })} />
            : <Button kind="secondary" size="small" label="Change" onPress={() => { setDraft({ hour: reminder.hour, minute: reminder.minute }); setSheet(true); }} />} />
      </ListCard>

      <SectionHeader title="Sound" hindi="ध्वनि" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {TONES.map((t) => <Chip key={t.id} label={t.label} selected={reminder.tone === t.id} onPress={() => set({ tone: t.id })} />)}
      </View>

      {remindersSupported && <Button kind="secondary" size="medium" label="Preview the reminder" style={{ marginTop: 18 }} onPress={preview} />}

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Just for tomorrow">
        <TimePicker {...draft} onChange={setDraft} />
        <Button label={`Remind me at ${clockLabel(draft.hour, draft.minute)}`} onPress={() => { set({ override: { date: tomorrow, ...draft } }); setSheet(false); }} />
        <Button kind="text" label="No reminder tomorrow" onPress={() => { set({ override: { date: tomorrow, ...draft, skip: true } }); setSheet(false); }} />
      </Sheet>
    </Screen>
  );
}
