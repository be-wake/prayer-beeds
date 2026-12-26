import type { AvatarId } from '../content/avatars';
import { sankalpKind } from '../content/sankalps';
import { SCRIPTS, type ScriptId } from '../content/scripts';
import { SCALES, type Scale } from '../content/tanpura';
import { dayKey } from '../lib/dates';
import type { QuizId } from '../lib/quiz';
import type { Reminder } from '../lib/reminders';
import { withSankalpPaath, type Sankalp } from '../lib/sankalp';
import { withDefaults } from '../lib/saved';
import type { ThemePreference } from '../theme/theme';

/** Everything the app remembers. The functions below are the rules for changing it; none of them touch the phone. */
export type AppData = {
  onboarded: boolean;
  name: string;
  avatar: AvatarId;
  script: ScriptId;
  showRoman: boolean;
  reminder: Reminder;
  trialStart: string | null;
  /** The latest time the app was open during a trial. */
  trialSeen: string | null;
  subscribed: boolean;
  /** Days with at least one finished paath, YYYY-MM-DD. */
  completedDays: string[];
  paathCount: number;
  /** Where today's paath was left, as an index into LINES. */
  resume: { day: string; line: number } | null;
  /** How many verses of today's mala are recited. */
  mala: { day: string; verses: number } | null;
  understood: string[];
  quizBest: Partial<Record<QuizId, number>>;
  /** The vow the reader is keeping, if any. */
  sankalp: Sankalp | null;
  scale: Scale;
  theme: ThemePreference;
};

export const INITIAL: AppData = {
  onboarded: false, name: '', avatar: 'lotus', script: 'devanagari', showRoman: true,
  reminder: { on: false, hour: 6, minute: 0, second: null, days: Array(7).fill(true), tone: 'bell', override: null },
  trialStart: null, trialSeen: null, subscribed: false, completedDays: [], paathCount: 0, resume: null, mala: null, understood: [],
  quizBest: {}, sankalp: null, scale: 'cs', theme: 'system',
};

/** Fills in anything missing or no longer valid in what was saved. */
export function restore(saved: Record<string, unknown> | null): AppData {
  const data = withDefaults(saved, INITIAL);
  return {
    ...data,
    reminder: { ...INITIAL.reminder, ...data.reminder },
    sankalp: data.sankalp && sankalpKind(data.sankalp.kind) ? data.sankalp : null,
    scale: SCALES.some((s) => s.id === data.scale) ? data.scale : INITIAL.scale,
    script: SCRIPTS.some((s) => s.id === data.script) ? data.script : INITIAL.script,
  };
}

export const withPaathDone = (data: AppData, now: Date): AppData => ({
  ...data,
  completedDays: [...new Set([...data.completedDays, dayKey(now)])],
  paathCount: data.paathCount + 1,
  sankalp: data.sankalp && withSankalpPaath(data.sankalp, now),
  resume: null,
  mala: null,
});

/** Notes the latest moment of a trial, so that turning the clock back gains nothing. */
export function withTrialSeen(data: AppData, now: Date): AppData {
  if (!data.trialStart || (data.trialSeen && new Date(data.trialSeen) >= now)) return data;
  return { ...data, trialSeen: now.toISOString() };
}

export const withVerseUnderstood = (data: AppData, verseId: string): AppData => ({
  ...data, understood: [...new Set([...data.understood, verseId])],
});

export const withQuizScore = (data: AppData, id: QuizId, score: number): AppData => ({
  ...data, quizBest: { ...data.quizBest, [id]: Math.max(data.quizBest[id] ?? 0, score) },
});

/** A fresh start. The trial and plan are not personal data; erasing them would restart the free days. */
export const erased = ({ trialStart, trialSeen, subscribed }: AppData): AppData => ({ ...INITIAL, trialStart, trialSeen, subscribed });

/** The line to go on from, if today's paath was left partway. */
export const lineToResume = ({ resume }: Pick<AppData, 'resume'>, now: Date): number =>
  resume?.day === dayKey(now) ? resume.line : 0;

/** Verses already recited, if today's mala was left partway. */
export const malaPlace = ({ mala }: Pick<AppData, 'mala'>, now: Date): number =>
  mala?.day === dayKey(now) ? mala.verses : 0;

/** Roman is an aid below another script, never below itself. */
export const showsRoman = ({ showRoman, script }: Pick<AppData, 'showRoman' | 'script'>) => showRoman && script !== 'roman';
