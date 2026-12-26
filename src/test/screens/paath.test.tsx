import { act, fireEvent, screen } from 'expo-router/testing-library';
import { LINES } from '../../content/chalisa';
import { dayKey } from '../../lib/dates';
import { PACE } from '../../lib/follow';
import { openApp, savedData } from '../open-app';

const press = async (label: string) => fireEvent.press(screen.getByLabelText(label));
const today = () => dayKey(new Date());
afterEach(() => jest.useRealTimers());

test('home offers to continue today’s paath, and the reader opens at that line', async () => {
  await openApp('/home', { resume: { day: today(), line: 8 } });
  await press('Continue your Paath. From Chaupai 1');
  expect(screen).toHavePathname('/reader');
  expect(screen.getByText('Verse 3 of 43')).toBeTruthy();
});

test('home offers a fresh start when the place is from another day', async () => {
  await openApp('/home', { resume: { day: '2020-01-01', line: 8 } });
  expect(screen.getByLabelText('Begin your Paath. Your daily paath is waiting')).toBeTruthy();
  expect(screen.queryByLabelText('Start from the beginning')).toBeNull();
});

test('completing a paath saves the day and opens the lotus', async () => {
  await openApp('/prayer', { resume: { day: today(), line: 91 } });
  await press('Mark this paath complete');
  expect(screen).toHavePathname('/done');
  expect(screen.getByText('A lotus has opened for today.')).toBeTruthy();
  expect(await savedData()).toMatchObject({ completedDays: [today()], paathCount: 1, resume: null });
});

test('Follow along moves by itself, pauses, and ends at the prayer', async () => {
  await openApp('/follow');
  jest.useFakeTimers();
  await press('Play');
  await act(() => { jest.advanceTimersByTime(PACE * 1000); });
  expect(screen.getByText('0:06 of 9:24')).toBeTruthy();
  await press('Pause');
  await act(() => { jest.advanceTimersByTime(PACE * 1000); });
  expect(screen.getByText('0:06 of 9:24')).toBeTruthy();
  await press('Play');
  await act(() => { jest.advanceTimersByTime(LINES.length * PACE * 1000); });
  expect(screen).toHavePathname('/prayer');
});

test('verses are shown in the chosen script, with Roman below only when asked for', async () => {
  await openApp('/text', { script: 'tamil', showRoman: true });
  expect(screen.getAllByText(/Hanumāna/).length).toBeGreaterThan(0);
  await openApp('/text', { script: 'tamil', showRoman: false });
  expect(screen.queryByText(/Hanumāna/)).toBeNull();
});
