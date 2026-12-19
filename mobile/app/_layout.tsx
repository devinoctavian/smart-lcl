import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useM3Theme } from '../src/theme/ThemeContext';
import { ToastProvider } from '../src/components/ToastProvider';
import { ExporterProvider } from '../src/state/ExporterStore';
import { WarehouseProvider } from '../src/state/WarehouseStore';
import { BrokerProvider } from '../src/state/BrokerStore';
import { ImporterProvider } from '../src/state/ImporterStore';
import { AdminProvider } from '../src/state/AdminStore';

function RootStack() {
  const { mode, colors } = useM3Theme();
  return (
    <>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.surfaceDim },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="warehouse" options={{ headerShown: false }} />
        <Stack.Screen name="broker" options={{ headerShown: false }} />
        <Stack.Screen name="importer" options={{ headerShown: false }} />
        <Stack.Screen name="admin" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ExporterProvider>
          <WarehouseProvider>
            <BrokerProvider>
              <ImporterProvider>
                <AdminProvider>
                  <ToastProvider>
                    <RootStack />
                  </ToastProvider>
                </AdminProvider>
              </ImporterProvider>
            </BrokerProvider>
          </WarehouseProvider>
        </ExporterProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
