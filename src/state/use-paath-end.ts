import { useEffect, useState } from 'react';
import { useApp } from './app-state';

/** How long the end must stay in view, in seconds. */
export const END_REST = 4;
/** Reaching the end sooner than this is looking around, not reading. */
export const LEAST_READING = 120;

/**
 * Counts the paath by itself once the reader has come to the end and stayed there, so that nobody
 * loses a day for closing the app at the last verse. `continued` is for a paath begun earlier today.
 * Says whether it has been counted, so that nothing counts it twice.
 */
export function usePaathEnd({ atEnd, continued }: { atEnd: boolean; continued: boolean }): boolean {
  const { completePaath } = useApp();
  const [opened] = useState(() => Date.now());
  const [counted, setCounted] = useState(false);
  useEffect(() => {
    if (!atEnd || counted) return;
    const stillToRead = continued ? 0 : LEAST_READING - (Date.now() - opened) / 1000;
    const timer = setTimeout(() => { completePaath(); setCounted(true); }, Math.max(END_REST, stillToRead) * 1000);
    return () => clearTimeout(timer);
  }, [atEnd, continued, counted, opened, completePaath]);
  return counted;
}

/** The prayer that follows a paath read in one of these ways. The prayer screen counts it unless that is done. */
export type PaathWay = 'reader' | 'text' | 'follow';
export const prayerAfter = (from: PaathWay, counted = false) => `/prayer?from=${from}${counted ? '&counted=1' : ''}` as const;
