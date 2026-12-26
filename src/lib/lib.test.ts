import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CHARACTERS } from '../content/glossary.ts';
import { LINES, VERSES } from '../content/chalisa.ts';
import { SCRIPTS } from '../content/scripts.ts';
import { accessFor } from './access.ts';
import { buildQuiz } from './quiz.ts';
import { daysLabel, pendingOverride, reminderPlan, upcomingReminders, type Reminder } from './reminders.ts';
import { loadSaved, withDefaults, type Storage } from './saved.ts';
import { bestStreak, currentStreak, week } from './streak.ts';
import { transliterate } from './transliterate.ts';

test('the text has 2 dohas, 40 chaupais and a closing doha', () => {
  assert.equal(VERSES.length, 43);
  assert.deepEqual([VERSES[0].id, VERSES[1].id, VERSES[2].id, VERSES[41].id, VERSES[42].id], ['d1', 'd2', 'c1', 'c40', 'd3']);
  for (const v of VERSES) assert.equal(v.lines.length, v.kind === 'doha' ? 4 : 2, v.id);
});

test('every glossed word and glossary name appears in its verse', () => {
  for (const v of VERSES) for (const w of v.words) {
    assert.ok(w.meaning, `${v.id} ${w.word}`);
    assert.ok(v.lines.join(' ').replace(/[।॥]/g, '').includes(w.word), `${v.id} ${w.word}`);
  }
  for (const c of CHARACTERS) for (const { word, verseId } of c.calledAs) {
    assert.ok(VERSES.find((v) => v.id === verseId)?.lines.join(' ').includes(word), `${c.id} ${word}`);
  }
});

test('transliteration leaves no Devanagari letters or unassigned code points', () => {
  for (const { id } of SCRIPTS) for (const { text } of LINES) {
    const out = transliterate(text, id);
    assert.doesNotMatch(out, /\p{Cn}/u, `${id}: ${out}`);
    if (id !== 'devanagari' && id !== 'marathi') assert.doesNotMatch(out, /[\u0900-\u0963]/, `${id}: ${out}`);
  }
});

test('transliteration spells known words correctly', () => {
  assert.equal(transliterate('जय हनुमान ज्ञान गुन सागर।', 'roman'), 'Jaya Hanumāna jñāna guna sāgara');
  assert.equal(transliterate('राम', 'tamil'), 'ராம');
  assert.equal(transliterate('ज्ञान', 'gurmukhi'), 'ਗਿਆਨ');
  assert.equal(transliterate('बुद्धि', 'gurmukhi'), 'ਬੁੱਧਿ');
  assert.equal(transliterate('कंचन', 'bengali'), 'কঞ্চন');
  assert.equal(transliterate('राम', 'assamese'), 'ৰাম');
  assert.equal(transliterate('ज्ञान', 'urdu'), 'گیان');
  assert.equal(transliterate('लाये', 'urdu'), 'لائے');
});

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

test('trial lasts seven days', () => {
  const start = new Date(2026, 0, 1, 10);
  const at = (d: number) => accessFor(start.toISOString(), false, new Date(2026, 0, d, 10, 1));
  assert.equal(at(1).trialDaysLeft, 7);
  assert.equal(at(7).full, true);
  assert.deepEqual([at(8).full, at(8).trialDaysLeft], [false, 0]);
  assert.equal(accessFor(null, false, start).full, false);
  assert.equal(accessFor(start.toISOString(), true, new Date(2027, 0, 1)).full, true);
});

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

test('turning the clock back does not extend the trial', () => {
  const start = new Date(2026, 0, 10, 10).toISOString();
  const seen = new Date(2026, 0, 18, 10).toISOString();
  assert.equal(accessFor(start, false, new Date(2026, 0, 11), seen).full, false);
  assert.equal(accessFor(start, false, new Date(2026, 0, 1)).trialDaysLeft, 7, 'never more than seven');
});

const memory = (start: Record<string, string>) => {
  const kept = { ...start };
  const storage: Storage = { getItem: async (k) => kept[k] ?? null, setItem: async (k, v) => { kept[k] = v; } };
  return { kept, storage };
};
test('saved data survives damage and failed reads', async () => {
  const good = memory({ k: '{"name":"A"}' });
  assert.deepEqual(await loadSaved(good.storage, 'k', 0), { data: { name: 'A' }, canSave: true });
  good.kept.k = '{"name":"A';
  assert.deepEqual((await loadSaved(good.storage, 'k', 0)).data, { name: 'A' }, 'falls back to the last good copy');
  assert.equal(good.kept['k/damaged'], '{"name":"A');

  assert.deepEqual(await loadSaved(memory({}).storage, 'k', 0), { data: null, canSave: true }, 'first launch');

  let reads = 0;
  const flaky: Storage = { ...memory({ k: '{"name":"B"}' }).storage };
  const read = flaky.getItem;
  flaky.getItem = async (k) => { if (reads++ === 0) throw new Error('busy'); return read(k); };
  assert.deepEqual((await loadSaved(flaky, 'k', 0)).data, { name: 'B' }, 'tries again');
  flaky.getItem = async () => { throw new Error('locked'); };
  assert.deepEqual(await loadSaved(flaky, 'k', 0), { data: null, canSave: false }, 'never saves over data it could not read');

  const defaults = { name: '', count: 0, days: [] as string[], start: null as string | null };
  assert.deepEqual(withDefaults({ name: 5, count: 2, days: {}, start: 'x', old: 1 }, defaults), { name: '', count: 2, days: [], start: 'x' });
});

test('quizzes offer three different options with one right answer', () => {
  for (const mode of ['blank', 'next', 'picture'] as const) for (let run = 0; run < 30; run++) {
    const quiz = buildQuiz(mode, LINES.map((_, i) => i));
    assert.equal(quiz.length, 10);
    for (const q of quiz) {
      assert.equal(new Set(q.options).size, 3);
      assert.ok(q.options.includes(q.answer));
    }
  }
  assert.equal(buildQuiz('picture', []).length, 0);
});
