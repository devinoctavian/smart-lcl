import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useM3Theme } from '../theme/ThemeContext';
import { getElevationStyle } from '../theme/elevation';
import { triggerHaptic } from '../theme/haptics';
import { useNativeDriverSafe, webStyle } from '../theme/webStyles';
import { LatitudeTokens, M3Motion, M3Shape, M3Typography } from '../theme/tokens';

export type PremiumButtonVariant = 'filled' | 'tonal' | 'outlined' | 'ghost' | 'danger';
export type PremiumButtonSize = 'sm' | 'md' | 'lg' | 'tablet';

export interface PremiumButtonProps {
  label: string;
  onPress: () => void;
  variant?: PremiumButtonVariant;
  size?: PremiumButtonSize;
  icon?: keyof typeof Ionicons.glyphMap;
  iconRight?: keyof typeof Ionicons.glyphMap;
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export function PremiumButton({
  label,
  onPress,
  variant = 'filled',
  size = 'md',
  icon,
  iconRight,
  loading = false,
  disabled = false,
  fullWidth = false,
  style,
  testID,
}: PremiumButtonProps) {
  const { mode, colors, fonts } = useM3Theme();
  const scale = useRef(new Animated.Value(1)).current;
  const isDisabled = disabled || loading;

  const bg =
    variant === 'filled'
      ? colors.primary
      : variant === 'tonal'
      ? colors.secondaryContainer
      : variant === 'danger'
      ? colors.error
      : 'transparent';

  const fg =
    variant === 'filled'
      ? colors.onPrimary
      : variant === 'tonal'
      ? colors.onSecondaryContainer
      : variant === 'danger'
      ? colors.onError
      : colors.primary;

  const borderColor =
    variant === 'outlined'
      ? colors.outline
      : variant === 'tonal'
      ? mode === 'dark'
        ? 'rgba(0, 212, 255, 0.28)'
        : 'rgba(0, 112, 140, 0.18)'
      : 'transparent';

  const minHeight =
    size === 'sm'
      ? 40
      : size === 'tablet'
      ? LatitudeTokens.density.tabletPrimaryActionHeight
      : size === 'lg'
      ? 52
      : LatitudeTokens.density.minTouchTarget;

  const paddingHorizontal = size === 'sm' ? 12 : size === 'tablet' ? 22 : size === 'lg' ? 22 : 18;
  const iconSize = size === 'sm' ? 16 : size === 'tablet' ? 20 : 18;

  const animateTo = (toValue: number) => {
    Animated.spring(scale, {
      toValue,
      ...M3Motion.spring.snappy,
      useNativeDriver: useNativeDriverSafe,
    }).start();
  };

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      disabled={isDisabled}
      onPress={() => {
        triggerHaptic(variant === 'danger' ? 'warning' : 'light');
        onPress();
      }}
      onPressIn={() => animateTo(0.97)}
      onPressOut={() => animateTo(1)}
      style={[
        fullWidth ? { width: '100%' } : null,
        webStyle({ cursor: isDisabled ? 'not-allowed' : 'pointer' }),
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.button,
          variant === 'filled' || variant === 'danger' ? getElevationStyle('level1', mode) : null,
          {
            width: '100%',
            minHeight,
            paddingHorizontal,
            backgroundColor: bg,
            borderColor,
            borderWidth: variant === 'outlined' || variant === 'tonal' ? 1 : 0,
            opacity: isDisabled ? 0.5 : 1,
            transform: [{ scale }],
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={fg} />
        ) : (
          <>
            {icon ? <Ionicons name={icon} size={iconSize} color={fg} /> : null}
            <Text
              numberOfLines={1}
              style={[
                size === 'sm' ? M3Typography.labelMedium : M3Typography.labelLarge,
                {
                  color: fg,
                  fontFamily: fonts.sansSemiBold,
                },
              ]}
            >
              {label}
            </Text>
            {iconRight ? <Ionicons name={iconRight} size={iconSize} color={fg} /> : null}
          </>
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: M3Shape.cornerControl,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
});
