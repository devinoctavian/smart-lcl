import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useM3Theme } from '../theme/ThemeContext';
import { M3Shape } from '../theme/tokens';

export function M3Card({
  children,
  style,
  variant = 'elevated',
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  variant?: 'elevated' | 'tonal';
}) {
  const { colors } = useM3Theme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor:
            variant === 'tonal' ? colors.surfaceContainerLow : colors.surfaceContainerLowest,
          borderColor: colors.outlineVariant,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: M3Shape.cornerLarge,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
});
