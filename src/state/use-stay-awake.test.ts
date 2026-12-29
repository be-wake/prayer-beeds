import { act, renderHook } from '@testing-library/react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useStayAwakeReading } from './use-stay-awake';

afterEach(() => jest.useRealTimers());

test('the screen stays on while reading, and may sleep when left at one place', async () => {
  jest.useFakeTimers();
  const { rerender, unmount } = await renderHook(({ place }: { place: number }) => useStayAwakeReading(place), { initialProps: { place: 0 } });
  expect(activateKeepAwakeAsync).toHaveBeenCalledTimes(1);
  await act(async () => { jest.advanceTimersByTime(15 * 60_000); });
  await rerender({ place: 1 });
  await act(async () => { jest.advanceTimersByTime(15 * 60_000); });
  expect(deactivateKeepAwake).not.toHaveBeenCalled();
  await act(async () => { jest.advanceTimersByTime(6 * 60_000); });
  expect(deactivateKeepAwake).toHaveBeenCalledTimes(1);
  await rerender({ place: 2 });
  expect(activateKeepAwakeAsync).toHaveBeenCalledTimes(2);
  await unmount();
});
