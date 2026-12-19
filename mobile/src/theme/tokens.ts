/**
 * Smart LCL Material 3 + Flexport Latitude Tokens (v2.0.0)
 * Pure TypeScript ONLY (zero React Native / Expo imports so Vitest node-env runs cleanly).
 * Mirrors design-tokens/tokens.json 1:1 (verified by mobile/tests/tokens.test.ts).
 */

export interface M3ColorScheme {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  surface: string;
  surfaceDim: string;
  surfaceBright: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  onSurface: string;
  onSurfaceVariant: string;
  outline: string;
  outlineVariant: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
}

export interface StatusColorToken {
  bg: string;
  fg: string;
  border: string;
}

export type StatusTokenKey =
  | 'booked'
  | 'atCfs'
  | 'mismatchAlert'
  | 'sealedLoaded'
  | 'customsPending'
  | 'hsFlagged'
  | 'cleared'
  | 'inTransit'
  | 'dutyDue'
  | 'delivered'
  | 'disputed';

export type ElevationLevel = 'level0' | 'level1' | 'level2' | 'level3' | 'brandGlow';

export const M3Colors: { light: M3ColorScheme; dark: M3ColorScheme } = {
  light: {
    primary: '#0D2B4E',
    onPrimary: '#FFFFFF',
    primaryContainer: '#D3E3FD',
    onPrimaryContainer: '#08203B',
    secondary: '#00708C',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#E5FBFF',
    onSecondaryContainer: '#005C73',
    tertiary: '#B4232C',
    onTertiary: '#FFFFFF',
    tertiaryContainer: '#FFEAEA',
    onTertiaryContainer: '#69000D',
    surface: '#FFFFFF',
    surfaceDim: '#F1F5FA',
    surfaceBright: '#FFFFFF',
    surfaceContainerLowest: '#FFFFFF',
    surfaceContainerLow: '#F4F7FB',
    surfaceContainer: '#F1F5FA',
    surfaceContainerHigh: '#EAF0FF',
    surfaceContainerHighest: '#E8EDF5',
    onSurface: '#0D2B4E',
    onSurfaceVariant: '#52647A',
    outline: '#9AA8BC',
    outlineVariant: '#DCE4F0',
    error: '#B4232C',
    onError: '#FFFFFF',
    errorContainer: '#FFEAEA',
    onErrorContainer: '#69000D',
  },
  dark: {
    primary: '#A8C7FA',
    onPrimary: '#041224',
    primaryContainer: '#0D2B4E',
    onPrimaryContainer: '#D3E3FD',
    secondary: '#00D4FF',
    onSecondary: '#003544',
    secondaryContainer: '#005C73',
    onSecondaryContainer: '#E5FBFF',
    tertiary: '#FF6B6B',
    onTertiary: '#69000D',
    tertiaryContainer: '#930017',
    onTertiaryContainer: '#FFDAD9',
    surface: '#0B111A',
    surfaceDim: '#070B12',
    surfaceBright: '#1D2B42',
    surfaceContainerLowest: '#070B12',
    surfaceContainerLow: '#101826',
    surfaceContainer: '#162133',
    surfaceContainerHigh: '#1D2B42',
    surfaceContainerHighest: '#253652',
    onSurface: '#F1F5FA',
    onSurfaceVariant: '#9FB0C7',
    outline: '#6B7C93',
    outlineVariant: '#253652',
    error: '#FF6B6B',
    onError: '#69000D',
    errorContainer: '#930017',
    onErrorContainer: '#FFDAD9',
  },
};

export const M3Gradients = {
  light: {
    maritimeHero: ['#0D2B4E', '#103B68', '#0A5572'] as const,
    ayuSurface: ['#E5FBFF', '#F3FCFF', '#FFFFFF'] as const,
    alertStrip: ['#FFF6E5', '#FFEAEA'] as const,
  },
  dark: {
    maritimeHero: ['#08192E', '#0D2B4E', '#083D56'] as const,
    ayuSurface: ['#0A2938', '#112236', '#162133'] as const,
    alertStrip: ['#332409', '#3D151B'] as const,
  },
} as const;

export const M3Glass = {
  light: {
    bg: 'rgba(255, 255, 255, 0.86)',
    border: 'rgba(220, 228, 240, 0.90)',
  },
  dark: {
    bg: 'rgba(16, 24, 38, 0.84)',
    border: 'rgba(159, 176, 199, 0.16)',
  },
} as const;

export const M3Elevation = {
  light: {
    level0: 'none',
    level1: '0px 1px 2px rgba(13, 43, 78, 0.05), 0px 2px 6px rgba(13, 43, 78, 0.04)',
    level2: '0px 4px 12px rgba(13, 43, 78, 0.08), 0px 1px 3px rgba(13, 43, 78, 0.04)',
    level3: '0px 12px 32px rgba(13, 43, 78, 0.14), 0px 2px 6px rgba(13, 43, 78, 0.06)',
    brandGlow: '0px 8px 24px rgba(13, 43, 78, 0.22)',
  },
  dark: {
    level0: 'none',
    level1: '0px 1px 3px rgba(0, 0, 0, 0.40)',
    level2: '0px 6px 16px rgba(0, 0, 0, 0.48)',
    level3: '0px 14px 36px rgba(0, 0, 0, 0.60)',
    brandGlow: '0px 8px 24px rgba(0, 212, 255, 0.16)',
  },
} as const;

