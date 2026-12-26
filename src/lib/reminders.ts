import { addDays, dayKey, fromKey } from './dates.ts';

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

/** iOS keeps at most 64 pending notifications. */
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

export type ReminderPlan =
  | { kind: 'weekly'; weekdays: number[]; hour: number; minute: number }
  | { kind: 'dates'; dates: Date[] };

/**
 * Weekly repeats go on for as long as the app is installed. They cannot skip a single day, so
 * while a one-time change is ahead the reminders are listed by date instead; the next time the
 * app is opened after that day, the weekly repeats return.
 */
export function reminderPlan(reminder: Reminder, now: Date): ReminderPlan {
  if (reminder.on && reminder.override && reminder.override.date >= dayKey(now)) {
    return { kind: 'dates', dates: upcomingReminders(reminder, now) };
  }
  const weekdays = reminder.on ? reminder.days.flatMap((on, day) => (on ? [day] : [])) : [];
  return { kind: 'weekly', weekdays, hour: reminder.hour, minute: reminder.minute };
}

/** The one-time change, while it can still ring. */
export function pendingOverride({ override }: Reminder, now: Date): Reminder['override'] {
  if (!override) return null;
  const at = fromKey(override.date);
  at.setHours(override.hour, override.minute);
  return at > now ? override : null;
}

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export function daysLabel(days: boolean[]): string {
  if (days.every(Boolean)) return 'Every day';
  const on = DAY_NAMES.filter((_, i) => days[i]);
  if (on.length === 0) return 'No days chosen';
  return on.length === 1 ? on[0] : `${on.slice(0, -1).join(', ')} and ${on[on.length - 1]}`;
}
