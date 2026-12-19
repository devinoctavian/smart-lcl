import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useM3Theme } from '../theme/ThemeContext';

export function ScreenShell({
  children,
  maxWidth = 560,
  paddingBottom = 104,
}: {
  children: React.ReactNode;
  maxWidth?: number;
  paddingBottom?: number;
}) {
  const { colors } = useM3Theme();
  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.surfaceDim }]}
      contentContainerStyle={[styles.contentContainer, { paddingBottom }]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.inner, { maxWidth }]}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: 16,
    paddingTop: 14,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    gap: 14,
  },
});
