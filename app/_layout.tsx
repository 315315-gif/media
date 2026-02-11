import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AdminSessionProvider } from '@/components/admin-session-context';
import { UploadsProvider } from '@/components/uploads-context';

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AdminSessionProvider>
        <UploadsProvider>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
            <Stack.Screen name="admin-login" options={{ presentation: 'card', title: 'Admin Login' }} />
            <Stack.Screen name="admin-upload" options={{ presentation: 'card', title: 'Admin Upload' }} />
            <Stack.Screen name="admin-dashboard" options={{ presentation: 'card', title: 'Admin Dashboard' }} />
          </Stack>
          <StatusBar style="auto" />
        </UploadsProvider>
      </AdminSessionProvider>
    </ThemeProvider>
  );
}
