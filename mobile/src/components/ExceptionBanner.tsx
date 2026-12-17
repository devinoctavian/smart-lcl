import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LatitudeTokens, M3Shape, M3Typography } from '../theme/tokens';

interface ExceptionBannerProps {
  title: string;
  description: string;
  actionLabel: string;
  onPressAction: () => void;
  severity?: 'warning' | 'critical';
}

export function ExceptionBanner({
  title,
  description,
  actionLabel,
  onPressAction,
  severity = 'warning',
}: ExceptionBannerProps) {
  const palette =
    severity === 'critical'
      ? LatitudeTokens.status.mismatchAlert
      : LatitudeTokens.status.customsPending;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <Ionicons
          name={severity === 'critical' ? 'alert-circle' : 'warning'}
          size={20}
          color={palette.fg}
        />
        <Text style={[styles.title, { color: palette.fg }]}>{title}</Text>
      </View>
      <Text style={[styles.description, { color: palette.fg }]}>{description}</Text>
      <Pressable
        onPress={onPressAction}
        style={({ pressed }) => [
          styles.cta,
          { borderColor: palette.fg, opacity: pressed ? 0.78 : 1 },
        ]}
        accessibilityRole="button"
      >
        <Text style={[styles.ctaText, { color: palette.fg }]}>{actionLabel}</Text>
        <Ionicons name="arrow-forward" size={16} color={palette.fg} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: M3Shape.cornerLarge,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    ...M3Typography.titleSmall,
    flex: 1,
  },
  description: {
    ...M3Typography.bodySmall,
  },
  cta: {
    minHeight: LatitudeTokens.density.minTouchTarget,
    borderRadius: M3Shape.cornerMedium,
    borderWidth: 1.5,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  ctaText: {
    ...M3Typography.labelLarge,
  },
});
