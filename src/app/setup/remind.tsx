import { useState } from 'react';
import { View } from 'react-native';
import { DayPicker, TimePicker } from '../../components/pickers';
import { Header, Screen } from '../../components/screen';
import { T } from '../../components/text';
import { useToast } from '../../components/toast';
import { Button, Card } from '../../components/ui';
import { requestNotifications } from '../../lib/notifications';
import { useApp } from '../../state/app-state';
import { useFinishSetup } from '../../state/use-finish-setup';
import { useTheme } from '../../theme/theme';

export default function RemindSetup() {
  const { data, update } = useApp();
  const { colors } = useTheme();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const { reminder } = data;

  const next = useFinishSetup();
  const turnOn = async () => {
    setBusy(true);
    const allowed = await requestNotifications().catch(() => false);
    setBusy(false);
    update({ reminder: { ...reminder, on: allowed } });
    if (!allowed) toast('Notifications are off. You can turn them on later', 'note');
    next();
  };
  return (
    <Screen wide header={<Header title="Reminder" hindi="स्मरण" detail="Step 2 of 2" />}
      footer={<><Button label="Remind me" loading={busy} disabled={!reminder.days.some(Boolean)} onPress={turnOn} /><Button kind="text" label="Not now" onPress={next} /></>}>
      <T kind="h1" style={{ marginTop: 20 }}>When will you read?</T>
      <T kind="lead" color={colors.muted} style={{ marginTop: 6, marginBottom: 18 }}>A gentle reminder at the same time each day helps the paath settle in.</T>
      <Card><TimePicker {...reminder} onChange={(time) => update({ reminder: { ...reminder, ...time } })} /></Card>
      <View style={{ height: 16 }} />
      <DayPicker days={reminder.days} onChange={(days) => update({ reminder: { ...reminder, days } })} />
    </Screen>
  );
}
