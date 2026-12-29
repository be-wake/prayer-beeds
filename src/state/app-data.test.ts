import { erased, INITIAL, lineToFollow, lineToResume, textPlace, withTextPlace, restore, showsRoman, withPaathDone, withPaathUndone, withQuizScore, withTrialSeen, withVerseUnderstood } from './app-data';

const now = new Date(2026, 2, 10, 6);

test('restoring fills gaps and drops choices that no longer exist', () => {
  expect(restore(null)).toEqual(INITIAL);
  const data = restore({ name: 'Asha', script: 'klingon', textSize: 'huge', scale: 'zz', reminder: { on: true, hour: 5 } });
  expect(data).toMatchObject({ name: 'Asha', script: 'devanagari', textSize: 'standard', scale: 'cs', reminder: { on: true, hour: 5, tone: 'bell' } });
});

test('a second paath on the same day counts, but the day is kept once', () => {
  const once = withPaathDone({ ...INITIAL, resume: { day: '2026-03-10', line: 9 } }, now);
  expect(once).toMatchObject({ completedDays: ['2026-03-10'], paathCount: 1, resume: null });
  expect(withPaathDone(once, now)).toMatchObject({ completedDays: ['2026-03-10'], paathCount: 2 });
});

test('a paath counted too early can be taken back', () => {
  const before = { ...INITIAL, completedDays: ['2026-03-09'], paathCount: 4, resume: { day: '2026-03-10', line: 9 } };
  const later = { ...withPaathDone(before, now), name: 'Asha' };
  expect(withPaathUndone(later, before)).toEqual({ ...before, name: 'Asha' });
});

test('only today’s place is resumed', () => {
  expect(lineToResume({ resume: { day: '2026-03-10', line: 7 } }, now)).toBe(7);
  expect(lineToResume({ resume: { day: '2026-03-09', line: 7 } }, now)).toBe(0);
  expect(lineToResume({ resume: null }, now)).toBe(0);
});

test('Text only and Follow along are resumed on the same day, until a paath is done', () => {
  let data = withTextPlace(INITIAL, { read: ['d1'] }, now);
  data = withTextPlace(data, { verse: 4 }, now);
  data = { ...data, follow: { day: '2026-03-10', line: 9 } };
  expect(textPlace(data, now)).toMatchObject({ verse: 4, read: ['d1'] });
  expect(lineToFollow(data, now)).toBe(9);
  const tomorrow = new Date(2026, 2, 11, 6);
  expect([textPlace(data, tomorrow).read, lineToFollow(data, tomorrow)]).toEqual([[], 0]);
  expect(withPaathDone(data, now)).toMatchObject({ follow: null, text: null });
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
