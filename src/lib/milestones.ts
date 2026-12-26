/** Paath counts worth pausing at, smallest first. Add a row to add a milestone. */
export const MILESTONES = [
  { count: 7, line: 'Seven paaths offered' },
  { count: 21, line: '21 paaths: a habit is forming' },
  { count: 40, line: '40 paaths: one for every chaupai' },
  { count: 108, line: '108 paaths: one full mala' },
  { count: 1008, line: '1,008 paaths: a lifetime offering' },
] as const;
export type Milestone = (typeof MILESTONES)[number];

/** The milestone this very paath reached, if any. */
export const milestoneAt = (count: number): Milestone | undefined => MILESTONES.find((m) => m.count === count);

/** What lies ahead, and how far along the way from the last milestone the reader is (0 to 1). */
export function nextMilestone(count: number): { milestone: Milestone; toGo: number; progress: number } | null {
  const i = MILESTONES.findIndex((m) => m.count > count);
  if (i < 0) return null;
  const milestone = MILESTONES[i];
  const from = i ? MILESTONES[i - 1].count : 0;
  return { milestone, toGo: milestone.count - count, progress: (count - from) / (milestone.count - from) };
}
