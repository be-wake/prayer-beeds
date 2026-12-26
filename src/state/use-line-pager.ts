import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Animated } from 'react-native';

/** Which page a sideways strip has been scrolled to. */
export const pageAt = (offset: number, step: number, count: number) =>
  Math.min(count - 1, Math.max(0, Math.round(offset / step)));

/** Glide to pages this close; anything further is reached at once, or the pages would only flash by. */
const NEAR = 4;
/** With no scroll event for this long, the strip has come to rest. */
const REST = 150;
/** How long a glide may take to send its first event. */
const START = 500;

type Strip = { scrollTo: (to: { x: number; animated: boolean }) => void };

/**
 * Keeps a sideways strip of pages, each `step` wide, and the current page in agreement.
 * `index` is the page the reader is on, and changes as soon as another is asked for.
 * `front` is the page nearest the middle right now, while the strip is still on its way.
 */
export function useLinePager({ count, step, start, animated }: { count: number; step: number; start: number; animated: boolean }) {
  const [index, setIndex] = useState(start);
  const [front, setFront] = useState(start);
  const x = useRef(new Animated.Value(start * step)).current;
  const strip = useRef<Strip>(null);
  const offset = useRef(start * step);
  /** The page being travelled to. The pages passed on the way are not read as choices. */
  const target = useRef<number | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const latest = useRef({ index, step, animated });
  latest.current = { index, step, animated };
  useEffect(() => () => clearTimeout(timer.current), []);

  const travel = useCallback((to: number, smooth: boolean) => {
    target.current = to;
    strip.current?.scrollTo({ x: to * latest.current.step, animated: smooth });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { target.current = null; }, START);
  }, []);

  const go = useCallback((to: number) => {
    if (to < 0 || to >= count) return;
    const near = Math.abs(to - pageAt(offset.current, latest.current.step, count)) <= NEAR;
    setIndex(to);
    if (!near) setFront(to);
    travel(to, near && latest.current.animated);
  }, [count, travel]);

  /** Call when the strip has been laid out, to put it at the current page. */
  const place = useCallback(() => travel(latest.current.index, false), [travel]);

  /** Call with every scroll position. */
  const track = useCallback((at: number) => {
    offset.current = at;
    const page = pageAt(at, latest.current.step, count);
    setFront(page);
    if (target.current === null) setIndex(page);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { target.current = null; setIndex(page); }, REST);
  }, [count]);

  /** Call when a finger takes hold of the strip. */
  const hold = useCallback(() => { target.current = null; }, []);

  // Turning an iPad or resizing a window changes the page width. Stay on the same page.
  const lastStep = useRef(step);
  useLayoutEffect(() => {
    if (lastStep.current === step) return;
    lastStep.current = step;
    const at = latest.current.index;
    offset.current = at * step;
    x.setValue(at * step);
    setFront(at);
    travel(at, false);
  }, [step, travel, x]);

  return { index, go, strip: { ref: strip, x, front, place, track, hold } };
}
export type PagerStrip = ReturnType<typeof useLinePager>['strip'];
