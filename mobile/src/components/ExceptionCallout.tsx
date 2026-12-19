import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useM3Theme } from '../theme/ThemeContext';
import { getElevationStyle } from '../theme/elevation';
import { webStyle } from '../theme/webStyles';
import { LatitudeTokens, M3Shape, M3Typography } from '../theme/tokens';

export interface ExceptionCalloutProps {
  title: string;
  description: string;
  actionLabel?: string;
  onPressAction?: () => void;
  metricBadge?: string;
  severity?: 'warning' | 'critical' | 'info';
  compact?: boolean;
}

export function ExceptionCallout({
  title,
  description,
  actionLabel,
  onPressAction,
  metricBadge,
  severity = 'warning',
  compact = false,
}: ExceptionCalloutProps) {
  const { mode, statusPalette, fonts } = useM3Theme();
  const key =
    severity === 'critical'
      ? 'mismatchAlert'
      : severity === 'info'
      ? 'atCfs'
      : 'customsPending';
  const palette = statusPalette[key];
  const accent = LatitudeTokens.statusDot[key];

  return (
    <View
      style={[
        styles.container,
        getElevationStyle('level1', mode),
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          padding: compact ? 12 : 14,
        },
      ]}
    >
      <View style={[styles.leftBar, { backgroundColor: accent }]} />
      <View style={styles.body}>
        <View style={styles.headerRow}>
          <Ionicons
            name={
              severity === 'critical'
                ? 'alert-circle'
                : severity === 'info'
                ? 'information-circle'
                : 'warning'
            }
            size={18}
            color={palette.fg}
          />
          <Text
            style={[
              M3Typography.titleSmall,
              { color: palette.fg, fontFamily: fonts.sansSemiBold, flex: 1 },
            ]}
          >
            {title}
          </Text>
          {metricBadge ? (
            <View
              style={[
                styles.metricPill,
                {
                  backgroundColor: mode === 'dark' ? 'rgba(0,0,0,0.28)' : 'rgba(255,255,255,0.8)',
                  borderColor: accent,
                },
              ]}
            >
              <Text
                style={[
                  M3Typography.labelSmall,
                  M3Typography.tabularNums,
                  { color: palette.fg, fontFamily: fonts.monoSemiBold },
                ]}
              >
                {metricBadge}
              </Text>
            </View>
          ) : null}
        </View>
        <Text
          style={[
            M3Typography.bodySmall,
            { color: palette.fg, opacity: 0.92, fontFamily: fonts.sansRegular },
          ]}
        >
          {description}
        </Text>
        {actionLabel && onPressAction ? (
          <Pressable
            onPress={onPressAction}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.cta,
              webStyle({ cursor: 'pointer' }),
              {
                backgroundColor: mode === 'dark' ? 'rgba(255,255,255,0.1)' : 'rgba(255,255,255,0.88)',
                borderColor: accent,
                opacity: pressed ? 0.8 : 1,
                alignSelf: compact ? 'flex-start' : 'stretch',
                minHeight: compact ? 38 : LatitudeTokens.density.minTouchTarget - 2,
              },
            ]}
          >
            <Text
              style={[
                M3Typography.labelMedium,
                { color: palette.fg, fontFamily: fonts.sansSemiBold },
              ]}
            >
              {actionLabel}
            </Text>
            <Ionicons name="arrow-forward" size={15} color={palette.fg} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: M3Shape.cornerCard,
    borderWidth: 1,
    overflow: 'hidden',
    flexDirection: 'row',
  },
  leftBar: {
    width: 4,
  },
  body: {
    flex: 1,
    gap: 8,
    paddingLeft: 10,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  metricPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: M3Shape.cornerFull,
    borderWidth: 1,
  },
  cta: {
    borderRadius: M3Shape.cornerControl,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
});
