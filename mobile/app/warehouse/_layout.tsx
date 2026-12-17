import React from 'react';
import { Stack } from 'expo-router';
import { useM3Theme } from '../../src/theme/ThemeContext';

export default function WarehouseLayout() {
  const { colors } = useM3Theme();
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.surfaceDim },
      }}
    />
  );
}
