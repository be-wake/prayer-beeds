import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { reminderPlan, type Reminder, type Tone } from './reminders';

/** Browsers cannot schedule reminders, so the web version does not offer them. */
export const remindersSupported = Platform.OS !== 'web';
const SOUND: Record<Tone, string | false> = { bell: 'temple_bell.wav', default: 'default', silent: false };

if (remindersSupported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
    }),
  });
}

export async function requestNotifications(): Promise<boolean> {
  if (!remindersSupported) return false;
  if (Platform.OS === 'android') await ensureChannel('default'); // Android 13 asks only once a channel exists
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Android ties the sound to the channel, so each tone has its own. */
async function ensureChannel(tone: Tone) {
  const sound = SOUND[tone];
  await Notifications.setNotificationChannelAsync(`paath-${tone}`, {
    name: { bell: 'Daily paath, temple bell', default: 'Daily paath', silent: 'Daily paath, silent' }[tone],
    importance: Notifications.AndroidImportance.HIGH,
    sound: sound === false ? null : sound,
  });
}

const content = (tone: Tone) => ({ title: 'Jai Shri Ram', body: 'Your daily paath is waiting.', sound: SOUND[tone] });

/** Shows the reminder now, exactly as it will arrive. False when notifications are not allowed. */
export async function previewReminder(tone: Tone): Promise<boolean> {
  if (!(await requestNotifications())) return false;
  if (Platform.OS === 'android') await ensureChannel(tone);
  await Notifications.scheduleNotificationAsync({ content: content(tone), trigger: Platform.OS === 'android' ? { channelId: `paath-${tone}` } : null });
  return true;
}

let queue: Promise<unknown> = Promise.resolve();
/** Replaces everything pending. Runs one at a time so quick edits cannot leave duplicates. */
export function scheduleReminders(reminder: Reminder): Promise<void> {
  const run = async () => {
    if (!remindersSupported) return;
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!reminder.on || !(await Notifications.getPermissionsAsync()).granted) return;
    if (Platform.OS === 'android') await ensureChannel(reminder.tone);
    const { SchedulableTriggerInputTypes: Type } = Notifications;
    const channelId = `paath-${reminder.tone}`;
    const plan = reminderPlan(reminder, new Date());
    const triggers: Notifications.SchedulableNotificationTriggerInput[] = plan.kind === 'dates'
      ? plan.dates.map((date) => ({ type: Type.DATE, date, channelId }))
      // Expo counts Sunday as 1.
      : plan.weekdays.flatMap((day) => plan.times.map((time) => ({ type: Type.WEEKLY, weekday: day + 1, ...time, channelId })));
    for (const trigger of triggers) {
      await Notifications.scheduleNotificationAsync({ content: content(reminder.tone), trigger });
    }
  };
  const next = queue.then(run, run);
  queue = next.catch(() => {});
  return next;
}
