import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useM3Theme } from '../theme/ThemeContext';
import { getElevationStyle } from '../theme/elevation';
import { useNativeDriverSafe } from '../theme/webStyles';
import { triggerHaptic } from '../theme/haptics';
import { M3Shape, M3Typography } from '../theme/tokens';

export type ToastTone = 'success' | 'warning' | 'error' | 'info';

export interface ToastInput {
  tone?: ToastTone;
  title: string;
  description?: string;
  durationMs?: number;
}

interface ToastContextValue {
  showToast: (input: ToastInput) => void;
  hideToast: () => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TONE_META: Record<
  ToastTone,
  {
    icon: keyof typeof Ionicons.glyphMap;
    lightBg: string;
    lightFg: string;
    darkBg: string;
    darkFg: string;
    accent: string;
  }
> = {
  success: {
    icon: 'checkmark-circle',
    lightBg: '#0D2B4E',
    lightFg: '#FFFFFF',
    darkBg: '#0F3522',
    darkFg: '#86EFAC',
    accent: '#22C55E',
  },
  warning: {
    icon: 'warning',
    lightBg: '#0D2B4E',
    lightFg: '#FFFFFF',
    darkBg: '#3D2B08',
    darkFg: '#FCD34D',
    accent: '#F59E0B',
  },
  error: {
    icon: 'alert-circle',
    lightBg: '#930017',
    lightFg: '#FFFFFF',
    darkBg: '#45141A',
    darkFg: '#FFB4B4',
    accent: '#FF5A5F',
  },
  info: {
    icon: 'information-circle',
    lightBg: '#0D2B4E',
    lightFg: '#FFFFFF',
    darkBg: '#09303E',
    darkFg: '#9CEEFF',
    accent: '#00D4FF',
  },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { mode, fonts } = useM3Theme();
  const [toast, setToast] = useState<ToastInput | null>(null);
  const translateY = useRef(new Animated.Value(28)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const hideToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 160, useNativeDriver: useNativeDriverSafe }),
      Animated.timing(translateY, { toValue: 20, duration: 160, useNativeDriver: useNativeDriverSafe }),
    ]).start(() => setToast(null));
  }, [opacity, translateY]);

  const showToast = useCallback(
    (input: ToastInput) => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      const tone = input.tone ?? 'info';
      if (tone === 'success') triggerHaptic('success');
      else if (tone === 'warning') triggerHaptic('warning');
      else if (tone === 'error') triggerHaptic('error');
      else triggerHaptic('light');

      setToast({ ...input, tone });
      translateY.setValue(24);
      opacity.setValue(0);
      Animated.parallel([
        Animated.spring(translateY, {
          toValue: 0,
          tension: 240,
          friction: 22,
          useNativeDriver: useNativeDriverSafe,
        }),
        Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver: useNativeDriverSafe }),
      ]).start();

      timerRef.current = setTimeout(() => {
        hideToast();
      }, input.durationMs ?? 3200);
    },
    [hideToast, opacity, translateY]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const meta = toast ? TONE_META[toast.tone ?? 'info'] : null;
  const bg = meta ? (mode === 'dark' ? meta.darkBg : meta.lightBg) : '#0D2B4E';
  const fg = meta ? (mode === 'dark' ? meta.darkFg : meta.lightFg) : '#FFFFFF';

  return (
    <ToastContext.Provider value={{ showToast, hideToast }}>
      <View style={styles.root}>
        {children}
        {toast && meta ? (
          <Animated.View
            pointerEvents="box-none"
            style={[
              styles.host,
              {
                opacity,
                transform: [{ translateY }],
              },
            ]}
          >
            <Pressable
              onPress={hideToast}
              accessibilityRole="alert"
              style={[
                styles.toast,
                getElevationStyle('level3', mode),
                {
                  backgroundColor: bg,
                  borderColor: meta.accent,
                },
              ]}
            >
              <View style={[styles.iconDot, { backgroundColor: `${meta.accent}28` }]}>
                <Ionicons name={meta.icon} size={18} color={meta.accent} />
              </View>
              <View style={styles.textWrap}>
                <Text
                  style={[
                    M3Typography.labelLarge,
                    { color: fg, fontFamily: fonts.sansSemiBold },
                  ]}
                  numberOfLines={2}
                >
                  {toast.title}
                </Text>
                {toast.description ? (
                  <Text
                    style={[
                      M3Typography.bodySmall,
                      { color: fg, opacity: 0.85, fontFamily: fonts.sansRegular },
                    ]}
                    numberOfLines={2}
                  >
                    {toast.description}
                  </Text>
                ) : null}
              </View>
              <Ionicons name="close" size={16} color={fg} style={{ opacity: 0.7 }} />
            </Pressable>
          </Animated.View>
        ) : null}
      </View>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    return {
      showToast: () => undefined,
      hideToast: () => undefined,
    };
  }
  return ctx;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  host: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 84,
    alignItems: 'center',
    zIndex: 9999,
  },
  toast: {
    width: '100%',
    maxWidth: 440,
    borderRadius: M3Shape.cornerLarge,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconDot: {
    width: 32,
    height: 32,
    borderRadius: M3Shape.cornerFull,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    minWidth: 0,
    gap: 1,
  },
});
