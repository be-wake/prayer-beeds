import { sankalpKind } from '../content/sankalps';
import { standing } from '../lib/sankalp';
import { useApp } from './app-state';

/** The reader's vow and how it stands today, or null when none is taken. */
export function useSankalp() {
  const { data, now } = useApp();
  const { sankalp } = data;
  const kind = sankalp && sankalpKind(sankalp.kind);
  return sankalp && kind ? { sankalp, kind, now: standing(sankalp, kind, now) } : null;
}
