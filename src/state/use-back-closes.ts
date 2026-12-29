import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { BackHandler } from 'react-native';

/** While something is open over a screen, Android's Back closes it instead of leaving the screen. */
export function useBackCloses(open: boolean, close: () => void) {
  useFocusEffect(useCallback(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => sub.remove();
  }, [open, close]));
}
