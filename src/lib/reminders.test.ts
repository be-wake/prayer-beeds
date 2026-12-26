import assert from 'node:assert/strict';
import { dailyTimes, daysLabel, pendingOverride, reminderPlan, rhythmLabel, upcomingReminders, type Reminder } from './reminders';

const daily: Reminder = { on: true, hour: 4, minute: 30, second: null, days: Array(7).fill(true), tone: 'bell', override: null };

test('a one-time change moves only that day', () => {
  const now = new Date(2026, 0, 1, 5);
  const times = (r: Reminder) => upcomingReminders(r, now, 3).map((d) => `${d.getDate()} ${d.getHours()}:${d.getMinutes()}`);
  assert.deepEqual(times(daily), ['2 4:30', '3 4:30', '4 4:30']);
  assert.deepEqual(times({ ...daily, override: { date: '2026-01-02', hour: 7, minute: 0 } }), ['2 7:0', '3 4:30', '4 4:30']);
  assert.deepEqual(times({ ...daily, on: false }), []);
  assert.equal(upcomingReminders({ ...daily, days: [false, false, true, false, false, false, false] }, now, 30).length, 30);
  assert.equal(daysLabel([false, false, true, false, false, false, true]), 'Tue and Sat');
});

test('reminders repeat weekly, except while a one-time change is ahead', () => {
  const now = new Date(2026, 0, 1, 5);
  assert.deepEqual(reminderPlan(daily, now), { kind: 'weekly', weekdays: [0, 1, 2, 3, 4, 5, 6], times: [{ hour: 4, minute: 30 }] });
  assert.deepEqual(reminderPlan({ ...daily, on: false }, now), { kind: 'weekly', weekdays: [], times: [{ hour: 4, minute: 30 }] });
  const changed = { ...daily, override: { date: '2026-01-02', hour: 7, minute: 0 } };
  assert.equal(reminderPlan(changed, now).kind, 'dates');
  assert.equal(reminderPlan(changed, new Date(2026, 0, 3, 5)).kind, 'weekly');
  assert.ok(pendingOverride(changed, new Date(2026, 0, 2, 6)));
  assert.equal(pendingOverride(changed, new Date(2026, 0, 2, 8)), null);
});

test('twice a day rings at both times, and a changed day rings once', () => {
  const now = new Date(2026, 0, 1, 5);
  const twice = { ...daily, hour: 19, minute: 0, second: { hour: 6, minute: 0 } };
  const at = (r: Reminder, n: number) => upcomingReminders(r, now, n).map((d) => `${d.getDate()} ${d.getHours()}`);
  assert.deepEqual(at(twice, 3), ['1 6', '1 19', '2 6']);
  assert.deepEqual(at({ ...twice, override: { date: '2026-01-02', hour: 9, minute: 0 } }, 4), ['1 6', '1 19', '2 9', '3 6']);
  assert.equal(dailyTimes({ ...twice, second: { hour: 19, minute: 0 } }).length, 1, 'the same time is not rung twice');
});

test('a day can be skipped, and the usual rhythm returns after it', () => {
  const skipped = { ...daily, override: { date: '2026-01-02', hour: 4, minute: 30, skip: true } };
  const now = new Date(2026, 0, 1, 5);
  assert.deepEqual(upcomingReminders(skipped, now, 2).map((d) => d.getDate()), [3, 4]);
  assert.ok(pendingOverride(skipped, new Date(2026, 0, 2, 20)));
  assert.equal(pendingOverride(skipped, new Date(2026, 0, 3, 0, 1)), null);
});

test('the rhythm in words', () => {
  assert.equal(rhythmLabel(daily), 'Every day at 4:30 AM.');
  assert.equal(rhythmLabel({ ...daily, days: [false, false, true, false, false, false, true], second: { hour: 19, minute: 0 } }), 'Every Tue and Sat at 4:30 AM and 7:00 PM.');
  assert.equal(rhythmLabel({ ...daily, days: Array(7).fill(false) }), 'Choose the days you would like to read.');
});
