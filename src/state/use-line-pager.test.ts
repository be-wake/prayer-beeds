import { act, renderHook } from '@testing-library/react-native';
import { pageAt, useLinePager } from './use-line-pager';

const scrolledTo = (x: number) => ({ nativeEvent: { contentOffset: { x } } }) as never;

test('the nearest page, never past either end', () => {
  expect([pageAt(149, 100, 5), pageAt(151, 100, 5), pageAt(-80, 100, 5), pageAt(9999, 100, 5)]).toEqual([1, 2, 0, 4]);
});

test('a jump far ahead starts the list afresh there', async () => {
  const { result } = await renderHook(() => useLinePager({ count: 94, step: 100, start: 0, animated: false }));
  const key = result.current.listKey;
  await act(() => result.current.jump(60));
  expect([result.current.index, result.current.listProps.initialScrollIndex]).toEqual([60, 60]);
  expect(result.current.listKey).not.toBe(key);
  await act(() => result.current.jump(94)); // past the end
  expect(result.current.index).toBe(60);
});

test('scrolling changes the page, and a resize keeps it', async () => {
  jest.useFakeTimers();
  const { result, rerender } = await renderHook(({ step }: { step: number }) => useLinePager({ count: 92, step, start: 3, animated: false }), { initialProps: { step: 100 } });
  expect(result.current.index).toBe(3);
  await act(() => result.current.listProps.onScroll(scrolledTo(1900)));
  expect(result.current.index).toBe(19);

  await rerender({ step: 200 });
  await act(() => result.current.listProps.onScroll(scrolledTo(1900))); // the old position, reported late
  expect([result.current.index, result.current.listProps.initialScrollIndex]).toEqual([19, 19]);

  await act(() => { jest.advanceTimersByTime(500); });
  await act(() => result.current.listProps.onScroll(scrolledTo(4000)));
  expect(result.current.index).toBe(20);
  jest.useRealTimers();
});
