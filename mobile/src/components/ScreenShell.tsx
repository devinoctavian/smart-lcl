import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useM3Theme } from '../theme/ThemeContext';

export function ScreenShell({ children }: { children: React.ReactNode }) {
  const { colors } = useM3Theme();
  return (
    <ScrollView
      style={[styles.scroll, { backgroundColor: colors.surfaceDim }]}
      contentContainerStyle={styles.contentContainer}
    >
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
    paddingBottom: 32,
    alignItems: 'center',
  },
  inner: {
    width: '100%',
    maxWidth: 540,
    gap: 12,
  },
});
