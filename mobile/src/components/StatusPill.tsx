import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { ShipmentState } from '../domain/types';
import { useM3Theme } from '../theme/ThemeContext';
import { useNativeDriverSafe } from '../theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography, StatusTokenKey } from '../theme/tokens';

export const SHIPMENT_STATE_CONFIG: Record<
  ShipmentState,
  { label: string; tokenKey: StatusTokenKey; pulse?: boolean }
> = {
  DRAFT_QUOTE: { label: 'Draft Quote', tokenKey: 'booked' },
  BOOKED_PAID: { label: 'Booked & Paid', tokenKey: 'booked' },
  INCOMING_CFS: { label: 'At Batam CFS', tokenKey: 'atCfs' },
  SIZE_MISMATCH_ALERT: { label: 'Size Mismatch', tokenKey: 'mismatchAlert', pulse: true },
  LOADED_SEALED: { label: 'Sealed & Loaded', tokenKey: 'sealedLoaded' },
  CUSTOMS_REVIEW: { label: 'Customs Review', tokenKey: 'customsPending' },
  HS_FLAGGED: { label: 'HS Flagged', tokenKey: 'hsFlagged', pulse: true },
  CUSTOMS_CLEARED: { label: 'Cleared', tokenKey: 'cleared' },
  IN_TRANSIT: { label: 'In Transit', tokenKey: 'inTransit', pulse: true },
  DUTY_PENDING: { label: 'Duty Pending', tokenKey: 'dutyDue' },
  DELIVERED_PAID_OUT: { label: 'Delivered', tokenKey: 'delivered' },
};

export interface StatusPillProps {
  state?: ShipmentState;
  label?: string;
  tone?: StatusTokenKey;
  size?: 'sm' | 'md';
  pulse?: boolean;
}

export function StatusPill({ state, label, tone, size = 'sm', pulse }: StatusPillProps) {
  const { statusPalette, fonts } = useM3Theme();
  const cfg = state ? SHIPMENT_STATE_CONFIG[state] : null;
  const resolvedKey: StatusTokenKey = tone ?? cfg?.tokenKey ?? 'booked';
  const resolvedLabel = label ?? cfg?.label ?? resolvedKey;
  const shouldPulse = pulse ?? cfg?.pulse ?? false;

  const palette = statusPalette[resolvedKey];
  const dotColor = LatitudeTokens.statusDot[resolvedKey];
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!shouldPulse) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 950,
          useNativeDriver: useNativeDriverSafe,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 950,
          useNativeDriver: useNativeDriverSafe,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [shouldPulse, pulseAnim]);

  const dotSize = size === 'md' ? 7 : 6;

  return (
    <View
      style={[
        styles.pill,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          paddingHorizontal: size === 'md' ? 11 : 9,
          paddingVertical: size === 'md' ? 5 : 3.5,
        },
      ]}
    >
      <View style={[styles.dotWrap, { width: dotSize + 4, height: dotSize + 4 }]}>
        {shouldPulse ? (
          <Animated.View
            style={[
              styles.pulseRing,
              {
                width: dotSize + 6,
                height: dotSize + 6,
                backgroundColor: dotColor,
                opacity: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
                transform: [
                  {
                    scale: pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.75] }),
                  },
                ],
              },
            ]}
          />
        ) : null}
        <View
          style={{
            width: dotSize,
            height: dotSize,
            borderRadius: M3Shape.cornerFull,
            backgroundColor: dotColor,
          }}
        />
      </View>
      <Text
        numberOfLines={1}
        style={[
          size === 'md' ? M3Typography.labelMedium : M3Typography.labelSmall,
          { color: palette.fg, fontFamily: fonts.sansSemiBold },
        ]}
      >
        {resolvedLabel}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  dotWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  pulseRing: {
    position: 'absolute',
    borderRadius: M3Shape.cornerFull,
  },
});
