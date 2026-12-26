import { fireEvent, render, screen } from '@testing-library/react-native';
import { ThemeProvider } from '../../theme/theme';
import { dark, light } from '../../theme/tokens';
import { T } from '../text';
import { Button, Chip, Choice, Row, Toggle } from '.';

// None of these need the app's data, so they render on their own.
test('a button presses, unless it is disabled or busy', async () => {
  const onPress = jest.fn();
  await render(<><Button label="Go" onPress={onPress} /><Button label="Wait" disabled onPress={onPress} /><Button label="Busy" loading onPress={onPress} /></>);
  for (const label of ['Go', 'Wait', 'Busy']) await fireEvent.press(screen.getByLabelText(label));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('choices, chips and toggles tell a screen reader their state', async () => {
  const onChange = jest.fn();
  await render(
    <>
      <Choice label="Tamil" selected onPress={jest.fn()}><T>Tamil</T></Choice>
      <Choice label="Urdu" selected={false} onPress={jest.fn()}><T>Urdu</T></Choice>
      <Chip label="AM" selected onPress={jest.fn()} />
      <Toggle label="Reminder" on={false} onChange={onChange} />
    </>,
  );
  expect(screen.getByRole('radio', { name: 'Tamil' })).toBeChecked();
  expect(screen.getByRole('radio', { name: 'Urdu' })).not.toBeChecked();
  await fireEvent.press(screen.getByRole('switch', { name: 'Reminder' }));
  expect(onChange).toHaveBeenCalledWith(true);
});

test('a row is a button only when it leads somewhere', async () => {
  await render(<><Row title="Plain" /><Row title="Link" onPress={jest.fn()} /></>);
  expect(screen.queryByRole('button', { name: 'Plain' })).toBeNull();
  expect(screen.getByRole('button', { name: 'Link' })).toBeTruthy();
});

test('colours follow the theme', async () => {
  await render(<T>Light</T>);
  expect(screen.getByText('Light')).toHaveStyle({ color: light.ink });
  await render(<ThemeProvider preference="dark" reducedMotion><T>Dark</T></ThemeProvider>);
  expect(screen.getByText('Dark')).toHaveStyle({ color: dark.ink });
});
