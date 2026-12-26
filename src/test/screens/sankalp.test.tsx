import { fireEvent, screen } from 'expo-router/testing-library';
import { config } from '../../config';
import { addDays, dayKey } from '../../lib/dates';
import { openApp, savedData } from '../open-app';

afterEach(() => { config.payments = false; });
const press = async (label: string) => fireEvent.press(screen.getByLabelText(label));
const ago = (days: number) => dayKey(addDays(new Date(), -days));
const days = (from: number, to: number) => Object.fromEntries(Array.from({ length: from - to + 1 }, (_, i) => [ago(from - i), 1]));
const vow = (change: object) => ({ kind: 'days-11', perDay: 1, start: ago(0), paaths: {}, continuedOn: null, ...change });

test('taking a sankalp from Home, and the first paath counts towards it', async () => {
  await openApp('/home');
  await press('Take a sankalp');
  await press('11-day sankalp');
  await press('3 paaths a day');
  await press('Take this sankalp');
  expect(screen).toHavePathname('/home');
  expect((await savedData()).sankalp).toEqual(vow({ perDay: 3 }));
  expect(screen.getByText('0 of 11 days. 0 of 3 paaths today')).toBeTruthy();
  await openApp('/prayer', { sankalp: vow({ perDay: 3 }) });
  await press('Mark this paath complete');
  expect(screen.getByText('1 of 3 paaths today')).toBeTruthy();
});

test('a paath already offered today counts when the sankalp begins today', async () => {
  await openApp('/sankalp/days-11', { completedDays: [ago(0)] });
  await press('Take this sankalp');
  expect((await savedData()).sankalp?.paaths).toEqual({ [ago(0)]: 1 });
});

test('the last day completes the sankalp and opens the certificate', async () => {
  await openApp('/prayer', { name: 'Asha', sankalp: vow({ start: ago(10), paaths: days(10, 1) }) });
  await press('Mark this paath complete');
  await press('See your certificate');
  expect(screen.getByText('Sankalp complete')).toBeTruthy();
  expect(screen.getByText('Asha')).toBeTruthy();
});

test('a resting sankalp can go on once', async () => {
  await openApp('/sankalp/days-11', { sankalp: vow({ start: ago(3), paaths: { [ago(3)]: 1 } }) });
  await press('Continue my sankalp');
  expect(screen.queryByLabelText('Continue my sankalp')).toBeNull();
  expect(screen.getByText('Today’s paath is waiting')).toBeTruthy();
  expect((await savedData()).sankalp?.continuedOn).toBe(ago(0));
});

test('taking another sankalp or leaving asks first', async () => {
  await openApp('/sankalp/days-21', { sankalp: vow({}) });
  await press('Take this sankalp');
  expect((await savedData()).sankalp?.kind).toBe('days-11');
  await press('Switch sankalp');
  expect((await savedData()).sankalp?.kind).toBe('days-21');
  await openApp('/sankalp/days-11', { sankalp: vow({}) });
  await press('Leave this sankalp');
  await press('Leave sankalp');
  expect((await savedData()).sankalp).toBeNull();
});

test('with payments on, a new sankalp is locked but one already taken stays open', async () => {
  config.payments = true;
  await openApp('/sankalp/days-11');
  expect(screen.queryByLabelText('Take this sankalp')).toBeNull();
  await openApp('/sankalp/days-11', { sankalp: vow({}) });
  expect(screen.getByText('Your path')).toBeTruthy();
});

test('a certificate or an unknown sankalp goes home', async () => {
  await openApp('/sankalp/certificate');
  expect(screen).toHavePathname('/home');
  await openApp('/sankalp/zz');
  expect(screen).toHavePathname('/home');
});

test('the profile shows the month, and earlier ones back to the first paath', async () => {
  const lastMonth = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 15);
  await openApp('/profile', { paathCount: 4, completedDays: [dayKey(lastMonth)] });
  expect(screen.getByText('0 days of paath')).toBeTruthy();
  await press('Earlier month');
  expect(screen.getByText('1 day of paath')).toBeTruthy();
  expect(screen.getByLabelText(/^15 .*paath completed$/)).toBeTruthy();
});
