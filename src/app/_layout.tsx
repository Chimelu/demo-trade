import '../global.css';

import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Colors } from '@/constants/colors';
import { loadSession, useSession } from '@/features/auth/session';

const theme = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, background: Colors.background, card: Colors.card },
};

export default function RootLayout() {
  const { ready, user } = useSession();
  const signedIn = !!user;

  useEffect(() => {
    void loadSession();
  }, []);

  // Keep the splash screen up until we know whether someone is signed in.
  if (!ready) return null;

  return (
    <ThemeProvider value={theme}>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={signedIn} redirectTo="/sign-in">
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" />
          {/* Sheets opened from the Trade tab. They draw their own header. */}
          <Stack.Screen name="top-up" options={{ presentation: 'modal' }} />
          <Stack.Screen name="withdraw" options={{ presentation: 'modal' }} />
          <Stack.Screen name="place-trade" options={{ presentation: 'modal' }} />
          <Stack.Screen name="admin" />
          {/* Opened from the account card in Settings. */}
          <Stack.Screen name="accounts" />
          <Stack.Screen name="add-account" options={{ presentation: 'modal' }} />
        </Stack.Protected>

        <Stack.Protected guard={!signedIn} redirectTo="/">
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
    </ThemeProvider>
  );
}
