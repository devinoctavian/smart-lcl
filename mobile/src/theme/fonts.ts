import { useFonts } from 'expo-font';
import {
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  JetBrainsMono_500Medium,
  JetBrainsMono_600SemiBold,
} from '@expo-google-fonts/jetbrains-mono';
import { Platform } from 'react-native';

export const FontMap = {
  PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold,
  PlusJakartaSans_800ExtraBold,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  JetBrainsMono_500Medium,
  JetBrainsMono_600SemiBold,
};

export function useAppFonts(): boolean {
  const [loaded] = useFonts(FontMap);
  return loaded;
}

const FALLBACK_SANS = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
});

const FALLBACK_MONO = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: "ui-monospace, SFMono-Regular, Menlo, monospace",
});

export interface FontFamilies {
  displaySemiBold: string;
  displayBold: string;
  displayExtraBold: string;
  sansRegular: string;
  sansMedium: string;
  sansSemiBold: string;
  sansBold: string;
  monoMedium: string;
  monoSemiBold: string;
}

export function getFontFamilies(loaded: boolean): FontFamilies {
  if (!loaded) {
    return {
      displaySemiBold: FALLBACK_SANS,
      displayBold: FALLBACK_SANS,
      displayExtraBold: FALLBACK_SANS,
      sansRegular: FALLBACK_SANS,
      sansMedium: FALLBACK_SANS,
      sansSemiBold: FALLBACK_SANS,
      sansBold: FALLBACK_SANS,
      monoMedium: FALLBACK_MONO,
      monoSemiBold: FALLBACK_MONO,
    };
  }
  return {
    displaySemiBold: 'PlusJakartaSans_600SemiBold',
    displayBold: 'PlusJakartaSans_700Bold',
    displayExtraBold: 'PlusJakartaSans_800ExtraBold',
    sansRegular: 'Inter_400Regular',
    sansMedium: 'Inter_500Medium',
    sansSemiBold: 'Inter_600SemiBold',
    sansBold: 'Inter_700Bold',
    monoMedium: 'JetBrainsMono_500Medium',
    monoSemiBold: 'JetBrainsMono_600SemiBold',
  };
}
