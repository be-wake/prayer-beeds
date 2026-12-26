import * as Notifications from 'expo-notifications';
import { scheduleReminders } from './notifications';
import type { Reminder } from './reminders';

const reminder: Reminder = { on: true, hour: 4, minute: 30, second: null, days: [true, false, true, false, false, false, false], tone: 'bell', override: null };
const scheduled = () => jest.mocked(Notifications.scheduleNotificationAsync).mock.calls.map(([request]) => request);
beforeEach(() => jest.clearAllMocks());

test('sets one weekly reminder for each chosen day, with the bell', async () => {
  await scheduleReminders(reminder);
  expect(Notifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
  expect(scheduled().map((r) => r.trigger)).toEqual([
    expect.objectContaining({ type: 'weekly', weekday: 1, hour: 4, minute: 30 }),
    expect.objectContaining({ type: 'weekly', weekday: 3, hour: 4, minute: 30 }),
  ]);
  expect(scheduled()[0].content.sound).toBe('temple_bell.wav');
});

test('sets nothing when reminders are off or not allowed, but still clears the old ones', async () => {
  await scheduleReminders({ ...reminder, on: false });
  jest.mocked(Notifications.getPermissionsAsync).mockResolvedValueOnce({ granted: false } as never);
  await scheduleReminders(reminder);
  expect(scheduled()).toEqual([]);
  expect(Notifications.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(2);
});

test('quick edits run one after another, so the last one wins without duplicates', async () => {
  const order: string[] = [];
  jest.mocked(Notifications.cancelAllScheduledNotificationsAsync).mockImplementation(async () => { order.push('clear'); });
  jest.mocked(Notifications.scheduleNotificationAsync).mockImplementation(async () => { order.push('set'); return 'id'; });
  await Promise.all([scheduleReminders(reminder), scheduleReminders(reminder)]);
  expect(order).toEqual(['clear', 'set', 'set', 'clear', 'set', 'set']);
});
