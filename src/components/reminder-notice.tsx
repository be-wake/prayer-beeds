import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { fixReminderTrouble, reminderTrouble, type ReminderTrouble } from '../lib/notifications';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';
import { radius } from '../theme/tokens';
import { T } from './text';
import { useToast } from './toast';
import { Button } from './ui';

const WORDS = {
  blocked: { title: 'Your reminders are blocked', detail: 'Notifications are turned off for this app in your phone’s settings.', action: 'Turn them on' },
  late: { title: 'Your reminders may come late', detail: 'To save battery, your phone can hold them back. Allow “Alarms & reminders” to have them on time.', action: 'Allow' },
} as const;

/** Says when a reminder that is on may not come, with one button to put it right. Shows nothing when all is well. */
export function ReminderNotice({ dismissible = false }: { dismissible?: boolean }) {
  const { data: { reminder, lateRemindersOk }, now, update } = useApp();
  const { colors } = useTheme();
  const toast = useToast();
  const [trouble, setTrouble] = useState<ReminderTrouble>(null);
  const { on, tone } = reminder;
  // `now` changes each time the app is opened again, for example on the way back from the phone's settings.
  useEffect(() => {
    let current = true;
    const check = on ? reminderTrouble(tone).catch(() => null) : Promise.resolve(null);
    check.then((found) => { if (current) setTrouble(found); });
    return () => { current = false; };
  }, [on, tone, now]);

  if (!trouble || (dismissible && trouble === 'late' && lateRemindersOk)) return null;
  const { title, detail, action } = WORDS[trouble];
  const fix = () => fixReminderTrouble(trouble, tone).catch(() => toast('Please open your phone’s settings for this app', 'note'));
  return (
    <View role="alert" style={{ gap: 10, marginTop: 14, padding: 16, borderRadius: radius.card, backgroundColor: colors.actionTint }}>
      <T kind="title" color={colors.onTint}>{title}</T>
      <T color={colors.onTint}>{detail}</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Button size="medium" label={action} onPress={fix} />
        {dismissible && trouble === 'late' && <Button kind="text" size="medium" label="Not needed" onPress={() => update({ lateRemindersOk: true })} />}
      </View>
    </View>
  );
}
