import * as Notifications from 'expo-notifications';
import { fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { StyleSheet } from 'react-native';
import { openApp, savedData } from '../open-app';

const press = async (label: string) => fireEvent.press(screen.getByLabelText(label));

test('setup from the first screen to home', async () => {
  await openApp('/welcome', { onboarded: false });
  await press('Continue');
  expect(screen.getByText('Please enter your name')).toBeTruthy();
  await fireEvent.changeText(screen.getByLabelText('Your name'), ' Asha ');
  await press('Continue');
  expect(screen).toHavePathname('/setup/script');
  await press('Tamil');
  await press('Large');
  await press('Continue');
  expect(screen).toHavePathname('/setup/remind');
  await press('Remind me');
  await waitFor(() => expect(screen).toHavePathname('/home'));
  expect(await savedData()).toMatchObject({ onboarded: true, name: 'Asha', script: 'tamil', textSize: 'large', reminder: { on: true } });
});

test('a larger text size makes the verses larger', async () => {
  const size = () => StyleSheet.flatten(screen.getAllByText('जय हनुमान ज्ञान गुन सागर।')[0].props.style).fontSize!;
  await openApp('/text');
  const standard = size();
  await openApp('/text', { textSize: 'largest' });
  expect(size()).toBeCloseTo(standard * 1.45);
});

test('a refused permission leaves the reminder off and says where to change it', async () => {
  jest.mocked(Notifications.requestPermissionsAsync).mockResolvedValueOnce({ granted: false } as never);
  await openApp('/reminders');
  await press('Daily reminder');
  await waitFor(() => expect(screen.getByLabelText('Open phone settings')).toBeTruthy());
  expect((await savedData()).reminder.on).toBe(false);
});

test('a day can be left out of the reminder', async () => {
  await openApp('/reminders');
  await press('Sunday');
  expect((await savedData()).reminder.days).toEqual([false, true, true, true, true, true, true]);
});

test('erasing everything clears the profile and starts again', async () => {
  await openApp('/settings', { name: 'Asha', completedDays: ['2026-01-01'] });
  await press('Erase everything');
  await press('Erase and start again');
  expect(screen).toHavePathname('/');
  expect(await savedData()).toMatchObject({ onboarded: false, name: '', completedDays: [] });
});
