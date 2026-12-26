import { sankalpKind, type SankalpKind } from '../content/sankalps';
import { addDays, dayKey, fromKey } from './dates.ts';

/**
 * A vow the reader has taken. Only what the reader did is kept; how the vow stands
 * is worked out from it by `standing`, so it is right however long the app was closed.
 */
export type Sankalp = {
  kind: string;
  /** Paaths needed for a day to count. */
  perDay: number;
  start: string;
  /** Paaths offered on each day since it began. */
  paaths: Record<string, number>;
  /** The day the reader went on after a break. This can be done once. */
  continuedOn: string | null;
};

export const PER_DAY = [1, 3, 7, 11] as const;
/** One grace day for every eleven days. */
export const graceDays = (days: number) => Math.max(1, Math.ceil(days / 11));

export type DayMark = 'lotus' | 'grace' | 'missed';
export type Standing = {
  /** ahead: not begun. resting: a day was missed with no grace left. */
  status: 'ahead' | 'open' | 'resting' | 'complete';
  marks: DayMark[];
  /** Days on the path, with any missed day added to the end. */
  total: number;
  /** Lotus and grace days so far. */
  kept: number;
  graceLeft: number;
  /** Paaths offered today, and whether today counts towards the vow and is already kept. */
  today: { counts: boolean; paaths: number; done: boolean };
  /** One extra paath today wins back the grace day just used. */
  canEarnBack: boolean;
  canContinue: boolean;
};

const isPaathDay = (kind: SankalpKind, day: Date) => !kind.weekdays || kind.weekdays.includes(day.getDay());

/** Walks the vow day by day up to `now`. */
export function standing(sankalp: Sankalp, kind: SankalpKind, now: Date): Standing {
  const today = dayKey(now);
  const marks: DayMark[] = [];
  let graceLeft = graceDays(kind.days);
  let missed = 0;
  let canEarnBack = false;
  const kept = () => marks.length - missed;
  const result = (status: Standing['status'], day: Partial<Standing['today']> = {}): Standing => ({
    status, marks, graceLeft, kept: kept(), total: kind.days + missed,
    today: { counts: false, paaths: sankalp.paaths[today] ?? 0, done: false, ...day },
    canEarnBack: status === 'open' && canEarnBack,
    canContinue: status === 'resting' && !sankalp.continuedOn,
  });

  if (sankalp.start > today) return result('ahead');
  for (let day = fromKey(sankalp.start); dayKey(day) <= today; day = addDays(day, 1)) {
    if (!isPaathDay(kind, day)) continue;
    const key = dayKey(day);
    const paaths = sankalp.paaths[key] ?? 0;
    const done = paaths >= sankalp.perDay;
    if (done) {
      if (canEarnBack && paaths > sankalp.perDay) {
        marks[marks.length - 1] = 'lotus';
        graceLeft++;
        canEarnBack = false;
      } else if (key < today) canEarnBack = false;
      marks.push('lotus');
      if (kept() >= kind.days) return result('complete', key === today ? { counts: true, done } : {});
    }
    if (key === today) return result('open', { counts: true, done });
    if (done) continue;

    if (graceLeft > 0) {
      marks.push('grace');
      graceLeft--;
      canEarnBack = true;
      if (kept() >= kind.days) return result('complete');
      continue;
    }
    marks.push('missed');
    missed++;
    canEarnBack = false;
    // A break rests the vow until the reader goes on, and it can go on only once.
    if (!sankalp.continuedOn || sankalp.continuedOn <= key) return result('resting');
    day = addDays(fromKey(sankalp.continuedOn), -1);
  }
  return result('open');
}

/** How the vow stands in one line, for Home and the completion screen. */
export function standingLabel(at: Standing, perDay: number): string {
  if (at.status === 'ahead') return 'Not begun yet';
  if (at.status === 'resting') return 'Resting. Your lotuses are kept';
  if (at.status === 'complete') return 'Every day offered. Jai Hanuman';
  if (!at.today.counts) return 'No paath needed today';
  if (at.today.done) return at.canEarnBack ? 'One more paath today wins back your grace day' : 'Today is done. See you next time';
  return perDay > 1 ? `${at.today.paaths} of ${perDay} paaths today` : 'Today’s paath is waiting';
}

export const takeSankalp = (kind: SankalpKind, perDay: number, start: string, paathsToday = 0): Sankalp =>
  ({ kind: kind.id, perDay, start: kind.startsOn ?? start, paaths: paathsToday ? { [start]: paathsToday } : {}, continuedOn: null });

export const withSankalpPaath = (sankalp: Sankalp, now: Date): Sankalp => {
  const day = dayKey(now);
  return { ...sankalp, paaths: { ...sankalp.paaths, [day]: (sankalp.paaths[day] ?? 0) + 1 } };
};
export const continued = (sankalp: Sankalp, now: Date): Sankalp => ({ ...sankalp, continuedOn: dayKey(now) });

/** A festival vow is offered until its first day. */
export const isOffered = (kind: SankalpKind, now: Date) => !kind.startsOn || dayKey(now) <= kind.startsOn;

/** Days the vow can begin on: soon, or on the next Tuesday. A weekday vow offers its own days. */
export function startChoices(kind: SankalpKind, now: Date): { label: string; day: string }[] {
  if (kind.startsOn) return [{ label: fromKey(kind.startsOn).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), day: kind.startsOn }];
  return [0, 1, 2, 3, 4, 5, 6].map((ahead) => ({ ahead, day: addDays(now, ahead) }))
    .filter(({ ahead, day }) => (kind.weekdays ? isPaathDay(kind, day) : ahead < 2 || day.getDay() === 2))
    .map(({ ahead, day }) => ({ label: ['Today', 'Tomorrow'][ahead] ?? day.toLocaleDateString('en-GB', { weekday: 'long' }), day: dayKey(day) }));
}
