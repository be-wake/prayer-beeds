import { act, renderHook } from '@testing-library/react-native';
import { LINES, VERSES } from '../content/chalisa';
import { lineAtOffset, useLineScroll } from './use-line-scroll';

const scrolledTo = (y: number) => ({ nativeEvent: { contentOffset: { y } } }) as never;
const at = (y: number) => ({ nativeEvent: { layout: { y } } }) as never;

test('the line at the top, never past either end', () => {
  const tops = [0, 40, 80];
  expect([-50, 0, 28, 999].map((y) => lineAtOffset(tops, y))).toEqual([0, 0, 1, 2]);
});

test('text and line follow each other without echoing back', async () => {
  jest.useFakeTimers();
  const onRest = jest.fn();
  const { result, rerender } = await renderHook(({ index }: { index: number }) => useLineScroll({ index, onRest, animated: false }), { initialProps: { index: 0 } });
  const scrollTo = jest.fn();
  result.current.scrollProps.ref.current = { scrollTo } as never;
  // Every line 40 high, one below the other.
  VERSES.forEach((verse, v) => {
    result.current.onVerseLayout(v, at(LINES.findIndex((l) => l.verseIndex === v) * 40));
    LINES.filter((l) => l.verseIndex === v).forEach((l) => result.current.onLineLayout(v, l.lineIndex, at(l.lineIndex * 40)));
  });
  await act(() => { jest.runAllTimers(); });
  scrollTo.mockClear();

  await rerender({ index: 10 }); // the art moved on: the text comes along, and landing there reports nothing
  expect(scrollTo).toHaveBeenLastCalledWith({ y: 388, animated: false });
  await act(() => { result.current.scrollProps.onScroll(scrolledTo(388)); jest.runAllTimers(); });
  expect(onRest).not.toHaveBeenCalled();

  scrollTo.mockClear();
  await act(() => { result.current.scrollProps.onScroll(scrolledTo(790)); jest.runAllTimers(); }); // the reader scrolls
  expect(onRest).toHaveBeenLastCalledWith(20);
  await rerender({ index: 20 });
  expect(scrollTo).not.toHaveBeenCalled();
  jest.useRealTimers();
});
