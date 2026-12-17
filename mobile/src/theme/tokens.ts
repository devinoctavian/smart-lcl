/**
 * Smart LCL Material 3 + Flexport Latitude Tokens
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

export const M3Colors: { light: M3ColorScheme; dark: M3ColorScheme } = {
  light: {
    primary: '#0D2B4E',
    onPrimary: '#FFFFFF',
    primaryContainer: '#D3E3FD',
    onPrimaryContainer: '#08203B',
    secondary: '#0088AA',
    onSecondary: '#FFFFFF',
    secondaryContainer: '#E5FBFF',
    onSecondaryContainer: '#005C73',
    tertiary: '#C73E3E',
    onTertiary: '#FFFFFF',
    tertiaryContainer: '#FFEAEA',
    onTertiaryContainer: '#69000D',
    surface: '#FFFFFF',
    surfaceDim: '#F1F5FA',
    surfaceBright: '#FFFFFF',
    surfaceContainerLowest: '#FFFFFF',
    surfaceContainerLow: '#F7F9FC',
    surfaceContainer: '#F1F5FA',
    surfaceContainerHigh: '#EAF0FF',
    surfaceContainerHighest: '#E8EDF5',
    onSurface: '#0D2B4E',
    onSurfaceVariant: '#6B7C93',
    outline: '#9AA8BC',
    outlineVariant: '#E8EDF5',
    error: '#C73E3E',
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
    onSecondary: '#004759',
    secondaryContainer: '#005C73',
    onSecondaryContainer: '#E5FBFF',
    tertiary: '#FF6B6B',
    onTertiary: '#69000D',
    tertiaryContainer: '#930017',
    onTertiaryContainer: '#FFDAD9',
    surface: '#0D1117',
    surfaceDim: '#080B10',
    surfaceBright: '#1F2937',
    surfaceContainerLowest: '#080B10',
    surfaceContainerLow: '#111827',
    surfaceContainer: '#162032',
    surfaceContainerHigh: '#1F2B3F',
    surfaceContainerHighest: '#28364F',
    onSurface: '#F1F5FA',
    onSurfaceVariant: '#9AA8BC',
    outline: '#6B7C93',
    outlineVariant: '#28364F',
    error: '#FF6B6B',
    onError: '#69000D',
    errorContainer: '#930017',
    onErrorContainer: '#FFDAD9',
  },
};

export const M3Typography = {
  headlineSmall: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
  titleLarge: { fontSize: 22, lineHeight: 28, fontWeight: '600' as const },
  titleMedium: { fontSize: 16, lineHeight: 24, fontWeight: '600' as const },
  titleSmall: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  bodyLarge: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  bodyMedium: { fontSize: 14, lineHeight: 20, fontWeight: '400' as const },
  bodySmall: { fontSize: 12, lineHeight: 16, fontWeight: '400' as const },
  labelLarge: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  labelMedium: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const },
  labelSmall: { fontSize: 11, lineHeight: 16, fontWeight: '600' as const },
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
};

export const M3StateLayers = {
  hover: 0.08,
  focus: 0.1,
  pressed: 0.1,
  dragged: 0.16,
};

export const LatitudeTokens = {
  status: {
    booked: { bg: '#EAF0FF', fg: '#0D2B4E', border: '#D3E3FD' },
    atCfs: { bg: '#E5FBFF', fg: '#005C73', border: '#00D4FF' },
    mismatchAlert: { bg: '#FFEAEA', fg: '#C73E3E', border: '#FF6B6B' },
    sealedLoaded: { bg: '#E8FBF0', fg: '#1A7A41', border: '#2ECC71' },
    customsPending: { bg: '#FFF6E5', fg: '#8A5A00', border: '#FFB84D' },
    hsFlagged: { bg: '#FFEAEA', fg: '#930017', border: '#FF6B6B' },
    cleared: { bg: '#E8FBF0', fg: '#1A7A41', border: '#2ECC71' },
    inTransit: { bg: '#E5FBFF', fg: '#005C73', border: '#00D4FF' },
    dutyDue: { bg: '#FFF6E5', fg: '#8A5A00', border: '#FFB84D' },
    delivered: { bg: '#E8FBF0', fg: '#1A7A41', border: '#2ECC71' },
    disputed: { bg: '#FFEAEA', fg: '#C73E3E', border: '#FF6B6B' },
  },
  density: {
    compactRowHeight: 36,
    comfortableRowHeight: 48,
    spaciousRowHeight: 56,
    minTouchTarget: 48,
  },
  containerFill: {
    low: '#FFB84D',
    optimal: '#00D4FF',
    nearFull: '#2ECC71',
  },
} as const;
