import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { LanguageList, ScriptPicker, TextSizePicker } from '../components/pickers';
import { Header, Screen } from '../components/screen';
import { ScaleGrid } from '../components/tanpura-controls';
import { Button, Chip, ListCard, Row, SectionHeader, Sheet } from '../components/ui';
import { ReadingText, RomanAid, T, VerseText } from '../components/text';
import { verseById } from '../content/chalisa';
import { textSizeLabel } from '../content/text-sizes';
import { hasLanguageChoice, scriptInfo } from '../content/scripts';
import { config } from '../config';
import { scaleLabel } from '../content/tanpura';
import { plural } from '../lib/labels';
import { remindersSupported } from '../lib/notifications';
import { daysLabel, timesLabel } from '../lib/reminders';
import { showsRoman } from '../state/app-data';
import { useApp } from '../state/app-state';
import { useTheme } from '../theme/theme';
import { useResetTo } from '../state/use-reset-to';

const SAMPLE = verseById('c1')!;

export default function Settings() {
  const { data, access, update, reset } = useApp();
  const { colors } = useTheme();
  const router = useRouter();
  const resetTo = useResetTo();
  const [sheet, setSheet] = useState<'script' | 'size' | 'language' | 'scale' | 'erase' | null>(null);
  const close = () => setSheet(null);
  const { reminder } = data;
  return (
    <Screen header={<Header title="Settings" hindi="व्यवस्था" />}>
      <SectionHeader title="Reading" hindi="पाठ" />
      <ListCard>
        <Row first title="Text size" detail={textSizeLabel(data.textSize)} onPress={() => setSheet('size')} />
        <Row title="Script" detail={`${scriptInfo(data.script).name}${showsRoman(data) ? ' + Roman' : ''}`} onPress={() => setSheet('script')} />
        {hasLanguageChoice && <Row title="Explanations" detail="English" onPress={() => setSheet('language')} />}
        <Row title="Tanpura scale" detail={scaleLabel(data.scale)} onPress={() => setSheet('scale')} />
      </ListCard>
      {remindersSupported && (
        <>
          <SectionHeader title="Reminders" hindi="स्मरण" />
          <ListCard>
            <Row first title="Reminders and sound" detail={reminder.on ? `${daysLabel(reminder.days)}, ${timesLabel(reminder)}` : 'Off'} onPress={() => router.push('/reminders')} />
          </ListCard>
        </>
      )}
      <SectionHeader title="Appearance" hindi="रूप" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {(['system', 'light', 'dark'] as const).map((t) => (
          <Chip key={t} label={{ system: 'Match phone', light: 'Light', dark: 'Dark' }[t]} selected={data.theme === t} onPress={() => update({ theme: t })} />
        ))}
      </View>
      <SectionHeader title="Account" hindi="खाता" />
      <ListCard>
        <Row first title="Profile" detail={data.name || 'Add your name'} onPress={() => router.push('/profile')} />
        {config.payments && <Row title="Plan" detail={data.subscribed ? 'Active' : access.trialDaysLeft ? `Trial, ${plural(access.trialDaysLeft, 'day')} left` : 'Free reading'} onPress={() => router.push('/trial')} />}
        {config.supportEmail && <Row title="Give feedback" onPress={() => router.push('/feedback')} />}
        <Row title="Privacy policy" detail="What the app keeps, and where" onPress={() => router.push('/privacy')} />
        <Row title="Erase everything" detail="Streak, profile and settings on this phone" onPress={() => setSheet('erase')} />
      </ListCard>

      <Sheet open={sheet === 'size'} onClose={close} title="Text size">
        <TextSizePicker value={data.textSize} onChange={(textSize) => update({ textSize })} />
        {SAMPLE.lines.map((line) => <View key={line}><VerseText>{line}</VerseText><RomanAid color={colors.caption}>{line}</RomanAid></View>)}
        <ReadingText color={colors.body}>{SAMPLE.meaning}</ReadingText>
      </Sheet>
      <Sheet open={sheet === 'script'} onClose={close} title="Script" hindi="लिपि"><ScriptPicker script={data.script} showRoman={data.showRoman} onChange={update} /></Sheet>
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