export const M3Spacing = {
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const M3Motion = {
  duration: {
    instant: 80,
    fast: 140,
    normal: 220,
    emphasized: 320,
    slow: 450,
  },
  spring: {
    snappy: { tension: 260, friction: 22 },
    gentle: { tension: 140, friction: 18 },
  },
} as const;

export const M3Typography = {
  displayLarge: { fontSize: 57, lineHeight: 64, fontWeight: '800' as const, letterSpacing: -0.5 },
  displayMedium: { fontSize: 45, lineHeight: 52, fontWeight: '800' as const, letterSpacing: -0.4 },
  displaySmall: { fontSize: 36, lineHeight: 44, fontWeight: '700' as const, letterSpacing: -0.3 },
  headlineLarge: { fontSize: 32, lineHeight: 40, fontWeight: '700' as const, letterSpacing: -0.25 },
  headlineMedium: { fontSize: 28, lineHeight: 36, fontWeight: '700' as const, letterSpacing: -0.25 },
  headlineSmall: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const, letterSpacing: -0.2 },
  titleLarge: { fontSize: 22, lineHeight: 28, fontWeight: '600' as const, letterSpacing: -0.1 },
  titleMedium: { fontSize: 16, lineHeight: 24, fontWeight: '600' as const, letterSpacing: 0 },
  titleSmall: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const, letterSpacing: 0.1 },
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const, letterSpacing: 0 },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const, letterSpacing: 0.1 },
  bodySmall: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const, letterSpacing: 0.2 },
  labelLarge: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const, letterSpacing: 0.1 },
  labelMedium: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.4 },
  labelSmall: { fontSize: 11, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.5 },
  monoLarge: { fontSize: 18, lineHeight: 24, fontWeight: '600' as const, letterSpacing: -0.2 },
  monoMedium: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const, letterSpacing: 0 },
  monoSmall: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const, letterSpacing: 0.1 },
  tabularNums: { fontVariant: ['tabular-nums'] as ('tabular-nums')[] },
};

export const M3Shape = {
  cornerNone: 0,
  cornerExtraSmall: 4,
  cornerSmall: 8,
  cornerMedium: 12,
  cornerLarge: 16,
  cornerExtraLarge: 28,
  cornerFull: 9999,
  cornerControl: 12,
  cornerCard: 16,
  cornerSheet: 24,
} as const;

export const M3StateLayers = {
  hover: 0.08,
  focus: 0.1,
  pressed: 0.1,
  dragged: 0.16,
} as const;

export const LatitudeTokens = {
  status: {
    booked: { bg: '#EAF0FF', fg: '#0D2B4E', border: '#D3E3FD' },
    atCfs: { bg: '#E5FBFF', fg: '#005C73', border: '#00D4FF' },
    mismatchAlert: { bg: '#FFEAEA', fg: '#A81D27', border: '#FF6B6B' },
    sealedLoaded: { bg: '#E8FBF0', fg: '#1A7A41', border: '#2ECC71' },
    customsPending: { bg: '#FFF6E5', fg: '#8A5A00', border: '#FFB84D' },
    hsFlagged: { bg: '#FFEAEA', fg: '#930017', border: '#FF6B6B' },
    cleared: { bg: '#E8FBF0', fg: '#1A7A41', border: '#2ECC71' },
    inTransit: { bg: '#E5FBFF', fg: '#005C73', border: '#00D4FF' },
    dutyDue: { bg: '#FFF6E5', fg: '#8A5A00', border: '#FFB84D' },
    delivered: { bg: '#E8FBF0', fg: '#1A7A41', border: '#2ECC71' },
    disputed: { bg: '#FFEAEA', fg: '#A81D27', border: '#FF6B6B' },
  },
  statusDark: {
    booked: { bg: '#162844', fg: '#D3E3FD', border: '#2D4B7A' },
    atCfs: { bg: '#09303E', fg: '#9CEEFF', border: '#0E6B86' },
    mismatchAlert: { bg: '#45141A', fg: '#FFB4B4', border: '#9E2A35' },
    sealedLoaded: { bg: '#0F3522', fg: '#86EFAC', border: '#1F6E45' },
    customsPending: { bg: '#3D2B08', fg: '#FCD34D', border: '#8A6012' },
    hsFlagged: { bg: '#45141A', fg: '#FFB4B4', border: '#9E2A35' },
    cleared: { bg: '#0F3522', fg: '#86EFAC', border: '#1F6E45' },
    inTransit: { bg: '#09303E', fg: '#9CEEFF', border: '#0E6B86' },
    dutyDue: { bg: '#3D2B08', fg: '#FCD34D', border: '#8A6012' },
    delivered: { bg: '#0F3522', fg: '#86EFAC', border: '#1F6E45' },
    disputed: { bg: '#45141A', fg: '#FFB4B4', border: '#9E2A35' },
  },
  statusDot: {
    booked: '#1A4270',
    atCfs: '#00B4DF',
    mismatchAlert: '#FF5A5F',
    sealedLoaded: '#22C55E',
    customsPending: '#F59E0B',
    hsFlagged: '#FF5A5F',
    cleared: '#22C55E',
    inTransit: '#00B4DF',
    dutyDue: '#F59E0B',
    delivered: '#22C55E',
    disputed: '#FF5A5F',
  },
  density: {
    compactRowHeight: 36,
    comfortableRowHeight: 48,
    spaciousRowHeight: 56,
    minTouchTarget: 48,
    tabletPrimaryActionHeight: 60,
  },
  containerFill: {
    low: '#FFB84D',
    optimal: '#00D4FF',
    nearFull: '#2ECC71',
  },
} as const;
