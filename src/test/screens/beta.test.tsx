import * as Notifications from 'expo-notifications';
import { act, fireEvent, screen, waitFor } from 'expo-router/testing-library';
import { Linking } from 'react-native';
import { config } from '../../config';
import { openApp, savedData } from '../open-app';

const press = async (label: string) => fireEvent.press(screen.getByLabelText(label));
afterEach(() => { config.supportEmail = null; });

test('home counts every paath and shows the milestone ahead', async () => {
  await openApp('/home', { paathCount: 14 });
  expect(screen.getByText('14 paaths so far')).toBeTruthy();
  expect(screen.getByText('7 to go to 21')).toBeTruthy();
  expect(screen.getByText('Paath 15')).toBeTruthy();
});

test('the seventh paath is marked as a milestone, the eighth is not', async () => {
  await openApp('/prayer?from=text', { paathCount: 6 });
  await press('Finish');
  expect(screen.getByText('Seven paaths offered')).toBeTruthy();
  await openApp('/prayer?from=text', { paathCount: 7 });
  await press('Finish');
  expect(screen.queryByText('Seven paaths offered')).toBeNull();
});

test('in the text paath a flower opens for each verse, and can close again', async () => {
  await openApp('/text');
  await press('Doha 1 read');
  await press('Chaupai 1 read');
  expect(screen.getByText('2 of 43 verses')).toBeTruthy();
  await press('Doha 1 read');
  expect(screen.getByText('1 of 43 verses')).toBeTruthy();
});

test('reading twice a day saves and schedules both times', async () => {
  await openApp('/reminders', { reminder: { on: true, hour: 6, minute: 0, second: null, days: Array(7).fill(true), tone: 'bell', override: null } });
  jest.mocked(Notifications.scheduleNotificationAsync).mockClear();
  await press('Twice a day');
  await press('Second hour up');
  expect((await savedData()).reminder).toMatchObject({ hour: 6, second: { hour: 19, minute: 0 } });
  expect(screen.getByText(/^Every day at 6:00 AM and 7:00 PM\./)).toBeTruthy();
  const hours = () => jest.mocked(Notifications.scheduleNotificationAsync).mock.calls.map(([n]) => (n.trigger as { hour: number }).hour);
  await waitFor(() => expect(hours().slice(-14).sort()).toEqual([...Array(7).fill(19), ...Array(7).fill(6)].sort()));
});

test('a reminder saved before twice a day existed still works', async () => {
  await openApp('/reminders', { reminder: { on: true, hour: 5, minute: 30, days: Array(7).fill(true), tone: 'bell', override: null } as never });
  expect(screen.getByText(/^Every day at 5:30 AM\./)).toBeTruthy();
});

test('tomorrow can be skipped and brought back', async () => {
  await openApp('/reminders');
  await press('Change');
  await press('No reminder tomorrow');
  expect(screen.getByText('No reminder tomorrow')).toBeTruthy();
  expect((await savedData()).reminder.override?.skip).toBe(true);
  await press('Undo');
  expect((await savedData()).reminder.override).toBeNull();
});

test('the reminder can be previewed', async () => {
  await openApp('/reminders');
  jest.mocked(Notifications.scheduleNotificationAsync).mockClear();
  await press('Preview the reminder');
  await waitFor(() => expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledWith(expect.objectContaining({ trigger: null })));
});

test('feedback is offered only once there is an address, and carries its topic', async () => {
  await openApp('/home');
  await press('Open menu');
  expect(screen.queryByLabelText('Send feedback')).toBeNull();
  config.supportEmail = 'hello@example.com';
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  await openApp('/home');
  await press('Open menu');
  await press('Send feedback');
  await press('Reading');
  await fireEvent.changeText(screen.getByLabelText('Your message'), 'Lovely');
  await act(async () => { await press('Send by email'); });
  expect(open).toHaveBeenCalledWith('mailto:hello@example.com?subject=Hanuman%20Chalisa%20app%3A%20Reading&body=Lovely');
});

test('the reader holds the whole Chalisa, and ends on the jaikara', async () => {
  await openApp('/reader');
  expect(screen.getByText('Chaupai 40')).toBeTruthy();
  expect(screen.getAllByText('Jaikara').length).toBe(1);
});
