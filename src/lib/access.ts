import { addDays } from './dates.ts';

export const TRIAL_DAYS = 7;

export type Access = { full: boolean; trialDaysLeft: number; trialUsed: boolean };

/**
 * Reading is always free. Meanings, study and quizzes need the trial or a plan.
 * `subscribed` stays false until a store billing provider is connected.
 */
export function accessFor(trialStart: string | null, subscribed: boolean, now: Date): Access {
  if (!trialStart) return { full: subscribed, trialDaysLeft: 0, trialUsed: false };
  const end = addDays(new Date(trialStart), TRIAL_DAYS);
  const left = Math.max(0, Math.ceil((end.getTime() - now.getTime()) / 86_400_000));
  return { full: subscribed || left > 0, trialDaysLeft: left, trialUsed: true };
}
