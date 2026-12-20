import { LexendDeca_400Regular, LexendDeca_500Medium, LexendDeca_600SemiBold, useFonts } from '@expo-google-fonts/lexend-deca';
import { QueryClientProvider } from '@tanstack/react-query';
import { DefaultTheme, SplashScreen, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '../auth/AuthProvider';
import { AppText } from '../components/ui';
import { queryClient } from '../query/client';
import { SettingsProvider } from '../store/settings';
import { onToast, type Toast } from '../store/toast';
import { colors, MAX_CONTENT_WIDTH, s } from '../theme';

SplashScreen.preventAutoHideAsync();

const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: colors.white, primary: colors.primary } };

// One message at a time, shown over the current screen.
function ToastHost() {
  const insets = useSafeAreaInsets();
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => onToast(setToast), []);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  const isError = toast.tone === 'error';
  return (
    <View style={[styles.host, { top: insets.top + s(8) }]} pointerEvents="none">
      <Animated.View
        key={toast.id}
        entering={FadeInUp}
        exiting={FadeOutUp}
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[styles.toast, { backgroundColor: isError ? colors.dangerSoft : colors.primarySoft }]}>
        <AppText size={12} line={17} align="center" color={isError ? colors.danger : colors.primary}>
          {toast.message}
        </AppText>
      </Animated.View>
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <SettingsProvider>
            <ThemeProvider value={theme}>
              <StatusBar style="dark" />
              <Navigator />
              <ToastHost />
            </ThemeProvider>
          </SettingsProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

function Navigator() {
  const { status } = useAuth();
  const [fontsLoaded, fontError] = useFonts({ LexendDeca_400Regular, LexendDeca_500Medium, LexendDeca_600SemiBold });
  const ready = status !== 'loading' && (fontsLoaded || !!fontError);
  const signedIn = status === 'signedIn';

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="index" />
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="sign-up" />
        <Stack.Screen name="forgot-password" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="project/new" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="project/[id]/index" />
        <Stack.Screen name="project/[id]/edit" />
        <Stack.Screen name="task/new" options={{ animation: 'slide_from_bottom' }} />
        <Stack.Screen name="task/[id]/index" />
        <Stack.Screen name="task/[id]/edit" />
        <Stack.Screen name="all-tasks" />
        <Stack.Screen name="edit-profile" />
        <Stack.Screen name="change-password" />
      </Stack.Protected>
    </Stack>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: s(22) },
  toast: { maxWidth: MAX_CONTENT_WIDTH, width: '100%', borderRadius: s(14), padding: s(14) },
});
