import { Platform, ViewStyle } from 'react-native';

type WebOnlyStyle = {
  backdropFilter?: string;
  WebkitBackdropFilter?: string;
  transitionProperty?: string;
  transitionDuration?: string;
  transitionTimingFunction?: string;
  cursor?: 'pointer' | 'default' | 'not-allowed';
  position?: 'sticky' | 'relative' | 'absolute' | 'fixed';
  outlineStyle?: string;
};

export function webStyle(style: WebOnlyStyle): ViewStyle | undefined {
  if (Platform.OS !== 'web') return undefined;
  return style as unknown as ViewStyle;
}

export const useNativeDriverSafe = Platform.OS !== 'web';
