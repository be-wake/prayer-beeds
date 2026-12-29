import type { AvatarId } from '../content/avatars';
import { SCRIPTS, type ScriptId } from '../content/scripts';
import { SCALES, type Scale } from '../content/tanpura';
import { TEXT_SIZES, type TextSize } from '../content/text-sizes';
import { dayKey } from '../lib/dates';
import type { QuizMode } from '../lib/quiz';
import type { Reminder } from '../lib/reminders';
import { withDefaults } from '../lib/saved';
import type { ThemePreference } from '../theme/theme';

/** Everything the app remembers. The functions below are the rules for changing it; none of them touch the phone. */
export type AppData = {
  onboarded: boolean;
  name: string;
  avatar: AvatarId;
  script: ScriptId;
  showRoman: boolean;
  textSize: TextSize;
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
  /** Someone who is happy for reminders to come a little late is not asked again on Home. */
  lateRemindersOk: boolean;
  /** Where Follow along was left today, as an index into LINES. */
  follow: { day: string; line: number } | null;
  /** Text only, today: the verse at the top of the screen and the ids of the verses marked as read. */
  text: { day: string; verse: number; read: string[] } | null;
  understood: string[];
  quizBest: Partial<Record<QuizMode, number>>;
  scale: Scale;
  theme: ThemePreference;
};

export const INITIAL: AppData = {
  onboarded: false, name: '', avatar: 'lotus', script: 'devanagari', showRoman: true, textSize: 'standard',
  reminder: { on: false, hour: 6, minute: 0, second: null, days: Array(7).fill(true), tone: 'bell', override: null },
  trialStart: null, trialSeen: null, subscribed: false, completedDays: [], paathCount: 0, resume: null, lateRemindersOk: false, follow: null, text: null, understood: [],
  quizBest: {}, scale: 'cs', theme: 'system',
};

/** Fills in anything missing or no longer valid in what was saved. */
export function restore(saved: Record<string, unknown> | null): AppData {
  const data = withDefaults(saved, INITIAL);
  return {
    ...data,
    reminder: { ...INITIAL.reminder, ...data.reminder },
    scale: SCALES.some((s) => s.id === data.scale) ? data.scale : INITIAL.scale,
    script: SCRIPTS.some((s) => s.id === data.script) ? data.script : INITIAL.script,
    textSize: TEXT_SIZES.some((s) => s.id === data.textSize) ? data.textSize : INITIAL.textSize,
  };
}

export const withPaathDone = (data: AppData, now: Date): AppData => ({
  ...data,
  completedDays: [...new Set([...data.completedDays, dayKey(now)])],
  paathCount: data.paathCount + 1,
  resume: null,
  follow: null,
  text: null,
});

/** Takes back the paath that was just counted: `before` is the data as it was then. */
export const withPaathUndone = (data: AppData, { completedDays, paathCount, resume, follow, text }: AppData): AppData => ({
  ...data, completedDays, paathCount, resume, follow, text,
});

/** Notes the latest moment of a trial, so that turning the clock back gains nothing. */
export function withTrialSeen(data: AppData, now: Date): AppData {
  if (!data.trialStart || (data.trialSeen && new Date(data.trialSeen) >= now)) return data;
  return { ...data, trialSeen: now.toISOString() };
}

export const withVerseUnderstood = (data: AppData, verseId: string): AppData => ({
  ...data, understood: [...new Set([...data.understood, verseId])],
});

export const withQuizScore = (data: AppData, mode: QuizMode, score: number): AppData => ({
  ...data, quizBest: { ...data.quizBest, [mode]: Math.max(data.quizBest[mode] ?? 0, score) },
});

/** A fresh start. The trial and plan are not personal data; erasing them would restart the free days. */
export const erased = ({ trialStart, trialSeen, subscribed }: AppData): AppData => ({ ...INITIAL, trialStart, trialSeen, subscribed });

/** The line to go on from, if today's paath was left partway. */
export const lineToResume = ({ resume }: Pick<AppData, 'resume'>, now: Date): number =>
  resume?.day === dayKey(now) ? resume.line : 0;
export const lineToFollow = ({ follow }: Pick<AppData, 'follow'>, now: Date): number =>
  follow?.day === dayKey(now) ? follow.line : 0;
const NOTHING_READ: { verse: number; read: string[] } = { verse: 0, read: [] };
export const textPlace = ({ text }: Pick<AppData, 'text'>, now: Date): { verse: number; read: string[] } =>
  text?.day === dayKey(now) ? text : NOTHING_READ;

/** Changes part of today's place in Text only, keeping the rest. */
export const withTextPlace = (data: AppData, change: { verse?: number; read?: string[] }, now: Date): AppData => {
  const { verse, read } = { ...textPlace(data, now), ...change };
  return { ...data, text: { day: dayKey(now), verse, read } };
};

/** Roman is an aid below another script, never below itself. */
export const showsRoman = ({ showRoman, script }: Pick<AppData, 'showRoman' | 'script'>) => showRoman && script !== 'roman';
