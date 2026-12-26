import { fireEvent, screen } from 'expo-router/testing-library';
import { openApp } from '../open-app';

const press = async (label: string) => fireEvent.press(screen.getByLabelText(label));
const DEVANAGARI = /[\u0900-\u097F]/;

test.each(['/home', '/quiz', '/mala', '/profile', '/reminders', '/settings', '/sankalp', '/sankalp/days-11', '/prayer', '/follow', '/done', '/privacy'])('%s labels things in one language', async (url) => {
  // With the verses in Roman, any Devanagari left would be a label.
  await openApp(url, { script: 'roman', name: 'Asha' });
  const mixed = screen.queryAllByText(DEVANAGARI).filter((t) => t.props['aria-hidden'] !== true);
  expect(mixed).toHaveLength(0);
});

test('every way to read and learn is one press from Home', async () => {
  for (const [label, path] of [['Text only', '/text'], ['Follow the tanpura', '/follow'], ['Study with meaning', '/study'], ['Recall games', '/quiz'], ['Take a sankalp', '/sankalp'], ['About Hanuman', '/glossary'], ['Settings', '/settings']]) {
    await openApp('/home');
    await press(label);
    expect(screen).toHavePathname(path);
  }
});

test('the reader steps forward and back with a matching pair', async () => {
  await openApp('/reader');
  const look = (label: string) => { const { opacity, ...style } = screen.getByLabelText(label).props.style; return style; };
  expect(look('Previous line')).toEqual(look('Next line'));
  for (let i = 0; i < 4; i++) await press('Next line');
  expect(screen.getByText('Verse 2 of 43')).toBeTruthy();
  await press('Previous line');
  expect(screen.getByText('Verse 1 of 43')).toBeTruthy();
});

test('the meaning opens and closes over the text', async () => {
  await openApp('/reader');
  expect(screen.queryByLabelText('Close meaning')).toBeNull();
  await press('Meaning');
  expect(screen.getByLabelText('Meaning')).toBeExpanded();
  await press('Close meaning');
  expect(screen.getByLabelText('Meaning')).toBeCollapsed();
});
