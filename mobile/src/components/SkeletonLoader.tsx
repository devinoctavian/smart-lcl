import React, { useEffect, useRef } from 'react';
import { Animated, DimensionValue, StyleProp, ViewStyle } from 'react-native';
import { useM3Theme } from '../theme/ThemeContext';
import { useNativeDriverSafe } from '../theme/webStyles';
import { M3Shape } from '../theme/tokens';

export function SkeletonBox({
  width = '100%',
  height = 16,
  radius = M3Shape.cornerSmall,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors } = useM3Theme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.9, duration: 750, useNativeDriver: useNativeDriverSafe }),
        Animated.timing(opacity, { toValue: 0.45, duration: 750, useNativeDriver: useNativeDriverSafe }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius: radius,
          backgroundColor: colors.surfaceContainerHighest,
          opacity,
        },
        style,
      ]}
    />
  );
}
