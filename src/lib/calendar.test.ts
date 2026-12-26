import { monthOf } from './calendar';

const now = new Date(2026, 2, 10, 9);

test('a month of paaths, Monday first', () => {
  const march = monthOf(['2026-02-28', '2026-03-01', '2026-03-10'], now);
  expect(march).toMatchObject({ title: 'March 2026', blanks: 6, done: 2, hasEarlier: true, hasLater: false });
  expect(march.days).toHaveLength(31);
  expect(march.days[9]).toEqual({ key: '2026-03-10', day: 10, done: true, today: true, future: false });
  expect(march.days[10].future).toBe(true);
});

test('going back stops at the first paath, and crosses the year', () => {
  expect(monthOf(['2025-12-31'], now, 3)).toMatchObject({ title: 'December 2025', done: 1, hasEarlier: false, hasLater: true });
  expect(monthOf([], now)).toMatchObject({ done: 0, hasEarlier: false });
});
