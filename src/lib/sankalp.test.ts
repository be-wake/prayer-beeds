import { SANKALPS, sankalpKind, type SankalpKind } from '../content/sankalps';
import { addDays, dayKey, fromKey } from './dates';
import { continued, graceDays, isOffered, standing, startChoices, takeSankalp, withSankalpPaath, type Sankalp } from './sankalp';

const kind = sankalpKind('days-11')!;
const START = new Date(2026, 0, 5, 7); // a Monday
const on = (day: number) => addDays(START, day);
/** Paaths offered on each day from the start, one number a day. */
const vow = (paaths: number[], change: Partial<Sankalp> = {}): Sankalp => ({
  ...takeSankalp(kind, 1, dayKey(START)),
  paaths: Object.fromEntries(paaths.map((n, i) => [dayKey(on(i)), n])), ...change,
});

test('one grace day for every eleven', () => {
  expect([11, 21, 22, 40, 108].map(graceDays)).toEqual([1, 2, 2, 4, 10]);
});

test('each day read is a lotus, and today stays open until it is read', () => {
  expect(standing(vow([1, 1]), kind, on(2))).toMatchObject({ status: 'open', kept: 2, today: { counts: true, done: false }, graceLeft: 1 });
  expect(standing(vow([1, 1, 1]), kind, on(2))).toMatchObject({ kept: 3, today: { done: true } });
  expect(standing(vow(Array(11).fill(1)), kind, on(10))).toMatchObject({ status: 'complete', kept: 11, total: 11 });
  expect(standing(vow(Array(11).fill(1)), kind, on(90)).status).toBe('complete');
});

test('a missed day uses a grace day, and an extra paath the next day wins it back', () => {
  expect(standing(vow([1, 0]), kind, on(2))).toMatchObject({ status: 'open', marks: ['lotus', 'grace'], graceLeft: 0, canEarnBack: true });
  expect(standing(vow([1, 0, 1]), kind, on(2))).toMatchObject({ graceLeft: 0, canEarnBack: true });
  expect(standing(vow([1, 0, 2]), kind, on(2))).toMatchObject({ marks: ['lotus', 'lotus', 'lotus'], graceLeft: 1, canEarnBack: false });
  expect(standing(vow([1, 0, 1, 2]), kind, on(3))).toMatchObject({ graceLeft: 0, canEarnBack: false }); // a day too late
});

test('with no grace left the vow rests, and can go on once with the day added', () => {
  const broken = vow([1, 0, 1, 0]);
  expect(standing(broken, kind, on(6))).toMatchObject({ status: 'resting', kept: 3, canContinue: true });
  const again = withSankalpPaath(continued(broken, on(6)), on(6));
  expect(standing(again, kind, on(6))).toMatchObject({ status: 'open', kept: 4, total: 12, marks: ['lotus', 'grace', 'lotus', 'missed', 'lotus'] });
  expect(standing(again, kind, on(8))).toMatchObject({ status: 'resting', canContinue: false });
});

test('with several paaths a day, the day counts once all are done', () => {
  const three = vow([3, 2], { perDay: 3 });
  expect(standing(three, kind, on(1))).toMatchObject({ kept: 1, today: { paaths: 2, done: false } });
  expect(standing(withSankalpPaath(three, on(1)), kind, on(1))).toMatchObject({ kept: 2, today: { paaths: 3, done: true } });
});

test('a weekday vow asks only for its own days', () => {
  const tueSat = sankalpKind('tue-sat')!;
  const taken = { ...takeSankalp(tueSat, 1, '2026-01-06'), paaths: { '2026-01-06': 1 } };
  expect(standing(taken, tueSat, new Date(2026, 0, 9))).toMatchObject({ status: 'open', marks: ['lotus'], today: { counts: false } });
  expect(standing(taken, tueSat, new Date(2026, 0, 10))).toMatchObject({ marks: ['lotus'], today: { counts: true } });
  expect(startChoices(tueSat, START).map((c) => c.label)).toEqual(['Tomorrow', 'Saturday']);
});

test('when a vow can begin', () => {
  expect(startChoices(kind, START).map((c) => c.label)).toEqual(['Today', 'Tomorrow']); // tomorrow is the Tuesday
  expect(startChoices(kind, on(2)).map((c) => c.label)).toEqual(['Today', 'Tomorrow', 'Tuesday']);
  expect(standing(takeSankalp(kind, 1, dayKey(on(1))), kind, START)).toMatchObject({ status: 'ahead', kept: 0 });
});

test('the festival vow ends on Hanuman Jayanti and is not offered late', () => {
  const jayanti = sankalpKind('jayanti-2027')!;
  expect(dayKey(addDays(fromKey(jayanti.startsOn!), jayanti.days - 1))).toBe('2027-04-20');
  expect([isOffered(jayanti, new Date(2027, 2, 12, 9)), isOffered(jayanti, new Date(2027, 2, 13))]).toEqual([true, false]);
});

test('every vow has its own id and only asks for days that exist', () => {
  expect(new Set(SANKALPS.map((s) => s.id)).size).toBe(SANKALPS.length);
  SANKALPS.forEach((s: SankalpKind) => expect(startChoices(s, START).length).toBeGreaterThan(0));
});
