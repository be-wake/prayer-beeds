import * as Notifications from 'expo-notifications';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { AppState, Linking, Platform, type AppStateStatus } from 'react-native';
import { reminderTrouble } from '../../lib/notifications';
import { INITIAL } from '../../state/app-data';
import { openApp, savedData } from '../open-app';

const on = { reminder: { ...INITIAL.reminder, on: true } };
const press = async (label: string) => fireEvent.press(await screen.findByLabelText(label));
const refuse = (fn: unknown) => jest.mocked(fn as typeof Notifications.getPermissionsAsync).mockResolvedValue({ granted: false } as never);
const allow = (fn: unknown) => jest.mocked(fn as typeof Notifications.getPermissionsAsync).mockResolvedValue({ granted: true } as never);
afterEach(() => {
  [Notifications.getPermissionsAsync, Notifications.requestPermissionsAsync, Notifications.getExactAlarmPermissionsAsync].forEach(allow);
  jest.mocked(Notifications.getNotificationChannelAsync).mockResolvedValue(null);
  jest.restoreAllMocks();
});

test('home says when reminders are blocked, and stops once they are allowed again', async () => {
  const listeners: ((state: AppStateStatus) => void)[] = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_, listener) => { listeners.push(listener as never); return { remove: () => {} } as never; });
  const settings = jest.spyOn(Linking, 'openSettings').mockResolvedValue(undefined);
  refuse(Notifications.getPermissionsAsync);
  refuse(Notifications.requestPermissionsAsync);
  await openApp('/home', on);
  await press('Turn them on');
  await waitFor(() => expect(settings).toHaveBeenCalled());
  allow(Notifications.getPermissionsAsync);
  await act(async () => { listeners.forEach((listener) => listener('active')); });
  await waitFor(() => expect(screen.queryByText('Your reminders are blocked')).toBeNull());
});

test('nothing is said while the reminder is off', async () => {
  refuse(Notifications.getPermissionsAsync);
  await openApp('/home');
  expect(screen.queryByText('Your reminders are blocked')).toBeNull();
});

test('on Android a reminder that may be late can be put right, or left as it is', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  refuse(Notifications.getExactAlarmPermissionsAsync);
  await openApp('/home', on);
  await press('Allow');
  expect(Notifications.requestExactAlarmPermissionsAsync).toHaveBeenCalled();
  await press('Not needed');
  expect(screen.queryByText('Your reminders may come late')).toBeNull();
  expect((await savedData()).lateRemindersOk).toBe(true);
});

test('on Android a silenced channel counts as blocked', async () => {
  jest.replaceProperty(Platform, 'OS', 'android');
  jest.mocked(Notifications.getNotificationChannelAsync).mockResolvedValue({ importance: Notifications.AndroidImportance.NONE } as never);
  expect(await reminderTrouble('bell')).toBe('blocked');
});
