import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, AppState, useColorScheme } from 'react-native';
import type { AvatarId } from '../components/avatar';
import { config } from '../config';
import { SCALES, type Scale } from '../content/tanpura';
import { SCRIPTS, type ScriptId } from '../content/scripts';
import { accessFor, EVERYTHING_FREE, type Access } from '../lib/access';
import { dayKey } from '../lib/dates';
import type { QuizMode } from '../lib/quiz';
import { scheduleReminders } from '../lib/notifications';
import type { Reminder } from '../lib/reminders';
import { clearCopies, loadSaved, withDefaults } from '../lib/saved';
import { dark, light, type Palette } from '../theme/tokens';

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
  understood: string[];
  quizBest: Partial<Record<QuizMode, number>>;
  scale: Scale;
  theme: 'system' | 'light' | 'dark';
};

const INITIAL: AppData = {
  onboarded: false, name: '', avatar: 'lotus', script: 'devanagari', showRoman: true,
  reminder: { on: false, hour: 6, minute: 0, days: Array(7).fill(true), tone: 'bell', override: null },
  trialStart: null, trialSeen: null, subscribed: false, completedDays: [], paathCount: 0, resume: null, understood: [],
  quizBest: {}, scale: 'cs', theme: 'system',
};
const KEY = 'hanuman-chalisa/v1';

function restore(saved: Record<string, unknown> | null): AppData {
  const data = withDefaults(saved, INITIAL);
  return {
    ...data,
    reminder: { ...INITIAL.reminder, ...data.reminder },
    scale: SCALES.some((s) => s.id === data.scale) ? data.scale : INITIAL.scale,
    script: SCRIPTS.some((s) => s.id === data.script) ? data.script : INITIAL.script,
  };
}

type Value = {
  data: AppData;
  colors: Palette;
  isDark: boolean;
  reducedMotion: boolean;
  access: Access;
  /** Refreshed whenever the app returns to the foreground, so days roll over. */
  now: Date;
  update: (change: Partial<AppData> | ((data: AppData) => Partial<AppData>)) => void;
  completePaath: () => void;
  reset: () => void;
};
const Context = createContext<Value | null>(null);

export function AppProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState<AppData | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [reducedMotion, setReducedMotion] = useState(false);
  const system = useColorScheme();
  const canSave = useRef(true);

  useEffect(() => {
    loadSaved(AsyncStorage, KEY).then((saved) => {
      canSave.current = saved.canSave;
      setData(restore(saved.data));
    });
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    const appSub = AppState.addEventListener('change', (state) => state === 'active' && setNow(new Date()));
    return () => { motionSub.remove(); appSub.remove(); };
  }, []);

  useEffect(() => {
    if (data && canSave.current) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const inTrial = !!data?.trialStart;
  useEffect(() => {
    if (!inTrial) return;
    setData((d) => d && (d.trialSeen && new Date(d.trialSeen) >= now ? d : { ...d, trialSeen: now.toISOString() }));
  }, [inTrial, now]);

  const reminder = data?.reminder;
  useEffect(() => {
    if (reminder) scheduleReminders(reminder).catch(() => {});
  }, [reminder, now]);

  const update = useCallback<Value['update']>((change) => {
    setData((d) => d && { ...d, ...(typeof change === 'function' ? change(d) : change) });
  }, []);
  const completePaath = useCallback(() => {
    const today = new Date();
    setNow(today);
    update((d) => ({
      completedDays: [...new Set([...d.completedDays, dayKey(today)])],
      paathCount: d.paathCount + 1,
      resume: null,
    }));
  }, [update]);
  const reset = useCallback(() => {
    canSave.current = true;
    clearCopies(AsyncStorage, KEY).catch(() => {});
    // The trial and plan are not personal data; erasing them would restart the free days.
    setData((d) => ({ ...INITIAL, trialStart: d?.trialStart ?? null, trialSeen: d?.trialSeen ?? null, subscribed: d?.subscribed ?? false }));
  }, []);

  const value = useMemo<Value | null>(() => {
    if (!data) return null;
    const isDark = data.theme === 'system' ? system === 'dark' : data.theme === 'dark';
    return {
      data, now, reducedMotion, isDark, colors: isDark ? dark : light,
      access: config.payments ? accessFor(data.trialStart, data.subscribed, now, data.trialSeen) : EVERYTHING_FREE, update, completePaath, reset,
    };
  }, [data, now, reducedMotion, system, update, completePaath, reset]);

  return value && <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useApp(): Value {
  const value = useContext(Context);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}
