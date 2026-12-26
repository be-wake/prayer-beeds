import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { LanguageList, ScriptPicker } from '../components/pickers';
import { Header, Screen } from '../components/screen';
import { ScaleGrid } from '../components/tanpura-controls';
import { Button, Card, Chip, Row, SectionHeader, Sheet } from '../components/ui';
import { T } from '../components/text';
import { hasLanguageChoice, scriptInfo } from '../content/scripts';
import { config } from '../config';
import { scaleLabel } from '../content/tanpura';
import { clockLabel } from '../lib/dates';
import { remindersSupported } from '../lib/notifications';
import { daysLabel } from '../lib/reminders';
import { useApp } from '../state/app-state';
import { useResetTo } from '../state/use-reset-to';

export default function Settings() {
  const { data, access, update, reset } = useApp();
  const router = useRouter();
  const resetTo = useResetTo();
  const [sheet, setSheet] = useState<'script' | 'language' | 'scale' | 'erase' | null>(null);
  const close = () => setSheet(null);
  const { reminder } = data;
  return (
    <Screen header={<Header title="Settings" hindi="व्यवस्था" />}>
      <SectionHeader title="Reading" hindi="पाठ" />
      <Card style={{ paddingVertical: 4 }}>
        <Row first title="Script" detail={`${scriptInfo(data.script).name}${data.showRoman && data.script !== 'roman' ? ' + Roman' : ''}`} onPress={() => setSheet('script')} />
        {hasLanguageChoice && <Row title="Explanations" detail="English" onPress={() => setSheet('language')} />}
        <Row title="Tanpura scale" detail={scaleLabel(data.scale)} onPress={() => setSheet('scale')} />
      </Card>
      {remindersSupported && (
        <>
          <SectionHeader title="Reminders" hindi="स्मरण" />
          <Card style={{ paddingVertical: 4 }}>
            <Row first title="Reminders and sound" detail={reminder.on ? `${daysLabel(reminder.days)}, ${clockLabel(reminder.hour, reminder.minute)}` : 'Off'} onPress={() => router.push('/reminders')} />
          </Card>
        </>
      )}
      <SectionHeader title="Appearance" hindi="रूप" />
      <View style={{ flexDirection: 'row', gap: 8 }}>
        {(['system', 'light', 'dark'] as const).map((t) => (
          <Chip key={t} label={{ system: 'Match phone', light: 'Light', dark: 'Dark' }[t]} selected={data.theme === t} onPress={() => update({ theme: t })} />
        ))}
      </View>
      <SectionHeader title="Account" hindi="खाता" />
      <Card style={{ paddingVertical: 4 }}>
        <Row first title="Profile" detail={data.name || 'Add your name'} onPress={() => router.push('/profile')} />
        {config.payments && <Row title="Plan" detail={data.subscribed ? 'Active' : access.trialDaysLeft ? `Trial, ${access.trialDaysLeft} ${access.trialDaysLeft === 1 ? 'day' : 'days'} left` : 'Free reading'} onPress={() => router.push('/trial')} />}
        {config.supportEmail && <Row title="Give feedback" onPress={() => router.push('/feedback')} />}
        <Row title="Privacy" detail="What the app keeps, and where" onPress={() => router.push('/privacy')} />
        <Row title="Erase everything" detail="Streak, profile and settings on this phone" onPress={() => setSheet('erase')} />
      </Card>

      <Sheet open={sheet === 'script'} onClose={close} title="Script" hindi="लिपि"><ScriptPicker /></Sheet>
      <Sheet open={sheet === 'language'} onClose={close} title="Explanations" hindi="अर्थ की भाषा"><LanguageList /></Sheet>
      <Sheet open={sheet === 'scale'} onClose={close} title="Tanpura scale" hindi="स्वर"><ScaleGrid value={data.scale} onChange={(scale) => update({ scale })} /></Sheet>
      <Sheet open={sheet === 'erase'} onClose={close} title="Erase everything?">
        <T>This removes your streak, profile and settings from this phone. It cannot be undone.{access.trialUsed ? ' Your free trial does not start again.' : ''}</T>
        <Button label="Erase and start again" onPress={() => { close(); reset(); resetTo('/'); }} />
        <Button kind="secondary" label="Keep everything" onPress={close} />
      </Sheet>
    </Screen>
  );
}
