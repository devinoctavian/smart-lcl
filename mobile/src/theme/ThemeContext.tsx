import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  LatitudeTokens,
  M3Colors,
  M3ColorScheme,
  M3Elevation,
  M3Glass,
  M3Gradients,
  StatusColorToken,
  StatusTokenKey,
} from './tokens';
import { FontFamilies, getFontFamilies, useAppFonts } from './fonts';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  colors: M3ColorScheme;
  statusPalette: Record<StatusTokenKey, StatusColorToken>;
  elevation: (typeof M3Elevation)[ThemeMode];
  gradients: (typeof M3Gradients)[ThemeMode];
  glass: (typeof M3Glass)[ThemeMode];
  fontsLoaded: boolean;
  fonts: FontFamilies;
  toggleTheme: () => void;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');
  const fontsLoaded = useAppFonts();
  const toggleTheme = () => setMode((prev) => (prev === 'light' ? 'dark' : 'light'));

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      colors: M3Colors[mode],
      statusPalette: mode === 'dark' ? LatitudeTokens.statusDark : LatitudeTokens.status,
      elevation: M3Elevation[mode],
      gradients: M3Gradients[mode],
      glass: M3Glass[mode],
      fontsLoaded,
      fonts: getFontFamilies(fontsLoaded),
      toggleTheme,
      setMode,
    }),
    [mode, fontsLoaded]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useM3Theme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useM3Theme must be used inside ThemeProvider');
  }
  return ctx;
}
