import { useEffect, useRef, type ComponentRef } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollView } from 'react-native';
import { VERSES } from '../content/chalisa';

/** Space kept above a verse when it is brought back to the top. */
const ABOVE = 12;

/** The verse at the top of the screen: the last one that starts at or just below the scroll position. */
export function verseAtOffset(tops: number[], y: number): number {
  let verse = 0;
  while (verse + 1 < tops.length && tops[verse + 1] <= y + ABOVE * 2) verse++;
  return verse;
}

/** Opens one long scroll at verse `start`, and reports the verse at the top whenever scrolling comes to rest. `onBottom` hears whether the end is in view. */
export function useTextPlace({ start, onRest, onBottom }: { start: number; onRest: (verse: number) => void; onBottom: (there: boolean) => void }) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const cardTop = useRef(NaN);
  const verseTop = useRef<number[]>([]).current;
  const opened = useRef(start === 0);
  const latest = useRef({ onRest, onBottom, verse: start });
  Object.assign(latest.current, { onRest, onBottom });
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(rest.current), []);

  const tops = () => VERSES.map((_, i) => cardTop.current + verseTop[i]);
  const open = () => {
    const top = tops()[start];
    if (opened.current || Number.isNaN(top)) return;
    // Every verse above must have been placed, or this one will still move.
    if (tops().slice(0, start).some(Number.isNaN)) return;
    opened.current = true;
    setTimeout(() => scroll.current?.scrollTo({ y: Math.max(0, top - ABOVE), animated: false }), 0);
  };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset: { y }, contentSize, layoutMeasurement } = e.nativeEvent;
    latest.current.onBottom(contentSize.height - layoutMeasurement.height - y < 40);
    clearTimeout(rest.current);
    rest.current = setTimeout(() => {
      const places = tops();
      if (!opened.current || places.some(Number.isNaN)) return;
      const verse = verseAtOffset(places, y);
      if (verse === latest.current.verse) return;
      latest.current.verse = verse;
      latest.current.onRest(verse);
    }, 200);
  };
  return {
    scrollProps: { ref: scroll, onScroll, scrollEventThrottle: 16 },
    onCardLayout: (e: LayoutChangeEvent) => { cardTop.current = e.nativeEvent.layout.y; open(); },
    onVerseLayout: (verse: number, e: LayoutChangeEvent) => { verseTop[verse] = e.nativeEvent.layout.y; open(); },
  };
}
