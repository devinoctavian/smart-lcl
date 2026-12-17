import React from 'react';
import { Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';
import { useM3Theme } from '../theme/ThemeContext';
import { LatitudeTokens, M3Shape, M3Typography } from '../theme/tokens';

interface M3ButtonProps {
  label: string;
  onPress: () => void;
  variant?: 'filled' | 'tonal' | 'outlined';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function M3Button({
  label,
  onPress,
  variant = 'filled',
  disabled = false,
  style,
  testID,
}: M3ButtonProps) {
  const { colors } = useM3Theme();

  const bg =
    variant === 'filled'
      ? colors.primary
      : variant === 'tonal'
      ? colors.secondaryContainer
      : 'transparent';

  const fg =
    variant === 'filled'
      ? colors.onPrimary
      : variant === 'tonal'
      ? colors.onSecondaryContainer
      : colors.primary;

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: bg,
          borderColor: variant === 'outlined' ? colors.outline : 'transparent',
          borderWidth: variant === 'outlined' ? 1.5 : 0,
          opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      <Text style={[styles.label, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: LatitudeTokens.density.minTouchTarget,
    borderRadius: M3Shape.cornerMedium,
    paddingHorizontal: 18,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...M3Typography.labelLarge,
  },
});
