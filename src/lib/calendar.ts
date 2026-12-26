import { dayKey, fromKey } from './dates.ts';

export type CalendarDay = { key: string; day: number; done: boolean; today: boolean; future: boolean };
export type Month = {
  title: string;
  /** Empty places before the 1st, in a week that begins on Monday. */
  blanks: number;
  days: CalendarDay[];
  done: number;
  hasEarlier: boolean;
  hasLater: boolean;
};

/** A month of paaths, `back` months before this one. Goes back as far as the first paath. */
export function monthOf(completed: string[], now: Date, back = 0): Month {
  const first = new Date(now.getFullYear(), now.getMonth() - back, 1);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const done = new Set(completed);
  const today = dayKey(now);
  const days = Array.from({ length }, (_, i) => {
    const key = dayKey(new Date(first.getFullYear(), first.getMonth(), i + 1));
    return { key, day: i + 1, done: done.has(key), today: key === today, future: key > today };
  });
  const earliest = completed.reduce((a, b) => (b < a ? b : a), today);
  return {
    title: first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
    blanks: (first.getDay() + 6) % 7,
    days,
    done: days.filter((d) => d.done).length,
    hasEarlier: fromKey(earliest) < first,
    hasLater: back > 0,
  };
}
