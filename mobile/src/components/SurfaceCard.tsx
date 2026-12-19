import React, { useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import { useM3Theme } from '../theme/ThemeContext';
import { getElevationStyle } from '../theme/elevation';
import { useNativeDriverSafe, webStyle } from '../theme/webStyles';
import { ElevationLevel, M3Motion, M3Shape } from '../theme/tokens';

export type SurfaceCardVariant = 'elevated' | 'tonal' | 'outlined' | 'hero' | 'glass';

export interface SurfaceCardProps {
  children: React.ReactNode;
  variant?: SurfaceCardVariant;
  elevation?: ElevationLevel;
  padding?: number;
  gap?: number;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  testID?: string;
}

export function SurfaceCard({
  children,
  variant = 'elevated',
  elevation,
  padding = 16,
  gap = 10,
  onPress,
  style,
  accessibilityLabel,
  testID,
}: SurfaceCardProps) {
  const { mode, colors, glass } = useM3Theme();
  const scale = useRef(new Animated.Value(1)).current;

  const resolvedElevation: ElevationLevel =
    elevation ??
    (variant === 'hero'
      ? 'brandGlow'
      : variant === 'elevated'
      ? 'level1'
      : variant === 'glass'
      ? 'level2'
      : 'level0');

  const backgroundColor =
    variant === 'tonal'
      ? colors.surfaceContainerLow
      : variant === 'hero'
      ? colors.primary
      : variant === 'glass'
      ? glass.bg
      : colors.surfaceContainerLowest;

  const borderColor =
    variant === 'hero'
      ? 'rgba(255,255,255,0.12)'
      : variant === 'glass'
      ? glass.border
      : variant === 'outlined'
      ? colors.outline
      : colors.outlineVariant;

  const cardStyle: StyleProp<ViewStyle> = [
    styles.card,
    getElevationStyle(resolvedElevation, mode),
    variant === 'glass' ? webStyle({ backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)' }) : null,
    {
      backgroundColor,
      borderColor,
      padding,
      gap,
    },
    style,
  ];

  if (!onPress) {
    return (
      <View testID={testID} style={cardStyle}>
        {children}
      </View>
    );
  }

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
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onPressIn={() => animateTo(0.985)}
      onPressOut={() => animateTo(1)}
      style={({ hovered }: { pressed: boolean; hovered?: boolean }) => [
        webStyle({ cursor: 'pointer', transitionDuration: '140ms', transitionProperty: 'transform, border-color' }),
        hovered ? { opacity: 0.98 } : null,
      ]}
    >
      <Animated.View style={[cardStyle, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: M3Shape.cornerCard,
    borderWidth: 1,
  },
});
