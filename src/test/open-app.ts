import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderRouter, screen } from 'expo-router/testing-library';
import type { AppData } from '../state/app-data';
import { STORAGE_KEY } from '../state/app-state';

/** Opens the real app at a screen, with `saved` already on the phone. */
export async function openApp(url: string, saved: Partial<AppData> = {}) {
  await AsyncStorage.clear();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ onboarded: true, ...saved }));
  await renderRouter('./src/app', { initialUrl: url });
  await act(async () => {}); // the saved data loads
  expect(screen.getByLabelText('Ram, written in eleven scripts')).toBeTruthy();
}

/** What the app has saved so far. */
export const savedData = async (): Promise<AppData> => JSON.parse((await AsyncStorage.getItem(STORAGE_KEY))!);
