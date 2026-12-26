import { fireEvent, render, screen } from '@testing-library/react-native';
import { DayPicker, TimePicker } from './pickers';

test('the time picker reports the new time', async () => {
  const onChange = jest.fn();
  await render(<TimePicker hour={11} minute={55} onChange={onChange} />);
  for (const label of ['Hour up', 'Minute up', 'PM']) await fireEvent.press(screen.getByLabelText(label));
  expect(onChange.mock.calls.map(([time]) => time)).toEqual([{ hour: 0, minute: 55 }, { hour: 11, minute: 0 }, { hour: 23, minute: 55 }]);
});

test('the day picker changes one day and leaves the rest', async () => {
  const onChange = jest.fn();
  await render(<DayPicker days={Array(7).fill(true)} onChange={onChange} />);
  await fireEvent.press(screen.getByLabelText('Tuesday'));
  expect(onChange).toHaveBeenCalledWith([true, true, false, true, true, true, true]);
});
