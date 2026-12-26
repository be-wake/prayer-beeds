import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ToastProvider } from '../components/toast';
import { AppProvider } from '../state/app-state';
import { startupFonts } from '../theme/fonts';
import { useTheme } from '../theme/theme';
import { MAX_WIDTH } from '../theme/tokens';

SplashScreen.preventAutoHideAsync();

function Navigator() {
  const { colors, isDark } = useTheme();
  useEffect(() => { SplashScreen.hideAsync(); }, []);
  return (
    <View style={{ flex: 1, backgroundColor: colors.deep, alignItems: 'center' }}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <View style={{ flex: 1, width: '100%', maxWidth: MAX_WIDTH, overflow: 'hidden' }}>
        <ToastProvider>
          <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.ground } }}>
            <Stack.Screen name="done" options={{ gestureEnabled: false }} />
          </Stack>
        </ToastProvider>
      </View>
    </View>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts(startupFonts);
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <AppProvider><Navigator /></AppProvider>
    </SafeAreaProvider>
  );
}
