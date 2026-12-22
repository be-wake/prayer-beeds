import { addDays, dayKey, fromKey } from './dates.ts';

/** Days in a row up to today. Today still being open does not break the run. */
export function currentStreak(days: string[], today: Date): number {
  const done = new Set(days);
  let cursor = done.has(dayKey(today)) ? today : addDays(today, -1);
  let count = 0;
  while (done.has(dayKey(cursor))) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

export function bestStreak(days: string[]): number {
  const done = new Set(days);
  let best = 0;
  for (const day of done) {
    if (done.has(dayKey(addDays(fromKey(day), -1)))) continue; // not the start of a run
    let length = 1;
    while (done.has(dayKey(addDays(fromKey(day), length)))) length++;
    best = Math.max(best, length);
  }
  return best;
}

export type WeekDay = { key: string; label: string; done: boolean; today: boolean };

/** The current week, Monday first. */
export function week(days: string[], today: Date): WeekDay[] {
  const done = new Set(days);
  const monday = addDays(today, -((today.getDay() + 6) % 7));
  return ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((label, i) => {
    const key = dayKey(addDays(monday, i));
    return { key, label, done: done.has(key), today: key === dayKey(today) };
  });
}
