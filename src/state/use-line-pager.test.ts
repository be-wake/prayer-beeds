import { act, renderHook } from '@testing-library/react-native';
import { pageAt, useLinePager } from './use-line-pager';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

const setUp = async (start = 0, animated = true) => {
  const hook = await renderHook(({ step }: { step: number }) => useLinePager({ count: 94, step, start, animated }), { initialProps: { step: 100 } });
  const scrollTo = jest.fn();
  hook.result.current.strip.ref.current = { scrollTo };
  const track = (x: number) => act(() => hook.result.current.strip.track(x));
  const rest = () => act(() => { jest.advanceTimersByTime(600); });
  return { ...hook, scrollTo, track, rest };
};

test('the nearest page, never past either end', () => {
  expect([pageAt(149, 100, 5), pageAt(151, 100, 5), pageAt(-80, 100, 5), pageAt(9999, 100, 5)]).toEqual([1, 2, 0, 4]);
});

test('a step glides, and quick presses add up', async () => {
  const { result, scrollTo, track, rest } = await setUp();
  await act(() => result.current.go(1));
  expect([result.current.index, result.current.strip.front]).toEqual([1, 0]); // chosen at once, still on its way
  await track(40);
  expect(result.current.index).toBe(1);
  await act(() => result.current.go(result.current.index + 1));
  expect(scrollTo).toHaveBeenLastCalledWith({ x: 200, animated: true });
  await track(110); // passing page 1 does not choose it
  expect([result.current.index, result.current.strip.front]).toEqual([2, 1]);
  await track(200);
  await rest();
  expect([result.current.index, result.current.strip.front]).toEqual([2, 2]);
});

test('a page far away is reached at once, and past the end is ignored', async () => {
  const { result, scrollTo } = await setUp();
  await act(() => result.current.go(60));
  expect(scrollTo).toHaveBeenLastCalledWith({ x: 6000, animated: false });
  expect([result.current.index, result.current.strip.front]).toEqual([60, 60]);
  await act(() => result.current.go(94));
  expect(result.current.index).toBe(60);
});

test('swiping changes the page, also when it interrupts a glide', async () => {
  const { result, track, rest } = await setUp(3);
  await track(500);
  expect(result.current.index).toBe(5);
  await act(() => result.current.go(6));
  await act(() => result.current.strip.hold());
  await track(420);
  await rest();
  expect(result.current.index).toBe(4);
});

test('a resize keeps the page', async () => {
  const { result, rerender, scrollTo, rest, track } = await setUp(19);
  await rerender({ step: 200 });
  expect(scrollTo).toHaveBeenLastCalledWith({ x: 3800, animated: false });
  await rest();
  expect([result.current.index, result.current.strip.front]).toEqual([19, 19]);
  await track(4000);
  expect(result.current.index).toBe(20);
});
