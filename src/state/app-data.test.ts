import { erased, INITIAL, lineToResume, malaPlace, restore, showsRoman, withPaathDone, withQuizScore, withTrialSeen, withVerseUnderstood } from './app-data';

const now = new Date(2026, 2, 10, 6);

test('restoring fills gaps and drops choices that no longer exist', () => {
  expect(restore(null)).toEqual(INITIAL);
  const data = restore({ name: 'Asha', script: 'klingon', scale: 'zz', reminder: { on: true, hour: 5 } });
  expect(data).toMatchObject({ name: 'Asha', script: 'devanagari', scale: 'cs', reminder: { on: true, hour: 5, tone: 'bell' } });
});

test('a second paath on the same day counts, but the day is kept once', () => {
  const once = withPaathDone({ ...INITIAL, resume: { day: '2026-03-10', line: 9 } }, now);
  expect(once).toMatchObject({ completedDays: ['2026-03-10'], paathCount: 1, resume: null });
  expect(withPaathDone(once, now)).toMatchObject({ completedDays: ['2026-03-10'], paathCount: 2 });
});

test('a paath also counts towards the sankalp, and an unknown sankalp is let go', () => {
  const sankalp = { kind: 'days-11', perDay: 1, start: '2026-03-10', paaths: {}, continuedOn: null };
  expect(withPaathDone({ ...INITIAL, sankalp }, now).sankalp?.paaths).toEqual({ '2026-03-10': 1 });
  expect(restore({ sankalp })).toMatchObject({ sankalp });
  expect(restore({ sankalp: { ...sankalp, kind: 'gone' } }).sankalp).toBeNull();
});

test('a mala is kept for today only, and ends with the paath', () => {
  const mala = { day: '2026-03-10', verses: 12 };
  expect([malaPlace({ mala }, now), malaPlace({ mala }, new Date(2026, 2, 11)), malaPlace({ mala: null }, now)]).toEqual([12, 0, 0]);
  expect(withPaathDone({ ...INITIAL, mala }, now).mala).toBeNull();
});

test('only today’s place is resumed', () => {
  expect(lineToResume({ resume: { day: '2026-03-10', line: 7 } }, now)).toBe(7);
  expect(lineToResume({ resume: { day: '2026-03-09', line: 7 } }, now)).toBe(0);
  expect(lineToResume({ resume: null }, now)).toBe(0);
});

test('the latest moment of a trial only moves forward', () => {
  expect(withTrialSeen(INITIAL, now)).toBe(INITIAL);
  const seen = withTrialSeen({ ...INITIAL, trialStart: now.toISOString() }, now);
  expect(seen.trialSeen).toBe(now.toISOString());
  expect(withTrialSeen(seen, new Date(2026, 0, 1))).toBe(seen);
});

test('study and game progress', () => {
  expect(withVerseUnderstood(withVerseUnderstood(INITIAL, 'c1'), 'c1').understood).toEqual(['c1']);
  expect(withQuizScore(withQuizScore(INITIAL, 'blank', 8), 'blank', 5).quizBest).toEqual({ blank: 8 });
});

test('erasing keeps the trial, and nothing personal', () => {
  const data = { ...INITIAL, name: 'Asha', completedDays: ['2026-03-10'], trialStart: 'x', trialSeen: 'y' };
  expect(erased(data)).toEqual({ ...INITIAL, trialStart: 'x', trialSeen: 'y' });
});

test('Roman is never shown below Roman', () => {
  expect(showsRoman({ showRoman: true, script: 'tamil' })).toBe(true);
  expect(showsRoman({ showRoman: true, script: 'roman' })).toBe(false);
  expect(showsRoman({ showRoman: false, script: 'tamil' })).toBe(false);
});
