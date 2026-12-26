const pad = (n: number) => String(n).padStart(2, '0');

/** Local calendar day as YYYY-MM-DD. */
export const dayKey = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Adds calendar days (safe across daylight-saving changes). */
export const addDays = (date: Date, days: number) =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, date.getHours(), date.getMinutes());

export const fromKey = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export const clockLabel = (hour: number, minute: number) =>
  `${hour % 12 || 12}:${pad(minute)} ${hour < 12 ? 'AM' : 'PM'}`;

export type Time = { hour: number; minute: number };
/** Changes the hour on a 12-hour clock without crossing between AM and PM. */
export const stepHour = ({ hour, minute }: Time, step: 1 | -1): Time =>
  ({ hour: ((hour % 12) + step + 12) % 12 + (hour < 12 ? 0 : 12), minute });
/** Five minutes at a time, leaving the hour alone. */
export const stepMinute = ({ hour, minute }: Time, step: 1 | -1): Time => ({ hour, minute: (minute + step * 5 + 60) % 60 });
export const setHalf = ({ hour, minute }: Time, half: 'AM' | 'PM'): Time => ({ hour: (hour % 12) + (half === 'AM' ? 0 : 12), minute });
