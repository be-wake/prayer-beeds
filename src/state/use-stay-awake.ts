import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useId } from 'react';

/** Keeps the screen on while `active`. A phone that locks would stop the lines and the tanpura. */
export function useStayAwake(active: boolean) {
  const tag = useId();
  useEffect(() => {
    if (!active) return;
    const started = activateKeepAwakeAsync(tag).catch(() => {});
    return () => { started.then(() => deactivateKeepAwake(tag)).catch(() => {}); };
  }, [active, tag]);
}
