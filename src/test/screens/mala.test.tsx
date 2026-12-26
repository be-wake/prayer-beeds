import { fireEvent, screen } from 'expo-router/testing-library';
import { VERSES } from '../../content/chalisa';
import { dayKey } from '../../lib/dates';
import { openApp, savedData } from '../open-app';

const press = async (label: string) => fireEvent.press(screen.getByLabelText(label));
const LAST_LINE_OF_C1 = 'जय कपीस तिहुँ लोक उजागर॥';

test('the mala waits for eleven paaths', async () => {
  await openApp('/quiz', { paathCount: 10 });
  expect(screen.getByText('Opens after 1 more paath')).toBeTruthy();
  await openApp('/mala', { paathCount: 10 });
  expect(screen).toHavePathname('/quiz');
  await openApp('/quiz', { paathCount: 11 });
  await press('Mala paath');
  expect(screen).toHavePathname('/mala');
});

test('the place is saved as verses are recited, and a flower moves it', async () => {
  await openApp('/mala', { paathCount: 11 });
  await press('Recited');
  await press('Recited');
  expect((await savedData()).mala).toEqual({ day: dayKey(new Date()), verses: 2 });
  await press('Chaupai 5');
  expect(screen.getByText('7 of 43 verses')).toBeTruthy();
  await press('Chaupai 5');
  expect(screen.getByText('6 of 43 verses')).toBeTruthy();
});

test('a forgotten verse shows while its flower is held, or with the button', async () => {
  await openApp('/mala', { paathCount: 11, showRoman: false });
  expect(screen.queryByText(LAST_LINE_OF_C1)).toBeNull();
  await fireEvent(screen.getByLabelText('Chaupai 1'), 'longPress');
  expect(screen.getByText(LAST_LINE_OF_C1)).toBeTruthy();
  await fireEvent(screen.getByLabelText('Chaupai 1'), 'pressOut');
  expect(screen.queryByText(LAST_LINE_OF_C1)).toBeNull();
  await press('Show verse');
  expect(screen.getByText(VERSES[0].lines[0])).toBeTruthy();
  await press('Hide verse');
  expect(screen.queryByText(VERSES[0].lines[0])).toBeNull();
});

test('a finished mala counts as a paath', async () => {
  await openApp('/mala', { paathCount: 11, mala: { day: dayKey(new Date()), verses: 42 } });
  await press('Recited');
  await press('Offer your prayer');
  await press('Mark this paath complete');
  expect(await savedData()).toMatchObject({ paathCount: 12, mala: null });
});
