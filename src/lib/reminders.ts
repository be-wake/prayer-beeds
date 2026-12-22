import { addDays, dayKey } from './dates.ts';

export type Tone = 'bell' | 'default' | 'silent';
export type Reminder = {
  on: boolean;
  hour: number;
  minute: number;
  /** Index 0 is Sunday, as in Date.getDay(). */
  days: boolean[];
  tone: Tone;
  /** A one-time change for a single day; the regular schedule is untouched. */
  override: { date: string; hour: number; minute: number } | null;
};

/** iOS keeps at most 64 pending notifications; the list is topped up on every launch. */
export const REMINDERS_AHEAD = 30;

/** The next reminder moments, with any one-time change replacing that day's usual time. */
export function upcomingReminders(reminder: Reminder, now: Date, count = REMINDERS_AHEAD): Date[] {
  if (!reminder.on) return [];
  const out: Date[] = [];
  for (let i = 0; out.length < count && i <= count * 7; i++) {
    const day = addDays(now, i);
    const change = reminder.override?.date === dayKey(day) ? reminder.override : null;
    if (!change && !reminder.days[day.getDay()]) continue;
    const { hour, minute } = change ?? reminder;
    const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, minute);
    if (at > now) out.push(at);
  }
  return out;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function daysLabel(days: boolean[]): string {
  if (days.every(Boolean)) return 'Every day';
  const on = DAY_NAMES.filter((_, i) => days[i]);
  if (on.length === 0) return 'No days chosen';
  return on.length === 1 ? on[0] : `${on.slice(0, -1).join(', ')} and ${on[on.length - 1]}`;
}
