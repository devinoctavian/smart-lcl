import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, Path } from 'react-native-svg';
import { useM3Theme } from '../theme/ThemeContext';
import { getElevationStyle } from '../theme/elevation';
import { M3Shape } from '../theme/tokens';

export type GradientHeroVariant = 'maritime' | 'ayu' | 'alert';

export function GradientHero({
  variant = 'maritime',
  children,
  style,
  padding = 20,
  gap = 12,
}: {
  variant?: GradientHeroVariant;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  padding?: number;
  gap?: number;
}) {
  const { mode, gradients, colors } = useM3Theme();
  const stops =
    variant === 'maritime'
      ? gradients.maritimeHero
      : variant === 'ayu'
      ? gradients.ayuSurface
      : gradients.alertStrip;

  const isDarkHero = variant === 'maritime';
  const strokeColor = isDarkHero
    ? 'rgba(0, 212, 255, 0.14)'
    : variant === 'ayu'
    ? 'rgba(0, 112, 140, 0.10)'
    : 'rgba(180, 35, 44, 0.10)';

  return (
    <View
      style={[
        styles.outer,
        isDarkHero ? getElevationStyle('brandGlow', mode) : getElevationStyle('level1', mode),
        {
          borderColor: isDarkHero
            ? 'rgba(255, 255, 255, 0.12)'
            : colors.outlineVariant,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={[...stops]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.gradient, { padding, gap }]}
      >
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Svg width="100%" height="100%" viewBox="0 0 360 180" preserveAspectRatio="xMaxYMid slice">
            <Circle cx="320" cy="24" r="95" stroke={strokeColor} strokeWidth="1" fill="none" />
            <Circle cx="320" cy="24" r="64" stroke={strokeColor} strokeWidth="1" fill="none" />
            <Path
              d="M -20 148 Q 90 112 190 138 T 390 116"
              stroke={strokeColor}
              strokeWidth="1.25"
              fill="none"
            />
            <Path
              d="M -10 166 Q 110 132 220 156 T 390 136"
              stroke={strokeColor}
              strokeWidth="1"
              strokeDasharray="4 5"
              fill="none"
            />
          </Svg>
        </View>
        {children}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderRadius: M3Shape.cornerSheet - 4,
    borderWidth: 1,
    overflow: 'hidden',
  },
  gradient: {
    position: 'relative',
  },
});
