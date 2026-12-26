import { useCallback, useEffect, useRef, type ComponentRef } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent, ScrollView } from 'react-native';
import { LINES, VERSES } from '../content/chalisa';

/** Space kept above the current line when it is brought to the top. */
const ABOVE = 12;
const FIRST = VERSES.map((_, v) => LINES.findIndex((l) => l.verseIndex === v));

/** The line at the top of the text: the last one that starts at or just below the scroll position. */
export function lineAtOffset(tops: number[], y: number): number {
  let line = 0;
  while (line + 1 < tops.length && tops[line + 1] <= y + ABOVE * 2) line++;
  return line;
}

/**
 * Keeps one long scroll of every line and the current line in agreement. A new `index` brings
 * that line to the top; when the reader's own scrolling comes to rest, `onRest` gets the line there.
 */
export function useLineScroll({ index, onRest, animated }: { index: number; onRest: (line: number) => void; animated: boolean }) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const verseTop = useRef<number[]>([]).current;
  const lineTop = useRef<number[]>([]).current;
  const latest = useRef({ index, onRest });
  latest.current = { index, onRest };
  const chosenHere = useRef(-1);
  const rest = useRef<ReturnType<typeof setTimeout>>(undefined);
  const align = useRef<ReturnType<typeof setTimeout>>(undefined);

  const topOf = (line: number) => verseTop[LINES[line].verseIndex] + lineTop[line];
  const show = useCallback((line: number, smooth: boolean) => {
    const top = topOf(line);
    if (!Number.isNaN(top)) scroll.current?.scrollTo({ y: Math.max(0, top - ABOVE), animated: smooth });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (chosenHere.current !== index) show(index, animated); // otherwise the reader has just scrolled here
    chosenHere.current = -1;
  }, [index, animated, show]);
  useEffect(() => () => { clearTimeout(rest.current); clearTimeout(align.current); }, []);

  // Positions arrive after the first draw, and again when the script or window changes.
  const placed = useCallback(() => {
    clearTimeout(align.current);
    align.current = setTimeout(() => show(latest.current.index, false), 0);
  }, [show]);
  const onVerseLayout = useCallback((verse: number, e: LayoutChangeEvent) => { verseTop[verse] = e.nativeEvent.layout.y; placed(); }, [placed, verseTop]);
  const onLineLayout = useCallback((verse: number, line: number, e: LayoutChangeEvent) => { lineTop[FIRST[verse] + line] = e.nativeEvent.layout.y; placed(); }, [placed, lineTop]);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { y } = e.nativeEvent.contentOffset;
    clearTimeout(rest.current);
    rest.current = setTimeout(() => {
      const tops = LINES.map((_, i) => topOf(i));
      if (tops.some(Number.isNaN)) return;
      const line = lineAtOffset(tops, y);
      if (line === latest.current.index) return;
      chosenHere.current = line;
      latest.current.onRest(line);
    }, 150);
  };

  return {
    scrollProps: { ref: scroll, onScroll, scrollEventThrottle: 16 },
    onVerseLayout, onLineLayout,
  };
}
