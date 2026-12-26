import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { FlatList, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

/** Which page a sideways list has been scrolled to. */
export const pageAt = (offset: number, step: number, count: number) =>
  Math.min(count - 1, Math.max(0, Math.round(offset / step)));

/** Pages this close are already drawn, so the list can simply glide there. */
const NEAR = 2;

/** Keeps a sideways list of pages, each `step` wide, and the current page in agreement. */
export function useLinePager<Item>({ count, step, start, animated }: { count: number; step: number; start: number; animated: boolean }) {
  const [index, setIndex] = useState(start);
  const list = useRef<FlatList<Item>>(null);

  const go = (to: number) => {
    if (to < 0 || to >= count) return;
    list.current?.scrollToOffset({ offset: to * step, animated });
  };

  // A page far away is not drawn yet, and a browser snaps back to the nearest one that is.
  // So a jump starts the list afresh at that page.
  const [jumps, setJumps] = useState(0);
  const jump = (to: number) => {
    if (Math.abs(to - index) <= NEAR) return go(to);
    if (to < 0 || to >= count) return;
    setIndex(to);
    setJumps(jumps + 1);
  };

  // Turning an iPad or resizing a window changes the page width, and the old scroll position
  // would then be read as a different line. The list starts afresh at the same line instead,
  // and its scroll events are ignored until it has settled there.
  const startAt = useMemo(() => index, [step, jumps]); // eslint-disable-line react-hooks/exhaustive-deps
  const settling = useRef(false);
  const listKey = `${step}-${jumps}`;
  const lastKey = useRef(listKey);
  useLayoutEffect(() => {
    if (lastKey.current === listKey) return;
    lastKey.current = listKey;
    settling.current = true;
    const done = setTimeout(() => { settling.current = false; }, 400);
    return () => clearTimeout(done);
  }, [listKey]);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!settling.current) setIndex(pageAt(e.nativeEvent.contentOffset.x, step, count));
  }, [step, count]);

  /** Spread onto the FlatList. The key makes it start afresh when the page width changes, or after a jump. */
  const listProps = {
    ref: list, initialScrollIndex: startAt, snapToInterval: step, onScroll,
    getItemLayout: (_: unknown, i: number) => ({ length: step, offset: step * i, index: i }),
  };
  return { index, go, jump, listKey, listProps };
}
