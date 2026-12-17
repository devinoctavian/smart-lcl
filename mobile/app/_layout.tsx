import React from 'react';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider, useM3Theme } from '../src/theme/ThemeContext';
import { ExporterProvider } from '../src/state/ExporterStore';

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
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ExporterProvider>
          <RootStack />
        </ExporterProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
