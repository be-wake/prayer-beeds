import { LINES } from '../content/chalisa.ts';

/** Seconds per line: 92 lines come to a little over nine minutes. */
export const PACE = 6;
export const FOLLOW_SECONDS = LINES.length * PACE;

export const lineAt = (second: number) => Math.min(LINES.length - 1, Math.floor(second / PACE));
export const secondOf = (line: number) => line * PACE;
/** Minutes and seconds, as 4:05. */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
