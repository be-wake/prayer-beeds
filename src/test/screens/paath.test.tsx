import { act, fireEvent, screen } from 'expo-router/testing-library';
import { BackHandler } from 'react-native';
import { LINES } from '../../content/chalisa';
import { dayKey } from '../../lib/dates';
import { PACE } from '../../lib/follow';
import { END_REST } from '../../state/use-paath-end';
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
  await openApp('/text', { resume: { day: today(), line: 91 } });
  await press('Offer your prayer');
  expect(await savedData()).toMatchObject({ completedDays: [today()], paathCount: 1 }); // nothing more to press
  await press('Finish');
  expect(screen).toHavePathname('/done');
  expect(screen.getByText('A lotus has opened for today.')).toBeTruthy();
  expect(await savedData()).toMatchObject({ completedDays: [today()], paathCount: 1, resume: null });
});

test('someone who had not finished can go back, and the paath is not counted', async () => {
  await openApp('/text', { paathCount: 3, text: { day: today(), verse: 0, read: ['d1'] } });
  await press('Offer your prayer');
  await press('I have not finished reading');
  expect(screen).toHavePathname('/text');
  expect(await savedData()).toMatchObject({ completedDays: [], paathCount: 3, text: { read: ['d1'] } });
});

test('staying at the last line counts the paath once, without pressing anything', async () => {
  await openApp('/reader', { resume: { day: today(), line: LINES.length - 2 } });
  jest.useFakeTimers();
  await fireEvent.press(screen.getByText('पवनसुत हनुमान की जय॥'));
  const list = screen.getByTestId('pictures');
  const step = list.props.snapToInterval as number;
  await fireEvent.scroll(list, { nativeEvent: { contentOffset: { x: step * (LINES.length - 1) } } });
  await act(async () => { jest.advanceTimersByTime(END_REST * 1000 + 100); });
  expect((await savedData()).paathCount).toBe(1);
  await press('Offer your prayer');
  await act(async () => { jest.advanceTimersByTime(1000); });
  expect(await savedData()).toMatchObject({ paathCount: 1, resume: null });
});

test('jumping to the end to look around counts nothing', async () => {
  await openApp('/reader');
  jest.useFakeTimers();
  const list = screen.getByTestId('pictures');
  await fireEvent.scroll(list, { nativeEvent: { contentOffset: { x: (list.props.snapToInterval as number) * (LINES.length - 1) } } });
  await act(async () => { jest.advanceTimersByTime(60_000); });
  expect((await savedData()).paathCount).toBe(0);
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
  expect((await savedData()).paathCount).toBe(1);
});

test('Text only and Follow along remember the place, and offer a fresh start', async () => {
  await openApp('/text');
  await press('Doha 1 read');
  expect((await savedData()).text).toMatchObject({ day: today(), read: ['d1'] });
  await openApp('/text', { text: { day: today(), verse: 0, read: ['d1', 'd2'] } });
  expect(screen.getByText('2 of 43 verses')).toBeTruthy();
  await press('Close all flowers');
  expect((await savedData()).text?.read).toEqual([]);

  await openApp('/home', { follow: { day: today(), line: 10 } });
  expect(screen.getByText('Continue from Chaupai 2')).toBeTruthy();
  await press('Follow the tanpura');
  expect(screen.getByText('1:00 of 9:24')).toBeTruthy();
  await press('Next line');
  expect((await savedData()).follow?.line).toBe(11);
  await press('Start from the beginning');
  expect(screen.getByText('0:00 of 9:24')).toBeTruthy();
});

test('Back closes the meaning first, then leaves the reader', async () => {
  const handlers = new Set<(event: never) => boolean | null | undefined>();
  jest.spyOn(BackHandler, 'addEventListener').mockImplementation((_, handler) => { handlers.add(handler); return { remove: () => { handlers.delete(handler); } }; });
  await openApp('/home');
  await press('Begin your Paath. Your daily paath is waiting');
  handlers.clear();
  await press('Open meaning');
  expect(handlers.size).toBe(1);
  await act(async () => { expect([...handlers][0]({} as never)).toBe(true); });
  expect(screen.getByLabelText('Open meaning')).toBeTruthy();
  expect(handlers.size).toBe(0);
  await press('Open meaning');
  await press('Back');
  expect(screen).toHavePathname('/reader');
  await press('Back');
  expect(screen).toHavePathname('/home');
  jest.restoreAllMocks();
});

test('verses are shown in the chosen script, with Roman below only when asked for', async () => {
  await openApp('/text', { script: 'tamil', showRoman: true });
  expect(screen.getAllByText(/Hanumāna/).length).toBeGreaterThan(0);
  await openApp('/text', { script: 'tamil', showRoman: false });
  expect(screen.queryByText(/Hanumāna/)).toBeNull();
});
