import assert from 'node:assert/strict';
import { daysLabel, pendingOverride, reminderPlan, upcomingReminders, type Reminder } from './reminders';

const daily: Reminder = { on: true, hour: 4, minute: 30, days: Array(7).fill(true), tone: 'bell', override: null };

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
  assert.deepEqual(reminderPlan(daily, now), { kind: 'weekly', weekdays: [0, 1, 2, 3, 4, 5, 6], hour: 4, minute: 30 });
  assert.deepEqual(reminderPlan({ ...daily, on: false }, now), { kind: 'weekly', weekdays: [], hour: 4, minute: 30 });
  const changed = { ...daily, override: { date: '2026-01-02', hour: 7, minute: 0 } };
  assert.equal(reminderPlan(changed, now).kind, 'dates');
  assert.equal(reminderPlan(changed, new Date(2026, 0, 3, 5)).kind, 'weekly');
  assert.ok(pendingOverride(changed, new Date(2026, 0, 2, 6)));
  assert.equal(pendingOverride(changed, new Date(2026, 0, 2, 8)), null);
});
