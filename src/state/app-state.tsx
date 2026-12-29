import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type PropsWithChildren } from 'react';
import { AppState } from 'react-native';
import { config } from '../config';
import { accessFor, EVERYTHING_FREE, type Access } from '../lib/access';
import { scheduleReminders } from '../lib/notifications';
import { clearCopies, loadSaved } from '../lib/saved';
import { ThemeProvider, useReducedMotionSetting } from '../theme/theme';
import { erased, restore, withPaathDone, withPaathUndone, withTrialSeen, type AppData } from './app-data';

export const STORAGE_KEY = 'hanuman-chalisa/v1';

type Value = {
  data: AppData;
  access: Access;
  /** Refreshed whenever the app returns to the foreground, so days roll over. */
  now: Date;
  update: (change: Partial<AppData> | ((data: AppData) => Partial<AppData>)) => void;
  /** Applies one of the rules in app-data. */
  change: (rule: (data: AppData) => AppData) => void;
  completePaath: () => void;
  /** Takes back the last completePaath, for someone who had not finished. */
  undoPaath: () => void;
  reset: () => void;
};
const Context = createContext<Value | null>(null);

/** Loads and saves the data, and keeps reminders in step with it. What a change means is decided in app-data. */
export function AppProvider({ children }: PropsWithChildren) {
  const [data, setData] = useState<AppData | null>(null);
  const [now, setNow] = useState(() => new Date());
  const reducedMotion = useReducedMotionSetting();
  const canSave = useRef(true);
  const beforePaath = useRef<AppData | null>(null);

  useEffect(() => {
    loadSaved(AsyncStorage, STORAGE_KEY).then((saved) => {
      canSave.current = saved.canSave;
      setData(restore(saved.data));
    });
    const appSub = AppState.addEventListener('change', (state) => state === 'active' && setNow(new Date()));
    return () => appSub.remove();
  }, []);

  useEffect(() => {
    if (data && canSave.current) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data)).catch(() => {});
  }, [data]);

  const inTrial = !!data?.trialStart;
  useEffect(() => {
    if (inTrial) setData((d) => d && withTrialSeen(d, now));
  }, [inTrial, now]);

  const reminder = data?.reminder;
  useEffect(() => {
    if (reminder) scheduleReminders(reminder).catch(() => {});
  }, [reminder, now]);

  const update = useCallback<Value['update']>((change) => {
    setData((d) => d && { ...d, ...(typeof change === 'function' ? change(d) : change) });
  }, []);
  const change = useCallback((rule: (data: AppData) => AppData) => setData((d) => d && rule(d)), []);
  const completePaath = useCallback(() => {
    const today = new Date();
    setNow(today);
    setData((d) => {
      if (!d) return d;
      beforePaath.current = d;
      return withPaathDone(d, today);
    });
  }, []);
  const undoPaath = useCallback(() => {
    const before = beforePaath.current;
    beforePaath.current = null;
    if (before) setData((d) => d && withPaathUndone(d, before));
  }, []);
  const reset = useCallback(() => {
    canSave.current = true;
    clearCopies(AsyncStorage, STORAGE_KEY).catch(() => {});
    setData((d) => d && erased(d));
  }, []);

  const value = useMemo<Value | null>(() => data && {
    data, now, update, change, completePaath, undoPaath, reset,
    access: config.payments ? accessFor(data.trialStart, data.subscribed, now, data.trialSeen) : EVERYTHING_FREE,
  }, [data, now, update, change, completePaath, undoPaath, reset]);

  return value && (
    <ThemeProvider preference={value.data.theme} reducedMotion={reducedMotion}>
      <Context.Provider value={value}>{children}</Context.Provider>
    </ThemeProvider>
  );
}

export function useApp(): Value {
  const value = useContext(Context);
  if (!value) throw new Error('useApp must be used inside AppProvider');
  return value;
}
