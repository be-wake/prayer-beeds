import assert from 'node:assert/strict';
import { accessFor } from './access';

test('trial lasts seven days', () => {
  const start = new Date(2026, 0, 1, 10);
  const at = (d: number) => accessFor(start.toISOString(), false, new Date(2026, 0, d, 10, 1));
  assert.equal(at(1).trialDaysLeft, 7);
  assert.equal(at(7).full, true);
  assert.deepEqual([at(8).full, at(8).trialDaysLeft], [false, 0]);
  assert.equal(accessFor(null, false, start).full, false);
  assert.equal(accessFor(start.toISOString(), true, new Date(2027, 0, 1)).full, true);
});

test('turning the clock back does not extend the trial', () => {
  const start = new Date(2026, 0, 10, 10).toISOString();
  const seen = new Date(2026, 0, 18, 10).toISOString();
  assert.equal(accessFor(start, false, new Date(2026, 0, 11), seen).full, false);
  assert.equal(accessFor(start, false, new Date(2026, 0, 1)).trialDaysLeft, 7, 'never more than seven');
});
