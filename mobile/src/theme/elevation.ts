import { Platform, ViewStyle } from 'react-native';
import { ElevationLevel, M3Elevation } from './tokens';
import type { ThemeMode } from './ThemeContext';

const ANDROID_ELEVATION: Record<ElevationLevel, number> = {
  level0: 0,
  level1: 2,
  level2: 5,
  level3: 10,
  brandGlow: 8,
};

export function getElevationStyle(level: ElevationLevel, mode: ThemeMode): ViewStyle {
  const shadow = M3Elevation[mode][level];
  if (level === 'level0') {
    return {};
  }
  return {
    boxShadow: shadow,
    ...(Platform.OS === 'android' ? { elevation: ANDROID_ELEVATION[level] } : null),
  };
}
