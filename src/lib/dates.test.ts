import { addDays, clockLabel, dayKey, setHalf, stepHour, stepMinute } from './dates';

test('days', () => {
  expect(dayKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05');
  expect(dayKey(addDays(new Date(2026, 1, 28), 1))).toBe('2026-03-01');
});

test('clock labels', () => {
  expect([clockLabel(0, 5), clockLabel(12, 0), clockLabel(23, 30)]).toEqual(['12:05 AM', '12:00 PM', '11:30 PM']);
});

test('the time picker steps stay within their half of the day and their hour', () => {
  expect(stepHour({ hour: 11, minute: 0 }, 1)).toEqual({ hour: 0, minute: 0 });
  expect(stepHour({ hour: 12, minute: 0 }, -1)).toEqual({ hour: 23, minute: 0 });
  expect(stepMinute({ hour: 6, minute: 55 }, 1)).toEqual({ hour: 6, minute: 0 });
  expect(stepMinute({ hour: 6, minute: 0 }, -1)).toEqual({ hour: 6, minute: 55 });
  expect(setHalf({ hour: 0, minute: 10 }, 'PM')).toEqual({ hour: 12, minute: 10 });
  expect(setHalf({ hour: 18, minute: 0 }, 'AM')).toEqual({ hour: 6, minute: 0 });
});
