import { createContext, useContext, useEffect, useMemo, useState, type PropsWithChildren } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';
import { dark, light, type Palette } from './tokens';

export type ThemePreference = 'system' | 'light' | 'dark';
export type Theme = { colors: Palette; isDark: boolean; reducedMotion: boolean };

/** The default lets any shared piece render on its own, in a test or a preview. */
const ThemeContext = createContext<Theme>({ colors: light, isDark: false, reducedMotion: false });
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ preference, reducedMotion, children }: PropsWithChildren<{ preference: ThemePreference; reducedMotion: boolean }>) {
  const system = useColorScheme();
  const isDark = preference === 'system' ? system === 'dark' : preference === 'dark';
  const theme = useMemo<Theme>(() => ({ colors: isDark ? dark : light, isDark, reducedMotion }), [isDark, reducedMotion]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

/** The phone's "reduce motion" setting, kept up to date. */
export function useReducedMotionSetting(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduced);
    const changes = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => changes.remove();
  }, []);
  return reduced;
}
