import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useId, useState } from 'react';

/** Keeps the screen on while `active`. A phone that locks would stop the lines and the tanpura. */
export function useStayAwake(active: boolean) {
  const tag = useId();
  useEffect(() => {
    if (!active) return;
    const started = activateKeepAwakeAsync(tag).catch(() => {});
    return () => { started.then(() => deactivateKeepAwake(tag)).catch(() => {}); };
  }, [active, tag]);
}

const IDLE_MINUTES = 20;
/**
 * Keeps the screen on while someone reads. `place` is anything that changes as they move on;
 * a phone left lying open at the same place may sleep after a while, to save the battery.
 */
export function useStayAwakeReading(place: string | number) {
  const [idleAt, setIdleAt] = useState<string | number | null>(null);
  useEffect(() => {
    setIdleAt(null);
    const timer = setTimeout(() => setIdleAt(place), IDLE_MINUTES * 60_000);
    return () => clearTimeout(timer);
  }, [place]);
  useStayAwake(idleAt !== place);
}
