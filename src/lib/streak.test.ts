import assert from 'node:assert/strict';
import { bestStreak, currentStreak, week } from './streak';

test('streaks', () => {
  const today = new Date(2026, 2, 10, 9);
  assert.equal(currentStreak([], today), 0);
  assert.equal(currentStreak(['2026-03-08', '2026-03-09'], today), 2, 'today is still open');
  assert.equal(currentStreak(['2026-03-09', '2026-03-10'], today), 2);
  assert.equal(currentStreak(['2026-03-08'], today), 0, 'a missed day ends the run');
  assert.equal(currentStreak(['2026-02-28', '2026-03-01'], new Date(2026, 2, 1)), 2, 'crosses a month');
  assert.equal(bestStreak(['2026-01-01', '2026-01-02', '2026-01-03', '2026-02-01']), 3);
  const w = week(['2026-03-09'], today); // a Tuesday
  assert.deepEqual([w[0].done, w[1].today, w[6].key], [true, true, '2026-03-15']);
});
