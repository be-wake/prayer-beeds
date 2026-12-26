import { devanagariNumber } from './labels';
import { milestoneAt, MILESTONES, nextMilestone } from './milestones';

test('a milestone is reached on its exact paath only', () => {
  expect(milestoneAt(7)?.count).toBe(7);
  expect([milestoneAt(0), milestoneAt(8)]).toEqual([undefined, undefined]);
});

test('progress runs from the last milestone to the next', () => {
  expect(nextMilestone(0)).toMatchObject({ milestone: { count: 7 }, toGo: 7, progress: 0 });
  expect(nextMilestone(7)).toMatchObject({ milestone: { count: 21 }, toGo: 14, progress: 0 });
  expect(nextMilestone(14)).toMatchObject({ toGo: 7, progress: 0.5 });
  expect(nextMilestone(1008)).toBeNull();
});

test('milestones are listed smallest first', () => {
  const counts = MILESTONES.map((m) => m.count);
  expect(counts).toEqual([...counts].sort((a, b) => a - b));
});

test('Devanagari numerals', () => expect(devanagariNumber(1908)).toBe('१९०८'));
