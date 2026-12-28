import { View } from 'react-native';
import { Header, Screen } from '../components/screen';
import { T } from '../components/text';
import { config } from '../config';
import { useTheme } from '../theme/theme';

/** The web copy of this page is the policy linked from the stores, so it speaks of the app everywhere. */
const device = 'on your device';
const PARTS: { title: string; body: string }[] = [
  { title: 'What the app keeps', body: `Your name if you give one, your symbol, script, reminder and settings, the days you completed a paath, and your progress in study and games. All of it is kept ${device}.` },
  { title: 'What the app sends', body: 'Nothing. There is no account, no advertising and no tracking, and we do not receive, sell or share your information. If you choose to send feedback, your own email app opens, and we receive only the email you send.' },
  { title: 'Backups', body: 'If your phone backs up its apps, for example to iCloud or Google, this information may be part of your own backup.' },
  { title: 'Your prayer', body: 'The microphone picture on the prayer screen is only a gesture. The app never listens or records, and does not ask to use the microphone.' },
  { title: 'Reminders', body: 'Notifications are used only for the reminders you set. Your phone creates them; they are not sent from a server.' },
  { title: 'Removing your information', body: `Choose “Erase everything” in Settings to remove everything kept ${device}. Deleting the app removes it from the device too. Until then it is kept so that your streak carries on.` },
];

export default function Privacy() {
  const { colors } = useTheme();
  return (
    <Screen header={<Header title="Privacy policy" hindi="गोपनीयता" />}>
      <T kind="lead" color={colors.muted} style={{ marginTop: 20 }}>Your paath is between you and Hanuman.</T>
      <T color={colors.body} style={{ marginTop: 8 }}>This is the privacy policy of the Hanuman Chalisa app. It was last changed on 28 December 2026.</T>
      {PARTS.map(({ title, body }) => (
        <View key={title} style={{ marginTop: 22, gap: 4 }}><T kind="section">{title}</T><T color={colors.body}>{body}</T></View>
      ))}
      {config.supportEmail && <T color={colors.body} style={{ marginTop: 22 }}>Questions? Write to {config.supportEmail}.</T>}
    </Screen>
  );
}
