import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import { toastConfig } from '@/components/ui';
import { useAppTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { colors, isDark } = useAppTheme();

  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  const navigationTheme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          primary: colors.primary,
        },
      };

  const stackScreenOptions = {
    headerStyle: { backgroundColor: colors.surface },
    headerTintColor: colors.text,
    headerShadowVisible: false,
    contentStyle: { backgroundColor: colors.background },
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider value={navigationTheme}>
          <StatusBar style={isDark ? 'light' : 'dark'} />
          <Stack screenOptions={stackScreenOptions}>
            <Stack.Screen name="index" options={{ headerShown: false }} />
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

            <Stack.Screen
              name="products/new"
              options={{ title: 'Add Product' }}
            />
            <Stack.Screen
              name="products/[id]"
              options={{ title: 'Product Details' }}
            />
            <Stack.Screen
              name="products/edit/[id]"
              options={{ title: 'Edit Product' }}
            />

            <Stack.Screen name="stock/in" options={{ title: 'Stock In' }} />
            <Stack.Screen
              name="stock/adjust"
              options={{ title: 'Adjust Stock' }}
            />
            <Stack.Screen
              name="stock/movements"
              options={{ title: 'Stock Movements' }}
            />

            <Stack.Screen
              name="customers/[id]"
              options={{ title: 'Customer Details' }}
            />

            <Stack.Screen
              name="invoices/index"
              options={{ title: 'Invoices' }}
            />
            <Stack.Screen
              name="invoices/[id]"
              options={{ title: 'Invoice Receipt' }}
            />

            <Stack.Screen name="staff/index" options={{ title: 'Staff' }} />
            <Stack.Screen name="staff/new" options={{ title: 'Add Staff' }} />

            <Stack.Screen
              name="scanner"
              options={{
                title: 'Barcode Scanner',
                presentation: 'modal',
              }}
            />
          </Stack>
          <Toast config={toastConfig} topOffset={56} />
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
