import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, AppState, useColorScheme } from 'react-native';
import type { AvatarId } from '../components/avatar';
import type { Scale } from '../content/tanpura';
import type { ScriptId } from '../content/scripts';
import { accessFor, type Access } from '../lib/access';
import { dayKey } from '../lib/dates';
import type { QuizMode } from '../lib/quiz';
import { scheduleReminders } from '../lib/notifications';
import type { Reminder } from '../lib/reminders';
import { dark, light, type Palette } from '../theme/tokens';

export type AppData = {
  onboarded: boolean;
  name: string;
  email: string;
  avatar: AvatarId;
  script: ScriptId;
  showRoman: boolean;
  reminder: Reminder;
  trialStart: string | null;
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
  onboarded: false, name: '', email: '', avatar: 'lotus', script: 'devanagari', showRoman: true,
  reminder: { on: false, hour: 6, minute: 0, days: Array(7).fill(true), tone: 'bell', override: null },
  trialStart: null, subscribed: false, completedDays: [], paathCount: 0, resume: null, understood: [],
  quizBest: {}, scale: 'cs', theme: 'system',
};
const KEY = 'hanuman-chalisa/v1';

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

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => setData({ ...INITIAL, ...(raw ? JSON.parse(raw) : null) }))
      .catch(() => setData(INITIAL));
    AccessibilityInfo.isReduceMotionEnabled().then(setReducedMotion);
    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReducedMotion);
    const appSub = AppState.addEventListener('change', (state) => state === 'active' && setNow(new Date()));
    return () => { motionSub.remove(); appSub.remove(); };
  }, []);

  useEffect(() => {
    if (data) AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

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
  const reset = useCallback(() => setData(INITIAL), []);

  const value = useMemo<Value | null>(() => {
    if (!data) return null;
    const isDark = data.theme === 'system' ? system === 'dark' : data.theme === 'dark';
    return {
      data, now, reducedMotion, isDark, colors: isDark ? dark : light,
      access: accessFor(data.trialStart, data.subscribed, now), update, completePaath, reset,
    };
  }, [data, now, reducedMotion, system, update, completePaath, reset]);

  return value && <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useApp(): Value {
  const value = useContext(Context);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}
