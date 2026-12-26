import { addDays } from './dates.ts';

export const TRIAL_DAYS = 7;

export type Access = { full: boolean; trialDaysLeft: number; trialUsed: boolean };

/** While payments are off, nothing is locked. */
export const EVERYTHING_FREE: Access = { full: true, trialDaysLeft: 0, trialUsed: false };

/**
 * Reading is always free. Meanings, study, quizzes and the mala need the trial or a plan.
 * `subscribed` stays false until a store billing provider is connected.
 * `latestSeen` is the latest time the app has been open, so turning the clock back gains nothing.
 */
export function accessFor(trialStart: string | null, subscribed: boolean, now: Date, latestSeen: string | null = null): Access {
  if (!trialStart) return { full: subscribed, trialDaysLeft: 0, trialUsed: false };
  const at = Math.max(now.getTime(), latestSeen ? new Date(latestSeen).getTime() : 0);
  const end = addDays(new Date(trialStart), TRIAL_DAYS);
  const left = Math.min(TRIAL_DAYS, Math.max(0, Math.ceil((end.getTime() - at) / 86_400_000)));
  return { full: subscribed || left > 0, trialDaysLeft: left, trialUsed: true };
}
